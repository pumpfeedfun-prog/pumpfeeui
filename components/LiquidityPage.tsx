"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { PublicKey } from "@solana/web3.js";
import { getMint, getAccount, getAssociatedTokenAddressSync, TOKEN_PROGRAM_ID } from "@solana/spl-token";
import { LAMPORTS_PER_SOL } from "@solana/web3.js";
import F from "./F";
import { useWallet } from "@/contexts/WalletContext";
import { useNetwork } from "@/contexts/NetworkContext";
import { MeteoraLiquidityManager } from "@/lib/meteora-full";
import { createBatchedTransaction, confirmTransactionWithTimeout } from "@/lib/transactions";
import { getLastCreatedMint, getTokenMemory } from "@/lib/token-memory";
import {
  getLastCreatedPool,
  savePoolData,
  getPoolData,
  getPoolsByBaseToken,
  getPoolMemory,
  updatePoolData,
} from "@/lib/pool-memory";
import { fetchWalletPools, type WalletPool } from "@/lib/fetch-wallet-pools";
import { CpAmm } from "@meteora-ag/cp-amm-sdk";
import {
  trackLiquidityPoolInitialize,
  trackLiquidityAdd,
  trackLiquidityRemove,
  trackLiquidityLock,
  trackLiquidityClaim,
  trackLiquidityBurn,
} from "@/lib/analytics";

function formatAmountNoTrailingZeros(value: string): string {
  return value.replace(/\.?0+$/, "");
}

const SOL_MINT = "So11111111111111111111111111111111111111112";

const LIQ_SELECT_STYLE: React.CSSProperties = {
  width: "100%",
  padding: "12px 14px",
  borderRadius: 12,
  border: "1px solid rgba(148,163,184,0.25)",
  background: "rgba(15,23,42,0.9)",
  color: "#eef2ff",
  fontSize: 13,
};

type TokenOption = {
  mintAddress: string;
  label: string;
};

function getSolscanTxUrl(signature: string, network: string): string {
  const base = `https://solscan.io/tx/${signature}`;
  return network === "devnet" ? `${base}?cluster=devnet` : base;
}
function getSolscanAccountUrl(address: string, network: string): string {
  const base = `https://solscan.io/account/${address}`;
  return network === "devnet" ? `${base}?cluster=devnet` : base;
}

const TABS = [
  { id: "init" as const, i: "🏊", l: "Initialize Pool" },
  { id: "add" as const, i: "➕", l: "Add Liquidity" },
  { id: "remove" as const, i: "➖", l: "Remove" },
  { id: "burn" as const, i: "🔥", l: "Burn LP" },
  { id: "burnearn" as const, i: "💎", l: "Burn & Earn" },
];

