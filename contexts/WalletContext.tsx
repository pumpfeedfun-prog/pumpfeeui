"use client";

import React, { createContext, useContext, useMemo, useCallback, useEffect, useRef } from "react";
import { AppKitProvider, useAppKitAccount, useAppKit } from "@reown/appkit/react";
import { useDisconnect, useAppKitProvider } from "@reown/appkit-controllers/react";
import { SolanaAdapter } from "@reown/appkit-adapter-solana";
import { solana, solanaDevnet } from "@reown/appkit/networks";
import { useNetwork } from "./NetworkContext";
import { Connection, VersionedTransaction } from "@solana/web3.js";
import { getRpcUrl, getWsRpcUrl } from "@/lib/config";
import { trackWalletConnect, trackWalletDisconnect } from "@/lib/analytics";

interface WalletContextType {
  connection: Connection;
  address: string | null;
  isConnected: boolean;
  connect: () => Promise<void>;
  disconnect: () => Promise<void>;
  /** Opens AppKit modal: Account (with disconnect) when connected, Connect when not. */
  openWalletModal: () => Promise<void>;
  signAndSendTransaction?: (tx: VersionedTransaction) => Promise<string | undefined>;
}

const WalletContext = createContext<WalletContextType | undefined>(undefined);

const projectId = process.env.NEXT_PUBLIC_REOWN_PROJECT_ID || "";

if (typeof window !== "undefined") {
  if (!projectId) {
    console.warn(
      "[PumpFeed] WalletConnect 401: NEXT_PUBLIC_REOWN_PROJECT_ID is missing. Add it to .env (get a project ID at cloud.reown.com)."
    );
  } else if (projectId.startsWith("jup_")) {
    console.error(
      "[PumpFeed] WalletConnect 401: NEXT_PUBLIC_REOWN_PROJECT_ID looks like a Jupiter API key (jup_*). Use a Reown project ID from cloud.reown.com instead."
    );
  }
}

function createNetworkConfig() {
  return {
    adapters: [
      new SolanaAdapter({
        // Use direct websocket endpoint; /api/rpc proxy is HTTP-only.
        connectionSettings: { commitment: "confirmed", wsEndpoint: getWsRpcUrl("mainnet-beta") },
      }),
    ],
    networks: [
      { ...solana, rpcUrls: { default: { http: [getRpcUrl("mainnet-beta")] as [string, ...string[]] } } },
      { ...solanaDevnet, rpcUrls: { default: { http: [getRpcUrl("devnet")] as [string, ...string[]] } } },
    ] as [typeof solana & { rpcUrls: { default: { http: [string, ...string[]] } } }, typeof solanaDevnet & { rpcUrls: { default: { http: [string, ...string[]] } } }],
    defaultNetwork: { ...solana, rpcUrls: { default: { http: [getRpcUrl("mainnet-beta")] as [string, ...string[]] } } },
    projectId,
    metadata: {
      name: "PumpFeed",
      description: "Deploy, burn, and trend on Solana — Meteora-powered launchpad",
      url: typeof window !== "undefined" ? window.location.origin : "https://pumpfeed.fun",
      icons: typeof window !== "undefined"
        ? [`${window.location.origin}/icon-512.png`, `${window.location.origin}/icon.svg`]
        : ["https://pumpfeed.fun/icon-512.png", "https://pumpfeed.fun/icon.svg"],
    },
  };
}

const appKitConfig = createNetworkConfig();

function WalletContextProvider({ children }: { children: React.ReactNode }) {
  const { network } = useNetwork();
  const { address, isConnected } = useAppKitAccount({ namespace: "solana" });
  const { open } = useAppKit();
  const { disconnect: disconnectWallet } = useDisconnect();
  const { walletProvider } = useAppKitProvider<{ signTransaction: (tx: VersionedTransaction) => Promise<VersionedTransaction> }>("solana");
  const prevRef = useRef(false);

  const connection = useMemo(
    () =>
      new Connection(getRpcUrl(network), {
        commitment: "confirmed",
        wsEndpoint: getWsRpcUrl(network),
      }),
    [network]
  );

  useEffect(() => {
    if (isConnected && address && !prevRef.current) {
      trackWalletConnect();
      prevRef.current = true;
    } else if (!isConnected && prevRef.current) {
      trackWalletDisconnect();
      prevRef.current = false;
    }
  }, [isConnected, address]);

  const connect = async () => {
    try {
      await open({ view: "Connect", namespace: "solana" });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Unknown error";
      alert("Failed to open wallet: " + message);
    }
  };

  const openWalletModal = useCallback(async () => {
    try {
      await open({
        view: isConnected ? "Account" : "Connect",
        namespace: "solana",
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Unknown error";
      alert("Failed to open wallet: " + message);
    }
  }, [open, isConnected]);

  const disconnect = async () => {
    trackWalletDisconnect();
    await disconnectWallet();
  };

  const signAndSendTransaction = async (transaction: VersionedTransaction): Promise<string | undefined> => {
    if (!isConnected || !address) throw new Error("Wallet not connected");
    if (!walletProvider) throw new Error("Wallet provider not available");
    const signed = await walletProvider.signTransaction(transaction);
    const raw = signed.serialize();
    const maxAttempts = network === "devnet" ? 3 : 2;
    let lastError: unknown;

    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      try {
        return await connection.sendRawTransaction(raw, {
          skipPreflight: false,
          preflightCommitment: "processed",
          maxRetries: network === "devnet" ? 20 : 8,
        });
      } catch (err) {
        lastError = err;
        if (attempt < maxAttempts - 1) {
          const backoffMs = 800 * Math.pow(2, attempt);
          await new Promise((resolve) => setTimeout(resolve, backoffMs));
        }
      }
    }

    throw lastError instanceof Error
      ? lastError
      : new Error("Failed to send transaction");
  };

  const value = useMemo(
    () => ({
      connection,
      address: address || null,
      isConnected: !!isConnected,
      connect,
      disconnect,
      openWalletModal,
      signAndSendTransaction,
    }),
    [connection, address, isConnected, open, openWalletModal, disconnectWallet, walletProvider]
  );

  return (
    <WalletContext.Provider value={value}>{children}</WalletContext.Provider>
  );
}

export function WalletProvider({ children }: { children: React.ReactNode }) {
  return (
    <AppKitProvider {...appKitConfig}>
      <WalletContextProvider>{children}</WalletContextProvider>
    </AppKitProvider>
  );
}

export function useWallet(): WalletContextType {
  const ctx = useContext(WalletContext);
  if (!ctx) throw new Error("useWallet must be used within WalletProvider");
  return ctx;
}
