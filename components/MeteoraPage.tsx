"use client";

import LiquidityPage from "./LiquidityPage";

export default function MeteoraPage() {
  return (
    <div className="pumpfeed-embed">
      <div className="page-wrap wide" style={{ paddingBottom: 24 }}>
        <div className="page-header">
          <h2 className="page-title">
            Meteora <span>Engine</span>
          </h2>
          <p className="page-sub">DAMM V2 dynamic liquidity management and LP burn dashboard.</p>
        </div>
      </div>
      <LiquidityPage />
    </div>
  );
}
