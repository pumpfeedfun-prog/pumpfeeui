"use client";

import { useEffect, useState } from "react";
import { useWallet } from "@/contexts/WalletContext";

export default function WalletButton() {
  const { isConnected, address, connect, openWalletModal } = useWallet();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const label =
    mounted && isConnected && address
      ? `${address.slice(0, 4)}…${address.slice(-4)}`
      : "Connect Wallet";

  return (
    <button
      type="button"
      className="wallet-btn"
      onClick={() => (isConnected ? openWalletModal() : connect())}
      suppressHydrationWarning
    >
      {label}
    </button>
  );
}
