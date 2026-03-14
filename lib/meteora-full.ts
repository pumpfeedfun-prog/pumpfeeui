import BN from "bn.js";
import {
  Connection,
  PublicKey,
  TransactionInstruction,
  SystemProgram,
  ComputeBudgetProgram,
  Keypair,
} from "@solana/web3.js";
import {
  getMint,
  type Mint,
  TOKEN_PROGRAM_ID,
  TOKEN_2022_PROGRAM_ID,
  getAssociatedTokenAddressSync,
  getAccount,
  TokenInvalidAccountOwnerError,
  createTransferInstruction,
  createAssociatedTokenAccountIdempotentInstruction,
} from "@solana/spl-token";
import {
  CpAmm,
  getSqrtPriceFromPrice,
  derivePoolAddress,
  derivePositionAddress,
  derivePositionNftAccount,
  getCurrentPoint,
} from "@meteora-ag/cp-amm-sdk";
import { getPlatformFeeWallet, PLATFORM_FEES } from "@/lib/config";
import { LAMPORTS_PER_SOL } from "@solana/web3.js";

const ZERO = new BN(0);
const DEFAULT_COMMITMENT = "confirmed";

// Local helper mirroring Meteora SDK's getOrCreateATAInstruction but using
// the app's single copy of @solana/spl-token to avoid programId.toBuffer
// issues from multiple library instances.
async function getOrCreateATAInstruction(
  _connection: Connection,
  tokenMint: PublicKey,
  owner: PublicKey,
  payer: PublicKey = owner,
  allowOwnerOffCurve: boolean = true,
  tokenProgram: PublicKey
): Promise<{ ataPubkey: PublicKey; ix: TransactionInstruction | null }> {
  const ataPubkey = getAssociatedTokenAddressSync(
    tokenMint,
    owner,
    allowOwnerOffCurve,
    tokenProgram
  );

  const ix = createAssociatedTokenAccountIdempotentInstruction(
    payer,
    ataPubkey,
    owner,
    tokenMint,
    tokenProgram
  );

  return { ataPubkey, ix };
}

export const METEORA_DAMM_V2_PROGRAM_ID = new PublicKey(
  "LBUZKhRxPF3XUpBCjp4YzTKgLccjZhTSDM9YuVaPwxo"
);

interface TokenMetadata {
  mint: PublicKey;
  programId: PublicKey;
  decimals: number;
  mintInfo: Mint;
  symbol?: string;
  name?: string;
}

export class MeteoraLiquidityManager {
  private connection: Connection;
  private cpAmm: CpAmm;

  constructor(connection: Connection) {
    this.connection = connection;
    this.cpAmm = new CpAmm(connection);
  }

  private async fetchMintInfo(mint: PublicKey): Promise<TokenMetadata> {
    try {
      const info = await getMint(this.connection, mint, DEFAULT_COMMITMENT, TOKEN_PROGRAM_ID);
      return {
        mint,
        mintInfo: info,
        decimals: info.decimals,
        programId: TOKEN_PROGRAM_ID,
      };
    } catch (error) {
      if (error instanceof TokenInvalidAccountOwnerError) {
        try {
          const token2022Info = await getMint(
            this.connection,
            mint,
            DEFAULT_COMMITMENT,
            TOKEN_2022_PROGRAM_ID
          );
          return {
            mint,
            mintInfo: token2022Info,
            decimals: token2022Info.decimals,
            programId: TOKEN_2022_PROGRAM_ID,
          };
        } catch {
          throw new Error(`Mint ${mint.toBase58()} does not exist or uses unsupported token program`);
        }
      }
      throw error;
    }
  }

  private uiAmountToBN(amount: number | string, decimals: number): BN {
    const value = typeof amount === "number" ? amount.toString() : amount;
    const [integer, fraction = ""] = value.split(".");
    const fractionPadded = (fraction + "0".repeat(decimals)).slice(0, decimals);
    const normalized =
      `${integer.replace(/[^0-9]/g, "") || "0"}${fractionPadded}`.replace(/^0+/, "") || "0";
    return new BN(normalized);
  }

