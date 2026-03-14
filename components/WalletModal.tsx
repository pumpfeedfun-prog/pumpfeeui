"use client";

import Logo from "./Logo";

const WALLETS = [
  { n: "Phantom", i: "👻", c: "#AB9FF2", d: "Most popular Solana wallet" },
  { n: "Solflare", i: "☀️", c: "#FC9D2E", d: "Built for power users" },
  { n: "Backpack", i: "🎒", c: "#E33E3F", d: "xNFT-enabled smart wallet" },
  { n: "Coinbase Wallet", i: "🔵", c: "#0052FF", d: "Easiest for Web2 natives" },
];

interface WalletModalProps {
  onConnect: (name: string) => void;
  onClose: () => void;
}

export default function WalletModal({ onConnect, onClose }: WalletModalProps) {
  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.88)",
        backdropFilter: "blur(12px)",
        zIndex: 1000,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 24,
      }}
      onClick={onClose}
    >
      <div
        style={{
          background: "#0c1121",
          border: "1px solid rgba(255,100,32,0.28)",
          borderRadius: 26,
          padding: 36,
          width: "100%",
          maxWidth: 420,
          animation: "popIn 0.3s ease",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ textAlign: "center", marginBottom: 28 }}>
          <Logo size={30} />
          <h3
            className="exo"
            style={{
              fontSize: 22,
              color: "#eef2ff",
              fontWeight: 900,
              marginTop: 18,
              marginBottom: 6,
            }}
          >
            Connect Wallet
          </h3>
          <p style={{ color: "#5a6a7a", fontSize: 13, fontWeight: 500 }}>
            Choose your Solana wallet to start forging 🔥
          </p>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {WALLETS.map((w) => (
            <button
              key={w.n}
              onClick={() => onConnect(w.n)}
              style={{
                background: "rgba(255,255,255,0.025)",
                border: "1.5px solid rgba(255,100,32,0.1)",
                borderRadius: 14,
                padding: "14px 18px",
                display: "flex",
                alignItems: "center",
                gap: 14,
                cursor: "pointer",
                transition: "all 0.22s",
                fontFamily: "'Plus Jakarta Sans',sans-serif",
                width: "100%",
                textAlign: "left",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = "rgba(255,100,32,0.07)";
                e.currentTarget.style.borderColor = "rgba(255,100,32,0.32)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = "rgba(255,255,255,0.025)";
                e.currentTarget.style.borderColor = "rgba(255,100,32,0.1)";
              }}
            >
              <span style={{ fontSize: 26 }}>{w.i}</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 800, fontSize: 14, color: "#eef2ff" }}>{w.n}</div>
                <div style={{ fontSize: 11, color: "#5a6a7a" }}>{w.d}</div>
              </div>
              <span style={{ color: "#FF6420", fontSize: 18 }}>›</span>
            </button>
          ))}
        </div>
        <p
          style={{
            textAlign: "center",
            color: "#2a3a4a",
            fontSize: 11,
            marginTop: 18,
            fontWeight: 600,
          }}
        >
          Non-custodial · Your keys, your forge 🔑
        </p>
      </div>
    </div>
  );
}
