"use client";

import { useEffect } from "react";
import Link from "next/link";
import Logo from "@/components/Logo";

const SECTIONS = [
  {
    title: "Information We Collect",
    content: [
      "When you connect your wallet (e.g., Phantom, Solflare, or via WalletConnect), we may receive your public wallet address. We do not collect, store, or have access to your private keys or seed phrases.",
      "We use analytics (e.g., Google Analytics) to understand how users interact with our platform—including page views, feature usage, and conversion events. This helps us improve the service.",
      "We may store minimal data locally in your browser (e.g., token addresses, pool IDs) to improve your experience. This data stays on your device.",
    ],
  },
  {
    title: "How We Use Your Information",
    content: [
      "To provide and improve our Solana token creation, swap, liquidity, and portfolio services.",
      "To analyze usage patterns and improve our platform.",
      "To respond to support inquiries when you contact us.",
    ],
  },
  {
    title: "Transparency: User Control",
    content: [
      "All transactions on AMMForge require your explicit approval. You sign each transaction in your own wallet—we never execute transactions on your behalf without your consent.",
      "We are a non-custodial service. We do not hold, store, or control your funds. All assets remain in your wallet until you choose to transact.",
      "You can disconnect your wallet at any time to stop sharing your public address with our application.",
    ],
  },
  {
    title: "Third-Party Services",
    content: [
      "We may integrate with Google Analytics for analytics. These services have their own privacy policies.",
      "We use wallet providers (e.g., Phantom, Solflare) and RPC providers (e.g., Helius) to power our platform. Their policies apply to their respective services.",
      "We may use IPFS (e.g., Pinata) for metadata and image storage when you create tokens. Uploaded content may be publicly accessible.",
    ],
  },
  {
    title: "Contact & Updates",
    content: [
      "For privacy-related questions, contact us via Telegram: https://t.me/AMMForge",
      "We may update this Privacy Policy from time to time. Continued use of AMMForge constitutes acceptance of the updated policy.",
    ],
  },
];

export default function PrivacyPage() {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#030406",
        color: "#eef2ff",
        fontFamily: "var(--font-geist-sans), system-ui, sans-serif",
      }}
    >
      <header
        style={{
          borderBottom: "1px solid rgba(255,255,255,0.06)",
          background: "rgba(8,13,28,0.9)",
          backdropFilter: "blur(12px)",
          position: "sticky",
          top: 0,
          zIndex: 50,
        }}
      >
        <div
          style={{
            maxWidth: 896,
            margin: "0 auto",
            padding: "16px 24px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 16,
          }}
        >
          <Link
            href="/"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              padding: "8px 16px",
              borderRadius: 10,
              background: "rgba(255,255,255,0.06)",
              color: "#eef2ff",
              textDecoration: "none",
              fontSize: 14,
              fontWeight: 600,
              transition: "background 0.2s",
            }}
          >
            ← Back
          </Link>
          <Logo size={24} />
        </div>
      </header>

      <article
        style={{
          maxWidth: 896,
          margin: "0 auto",
          padding: "32px 24px 48px",
        }}
      >
        <h1
          style={{
            fontSize: "clamp(1.75rem, 4vw, 2.5rem)",
            fontWeight: 800,
            marginBottom: 8,
            background: "linear-gradient(135deg, #FF6420, #FF2D55)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundClip: "text",
          }}
        >
          Privacy Policy
        </h1>
        <p style={{ color: "#6b7280", fontSize: 14, marginBottom: 32 }}>
          Last updated:{" "}
          {new Date().toLocaleDateString("en-US", {
            year: "numeric",
            month: "long",
            day: "numeric",
          })}
        </p>

        <div
          style={{
            background: "linear-gradient(135deg, rgba(255,100,32,0.08), rgba(255,45,85,0.08))",
            borderLeft: "4px solid #FF6420",
            borderRadius: 12,
            padding: 24,
            marginBottom: 40,
          }}
        >
          <p style={{ color: "#c4c8cc", lineHeight: 1.6 }}>
            AMMForge is a Solana blockchain service provider. We are committed to transparency: users approve all transactions in their own wallets, and we do not custody or control user funds. This policy explains what data we collect and how we use it.
          </p>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          {SECTIONS.map((section) => (
            <section
              key={section.title}
              style={{
                background: "rgba(8,13,28,0.6)",
                border: "1px solid rgba(255,255,255,0.06)",
                borderRadius: 12,
                padding: "24px 28px",
              }}
            >
              <h2
                style={{
                  fontSize: "1.25rem",
                  fontWeight: 700,
                  color: "#eef2ff",
                  marginBottom: 16,
                }}
              >
                {section.title}
              </h2>
              <ul
                style={{
                  margin: 0,
                  paddingLeft: 20,
                  color: "#9ca3af",
                  fontSize: 15,
                  lineHeight: 1.7,
                }}
              >
                {section.content.map((paragraph, idx) => (
                  <li key={idx} style={{ marginBottom: 8 }}>
                    {paragraph}
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </article>
    </div>
  );
}
