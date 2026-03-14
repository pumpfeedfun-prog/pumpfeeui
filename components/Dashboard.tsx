"use client";

import { useState, useCallback } from "react";
import type { PageId } from "./Sidebar";
import Sidebar from "./Sidebar";
import TopBar from "./TopBar";
import CreatePage from "./CreatePage";
import LiquidityPage from "./LiquidityPage";
import SwapPage from "./SwapPage";
import PortfolioPage from "./PortfolioPage";
import BotPage from "./BotPage";
import { useMediaQuery } from "@/lib/useMediaQuery";
import { useWallet } from "@/contexts/WalletContext";
import { trackTabChange } from "@/lib/analytics";

interface DashboardProps {
  onHome: () => void;
}

const PAGES = [
  { id: "create" as const, i: "⚒️", l: "Create" },
  { id: "liquidity" as const, i: "🌊", l: "Liquidity" },
  { id: "swap" as const, i: "🔄", l: "Swap" },
  { id: "portfolio" as const, i: "📈", l: "Portfolio" },
  { id: "bot" as const, i: "🤖", l: "Bot" },
];

function renderPage(page: PageId, onNavigateToLiquidity: () => void): React.ReactNode {
  switch (page) {
    case "create":
      return <CreatePage />;
    case "liquidity":
      return <LiquidityPage />;
    case "swap":
      return <SwapPage />;
    case "portfolio":
      return <PortfolioPage onNavigateToLiquidity={onNavigateToLiquidity} />;
    case "bot":
      return <BotPage />;
    default:
      return <CreatePage />;
  }
}

export default function Dashboard({ onHome }: DashboardProps) {
  const { address } = useWallet();
  const [page, setPage] = useState<PageId>("create");
  const [col, setCol] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const isMobile = useMediaQuery("(max-width: 768px)");
  const wallet = address;

  const onNav = useCallback(
    (id: PageId) => {
      setPage(id);
      trackTabChange(id);
      if (isMobile) setSidebarOpen(false);
    },
    [isMobile]
  );

  const onToggle = useCallback(() => {
    if (isMobile) setSidebarOpen((o) => !o);
    else setCol((c) => !c);
  }, [isMobile]);

  return (
    <div
      className={`dashboard-wrap${sidebarOpen ? " dashboard-sidebar-open" : ""}`}
      style={{ display: "flex", minHeight: "100vh", background: "#060810" }}
    >
      {isMobile && (
        <div
          className="dashboard-backdrop"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}
      <Sidebar act={page} onNav={onNav} col={col} wallet={wallet ?? null} onHome={onHome} />
      <div
        className="dashboard-main"
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          overflow: "auto",
          minWidth: 0,
          marginLeft: isMobile ? 0 : col ? 64 : 218,
          transition: "margin-left 0.3s",
        }}
      >
        <TopBar
          page={page}
          onToggle={onToggle}
          wallet={wallet ?? null}
          onHome={onHome}
          isMobile={isMobile}
        />
        <div style={{ flex: 1, overflowY: "auto", overflowX: "hidden" }}>
          {renderPage(page, () => setPage("liquidity"))}
        </div>
      </div>
      <nav className="dashboard-bottom-nav" aria-label="Main navigation">
        {PAGES.map((p) => (
          <button
            key={p.id}
            type="button"
            className={page === p.id ? "act" : ""}
            onClick={() => setPage(p.id)}
          >
            <span className="nav-ico">{p.i}</span>
            <span>{p.l}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}
