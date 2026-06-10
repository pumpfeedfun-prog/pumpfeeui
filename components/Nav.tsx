"use client";

import type { PageId } from "@/lib/pages";
import { MAIN_PAGES } from "@/lib/pages";
import WalletButton from "./WalletButton";
import Logo from "./Logo";

const SUPPORT_TELEGRAM_URL = "https://t.me/Solanatokenlab";

interface NavProps {
  page: PageId;
  onNavigate: (id: PageId) => void;
  onMenuOpen?: () => void;
}

export default function Nav({ page, onNavigate, onMenuOpen }: NavProps) {
  return (
    <div className="nav">
      <Logo size={15} onClick={() => onNavigate("feed")} className="nav-logo-wrap" />
      <div className="nav-tabs">
        {MAIN_PAGES.map((p) => (
          <button
            key={p.id}
            type="button"
            className={`nav-tab${page === p.id ? " active" : ""}`}
            onClick={() => onNavigate(p.id)}
          >
            {p.label}
          </button>
        ))}
      </div>
      <div className="nav-right">
        <a
          href={SUPPORT_TELEGRAM_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="nav-support-btn"
        >
          Support
        </a>
        <button
          type="button"
          className={`nav-tab${page === "academy" ? " active" : ""}`}
          onClick={() => onNavigate("academy")}
          style={{ display: "var(--show-academy-nav, inline-flex)" }}
        >
          Academy
        </button>
        <WalletButton />
        <button type="button" className="nav-hamburger" onClick={onMenuOpen} aria-label="More">
          ☰
        </button>
      </div>
    </div>
  );
}
