"use client";

import Link from "next/link";

const SECTIONS = [
  {
    title: "Acceptance of Terms",
    content: [
      "By using PumpFeed (pumpfeed.fun), you agree to these Terms of Service. If you do not agree, do not use the platform.",
    ],
  },
  {
    title: "Service Description",
    content: [
      "PumpFeed provides tools to create SPL tokens, manage Meteora DAMM v2 liquidity, swap via Jupiter, and view portfolio data on Solana.",
      "PumpFeed is not a broker, exchange, or custodian. We do not hold user funds.",
    ],
  },
  {
    title: "User Responsibilities",
    content: [
      "You are solely responsible for compliance with applicable laws in your jurisdiction.",
      "You must secure your wallet and seed phrase. PumpFeed cannot recover lost credentials.",
      "Token launches and trading involve substantial risk. You may lose all funds deployed.",
    ],
  },
  {
    title: "Fees",
    content: [
      "PumpFeed charges platform fees in SOL for certain actions (token creation, liquidity operations, etc.) as displayed in-app.",
      "Network fees (Solana rent, priority fees) are additional and paid to validators.",
    ],
  },
  {
    title: "Disclaimer",
    content: [
      "PumpFeed is provided \"as is\" without warranties. We are not liable for losses from smart contract bugs, network failures, or user error.",
      "Surge Engine / volume bot is a separate external service — use at your own risk.",
    ],
  },
  {
    title: "Contact",
    content: ["Questions: https://t.me/PumpFeed"],
  },
];

export default function TermsPage() {
  return (
    <div className="legal-page">
      <Link href="/" className="legal-back">
        ← Back to PumpFeed
      </Link>
      <h1>
        Terms of <span style={{ color: "var(--neon)" }}>Service</span>
      </h1>
      <p style={{ color: "var(--text3)", marginBottom: 32, fontSize: 13 }}>
        Last updated: {new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}
      </p>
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
