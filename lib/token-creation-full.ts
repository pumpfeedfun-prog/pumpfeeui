import {
  Connection,
  Keypair,
  PublicKey,
  SystemProgram,
  TransactionInstruction,
  ComputeBudgetProgram,
} from "@solana/web3.js";
import {
  createInitializeMint2Instruction,
  getAssociatedTokenAddressSync,
  createAssociatedTokenAccountInstruction,
  createMintToInstruction,
  createSetAuthorityInstruction,
  TOKEN_PROGRAM_ID,
  MINT_SIZE,
  getMinimumBalanceForRentExemptMint,
  AuthorityType,
  getAccount,
  TokenAccountNotFoundError,
} from "@solana/spl-token";
import { Buffer } from "buffer";
import { getRandomFeeWallet, PLATFORM_FEES } from "@/lib/config";
import { LAMPORTS_PER_SOL } from "@solana/web3.js";
import { TokenCreationParams } from "@/lib/token-creation";

const TOKEN_METADATA_PROGRAM_ID = new PublicKey(
  "metaqbxxUerdq28cj1RbAWkYQm3ybzjb6a8bt518x1s"
);

let cachedCreateMetadataInstruction: ((...args: unknown[]) => TransactionInstruction) | null = null;
type UpdateMetadataV2Fn = (accounts: { metadata: PublicKey; updateAuthority: PublicKey }, args: unknown, programId?: PublicKey) => TransactionInstruction;
let cachedUpdateMetadataV2Instruction: UpdateMetadataV2Fn | null = null;

async function getCreateMetadataInstruction(): Promise<
  (args: unknown, args2: unknown) => TransactionInstruction
> {
  if (cachedCreateMetadataInstruction) {
    return cachedCreateMetadataInstruction as (args: unknown, args2: unknown) => TransactionInstruction;
  }
  try {
    const mod = await import("@metaplex-foundation/mpl-token-metadata");
    let fn = (mod as { createCreateMetadataAccountV3Instruction?: (a: unknown, b: unknown) => TransactionInstruction })
      .createCreateMetadataAccountV3Instruction;
    if (!fn) {
      const generated = await import("@metaplex-foundation/mpl-token-metadata/dist/src/generated/instructions/CreateMetadataAccountV3");
      fn = (generated as { createCreateMetadataAccountV3Instruction?: (a: unknown, b: unknown) => TransactionInstruction })
        .createCreateMetadataAccountV3Instruction;
    }
    if (!fn) throw new Error("Metaplex createCreateMetadataAccountV3Instruction not found");
    cachedCreateMetadataInstruction = fn;
    return fn;
  } catch (e) {
    console.error("Error loading Metaplex instruction:", e);
    throw new Error("Failed to load Metaplex createCreateMetadataAccountV3Instruction");
  }
}

async function getUpdateMetadataAccountV2Instruction(): Promise<UpdateMetadataV2Fn> {
  if (cachedUpdateMetadataV2Instruction) return cachedUpdateMetadataV2Instruction;
  try {
    const mod = await import("@metaplex-foundation/mpl-token-metadata/dist/src/generated/instructions/UpdateMetadataAccountV2");
    const fn = (mod as { createUpdateMetadataAccountV2Instruction?: UpdateMetadataV2Fn }).createUpdateMetadataAccountV2Instruction;
    if (!fn) throw new Error("Metaplex createUpdateMetadataAccountV2Instruction not found");
    cachedUpdateMetadataV2Instruction = fn;
    return fn;
  } catch (e) {
    console.error("Error loading Metaplex UpdateMetadataAccountV2:", e);
    throw new Error("Failed to load Metaplex createUpdateMetadataAccountV2Instruction");
  }
}

export class FullTokenCreator {
  private connection: Connection;

  constructor(connection: Connection) {
    this.connection = connection;
  }

