"use client";

const ITEMS = [
  { sym: "$BONK", pct: "+82.4%", up: true, hot: true },
  { sym: "$WIF", pct: "+21.7%", up: true },
  { sym: "$PUMP", pct: "-4.1%", up: false },
  { sym: "$REKT", pct: "+334%", up: true, hot: true },
  { sym: "$DINO", pct: "-12.3%", up: false },
  { sym: "$MOON", pct: "+145%", up: true, hot: true },
  { sym: "$CHAD", pct: "+67.2%", up: true },
  { sym: "$BASED", pct: "-8.9%", up: false },
  { sym: "$FROG", pct: "+291%", up: true, hot: true },
  { sym: "$DEGEN", pct: "+55.1%", up: true },
];

function TickerItem({ sym, pct, up, hot }: { sym: string; pct: string; up: boolean; hot?: boolean }) {
  return (
    <div className="ticker-item">
      {hot && <span className="ticker-dot" />}
      <span className="ticker-name">{sym}</span>
      <span className={`ticker-val ${up ? "up" : "dn"}`}>{pct}</span>
    </div>
  );
}

export default function TickerTape({ className = "" }: { className?: string }) {
  const doubled = [...ITEMS, ...ITEMS];
  return (
    <div className={`ticker-wrap ${className}`}>
      <div className="ticker-label">⚡ LIVE</div>
      <div style={{ overflow: "hidden", flex: 1 }}>
        <div className="ticker-scroll">
          {doubled.map((item, i) => (
            <TickerItem key={`${item.sym}-${i}`} {...item} />
          ))}
        </div>
      </div>
    </div>
  );
}
