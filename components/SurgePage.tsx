"use client";

import { getBotUrl } from "@/lib/config";

const DEXES = [
  { name: "Jupiter", color: "#c7f284" },
  { name: "pump.fun", color: "#00ff88" },
  { name: "Raydium", color: "#00ff88" },
  { name: "Meteora", color: "#00d9ff" },
  { name: "Orca", color: "#00d9ff" },
  { name: "Whirlpool", color: "#a855f7" },
  { name: "OpenBook", color: "#a855f7" },
  { name: "Phoenix", color: "#f97316" },
  { name: "Lifinity", color: "#38bdf8" },
  { name: "Saber", color: "#f472b6" },
  { name: "Drift", color: "#818cf8" },
  { name: "DexScreener", color: "#00ff88" },
];

export default function SurgePage() {
  const botUrl = getBotUrl();

  const openBot = () => window.open(botUrl, "_blank", "noopener,noreferrer");

  return (
    <div className="page-wrap">
      <div className="page-header">
        <h2 className="page-title">
          Surge <span style={{ color: "var(--red)" }}>Engine</span>
        </h2>
        <p className="page-sub">Volume Bot · DexScreener Trending · Premium</p>
      </div>

      <div className="surge-hero">
        <div style={{ fontSize: 48, marginBottom: 12 }}>⚡</div>
        <h3 style={{ fontSize: 22, fontWeight: 700, marginBottom: 8 }}>Launch the Surge Bot</h3>
        <p style={{ fontSize: 13, color: "var(--text2)", maxWidth: 480, margin: "0 auto 20px", lineHeight: 1.6 }}>
          Pump volume, unique makers, and trending signals through our dedicated Surge Engine.
          Opens in a new tab — connect wallet on the bot app.
        </p>
        <button type="button" className="launch-btn" style={{ maxWidth: 320, margin: "0 auto" }} onClick={openBot}>
          ⚡ OPEN SURGE ENGINE
        </button>
        <p style={{ fontSize: 11, color: "var(--text3)", marginTop: 12, fontFamily: "var(--mono)" }}>
          {botUrl}
        </p>
      </div>

      <div className="feature-grid">
        <div className="feature-card">
          <div style={{ fontSize: 28 }}>🎯</div>
          <h3>Maker Spoofing</h3>
          <p>Unique wallet interactions to game DexScreener maker counts and trending algorithms.</p>
        </div>
        <div className="feature-card">
          <div style={{ fontSize: 28 }}>📈</div>
          <h3>Raw Volume</h3>
          <p>High-speed micro-buys and sells to inflate 24h volume stats rapidly.</p>
        </div>
        <div className="feature-card">
          <div style={{ fontSize: 28 }}>⚡</div>
          <h3>TPM Control</h3>
          <p>Dial transactions-per-minute from stealth mode to aggressive surge.</p>
        </div>
      </div>

      <div className="step-block">
        <div className="step-header">
          <span className="step-num">DEX</span>
          <span className="step-title">Supported Venues</span>
        </div>
        <div className="step-body">
          <div className="venue-chips">
            {DEXES.map((d) => (
              <span
                key={d.name}
                className="venue-chip"
                style={{
                  borderColor: `${d.color}55`,
                  color: d.color,
                  boxShadow: `0 0 12px ${d.color}22`,
                }}
              >
                {d.name}
              </span>
            ))}
          </div>
        </div>
      </div>

      <button type="button" className="launch-btn secondary" onClick={openBot}>
        Launch Surge Bot ↗
      </button>
    </div>
  );
}
