"use client";

import { useState, useCallback, useMemo } from "react";
import { PublicKey } from "@solana/web3.js";
import type { PageId } from "@/lib/pages";
import { useWallet } from "@/contexts/WalletContext";
import { useNetwork } from "@/contexts/NetworkContext";
import { FullTokenCreator } from "@/lib/token-creation-full";
import { createBatchedTransaction, confirmTransactionWithTimeout } from "@/lib/transactions";
import { saveTokenData } from "@/lib/token-memory";
import { PLATFORM_FEES_DISPLAY } from "@/lib/config";
import {
  trackTokenCreationStart,
  trackTokenCreationComplete,
  trackTokenCreationError,
} from "@/lib/analytics";

function getSolscanTokenUrl(address: string, network: string): string {
  const base = `https://solscan.io/token/${address}`;
  return network === "devnet" ? `${base}?cluster=devnet` : base;
}

function getSolscanTxUrl(signature: string, network: string): string {
  const base = `https://solscan.io/tx/${signature}`;
  return network === "devnet" ? `${base}?cluster=devnet` : base;
}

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

interface ForgePageProps {
  onNavigate: (id: PageId) => void;
  onInitializeLiquidity?: (mintAddress: string) => void;
}

export default function ForgePage({ onNavigate, onInitializeLiquidity }: ForgePageProps) {
  const { connection, address, isConnected, signAndSendTransaction } = useWallet();
  const { network } = useNetwork();

  const [name, setName] = useState("");
  const [symbol, setSymbol] = useState("");
  const [description, setDescription] = useState("");
  const [website, setWebsite] = useState("");
  const [twitter, setTwitter] = useState("");
  const [telegram, setTelegram] = useState("");
  const [discord, setDiscord] = useState("");
  const [supply, setSupply] = useState("1000000000");
  const [decimals, setDecimals] = useState("6");
  const [revokeFreeze, setRevokeFreeze] = useState(false);
  const [revokeMint, setRevokeMint] = useState(false);
  const [revokeUpdate, setRevokeUpdate] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [dropLabel, setDropLabel] = useState("Drag & drop or click to upload");
  const [hasFile, setHasFile] = useState(false);
  const [deploying, setDeploying] = useState(false);
  const [deployLabel, setDeployLabel] = useState("⚡ DEPLOY TOKEN TO SOLANA");
  const [showModal, setShowModal] = useState(false);
  const [modalStep, setModalStep] = useState(0);
  const [modalError, setModalError] = useState<string | null>(null);
  const [modalSuccess, setModalSuccess] = useState(false);
  const [createdMintAddress, setCreatedMintAddress] = useState<string | null>(null);
  const [createdTxSignature, setCreatedTxSignature] = useState<string | null>(null);

  const revCount = [revokeFreeze, revokeMint, revokeUpdate].filter(Boolean).length;
  const trustPct = Math.round((revCount / 3) * 100);
  const trustMsgs = [
    "Toggle authorities above to increase trust score",
    "Low trust — enable more revocations",
    "Good — buyers will notice",
    "🛡️ Max trust — fully rug-proof token",
  ];
  const securityMsgs = [
    "Your token will be deployed with default authority settings. Enable all three revocations for maximum buyer trust.",
    "Freeze authority revoked. Enable mint + update for a fully safe token.",
    "Two authorities revoked. Enable the last one for full trust.",
    "✅ All three authorities revoked — buyers will see this as a safe, non-ruggable token.",
  ];

  const supplyNum = parseFloat(supply) || 1e9;
  const decNum = parseInt(decimals, 10) || 6;

  const platformFees = useMemo(() => {
    let total = PLATFORM_FEES_DISPLAY.TOKEN_CREATION_BASE;
    if (revokeMint) total += PLATFORM_FEES_DISPLAY.REVOKE_MINT_AUTHORITY;
    if (revokeFreeze) total += PLATFORM_FEES_DISPLAY.REVOKE_FREEZE_AUTHORITY;
    if (revokeUpdate) total += PLATFORM_FEES_DISPLAY.REVOKE_UPDATE_AUTHORITY;
    return total;
  }, [revokeMint, revokeFreeze, revokeUpdate]);

  const handleFile = (file: File | null) => {
    if (!file) return;
    setImageFile(file);
    setHasFile(true);
    setDropLabel(`✅ ${file.name}`);
  };

  const handleDeploy = useCallback(async () => {
    if (!isConnected || !address) {
      setModalError("Connect your wallet first.");
      setShowModal(true);
      return;
    }
    const tokenName = name.trim();
    const tokenSymbol = symbol.trim().toUpperCase();
    if (!tokenName || !tokenSymbol) {
      setModalError("Enter token name and symbol.");
      setShowModal(true);
      return;
    }
    if (supplyNum <= 0) {
      setModalError("Supply must be greater than 0.");
      setShowModal(true);
      return;
    }
    if (!signAndSendTransaction) {
      setModalError("Wallet signing unavailable.");
      setShowModal(true);
      return;
    }

    setDeploying(true);
    setDeployLabel("⏳ DEPLOYING TO SOLANA...");
    setShowModal(true);
    setModalError(null);
    setModalSuccess(false);
    setCreatedMintAddress(null);
    setCreatedTxSignature(null);
    setModalStep(1);
    trackTokenCreationStart();

    try {
      const creator = new FullTokenCreator(connection);
      const payer = new PublicKey(address);
      const params = {
        name: tokenName,
        symbol: tokenSymbol,
        description: description || undefined,
        decimals: decNum,
        totalSupply: supplyNum,
        revokeMintAuthority: revokeMint,
        revokeFreezeAuthority: revokeFreeze,
        revokeUpdateAuthority: revokeUpdate,
        creatorWebsite: website || undefined,
        website: website || undefined,
        twitter: twitter || undefined,
        telegram: telegram || undefined,
        discord: discord || undefined,
      };

      const baseCost = creator.calculateCost(params);
      const totalRequired = baseCost * 1e9 + 0.011 * 1e9;
      const balance = await connection.getBalance(payer);
      if (balance < totalRequired) {
        throw new Error(
          `Insufficient balance. Required: ~${(totalRequired / 1e9).toFixed(3)} SOL, Current: ${(balance / 1e9).toFixed(3)} SOL`
        );
      }

      setModalStep(2);
      let imageUri = "";
      if (imageFile) {
        imageUri = (await creator.uploadImage(imageFile)) || "";
        if (!imageUri) throw new Error("Failed to upload image");
      }

      setModalStep(3);
      const metadataUri = await creator.uploadMetadata({ ...params, imageUri: imageUri || undefined }, imageUri || undefined);
      if (!metadataUri) throw new Error("Failed to upload metadata");

      setModalStep(4);
      const result = await creator.createTokenWithMetadata({ ...params, imageUri: imageUri || undefined }, payer, metadataUri);
      if (!result) throw new Error("Failed to build token instructions");

      setModalStep(5);
      const feeTx = await createBatchedTransaction(connection, [result.feeInstruction], payer, undefined, network);
      const feeSig = await signAndSendTransaction(feeTx);
      if (!feeSig) throw new Error("Fee transaction failed");
      const feeConf = await confirmTransactionWithTimeout(connection, feeSig, network);
      if (feeConf.value.err) throw new Error("Fee transaction rejected on-chain");

      setModalStep(6);
      const tokenTx = await createBatchedTransaction(connection, result.instructions, payer, undefined, network);
      tokenTx.sign([result.mintKeypair]);
      setModalStep(7);
      const tokenSig = await signAndSendTransaction(tokenTx);
      if (!tokenSig) throw new Error("Token creation failed");

      const mintAddress = result.mintKeypair.publicKey.toBase58();
      saveTokenData({
        mintAddress,
        name: tokenName,
        symbol: tokenSymbol,
        description: description || undefined,
        image: imageUri || undefined,
        createdAt: Date.now(),
      });

      setCreatedMintAddress(mintAddress);
      setCreatedTxSignature(tokenSig);
      trackTokenCreationComplete();

      setModalStep(8);
      const tokenConf = await confirmTransactionWithTimeout(connection, tokenSig, network);
      if (tokenConf.value.err) throw new Error("Token creation rejected on-chain");

      setModalSuccess(true);
      setDeployLabel(`✅ DEPLOYED! $${tokenSymbol} IS LIVE`);
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Deployment failed";
      trackTokenCreationError(msg);
      setModalError(msg);
      setDeployLabel("⚡ DEPLOY TOKEN TO SOLANA");
    } finally {
      setDeploying(false);
    }
  }, [
    isConnected,
    address,
    name,
    symbol,
    description,
    website,
    twitter,
    telegram,
    discord,
    supplyNum,
    decNum,
    imageFile,
    revokeMint,
    revokeFreeze,
    revokeUpdate,
    connection,
    network,
    signAndSendTransaction,
  ]);

  return (
    <div className="page-wrap">
      <div className="page-header">
        <h2 className="page-title">
          Token <span>Forge</span>
        </h2>
        <p className="page-sub">Deploy your Solana token with one smooth flow. No wizard. No wait.</p>
      </div>

      <div className="step-block">
        <div className="step-header">
          <span className="step-num">01</span>
          <span className="step-title">Token Metadata</span>
        </div>
        <div className="step-body">
          <div className="form-grid">
            <div className="form-row">
              <label className="form-label">TOKEN NAME</label>
              <input className="form-input" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Solana Degen" />
            </div>
            <div className="form-row">
              <label className="form-label">TICKER SYMBOL</label>
              <input
                className="form-input"
                value={symbol}
                onChange={(e) => setSymbol(e.target.value.toUpperCase())}
                placeholder="$TICKER"
              />
            </div>
          </div>
          <div className="form-row">
            <label className="form-label">DESCRIPTION</label>
            <textarea className="form-input" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Tell degens what this token is about..." />
          </div>
          <div className="form-grid">
            <div className="form-row">
              <label className="form-label">WEBSITE</label>
              <input className="form-input" value={website} onChange={(e) => setWebsite(e.target.value)} placeholder="https://" />
            </div>
            <div className="form-row">
              <label className="form-label">TWITTER</label>
              <input className="form-input" value={twitter} onChange={(e) => setTwitter(e.target.value)} placeholder="@handle" />
            </div>
            <div className="form-row">
              <label className="form-label">TELEGRAM</label>
              <input className="form-input" value={telegram} onChange={(e) => setTelegram(e.target.value)} placeholder="t.me/..." />
            </div>
            <div className="form-row">
              <label className="form-label">DISCORD</label>
              <input className="form-input" value={discord} onChange={(e) => setDiscord(e.target.value)} placeholder="discord.gg/..." />
            </div>
          </div>
          <div className="form-row">
            <label className="form-label">TOKEN IMAGE</label>
            <div
              className={`drop-zone${hasFile ? " has-file" : ""}`}
              onClick={() => document.getElementById("forge-file")?.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                handleFile(e.dataTransfer.files[0] ?? null);
              }}
            >
              <div className="drop-icon">🖼️</div>
              <div className="drop-text">{dropLabel}</div>
              <div className="drop-hint">PNG, GIF, WEBP · Max 5MB</div>
            </div>
            <input
              id="forge-file"
              type="file"
              accept="image/*"
              style={{ display: "none" }}
              onChange={(e) => handleFile(e.target.files?.[0] ?? null)}
            />
          </div>
        </div>
      </div>

      <div className="step-block">
        <div className="step-header">
          <span className="step-num">02</span>
          <span className="step-title">Tokenomics</span>
        </div>
        <div className="step-body">
          <div className="form-grid">
            <div className="form-row">
              <label className="form-label">TOTAL SUPPLY</label>
              <input className="form-input" type="number" value={supply} onChange={(e) => setSupply(e.target.value)} />
            </div>
            <div className="form-row">
              <label className="form-label">DECIMALS</label>
              <select className="form-input" value={decimals} onChange={(e) => setDecimals(e.target.value)}>
                <option value="6">6 (Solana Standard)</option>
                <option value="9">9 (High Precision)</option>
                <option value="0">0 (Whole Tokens)</option>
              </select>
            </div>
          </div>
          <div className="supply-preview">
            <div>
              <div className="supply-stat-label">CIRCULATING</div>
              <div className="supply-stat-val">{supplyNum.toLocaleString()}</div>
            </div>
            <div>
              <div className="supply-stat-label">SMALLEST UNIT</div>
              <div className="supply-stat-val">{(1 / Math.pow(10, decNum)).toFixed(decNum)}</div>
            </div>
            <div>
              <div className="supply-stat-label">DECIMALS</div>
              <div className="supply-stat-val">{decNum}</div>
            </div>
          </div>
        </div>
      </div>

      <div className="step-block">
        <div className="step-header">
          <span className="step-num">03</span>
          <span className="step-title">Authority Revocation Engine</span>
        </div>
        <div className="step-body">
          {[
            { id: "freeze", label: "Revoke Freeze Authority", desc: "Prevents your wallet from freezing holder accounts", val: revokeFreeze, set: setRevokeFreeze },
            { id: "mint", label: "Revoke Mint Authority", desc: "Locks total supply — no new tokens can ever be minted", val: revokeMint, set: setRevokeMint },
            { id: "update", label: "Revoke Update Authority", desc: "Freezes token metadata — name, symbol, image cannot change", val: revokeUpdate, set: setRevokeUpdate },
          ].map((t) => (
            <div className="toggle-row" key={t.id}>
              <div className="toggle-left">
                <div className="toggle-label"><span>🛡️</span> {t.label}</div>
                <div className="toggle-desc">{t.desc}</div>
              </div>
              <label className="toggle-switch">
                <input type="checkbox" checked={t.val} onChange={(e) => t.set(e.target.checked)} />
                <span className="toggle-slider" />
              </label>
            </div>
          ))}
          <div style={{ marginTop: 14, padding: "10px 12px", background: "var(--surface2)", borderRadius: 7, border: "1px solid var(--border)" }}>
            <div style={{ fontSize: 10, fontFamily: "var(--mono)", color: "var(--text3)", marginBottom: 5 }}>TRUST SCORE</div>
            <div style={{ height: 6, background: "var(--surface3)", borderRadius: 3, overflow: "hidden" }}>
              <div style={{ height: "100%", width: `${trustPct}%`, background: "var(--neon)", borderRadius: 3, transition: "width 0.4s ease" }} />
            </div>
            <div style={{ fontFamily: "var(--mono)", fontSize: 11, color: "var(--text2)", marginTop: 5 }}>{trustMsgs[revCount]}</div>
          </div>
        </div>
      </div>

      <div className="step-block">
        <div className="step-header">
          <span className="step-num">04</span>
          <span className="step-title">Deployment Cost</span>
        </div>
        <div className="step-body">
          <div className="cost-row"><span className="cost-name">Token Creation (platform)</span><span className="cost-val">{PLATFORM_FEES_DISPLAY.TOKEN_CREATION_BASE} SOL</span></div>
          {revokeMint && <div className="cost-row"><span className="cost-name">Revoke Mint</span><span className="cost-val">{PLATFORM_FEES_DISPLAY.REVOKE_MINT_AUTHORITY} SOL</span></div>}
          {revokeFreeze && <div className="cost-row"><span className="cost-name">Revoke Freeze</span><span className="cost-val">{PLATFORM_FEES_DISPLAY.REVOKE_FREEZE_AUTHORITY} SOL</span></div>}
          {revokeUpdate && <div className="cost-row"><span className="cost-name">Revoke Update</span><span className="cost-val">{PLATFORM_FEES_DISPLAY.REVOKE_UPDATE_AUTHORITY} SOL</span></div>}
          <div className="cost-row" style={{ borderTop: "1px solid var(--border2)", paddingTop: 12, marginTop: 4 }}>
            <span className="cost-name" style={{ color: "var(--text)", fontWeight: 600 }}>Total Platform Fee</span>
            <span className="cost-val neon">~{platformFees.toFixed(2)} SOL</span>
          </div>
        </div>
      </div>

      <div className="info-banner">
        <span style={{ fontSize: 16 }}>🔒</span>
        <div>
          <div style={{ fontFamily: "var(--mono)", fontSize: 11, color: "var(--neon)", fontWeight: 700, marginBottom: 3 }}>SECURITY REVIEW</div>
          <div style={{ fontSize: 12, color: "var(--text2)", lineHeight: 1.5 }}>{securityMsgs[revCount]}</div>
        </div>
      </div>

      <button type="button" className="launch-btn" onClick={handleDeploy} disabled={deploying}>
        {deployLabel}
      </button>

      {showModal && (
        <div className="modal-overlay" onClick={() => !deploying && setShowModal(false)}>
          <div
            className={`modal-box${modalSuccess ? " deploy-success" : ""}`}
            onClick={(e) => e.stopPropagation()}
          >
            {modalError ? (
              <>
                <h3 style={{ marginBottom: 12, color: "var(--red)" }}>Deployment Error</h3>
                <p style={{ fontSize: 13, color: "var(--text2)", marginBottom: 16 }}>{modalError}</p>
                <button type="button" className="launch-btn" style={{ marginTop: 0 }} onClick={() => setShowModal(false)}>Close</button>
              </>
            ) : modalSuccess ? (
              <div className="deploy-success">
                <div className="deploy-success-glow" />
                <div className="deploy-success-body">
                  <div className="deploy-success-icon">✅</div>
                  <h3 className="deploy-success-title">Token Deployed!</h3>
                  <p className="deploy-success-sub">
                    <strong>${symbol.trim().toUpperCase() || "TOKEN"}</strong> is live on Solana.
                    <br />
                    Add liquidity to start trading.
                  </p>
                  <div className="deploy-success-meta">
                    <div className="deploy-success-row">
                      <span>Name</span>
                      <span>{name.trim() || "—"}</span>
                    </div>
                    <div className="deploy-success-row">
                      <span>Supply</span>
                      <span>{supplyNum.toLocaleString()}</span>
                    </div>
                    {createdMintAddress && (
                      <div className="deploy-success-row">
                        <span>Mint</span>
                        <span>
                          {createdMintAddress.slice(0, 6)}…{createdMintAddress.slice(-6)}
                        </span>
                      </div>
                    )}
                  </div>
                  <div className="deploy-success-actions">
                    {createdMintAddress && (
                      <a
                        href={getSolscanTokenUrl(createdMintAddress, network)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="deploy-success-link solscan"
                      >
                        🔍 View Token on Solscan
                      </a>
                    )}
                    {createdTxSignature && (
                      <a
                        href={getSolscanTxUrl(createdTxSignature, network)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="deploy-success-link tx"
                      >
                        📜 View Transaction on Solscan
                      </a>
                    )}
                    <button
                      type="button"
                      className="launch-btn"
                      style={{ marginTop: 0 }}
                      onClick={() => {
                        if (createdMintAddress) {
                          localStorage.setItem("pumpfeed_manage_token", createdMintAddress);
                          onInitializeLiquidity?.(createdMintAddress);
                        }
                        setShowModal(false);
                        onNavigate("meteora");
                      }}
                    >
                      🏊 Initialize Liquidity
                    </button>
                    <button
                      type="button"
                      className="launch-btn secondary"
                      style={{ marginTop: 0 }}
                      onClick={() => setShowModal(false)}
                    >
                      Close
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <>
                <h3 style={{ marginBottom: 16 }}>Deploying…</h3>
                <p style={{ fontSize: 12, color: "var(--text2)", marginBottom: 12 }}>
                  Keep this window open{modalStep === 7 ? " — approve the token transaction in your wallet" : ""}.
                </p>
                {CREATE_STEPS.map((s, i) => (
                  <div
                    key={s}
                    className={`progress-step${modalStep > i + 1 ? " done" : ""}${modalStep === i + 1 ? " active" : ""}`}
                  >
                    {modalStep > i + 1 ? "✓" : modalStep === i + 1 ? "→" : "○"} {s}
                  </div>
                ))}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
