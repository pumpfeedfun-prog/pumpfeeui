import { MEME_COINS } from "@/lib/data";
import CoinCard from "./CoinCard";

interface MemeCoinShowcaseProps {
  onLaunch?: () => void;
}

export default function MemeCoinShowcase({ onLaunch }: MemeCoinShowcaseProps) {
  const row1 = MEME_COINS.slice(0, 10);
  const row2 = MEME_COINS.slice(10);

  return (
    <section className="showcase-section">
      <div className="showcase-intro">
        <div className="showcase-eyebrow">
          <span className="showcase-eyebrow-dot" />
          <span className="showcase-eyebrow-text">PUMP THE NEXT LEGEND</span>
        </div>
        <h2 className="showcase-title">
          These tokens were launched by <span>builders like you</span>
        </h2>
        <p className="showcase-sub">
          The Solana meme universe runs on community. Your token could be the next one everyone&apos;s watching.
        </p>
      </div>

      <div className="showcase-row-wrap">
        <div className="showcase-fade-l" />
        <div className="showcase-fade-r" />
        <div className="showcase-row tick-l">
          {[...row1, ...row1, ...row1].map((c, i) => (
            <CoinCard key={`r1-${c.sym}-${i}`} coin={c} size="md" />
          ))}
        </div>
      </div>

      <div className="showcase-row-wrap">
        <div className="showcase-fade-l" />
        <div className="showcase-fade-r" />
        <div className="showcase-row tick-r">
          {[...row2, ...row2, ...row2].map((c, i) => (
            <CoinCard key={`r2-${c.sym}-${i}`} coin={c} size="md" />
          ))}
        </div>
      </div>

      <div className="showcase-row-wrap">
        <div className="showcase-fade-l" />
        <div className="showcase-fade-r" />
        <div className="showcase-row tick-l-slow">
          {[...MEME_COINS, ...MEME_COINS, ...MEME_COINS].map((c, i) => (
            <CoinCard key={`r3-${c.sym}-${i}`} coin={c} size="lg" />
          ))}
        </div>
      </div>

      <div className="showcase-cta">
        {onLaunch ? (
          <button type="button" onClick={onLaunch}>
            Ready to deploy yours?
          </button>
        ) : (
          "Ready to deploy yours?"
        )}
      </div>
    </section>
  );
}
