"use client";

import MemeCoinShowcase from "./MemeCoinShowcase";
import type { PageId } from "@/lib/pages";

interface FeedPageProps {
  onNavigate: (id: PageId) => void;
  onTokenSelect?: (sym: string) => void;
}

export default function FeedPage({ onNavigate }: FeedPageProps) {
  return (
    <>
      <div className="hero">
        <div className="hero-eyebrow">Solana · DAMM V2 · Live</div>
        <h1 className="hero-title">
          Deploy. Burn. <span>Trend.</span>
        </h1>
        <p className="hero-sub">The fastest Solana token launchpad. Volume-gamified, Meteora-powered.</p>
        <button type="button" className="hero-cta" onClick={() => onNavigate("forge")}>
          ⚡ Launch Token Now
        </button>
      </div>
      <MemeCoinShowcase onLaunch={() => onNavigate("forge")} />
    </>
  );
}
