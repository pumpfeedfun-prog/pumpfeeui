const GA_MEASUREMENT_ID = "G-QDGMCYKD8P";

declare global {
  interface Window {
    gtag?: (command: string, ...args: unknown[]) => void;
    dataLayer?: unknown[];
  }
}

function gtagSafe(command: string, ...rest: unknown[]): void {
  if (typeof window !== "undefined" && typeof window.gtag === "function") {
    try {
      (window.gtag as (c: string, ...a: unknown[]) => void)(command, ...rest);
    } catch {
      // ignore
    }
  }
}

export function initAnalytics(): void {
  gtagSafe("config", GA_MEASUREMENT_ID);
}

export function trackPageView(path: string, title?: string): void {
  gtagSafe("event", "page_view", {
    page_path: path,
    page_title: title ?? document.title,
  });
}

export function trackTabChange(tab: string): void {
  gtagSafe("event", "tab_change", { tab });
}

export function trackWalletConnect(): void {
  gtagSafe("event", "wallet_connect");
}

export function trackWalletDisconnect(): void {
  gtagSafe("event", "wallet_disconnect");
}

export function trackTokenCreationStart(): void {
  gtagSafe("event", "token_creation_start");
}

export function trackTokenCreationComplete(): void {
  gtagSafe("event", "token_creation_complete");
}

export function trackTokenCreationError(err: string): void {
  gtagSafe("event", "token_creation_error", { error_message: err });
}

export function trackSwapStart(): void {
  gtagSafe("event", "swap_start");
}

export function trackSwapComplete(): void {
  gtagSafe("event", "swap_complete");
}

export function trackSwapError(err: string): void {
  gtagSafe("event", "swap_error", { error_message: err });
}

export function trackLiquidityPoolInitialize(): void {
  gtagSafe("event", "liquidity_pool_initialize");
}

export function trackLiquidityAdd(): void {
  gtagSafe("event", "liquidity_add");
}

export function trackLiquidityRemove(): void {
  gtagSafe("event", "liquidity_remove");
}

export function trackLiquidityLock(): void {
  gtagSafe("event", "liquidity_lock");
}

export function trackLiquidityClaim(): void {
  gtagSafe("event", "liquidity_claim");
}

export function trackLiquidityBurn(): void {
  gtagSafe("event", "liquidity_burn");
}

export function trackCustomEvent(name: string, params?: Record<string, unknown>): void {
  gtagSafe("event", name, params);
}
