"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { PublicKey } from "@solana/web3.js";
import { getAssociatedTokenAddressSync, getAccount, getMint } from "@solana/spl-token";
import { LAMPORTS_PER_SOL } from "@solana/web3.js";
import { useWallet } from "@/contexts/WalletContext";
import { useNetwork } from "@/contexts/NetworkContext";
import { jupiterClient } from "@/lib/jupiter";
import { confirmTransactionWithTimeout } from "@/lib/transactions";
import { getLastCreatedMint } from "@/lib/token-memory";
import { trackSwapStart, trackSwapComplete, trackSwapError } from "@/lib/analytics";

const SOL_MINT = "So11111111111111111111111111111111111111112";
const USDC_MAINNET = "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v";
const USDC_DEVNET = "4zMMC9srt5Ri5X14GAgXhaHii3GnPAEERYPJgZJDncDU";

function getSolscanTxUrl(signature: string, network: string): string {
  const base = `https://solscan.io/tx/${signature}`;
  return network === "devnet" ? `${base}?cluster=devnet` : base;
}

function SwapModal({
  open,
  status,
  error,
  message,
  solscanTxUrl,
  onClose,
}: {
  open: boolean;
  status: "progress" | "success" | "error";
  error: string | null;
  message?: string;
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
          maxWidth: 400,
          width: "90%",
          boxShadow: "0 16px 48px rgba(0,0,0,0.5)",
        }}
      >
        {status === "error" ? (
          <>
            <div style={{ fontSize: 18, fontWeight: 800, color: "#eef2ff", marginBottom: 12 }}>
              Swap failed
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
              Swap complete
            </div>
            {message && <p style={{ fontSize: 13, color: "#9ca3af", marginBottom: solscanTxUrl ? 14 : 20 }}>{message}</p>}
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
              Swapping…
            </div>
            <p style={{ fontSize: 11, color: "#3a4a5a" }}>Confirm in your wallet.</p>
          </>
        )}
      </div>
    </div>
  );
}

function labelForMint(mint: string): string {
  if (mint === SOL_MINT) return "SOL";
  if (mint === USDC_MAINNET || mint === USDC_DEVNET) return "USDC";
  return mint.slice(0, 4) + "…";
}

