"use client";

import { useEffect, useState } from "react";
import LogoMark from "./LogoMark";
import { useNetwork } from "@/contexts/NetworkContext";

interface LogoProps {
  size?: number;
  showText?: boolean;
  showDomain?: boolean;
  onClick?: () => void;
  className?: string;
}

export default function Logo({
  size = 28,
  showText = true,
  showDomain = true,
  onClick,
  className = "",
}: LogoProps) {
  const { isDevnet } = useNetwork();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const showDevnet = mounted && isDevnet;
  const markSize = Math.round(size * 1.35);

  const inner = (
    <>
      <LogoMark size={markSize} />
      {showText && (
        <span
          className="logo-wordmark"
          style={{
            fontFamily: "var(--mono)",
            fontSize: size,
            fontWeight: 700,
            letterSpacing: "-0.5px",
            display: "inline-flex",
            alignItems: "center",
            gap: 0,
            whiteSpace: "nowrap",
          }}
        >
          <span style={{ color: "var(--text)" }}>Pump</span>
          <span style={{ color: "var(--neon)" }}>Feed</span>
          {showDomain && (
            <span style={{ color: "var(--text3)", fontSize: size * 0.75, marginLeft: 1 }}>.fun</span>
          )}
          <span
            aria-hidden="true"
            style={{
              width: size * 0.22,
              height: size * 0.22,
              borderRadius: "50%",
              marginLeft: 6,
              flexShrink: 0,
              background: showDevnet ? "#ffffff" : "var(--neon)",
              boxShadow: showDevnet
                ? "0 0 8px rgba(255,255,255,0.8)"
                : "0 0 8px rgba(0,255,136,0.6)",
            }}
          />
        </span>
      )}
    </>
  );

  const style: React.CSSProperties = {
    display: "inline-flex",
    alignItems: "center",
    gap: 10,
    border: "none",
    background: "transparent",
    padding: 0,
    cursor: onClick ? "pointer" : "default",
  };

  if (onClick) {
    return (
      <button
        type="button"
        className={`logo-btn ${className}`}
        style={style}
        onClick={onClick}
        aria-label="PumpFeed home"
      >
        {inner}
      </button>
    );
  }

  return (
    <div className={`logo-wrap ${className}`} style={style}>
      {inner}
    </div>
  );
}