  calculateCost(params: TokenCreationParams): number {
    let fee = PLATFORM_FEES.TOKEN_CREATION_BASE;
    if (params.revokeMintAuthority) fee += PLATFORM_FEES.REVOKE_MINT_AUTHORITY;
    if (params.revokeFreezeAuthority) fee += PLATFORM_FEES.REVOKE_FREEZE_AUTHORITY;
    if (params.revokeUpdateAuthority) fee += PLATFORM_FEES.REVOKE_UPDATE_AUTHORITY;
    const hasAdvancedWebsite =
      params.creatorWebsite !== undefined &&
      params.creatorWebsite !== null &&
      params.creatorWebsite !== "" &&
      typeof params.creatorWebsite === "string" &&
      params.creatorWebsite.trim().length > 0;
    const hasAdvancedName =
      params.creatorName !== undefined &&
      params.creatorName !== null &&
      params.creatorName !== "" &&
      typeof params.creatorName === "string" &&
      params.creatorName.trim().length > 0;
    if (hasAdvancedWebsite || hasAdvancedName) fee += PLATFORM_FEES.ADVANCED_FEATURES;
    return fee;
  }

  async createTokenWithMetadata(
    params: TokenCreationParams,
    payer: PublicKey,
    metadataUri: string
  ): Promise<{
    instructions: TransactionInstruction[];
    feeInstruction: TransactionInstruction;
    mintKeypair: Keypair;
  } | null> {
    try {
      const instructions: TransactionInstruction[] = [];
      const mintKeypair = Keypair.generate();
      const mintPublicKey = mintKeypair.publicKey;

      instructions.push(
        ComputeBudgetProgram.setComputeUnitLimit({ units: 800000 }),
        ComputeBudgetProgram.setComputeUnitPrice({ microLamports: 10000 })
      );

      const mintRent = await getMinimumBalanceForRentExemptMint(this.connection);
      instructions.push(
        SystemProgram.createAccount({
          fromPubkey: payer,
          newAccountPubkey: mintPublicKey,
          space: MINT_SIZE,
          lamports: mintRent,
          programId: TOKEN_PROGRAM_ID,
        })
      );

      const freezeAuthority = params.revokeFreezeAuthority ? payer : null;
      instructions.push(
        createInitializeMint2Instruction(
          mintPublicKey,
          params.decimals,
          payer,
          freezeAuthority,
          TOKEN_PROGRAM_ID
        )
      );

      const tokenAccount = getAssociatedTokenAddressSync(
        mintPublicKey,
        payer,
        false,
        TOKEN_PROGRAM_ID
      );

      try {
        await getAccount(this.connection, tokenAccount, "confirmed", TOKEN_PROGRAM_ID);
      } catch (ataErr: unknown) {
        const err = ataErr as { message?: string };
        if (
          ataErr instanceof TokenAccountNotFoundError ||
          (err?.message && err.message.includes("could not find"))
        ) {
          instructions.push(
            createAssociatedTokenAccountInstruction(
              payer,
              tokenAccount,
              payer,
              mintPublicKey,
              TOKEN_PROGRAM_ID
            )
          );
        } else {
          throw ataErr;
        }
      }

      const mintAmount = BigInt(
        Math.floor(params.totalSupply * Math.pow(10, params.decimals))
      );
      instructions.push(
        createMintToInstruction(
          mintPublicKey,
          tokenAccount,
          payer,
          mintAmount,
          [],
          TOKEN_PROGRAM_ID
        )
      );

      const nameBytes = Buffer.from(params.name);
      const symbolBytes = Buffer.from(params.symbol);
      const uriBytes = Buffer.from(metadataUri);
      if (nameBytes.length > 32) throw new Error("Token name must be 32 bytes or less");
      if (symbolBytes.length > 10) throw new Error("Token symbol must be 10 bytes or less");
      if (uriBytes.length > 200) throw new Error("Metadata URI must be 200 bytes or less");

      const [metadataPDA] = PublicKey.findProgramAddressSync(
        [
          Buffer.from("metadata"),
          TOKEN_METADATA_PROGRAM_ID.toBuffer(),
          mintPublicKey.toBuffer(),
        ],
        TOKEN_METADATA_PROGRAM_ID
      );

      const createMetadataIxFn = await getCreateMetadataInstruction();
      const createMetadataIx = createMetadataIxFn(
        {
          metadata: metadataPDA,
          mint: mintPublicKey,
          mintAuthority: payer,
          payer,
          updateAuthority: payer,
        },
        {
          createMetadataAccountArgsV3: {
            data: {
              name: params.name,
              symbol: params.symbol,
              uri: metadataUri,
              sellerFeeBasisPoints: 0,
              creators: null,
              collection: null,
              uses: null,
            },
            isMutable: true,
            collectionDetails: null,
          },
        }
      );
      instructions.push(createMetadataIx);

      if (params.revokeMintAuthority) {
        instructions.push(
          createSetAuthorityInstruction(
            mintPublicKey,
            payer,
            AuthorityType.MintTokens,
            null,
            [],
            TOKEN_PROGRAM_ID
          )
        );
      }
      if (params.revokeFreezeAuthority) {
        instructions.push(
          createSetAuthorityInstruction(
            mintPublicKey,
            payer,
            AuthorityType.FreezeAccount,
            null,
            [],
            TOKEN_PROGRAM_ID
          )
        );
      }

      if (params.revokeUpdateAuthority) {
        const updateIx = await getUpdateMetadataAccountV2Instruction();
        if (updateIx) {
          instructions.push(
            updateIx(
              { metadata: metadataPDA, updateAuthority: payer },
              {
                updateMetadataAccountArgsV2: {
                  data: null,
                  updateAuthority: null,
                  primarySaleHappened: null,
                  isMutable: false,
                },
              },
              TOKEN_METADATA_PROGRAM_ID
            )
          );
        }
      }

      const feeWallet = new PublicKey(getRandomFeeWallet());
      const feeAmount = Math.floor(this.calculateCost(params) * LAMPORTS_PER_SOL);
      const feeInstruction = SystemProgram.transfer({
        fromPubkey: payer,
        toPubkey: feeWallet,
        lamports: feeAmount,
      });

      return { instructions, feeInstruction, mintKeypair };
    } catch (error) {
      console.error("Token creation error:", error);
      return null;
    }
  }

