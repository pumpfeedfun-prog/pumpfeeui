"use client";

import "@/lib/polyfills";
import { NetworkProvider } from "@/contexts/NetworkContext";
import { WalletProvider } from "@/contexts/WalletContext";

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <NetworkProvider>
      <WalletProvider>{children}</WalletProvider>
    </NetworkProvider>
  );
}