export default function SwapPage() {
  const { connection, address, isConnected, signAndSendTransaction } = useWallet();
  const { network } = useNetwork();
  const isDevnet = network === "devnet";
  const USDC = isDevnet ? USDC_DEVNET : USDC_MAINNET;

  const [fromMint, setFromMint] = useState(SOL_MINT);
  const [toMint, setToMint] = useState(USDC);
  const [fromAmount, setFromAmount] = useState("");
  const [toAmount, setToAmount] = useState("");
  const [slippage, setSlippage] = useState("0.5");
  const [fromBalance, setFromBalance] = useState(0);
  const [toBalance, setToBalance] = useState(0);
  const [priceImpact, setPriceImpact] = useState<string | null>(null);
  const [isSwapping, setIsSwapping] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [modalStatus, setModalStatus] = useState<"progress" | "success" | "error">("progress");
  const [modalError, setModalError] = useState<string | null>(null);
  const [modalMessage, setModalMessage] = useState("");
  const [modalSolscanTxUrl, setModalSolscanTxUrl] = useState<string | undefined>(undefined);
  const [fromDecimals, setFromDecimals] = useState(9);
  const [toDecimals, setToDecimals] = useState(6);
  const quoteTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const initRef = useRef(false);
  const lastMint = getLastCreatedMint();

  useEffect(() => {
    if (initRef.current) return;
    initRef.current = true;
    if (lastMint) setFromMint(lastMint);
    setToMint(USDC);
  }, [lastMint, USDC]);

  useEffect(() => {
    if (!fromMint || fromMint === SOL_MINT) setFromDecimals(9);
    else if (fromMint === USDC_MAINNET || fromMint === USDC_DEVNET) setFromDecimals(6);
    else {
      getMint(connection, new PublicKey(fromMint), "confirmed")
        .then((m) => setFromDecimals(m.decimals))
        .catch(() => setFromDecimals(9));
    }
  }, [connection, fromMint]);
  useEffect(() => {
    if (!toMint || toMint === SOL_MINT) setToDecimals(9);
    else if (toMint === USDC_MAINNET || toMint === USDC_DEVNET) setToDecimals(6);
    else {
      getMint(connection, new PublicKey(toMint), "confirmed")
        .then((m) => setToDecimals(m.decimals))
        .catch(() => setToDecimals(9));
    }
  }, [connection, toMint]);

  useEffect(() => {
    if (lastMint) setFromMint((prev) => (prev === SOL_MINT ? lastMint : prev));
  }, [lastMint]);

  // When network toggles, remap USDC mint and clear stale mainnet/devnet token mints
  useEffect(() => {
    setToMint((prev) => {
      if (prev === USDC_MAINNET || prev === USDC_DEVNET) return USDC;
      return prev;
    });
    setFromMint((prev) => {
      if (prev === USDC_MAINNET || prev === USDC_DEVNET) return USDC;
      return prev;
    });
    setFromAmount("");
    setToAmount("");
  }, [network, USDC]);

  const handleMax = useCallback(() => {
    if (fromBalance <= 0) return;
    const maxAmount = fromMint === SOL_MINT
      ? Math.max(0, fromBalance - 0.01)
      : fromBalance;
    setFromAmount(maxAmount.toString());
  }, [fromBalance, fromMint]);

  const handlePercent = useCallback((pct: number) => {
    if (fromBalance <= 0) return;
    const amount = pct === 100
      ? (fromMint === SOL_MINT ? Math.max(0, fromBalance - 0.01) : fromBalance)
      : (fromBalance * pct) / 100;
    setFromAmount(amount.toString());
  }, [fromBalance, fromMint]);

  const fetchBalances = useCallback(async () => {
    if (!address || !isConnected) {
      setFromBalance(0);
      setToBalance(0);
      return;
    }
    const pubkey = new PublicKey(address);
    try {
      if (fromMint === SOL_MINT || toMint === SOL_MINT) {
        const solBalance = await connection.getBalance(pubkey);
        const sol = solBalance / LAMPORTS_PER_SOL;
        if (fromMint === SOL_MINT) setFromBalance(sol);
        if (toMint === SOL_MINT) setToBalance(sol);
      }
      if (fromMint !== SOL_MINT) {
        try {
          const ata = getAssociatedTokenAddressSync(new PublicKey(fromMint), pubkey);
          const acc = await getAccount(connection, ata);
          const mint = await getMint(connection, acc.mint, "confirmed");
          const bal = Number(acc.amount) / Math.pow(10, mint.decimals);
          setFromBalance(bal);
        } catch {
          setFromBalance(0);
        }
      }
      if (toMint !== SOL_MINT) {
        try {
          const ata = getAssociatedTokenAddressSync(new PublicKey(toMint), pubkey);
          const acc = await getAccount(connection, ata);
          const mint = await getMint(connection, acc.mint, "confirmed");
          const bal = Number(acc.amount) / Math.pow(10, mint.decimals);
          setToBalance(bal);
        } catch {
          setToBalance(0);
        }
      }
    } catch {
      setFromBalance(0);
      setToBalance(0);
    }
  }, [address, isConnected, connection, fromMint, toMint]);

  useEffect(() => {
    fetchBalances();
  }, [fetchBalances]);

  const fetchQuote = useCallback(async () => {
    if (!fromAmount || parseFloat(fromAmount) <= 0 || !fromMint || !toMint) {
      setToAmount("");
      setPriceImpact(null);
      return;
    }
    const amountRaw = Math.floor(parseFloat(fromAmount) * Math.pow(10, fromDecimals));
    if (amountRaw <= 0) {
      setToAmount("");
      return;
    }
    const slippageBps = Math.round(parseFloat(slippage) * 100) || 50;
    const quote = await jupiterClient.getQuote(fromMint, toMint, amountRaw, slippageBps);
    if (quote) {
      const out = parseFloat(quote.outAmount) / Math.pow(10, toDecimals);
      setToAmount(out.toFixed(6));
      setPriceImpact(quote.priceImpactPct ?? null);
    } else {
      setToAmount("");
      setPriceImpact(null);
    }
  }, [fromAmount, fromMint, toMint, fromDecimals, toDecimals, slippage]);

  useEffect(() => {
    if (quoteTimeoutRef.current) clearTimeout(quoteTimeoutRef.current);
    quoteTimeoutRef.current = setTimeout(fetchQuote, 400);
    return () => {
      if (quoteTimeoutRef.current) clearTimeout(quoteTimeoutRef.current);
    };
  }, [fetchQuote]);

  const handleFlip = () => {
    setFromMint(toMint);
    setToMint(fromMint);
    setFromAmount(toAmount);
    setToAmount(fromAmount);
  };

  const handleSwap = async () => {
    if (
      !isConnected ||
      !address ||
      !fromAmount ||
      parseFloat(fromAmount) <= 0 ||
      !fromMint ||
      !toMint
    )
      return;
    const amount = parseFloat(fromAmount);
    if (fromMint === SOL_MINT && amount > fromBalance - 0.01) {
      setModalError("Insufficient SOL. Leave ~0.01 SOL for fees.");
      setModalStatus("error");
      setShowModal(true);
      return;
    }
    if (fromMint !== SOL_MINT && amount > fromBalance) {
      setModalError(`Insufficient balance. You have ${fromBalance.toFixed(4)}.`);
      setModalStatus("error");
      setShowModal(true);
      return;
    }
    setIsSwapping(true);
    setShowModal(true);
    setModalStatus("progress");
    setModalError(null);
    trackSwapStart();
    try {
      const amountRaw = Math.floor(amount * Math.pow(10, fromDecimals));
      const slippageBps = Math.round(parseFloat(slippage) * 100) || 50;
      const quote = await jupiterClient.getQuote(fromMint, toMint, amountRaw, slippageBps);
      if (!quote) throw new Error("Could not get swap quote.");
      let swapAmountInSol = 0;
      if (fromMint === SOL_MINT) swapAmountInSol = amount;
      else if (toMint === SOL_MINT) swapAmountInSol = parseFloat(toAmount);
      else swapAmountInSol = amount * 0.01;
      const transaction = await jupiterClient.getSwapTransaction(
        quote,
        address,
        Math.max(swapAmountInSol, 0.001),
        connection
      );
      if (!transaction) throw new Error("Could not build swap transaction.");
      if (!signAndSendTransaction) throw new Error("Wallet not connected.");
      const signature = await signAndSendTransaction(transaction);
      if (!signature) throw new Error("Transaction not sent.");
      await confirmTransactionWithTimeout(connection, signature, network);
      trackSwapComplete();
      setModalStatus("success");
      setModalMessage(`Swapped ${fromAmount} ${labelForMint(fromMint)} for ~${toAmount} ${labelForMint(toMint)}.`);
      setModalSolscanTxUrl(getSolscanTxUrl(signature, network));
      setFromAmount("");
      setToAmount("");
      fetchBalances();
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      trackSwapError(msg);
      setModalStatus("error");
      setModalError(msg);
    } finally {
      setIsSwapping(false);
    }
  };

  return (
    <div className="psm" style={{ padding: "24px", maxWidth: 520, margin: "0 auto" }}>
      <SwapModal
        open={showModal}
        status={modalStatus}
        error={modalError}
        message={modalMessage}
        solscanTxUrl={modalSolscanTxUrl}
        onClose={() => {
          setShowModal(false);
          setModalSolscanTxUrl(undefined);
        }}
      />
      <div
        className="card card-blue-glow"
        style={{ padding: "26px", overflow: "hidden" }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 22 }}>
          <div>
            <h3 className="exo" style={{ fontSize: 20, fontWeight: 900, color: "#eef2ff" }}>
              Swap Terminal 🔄
            </h3>
            <p style={{ fontSize: 11.5, color: "#3a4a5a", fontWeight: 600 }}>
              Powered by Jupiter · Best execution on Solana
            </p>
          </div>
        </div>
        <div
          style={{
            background: "rgba(255,255,255,0.03)",
            border: "1.5px solid rgba(255,100,32,0.1)",
            borderRadius: 17,
            padding: "17px",
            marginBottom: 5,
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginBottom: 9,
              flexWrap: "wrap",
              gap: 6,
            }}
          >
            <span
              style={{
                fontSize: 10.5,
                fontWeight: 700,
                color: "#3a4a5a",
                textTransform: "uppercase",
                letterSpacing: 1,
              }}
            >
              You Pay
            </span>
            <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
              {fromBalance > 0 && (
                <>
                  {[25, 50, 75].map((pct) => (
                    <button
                      key={pct}
                      type="button"
                      onClick={() => handlePercent(pct)}
                      style={{
                        padding: "4px 8px",
                        borderRadius: 6,
                        fontSize: 10,
                        fontWeight: 700,
                        background: "rgba(255,100,32,0.08)",
                        border: "1px solid rgba(255,100,32,0.2)",
                        color: "#FF8C42",
                        cursor: "pointer",
                        fontFamily: "inherit",
                      }}
                    >
                      {pct}%
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={handleMax}
                    style={{
                      padding: "4px 8px",
                      borderRadius: 6,
                      fontSize: 10,
                      fontWeight: 700,
                      background: "rgba(255,100,32,0.12)",
                      border: "1px solid rgba(255,100,32,0.28)",
                      color: "#FF8C42",
                      cursor: "pointer",
                      fontFamily: "inherit",
                    }}
                  >
                    Max
                  </button>
                </>
              )}
              <span style={{ fontSize: 10.5, fontWeight: 700, color: "#3a4a5a" }}>
                Balance: {fromBalance.toFixed(4)} {labelForMint(fromMint)}
              </span>
            </div>
          </div>
          <div
            style={{
              display: "flex",
              gap: 11,
              alignItems: "center",
              minWidth: 0,
            }}
          >
            <button
              style={{
                background: "#111b2e",
                border: "1px solid rgba(255,100,32,0.15)",
                borderRadius: 11,
                padding: "10px 13px",
                display: "flex",
                alignItems: "center",
                gap: 8,
                cursor: "pointer",
                color: "#eef2ff",
                fontFamily: "'Plus Jakarta Sans',sans-serif",
                fontWeight: 800,
                fontSize: 14,
                flexShrink: 0,
              }}
            >
              <span
                style={{
                  width: 24,
                  height: 24,
                  borderRadius: "50%",
                  background:
                    fromMint === SOL_MINT
                      ? "radial-gradient(circle,#9945FF,#14F195)"
                      : "rgba(255,140,66,0.5)",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 11,
                }}
              >
                {fromMint === SOL_MINT ? "◎" : "🪙"}
              </span>
              {labelForMint(fromMint)} <span style={{ color: "#3a4a5a" }}>▾</span>
            </button>
            <input
              type="number"
              placeholder="0.00"
              value={fromAmount}
              onChange={(e) => setFromAmount(e.target.value)}
              style={{
                flex: 1,
                minWidth: 0,
                maxWidth: "100%",
                background: "transparent",
                border: "none",
                outline: "none",
                color: "#eef2ff",
                fontFamily: "'DM Mono',monospace",
                fontSize: "clamp(18px, 4vw, 26px)",
                fontWeight: 500,
                textAlign: "right",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            />
          </div>
        </div>
        <div style={{ display: "flex", justifyContent: "center", margin: "3px 0" }}>
          <button
            onClick={handleFlip}
            style={{
              background: "#0c1121",
              border: "2px solid rgba(255,100,32,0.15)",
              borderRadius: "50%",
              width: 38,
              height: 38,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 17,
              transition: "all 0.3s",
              color: "#FF6420",
            }}
          >
            ⇅
          </button>
        </div>
        <div
          style={{
            background: "rgba(255,255,255,0.03)",
            border: "1.5px solid rgba(255,100,32,0.1)",
            borderRadius: 17,
            padding: "17px",
            marginBottom: 18,
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginBottom: 9,
              gap: 6,
              flexWrap: "wrap",
            }}
          >
            <span
              style={{
                fontSize: 10.5,
                fontWeight: 700,
                color: "#3a4a5a",
                textTransform: "uppercase",
                letterSpacing: 1,
              }}
            >
              You Receive
            </span>
            <span style={{ fontSize: 10.5, fontWeight: 700, color: "#3a4a5a" }}>
              Balance: {toBalance.toFixed(4)} {labelForMint(toMint)}
            </span>
          </div>
          <div
            style={{
              display: "flex",
              gap: 11,
              alignItems: "center",
              minWidth: 0,
            }}
          >
            <span
              style={{
                background: "#111b2e",
                border: "1px solid rgba(255,100,32,0.15)",
                borderRadius: 11,
                padding: "10px 13px",
                color: "#eef2ff",
                fontFamily: "'Plus Jakarta Sans',sans-serif",
                fontWeight: 800,
                fontSize: 14,
              }}
            >
              {labelForMint(toMint)}
            </span>
            <div
              style={{
                flex: 1,
                minWidth: 0,
                maxWidth: "100%",
                textAlign: "right",
                fontFamily: "'DM Mono',monospace",
                fontSize: "clamp(18px, 4vw, 26px)",
                fontWeight: 500,
                color: toAmount ? "#FF8C42" : "#2a3a4a",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              {toAmount || "0.00"}
            </div>
          </div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <span style={{ fontSize: 12, fontWeight: 700, color: "#5a6a7a" }}>Slippage</span>
          <div style={{ display: "flex", gap: 5 }}>
            {["0.1", "0.5", "1.0"].map((s) => (
              <button
                key={s}
                onClick={() => setSlippage(s)}
                style={{
                  padding: "5px 10px",
                  borderRadius: 8,
                  cursor: "pointer",
                  fontSize: 11.5,
                  fontWeight: 800,
                  background: slippage === s ? "rgba(255,100,32,0.1)" : "rgba(255,255,255,0.03)",
                  border: `1px solid ${slippage === s ? "rgba(255,100,32,0.32)" : "rgba(255,100,32,0.08)"}`,
                  color: slippage === s ? "#FF8C42" : "#5a6a7a",
                  fontFamily: "'Plus Jakarta Sans',sans-serif",
                }}
              >
                {s}%
              </button>
            ))}
          </div>
        </div>
        {priceImpact != null && (
          <div
            style={{
              background: "rgba(255,100,32,0.05)",
              border: "1px solid rgba(255,100,32,0.12)",
              borderRadius: 11,
              padding: "10px 14px",
              marginBottom: 16,
            }}
          >
            <div style={{ fontSize: 10, fontWeight: 700, color: "#5a4030", marginBottom: 5 }}>
              Price impact: {priceImpact}%
            </div>
          </div>
        )}
        <button
          className="btn-forge"
          style={{ padding: "15px", borderRadius: 15, fontSize: 16, width: "100%" }}
          onClick={handleSwap}
          disabled={
            !isConnected ||
            !fromAmount ||
            parseFloat(fromAmount) <= 0 ||
            isSwapping
          }
        >
          <span>
            {!isConnected
              ? "Connect wallet"
              : isSwapping
                ? "Swapping…"
                : fromAmount
                  ? "🔄 Swap Now"
                  : "Enter an amount to swap"}
          </span>
        </button>
        <div style={{ textAlign: "center", fontSize: 11, color: "#2a3a4a", marginTop: 10, fontWeight: 600 }}>
          Routed by Jupiter · Best execution guaranteed
        </div>
      </div>
    </div>
  );
}
