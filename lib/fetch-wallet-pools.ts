import { Connection, PublicKey } from "@solana/web3.js";
import { TOKEN_PROGRAM_ID } from "@solana/spl-token";
import { CpAmm, derivePositionAddress } from "@meteora-ag/cp-amm-sdk";
import { getPoolMemory } from "@/lib/pool-memory";

export interface WalletPool {
  poolAddress: string;
  positionNftMint: string;
  tokenAMint: string;
  tokenBMint: string;
  unlockedLiquidity?: string;
}

export async function fetchWalletPools(
  connection: Connection,
  walletAddress: PublicKey
): Promise<WalletPool[]> {
  try {
    const tokenAccounts = await connection.getParsedTokenAccountsByOwner(walletAddress, {
      programId: TOKEN_PROGRAM_ID,
    });

    const pools: WalletPool[] = [];
    const cpAmm = new CpAmm(connection);

    for (const account of tokenAccounts.value) {
      try {
        const parsedInfo = account.account.data.parsed.info;
        const uiAmount = parsedInfo.tokenAmount.uiAmount;
        const amount = parsedInfo.tokenAmount.amount;

        if (uiAmount === 0 || (uiAmount > 1 && amount !== "1")) continue;

        const mintAddress = parsedInfo.mint;
        const mintPubkey = new PublicKey(mintAddress);

        try {
          const positionPda = derivePositionAddress(mintPubkey);
          const positionState = await cpAmm.fetchPositionState(positionPda);
          const poolState = await cpAmm.fetchPoolState(positionState.pool);

          pools.push({
            poolAddress: positionState.pool.toBase58(),
            positionNftMint: mintAddress,
            tokenAMint: poolState.tokenAMint.toBase58(),
            tokenBMint: poolState.tokenBMint.toBase58(),
            unlockedLiquidity: positionState.unlockedLiquidity?.toString(),
          });
        } catch {
          continue;
        }
      } catch {
        continue;
      }
    }

    try {
      const savedPools = getPoolMemory();
      for (const [poolAddress, poolData] of Object.entries(savedPools)) {
        if (!pools.find((p) => p.poolAddress === poolAddress)) {
          try {
            const poolState = await cpAmm.fetchPoolState(new PublicKey(poolAddress));
            pools.push({
              poolAddress: poolData.poolAddress,
              positionNftMint: poolData.positionNftMint || "",
              tokenAMint: poolState.tokenAMint.toBase58(),
              tokenBMint: poolState.tokenBMint.toBase58(),
            });
          } catch {
            // skip
          }
        }
      }
    } catch {
      // skip
    }

    return pools;
  } catch (error) {
    console.error("Error fetching wallet pools:", error);
    return [];
  }
}

export async function fetchPoolByPositionNft(
  connection: Connection,
  positionNftMint: string
): Promise<WalletPool | null> {
  try {
    const cpAmm = new CpAmm(connection);
    const positionMintPubkey = new PublicKey(positionNftMint);
    const positionPda = derivePositionAddress(positionMintPubkey);

    const positionState = await cpAmm.fetchPositionState(positionPda);
    const poolState = await cpAmm.fetchPoolState(positionState.pool);

    return {
      poolAddress: positionState.pool.toBase58(),
      positionNftMint,
      tokenAMint: poolState.tokenAMint.toBase58(),
      tokenBMint: poolState.tokenBMint.toBase58(),
      unlockedLiquidity: positionState.unlockedLiquidity?.toString(),
    };
  } catch (error) {
    console.error("Error fetching pool by position NFT:", error);
    return null;
  }
}
