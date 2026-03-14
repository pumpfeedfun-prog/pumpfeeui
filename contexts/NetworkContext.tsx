"use client";

import { createContext, useContext, useState, useEffect, useCallback } from "react";
import {
  Network,
  getDefaultNetwork,
  NETWORK_STORAGE_KEY,
} from "@/lib/config";

interface NetworkContextType {
  network: Network;
  toggleNetwork: () => void;
  isDevnet: boolean;
}

const NetworkContext = createContext<NetworkContextType | undefined>(undefined);

export function NetworkProvider({ children }: { children: React.ReactNode }) {
  const [network, setNetwork] = useState<Network>("mainnet-beta");

  useEffect(() => {
    if (typeof window === "undefined") return;
    const stored = localStorage.getItem(NETWORK_STORAGE_KEY);
    if (stored === "devnet" || stored === "mainnet-beta") setNetwork(stored);
    else setNetwork(getDefaultNetwork());
  }, []);

  const toggleNetwork = useCallback(() => {
    if (typeof window === "undefined") return;
    setNetwork((prev) => {
      const next = prev === "mainnet-beta" ? "devnet" : "mainnet-beta";
      localStorage.setItem(NETWORK_STORAGE_KEY, next);
      return next;
    });
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.shiftKey && e.key === "E") {
        e.preventDefault();
        toggleNetwork();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [toggleNetwork]);

  return (
    <NetworkContext.Provider
      value={{ network, toggleNetwork, isDevnet: network === "devnet" }}
    >
      {children}
    </NetworkContext.Provider>
  );
}

export function useNetwork(): NetworkContextType {
  const ctx = useContext(NetworkContext);
  if (!ctx) throw new Error("useNetwork must be used within NetworkProvider");
  return ctx;
}
