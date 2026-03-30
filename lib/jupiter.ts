import {
  Connection,
  PublicKey,
  VersionedTransaction,
  TransactionMessage,
  SystemProgram,
  LAMPORTS_PER_SOL,
  type AddressLookupTableAccount,
} from "@solana/web3.js";
import { getJupiterApiUrl, getJupiterApiKey, getPlatformFeeWallet, PLATFORM_FEES } from "@/lib/config";
import { Buffer } from "buffer";

export interface JupiterQuoteResponse {
  inputMint: string;
  inAmount: string;
  outputMint: string;
  outAmount: string;
  otherAmountThreshold: string;
  swapMode: string;
  slippageBps: number;
  platformFee?: { amount: string; feeBps: number };
  priceImpactPct: string;
  routePlan: unknown[];
  contextSlot: number;
  timeTaken: number;
}

export interface JupiterSwapResponse {
  swapTransaction: string;
}

export class JupiterClient {
  private baseUrl: string;
  private apiKey: string | undefined;

  constructor() {
    this.baseUrl = getJupiterApiUrl();
    this.apiKey = getJupiterApiKey();
  }

  private getHeaders(_requireAuth = false, useXApiKey = true): HeadersInit {
    const headers: HeadersInit = { "Content-Type": "application/json" };
    if (this.apiKey) {
      if (useXApiKey) (headers as Record<string, string>)["x-api-key"] = this.apiKey;
      else (headers as Record<string, string>)["Authorization"] = `Bearer ${this.apiKey}`;
    }
    return headers;
  }

  private async addPlatformFeeToTransaction(
    transaction: VersionedTransaction,
    userPublicKey: string,
    swapAmountInSol: number,
    connection: Connection
  ): Promise<VersionedTransaction> {
    const lookupTables: AddressLookupTableAccount[] = [];
    if (transaction.message.addressTableLookups?.length) {
      for (const lookup of transaction.message.addressTableLookups) {
        try {
          const table = await connection.getAddressLookupTable(lookup.accountKey);
          if (table.value) lookupTables.push(table.value);
        } catch {
          // skip
        }
      }
    }
    const message = TransactionMessage.decompile(transaction.message, {
      addressLookupTableAccounts: lookupTables,
    });
    const feeWallet = new PublicKey(getPlatformFeeWallet());
    const feePercentage = PLATFORM_FEES.SWAP_PERCENTAGE;
    const feeAmountInSol = swapAmountInSol * feePercentage;
    const feeAmount = Math.floor(feeAmountInSol * LAMPORTS_PER_SOL);
    const feeInstruction = SystemProgram.transfer({
      fromPubkey: new PublicKey(userPublicKey),
      toPubkey: feeWallet,
      lamports: feeAmount,
    });
    const COMPUTE_BUDGET_PROGRAM_ID = new PublicKey("ComputeBudget111111111111111111111111111111");
    let insertIndex = 0;
    for (let i = 0; i < message.instructions.length; i++) {
      if (message.instructions[i].programId.equals(COMPUTE_BUDGET_PROGRAM_ID)) insertIndex = i + 1;
    }
    message.instructions.splice(insertIndex, 0, feeInstruction);
    const modifiedMessage = new TransactionMessage({
      payerKey: new PublicKey(userPublicKey),
      recentBlockhash: message.recentBlockhash,
      instructions: message.instructions,
    }).compileToV0Message(lookupTables);
    return new VersionedTransaction(modifiedMessage);
  }

  private async handleResponse(response: Response): Promise<unknown> {
    if (!response.ok) {
      const errorText = await response.text();
      let errorMessage = `Jupiter API error: ${response.status} ${response.statusText}`;
      if (response.status === 401) {
        errorMessage = this.apiKey
          ? "Jupiter API key is invalid or expired."
          : "Jupiter API key is missing. Set JUPITER_API_KEY in Vercel (server) or enable API proxy with keys on the server.";
      }
      try {
        const errorJson = JSON.parse(errorText) as { message?: string };
        if (errorJson.message) errorMessage = errorJson.message;
      } catch {
        if (errorText) errorMessage = errorText;
      }
      throw new Error(errorMessage);
    }
    return response.json();
  }

  async getQuote(
    inputMint: string,
    outputMint: string,
    amount: number,
    slippageBps = 50
  ): Promise<JupiterQuoteResponse | null> {
    try {
      const quoteUrl = `${this.baseUrl}/swap/v1/quote`;
      const params = new URLSearchParams({
        inputMint,
        outputMint,
        amount: amount.toString(),
        slippageBps: slippageBps.toString(),
        onlyDirectRoutes: "false",
        asLegacyTransaction: "false",
      });
      const response = await fetch(`${quoteUrl}?${params}`, {
        method: "GET",
        headers: this.getHeaders(true, true),
      });
      return (await this.handleResponse(response)) as JupiterQuoteResponse;
    } catch (error) {
      console.error("Jupiter quote error:", error);
      return null;
    }
  }

  async getSwapTransaction(
    quote: JupiterQuoteResponse,
    userPublicKey: string,
    swapAmountInSol: number,
    connection: Connection,
    wrapAndUnwrapSol = true,
    dynamicComputeUnitLimit = true
  ): Promise<VersionedTransaction | null> {
    try {
      const swapUrl = `${this.baseUrl}/swap/v1/swap`;
      const payload = {
        quoteResponse: quote,
        userPublicKey,
        wrapUnwrapSOL: wrapAndUnwrapSol,
        dynamicComputeUnitLimit,
        prioritizationFeeLamports: "auto" as const,
      };
      const response = await fetch(swapUrl, {
        method: "POST",
        headers: this.getHeaders(true, true),
        body: JSON.stringify(payload),
      });
      const data = (await this.handleResponse(response)) as JupiterSwapResponse;
      const swapTransactionBuf = Buffer.from(data.swapTransaction, "base64");
      const transaction = VersionedTransaction.deserialize(swapTransactionBuf);
      return this.addPlatformFeeToTransaction(
        transaction,
        userPublicKey,
        swapAmountInSol,
        connection
      );
    } catch (error) {
      console.error("Jupiter swap transaction error:", error);
      return null;
    }
  }

  async getPrice(mintAddress: string): Promise<number | null> {
    try {
      const priceUrl = `${this.baseUrl}/price/v3/price?ids=${mintAddress}`;
      const response = await fetch(priceUrl, { headers: this.getHeaders(true, true) });
      if (!response.ok) return null;
      const data = (await response.json()) as { data?: Record<string, { price?: number }> };
      return data.data?.[mintAddress]?.price ?? null;
    } catch {
      return null;
    }
  }
}

export const jupiterClient = new JupiterClient();
