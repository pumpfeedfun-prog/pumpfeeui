import {
  Connection,
  PublicKey,
  TransactionInstruction,
  AddressLookupTableAccount,
  TransactionMessage,
  VersionedTransaction,
} from "@solana/web3.js";

export class TransactionBatcher {
  private connection: Connection;
  private lookupTables: Map<string, AddressLookupTableAccount> = new Map();

  constructor(connection: Connection) {
    this.connection = connection;
  }

  async fetchLookupTable(address: PublicKey): Promise<AddressLookupTableAccount | null> {
    const addressStr = address.toBase58();
    if (this.lookupTables.has(addressStr)) return this.lookupTables.get(addressStr)!;
    try {
      const lookupTableAccount = await this.connection.getAddressLookupTable(address);
      if (lookupTableAccount.value) {
        this.lookupTables.set(addressStr, lookupTableAccount.value);
        return lookupTableAccount.value;
      }
    } catch (error) {
      console.error("Error fetching lookup table:", error);
    }
    return null;
  }

  async createVersionedTransaction(
    instructions: TransactionInstruction[],
    payer: PublicKey,
    lookupTableAddresses?: PublicKey[]
  ): Promise<VersionedTransaction> {
    const lookupTables: AddressLookupTableAccount[] = [];
    if (lookupTableAddresses) {
      for (const address of lookupTableAddresses) {
        const table = await this.fetchLookupTable(address);
        if (table) lookupTables.push(table);
      }
    }
    const messageV0 = new TransactionMessage({
      payerKey: payer,
      recentBlockhash: (await this.connection.getLatestBlockhash()).blockhash,
      instructions,
    }).compileToV0Message(lookupTables);
    return new VersionedTransaction(messageV0);
  }

  async batchInstructions(
    instructions: TransactionInstruction[],
    payer: PublicKey,
    lookupTableAddresses?: PublicKey[]
  ): Promise<VersionedTransaction> {
    return this.createVersionedTransaction(instructions, payer, lookupTableAddresses);
  }

  async getCommonLookupTables(
    network: "mainnet-beta" | "devnet" = "mainnet-beta"
  ): Promise<PublicKey[]> {
    return [];
  }
}

export async function createBatchedTransaction(
  connection: Connection,
  instructions: TransactionInstruction[],
  payer: PublicKey,
  lookupTableAddresses?: PublicKey[],
  network?: "mainnet-beta" | "devnet"
): Promise<VersionedTransaction> {
  const batcher = new TransactionBatcher(connection);
  let tables = lookupTableAddresses;
  if (!tables || tables.length === 0) {
    tables = await batcher.getCommonLookupTables(network || "mainnet-beta");
  }
  return batcher.batchInstructions(instructions, payer, tables);
}

export async function confirmTransactionWithTimeout(
  connection: Connection,
  signature: string,
  network: "mainnet-beta" | "devnet" = "mainnet-beta"
): Promise<{ value: { err: unknown } }> {
  try {
    return await connection.confirmTransaction(signature, "confirmed");
  } catch (error: unknown) {
    const err = error as { name?: string; message?: string };
    if (
      err.name === "TransactionExpiredTimeoutError" ||
      err.message?.includes("timeout")
    ) {
      const maxRetries = network === "mainnet-beta" ? 5 : 2;
      const retryDelay = 2000;
      for (let i = 0; i < maxRetries; i++) {
        await new Promise((r) => setTimeout(r, retryDelay));
        try {
          const status = await connection.getSignatureStatus(signature);
          if (status.value) {
            if (status.value.err) return { value: { err: status.value.err } };
            if (
              status.value.confirmationStatus === "confirmed" ||
              status.value.confirmationStatus === "finalized" ||
              (status.value.confirmations != null && status.value.confirmations > 0)
            ) {
              return { value: { err: null } };
            }
          }
        } catch {
          if (i === maxRetries - 1) throw error;
        }
      }
      throw new Error(
        `Transaction confirmation timeout on ${network}. Check: https://solscan.io/tx/${signature}${network === "devnet" ? "?cluster=devnet" : ""}`
      );
    }
    throw error;
  }
}
