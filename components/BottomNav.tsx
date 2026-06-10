"use client";

import type { PageId } from "@/lib/pages";
import { MOBILE_BOTTOM_PAGES } from "@/lib/pages";

const ICONS: Record<string, string> = {
  feed: "📡",
  forge: "⚒️",
  meteora: "🌊",
  swap: "🔄",
};

const LABELS: Record<string, string> = {
  feed: "Feed",
  forge: "Forge",
  meteora: "Meteora",
  swap: "Swap",
};

interface BottomNavProps {
  page: PageId;
  onNavigate: (id: PageId) => void;
  onMore: () => void;
}

export default function BottomNav({ page, onNavigate, onMore }: BottomNavProps) {
  const moreActive = ["portfolio", "surge", "academy"].includes(page);

  return (
    <nav className="bottom-nav" aria-label="Main navigation">
      <div className="bottom-nav-inner">
        {MOBILE_BOTTOM_PAGES.map((id) => (
          <button
            key={id}
            type="button"
            className={page === id ? "active" : ""}
            onClick={() => onNavigate(id)}
          >
            <span className="nav-ico">{ICONS[id]}</span>
            <span>{LABELS[id]}</span>
          </button>
        ))}
        <button type="button" className={moreActive ? "active" : ""} onClick={onMore}>
          <span className="nav-ico">⋯</span>
          <span>More</span>
        </button>
      </div>
    </nav>
  );
}