  private bnToUiAmount(amount: BN, decimals: number): string {
    const divisor = new BN(10).pow(new BN(decimals));
    const quotient = amount.div(divisor);
    const remainder = amount.mod(divisor);
    if (remainder.isZero()) return quotient.toString();
    const remainderStr = remainder.toString().padStart(decimals, "0");
    const trimmed = remainderStr.replace(/0+$/, "");
    return `${quotient.toString()}.${trimmed}`;
  }

  private buildComputeBudgetIxs(
    units: number = 350000,
    priorityFee: number = 10000
  ): TransactionInstruction[] {
    const instructions: TransactionInstruction[] = [];
    if (units > 0) {
      instructions.push(ComputeBudgetProgram.setComputeUnitLimit({ units }));
    }
    if (priorityFee > 0) {
      instructions.push(ComputeBudgetProgram.setComputeUnitPrice({ microLamports: priorityFee }));
    }
    return instructions;
  }

  async createPool(
    baseTokenMint: string,
    quoteTokenMint: string,
    baseAmount: number,
    quoteAmount: number,
    payer: PublicKey,
    _lockLiquidity: boolean = false
  ): Promise<{
    instructions: TransactionInstruction[];
    signers: Keypair[];
    poolAddress: string;
    positionNft: Keypair;
  }> {
    const instructions: TransactionInstruction[] = [];
    const signers: Keypair[] = [];

    const [baseMeta, quoteMeta] = await Promise.all([
      this.fetchMintInfo(new PublicKey(baseTokenMint)),
      this.fetchMintInfo(new PublicKey(quoteTokenMint)),
    ]);

    const baseAmountLamports = this.uiAmountToBN(baseAmount, baseMeta.decimals);
    const quoteAmountLamports = this.uiAmountToBN(quoteAmount, quoteMeta.decimals);

    if (baseAmountLamports.lte(ZERO) || quoteAmountLamports.lte(ZERO)) {
      throw new Error("Token amounts must be greater than zero");
    }

    const initPrice = quoteAmount / baseAmount;
    const initSqrtPrice = getSqrtPriceFromPrice(
      initPrice.toString(),
      baseMeta.decimals,
      quoteMeta.decimals
    );

    const configs = await this.cpAmm.getAllConfigs();
    const config =
      configs?.find((cfg) =>
        cfg?.account?.poolCreatorAuthority?.equals?.(
          new PublicKey("11111111111111111111111111111111")
        )
      ) || configs?.[0];

    if (!config) {
      throw new Error("Unable to resolve Meteora config");
    }

    const configPk = config.publicKey;
    const configState = await this.cpAmm.fetchConfigState(configPk);

    const poolAddress = derivePoolAddress(configPk, baseMeta.mint, quoteMeta.mint);

    const existingPool = await this.connection.getAccountInfo(poolAddress);
    if (existingPool) {
      throw new Error(
        "A Meteora pool already exists for this token pair. Please add liquidity instead."
      );
    }

    const depositQuote = this.cpAmm.getDepositQuote({
      inAmount: baseAmountLamports,
      isTokenA: true,
      minSqrtPrice: configState.sqrtMinPrice,
      maxSqrtPrice: configState.sqrtMaxPrice,
      sqrtPrice: initSqrtPrice,
      inputTokenInfo: { mint: baseMeta.mintInfo, currentEpoch: 0 },
      outputTokenInfo: { mint: quoteMeta.mintInfo, currentEpoch: 0 },
    });

    const { consumedInputAmount, outputAmount, liquidityDelta } = depositQuote;

    if (consumedInputAmount.gt(baseAmountLamports)) {
      throw new Error("Insufficient base token amount for desired price");
    }
    if (outputAmount.gt(quoteAmountLamports)) {
      throw new Error("Insufficient quote token amount for desired price");
    }

    const [payerTokenA, payerTokenB] = await Promise.all([
      getOrCreateATAInstruction(
        this.connection,
        baseMeta.mint,
        payer,
        payer,
        false,
        baseMeta.programId
      ),
      getOrCreateATAInstruction(
        this.connection,
        quoteMeta.mint,
        payer,
        payer,
        false,
        quoteMeta.programId
      ),
    ]);

    try {
      await getAccount(this.connection, payerTokenA.ataPubkey);
    } catch {
      if (payerTokenA.ix) instructions.push(payerTokenA.ix);
    }
    try {
      await getAccount(this.connection, payerTokenB.ataPubkey);
    } catch {
      if (payerTokenB.ix) instructions.push(payerTokenB.ix);
    }

    const positionNft = Keypair.generate();
    signers.push(positionNft);

    const builderTx = await this.cpAmm.createPool({
      creator: payer,
      payer,
      config: configPk,
      positionNft: positionNft.publicKey,
      tokenAMint: baseMeta.mint,
      tokenBMint: quoteMeta.mint,
      initSqrtPrice,
      liquidityDelta,
      tokenAAmount: consumedInputAmount,
      tokenBAmount: outputAmount,
      activationPoint: null,
      tokenAProgram: baseMeta.programId,
      tokenBProgram: quoteMeta.programId,
    });

    instructions.push(...this.buildComputeBudgetIxs());
    instructions.push(...builderTx.instructions);

    const feeWallet = new PublicKey(getPlatformFeeWallet());
    const feeAmount = Math.floor(PLATFORM_FEES.LIQUIDITY_POOL_CREATION * LAMPORTS_PER_SOL);
    instructions.push(
      SystemProgram.transfer({
        fromPubkey: payer,
        toPubkey: feeWallet,
        lamports: feeAmount,
      })
    );

    return {
      instructions,
      signers,
      poolAddress: poolAddress.toBase58(),
      positionNft,
    };
  }