function LiqWrap({
  e,
  t,
  s,
  children,
}: {
  e: string;
  t: string;
  s: string;
  children: React.ReactNode;
}) {
  return (
    <div className="card" style={{ padding: "28px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
        <span style={{ fontSize: 24 }}>{e}</span>
        <div>
          <h3 className="exo" style={{ fontSize: 19, fontWeight: 900, color: "#eef2ff" }}>
            {t}
          </h3>
          <p style={{ fontSize: 12, color: "#5a6a7a", fontWeight: 500 }}>{s}</p>
        </div>
      </div>
      <div className="hr" />
      {children}
    </div>
  );
}

export type SuccessModalItem = { label: string; value: string; explorerUrl?: string };

function LiqModal({
  open,
  status,
  error,
  message,
  successItems,
  solscanTxUrl,
  onClose,
}: {
  open: boolean;
  status: "progress" | "success" | "error";
  error: string | null;
  message?: string;
  successItems?: SuccessModalItem[];
  solscanTxUrl?: string;
  onClose: () => void;
}) {
  if (!open) return null;
  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9999,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "rgba(0,0,0,0.7)",
        backdropFilter: "blur(8px)",
      }}
    >
      <div
        style={{
          background: "linear-gradient(180deg, #0c1121 0%, #080d1c 100%)",
          border: "1px solid rgba(255,100,32,0.25)",
          borderRadius: 20,
          padding: 28,
          maxWidth: 420,
          width: "90%",
          boxShadow: "0 16px 48px rgba(0,0,0,0.5)",
        }}
      >
        {status === "error" ? (
          <>
            <div style={{ fontSize: 18, fontWeight: 800, color: "#eef2ff", marginBottom: 12 }}>
              Operation failed
            </div>
            <p style={{ fontSize: 13, color: "#9ca3af", marginBottom: 20, wordBreak: "break-word" }}>
              {error || "Unknown error"}
            </p>
            <button className="btn-forge" style={{ width: "100%", padding: 12 }} onClick={onClose}>
              Close
            </button>
          </>
        ) : status === "success" ? (
          <>
            <div style={{ fontSize: 18, fontWeight: 800, color: "#22c55e", marginBottom: 12 }}>
              Success
            </div>
            {message && (
              <p style={{ fontSize: 13, color: "#9ca3af", marginBottom: (successItems?.length || solscanTxUrl) ? 14 : 20 }}>
                {message}
              </p>
            )}
            {Array.isArray(successItems) && successItems.length > 0 && (
              <div style={{ display: "grid", gap: 10, marginBottom: 16 }}>
                {successItems.map((item, idx) => (
                  <div
                    key={`${item.label}-${idx}`}
                    style={{
                      padding: 10,
                      borderRadius: 10,
                      background: "rgba(15,23,42,0.9)",
                      border: "1px solid rgba(148,163,184,0.35)",
                      fontSize: 11,
                      color: "#9ca3af",
                      display: "grid",
                      gap: 6,
                    }}
                  >
                    <div style={{ fontWeight: 600, color: "#e5e7eb" }}>{item.label}</div>
                    <div
                      style={{
                        fontFamily: "ui-monospace, Menlo, Monaco, Consolas, monospace",
                        wordBreak: "break-all",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 8,
                        flexWrap: "wrap",
                      }}
                    >
                      <span style={{ fontSize: 11 }}>{item.value.length > 24 ? `${item.value.slice(0, 12)}...${item.value.slice(-8)}` : item.value}</span>
                      <span style={{ display: "flex", gap: 6 }}>
                        <button
                          type="button"
                          style={{
                            fontSize: 10,
                            padding: "4px 8px",
                            borderRadius: 999,
                            border: "1px solid rgba(148,163,184,0.6)",
                            background: "rgba(15,23,42,0.9)",
                            color: "#e5e7eb",
                            cursor: "pointer",
                            whiteSpace: "nowrap",
                          }}
                          onClick={() => navigator.clipboard.writeText(item.value)}
                        >
                          Copy
                        </button>
                        {item.explorerUrl && (
                          <a
                            href={item.explorerUrl}
                            target="_blank"
                            rel="noreferrer"
                            style={{
                              fontSize: 10,
                              padding: "4px 8px",
                              color: "#38bdf8",
                              textDecoration: "underline",
                            }}
                          >
                            View
                          </a>
                        )}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
            {solscanTxUrl && (
              <a
                href={solscanTxUrl}
                target="_blank"
                rel="noreferrer"
                style={{
                  display: "block",
                  marginBottom: 18,
                  padding: "10px 14px",
                  borderRadius: 10,
                  background: "rgba(14,165,233,0.15)",
                  border: "1px solid rgba(14,165,233,0.4)",
                  color: "#38bdf8",
                  fontSize: 13,
                  fontWeight: 600,
                  textAlign: "center",
                  textDecoration: "none",
                }}
              >
                View on Solscan →
              </a>
            )}
            <button className="btn-forge" style={{ width: "100%", padding: 12 }} onClick={onClose}>
              Close
            </button>
          </>
        ) : (
          <>
            <div style={{ fontSize: 18, fontWeight: 800, color: "#eef2ff", marginBottom: 16 }}>
              Processing…
            </div>
            <p style={{ fontSize: 11, color: "#3a4a5a" }}>Keep this window open.</p>
          </>
        )}
      </div>
    </div>
  );
}

const PERC_BTN = [
  { pct: 25, label: "25%" },
  { pct: 50, label: "50%" },
  { pct: 75, label: "75%" },
  { pct: 100, label: "Max" },
] as const;

function percButtonStyle(active?: boolean) {
  return {
    padding: "6px 11px",
    borderRadius: 8,
    cursor: "pointer" as const,
    fontSize: 11,
    fontWeight: 700,
    background: active ? "rgba(0,255,136,0.15)" : "rgba(255,255,255,0.04)",
    border: `1px solid ${active ? "rgba(0,255,136,0.4)" : "rgba(255,255,255,0.1)"}`,
    color: active ? "#00ff88" : "#888888",
    fontFamily: "var(--mono), monospace",
  };
}

function InitPool({
  baseTokenMint,
  setBaseTokenMint,
  baseAmount,
  setBaseAmount,
  quoteAmount,
  setQuoteAmount,
  baseTokenSupply,
  baseTokenDecimals,
  baseTokenBalance,
  solBalanceInit,
  tokenOptions,
  isConnected,
  isProcessing,
  onInitialize,
}: {
  baseTokenMint: string;
  setBaseTokenMint: (v: string) => void;
  baseAmount: string;
  setBaseAmount: (v: string) => void;
  quoteAmount: string;
  setQuoteAmount: (v: string) => void;
  baseTokenSupply: number | null;
  baseTokenDecimals: number;
  baseTokenBalance: number;
  solBalanceInit: number;
  tokenOptions: TokenOption[];
  isConnected: boolean;
  isProcessing: boolean;
  onInitialize: () => void;
}) {
  const refForTokenA = baseTokenSupply != null && baseTokenSupply > 0 ? baseTokenSupply : baseTokenBalance;
  return (
    <LiqWrap
      e="🏊"
      t="Initialize DAMM v2 Pool"
      s="Create a new constant-product AMM pool for your forged token"
    >
      <div style={{ display: "grid", gap: 14 }}>
        {tokenOptions.length > 0 && (
          <div>
            <label
              style={{
                display: "block",
                fontSize: 11,
                fontWeight: 700,
                color: "#5a6a7a",
                marginBottom: 8,
                textTransform: "uppercase",
                letterSpacing: 0.6,
              }}
            >
              🪙 Select token (fills Token A)
            </label>
            <select
              value={baseTokenMint && tokenOptions.some((t) => t.mintAddress === baseTokenMint) ? baseTokenMint : ""}
              onChange={(e) => {
                const mint = e.target.value;
                if (mint) setBaseTokenMint(mint);
              }}
              style={LIQ_SELECT_STYLE}
            >
              <option value="">— Select a token —</option>
              {tokenOptions.map((t) => (
                <option key={t.mintAddress} value={t.mintAddress}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>
        )}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 13 }} className="g1sm">
          <F
            label="🪙 Token A (Your Token)"
            placeholder="Token mint address..."
            value={baseTokenMint}
            set={setBaseTokenMint}
          />
          <F
            label="💱 Token B (Quote)"
            placeholder="SOL mint"
            value={SOL_MINT.slice(0, 8) + "…"}
            set={() => {}}
          />
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 13 }} className="g1sm">
          <div>
            <F
              label="📦 Initial Token A Amount"
              placeholder="0.00"
              value={baseAmount}
              set={setBaseAmount}
              type="number"
            />
            {isConnected && (refForTokenA > 0 || baseTokenSupply !== null) && (
              <div style={{ display: "flex", gap: 6, marginTop: 8, flexWrap: "wrap", alignItems: "center" }}>
                {PERC_BTN.map(({ pct, label }) => (
                  <button
                    key={pct}
                    type="button"
                    onClick={() => {
                      const amount = (refForTokenA * pct) / 100;
                      setBaseAmount(formatAmountNoTrailingZeros(amount.toFixed(baseTokenDecimals)));
                    }}
                    style={percButtonStyle()}
                    disabled={refForTokenA <= 0}
                  >
                    {label}
                  </button>
                ))}
                {(baseTokenSupply != null && baseTokenSupply > 0) && (
                  <span style={{ fontSize: 10, color: "#5a6a7a", fontWeight: 600 }}>
                    Supply: {baseTokenSupply.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                  </span>
                )}
                {refForTokenA > 0 && (baseTokenSupply == null || baseTokenSupply === 0) && (
                  <span style={{ fontSize: 10, color: "#5a6a7a", fontWeight: 600 }}>
                    Balance: {baseTokenBalance.toLocaleString(undefined, { maximumFractionDigits: baseTokenDecimals })}
                  </span>
                )}
              </div>
            )}
          </div>
          <div>
            <F
              label="💲 SOL Amount (Quote)"
              placeholder="0.00"
              value={quoteAmount}
              set={setQuoteAmount}
              type="number"
            />
            {isConnected && solBalanceInit > 0 && (
              <div style={{ display: "flex", gap: 6, marginTop: 8, flexWrap: "wrap", alignItems: "center" }}>
                <button
                  type="button"
                  onClick={() => setQuoteAmount(formatAmountNoTrailingZeros((solBalanceInit * 0.5).toFixed(9)))}
                  style={percButtonStyle()}
                >
                  50%
                </button>
                <button
                  type="button"
                  onClick={() => setQuoteAmount(formatAmountNoTrailingZeros(Math.max(0, solBalanceInit - 0.02).toFixed(9)))}
                  style={percButtonStyle()}
                >
                  Max
                </button>
                <span style={{ fontSize: 10, color: "#5a6a7a", fontWeight: 600 }}>
                  Balance: {solBalanceInit.toFixed(4)} SOL
                </span>
              </div>
            )}
          </div>
        </div>
        <div
          style={{
            background: "rgba(187,119,255,0.06)",
            border: "1px solid rgba(187,119,255,0.15)",
            borderRadius: 12,
            padding: "12px 16px",
            display: "grid",
            gridTemplateColumns: "repeat(3,1fr)",
            gap: 10,
            textAlign: "center",
          }}
        >
          {[
            ["Base Fee", "0.25%", "💸"],
            ["Dynamic Fees", "Auto", "⚡"],
            ["Anti-Sniper", "Enabled", "🛡️"],
          ].map(([k, v, ic]) => (
            <div key={k}>
              <div style={{ fontSize: 16, marginBottom: 3 }}>{ic}</div>
              <div style={{ fontSize: 10.5, color: "#5a6a7a", fontWeight: 700 }}>{k}</div>
              <div className="exo" style={{ fontSize: 13, fontWeight: 800, color: "#BB77FF" }}>
                {v}
              </div>
            </div>
          ))}
        </div>
        <div
          style={{
            background: "rgba(0,255,136,0.06)",
            border: "1px solid rgba(0,255,136,0.15)",
            borderRadius: 11,
            padding: "11px 15px",
            fontSize: 13,
            fontWeight: 600,
            color: "#888888",
          }}
        >
          💡 Pool creation costs only <strong style={{ color: "#00ff88" }}>~0.022 SOL</strong> — 90%
          cheaper than DLMM!
        </div>
        <button
          className="btn-forge"
          style={{ padding: "13px", borderRadius: 13, fontSize: 15, width: "100%" }}
          onClick={onInitialize}
          disabled={!isConnected || isProcessing || !baseTokenMint || !baseAmount || !quoteAmount}
        >
          <span>🏊 Initialize Pool on Meteora</span>
        </button>
      </div>
    </LiqWrap>
  );
}

function AddLiq({
  poolId,
  setPoolId,
  positionMint,
  setPositionMint,
  tokenAmount,
  setTokenAmount,
  solAmount,
  setSolAmount,
  slippage,
  setSlippage,
  walletPools,
  tokenBalanceAdd,
  solBalanceAdd,
  addTokenDecimals,
  isConnected,
  isProcessing,
  onAddLiquidity,
}: {
  poolId: string;
  setPoolId: (v: string) => void;
  positionMint: string;
  setPositionMint: (v: string) => void;
  tokenAmount: string;
  setTokenAmount: (v: string) => void;
  solAmount: string;
  setSolAmount: (v: string) => void;
  slippage: string;
  setSlippage: (v: string) => void;
  walletPools: WalletPool[];
  tokenBalanceAdd: number;
  solBalanceAdd: number;
  addTokenDecimals: number;
  isConnected: boolean;
  isProcessing: boolean;
  onAddLiquidity: () => void;
}) {
  return (
    <LiqWrap
      e="➕"
      t="Add Liquidity"
      s="Deposit tokens into an existing pool position"
    >
      <div style={{ display: "grid", gap: 14 }}>
        <F
          label="🏊 Pool Address"
          placeholder="DAMM v2 pool address..."
          value={poolId}
          set={setPoolId}
        />
        <F
          label="🖼️ Position NFT Mint (optional)"
          placeholder="Your position NFT mint or pick from wallet"
          value={positionMint}
          set={setPositionMint}
        />
        {walletPools.length > 0 && (
          <div style={{ fontSize: 11, color: "#5a6a7a" }}>
            Your pools: {walletPools.map((p) => p.poolAddress.slice(0, 8) + "…").join(", ")}
          </div>
        )}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 13 }} className="g1sm">
          <div>
            <F
              label="🪙 Token Amount"
              placeholder="0.00"
              value={tokenAmount}
              set={setTokenAmount}
              type="number"
            />
            {isConnected && tokenBalanceAdd > 0 && (
              <div style={{ display: "flex", gap: 6, marginTop: 8, flexWrap: "wrap", alignItems: "center" }}>
                {PERC_BTN.map(({ pct, label }) => (
                  <button
                    key={pct}
                    type="button"
                    onClick={() => {
                      const amount = (tokenBalanceAdd * pct) / 100;
                      setTokenAmount(formatAmountNoTrailingZeros(amount.toFixed(addTokenDecimals)));
                    }}
                    style={percButtonStyle()}
                  >
                    {label}
                  </button>
                ))}
                <span style={{ fontSize: 10, color: "#5a6a7a", fontWeight: 600 }}>
                  Balance: {tokenBalanceAdd.toLocaleString(undefined, { maximumFractionDigits: addTokenDecimals })}
                </span>
              </div>
            )}
          </div>
          <div>
            <F
              label="💱 SOL Amount"
              placeholder="0.00"
              value={solAmount}
              set={setSolAmount}
              type="number"
            />
            {isConnected && solBalanceAdd > 0 && (
              <div style={{ display: "flex", gap: 6, marginTop: 8, flexWrap: "wrap", alignItems: "center" }}>
                {PERC_BTN.map(({ pct, label }) => (
                  <button
                    key={pct}
                    type="button"
                    onClick={() => {
                      const amount = pct === 100 ? Math.max(0, solBalanceAdd - 0.02) : (solBalanceAdd * pct) / 100;
                      setSolAmount(formatAmountNoTrailingZeros(amount.toFixed(9)));
                    }}
                    style={percButtonStyle()}
                  >
                    {label}
                  </button>
                ))}
                <span style={{ fontSize: 10, color: "#5a6a7a", fontWeight: 600 }}>
                  Balance: {solBalanceAdd.toFixed(4)} SOL
                </span>
              </div>
            )}
          </div>
        </div>
        <div>
          <label
            style={{
              display: "block",
              fontSize: 11,
              fontWeight: 700,
              color: "#5a6a7a",
              marginBottom: 8,
              textTransform: "uppercase",
              letterSpacing: 0.6,
            }}
          >
            📊 Slippage Tolerance
          </label>
          <div style={{ display: "flex", gap: 7 }}>
            {["0.1", "0.5", "1", "Custom"].map((s) => (
              <button
                key={s}
                onClick={() => setSlippage(s)}
                style={{
                  padding: "7px 13px",
                  borderRadius: 9,
                  cursor: "pointer",
                  fontSize: 12,
                  fontWeight: 700,
                  background: slippage === s ? "rgba(255,100,32,0.1)" : "rgba(255,255,255,0.03)",
                  border: `1px solid ${slippage === s ? "rgba(255,100,32,0.32)" : "rgba(255,100,32,0.09)"}`,
                  color: slippage === s ? "#FF8C42" : "#5a6a7a",
                  fontFamily: "'Plus Jakarta Sans',sans-serif",
                }}
              >
                {s === "Custom" ? s : `${s}%`}
              </button>
            ))}
          </div>
        </div>
        <div
          style={{
            background: "rgba(255,100,32,0.05)",
            border: "1px solid rgba(255,100,32,0.13)",
            borderRadius: 11,
            padding: "13px 17px",
          }}
        >
          {[
            ["Pool Share", "—"],
            ["Est. Daily Fees", "—"],
            ["APY Estimate", "—"],
          ].map(([k, v]) => (
            <div
              key={k}
              style={{ display: "flex", justifyContent: "space-between", padding: "4px 0" }}
            >
              <span style={{ fontSize: 12, color: "#5a6a7a", fontWeight: 600 }}>{k}</span>
              <span className="exo" style={{ fontSize: 13, color: "#FF8C42", fontWeight: 800 }}>
                {v}
              </span>
            </div>
          ))}
        </div>
        <button
          className="btn-forge"
          style={{ padding: "13px", borderRadius: 13, fontSize: 14, width: "100%" }}
          onClick={onAddLiquidity}
          disabled={!isConnected || isProcessing || !poolId || (!tokenAmount && !solAmount)}
        >
          <span>➕ Add Liquidity</span>
        </button>
      </div>
    </LiqWrap>
  );
}

function RemoveLiq({
  poolIdRemove,
  setPoolIdRemove,
  positionMintRemove,
  setPositionMintRemove,
  removePercentage,
  setRemovePercentage,
  poolOptions,
  onSelectPool,
  isConnected,
  isProcessing,
  onRemoveLiquidity,
}: {
  poolIdRemove: string;
  setPoolIdRemove: (v: string) => void;
  positionMintRemove: string;
  setPositionMintRemove: (v: string) => void;
  removePercentage: number;
  setRemovePercentage: (v: number) => void;
  poolOptions: { poolAddress: string; positionNftMint: string }[];
  onSelectPool: (poolAddress: string, positionNftMint: string) => void;
  isConnected: boolean;
  isProcessing: boolean;
  onRemoveLiquidity: () => void;
}) {
  return (
    <LiqWrap
      e="➖"
      t="Remove Liquidity"
      s="Withdraw tokens and claim accumulated trading fees"
    >
      <div style={{ display: "grid", gap: 14 }}>
        {poolOptions.length > 0 && (
          <div>
            <label style={{ display: "block", fontSize: 11, fontWeight: 700, color: "#5a6a7a", marginBottom: 8, textTransform: "uppercase", letterSpacing: 0.6 }}>
              🏊 Select pool (fills Pool + Position NFT)
            </label>
            <select
              value={poolIdRemove && poolOptions.some((p) => p.poolAddress === poolIdRemove) ? poolIdRemove : ""}
              onChange={(e) => {
                const addr = e.target.value;
                if (!addr) return;
                const opt = poolOptions.find((p) => p.poolAddress === addr);
                if (opt) onSelectPool(opt.poolAddress, opt.positionNftMint);
              }}
              style={LIQ_SELECT_STYLE}
            >
              <option value="">— Select a pool —</option>
              {poolOptions.map((p) => (
                <option key={p.poolAddress} value={p.poolAddress}>
                  {p.poolAddress.slice(0, 8)}…{p.poolAddress.slice(-6)} · NFT {p.positionNftMint.slice(0, 6)}…
                </option>
              ))}
            </select>
          </div>
        )}
        <F
          label="🏊 Pool Address"
          placeholder="Pool address..."
          value={poolIdRemove}
          set={setPoolIdRemove}
        />
        <F
          label="🖼️ Position NFT Mint"
          placeholder="Your position NFT mint..."
          value={positionMintRemove}
          set={setPositionMintRemove}
        />
        <div>
          <label
            style={{
              display: "block",
              fontSize: 11,
              fontWeight: 700,
              color: "#5a6a7a",
              marginBottom: 11,
              textTransform: "uppercase",
              letterSpacing: 0.6,
            }}
          >
            📏 Remove Amount — <span style={{ color: "#FF6420" }}>{removePercentage}%</span>
          </label>
          <input
            type="range"
            min={1}
            max={100}
            value={removePercentage}
            onChange={(e) => setRemovePercentage(Number(e.target.value))}
            style={{ width: "100%", height: 6, marginBottom: 10 }}
          />
          <div style={{ display: "flex", gap: 8 }}>
            {[25, 50, 75, 100].map((n) => (
              <button
                key={n}
                onClick={() => setRemovePercentage(n)}
                style={{
                  flex: 1,
                  padding: "7px",
                  borderRadius: 8,
                  cursor: "pointer",
                  fontSize: 12,
                  fontWeight: 800,
                  background: removePercentage === n ? "rgba(255,100,32,0.1)" : "rgba(255,255,255,0.03)",
                  border: `1px solid ${removePercentage === n ? "rgba(255,100,32,0.32)" : "rgba(255,100,32,0.08)"}`,
                  color: removePercentage === n ? "#FF8C42" : "#5a6a7a",
                  fontFamily: "'Plus Jakarta Sans',sans-serif",
                }}
              >
                {n}%
              </button>
            ))}
          </div>
        </div>
        <button
          className="btn-forge"
          style={{ padding: "13px", borderRadius: 13, fontSize: 14, width: "100%" }}
          onClick={onRemoveLiquidity}
          disabled={!isConnected || isProcessing || !poolIdRemove || !positionMintRemove}
        >
          <span>➖ Remove {removePercentage}% Liquidity</span>
        </button>
      </div>
    </LiqWrap>
  );
}

function BurnLiq({
  poolBurn,
  setPoolBurn,
  positionBurn,
  setPositionBurn,
  burnConfirmed,
  setBurnConfirmed,
  poolOptions,
  onSelectPool,
  isConnected,
  isProcessing,
  onBurnLiquidity,
}: {
  poolBurn: string;
  setPoolBurn: (v: string) => void;
  positionBurn: string;
  setPositionBurn: (v: string) => void;
  burnConfirmed: boolean;
  setBurnConfirmed: (v: boolean) => void;
  poolOptions: { poolAddress: string; positionNftMint: string }[];
  onSelectPool: (poolAddress: string, positionNftMint: string) => void;
  isConnected: boolean;
  isProcessing: boolean;
  onBurnLiquidity: () => void;
}) {
  return (
    <LiqWrap
      e="🔥"
      t="Burn LP Position"
      s="Permanently burn position NFT — liquidity stays in pool forever"
    >
      <div style={{ display: "grid", gap: 14 }}>
        <div
          style={{
            background: "rgba(255,45,85,0.07)",
            border: "1.5px solid rgba(255,45,85,0.2)",
            borderRadius: 14,
            padding: "15px 18px",
          }}
        >
          <div
            className="exo"
            style={{ fontWeight: 800, fontSize: 13.5, color: "#FF4466", marginBottom: 6 }}
          >
            ⚠️ This action is permanent & irreversible
          </div>
          <div
            style={{ fontSize: 13, color: "#7a8a9a", lineHeight: 1.85, fontWeight: 500 }}
          >
            Burning your LP position permanently removes your ability to withdraw this liquidity.
            The tokens stay in the pool forever.
          </div>
        </div>
        {poolOptions.length > 0 && (
          <div>
            <label style={{ display: "block", fontSize: 11, fontWeight: 700, color: "#5a6a7a", marginBottom: 8, textTransform: "uppercase", letterSpacing: 0.6 }}>
              🏊 Select pool (fills Pool + Position NFT)
            </label>
            <select
              value={poolBurn && poolOptions.some((p) => p.poolAddress === poolBurn) ? poolBurn : ""}
              onChange={(e) => {
                const addr = e.target.value;
                if (!addr) return;
                const opt = poolOptions.find((p) => p.poolAddress === addr);
                if (opt) onSelectPool(opt.poolAddress, opt.positionNftMint);
              }}
              style={{
                width: "100%",
                padding: "12px 14px",
                borderRadius: 12,
                border: "1px solid rgba(148,163,184,0.25)",
                background: "rgba(15,23,42,0.9)",
                color: "#eef2ff",
                fontSize: 13,
              }}
            >
              <option value="">— Select a pool —</option>
              {poolOptions.map((p) => (
                <option key={p.poolAddress} value={p.poolAddress}>
                  {p.poolAddress.slice(0, 8)}…{p.poolAddress.slice(-6)} · NFT {p.positionNftMint.slice(0, 6)}…
                </option>
              ))}
            </select>
          </div>
        )}
        <F label="🏊 Pool Address" placeholder="Pool address..." value={poolBurn} set={setPoolBurn} />
        <F
          label="🖼️ Position NFT to Burn"
          placeholder="Position NFT mint..."
          value={positionBurn}
          set={setPositionBurn}
        />
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            background: "rgba(255,45,85,0.04)",
            border: "1px solid rgba(255,45,85,0.1)",
            borderRadius: 11,
            padding: "11px 15px",
          }}
        >
          <input
            type="checkbox"
            id="cb-burn"
            checked={burnConfirmed}
            onChange={(e) => setBurnConfirmed(e.target.checked)}
            style={{ accentColor: "#FF2D55", width: 15, height: 15 }}
          />
          <label
            htmlFor="cb-burn"
            style={{ fontSize: 12.5, color: "#7a8a9a", cursor: "pointer", fontWeight: 600 }}
          >
            I understand this is irreversible.
          </label>
        </div>
        <button
          style={{
            background: "rgba(255,45,85,0.1)",
            border: "1.5px solid rgba(255,45,85,0.3)",
            color: "#FF4466",
            padding: "13px",
            borderRadius: 13,
            fontSize: 14,
            cursor: "pointer",
            fontFamily: "'Plus Jakarta Sans',sans-serif",
            fontWeight: 800,
            width: "100%",
            transition: "all 0.22s",
          }}
          onClick={onBurnLiquidity}
          disabled={!isConnected || isProcessing || !poolBurn || !positionBurn || !burnConfirmed}
          onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(255,45,85,0.18)")}
          onMouseLeave={(e) => (e.currentTarget.style.background = "rgba(255,45,85,0.1)")}
        >
          🔥 Permanently Burn LP Position
        </button>
      </div>
    </LiqWrap>
  );
}

