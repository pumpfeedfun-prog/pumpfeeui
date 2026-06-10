export interface PoolData {
  poolAddress: string;
  positionNftMint?: string;
  baseTokenMint: string;
  quoteTokenMint: string;
  createdAt: number;
  /**
   * Optional high-level liquidity status for this pool from the creator's perspective.
   * Examples: "active", "burned", "burn_earn", "removed".
   */
  status?: string;
  /**
   * Optional human-readable description of the last liquidity action.
   */
  lastAction?: string;
}

const POOL_MEMORY_KEY = "pumpfeed_pool_memory";
const LAST_CREATED_POOL_KEY = "pumpfeed_last_created_pool";

export function savePoolData(data: PoolData): void {
  try {
    const existing = getPoolMemory();
    const updated = {
      ...existing,
      [data.poolAddress]: {
        ...data,
        createdAt: data.createdAt || Date.now(),
      },
    };
    localStorage.setItem(POOL_MEMORY_KEY, JSON.stringify(updated));
    localStorage.setItem(LAST_CREATED_POOL_KEY, data.poolAddress);
  } catch (e) {
    console.error("Error saving pool data:", e);
  }
}

export function getPoolData(poolAddress: string): PoolData | null {
  const memory = getPoolMemory();
  return memory[poolAddress] || null;
}

export function getPoolMemory(): Record<string, PoolData> {
  try {
    const stored = localStorage.getItem(POOL_MEMORY_KEY);
    if (!stored) return {};
    return JSON.parse(stored);
  } catch {
    return {};
  }
}

export function getLastCreatedPool(): string | null {
  try {
    return localStorage.getItem(LAST_CREATED_POOL_KEY);
  } catch {
    return null;
  }
}

export function getPoolsByBaseToken(baseTokenMint: string): PoolData[] {
  const memory = getPoolMemory();
  return Object.values(memory).filter((p) => p.baseTokenMint === baseTokenMint);
}

export function updatePoolData(poolAddress: string, updates: Partial<PoolData>): void {
  const existing = getPoolData(poolAddress);
  if (existing) savePoolData({ ...existing, ...updates, poolAddress });
}

export function clearPoolMemory(): void {
  localStorage.removeItem(POOL_MEMORY_KEY);
  localStorage.removeItem(LAST_CREATED_POOL_KEY);
}

export function removePoolData(poolAddress: string): void {
  const memory = getPoolMemory();
  delete memory[poolAddress];
  localStorage.setItem(POOL_MEMORY_KEY, JSON.stringify(memory));
  if (getLastCreatedPool() === poolAddress) localStorage.removeItem(LAST_CREATED_POOL_KEY);
}