  async addLiquidity(
    poolAddress: string,
    positionMint: string,
    tokenAAmount: number | undefined,
    tokenBAmount: number | undefined,
    slippagePercent: number = 0.5,
    payer: PublicKey
  ): Promise<TransactionInstruction[]> {
    const instructions: TransactionInstruction[] = [];
    const poolPk = new PublicKey(poolAddress);
    const positionMintPk = new PublicKey(positionMint);
    const positionPk = derivePositionAddress(positionMintPk);

    const [poolState, positionState] = await Promise.all([
      this.cpAmm.fetchPoolState(poolPk),
      this.cpAmm.fetchPositionState(positionPk),
    ]);

    const [tokenAInfo, tokenBInfo] = await Promise.all([
      this.fetchMintInfo(poolState.tokenAMint),
      this.fetchMintInfo(poolState.tokenBMint),
    ]);

    const desiredTokenA =
      tokenAAmount !== undefined ? this.uiAmountToBN(tokenAAmount, tokenAInfo.decimals) : ZERO;
    const desiredTokenB =
      tokenBAmount !== undefined ? this.uiAmountToBN(tokenBAmount, tokenBInfo.decimals) : ZERO;

    if (desiredTokenA.isZero() && desiredTokenB.isZero()) {
      throw new Error("Specify at least one token amount to add liquidity");
    }

    let isTokenAInput: boolean;
    let inputAmount: BN;
    let depositQuote: {
      consumedInputAmount: BN;
      outputAmount: BN;
      liquidityDelta: BN;
    };

    if (!desiredTokenA.isZero() && !desiredTokenB.isZero()) {
      const quoteA = this.cpAmm.getDepositQuote({
        inAmount: desiredTokenA,
        isTokenA: true,
        minSqrtPrice: poolState.sqrtMinPrice,
        maxSqrtPrice: poolState.sqrtMaxPrice,
        sqrtPrice: poolState.sqrtPrice,
        inputTokenInfo: { mint: tokenAInfo.mintInfo, currentEpoch: 0 },
        outputTokenInfo: { mint: tokenBInfo.mintInfo, currentEpoch: 0 },
      });
      const quoteB = this.cpAmm.getDepositQuote({
        inAmount: desiredTokenB,
        isTokenA: false,
        minSqrtPrice: poolState.sqrtMinPrice,
        maxSqrtPrice: poolState.sqrtMaxPrice,
        sqrtPrice: poolState.sqrtPrice,
        inputTokenInfo: { mint: tokenBInfo.mintInfo, currentEpoch: 0 },
        outputTokenInfo: { mint: tokenAInfo.mintInfo, currentEpoch: 0 },
      });
      const quoteAValid = quoteA.outputAmount.lte(desiredTokenB);
      const quoteBValid = quoteB.outputAmount.lte(desiredTokenA);
      if (quoteAValid) {
        isTokenAInput = true;
        inputAmount = desiredTokenA;
        depositQuote = quoteA;
      } else if (quoteBValid) {
        isTokenAInput = false;
        inputAmount = desiredTokenB;
        depositQuote = quoteB;
      } else {
        const excessA = quoteA.outputAmount.sub(desiredTokenB);
        const excessB = quoteB.outputAmount.sub(desiredTokenA);
        if (excessA.lt(excessB)) {
          isTokenAInput = true;
          inputAmount = desiredTokenA;
          depositQuote = quoteA;
        } else {
          isTokenAInput = false;
          inputAmount = desiredTokenB;
          depositQuote = quoteB;
        }
      }
    } else {
      isTokenAInput = desiredTokenA.gt(ZERO) || desiredTokenB.isZero();
      inputAmount = isTokenAInput ? desiredTokenA : desiredTokenB;
      if (inputAmount.isZero()) throw new Error("Input amount must be greater than zero");
      depositQuote = this.cpAmm.getDepositQuote({
        inAmount: inputAmount,
        isTokenA: isTokenAInput,
        minSqrtPrice: poolState.sqrtMinPrice,
        maxSqrtPrice: poolState.sqrtMaxPrice,
        sqrtPrice: poolState.sqrtPrice,
        inputTokenInfo: {
          mint: (isTokenAInput ? tokenAInfo : tokenBInfo).mintInfo,
          currentEpoch: 0,
        },
        outputTokenInfo: {
          mint: (isTokenAInput ? tokenBInfo : tokenAInfo).mintInfo,
          currentEpoch: 0,
        },
      });
    }

    const tokenAContribution = isTokenAInput
      ? depositQuote.consumedInputAmount
      : depositQuote.outputAmount;
    const tokenBContribution = isTokenAInput
      ? depositQuote.outputAmount
      : depositQuote.consumedInputAmount;

    if (!desiredTokenA.isZero() && tokenAContribution.gt(desiredTokenA)) {
      throw new Error(
        `Pool requires ${this.bnToUiAmount(tokenAContribution, tokenAInfo.decimals)} token A, but you provided ${tokenAAmount}`
      );
    }
    if (!desiredTokenB.isZero() && tokenBContribution.gt(desiredTokenB)) {
      throw new Error(
        `Pool requires ${this.bnToUiAmount(tokenBContribution, tokenBInfo.decimals)} token B, but you provided ${tokenBAmount}`
      );
    }

    const slippageBps = Math.round(slippagePercent * 100);
    const slippageDeltaA = tokenAContribution.mul(new BN(slippageBps)).div(new BN(10000));
    const slippageDeltaB = tokenBContribution.mul(new BN(slippageBps)).div(new BN(10000));
    const maxTokenA = tokenAContribution.add(slippageDeltaA);
    const maxTokenB = tokenBContribution.add(slippageDeltaB);

    const [tokenAAtaInfo, tokenBAtaInfo] = await Promise.all([
      getOrCreateATAInstruction(
        this.connection,
        poolState.tokenAMint,
        payer,
        payer,
        false,
        tokenAInfo.programId
      ),
      getOrCreateATAInstruction(
        this.connection,
        poolState.tokenBMint,
        payer,
        payer,
        false,
        tokenBInfo.programId
      ),
    ]);

    if (tokenAAtaInfo.ix) instructions.push(tokenAAtaInfo.ix);
    if (tokenBAtaInfo.ix) instructions.push(tokenBAtaInfo.ix);

    const positionNftAccount = derivePositionNftAccount(positionMintPk);

    const builderTx = await this.cpAmm.addLiquidity({
      owner: payer,
      position: positionPk,
      pool: poolPk,
      positionNftAccount,
      liquidityDelta: depositQuote.liquidityDelta,
      maxAmountTokenA: maxTokenA,
      maxAmountTokenB: maxTokenB,
      tokenAAmountThreshold: maxTokenA,
      tokenBAmountThreshold: maxTokenB,
      tokenAMint: poolState.tokenAMint,
      tokenBMint: poolState.tokenBMint,
      tokenAVault: poolState.tokenAVault,
      tokenBVault: poolState.tokenBVault,
      tokenAProgram: tokenAInfo.programId,
      tokenBProgram: tokenBInfo.programId,
    });

    instructions.push(...this.buildComputeBudgetIxs());
    instructions.push(...builderTx.instructions);

    const feeWallet = new PublicKey(getPlatformFeeWallet());
    const feeAmount = Math.floor(PLATFORM_FEES.LIQUIDITY_ADD * LAMPORTS_PER_SOL);
    instructions.push(
      SystemProgram.transfer({
        fromPubkey: payer,
        toPubkey: feeWallet,
        lamports: feeAmount,
      })
    );

    return instructions;
  }