function BurnEarn({
  poolLock,
  setPoolLock,
  positionLock,
  setPositionLock,
  permanentLock,
  setPermanentLock,
  poolOptions,
  onSelectPool,
  isConnected,
  isProcessing,
  onLockLiquidity,
  onClaimFees,
}: {
  poolLock: string;
  setPoolLock: (v: string) => void;
  positionLock: string;
  setPositionLock: (v: string) => void;
  permanentLock: boolean;
  setPermanentLock: (v: boolean) => void;
  poolOptions: { poolAddress: string; positionNftMint: string }[];
  onSelectPool: (poolAddress: string, positionNftMint: string) => void;
  isConnected: boolean;
  isProcessing: boolean;
  onLockLiquidity: () => void;
  onClaimFees: () => void;
}) {
  return (
    <LiqWrap
      e="💎"
      t="Burn & Earn"
      s="Lock forever. Earn forever. Claim fees anytime."
    >
      <div style={{ display: "grid", gap: 14 }}>
        <div
          style={{
            background: "rgba(187,119,255,0.07)",
            border: "1.5px solid rgba(187,119,255,0.2)",
            borderRadius: 14,
            padding: "17px 19px",
          }}
        >
          <div
            className="exo"
            style={{ fontWeight: 800, fontSize: 13.5, color: "#BB77FF", marginBottom: 8 }}
          >
            💎 How Burn & Earn Works
          </div>
          <div
            style={{ fontSize: 13, color: "#7a8a9a", lineHeight: 1.9, fontWeight: 500 }}
          >
            You permanently lock your LP position — no withdrawals, ever. But you{" "}
            <strong style={{ color: "#eef2ff" }}>keep earning trading fees forever</strong>.
            Fee earnings are claimable at any time.
          </div>
        </div>
        {poolOptions.length > 0 && (
          <div>
            <label style={{ display: "block", fontSize: 11, fontWeight: 700, color: "#5a6a7a", marginBottom: 8, textTransform: "uppercase", letterSpacing: 0.6 }}>
              🏊 Select pool (fills Pool + Position NFT)
            </label>
            <select
              value={poolLock && poolOptions.some((p) => p.poolAddress === poolLock) ? poolLock : ""}
              onChange={(e) => {
                const addr = e.target.value;
                if (!addr) return;
                const opt = poolOptions.find((p) => p.poolAddress === addr);
                if (opt) onSelectPool(opt.poolAddress, opt.positionNftMint);
              }}
              style={{
                width: "100%",
                padding: "12px 14px",
                borderRadius: 12,
                border: "1px solid rgba(148,163,184,0.25)",
                background: "rgba(15,23,42,0.9)",
                color: "#eef2ff",
                fontSize: 13,
              }}
            >
              <option value="">— Select a pool —</option>
              {poolOptions.map((p) => (
                <option key={p.poolAddress} value={p.poolAddress}>
                  {p.poolAddress.slice(0, 8)}…{p.poolAddress.slice(-6)} · NFT {p.positionNftMint.slice(0, 6)}…
                </option>
              ))}
            </select>
          </div>
        )}
        <F label="🏊 Pool Address" placeholder="Pool address..." value={poolLock} set={setPoolLock} />
        <F
          label="🖼️ Position NFT"
          placeholder="Your position NFT mint..."
          value={positionLock}
          set={setPositionLock}
        />
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            background: "rgba(187,119,255,0.04)",
            border: "1px solid rgba(187,119,255,0.15)",
            borderRadius: 11,
            padding: "11px 15px",
          }}
        >
          <input
            type="checkbox"
            id="cb-lock"
            checked={permanentLock}
            onChange={(e) => setPermanentLock(e.target.checked)}
            style={{ accentColor: "#BB77FF", width: 15, height: 15 }}
          />
          <label
            htmlFor="cb-lock"
            style={{ fontSize: 12.5, color: "#7a8a9a", cursor: "pointer", fontWeight: 600 }}
          >
            Permanent lock (100% of unlocked liquidity)
          </label>
        </div>
        <div
          style={{
            background: "rgba(255,255,255,0.02)",
            border: "1px solid rgba(187,119,255,0.15)",
            borderRadius: 11,
            padding: "13px 17px",
          }}
        >
          {[
            ["Liquidity Access", "Locked forever 🔒"],
            ["Fee Earning", "Always active ✅"],
            ["Fee Claiming", "Anytime 🤑"],
          ].map(([k, v]) => (
            <div
              key={k}
              style={{
                display: "flex",
                justifyContent: "space-between",
                padding: "5px 0",
                borderBottom: "1px solid rgba(187,119,255,0.07)",
              }}
            >
              <span style={{ fontSize: 12, color: "#5a6a7a", fontWeight: 600 }}>{k}</span>
              <span className="exo" style={{ fontSize: 12, color: "#BB77FF", fontWeight: 800 }}>
                {v}
              </span>
            </div>
          ))}
        </div>
        <button
          className="btn-forge"
          style={{ padding: "13px", borderRadius: 13, fontSize: 15, width: "100%", marginBottom: 8 }}
          onClick={onLockLiquidity}
          disabled={!isConnected || isProcessing || !poolLock || !positionLock || !permanentLock}
        >
          <span>💎 Lock Liquidity Permanently</span>
        </button>
        <button
          className="btn-ghost"
          style={{ padding: "13px", borderRadius: 13, fontSize: 14, width: "100%" }}
          onClick={onClaimFees}
          disabled={!isConnected || isProcessing || !poolLock || !positionLock}
        >
          <span>🤑 Claim Fees</span>
        </button>
      </div>
    </LiqWrap>
  );
}