  async uploadImage(file: File): Promise<string | null> {
    try {
      const pinataJwt = process.env.NEXT_PUBLIC_PINATA_JWT || "";
      if (!pinataJwt) throw new Error("Image upload is not configured. Add NEXT_PUBLIC_PINATA_JWT to your .env (get a JWT at pinata.cloud).");
      const formData = new FormData();
      formData.append("file", file);
      const response = await fetch("https://api.pinata.cloud/pinning/pinFileToIPFS", {
        method: "POST",
        headers: { Authorization: `Bearer ${pinataJwt}` },
        body: formData,
      });
      if (!response.ok) {
        const err = await response.json().catch(() => ({ error: "Upload failed" }));
        throw new Error((err as { error?: string }).error || "Failed to upload image");
      }
      const data = (await response.json()) as { IpfsHash: string };
      return `https://gateway.pinata.cloud/ipfs/${data.IpfsHash}`;
    } catch (e) {
      console.error("Image upload error:", e);
      return null;
    }
  }

  async uploadMetadata(
    params: TokenCreationParams,
    imageUri?: string
  ): Promise<string | null> {
    try {
      const pinataJwt = process.env.NEXT_PUBLIC_PINATA_JWT || "";
      if (!pinataJwt) return null;
      const metadata = {
        name: params.name,
        symbol: params.symbol,
        description: params.description || "",
        image: imageUri || params.imageUri || "",
        attributes: [] as unknown[],
        properties: {
          website: params.website || "",
          twitter: params.twitter || "",
          telegram: params.telegram || "",
        },
      };
      const response = await fetch("https://api.pinata.cloud/pinning/pinJSONToIPFS", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${pinataJwt}`,
        },
        body: JSON.stringify(metadata),
      });
      if (!response.ok) {
        const err = await response.json().catch(() => ({ error: "Upload failed" }));
        throw new Error((err as { error?: string }).error || "Failed to upload metadata");
      }
      const data = (await response.json()) as { IpfsHash: string };
      return `https://gateway.pinata.cloud/ipfs/${data.IpfsHash}`;
    } catch (e) {
      console.error("Metadata upload error:", e);
      return null;
    }
  }
}
