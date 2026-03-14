"use client";

import type { PageId } from "./Sidebar";
import { useWallet } from "@/contexts/WalletContext";

const PAGE_LABELS: Record<PageId, string> = {
  create: "Create Token ⚒️",
  liquidity: "Liquidity 🌊",
  swap: "Swap 🔄",
  portfolio: "Portfolio 📈",
  bot: "Volume Bot 🤖",
};

interface TopBarProps {
  page: PageId;
  onToggle: () => void;
  wallet: string | null;
  onHome: () => void;
  isMobile?: boolean;
}

export default function TopBar({ page, onToggle, wallet, onHome, isMobile }: TopBarProps) {
  const { openWalletModal } = useWallet();
  return (
    <div
      style={{
        minHeight: 56,
        height: 56,
        background: "#080d1c",
        borderBottom: "1px solid rgba(255,100,32,0.07)",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0 12px 0 16px",
        position: "sticky",
        top: 0,
        zIndex: 40,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
        {!isMobile && (
          <button
            onClick={onToggle}
            style={{
              background: "rgba(255,100,32,0.07)",
              border: "1px solid rgba(255,100,32,0.12)",
              borderRadius: 9,
              padding: "8px 10px",
              cursor: "pointer",
              color: "#FF8C42",
              fontSize: 15,
              fontFamily: "inherit",
              flexShrink: 0,
            }}
            aria-label="Toggle menu"
          >
            ☰
          </button>
        )}
        <span
          className="exo"
          style={{
            fontSize: 15,
            color: "#eef2ff",
            fontWeight: 800,
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
        >
          {PAGE_LABELS[page]}
        </span>
      </div>
      <div style={{ display: "flex", gap: 6, alignItems: "center", flexShrink: 0 }}>
        <button
          type="button"
          className="btn-forge"
          style={{ padding: "6px 12px", fontSize: 11, borderRadius: 10 }}
          onClick={() => openWalletModal()}
          aria-label={wallet ? "Wallet connected — open account" : "Connect wallet"}
        >
          <span>👛 {wallet ? wallet.slice(0, 4) + "…" + wallet.slice(-4) : "—"}</span>
        </button>
      </div>
    </div>
  );
}
