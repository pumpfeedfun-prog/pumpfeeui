"use client";

export interface TokenFeedItem {
  sym: string;
  name: string;
  mc: string;
  vol: string;
  surge?: number;
  pct: string;
  up: boolean;
  isNew?: boolean;
}

const COLORS = ["#ff6b35", "#a855f7", "#3b82f6", "#ec4899", "#f59e0b", "#10b981", "#ef4444", "#8b5cf6"];

interface TokenCardProps {
  data: TokenFeedItem;
  index: number;
  showSurge?: boolean;
  onClick?: () => void;
}

export default function TokenCard({ data, index, showSurge, onClick }: TokenCardProps) {
  const color = COLORS[index % COLORS.length];
  const letter = data.sym.replace("$", "")[0] ?? "?";

  return (
    <button type="button" className="token-card" onClick={onClick}>
      <div className="token-rank">{showSurge ? `#${index + 1}` : "⚡"}</div>
      <div className="token-img" style={{ background: `${color}22`, color }}>
        {letter}
      </div>
      <div className="token-info">
        <div className="token-name-row">
          <span className="token-sym">{data.sym}</span>
          {showSurge ? (
            <span className="token-badge badge-surge">SURGE ON</span>
          ) : (
            <span className="token-badge badge-new">NEW</span>
          )}
        </div>
        <div className="token-meta">
          {data.name} · MC: {data.mc}
        </div>
      </div>
      <div style={{ textAlign: "right", minWidth: 80 }}>
        {showSurge && data.surge != null && (
          <div className="surge-meter">
            <div className="surge-label">SURGE {data.surge}%</div>
            <div className="surge-bar">
              <div className="surge-fill" style={{ width: `${data.surge}%` }} />
            </div>
          </div>
        )}
        <div className="token-mc" style={{ fontSize: 11, marginTop: 2 }}>
          {data.vol}
        </div>
        <div className={`pct ${data.up ? "up" : "dn"}`}>{data.pct}</div>
      </div>
    </button>
  );
}
