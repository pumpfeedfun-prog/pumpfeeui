import type { MemeCoin } from "@/lib/data";

interface CoinCardProps {
  coin: MemeCoin;
  size?: "md" | "lg";
}

export default function CoinCard({ coin, size = "md" }: CoinCardProps) {
  const isLg = size === "lg";

  return (
    <div className={`coin-card${isLg ? " lg" : ""}`}>
      <div
        className={`coin-avatar ${isLg ? "lg" : "md"}`}
        style={{
          background: `radial-gradient(circle at 35% 35%, ${coin.g1}, ${coin.g2})`,
          boxShadow: `0 4px 20px ${coin.g1}55, inset 0 1px 0 rgba(255,255,255,0.2), inset 0 -2px 4px rgba(0,0,0,0.3)`,
        }}
      >
        <div className="coin-avatar-shine" />
        <span className="coin-avatar-emoji">{coin.emoji}</span>
      </div>
      <div style={{ textAlign: "center" }}>
        <div className="coin-sym">{coin.sym}</div>
        <div className={`coin-chg ${coin.pos ? "up" : "dn"}`}>
          {coin.pos ? "▲" : "▼"} {coin.chg}
        </div>
      </div>
    </div>
  );
}
