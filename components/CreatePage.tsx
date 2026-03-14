"use client";

import React, { useState, useCallback } from "react";
import { PublicKey } from "@solana/web3.js";
import F from "./F";
import { burst } from "@/lib/confetti";
import { useWallet } from "@/contexts/WalletContext";
import { useNetwork } from "@/contexts/NetworkContext";
import { FullTokenCreator } from "@/lib/token-creation-full";
import { createBatchedTransaction, confirmTransactionWithTimeout } from "@/lib/transactions";
import { saveTokenData } from "@/lib/token-memory";
import { PLATFORM_FEES_DISPLAY } from "@/lib/config";
import { trackTokenCreationStart, trackTokenCreationComplete, trackTokenCreationError } from "@/lib/analytics";

const STEPS = [
  { n: 1, e: "🧬", l: "Token DNA", s: "Name, symbol & supply" },
  { n: 2, e: "🎨", l: "Brand Forge", s: "Image, desc & socials" },
  { n: 3, e: "⚒️", l: "Launch Forge", s: "Authorities & deploy" },
];

const AUTHORITIES = [
  {
    k: "revokeMint" as const,
    e: "🔒",
    t: "Revoke Mint Authority",
    d: "Permanently prevents creating new tokens. Fixed supply forever = diamond supply signal.",
    c: "#FF6420",
    r: "Recommended",
  },
  {
    k: "revokeFreeze" as const,
    e: "❄️",
    t: "Revoke Freeze Authority",
    d: "No wallet can ever be frozen. Full holder sovereignty — protects your community from malicious action.",
    c: "#00D9FF",
    r: "Recommended",
  },
  {
    k: "revokeUpdate" as const,
    e: "📝",
    t: "Revoke Update Authority",
    d: "Locks all metadata permanently — name, symbol, image can never change. Sign of ultimate confidence.",
    c: "#BB77FF",
    r: "Recommended",
  },
];

interface FormState {
  name: string;
  symbol: string;
  decimals: string;
  supply: string;
  imagePreview: string | null;
  description: string;
  website: string;
  twitter: string;
  telegram: string;
  discord: string;
  revokeMint: boolean;
  revokeFreeze: boolean;
  revokeUpdate: boolean;
}

const SUPPLY_MIN = 1_000_000; // 1 million
const DEFAULT_SUPPLY_NUM = 1_000_000_000; // 1 billion

function formatSupply(value: string): string {
  const digits = value.replace(/\D/g, "");
  if (!digits) return "";
  return Number(digits).toLocaleString();
}

function parseSupplyFormatted(value: string): number {
  return parseFloat(value.replace(/,/g, "")) || 0;
}

const initialForm: FormState = {
  name: "",
  symbol: "",
  decimals: "9",
  supply: "1,000,000,000",
  imagePreview: null,
  description: "",
  website: "",
  twitter: "",
  telegram: "",
  discord: "",
  revokeMint: true,
  revokeFreeze: true,
  revokeUpdate: true,
};

const CREATE_STEPS = [
  "Checking balance",
  "Uploading image",
  "Uploading metadata",
  "Building token instructions",
  "Sending fee transaction",
  "Creating token",
  "Saving",
  "Confirming on-chain",
];

function CreateProgressModal({
  open,
  status,
  step,
  error,
  onClose,
}: {
  open: boolean;
  status: "progress" | "success" | "error";
  step: number;
  error: string | null;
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
              Creation failed
            </div>
            <p style={{ fontSize: 13, color: "#9ca3af", marginBottom: 20, wordBreak: "break-word" }}>
              {error || "Unknown error"}
            </p>
            <button className="btn-forge" style={{ width: "100%", padding: 12 }} onClick={onClose}>
              Close
            </button>
          </>
        ) : (
          <>
            <div style={{ fontSize: 18, fontWeight: 800, color: "#eef2ff", marginBottom: 16 }}>
              Forging token…
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {CREATE_STEPS.map((label, i) => (
                <div
                  key={label}
                  style={{
                    fontSize: 12,
                    color: step > i + 1 ? "#22c55e" : step === i + 1 ? "#FF8C42" : "#5a6a7a",
                    fontWeight: step >= i + 1 ? 700 : 500,
                  }}
                >
                  {step > i + 1 ? "✓ " : step === i + 1 ? "⋯ " : ""}
                  {label}
                </div>
              ))}
            </div>
            <p style={{ fontSize: 11, color: "#3a4a5a", marginTop: 16 }}>
              Keep this window open.
            </p>
          </>
        )}
      </div>
    </div>
  );
}