  async removeLiquidity(
    poolAddress: string,
    positionMint: string,
    percentage: number,
    slippagePercent: number = 0.5,
    payer: PublicKey
  ): Promise<TransactionInstruction[]> {
    const instructions: TransactionInstruction[] = [];
    const poolPk = new PublicKey(poolAddress);
    const positionMintPk = new PublicKey(positionMint);
    const positionPk = derivePositionAddress(positionMintPk);

    const [poolState, positionState] = await Promise.all([
      this.cpAmm.fetchPoolState(poolPk),
      this.cpAmm.fetchPositionState(positionPk),
    ]);

    const percentageBps = Math.min(Math.max(percentage, 0), 1);
    const percentageBN = new BN(Math.round(percentageBps * 10000));
    const liquidityToRemove = positionState.unlockedLiquidity.mul(percentageBN).div(new BN(10000));

    if (liquidityToRemove.lte(ZERO)) {
      throw new Error("Nothing to remove from this position");
    }

    const [tokenAInfo, tokenBInfo] = await Promise.all([
      this.fetchMintInfo(poolState.tokenAMint),
      this.fetchMintInfo(poolState.tokenBMint),
    ]);

    const withdrawQuote = this.cpAmm.getWithdrawQuote({
      liquidityDelta: liquidityToRemove,
      minSqrtPrice: poolState.sqrtMinPrice,
      maxSqrtPrice: poolState.sqrtMaxPrice,
      sqrtPrice: poolState.sqrtPrice,
      tokenATokenInfo: { mint: tokenAInfo.mintInfo, currentEpoch: 0 },
      tokenBTokenInfo: { mint: tokenBInfo.mintInfo, currentEpoch: 0 },
    });

    if (!withdrawQuote?.outAmountA || !withdrawQuote?.outAmountB) {
      throw new Error("Failed to get withdraw quote");
    }

    const slippageBps = Math.round(slippagePercent * 100);
    const slippageDeltaA = withdrawQuote.outAmountA.mul(new BN(slippageBps)).div(new BN(10000));
    const slippageDeltaB = withdrawQuote.outAmountB.mul(new BN(slippageBps)).div(new BN(10000));
    const minTokenA = withdrawQuote.outAmountA.sub(slippageDeltaA);
    const minTokenB = withdrawQuote.outAmountB.sub(slippageDeltaB);

    const [tokenAAtaInfo, tokenBAtaInfo] = await Promise.all([
      getOrCreateATAInstruction(
        this.connection,
        poolState.tokenAMint,
        payer,
        payer,
        false,
        tokenAInfo.programId
      ),
      getOrCreateATAInstruction(
        this.connection,
        poolState.tokenBMint,
        payer,
        payer,
        false,
        tokenBInfo.programId
      ),
    ]);

    if (tokenAAtaInfo.ix) instructions.push(tokenAAtaInfo.ix);
    if (tokenBAtaInfo.ix) instructions.push(tokenBAtaInfo.ix);

    const positionNftAccount = derivePositionNftAccount(positionMintPk);

    let vestingAccounts: { account: PublicKey; vestingState: unknown }[] = [];
    try {
      const vestings = await this.cpAmm.getAllVestingsByPosition(positionPk);
      if (vestings && Array.isArray(vestings)) {
        vestingAccounts = vestings.map(({ publicKey, account }) => ({
          account: publicKey,
          vestingState: account,
        }));
      }
    } catch {
      // use empty
    }

    const currentPoint = await getCurrentPoint(this.connection, poolState.activationType);

    const builderTx = await this.cpAmm.removeLiquidity({
      owner: payer,
      position: positionPk,
      pool: poolPk,
      positionNftAccount,
      liquidityDelta: liquidityToRemove,
      tokenAAmountThreshold: minTokenA,
      tokenBAmountThreshold: minTokenB,
      tokenAMint: poolState.tokenAMint,
      tokenBMint: poolState.tokenBMint,
      tokenAVault: poolState.tokenAVault,
      tokenBVault: poolState.tokenBVault,
      tokenAProgram: tokenAInfo.programId,
      tokenBProgram: tokenBInfo.programId,
      vestings: vestingAccounts as Parameters<CpAmm["removeLiquidity"]>[0]["vestings"],
      currentPoint,
    });

    instructions.push(...this.buildComputeBudgetIxs());
    instructions.push(...builderTx.instructions);

    const feeWallet = new PublicKey(getPlatformFeeWallet());
    const feeAmount = Math.floor(PLATFORM_FEES.LIQUIDITY_REMOVE * LAMPORTS_PER_SOL);
    instructions.push(
      SystemProgram.transfer({
        fromPubkey: payer,
        toPubkey: feeWallet,
        lamports: feeAmount,
      })
    );

    return instructions;
  }

