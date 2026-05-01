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
  const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
  const explorerUrl = `https://solscan.io/tx/${signature}${network === "devnet" ? "?cluster=devnet" : ""}`;
  const timeoutMs = network === "devnet" ? 180000 : 90000;
  const pollMs = network === "devnet" ? 1500 : 1200;
  const startedAt = Date.now();

  const waitForConfirmationByPolling = async (): Promise<{ value: { err: unknown } }> => {
    let transientRpcErrors = 0;
    while (Date.now() - startedAt < timeoutMs) {
      try {
        const statuses = await connection.getSignatureStatuses([signature], {
          searchTransactionHistory: true,
        });
        const status = statuses.value[0];
        if (status) {
          if (status.err) return { value: { err: status.err } };
          if (
            status.confirmationStatus === "confirmed" ||
            status.confirmationStatus === "finalized" ||
            (status.confirmations != null && status.confirmations > 0)
          ) {
            return { value: { err: null } };
          }
        }
      } catch {
        transientRpcErrors++;
      }

      // Some devnet RPCs index signature status late; transaction lookup can surface it first.
      try {
        const tx = await connection.getTransaction(signature, {
          commitment: "confirmed",
          maxSupportedTransactionVersion: 0,
        });
        if (tx?.meta) {
          if (tx.meta.err) return { value: { err: tx.meta.err } };
          return { value: { err: null } };
        }
      } catch {
        transientRpcErrors++;
      }

      // Keep polling even through transient RPC failures; devnet is often noisy.
      if (transientRpcErrors > 20 && network !== "devnet") {
        break;
      }
      await sleep(pollMs);
    }

    throw new Error(
      `Transaction confirmation timeout on ${network}. Check: ${explorerUrl}`
    );
  };

  try {
    return await connection.confirmTransaction(signature, "confirmed");
  } catch (error: unknown) {
    const err = error as { name?: string; message?: string };
    if (
      err.name === "TransactionExpiredTimeoutError" ||
      err.message?.includes("timeout")
    ) {
      return waitForConfirmationByPolling();
    }
    throw error;
  }
}
