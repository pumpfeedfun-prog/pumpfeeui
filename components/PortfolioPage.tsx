"use client";

import type { PageId } from "@/lib/pages";
import PortfolioEngine from "./PortfolioPage.amm";

interface PortfolioPageProps {
  onNavigate: (id: PageId) => void;
}

export default function PortfolioPage({ onNavigate }: PortfolioPageProps) {
  return (
    <div className="pumpfeed-embed">
      <div className="page-wrap wide">
        <div className="page-header">
          <h2 className="page-title">
            Portfolio <span>Dashboard</span>
          </h2>
          <p className="page-sub">Live holdings, LP positions, and forged tokens.</p>
        </div>
      </div>
      <PortfolioEngine onNavigateToLiquidity={() => onNavigate("meteora")} />
    </div>
  );
}
