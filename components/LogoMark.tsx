interface LogoMarkProps {
  size?: number;
  className?: string;
}

/** PumpFeed icon mark — neon hex on black. Inline SVG for crisp scaling. */
export default function LogoMark({ size = 32, className }: LogoMarkProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <rect width="64" height="64" rx="14" fill="#000000" />
      <path
        d="M32 11L49 32L32 53L15 32L32 11Z"
        stroke="#00ff88"
        strokeWidth="2.5"
        fill="rgba(0,255,136,0.14)"
      />
      <circle cx="32" cy="32" r="5.5" fill="#00ff88" />
      <circle
        cx="32"
        cy="32"
        r="10"
        stroke="#00ff88"
        strokeWidth="1"
        strokeOpacity="0.35"
        fill="none"
      />
    </svg>
  );
}
