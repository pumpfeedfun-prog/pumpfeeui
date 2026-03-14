import Image from "next/image";
import { useNetwork } from "@/contexts/NetworkContext";

interface LogoProps {
  size?: number;
}

export default function Logo({ size = 30 }: LogoProps) {
  const { isDevnet } = useNetwork();
  const dotColor = isDevnet ? "#ffffff" : "#FF8C42";
  const iconSize = Math.round(size * 1.2);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
      <div style={{ position: "relative", width: iconSize, height: iconSize, flexShrink: 0, borderRadius: 12, overflow: "hidden" }}>
        <Image
          src="/logo.svg"
          alt="AMMForge"
          width={iconSize}
          height={iconSize}
          style={{ width: iconSize, height: iconSize, objectFit: "contain" }}
          priority
          unoptimized
        />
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
