"use client";

import { useEffect } from "react";
import Link from "next/link";
import Logo from "@/components/Logo";

const SECTIONS = [
  {
    title: "Service Description",
    content: [
      "AMMForge is a Solana blockchain service provider. We offer token creation, swapping, liquidity management (Meteora DAMM v2), portfolio tracking, and related tools. Users interact directly with the Solana blockchain through their own wallets—we facilitate the interface and instructions only.",
      "We are a non-custodial platform. We do not hold, store, or control your funds. All transactions are signed by you in your own wallet and broadcast to the Solana network.",
    ],
  },
  {
    title: "User Responsibility & Approval",
    content: [
      "All transactions on AMMForge require your explicit approval. You sign each transaction in your wallet before it is submitted to the blockchain. You are responsible for reviewing and confirming each transaction.",
      "By using AMMForge, you agree to comply with all applicable laws in your jurisdiction. You are solely responsible for ensuring your use of our services is legal.",
      "You are responsible for the security of your wallet and private keys. AMMForge never requests or stores your private keys or seed phrases.",
    ],
  },
  {
    title: "Fee Transparency",
    content: [
      "AMMForge charges platform fees for certain services (e.g., token creation, liquidity operations). All fees are disclosed before you confirm a transaction. You will see the total cost in SOL before signing.",
      "Additional blockchain fees (network fees, rent) may apply and are set by the Solana network—not by AMMForge. These are shown during transaction confirmation.",
    ],
  },
  {
    title: "Disclaimers & Risks",
    content: [
      "Cryptocurrency and blockchain activities involve risk. Token values can fluctuate. We do not provide investment, financial, or legal advice.",
      "Our services are provided \"as is\" without warranties of any kind. We do not guarantee uptime, accuracy, or outcomes.",
      "We are not responsible for third-party services (wallets, RPCs, DEXs) or for losses resulting from user error, network conditions, or external factors.",
    ],
  },
  {
    title: "Limitation of Liability",
    content: [
      "To the fullest extent permitted by law, AMMForge and its operators shall not be liable for any indirect, incidental, special, or consequential damages arising from your use of our services.",
      "By using AMMForge, you acknowledge these terms and agree to use our services at your own risk.",
    ],
  },
];

export default function TermsPage() {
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
            onMouseEnter={(e) => {
              e.currentTarget.style.background = "rgba(255,255,255,0.1)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = "rgba(255,255,255,0.06)";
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
          Terms of Service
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
          <p style={{ color: "#c4c8cc", lineHeight: 1.6, marginBottom: 12 }}>
            Welcome to AMMForge. By using our services, you agree to these Terms of Service.
          </p>
          <p style={{ color: "#c4c8cc", lineHeight: 1.6 }}>
            <strong style={{ color: "#FF8C42" }}>Key points:</strong> Users approve all transactions in their own wallets. We do not custody funds. All fees are disclosed before confirmation.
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

        <p
          style={{
            marginTop: 40,
            textAlign: "center",
            color: "#6b7280",
            fontSize: 14,
          }}
        >
          For questions, contact us via Telegram:{" "}
          <a
            href="https://t.me/AMMForge"
            target="_blank"
            rel="noopener noreferrer"
            style={{ color: "#FF8C42", textDecoration: "none" }}
          >
            t.me/AMMForge
          </a>
        </p>
      </article>
    </div>
  );
}