function DoneScreen({
  form,
  mintAddress,
  explorerUrl,
  solscanTxUrl,
  onReset,
}: {
  form: FormState;
  mintAddress?: string | null;
  explorerUrl?: string | null;
  solscanTxUrl?: string | null;
  onReset: () => void;
}) {
  const rows: [string, string][] = [
    ["Token Name", form.name || "—"],
    ["Symbol", "$" + (form.symbol || "—")],
    ["Supply", form.supply ? Number(form.supply.replace(/,/g, "")).toLocaleString() : "—"],
    ["Decimals", form.decimals],
    ["Mint Authority", form.revokeMint ? "Revoked 🔒" : "Active"],
    ["Freeze Authority", form.revokeFreeze ? "Revoked 🔒" : "Active"],
    ["Update Authority", form.revokeUpdate ? "Revoked 🔒" : "Active"],
  ];
  if (mintAddress) {
    rows.push(["Mint address", mintAddress.slice(0, 8) + "…" + mintAddress.slice(-8)]);
  }
  return (
    <div className="psm" style={{ padding: 24, maxWidth: 560, margin: "60px auto", textAlign: "center" }}>
      <div
        style={{
          background: "#0c1121",
          border: "1.5px solid rgba(255,100,32,0.35)",
          borderRadius: 28,
          padding: "52px 36px",
        }}
      >
        <div
          style={{
            fontSize: 72,
            marginBottom: 16,
            animation: "wobble 1.8s ease-in-out infinite",
          }}
        >
          🔥
        </div>
        <h2 className="exo" style={{ fontSize: 32, fontWeight: 900, marginBottom: 10 }}>
          <span className="forge-text">Token Forged!</span>
        </h2>
        <p
          style={{
            color: "#7a8a9a",
            fontSize: 15,
            lineHeight: 1.85,
            marginBottom: 28,
            fontWeight: 500,
          }}
        >
          <strong style={{ color: "#eef2ff" }}>${form.symbol || "TOKEN"}</strong> is live on Solana! 🔥
          <br />
          Add liquidity to start trading.
        </p>
        <div
          style={{
            background: "rgba(255,100,32,0.06)",
            border: "1px solid rgba(255,100,32,0.16)",
            borderRadius: 16,
            padding: "18px 20px",
            marginBottom: 28,
            textAlign: "left",
          }}
        >
          {rows.map(([k, v]) => (
            <div
              key={k}
              style={{
                display: "flex",
                justifyContent: "space-between",
                padding: "7px 0",
                borderBottom: "1px solid rgba(255,100,32,0.07)",
              }}
            >
              <span style={{ fontSize: 12.5, color: "#5a6a7a", fontWeight: 700 }}>{k}</span>
              <span style={{ fontSize: 12.5, color: "#eef2ff", fontWeight: 800 }}>{String(v)}</span>
            </div>
          ))}
        </div>
        <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
          {explorerUrl && (
            <a
              href={explorerUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-forge"
              style={{ padding: "12px 24px", fontSize: 14, textDecoration: "none" }}
            >
              View token on Solscan
            </a>
          )}
          {solscanTxUrl && (
            <a
              href={solscanTxUrl}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                padding: "12px 24px",
                fontSize: 14,
                textDecoration: "none",
                borderRadius: 12,
                border: "1px solid rgba(14,165,233,0.4)",
                background: "rgba(14,165,233,0.15)",
                color: "#38bdf8",
                fontWeight: 700,
              }}
            >
              View tx on Solscan
            </a>
          )}
          <button className="btn-forge" style={{ padding: "12px 24px", fontSize: 14 }}>
            <span>🌊 Add Liquidity</span>
          </button>
          <button
            className="btn-ghost"
            style={{ padding: "12px 20px", fontSize: 14 }}
            onClick={onReset}
          >
            + Forge Another
          </button>
        </div>
      </div>
    </div>
  );
}

function CreatePageLayout(
  props: React.PropsWithChildren
) {
  return (
    <div className="psm create-page-wrap" style={{ padding: 24, maxWidth: 960, margin: "0 auto" }}>
      <div className="create-page-layout" style={{ display: "flex", gap: 24, alignItems: "flex-start" }}>
        {props.children}
      </div>
    </div>
  );
}