interface LiquidityPageProps {
  prefillTokenMint?: string | null;
  onPrefillConsumed?: () => void;
}

export default function LiquidityPage({ prefillTokenMint, onPrefillConsumed }: LiquidityPageProps = {}) {
  const { connection, address, isConnected, signAndSendTransaction } = useWallet();
  const { network } = useNetwork();
  const [tab, setTab] = useState<typeof TABS[number]["id"]>("init");
  const [isProcessing, setIsProcessing] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [modalStatus, setModalStatus] = useState<"progress" | "success" | "error">("progress");
  const [modalError, setModalError] = useState<string | null>(null);
  const [modalMessage, setModalMessage] = useState<string>("");
  const [modalSuccessItems, setModalSuccessItems] = useState<SuccessModalItem[]>([]);
  const [modalSolscanTxUrl, setModalSolscanTxUrl] = useState<string | undefined>(undefined);

  const [baseTokenMint, setBaseTokenMint] = useState("");
  const [baseAmount, setBaseAmount] = useState("");
  const [quoteAmount, setQuoteAmount] = useState("");

  const [poolId, setPoolId] = useState("");
  const [positionMint, setPositionMint] = useState("");
  const [tokenAmount, setTokenAmount] = useState("");
  const [solAmount, setSolAmount] = useState("");
  const [slippage, setSlippage] = useState("0.5");

  const [poolIdRemove, setPoolIdRemove] = useState("");
  const [positionMintRemove, setPositionMintRemove] = useState("");
  const [removePercentage, setRemovePercentage] = useState(50);

  const [poolBurn, setPoolBurn] = useState("");
  const [positionBurn, setPositionBurn] = useState("");
  const [burnConfirmed, setBurnConfirmed] = useState(false);

  const [poolLock, setPoolLock] = useState("");
  const [positionLock, setPositionLock] = useState("");
  const [permanentLock, setPermanentLock] = useState(true);

  const [walletPools, setWalletPools] = useState<WalletPool[]>([]);
  const [walletTokenMints, setWalletTokenMints] = useState<string[]>([]);
  const [isLoadingPools, setIsLoadingPools] = useState(false);
  const mergedPools = useMemo(() => {
    const list: { poolAddress: string; positionNftMint: string }[] = walletPools.map((p) => ({
      poolAddress: p.poolAddress,
      positionNftMint: p.positionNftMint,
    }));
    const memory = getPoolMemory();
    for (const [addr, data] of Object.entries(memory)) {
      if (!list.some((x) => x.poolAddress === addr) && data.positionNftMint) {
        list.push({ poolAddress: data.poolAddress, positionNftMint: data.positionNftMint });
      }
    }
    return list;
  }, [walletPools]);

  const tokenOptions = useMemo((): TokenOption[] => {
    const byMint = new Map<string, TokenOption>();
    for (const t of Object.values(getTokenMemory())) {
      const sym = t.symbol?.trim();
      byMint.set(t.mintAddress, {
        mintAddress: t.mintAddress,
        label: sym
          ? `$${sym} · ${t.mintAddress.slice(0, 6)}…${t.mintAddress.slice(-4)}`
          : `${t.mintAddress.slice(0, 8)}…${t.mintAddress.slice(-6)}`,
      });
    }
    for (const mint of walletTokenMints) {
      if (mint === SOL_MINT || byMint.has(mint)) continue;
      byMint.set(mint, {
        mintAddress: mint,
        label: `${mint.slice(0, 8)}…${mint.slice(-6)} · wallet`,
      });
    }
    return Array.from(byMint.values()).sort((a, b) => a.label.localeCompare(b.label));
  }, [walletTokenMints]);

  const [baseTokenSupply, setBaseTokenSupply] = useState<number | null>(null);
  const [baseTokenDecimals, setBaseTokenDecimals] = useState(9);
  const [baseTokenBalance, setBaseTokenBalance] = useState(0);
  const [solBalanceInit, setSolBalanceInit] = useState(0);

  const [tokenBalanceAdd, setTokenBalanceAdd] = useState(0);
  const [solBalanceAdd, setSolBalanceAdd] = useState(0);
  const [addTokenDecimals, setAddTokenDecimals] = useState(9);

  const liquidityManager = new MeteoraLiquidityManager(connection);

  useEffect(() => {
    if (!prefillTokenMint) return;
    setBaseTokenMint(prefillTokenMint);
    setTab("init");
    onPrefillConsumed?.();
  }, [prefillTokenMint, onPrefillConsumed]);

  useEffect(() => {
    if (!baseTokenMint) {
      const manage = typeof window !== "undefined" ? localStorage.getItem("pumpfeed_manage_token") : null;
      if (manage) {
        setBaseTokenMint(manage);
        setTab("init");
        localStorage.removeItem("pumpfeed_manage_token");
        return;
      }
      const last = getLastCreatedMint();
      if (last) {
        setBaseTokenMint(last);
        setTab("init");
      }
    }
  }, [baseTokenMint]);

  useEffect(() => {
    if (tab === "init" && !baseTokenMint) {
      const manage = typeof window !== "undefined" ? localStorage.getItem("pumpfeed_manage_token") : null;
      if (manage) {
        setBaseTokenMint(manage);
        localStorage.removeItem("pumpfeed_manage_token");
      } else {
        const last = getLastCreatedMint();
        if (last) setBaseTokenMint(last);
      }
    }
  }, [tab, baseTokenMint, prefillTokenMint]);

  useEffect(() => {
    if (tab === "add" && !poolId) {
      const last = getLastCreatedPool();
      if (last) setPoolId(last);
    }
  }, [tab, poolId]);

  useEffect(() => {
    if (!address || !isConnected) {
      setWalletPools([]);
      setWalletTokenMints([]);
      return;
    }
    if (tab === "init") {
      connection
        .getParsedTokenAccountsByOwner(new PublicKey(address), { programId: TOKEN_PROGRAM_ID })
        .then((res) => {
          const mints = res.value
            .map((account) => {
              const info = account.account.data.parsed.info as {
                mint: string;
                tokenAmount: { uiAmount: number | null };
              };
              if (!info.tokenAmount.uiAmount || info.tokenAmount.uiAmount <= 0) return null;
              return info.mint;
            })
            .filter((m): m is string => Boolean(m));
          setWalletTokenMints(mints);
        })
        .catch(() => setWalletTokenMints([]));
    }
    if (tab === "add" || tab === "remove" || tab === "burn" || tab === "burnearn") {
      setIsLoadingPools(true);
      fetchWalletPools(connection, new PublicKey(address))
        .then(setWalletPools)
        .finally(() => setIsLoadingPools(false));
    }
  }, [address, isConnected, connection, tab]);

  useEffect(() => {
    if (tab !== "init" || !address || !isConnected || !baseTokenMint) {
      setBaseTokenSupply(null);
      setBaseTokenBalance(0);
      setSolBalanceInit(0);
      return;
    }
    const mintPk = new PublicKey(baseTokenMint);
    const payer = new PublicKey(address);
    let cancelled = false;
    (async () => {
      try {
        const [mintInfo, solBalance] = await Promise.all([
          getMint(connection, mintPk).catch(() => null),
          connection.getBalance(payer),
        ]);
        if (cancelled) return;
        if (mintInfo) {
          setBaseTokenDecimals(mintInfo.decimals);
          const supply = Number(mintInfo.supply) / Math.pow(10, mintInfo.decimals);
          setBaseTokenSupply(supply);
        } else {
          setBaseTokenSupply(null);
        }
        setSolBalanceInit(solBalance / LAMPORTS_PER_SOL);
        const ata = getAssociatedTokenAddressSync(mintPk, payer, false);
        try {
          const acc = await getAccount(connection, ata);
          const bal = Number(acc.amount) / Math.pow(10, mintInfo?.decimals ?? 9);
          if (!cancelled) setBaseTokenBalance(bal);
        } catch {
          if (!cancelled) setBaseTokenBalance(0);
        }
      } catch {
        if (!cancelled) {
          setBaseTokenSupply(null);
          setBaseTokenBalance(0);
          setSolBalanceInit(0);
        }
      }
    })();
    return () => { cancelled = true; };
  }, [tab, address, isConnected, baseTokenMint, connection]);

  useEffect(() => {
    if (tab !== "add" || !address || !isConnected || !poolId) {
      setTokenBalanceAdd(0);
      setSolBalanceAdd(0);
      return;
    }
    const payer = new PublicKey(address);
    let cancelled = false;
    (async () => {
      try {
        const cpAmm = new CpAmm(connection);
        const poolState = await cpAmm.fetchPoolState(new PublicKey(poolId));
        if (cancelled) return;
        const tokenAMint = poolState.tokenAMint.toBase58();
        const tokenBMint = poolState.tokenBMint.toBase58();
        const isTokenASOL = tokenAMint === SOL_MINT;
        const nonSolMint = isTokenASOL ? tokenBMint : tokenAMint;
        const nonSolPk = new PublicKey(nonSolMint);
        const [mintInfo, solBal, ataAcc] = await Promise.all([
          getMint(connection, nonSolPk).catch(() => null),
          connection.getBalance(payer),
          (async () => {
            const ata = getAssociatedTokenAddressSync(nonSolPk, payer, false);
            try {
              return await getAccount(connection, ata);
            } catch {
              return null;
            }
          })(),
        ]);
        if (cancelled) return;
        const decimals = mintInfo?.decimals ?? 9;
        setAddTokenDecimals(decimals);
        const tokenBal = ataAcc ? Number(ataAcc.amount) / Math.pow(10, decimals) : 0;
        setTokenBalanceAdd(tokenBal);
        setSolBalanceAdd(solBal / LAMPORTS_PER_SOL);
      } catch {
        if (!cancelled) {
          setTokenBalanceAdd(0);
          setSolBalanceAdd(0);
        }
      }
    })();
    return () => { cancelled = true; };
  }, [tab, address, isConnected, poolId, connection]);

  const handleInitializePool = useCallback(async () => {
    if (!isConnected || !address || !baseTokenMint || !baseAmount || !quoteAmount) return;
    setIsProcessing(true);
    setShowModal(true);
    setModalStatus("progress");
    setModalError(null);
    setModalSuccessItems([]);
    setModalSolscanTxUrl(undefined);
    try {
      const payer = new PublicKey(address);
      const baseAmt = parseFloat(baseAmount);
      const quoteAmt = parseFloat(quoteAmount);
      if (baseAmt <= 0 || quoteAmt <= 0) throw new Error("Amounts must be greater than zero");
      const result = await liquidityManager.createPool(
        baseTokenMint,
        SOL_MINT,
        baseAmt,
        quoteAmt,
        payer,
        false
      );
      const transaction = await createBatchedTransaction(
        connection,
        result.instructions,
        payer,
        undefined,
        network
      );
      transaction.sign(result.signers);
      if (!signAndSendTransaction) throw new Error("Wallet not connected");
      const signature = await signAndSendTransaction(transaction);
      if (!signature) throw new Error("Transaction signature not received");
      const confirmation = await confirmTransactionWithTimeout(connection, signature, network);
      if (confirmation.value.err) throw new Error(`Transaction failed: ${JSON.stringify(confirmation.value.err)}`);
      const poolData = {
        poolAddress: result.poolAddress,
        positionNftMint: result.positionNft.publicKey.toBase58(),
        baseTokenMint,
        quoteTokenMint: SOL_MINT,
        createdAt: Date.now(),
        status: "active",
        lastAction: "Pool initialized",
      };
      savePoolData(poolData);
      trackLiquidityPoolInitialize();

      setModalStatus("success");
      setModalMessage("Pool initialized and saved. Use this address to add or manage liquidity.");
      setModalSuccessItems([
        { label: "Pool address", value: poolData.poolAddress, explorerUrl: getSolscanAccountUrl(poolData.poolAddress, network) },
        { label: "Position NFT", value: poolData.positionNftMint, explorerUrl: getSolscanAccountUrl(poolData.positionNftMint, network) },
      ]);
      setModalSolscanTxUrl(getSolscanTxUrl(signature, network));
      setBaseAmount("");
      setQuoteAmount("");
    } catch (err) {
      // Surface full error details to help debug issues like `programId.toBuffer is not a function`
      console.error("[InitPool] initialize pool failed", err);
      const message =
        err instanceof Error
          ? `${err.message}${
              err.stack ? `\n\nSTACK:\n${err.stack}` : ""
            }`
          : String(err);
      setModalStatus("error");
      setModalError(message);
    } finally {
      setIsProcessing(false);
    }
  }, [isConnected, address, baseTokenMint, baseAmount, quoteAmount, connection, network, signAndSendTransaction, liquidityManager]);

  const resolvePositionMint = useCallback(
    (poolIdVal: string): string | undefined => {
      const wp = walletPools.find((p) => p.poolAddress === poolIdVal);
      if (wp?.positionNftMint) return wp.positionNftMint;
      const poolData = getPoolData(poolIdVal);
      return poolData?.positionNftMint;
    },
    [walletPools]
  );

  const handleAddLiquidity = useCallback(async () => {
    if (!isConnected || !address || !poolId || (!tokenAmount && !solAmount)) return;
    const positionMintVal = positionMint || resolvePositionMint(poolId);
    if (!positionMintVal) {
      setModalStatus("error");
      setModalError("Enter your position NFT mint or select a pool where you have a position.");
      setShowModal(true);
      return;
    }
    setIsProcessing(true);
    setShowModal(true);
    setModalStatus("progress");
    setModalError(null);
    try {
      const payer = new PublicKey(address);
      const tokenAmt = tokenAmount ? parseFloat(tokenAmount) : undefined;
      const solAmt = solAmount ? parseFloat(solAmount) : undefined;
      const cpAmm = new CpAmm(connection);
      const poolPk = new PublicKey(poolId);
      const poolState = await cpAmm.fetchPoolState(poolPk);
      const isTokenASOL = poolState.tokenAMint.toBase58() === SOL_MINT;
      let tokenAAmount: number | undefined;
      let tokenBAmount: number | undefined;
      if (isTokenASOL) {
        tokenAAmount = solAmt;
        tokenBAmount = tokenAmt;
      } else {
        tokenAAmount = tokenAmt;
        tokenBAmount = solAmt;
      }
      const slippageNum = parseFloat(slippage) || 0.5;
      const instructions = await liquidityManager.addLiquidity(
        poolId,
        positionMintVal,
        tokenAAmount,
        tokenBAmount,
        slippageNum,
        payer
      );
      const transaction = await createBatchedTransaction(connection, instructions, payer, undefined, network);
      if (!signAndSendTransaction) throw new Error("Wallet not connected");
      const signature = await signAndSendTransaction(transaction);
      if (!signature) throw new Error("Transaction signature not received");
      const confirmation = await confirmTransactionWithTimeout(connection, signature, network);
      if (confirmation.value.err) throw new Error(`Transaction failed: ${JSON.stringify(confirmation.value.err)}`);
      trackLiquidityAdd();
      setModalStatus("success");
      setModalMessage("Liquidity added successfully.");
      setModalSuccessItems([{ label: "Position NFT", value: positionMintVal, explorerUrl: getSolscanAccountUrl(positionMintVal, network) }]);
      setModalSolscanTxUrl(getSolscanTxUrl(signature, network));
      setTokenAmount("");
      setSolAmount("");
    } catch (err) {
      setModalStatus("error");
      setModalError(err instanceof Error ? err.message : String(err));
    } finally {
      setIsProcessing(false);
    }
  }, [isConnected, address, poolId, positionMint, tokenAmount, solAmount, slippage, resolvePositionMint, connection, network, signAndSendTransaction, liquidityManager]);

  const handleRemoveLiquidity = useCallback(async () => {
    if (!isConnected || !address || !poolIdRemove || !positionMintRemove) return;
    setIsProcessing(true);
    setShowModal(true);
    setModalStatus("progress");
    setModalError(null);
    try {
      const payer = new PublicKey(address);
      const percentage = removePercentage / 100;
      const slippageNum = 0.5;
      const instructions = await liquidityManager.removeLiquidity(
        poolIdRemove,
        positionMintRemove,
        percentage,
        slippageNum,
        payer
      );
      const transaction = await createBatchedTransaction(connection, instructions, payer, undefined, network);
      if (!signAndSendTransaction) throw new Error("Wallet not connected");
      const signature = await signAndSendTransaction(transaction);
      if (!signature) throw new Error("Transaction signature not received");
      const confirmation = await confirmTransactionWithTimeout(connection, signature, network);
      if (confirmation.value.err) throw new Error(`Transaction failed: ${JSON.stringify(confirmation.value.err)}`);
      trackLiquidityRemove();
      setModalStatus("success");
      setModalMessage(`Removed ${removePercentage}% liquidity.`);
      setModalSuccessItems([]);
      setModalSolscanTxUrl(getSolscanTxUrl(signature, network));
      if (removePercentage === 100) {
        updatePoolData(poolIdRemove, {
          status: "removed",
          lastAction: "Liquidity removed 100%",
        });
      } else {
        updatePoolData(poolIdRemove, {
          lastAction: `Removed ${removePercentage}% liquidity`,
        });
      }
    } catch (err) {
      setModalStatus("error");
      setModalError(err instanceof Error ? err.message : String(err));
    } finally {
      setIsProcessing(false);
    }
  }, [isConnected, address, poolIdRemove, positionMintRemove, removePercentage, connection, network, signAndSendTransaction, liquidityManager]);

  const handleBurnLiquidity = useCallback(async () => {
    if (!isConnected || !address || !poolBurn || !positionBurn) return;
    setIsProcessing(true);
    setShowModal(true);
    setModalStatus("progress");
    setModalError(null);
    try {
      const payer = new PublicKey(address);
      const instructions = await liquidityManager.burnLiquidity(poolBurn, positionBurn, payer);
      const transaction = await createBatchedTransaction(connection, instructions, payer, undefined, network);
      if (!signAndSendTransaction) throw new Error("Wallet not connected");
      const signature = await signAndSendTransaction(transaction);
      if (!signature) throw new Error("Transaction signature not received");
      const confirmation = await confirmTransactionWithTimeout(connection, signature, network);
      if (confirmation.value.err) throw new Error(`Transaction failed: ${JSON.stringify(confirmation.value.err)}`);
      trackLiquidityBurn();
      setModalStatus("success");
      setModalMessage("LP position burned. Liquidity remains in pool forever.");
      setModalSuccessItems([]);
      setModalSolscanTxUrl(getSolscanTxUrl(signature, network));
      updatePoolData(poolBurn, {
        status: "burned",
        lastAction: "LP position burned",
      });
    } catch (err) {
      setModalStatus("error");
      setModalError(err instanceof Error ? err.message : String(err));
    } finally {
      setIsProcessing(false);
    }
  }, [isConnected, address, poolBurn, positionBurn, connection, network, signAndSendTransaction, liquidityManager]);

  const handleLockLiquidity = useCallback(async () => {
    if (!isConnected || !address || !poolLock || !positionLock) return;
    setIsProcessing(true);
    setShowModal(true);
    setModalStatus("progress");
    setModalError(null);
    try {
      const payer = new PublicKey(address);
      const instructions = await liquidityManager.lockLiquidity(
        poolLock,
        positionLock,
        100,
        true,
        payer
      );
      const transaction = await createBatchedTransaction(connection, instructions, payer, undefined, network);
      if (!signAndSendTransaction) throw new Error("Wallet not connected");
      const signature = await signAndSendTransaction(transaction);
      if (!signature) throw new Error("Transaction signature not received");
      const confirmation = await confirmTransactionWithTimeout(connection, signature, network);
      if (confirmation.value.err) throw new Error(`Transaction failed: ${JSON.stringify(confirmation.value.err)}`);
      trackLiquidityLock();
      setModalStatus("success");
      setModalMessage("Liquidity locked permanently. You can claim fees anytime.");
      setModalSuccessItems([]);
      setModalSolscanTxUrl(getSolscanTxUrl(signature, network));
      updatePoolData(poolLock, {
        status: "burn_earn",
        lastAction: "Burn & Earn active (fees accruing)",
      });
    } catch (err) {
      setModalStatus("error");
      setModalError(err instanceof Error ? err.message : String(err));
    } finally {
      setIsProcessing(false);
    }
  }, [isConnected, address, poolLock, positionLock, connection, network, signAndSendTransaction, liquidityManager]);

  const handleClaimFees = useCallback(async () => {
    if (!isConnected || !address || !poolLock || !positionLock) return;
    setIsProcessing(true);
    setShowModal(true);
    setModalStatus("progress");
    setModalError(null);
    try {
      const payer = new PublicKey(address);
      const instructions = await liquidityManager.claimPositionFee(poolLock, positionLock, payer);
      const transaction = await createBatchedTransaction(connection, instructions, payer, undefined, network);
      if (!signAndSendTransaction) throw new Error("Wallet not connected");
      const signature = await signAndSendTransaction(transaction);
      if (!signature) throw new Error("Transaction signature not received");
      const confirmation = await confirmTransactionWithTimeout(connection, signature, network);
      if (confirmation.value.err) throw new Error(`Transaction failed: ${JSON.stringify(confirmation.value.err)}`);
      trackLiquidityClaim();
      setModalStatus("success");
      setModalMessage("Fees claimed successfully.");
      setModalSuccessItems([]);
      setModalSolscanTxUrl(getSolscanTxUrl(signature, network));
    } catch (err) {
      setModalStatus("error");
      setModalError(err instanceof Error ? err.message : String(err));
    } finally {
      setIsProcessing(false);
    }
  }, [isConnected, address, poolLock, positionLock, connection, network, signAndSendTransaction, liquidityManager]);

  return (
    <div className="psm" style={{ padding: 24, maxWidth: 780, margin: "0 auto" }}>
      <LiqModal
        open={showModal}
        status={modalStatus}
        error={modalError}
        message={modalMessage}
        successItems={modalSuccessItems}
        solscanTxUrl={modalSolscanTxUrl}
        onClose={() => {
          setShowModal(false);
          setModalSuccessItems([]);
          setModalSolscanTxUrl(undefined);
        }}
      />
      <div
        style={{
          background: "linear-gradient(135deg,rgba(0,255,136,0.08),rgba(168,85,247,0.06))",
          border: "1.5px solid rgba(0,255,136,0.2)",
          borderRadius: 18,
          padding: "15px 22px",
          display: "flex",
          alignItems: "center",
          gap: 15,
          marginBottom: 22,
          flexWrap: "wrap",
        }}
      >
        <span style={{ fontSize: 30 }}>🌊</span>
        <div style={{ flex: 1 }}>
          <div className="exo" style={{ fontWeight: 900, fontSize: 14, color: "#eef2ff" }}>
            Powered by Meteora DAMM v2
          </div>
          <div style={{ fontSize: 12, color: "#7a8a9a", fontWeight: 500 }}>
            Dynamic fees · Anti-sniper fee scheduler · LP Position NFTs · ~0.022 SOL to create
          </div>
        </div>
        <span className="tag tg-grn">● Live</span>
      </div>
      <div style={{ display: "flex", gap: 7, marginBottom: 20, flexWrap: "wrap", overflowX: "auto", paddingBottom: 4 }} className="liquidity-tabs">
        {TABS.map((t) => (
          <button
            key={t.id}
            className={`m-tab${tab === t.id ? " active" : ""}`}
            onClick={() => setTab(t.id)}
          >
            <span>{t.i}</span>
            <span>{t.l}</span>
          </button>
        ))}
      </div>
      <div key={tab} style={{ animation: "fadeIn 0.25s ease" }}>
        {tab === "init" && (
          <InitPool
            baseTokenMint={baseTokenMint}
            setBaseTokenMint={setBaseTokenMint}
            baseAmount={baseAmount}
            setBaseAmount={setBaseAmount}
            quoteAmount={quoteAmount}
            setQuoteAmount={setQuoteAmount}
            baseTokenSupply={baseTokenSupply}
            baseTokenDecimals={baseTokenDecimals}
            baseTokenBalance={baseTokenBalance}
            solBalanceInit={solBalanceInit}
            tokenOptions={tokenOptions}
            isConnected={isConnected}
            isProcessing={isProcessing}
            onInitialize={handleInitializePool}
          />
        )}
        {tab === "add" && (
          <AddLiq
            poolId={poolId}
            setPoolId={setPoolId}
            positionMint={positionMint}
            setPositionMint={setPositionMint}
            tokenAmount={tokenAmount}
            setTokenAmount={setTokenAmount}
            solAmount={solAmount}
            setSolAmount={setSolAmount}
            slippage={slippage}
            setSlippage={setSlippage}
            walletPools={walletPools}
            tokenBalanceAdd={tokenBalanceAdd}
            solBalanceAdd={solBalanceAdd}
            addTokenDecimals={addTokenDecimals}
            isConnected={isConnected}
            isProcessing={isProcessing}
            onAddLiquidity={handleAddLiquidity}
          />
        )}
        {tab === "remove" && (
          <RemoveLiq
            poolIdRemove={poolIdRemove}
            setPoolIdRemove={setPoolIdRemove}
            positionMintRemove={positionMintRemove}
            setPositionMintRemove={setPositionMintRemove}
            removePercentage={removePercentage}
            setRemovePercentage={setRemovePercentage}
            poolOptions={mergedPools}
            onSelectPool={(addr, nft) => {
              setPoolIdRemove(addr);
              setPositionMintRemove(nft);
            }}
            isConnected={isConnected}
            isProcessing={isProcessing}
            onRemoveLiquidity={handleRemoveLiquidity}
          />
        )}
        {tab === "burn" && (
          <BurnLiq
            poolBurn={poolBurn}
            setPoolBurn={setPoolBurn}
            positionBurn={positionBurn}
            setPositionBurn={setPositionBurn}
            burnConfirmed={burnConfirmed}
            setBurnConfirmed={setBurnConfirmed}
            poolOptions={mergedPools}
            onSelectPool={(addr, nft) => {
              setPoolBurn(addr);
              setPositionBurn(nft);
            }}
            isConnected={isConnected}
            isProcessing={isProcessing}
            onBurnLiquidity={handleBurnLiquidity}
          />
        )}
        {tab === "burnearn" && (
          <BurnEarn
            poolLock={poolLock}
            setPoolLock={setPoolLock}
            positionLock={positionLock}
            setPositionLock={setPositionLock}
            permanentLock={permanentLock}
            setPermanentLock={setPermanentLock}
            poolOptions={mergedPools}
            onSelectPool={(addr, nft) => {
              setPoolLock(addr);
              setPositionLock(nft);
            }}
            isConnected={isConnected}
            isProcessing={isProcessing}
            onLockLiquidity={handleLockLiquidity}
            onClaimFees={handleClaimFees}
          />
        )}
      </div>
    </div>
  );
}
