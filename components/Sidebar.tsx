"use client";

import Logo from "./Logo";

const PAGES = [
  { id: "create", i: "⚒️", l: "Create Token" },
  { id: "liquidity", i: "🌊", l: "Liquidity" },
  { id: "swap", i: "🔄", l: "Swap" },
  { id: "portfolio", i: "📈", l: "Portfolio" },
  { id: "bot", i: "🤖", l: "Volume Bot" },
];

export type PageId = (typeof PAGES)[number]["id"];

interface SidebarProps {
  act: PageId;
  onNav: (id: PageId) => void;
  col: boolean;
  wallet: string | null;
  onHome: () => void;
}

export default function Sidebar({ act, onNav, col, wallet, onHome }: SidebarProps) {
  return (
    <div
      className="sidebar"
      style={{
        width: col ? 64 : 218,
        flexShrink: 0,
        height: "100vh",
        position: "fixed",
        left: 0,
        top: 0,
        bottom: 0,
        background: "#080d1c",
        borderRight: "1px solid rgba(255,100,32,0.07)",
        display: "flex",
        flexDirection: "column",
        transition: "width 0.3s",
        overflow: "hidden",
        zIndex: 50,
      }}
    >
      <div
        style={{
          padding: col ? "18px 0" : "18px 16px",
          display: "flex",
          alignItems: "center",
          justifyContent: col ? "center" : "flex-start",
          borderBottom: "1px solid rgba(255,100,32,0.06)",
          minHeight: 64,
        }}
      >
        {col ? (
          <div
            style={{
              width: 32,
              height: 32,
              borderRadius: 10,
              background: "linear-gradient(135deg,#FF6420,#FF2D55)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 16,
            }}
          >
            ⚒️
          </div>
        ) : (
          <button
            type="button"
            onClick={onHome}
            style={{
              border: "none",
              background: "transparent",
              padding: 0,
              cursor: "pointer",
            }}
            aria-label="Back to AMMForge home"
          >
            <Logo size={24} />
          </button>
        )}
      </div>
      <div style={{ flex: 1, padding: "12px 8px", display: "flex", flexDirection: "column", gap: 3 }}>
        {PAGES.map((p) => (
          <button
            key={p.id}
            className={`nav-item${act === p.id ? " act" : ""}`}
            onClick={() => onNav(p.id as PageId)}
            style={{ justifyContent: col ? "center" : "flex-start" }}
          >
            <span style={{ fontSize: 17, flexShrink: 0 }}>{p.i}</span>
            {!col && <span className="slbl">{p.l}</span>}
          </button>
        ))}
      </div>
      {!col && wallet && (
        <div style={{ padding: "14px 12px", borderTop: "1px solid rgba(255,100,32,0.06)" }}>
          <div
            style={{
              background: "rgba(255,100,32,0.07)",
              border: "1px solid rgba(255,100,32,0.18)",
              borderRadius: 12,
              padding: "10px 12px",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 4 }}>
              <span
                style={{
                  width: 7,
                  height: 7,
                  borderRadius: "50%",
                  background: "#44CC66",
                  boxShadow: "0 0 7px #44CC66",
                  display: "inline-block",
                }}
              />
              <span className="exo" style={{ fontSize: 10, fontWeight: 700, color: "#44CC66" }}>
                CONNECTED
              </span>
            </div>
            <div className="mono" style={{ fontSize: 11, color: "#7a6050" }}>
              {wallet.slice(0, 5)}...{wallet.slice(-4)}
            </div>
            <div style={{ fontSize: 10, color: "#4a5040", marginTop: 2, fontWeight: 600 }}>
              2.40 SOL
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