export default function CreatePage() {
  const { connection, address, isConnected, signAndSendTransaction } = useWallet();
  const { network } = useNetwork();
  const [step, setStep] = useState(1);
  const [done, setDone] = useState(false);
  const [form, setForm] = useState(initialForm as FormState);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [createModalStatus, setCreateModalStatus] = useState<"progress" | "success" | "error">("progress");
  const [createModalStep, setCreateModalStep] = useState(1);
  const [createModalError, setCreateModalError] = useState<string | null>(null);
  const [createdMintAddress, setCreatedMintAddress] = useState<string | null>(null);
  const [createdTxSignature, setCreatedTxSignature] = useState<string | null>(null);

  const up = useCallback((k: keyof FormState, v: FormState[keyof FormState]) => {
    setForm((f) => ({ ...f, [k]: v }));
  }, []);

  const handleImg = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const fl = e.target.files?.[0];
      if (fl) {
        setImageFile(fl);
        const r = new FileReader();
        r.onload = (ev) => up("imagePreview", (ev.target?.result as string) ?? null);
        r.readAsDataURL(fl);
      }
    },
    [up]
  );

  const resetForm = useCallback(() => {
    setDone(false);
    setStep(1);
    setForm(initialForm);
    setCreatedMintAddress(null);
    setCreatedTxSignature(null);
    setImageFile(null);
  }, []);

  const handleCreateToken = useCallback(async () => {
    if (!isConnected || !address) {
      setCreateModalError("Connect your wallet to forge a token.");
      setCreateModalStatus("error");
      setShowCreateModal(true);
      return;
    }
    const name = form.name.trim();
    const symbol = form.symbol.trim();
    const supplyStr = form.supply.replace(/,/g, "");
    const supplyNum = parseFloat(supplyStr) || 0;
    const decimalsNum = parseInt(form.decimals, 10) || 9;
    if (!name || !symbol || !form.supply) {
      setCreateModalError("Fill in name, symbol, and supply.");
      setCreateModalStatus("error");
      setShowCreateModal(true);
      return;
    }
    if (name.length > 32) {
      setCreateModalError("Token name must be 32 characters or less.");
      setCreateModalStatus("error");
      setShowCreateModal(true);
      return;
    }
    if (symbol.length > 10) {
      setCreateModalError("Token symbol must be 10 characters or less.");
      setCreateModalStatus("error");
      setShowCreateModal(true);
      return;
    }
    if (decimalsNum < 0 || decimalsNum > 15) {
      setCreateModalError("Decimals must be between 0 and 15.");
      setCreateModalStatus("error");
      setShowCreateModal(true);
      return;
    }
    if (supplyNum <= 0) {
      setCreateModalError("Supply must be greater than 0.");
      setCreateModalStatus("error");
      setShowCreateModal(true);
      return;
    }

    setShowCreateModal(true);
    setCreateModalStatus("progress");
    setCreateModalError(null);
    setCreateModalStep(1);
    trackTokenCreationStart();

    try {
      const creator = new FullTokenCreator(connection);
      const payer = new PublicKey(address);

      const baseCost = creator.calculateCost({
        name,
        symbol,
        description: form.description || undefined,
        decimals: decimalsNum,
        totalSupply: supplyNum,
        revokeMintAuthority: form.revokeMint,
        revokeFreezeAuthority: form.revokeFreeze,
        revokeUpdateAuthority: form.revokeUpdate,
        creatorWebsite: form.website || undefined,
        creatorName: undefined,
        website: form.website || undefined,
        twitter: form.twitter || undefined,
        telegram: form.telegram || undefined,
      });
      const LAMPORTS_PER_SOL = 1e9;
      const requiredBalance = baseCost * LAMPORTS_PER_SOL;
      const estimatedTxFee = 0.01 * LAMPORTS_PER_SOL;
      const totalRequired = requiredBalance + estimatedTxFee + 0.001 * LAMPORTS_PER_SOL;
      const balance = await connection.getBalance(payer);
      if (balance < totalRequired) {
        const requiredSol = (totalRequired / LAMPORTS_PER_SOL).toFixed(3);
        const currentSol = (balance / LAMPORTS_PER_SOL).toFixed(3);
        throw new Error(
          `Insufficient balance. Required: ${requiredSol} SOL (base + fees), Current: ${currentSol} SOL`
        );
      }

      setCreateModalStep(2);
      let imageUri = "";
      if (imageFile) {
        const uploadedUri = await creator.uploadImage(imageFile);
        imageUri = uploadedUri || "";
        if (!imageUri) throw new Error("Failed to upload image");
      }

      setCreateModalStep(3);
      const metadataUri = await creator.uploadMetadata(
        {
          name,
          symbol,
          description: form.description || undefined,
          decimals: decimalsNum,
          totalSupply: supplyNum,
          revokeMintAuthority: form.revokeMint,
          revokeFreezeAuthority: form.revokeFreeze,
          revokeUpdateAuthority: form.revokeUpdate,
          website: form.website || undefined,
          twitter: form.twitter || undefined,
          telegram: form.telegram || undefined,
          imageUri: imageUri || undefined,
        },
        imageUri || undefined
      );
      if (!metadataUri) throw new Error("Failed to upload metadata");

      setCreateModalStep(4);
      const result = await creator.createTokenWithMetadata(
        {
          name,
          symbol,
          description: form.description || undefined,
          decimals: decimalsNum,
          totalSupply: supplyNum,
          revokeMintAuthority: form.revokeMint,
          revokeFreezeAuthority: form.revokeFreeze,
          revokeUpdateAuthority: form.revokeUpdate,
          creatorWebsite: form.website || undefined,
          creatorName: undefined,
          website: form.website || undefined,
          twitter: form.twitter || undefined,
          telegram: form.telegram || undefined,
          imageUri: imageUri || undefined,
        },
        payer,
        metadataUri
      );
      if (!result) throw new Error("Failed to build token instructions");

      if (!signAndSendTransaction) throw new Error("Wallet not connected");

      setCreateModalStep(5);
      const feeTransaction = await createBatchedTransaction(
        connection,
        [result.feeInstruction],
        payer,
        undefined,
        network
      );
      const feeSignature = await signAndSendTransaction(feeTransaction);
      if (!feeSignature) throw new Error("Fee transaction signature not received");
      const feeConfirmation = await confirmTransactionWithTimeout(connection, feeSignature, network);
      if (feeConfirmation.value.err) {
        throw new Error(`Fee transaction failed: ${JSON.stringify(feeConfirmation.value.err)}`);
      }

      setCreateModalStep(6);
      const tokenTransaction = await createBatchedTransaction(
        connection,
        result.instructions,
        payer,
        undefined,
        network
      );
      tokenTransaction.sign([result.mintKeypair]);
      setCreateModalStep(7);
      const tokenSignature = await signAndSendTransaction(tokenTransaction);
      if (!tokenSignature) throw new Error("Token creation signature not received");

      const mintAddress = result.mintKeypair.publicKey.toBase58();
      saveTokenData({
        mintAddress,
        image: imageUri || form.imagePreview || undefined,
        name,
        symbol,
        description: form.description || undefined,
        createdAt: Date.now(),
      });
      setCreatedMintAddress(mintAddress);
      setCreatedTxSignature(tokenSignature);
      trackTokenCreationComplete();

      setCreateModalStep(8);
      const tokenConfirmation = await confirmTransactionWithTimeout(connection, tokenSignature, network);
      if (tokenConfirmation.value.err) {
        throw new Error(`Token creation failed: ${JSON.stringify(tokenConfirmation.value.err)}`);
      }

      setShowCreateModal(false);
      burst();
      setDone(true);
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      trackTokenCreationError(message);
      setCreateModalError(message);
      setCreateModalStatus("error");
      setShowCreateModal(true);
    }
  }, [
    form,
    imageFile,
    connection,
    address,
    isConnected,
    signAndSendTransaction,
    network,
  ]);

  const canGoBack = step > 1;
  const isNotLastStep = step < 3;

  const explorerUrl = createdMintAddress
    ? network === "devnet"
      ? `https://solscan.io/token/${createdMintAddress}?cluster=devnet`
      : `https://solscan.io/token/${createdMintAddress}`
    : null;
  const solscanTxUrl = createdTxSignature
    ? network === "devnet"
      ? `https://solscan.io/tx/${createdTxSignature}?cluster=devnet`
      : `https://solscan.io/tx/${createdTxSignature}`
    : null;

  if (done) {
    return (
      <DoneScreen
        form={form}
        mintAddress={createdMintAddress}
        explorerUrl={explorerUrl}
        solscanTxUrl={solscanTxUrl}
        onReset={resetForm}
      />
    );
  }

  return <CreatePageLayout>
        {/* Form column */}
        <div key={step} style={{ flex: 1, minWidth: 0, animation: "fadeIn 0.3s ease" }}>
        {step === 1 && (
          <div className="card" style={{ padding: "30px 28px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
              <span style={{ fontSize: 26 }}>🧬</span>
              <h3 className="exo" style={{ fontSize: 22, fontWeight: 900, color: "#eef2ff" }}>
                Token DNA
              </h3>
            </div>
            <p style={{ color: "#5a6a7a", fontSize: 13, marginBottom: 26, fontWeight: 500 }}>
              The core genetics of your token. Make it unforgettable. 💪
            </p>
            <div style={{ display: "grid", gap: 15 }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 13 }} className="g1sm">
                <F
                  label="🏷️ Token Name"
                  placeholder="e.g. Forge Pepe"
                  value={form.name}
                  set={(v) => up("name", v)}
                  hint="Max 32 chars — make it stick"
                />
                <F
                  label="⚡ Symbol"
                  placeholder="e.g. FRGE"
                  value={form.symbol}
                  set={(v) => up("symbol", v.toUpperCase().slice(0, 10))}
                  hint="3–6 chars works best"
                />
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 13 }} className="g1sm">
                <div>
                  <label
                    style={{
                      display: "block",
                      fontSize: 11.5,
                      fontWeight: 700,
                      color: "#5a6a7a",
                      marginBottom: 7,
                      textTransform: "uppercase",
                      letterSpacing: 0.6,
                    }}
                  >
                    🔢 Decimals
                  </label>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <input
                      type="number"
                      min={0}
                      max={15}
                      value={form.decimals}
                      onChange={(e) => up("decimals", e.target.value)}
                      className="inp"
                      style={{ flex: 1 }}
                    />
                    <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                      <button
                        type="button"
                        onClick={() => {
                          const n = Math.min(15, parseInt(form.decimals, 10) + 1);
                          up("decimals", String(n));
                        }}
                        style={{
                          width: 32,
                          height: 28,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          background: "rgba(255,100,32,0.12)",
                          border: "1px solid rgba(255,100,32,0.25)",
                          borderRadius: 8,
                          color: "#FF8C42",
                          cursor: "pointer",
                          fontSize: 14,
                        }}
                        title="Increase decimals"
                      >
                        ▲
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const n = Math.max(0, parseInt(form.decimals, 10) - 1);
                          up("decimals", String(n));
                        }}
                        style={{
                          width: 32,
                          height: 28,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          background: "rgba(255,100,32,0.12)",
                          border: "1px solid rgba(255,100,32,0.25)",
                          borderRadius: 8,
                          color: "#FF8C42",
                          cursor: "pointer",
                          fontSize: 14,
                        }}
                        title="Decrease decimals"
                      >
                        ▼
                      </button>
                    </div>
                  </div>
                  <div style={{ fontSize: 10, color: "#2a3a4a", marginTop: 4, fontWeight: 600 }}>
                    9 = standard (like SOL)
                  </div>
                </div>
                <div>
                  <label
                    style={{
                      display: "block",
                      fontSize: 11.5,
                      fontWeight: 700,
                      color: "#5a6a7a",
                      marginBottom: 7,
                      textTransform: "uppercase",
                      letterSpacing: 0.6,
                    }}
                  >
                    💰 Total Supply
                  </label>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={form.supply}
                      onChange={(e) => up("supply", formatSupply(e.target.value))}
                      className="inp"
                      placeholder="1,000,000,000"
                      style={{ flex: 1 }}
                    />
                    <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                      <button
                        type="button"
                        onClick={() => {
                          const num = parseSupplyFormatted(form.supply) || DEFAULT_SUPPLY_NUM;
                          up("supply", formatSupply(String(num * 10)));
                        }}
                        style={{
                          width: 32,
                          height: 28,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          background: "rgba(255,100,32,0.12)",
                          border: "1px solid rgba(255,100,32,0.25)",
                          borderRadius: 8,
                          color: "#FF8C42",
                          cursor: "pointer",
                          fontSize: 14,
                        }}
                        title="Multiply by 10 (e.g. 1B → 10B)"
                      >
                        ▲
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const num = parseSupplyFormatted(form.supply) || DEFAULT_SUPPLY_NUM;
                          const next = Math.max(SUPPLY_MIN, Math.floor(num / 10));
                          up("supply", formatSupply(String(next)));
                        }}
                        style={{
                          width: 32,
                          height: 28,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          background: "rgba(255,100,32,0.12)",
                          border: "1px solid rgba(255,100,32,0.25)",
                          borderRadius: 8,
                          color: "#FF8C42",
                          cursor: "pointer",
                          fontSize: 14,
                        }}
                        title="Divide by 10 (e.g. 1B → 100M)"
                      >
                        ▼
                      </button>
                    </div>
                  </div>
                  <div style={{ fontSize: 10, color: "#2a3a4a", marginTop: 4, fontWeight: 600 }}>
                    1B default · up/down = 10× / ÷10
                  </div>
                </div>
              </div>
              <div
                style={{
                  background: "rgba(0,217,255,0.05)",
                  border: "1px solid rgba(0,217,255,0.12)",
                  borderRadius: 13,
                  padding: "13px 17px",
                }}
              >
                <div
                  style={{
                    fontSize: 11,
                    fontWeight: 800,
                    color: "#007a99",
                    marginBottom: 9,
                    textTransform: "uppercase",
                    letterSpacing: 1,
                  }}
                >
                  💸 Estimated Cost
                </div>
                <div style={{ display: "flex", gap: 18, flexWrap: "wrap" }}>
                  {(() => {
                    const platform =
                      PLATFORM_FEES_DISPLAY.TOKEN_CREATION_BASE +
                      (form.revokeMint ? PLATFORM_FEES_DISPLAY.REVOKE_MINT_AUTHORITY : 0) +
                      (form.revokeFreeze ? PLATFORM_FEES_DISPLAY.REVOKE_FREEZE_AUTHORITY : 0) +
                      (form.revokeUpdate ? PLATFORM_FEES_DISPLAY.REVOKE_UPDATE_AUTHORITY : 0) +
                      (form.website?.trim() ? PLATFORM_FEES_DISPLAY.ADVANCED_FEATURES : 0);
                    const total = 0.002 + 0.01 + platform;
                    const rows: [string, string][] = [
                      ["Mint Rent", "~0.002 SOL"],
                      ["Metadata", "~0.010 SOL"],
                      ["Platform", `${platform.toFixed(2)} SOL`],
                      ["Total", `~${total.toFixed(2)} SOL`],
                    ];
                    return rows.map(([k, v]) => (
                    <div key={k}>
                      <div style={{ fontSize: 10, color: "#2a3a4a", fontWeight: 700 }}>{k}</div>
                      <div
                        className="exo"
                        style={{
                          fontSize: 13,
                          fontWeight: 800,
                          color: k === "Total" ? "#FF6420" : "#eef2ff",
                        }}
                      >
                        {v}
                      </div>
                    </div>
                    ));
                  })()}
                </div>
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="card" style={{ padding: "30px 28px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
              <span style={{ fontSize: 26 }}>🎨</span>
              <h3 className="exo" style={{ fontSize: 22, fontWeight: 900, color: "#eef2ff" }}>
                Brand Forge
              </h3>
            </div>
            <p style={{ color: "#5a6a7a", fontSize: 13, marginBottom: 24, fontWeight: 500 }}>
              Your brand = your community&apos;s first impression. Make it legendary 🔥
            </p>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "auto 1fr",
                gap: 20,
                marginBottom: 20,
                alignItems: "start",
              }}
            >
              <div>
                <div
                  style={{
                    fontSize: 11,
                    fontWeight: 700,
                    color: "#5a6a7a",
                    marginBottom: 8,
                    textTransform: "uppercase",
                    letterSpacing: 0.5,
                  }}
                >
                  🖼️ Logo
                </div>
                <label
                  style={{
                    width: 108,
                    height: 108,
                    borderRadius: 18,
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    cursor: "pointer",
                    overflow: "hidden",
                    border: "2px dashed rgba(255,100,32,0.28)",
                    background: "rgba(255,100,32,0.04)",
                    transition: "all 0.22s",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = "rgba(255,100,32,0.6)";
                    e.currentTarget.style.background = "rgba(255,100,32,0.08)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = "rgba(255,100,32,0.28)";
                    e.currentTarget.style.background = "rgba(255,100,32,0.04)";
                  }}
                >
                  {form.imagePreview ? (
                    <img
                      src={form.imagePreview}
                      alt="Preview"
                      style={{ width: "100%", height: "100%", objectFit: "cover" }}
                    />
                  ) : (
                    <>
                      <span style={{ fontSize: 24, marginBottom: 4 }}>📸</span>
                      <span
                        style={{
                          fontSize: 9.5,
                          color: "#3a4a5a",
                          fontWeight: 700,
                          textAlign: "center",
                          lineHeight: 1.5,
                        }}
                      >
                        Upload PNG/JPG
                        <br />
                        200×200 min
                      </span>
                    </>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImg}
                    style={{ display: "none" }}
                  />
                </label>
              </div>
              <div>
                <div
                  style={{
                    fontSize: 11,
                    fontWeight: 700,
                    color: "#5a6a7a",
                    marginBottom: 8,
                    textTransform: "uppercase",
                    letterSpacing: 0.5,
                  }}
                >
                  📝 Description
                </div>
                <textarea
                  className="inp-area"
                  value={form.description}
                  onChange={(e) => up("description", e.target.value)}
                  placeholder="What makes your token special? Describe your vision, utility, and community vibe. This goes on-chain! 🌍"
                  rows={5}
                />
                <div style={{ fontSize: 10, color: "#2a3a4a", marginTop: 4, fontWeight: 600 }}>
                  {form.description.length}/500 characters
                </div>
              </div>
            </div>
            <div className="hr" />
            <div
              style={{
                fontSize: 11,
                fontWeight: 700,
                color: "#5a6a7a",
                marginBottom: 13,
                textTransform: "uppercase",
                letterSpacing: 0.5,
              }}
            >
              🔗 Social Links{" "}
              <span style={{ color: "#2a3a4a", textTransform: "none" }}>
                (optional but builds serious trust)
              </span>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }} className="g1sm">
              <F
                label="🌐 Website"
                placeholder="https://ammforge.com"
                value={form.website}
                set={(v) => up("website", v)}
              />
              <F
                label="🐦 Twitter / X"
                placeholder="https://x.com/ammforge"
                value={form.twitter}
                set={(v) => up("twitter", v)}
              />
              <F
                label="✈️ Telegram"
                placeholder="https://t.me/ammforge"
                value={form.telegram}
                set={(v) => up("telegram", v)}
              />
              <F
                label="💬 Discord"
                placeholder="https://discord.gg/ammforge"
                value={form.discord}
                set={(v) => up("discord", v)}
              />
            </div>
            <div
              style={{
                marginTop: 15,
                background: "rgba(255,100,32,0.05)",
                border: "1px solid rgba(255,100,32,0.12)",
                borderRadius: 11,
                padding: "11px 15px",
                fontSize: 12,
                fontWeight: 600,
                color: "#7a5040",
              }}
            >
              ⚡ Images stored on IPFS · Socials embedded in Metaplex on-chain metadata
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="card" style={{ padding: "30px 28px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
              <span style={{ fontSize: 26 }}>⚒️</span>
              <h3 className="exo" style={{ fontSize: 22, fontWeight: 900, color: "#eef2ff" }}>
                Launch Forge
              </h3>
            </div>
            <p style={{ color: "#5a6a7a", fontSize: 13, marginBottom: 22, fontWeight: 500 }}>
              Revoking authorities = on-chain trust. These actions are permanent — choose
              deliberately. 🧠
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: 11, marginBottom: 22 }}>
              {AUTHORITIES.map((a) => (
                <div
                  key={a.k}
                  onClick={() => up(a.k, !form[a.k])}
                  style={{
                    background: form[a.k] ? `${a.c}0c` : "rgba(255,255,255,0.02)",
                    border: `1.5px solid ${form[a.k] ? `${a.c}35` : "rgba(255,100,32,0.09)"}`,
                    borderRadius: 16,
                    padding: "17px 19px",
                    cursor: "pointer",
                    transition: "all 0.25s",
                    display: "flex",
                    alignItems: "flex-start",
                    gap: 13,
                  }}
                >
                  <div
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: 11,
                      background: form[a.k] ? `${a.c}18` : "rgba(255,255,255,0.04)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 19,
                      flexShrink: 0,
                      transition: "all 0.25s",
                    }}
                  >
                    {a.e}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 8,
                        marginBottom: 4,
                        flexWrap: "wrap",
                      }}
                    >
                      <span
                        className="exo"
                        style={{ fontWeight: 800, fontSize: 13.5, color: "#eef2ff" }}
                      >
                        {a.t}
                      </span>
                      <span
                        style={{
                          fontSize: 9.5,
                          background: `${a.c}18`,
                          color: a.c,
                          padding: "2px 8px",
                          borderRadius: 999,
                          fontWeight: 800,
                          textTransform: "uppercase",
                          letterSpacing: 0.5,
                        }}
                      >
                        {a.r}
                      </span>
                    </div>
                    <div
                      style={{
                        fontSize: 12,
                        color: "#7a8a9a",
                        lineHeight: 1.75,
                        fontWeight: 500,
                      }}
                    >
                      {a.d}
                    </div>
                  </div>
                  <div
                    style={{
                      width: 22,
                      height: 22,
                      borderRadius: 7,
                      flexShrink: 0,
                      background: form[a.k] ? a.c : "rgba(255,255,255,0.05)",
                      border: `2px solid ${form[a.k] ? a.c : "rgba(255,100,32,0.1)"}`,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      transition: "all 0.25s",
                    }}
                  >
                    {form[a.k] && (
                      <span style={{ color: "#060810", fontSize: 12, fontWeight: 900 }}>✓</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
            <div
              style={{
                background: "rgba(255,255,255,0.02)",
                border: "1px solid rgba(255,100,32,0.1)",
                borderRadius: 15,
                padding: "17px 19px",
              }}
            >
              <div
                className="exo"
                style={{
                  fontWeight: 800,
                  fontSize: 12,
                  color: "#FF8C42",
                  marginBottom: 11,
                  textTransform: "uppercase",
                  letterSpacing: 1,
                }}
              >
                📋 Launch Summary
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 7 }}>
                {[
                  ["Token", form.name || "—"],
                  ["Symbol", "$" + (form.symbol || "—")],
                  ["Supply", form.supply ? Number(form.supply).toLocaleString() : "—"],
                  ["Decimals", form.decimals],
                  ["Logo", form.imagePreview ? "Uploaded ✅" : "Missing ⚠️"],
                  ["Socials", form.twitter || form.website ? "Added ✅" : "None set"],
                ].map(([k, v]) => (
                  <div
                    key={k}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      padding: "5px 0",
                      borderBottom: "1px solid rgba(255,100,32,0.06)",
                    }}
                  >
                    <span style={{ fontSize: 11.5, color: "#5a6a7a", fontWeight: 700 }}>{k}</span>
                    <span style={{ fontSize: 11.5, color: "#eef2ff", fontWeight: 800 }}>
                      {String(v)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

      <div style={{ display: "flex", gap: 11, marginTop: 18 }}>
        {canGoBack && (
          <button
            className="btn-ghost"
            style={{ flex: 1, padding: "13px" }}
            onClick={() => setStep((s) => s - 1)}
          >
            ← Back
          </button>
        )}
        {isNotLastStep ? (
          <button
            className="btn-forge"
            style={{ flex: 3, padding: "14px", borderRadius: 14 }}
            onClick={() => setStep((s) => s + 1)}
          >
            <span>Continue → (Step {step + 1}/3)</span>
          </button>
        ) : (
          <>
            <CreateProgressModal
              open={showCreateModal}
              status={createModalStatus}
              step={createModalStep}
              error={createModalError}
              onClose={() => setShowCreateModal(false)}
            />
            <button
              className="btn-forge"
              style={{ flex: 3, padding: "14px", borderRadius: 14, fontSize: 15 }}
              onClick={handleCreateToken}
              disabled={!isConnected || (showCreateModal && createModalStatus === "progress")}
            >
              <span>⚒️ Forge Token!</span>
            </button>
          </>
        )}
      </div>
        </div>

        {/* Live preview — right side, sticky */}
        {(form.name || form.symbol) && (
          <div
            className="create-preview-panel"
            style={{
              width: 280,
              flexShrink: 0,
              position: "sticky",
              top: 88,
            }}
          >
            <div
              style={{
                background: "linear-gradient(180deg, rgba(12,17,33,0.98) 0%, rgba(8,13,28,0.98) 100%)",
                border: "1px solid rgba(255,100,32,0.12)",
                borderRadius: 20,
                padding: "24px 20px",
                boxShadow: "0 8px 32px rgba(0,0,0,0.4), 0 0 0 1px rgba(255,100,32,0.06)",
                backdropFilter: "blur(12px)",
              }}
            >
              <div style={{ fontSize: 10, fontWeight: 800, color: "#FF8C42", letterSpacing: 1.2, marginBottom: 16, textTransform: "uppercase" }}>
                Live preview
              </div>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
                <div
                  style={{
                    width: 80,
                    height: 80,
                    borderRadius: 20,
                    background: form.imagePreview
                      ? "transparent"
                      : "linear-gradient(135deg, #FF8C42 0%, #FF2D55 100%)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontWeight: 900,
                    fontSize: 28,
                    color: "#fff",
                    overflow: "hidden",
                    boxShadow: form.imagePreview ? "none" : "0 8px 24px rgba(255,100,32,0.35)",
                  }}
                >
                  {form.imagePreview ? (
                    <img src={form.imagePreview} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                  ) : (
                    (form.symbol ? form.symbol[0] : "?")
                  )}
                </div>
                <div style={{ textAlign: "center", width: "100%" }}>
                  <div className="exo" style={{ fontWeight: 800, fontSize: 18, color: "#eef2ff", marginBottom: 4 }}>
                    {form.name || "Token Name"}
                  </div>
                  <div style={{ fontSize: 13, color: "#FF8C42", fontWeight: 700, marginBottom: 8 }}>
                    ${form.symbol || "SYM"}
                  </div>
                  <div style={{ fontSize: 11, color: "#5a6a7a", fontWeight: 600 }}>
                    Supply: {form.supply ? Number(form.supply).toLocaleString() : "—"}
                  </div>
                  {form.decimals && (
                    <div style={{ fontSize: 10, color: "#3a4a5a", marginTop: 4 }}>Decimals: {form.decimals}</div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
  </CreatePageLayout>;
}
