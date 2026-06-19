"use client";

import { useState, useEffect, useCallback } from "react";
import type { PageId } from "@/lib/pages";
import Nav from "./Nav";
import TickerTape from "./TickerTape";
import BottomNav from "./BottomNav";
import MoreDrawer from "./MoreDrawer";
import FeedPage from "./FeedPage";
import ForgePage from "./ForgePage";
import MeteoraPage from "./MeteoraPage";
import SwapPage from "./SwapPage";
import PortfolioPage from "./PortfolioPage";
import SurgePage from "./SurgePage";
import AcademyPage from "./AcademyPage";
import { useMediaQuery } from "@/lib/useMediaQuery";
import { trackPageView } from "@/lib/analytics";
import { clearLocalMemory } from "@/lib/clear-local-memory";

const PAGE_LABELS: Record<PageId, string> = {
  feed: "feed",
  forge: "forge",
  meteora: "meteora",
  swap: "swap",
  portfolio: "portfolio",
  surge: "surge",
  academy: "academy",
};

export default function App() {
  const [page, setPage] = useState<PageId>("feed");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [swapPrefill, setSwapPrefill] = useState("");
  const [liquidityPrefillMint, setLiquidityPrefillMint] = useState<string | null>(null);
  const [clearToast, setClearToast] = useState(false);
  const isMobile = useMediaQuery("(max-width: 768px)");

  useEffect(() => {
    trackPageView(`/${PAGE_LABELS[page]}`, `PumpFeed · ${page}`);
  }, [page]);

  const onNavigate = useCallback((id: PageId) => {
    setPage(id);
    setDrawerOpen(false);
  }, []);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === "s") {
      e.preventDefault();
      clearLocalMemory();
      setClearToast(true);
    }
  }, []);

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  useEffect(() => {
    if (!clearToast) return;
    const t = setTimeout(() => setClearToast(false), 2500);
    return () => clearTimeout(t);
  }, [clearToast]);

  const showTicker = page === "feed" || !isMobile;

  return (
    <div className={`app${isMobile ? " has-bottom-nav" : ""}`}>
      {clearToast && (
        <div
          role="status"
          aria-live="polite"
          style={{
            position: "fixed",
            bottom: 24,
            left: "50%",
            transform: "translateX(-50%)",
            padding: "10px 20px",
            background: "rgba(0, 0, 0, 0.92)",
            border: "1px solid rgba(0, 255, 136, 0.35)",
            borderRadius: 12,
            color: "#eef2ff",
            fontSize: 13,
            fontWeight: 700,
            zIndex: 9999,
            boxShadow: "0 4px 24px rgba(0,0,0,0.4)",
          }}
        >
          Local memory cleared
        </div>
      )}
      <Nav
        page={page}
        onNavigate={onNavigate}
        onMenuOpen={() => setDrawerOpen(true)}
      />
      {showTicker && <TickerTape className={isMobile && page !== "feed" ? "hide-mobile" : ""} />}

      <div className={`page${page === "feed" ? " active" : ""}`}>
        <FeedPage
          onNavigate={onNavigate}
          onTokenSelect={(sym) => setSwapPrefill(sym.replace("$", ""))}
        />
      </div>
      <div className={`page${page === "forge" ? " active" : ""}`}>
        <ForgePage
          onNavigate={onNavigate}
          onInitializeLiquidity={(mint) => setLiquidityPrefillMint(mint)}
        />
      </div>
      <div className={`page${page === "meteora" ? " active" : ""}`}>
        <MeteoraPage
          prefillTokenMint={liquidityPrefillMint}
          onPrefillConsumed={() => setLiquidityPrefillMint(null)}
        />
      </div>
      <div className={`page${page === "swap" ? " active" : ""}`}>
        <SwapPage prefillSymbol={swapPrefill} />
      </div>
      <div className={`page${page === "portfolio" ? " active" : ""}`}>
        <PortfolioPage onNavigate={onNavigate} />
      </div>
      <div className={`page${page === "surge" ? " active" : ""}`}>
        <SurgePage />
      </div>
      <div className={`page${page === "academy" ? " active" : ""}`}>
        <AcademyPage onBack={() => onNavigate("feed")} />
      </div>

      {isMobile && (
        <>
          <BottomNav page={page} onNavigate={onNavigate} onMore={() => setDrawerOpen(true)} />
          <MoreDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} onNavigate={onNavigate} />
        </>
      )}
    </div>
  );
}
