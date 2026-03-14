import { MEME_COINS } from "@/lib/data";
import CoinCard from "./CoinCard";

export default function MemeCoinShowcase() {
  const row1 = MEME_COINS.slice(0, 10);
  const row2 = MEME_COINS.slice(10);

  return (
    <div
      style={{
        position: "relative",
        zIndex: 1,
        padding: "0 0 0",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          textAlign: "center",
          padding: "70px 24px 40px",
          position: "relative",
        }}
      >
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            background: "rgba(255,100,32,0.08)",
            border: "1px solid rgba(255,100,32,0.2)",
            borderRadius: 999,
            padding: "6px 16px",
            marginBottom: 16,
          }}
        >
          <span
            style={{
              width: 7,
              height: 7,
              borderRadius: "50%",
              background: "#FF6420",
              boxShadow: "0 0 8px #FF6420",
              display: "inline-block",
              animation: "ping 1.5s ease-in-out infinite",
            }}
          />
          <span
            className="exo"
            style={{
              fontSize: 11,
              color: "#FF8C42",
              fontWeight: 700,
              letterSpacing: 2,
            }}
          >
            FORGE THE NEXT LEGEND
          </span>
        </div>
        <h2
          className="exo"
          style={{
            fontSize: "clamp(24px,4vw,42px)",
            color: "#eef2ff",
            fontWeight: 900,
            marginBottom: 10,
          }}
        >
          These tokens were forged by <span className="forge-text">builders like you</span>
        </h2>
        <p
          style={{
            color: "#5a6a8a",
            fontSize: 15,
            fontWeight: 500,
            maxWidth: 520,
            margin: "0 auto",
          }}
        >
          The Solana meme universe runs on community. Your token could be the next one
          everyone&apos;s watching. 👀
        </p>
      </div>

      <div style={{ position: "relative", marginBottom: 14 }}>
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            bottom: 0,
            width: 120,
            background: "linear-gradient(90deg,#060810,transparent)",
            zIndex: 2,
            pointerEvents: "none",
          }}
        />
        <div
          style={{
            position: "absolute",
            right: 0,
            top: 0,
            bottom: 0,
            width: 120,
            background: "linear-gradient(-90deg,#060810,transparent)",
            zIndex: 2,
            pointerEvents: "none",
          }}
        />
        <div
          style={{
            display: "flex",
            animation: "tickL 28s linear infinite",
            willChange: "transform",
            gap: 14,
            padding: "8px 0",
          }}
        >
          {[...row1, ...row1, ...row1].map((c, i) => (
            <CoinCard key={`r1-${i}`} coin={c} size="md" />
          ))}
        </div>
      </div>

      <div style={{ position: "relative", marginBottom: 14 }}>
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            bottom: 0,
            width: 120,
            background: "linear-gradient(90deg,#060810,transparent)",
            zIndex: 2,
            pointerEvents: "none",
          }}
        />
        <div
          style={{
            position: "absolute",
            right: 0,
            top: 0,
            bottom: 0,
            width: 120,
            background: "linear-gradient(-90deg,#060810,transparent)",
            zIndex: 2,
            pointerEvents: "none",
          }}
        />
        <div
          style={{
            display: "flex",
            animation: "tickR 24s linear infinite",
            willChange: "transform",
            gap: 14,
            padding: "8px 0",
          }}
        >
          {[...row2, ...row2, ...row2].map((c, i) => (
            <CoinCard key={`r2-${i}`} coin={c} size="md" />
          ))}
        </div>
      </div>

      <div style={{ position: "relative", marginBottom: 60 }}>
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            bottom: 0,
            width: 140,
            background: "linear-gradient(90deg,#060810,transparent)",
            zIndex: 2,
            pointerEvents: "none",
          }}
        />
        <div
          style={{
            position: "absolute",
            right: 0,
            top: 0,
            bottom: 0,
            width: 140,
            background: "linear-gradient(-90deg,#060810,transparent)",
            zIndex: 2,
            pointerEvents: "none",
          }}
        />
        <div
          style={{
            display: "flex",
            animation: "tickL 36s linear infinite",
            willChange: "transform",
            gap: 16,
            padding: "8px 0",
          }}
        >
          {[...MEME_COINS, ...MEME_COINS, ...MEME_COINS].map((c, i) => (
            <CoinCard key={`r3-${i}`} coin={c} size="lg" />
          ))}
        </div>
      </div>

      <div style={{ textAlign: "center", paddingBottom: 70 }}>
        <p
          className="exo"
          style={{
            fontSize: 18,
            color: "#FF8C42",
            fontWeight: 800,
            marginBottom: 18,
            letterSpacing: 0.5,
          }}
        >
          Ready to forge yours? 🔥
        </p>
      </div>
    </div>
  );
}
