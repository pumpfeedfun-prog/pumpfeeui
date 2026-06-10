import { clearTokenMemory } from "@/lib/token-memory";
import { clearPoolMemory } from "@/lib/pool-memory";

const MANAGE_TOKEN_KEY = "pumpfeed_manage_token";

/**
 * Clears PumpFeed local memory (token cache, pool cache, manage-token state).
 * Does not clear network preference (pumpfeed_network).
 * Triggered by Ctrl+Shift+S.
 */
export function clearLocalMemory(): void {
  if (typeof window === "undefined") return;
  try {
    clearTokenMemory();
    clearPoolMemory();
    window.localStorage.removeItem(MANAGE_TOKEN_KEY);
  } catch (e) {
    console.error("clearLocalMemory:", e);
  }
}
