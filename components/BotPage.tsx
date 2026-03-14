"use client";

const BOT_URL = "https://bot.ammforge.com";

const IconBot = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 8V4H8" />
    <rect x="4" y="8" width="16" height="12" rx="2" />
    <path d="M9 13h6" />
    <circle cx="9.5" cy="16" r="1" fill="currentColor" />
    <circle cx="14.5" cy="16" r="1" fill="currentColor" />
  </svg>
);

const IconTrendingUp = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
    <polyline points="17 6 23 6 23 12" />
  </svg>
);

const IconZap = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
  </svg>
);

const IconExternal = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
    <polyline points="15 3 21 3 21 9" />
    <line x1="10" y1="14" x2="21" y2="3" />
  </svg>
);

const IconDex = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="3" y="3" width="7" height="7" rx="1" />
    <rect x="14" y="3" width="7" height="7" rx="1" />
    <rect x="3" y="14" width="7" height="7" rx="1" />
    <rect x="14" y="14" width="7" height="7" rx="1" />
  </svg>
);

const DEXES = [
  { name: "Raydium", color: "#00d4aa" },
  { name: "Meteora", color: "#00d9ff" },
  { name: "Orca", color: "#00d4aa" },
  { name: "OpenBook", color: "#9945ff" },
];

export default function BotPage() {
  const openBot = () => window.open(BOT_URL, "_blank", "noopener,noreferrer");

  return (
    <div
      style={{
        maxWidth: 720,
        margin: "0 auto",
        padding: "24px 20px 48px",
      }}
    >
      {/* Hero */}
      <div
        style={{
          background: "linear-gradient(135deg, rgba(255,100,32,0.12), rgba(255,45,85,0.08))",
          border: "1px solid rgba(255,100,32,0.2)",
          borderRadius: 16,
          padding: "32px 28px",
          marginBottom: 28,
          textAlign: "center",
        }}
      >
        <div
          style={{
            width: 56,
            height: 56,
            margin: "0 auto 16px",
            borderRadius: 14,
            background: "linear-gradient(135deg, #FF6420, #FF2D55)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "#fff",
          }}
        >
          <IconBot />
        </div>
        <h1
          className="exo"
          style={{
            fontSize: "clamp(1.5rem, 3vw, 1.85rem)",
            fontWeight: 800,
            color: "#eef2ff",
            marginBottom: 8,
          }}
        >
          Volume Bot
        </h1>
        <p
          style={{
            color: "#9ca3af",
            fontSize: 15,
            lineHeight: 1.55,
            marginBottom: 24,
            maxWidth: 480,
            marginLeft: "auto",
            marginRight: "auto",
          }}
        >
          Pump your meme coin and get trending. Our volume bot boosts trading activity across DEXs so your token gains visibility and momentum.
        </p>
        <button
          type="button"
          onClick={openBot}
          className="btn-forge"
          style={{
            padding: "14px 28px",
            fontSize: 15,
            fontWeight: 700,
            borderRadius: 12,
            display: "inline-flex",
            alignItems: "center",
            gap: 10,
            boxShadow: "0 4px 20px rgba(255,100,32,0.35)",
          }}
        >
          Open Volume Bot
          <IconExternal />
        </button>
        <p style={{ marginTop: 12, fontSize: 12, color: "#6b7280" }}>
          Opens <strong style={{ color: "#FF8C42" }}>bot.ammforge.com</strong>
        </p>
      </div>

      {/* How it works */}
      <section
        style={{
          marginBottom: 28,
          padding: "24px 24px 28px",
          background: "rgba(8,13,28,0.5)",
          border: "1px solid rgba(255,255,255,0.06)",
          borderRadius: 14,
        }}
      >
        <h2
          className="exo"
          style={{
            fontSize: "1.1rem",
            fontWeight: 700,
            color: "#eef2ff",
            marginBottom: 20,
            display: "flex",
            alignItems: "center",
            gap: 10,
          }}
        >
          <span
            style={{
              width: 32,
              height: 32,
              borderRadius: 8,
              background: "rgba(255,100,32,0.15)",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#FF8C42",
            }}
          >
            <IconZap />
          </span>
          Why volume matters
        </h2>
        <ul
          style={{
            margin: 0,
            paddingLeft: 20,
            color: "#9ca3af",
            fontSize: 14,
            lineHeight: 1.75,
          }}
        >
          <li style={{ marginBottom: 8 }}>
            <strong style={{ color: "#eef2ff" }}>Trending lists</strong> — Exchanges and trackers rank tokens by volume. Higher volume puts you on the map.
          </li>
          <li style={{ marginBottom: 8 }}>
            <strong style={{ color: "#eef2ff" }}>Liquidity depth</strong> — Active trading improves perceived liquidity and attracts larger buyers.
          </li>
          <li>
            <strong style={{ color: "#eef2ff" }}>Momentum</strong> — Sustained volume signals interest and helps your community and new holders discover your token.
          </li>
        </ul>
      </section>

      {/* DEX support */}
      <section
        style={{
          padding: "24px 24px 28px",
          background: "rgba(8,13,28,0.5)",
          border: "1px solid rgba(255,255,255,0.06)",
          borderRadius: 14,
        }}
      >
        <h2
          className="exo"
          style={{
            fontSize: "1.1rem",
            fontWeight: 700,
            color: "#eef2ff",
            marginBottom: 16,
            display: "flex",
            alignItems: "center",
            gap: 10,
          }}
        >
          <span
            style={{
              width: 32,
              height: 32,
              borderRadius: 8,
              background: "rgba(0,217,255,0.12)",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#00d9ff",
            }}
          >
            <IconDex />
          </span>
          Works on all DEXs
        </h2>
        <p
          style={{
            color: "#9ca3af",
            fontSize: 14,
            lineHeight: 1.6,
            marginBottom: 18,
          }}
        >
          Launch on Meteora, Raydium, Orca, OpenBook, or any Solana DEX. The Volume Bot trades across them so your meme coin gets volume wherever it&apos;s listed.
        </p>
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: 10,
          }}
        >
          {DEXES.map((dex) => (
            <span
              key={dex.name}
              style={{
                padding: "8px 14px",
                borderRadius: 10,
                background: "rgba(255,255,255,0.05)",
                border: "1px solid rgba(255,255,255,0.08)",
                fontSize: 13,
                fontWeight: 600,
                color: dex.color,
              }}
            >
              {dex.name}
            </span>
          ))}
        </div>
      </section>

      {/* CTA strip */}
      <div
        style={{
          marginTop: 28,
          padding: "20px 24px",
          background: "linear-gradient(90deg, rgba(255,100,32,0.08), rgba(255,45,85,0.05))",
          border: "1px solid rgba(255,100,32,0.15)",
          borderRadius: 14,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 16,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <span
            style={{
              width: 40,
              height: 40,
              borderRadius: 10,
              background: "rgba(255,100,32,0.2)",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#FF8C42",
            }}
          >
            <IconTrendingUp />
          </span>
          <div>
            <div className="exo" style={{ fontWeight: 700, color: "#eef2ff", fontSize: 15 }}>
              Ready to pump?
            </div>
            <div style={{ fontSize: 12, color: "#9ca3af" }}>
              Open the Volume Bot and boost your token&apos;s volume.
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={openBot}
          className="btn-forge"
          style={{
            padding: "10px 20px",
            fontSize: 14,
            fontWeight: 700,
            borderRadius: 10,
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
          }}
        >
          Go to bot.ammforge.com
          <IconExternal />
        </button>
      </div>
    </div>
  );
}
