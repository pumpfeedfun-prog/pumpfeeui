import type { MemeCoin } from "@/lib/data";

interface CoinCardProps {
  coin: MemeCoin;
  size?: "md" | "lg";
}

export default function CoinCard({ coin, size = "md" }: CoinCardProps) {
  const s = size === "lg";
  const w = s ? 72 : 58;
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: s ? 10 : 8,
        background: "rgba(12,17,33,0.85)",
        border: "1px solid rgba(255,100,32,0.15)",
        borderRadius: s ? 20 : 16,
        padding: s ? "18px 20px" : "14px 16px",
        backdropFilter: "blur(12px)",
        flexShrink: 0,
        transition: "all 0.3s",
        cursor: "default",
        minWidth: s ? 110 : 90,
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = "rgba(255,100,32,0.45)";
        e.currentTarget.style.transform = "translateY(-6px) scale(1.04)";
        e.currentTarget.style.boxShadow =
          "0 16px 40px rgba(0,0,0,0.5),0 0 24px rgba(255,100,32,0.15)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = "rgba(255,100,32,0.15)";
        e.currentTarget.style.transform = "translateY(0) scale(1)";
        e.currentTarget.style.boxShadow = "none";
      }}
    >
      <div
        style={{
          width: w,
          height: w,
          borderRadius: "50%",
          background: `radial-gradient(circle at 35% 35%, ${coin.g1}, ${coin.g2})`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: s ? 30 : 24,
          flexShrink: 0,
          boxShadow: `0 4px 20px ${coin.g1}55, inset 0 1px 0 rgba(255,255,255,0.2), inset 0 -2px 4px rgba(0,0,0,0.3)`,
          position: "relative",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: "8%",
            left: "15%",
            width: "35%",
            height: "30%",
            background: "rgba(255,255,255,0.25)",
            borderRadius: "50%",
            filter: "blur(4px)",
          }}
        />
        <span
          style={{
            position: "relative",
            zIndex: 1,
            filter: "drop-shadow(0 2px 4px rgba(0,0,0,0.5))",
          }}
        >
          {coin.emoji}
        </span>
      </div>
      <div style={{ textAlign: "center" }}>
        <div
          className="exo"
          style={{
            fontSize: s ? 13 : 11,
            fontWeight: 800,
            color: "#eef2ff",
            letterSpacing: 0.3,
          }}
        >
          {coin.sym}
        </div>
        <div
          style={{
            fontSize: s ? 12 : 10,
            fontWeight: 700,
            color: coin.pos ? "#44CC66" : "#FF4466",
            marginTop: 2,
          }}
        >
          {coin.pos ? "▲" : "▼"} {coin.chg}
        </div>
      </div>
    </div>
  );
}
