"use client";

import AmmSwapPage from "./SwapPage.amm";

interface SwapPageProps {
  prefillSymbol?: string;
}

export default function SwapPage({ prefillSymbol }: SwapPageProps) {
  return (
    <div className="pumpfeed-embed">
      <div className="page-wrap">
        <div className="page-header">
          <h2 className="page-title">
            Swap <span>Terminal</span>
          </h2>
          <p className="page-sub">
            Jupiter-routed best execution across Solana DEXs.
            {prefillSymbol ? ` · Selected: $${prefillSymbol}` : ""}
          </p>
        </div>
      </div>
      <AmmSwapPage />
    </div>
  );
}
