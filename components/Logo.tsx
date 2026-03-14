import { useNetwork } from "@/contexts/NetworkContext";

interface LogoProps {
  size?: number;
}

export default function Logo({ size = 30 }: LogoProps) {
  const { isDevnet } = useNetwork();
  const dotColor = isDevnet ? "#ffffff" : "#FF8C42";
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
      <div style={{ position: "relative", width: size * 1.2, height: size * 1.2, flexShrink: 0 }}>
        <div
          style={{
            width: "100%",
            height: "100%",
            borderRadius: 12,
            background: "linear-gradient(135deg,#FF6420,#FF2D55)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: "0 0 24px rgba(255,100,32,0.5), inset 0 1px 0 rgba(255,255,255,0.2)",
            fontSize: size * 0.52,
          }}
        >
          ⚒️
        </div>
      </div>
      <div
        className="exo"
        style={{
          fontSize: size * 0.77,
          fontWeight: 900,
          letterSpacing: "-0.5px",
          color: "#eef2ff",
          display: "flex",
          alignItems: "center",
          gap: 4,
        }}
      >
        <span>
          AMM<span className="forge-text">Forge</span>
        </span>
        <span
          aria-hidden="true"
          style={{
            width: size * 0.2,
            height: size * 0.2,
            borderRadius: "50%",
            backgroundColor: dotColor,
            boxShadow:
              dotColor === "#FF8C42"
                ? "0 0 8px rgba(255,140,66,0.8)"
                : "0 0 8px rgba(255,255,255,0.8)",
            flexShrink: 0,
          }}
        />
      </div>
    </div>
  );
}
