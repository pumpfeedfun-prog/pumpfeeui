"use client";

import { useState, useEffect, useCallback } from "react";
import { PublicKey } from "@solana/web3.js";
import { useWallet } from "@/contexts/WalletContext";
import { useNetwork } from "@/contexts/NetworkContext";
import { PortfolioManager } from "@/lib/portfolio";
import { getTokenMemory } from "@/lib/token-memory";
import { getPoolsByBaseToken } from "@/lib/pool-memory";
import { fetchWalletPools, type WalletPool } from "@/lib/fetch-wallet-pools";

const SOL_MINT = "So11111111111111111111111111111111111111112";

function symbolForMint(mint: string): string {
  if (mint === SOL_MINT) return "SOL";
  return mint.slice(0, 4) + "…";
}

export default function PortfolioPage({
  onNavigateToLiquidity,
}: {
  onNavigateToLiquidity?: () => void;
}) {
  const { connection, address, isConnected } = useWallet();
  const { network } = useNetwork();
  const [solBalance, setSolBalance] = useState(0);
  const [tokenBalances, setTokenBalances] = useState<{ mint: string; uiAmount: number; decimals: number; symbol?: string; name?: string; mine?: boolean }[]>([]);
  const [walletPools, setWalletPools] = useState<WalletPool[]>([]);
  const [tokenMemoryCount, setTokenMemoryCount] = useState(0);

  const fetchData = useCallback(async () => {
    if (!address || !isConnected) {
      setSolBalance(0);
      setTokenBalances([]);
      setWalletPools([]);
      setTokenMemoryCount(0);
      return;
    }
    const pubkey = new PublicKey(address);
    const manager = new PortfolioManager(connection);
    const memory = getTokenMemory();
    const [sol, tokens, pools] = await Promise.all([
      manager.getSolBalance(pubkey),
      manager.getTokenAccounts(pubkey),
      fetchWalletPools(connection, pubkey),
    ]);
    setSolBalance(sol);
    setWalletPools(pools);
    setTokenMemoryCount(Object.keys(memory).length);
    const tokenList = tokens.map((t) => {
      const meta = memory[t.mint];
      return {
        mint: t.mint,
        uiAmount: t.uiAmount,
        decimals: t.decimals,
        symbol: meta?.symbol ?? symbolForMint(t.mint),
        name: meta?.name,
        mine: !!meta,
      };
    });
    setTokenBalances(tokenList);
  }, [address, isConnected, connection, network]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleManageToken = (mint: string) => {
    if (typeof window !== "undefined") {
      localStorage.setItem("pumpfeed_manage_token", mint);
      onNavigateToLiquidity?.();
    }
  };

  const getLiquidityStatusForMint = (mint: string): { label: string; color: string } | null => {
    try {
      const pools = getPoolsByBaseToken(mint);
      const pool = pools[0];
      if (pool?.status === "burn_earn") {
        return { label: "Burn & Earn · fees live", color: "#22c55e" };
      }
      if (pool?.status === "burned") {
        return { label: "LP burned", color: "#f97316" };
      }
      if (pool?.status === "removed") {
        return { label: "Liquidity removed", color: "#9ca3af" };
      }
      const hasWalletPool = walletPools.some(
        (p) => p.tokenAMint === mint || p.tokenBMint === mint
      );
      if (hasWalletPool) {
        return { label: "Active LP position", color: "#22c55e" };
      }
      if (pools.length > 0) {
        return { label: "Pool created", color: "#38bdf8" };
      }
      return null;
    } catch {
      return null;
    }
  };

  const totalTokens = tokenBalances.length + (solBalance > 0 ? 1 : 0);
  const statCards = [
    { e: "💼", l: "Total Value", v: "—", s: "Connect wallet", c: "#FF6420" },
    { e: "💧", l: "LP Fees Earned", v: "—", s: "All-time", c: "#00D9FF" },
    { e: "⚒️", l: "Tokens Forged", v: String(tokenMemoryCount), s: "On PumpFeed", c: "#00ff88" },
    { e: "🏊", l: "Active Positions", v: String(walletPools.length), s: "DAMM v2 pools", c: "#FFD700" },
  ];

  return (
    <div className="psm" style={{ padding: 24, maxWidth: 900, margin: "0 auto" }}>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit,minmax(190px,1fr))",
          gap: 13,
          marginBottom: 22,
        }}
      >
        {statCards.map((c) => (
          <div key={c.l} className="card" style={{ padding: "18px 20px" }}>
            <div style={{ fontSize: 22, marginBottom: 7 }}>{c.e}</div>
            <div className="exo" style={{ fontSize: 22, fontWeight: 900, color: "#eef2ff" }}>
              {c.v}
            </div>
            <div style={{ fontSize: 11, color: c.c, marginTop: 3, fontWeight: 700 }}>{c.s}</div>
            <div style={{ fontSize: 10, color: "#3a4a5a", marginTop: 2, fontWeight: 700 }}>{c.l}</div>
          </div>
        ))}
      </div>
      <div className="card" style={{ padding: "22px", marginBottom: 14 }}>
        <div
          className="exo"
          style={{ fontSize: 16, fontWeight: 900, color: "#eef2ff", marginBottom: 16 }}
        >
          🪙 Token Holdings
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
          {solBalance > 0 && (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 13,
                padding: "11px 13px",
                background: "rgba(255,255,255,0.02)",
                borderRadius: 13,
                border: "1px solid rgba(255,100,32,0.06)",
              }}
            >
              <div
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: "50%",
                  background: "radial-gradient(circle,#9945FF30,#14F19510)",
                  border: "1px solid #9945FF30",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 19,
                  flexShrink: 0,
                }}
              >
                ◎
              </div>
              <div style={{ flex: 1 }}>
                <span className="exo" style={{ fontWeight: 800, fontSize: 13.5, color: "#eef2ff" }}>
                  Solana
                </span>
                <div style={{ fontSize: 11, color: "#3a4a5a", fontWeight: 600 }}>
                  SOL · {solBalance.toFixed(4)}
                </div>
              </div>
              <div style={{ textAlign: "right" }}>
                <div className="exo" style={{ fontWeight: 800, fontSize: 14, color: "#eef2ff" }}>
                  —
                </div>
              </div>
            </div>
          )}
          {tokenBalances.map((t) => (
            <div
              key={t.mint}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 13,
                padding: "11px 13px",
                background: "rgba(255,255,255,0.02)",
                borderRadius: 13,
                border: "1px solid rgba(255,100,32,0.06)",
                transition: "all 0.2s",
              }}
            >
              <div
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: "50%",
                  background: "rgba(255,140,66,0.15)",
                  border: "1px solid rgba(255,140,66,0.3)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 19,
                  flexShrink: 0,
                }}
              >
                🪙
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
                  <span className="exo" style={{ fontWeight: 800, fontSize: 13.5, color: "#eef2ff" }}>
                    {t.name || t.symbol || t.mint.slice(0, 8)}
                  </span>
                  {t.mine && (
                    <span className="tag tg-org" style={{ fontSize: 9 }}>
                      Forged ⚒️
                    </span>
                  )}
                </div>
                <div style={{ fontSize: 11, color: "#3a4a5a", fontWeight: 600 }}>
                  {t.symbol} · {t.uiAmount.toLocaleString(undefined, { maximumFractionDigits: 4 })}
                </div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                {(() => {
                  const status = getLiquidityStatusForMint(t.mint);
                  if (!status) return null;
                  return (
                    <span
                      style={{
                        fontSize: 10,
                        padding: "4px 8px",
                        borderRadius: 999,
                        border: "1px solid rgba(148,163,184,0.3)",
                        background: "rgba(15,23,42,0.9)",
                        color: status.color,
                        fontWeight: 700,
                        whiteSpace: "nowrap",
                      }}
                    >
                      {status.label}
                    </span>
                  );
                })()}
                <button
                  className="btn-ghost"
                  style={{ padding: "4px 10px", fontSize: 11, borderRadius: 7 }}
                  onClick={() => handleManageToken(t.mint)}
                >
                  Manage
                </button>
              </div>
            </div>
          ))}
          {!isConnected && (
            <div style={{ padding: 20, textAlign: "center", color: "#5a6a7a", fontSize: 13 }}>
              Connect wallet to view holdings
            </div>
          )}
          {isConnected && totalTokens === 0 && (
            <div style={{ padding: 20, textAlign: "center", color: "#5a6a7a", fontSize: 13 }}>
              No tokens yet. Forge a token or swap to get started.
            </div>
          )}
        </div>
      </div>
      <div className="card" style={{ padding: "22px" }}>
        <div
          className="exo"
          style={{ fontSize: 16, fontWeight: 900, color: "#eef2ff", marginBottom: 16 }}
        >
          🌊 LP Positions (Meteora DAMM v2)
        </div>
        <div style={{ overflowX: "auto", WebkitOverflowScrolling: "touch" }}>
          <table style={{ width: "100%", minWidth: 520, borderCollapse: "collapse" }}>
            <thead>
              <tr>
                {["Pool", "Position NFT", "Actions"].map((h) => (
                  <th
                    key={h}
                    style={{
                      textAlign: "left",
                      fontSize: 10,
                      color: "#3a4a5a",
                      fontWeight: 800,
                      padding: "7px 10px",
                      borderBottom: "1px solid rgba(255,100,32,0.07)",
                      textTransform: "uppercase",
                      letterSpacing: 0.5,
                    }}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {walletPools.map((p) => (
                <tr key={p.poolAddress + p.positionNftMint}>
                  <td
                    style={{
                      padding: "11px 10px",
                      fontSize: 12,
                      color: "#c8d8e8",
                      borderBottom: "1px solid rgba(255,100,32,0.04)",
                      fontWeight: 600,
                    }}
                  >
                    <span className="exo" style={{ fontWeight: 800, color: "#eef2ff" }}>
                      {p.tokenAMint.slice(0, 4)}…/{p.tokenBMint.slice(0, 4)}…
                    </span>
                  </td>
                  <td
                    style={{
                      padding: "11px 10px",
                      fontSize: 11,
                      color: "#7a8a9a",
                      borderBottom: "1px solid rgba(255,100,32,0.04)",
                      fontFamily: "monospace",
                    }}
                  >
                    {p.positionNftMint.slice(0, 8)}…
                  </td>
                  <td
                    style={{
                      padding: "11px 10px",
                      fontSize: 12,
                      borderBottom: "1px solid rgba(255,100,32,0.04)",
                      fontWeight: 600,
                    }}
                  >
                    <button
                      className="btn-ghost"
                      style={{ padding: "4px 10px", fontSize: 11, borderRadius: 7 }}
                      onClick={() => {
                        localStorage.setItem("pumpfeed_manage_token", p.tokenAMint);
                        onNavigateToLiquidity?.();
                      }}
                    >
                      Manage
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {isConnected && walletPools.length === 0 && (
          <div style={{ padding: 20, textAlign: "center", color: "#5a6a7a", fontSize: 13 }}>
            No LP positions. Create a pool or add liquidity from the Liquidity tab.
          </div>
        )}
      </div>
    </div>
  );
}
