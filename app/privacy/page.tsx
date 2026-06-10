"use client";

import Link from "next/link";

const SECTIONS = [
  {
    title: "Information We Collect",
    content: [
      "When you connect your wallet, we may receive your public wallet address. We never collect private keys or seed phrases.",
      "We use analytics to understand feature usage and improve PumpFeed.",
      "Minimal data may be stored locally in your browser (token addresses, pool IDs) to improve your experience.",
    ],
  },
  {
    title: "How We Use Your Information",
    content: [
      "To provide Solana token creation, swap, liquidity, and portfolio services.",
      "To analyze usage patterns and improve the platform.",
      "To respond to support inquiries.",
    ],
  },
  {
    title: "Transparency: User Control",
    content: [
      "All transactions on PumpFeed require your explicit wallet approval.",
      "We are non-custodial — we do not hold or control your funds.",
      "You can disconnect your wallet at any time.",
    ],
  },
  {
    title: "Third-Party Services",
    content: [
      "We integrate wallet providers, RPC providers (e.g., Helius), Jupiter, Meteora, and IPFS (Pinata) for metadata storage.",
      "Each third party operates under its own privacy policy.",
    ],
  },
  {
    title: "Contact & Updates",
    content: [
      "For privacy questions, contact us via Telegram: https://t.me/PumpFeed",
      "Continued use of PumpFeed constitutes acceptance of policy updates.",
    ],
  },
];

export default function PrivacyPage() {
  return (
    <div className="legal-page">
      <Link href="/" className="legal-back">
        ← Back to PumpFeed
      </Link>
      <h1>
        Privacy <span style={{ color: "var(--neon)" }}>Policy</span>
      </h1>
      <p style={{ color: "var(--text3)", marginBottom: 32, fontSize: 13 }}>
        Last updated: {new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}
      </p>
      <div className="info-banner" style={{ marginBottom: 32 }}>
        <span>🔒</span>
        <p style={{ fontSize: 13, color: "var(--text2)", lineHeight: 1.6 }}>
          PumpFeed is a non-custodial Solana launchpad. You approve every transaction in your own wallet.
        </p>
      </div>
      {SECTIONS.map((s) => (
        <section key={s.title}>
          <h2>{s.title}</h2>
          {s.content.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </section>
      ))}
    </div>
  );
}