  async lockLiquidity(
    poolAddress: string,
    positionMint: string,
    _lockPercentage: number,
    permanent: boolean,
    payer: PublicKey
  ): Promise<TransactionInstruction[]> {
    const instructions: TransactionInstruction[] = [];
    const poolPk = new PublicKey(poolAddress);
    const positionMintPk = new PublicKey(positionMint);
    const positionPk = derivePositionAddress(positionMintPk);
    const positionNftAccount = derivePositionNftAccount(positionMintPk);

    const positionState = await this.cpAmm.fetchPositionState(positionPk);
    if (!positionState.pool.equals(poolPk)) {
      throw new Error(
        `Position belongs to different pool. Expected ${poolAddress}, got ${positionState.pool.toBase58()}`
      );
    }

    const unlockedLiquidityValue = positionState.unlockedLiquidity;
    const unlockedLiquidity =
      unlockedLiquidityValue instanceof BN
        ? unlockedLiquidityValue
        : new BN(String(unlockedLiquidityValue || "0"));

    const permanentLockedValue = positionState.permanentLockedLiquidity;
    const permanentLocked =
      permanentLockedValue instanceof BN
        ? permanentLockedValue
        : new BN(String(permanentLockedValue || "0"));
    const vestedLiquidityValue = positionState.vestedLiquidity;
    const vestedLiquidity =
      vestedLiquidityValue instanceof BN
        ? vestedLiquidityValue
        : new BN(String(vestedLiquidityValue || "0"));

    if (unlockedLiquidity.lte(ZERO)) {
      if (permanentLocked.gt(ZERO)) {
        throw new Error(
          "This position is already permanently locked. You can claim fees but cannot lock more liquidity."
        );
      }
      if (vestedLiquidity.gt(ZERO)) {
        throw new Error(
          "This position has vested (timed) locked liquidity. Only unlocked liquidity can be permanently locked."
        );
      }
      throw new Error(
        "Nothing to lock. This LP position has no unlocked liquidity. Add liquidity first or use a position with unlocked liquidity."
      );
    }

    if (!permanent) {
      throw new Error("Timed locks are not yet implemented. Use permanent lock for now.");
    }

    const liquidityToLock = unlockedLiquidity;

    const cpAmmAny = this.cpAmm as unknown as {
      _program: {
        methods: {
          permanentLockPosition: (l: BN) => {
            accountsPartial: (a: object) => {
              transaction: () => Promise<{ instructions: TransactionInstruction[] } | null>;
              instruction: () => Promise<TransactionInstruction>;
            };
          };
        };
      };
    };
    const builder = cpAmmAny._program.methods
      .permanentLockPosition(liquidityToLock)
      .accountsPartial({
        position: positionPk,
        positionNftAccount,
        pool: poolPk,
        owner: payer,
      });

    try {
      const builtTx = await builder.transaction();
      if (!builtTx?.instructions?.length) {
        const instruction = await builder.instruction();
        if (instruction) instructions.push(instruction);
        else throw new Error("Both .transaction() and .instruction() returned empty");
      } else {
        instructions.push(...builtTx.instructions);
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      throw new Error(`Failed to build lock liquidity transaction: ${message}`);
    }

    const computeIxs = this.buildComputeBudgetIxs(350000, 10000);
    const feeWallet = new PublicKey(getPlatformFeeWallet());
    const feeAmount = Math.floor(PLATFORM_FEES.LOCK_LIQUIDITY * LAMPORTS_PER_SOL);
    const finalInstructions: TransactionInstruction[] = [];
    finalInstructions.push(...computeIxs);
    finalInstructions.push(
      SystemProgram.transfer({
        fromPubkey: payer,
        toPubkey: feeWallet,
        lamports: feeAmount,
      })
    );
    finalInstructions.push(...instructions);
    return finalInstructions;
  }

  async claimPositionFee(
    poolAddress: string,
    positionMint: string,
    payer: PublicKey
  ): Promise<TransactionInstruction[]> {
    const instructions: TransactionInstruction[] = [];
    const poolPk = new PublicKey(poolAddress);
    const positionMintPk = new PublicKey(positionMint);
    const positionPk = derivePositionAddress(positionMintPk);
    const positionNftAccount = derivePositionNftAccount(positionMintPk);

    const [positionState, poolState] = await Promise.all([
      this.cpAmm.fetchPositionState(positionPk),
      this.cpAmm.fetchPoolState(poolPk),
    ]);

    if (!positionState.pool.equals(poolPk)) {
      throw new Error(
        `Position belongs to different pool. Expected ${poolAddress}, got ${positionState.pool.toBase58()}`
      );
    }

    const tokenAMint = poolState.tokenAMint;
    const tokenBMint = poolState.tokenBMint;
    const tokenAProgram = TOKEN_PROGRAM_ID;
    const tokenBProgram = TOKEN_PROGRAM_ID;

    const [userTokenAAccount, userTokenBAccount] = await Promise.all([
      getOrCreateATAInstruction(
        this.connection,
        tokenAMint,
        payer,
        payer,
        false,
        tokenAProgram
      ),
      getOrCreateATAInstruction(
        this.connection,
        tokenBMint,
        payer,
        payer,
        false,
        tokenBProgram
      ),
    ]);

    if (userTokenAAccount.ix) instructions.push(userTokenAAccount.ix);
    if (userTokenBAccount.ix) instructions.push(userTokenBAccount.ix);

    const computeIxs = this.buildComputeBudgetIxs(350000, 10000);
    instructions.push(...computeIxs);

    const POOL_AUTHORITY = new PublicKey("HLnpSz9h2S4hiLQ43rnSD9XkcUThA7B8hQMKmDaiTLcC");

    const cpAmmAny = this.cpAmm as unknown as {
      _program: {
        methods: {
          claimPositionFee: () => {
            accounts: (a: object) => { transaction: () => Promise<{ instructions: TransactionInstruction[] } | null> };
            accountsPartial: (a: object) => { transaction: () => Promise<{ instructions: TransactionInstruction[] } | null> };
          };
        };
      };
    };
    const builder = cpAmmAny._program.methods.claimPositionFee().accounts({
      poolAuthority: POOL_AUTHORITY,
      pool: poolPk,
      position: positionPk,
      tokenAAccount: userTokenAAccount.ataPubkey,
      tokenBAccount: userTokenBAccount.ataPubkey,
      tokenAVault: poolState.tokenAVault,
      tokenBVault: poolState.tokenBVault,
      tokenAMint,
      tokenBMint,
      positionNftAccount,
      owner: payer,
      tokenAProgram,
      tokenBProgram,
    });

    try {
      const builtTx = await builder.transaction();
      if (!builtTx?.instructions?.length) throw new Error("Transaction has no instructions");
      instructions.push(...builtTx.instructions);
    } catch {
      const builderPartial = cpAmmAny._program.methods.claimPositionFee().accountsPartial({
        pool: poolPk,
        position: positionPk,
        tokenAAccount: userTokenAAccount.ataPubkey,
        tokenBAccount: userTokenBAccount.ataPubkey,
        owner: payer,
      });
      const builtTxPartial = await builderPartial.transaction();
      if (!builtTxPartial?.instructions?.length) throw new Error("Partial accounts also failed");
      instructions.push(...builtTxPartial.instructions);
    }

    const feeWallet = new PublicKey(getPlatformFeeWallet());
    const feeAmount = Math.floor(PLATFORM_FEES.CLAIM_FEES * LAMPORTS_PER_SOL);
    instructions.push(
      SystemProgram.transfer({
        fromPubkey: payer,
        toPubkey: feeWallet,
        lamports: feeAmount,
      })
    );

    return instructions;
  }

  async burnLiquidity(
    poolAddress: string,
    positionMint: string,
    payer: PublicKey
  ): Promise<TransactionInstruction[]> {
    const instructions: TransactionInstruction[] = [];
    const poolPk = new PublicKey(poolAddress);
    const positionMintPk = new PublicKey(positionMint);
    const positionPk = derivePositionAddress(positionMintPk);

    const positionState = await this.cpAmm.fetchPositionState(positionPk);
    if (!positionState.pool.equals(poolPk)) {
      throw new Error(
        `Position belongs to different pool. Expected ${poolAddress}, got ${positionState.pool.toBase58()}`
      );
    }

    const DEAD_ADDRESS = new PublicKey("11111111111111111111111111111111");
    const positionNftAccount = getAssociatedTokenAddressSync(
      positionMintPk,
      payer,
      false,
      TOKEN_PROGRAM_ID
    );
    const deadNftAccount = getAssociatedTokenAddressSync(
      positionMintPk,
      DEAD_ADDRESS,
      false,
      TOKEN_PROGRAM_ID
    );

    const transferIx = createTransferInstruction(
      positionNftAccount,
      deadNftAccount,
      payer,
      1,
      [],
      TOKEN_PROGRAM_ID
    );
    instructions.push(transferIx);
    instructions.push(...this.buildComputeBudgetIxs());

    const feeWallet = new PublicKey(getPlatformFeeWallet());
    const feeAmount = Math.floor(PLATFORM_FEES.LIQUIDITY_BURN * LAMPORTS_PER_SOL);
    instructions.push(
      SystemProgram.transfer({
        fromPubkey: payer,
        toPubkey: feeWallet,
        lamports: feeAmount,
      })
    );

    return instructions;
  }
}
