export interface TokenData {
  mintAddress: string;
  image?: string;
  name?: string;
  symbol?: string;
  description?: string;
  createdAt: number;
}

const TOKEN_MEMORY_KEY = "pumpfeed_token_memory";
const LAST_CREATED_MINT_KEY = "pumpfeed_last_created_mint";

export function saveTokenData(data: TokenData): void {
  try {
    const existing = getTokenMemory();
    const updated = {
      ...existing,
      [data.mintAddress]: {
        ...data,
        createdAt: data.createdAt || Date.now(),
      },
    };
    localStorage.setItem(TOKEN_MEMORY_KEY, JSON.stringify(updated));
    localStorage.setItem(LAST_CREATED_MINT_KEY, data.mintAddress);
  } catch (e) {
    console.error("Error saving token data:", e);
  }
}

export function getTokenData(mintAddress: string): TokenData | null {
  const memory = getTokenMemory();
  return memory[mintAddress] || null;
}

export function getTokenMemory(): Record<string, TokenData> {
  try {
    const stored = localStorage.getItem(TOKEN_MEMORY_KEY);
    if (!stored) return {};
    return JSON.parse(stored);
  } catch {
    return {};
  }
}

export function getLastCreatedMint(): string | null {
  try {
    return localStorage.getItem(LAST_CREATED_MINT_KEY);
  } catch {
    return null;
  }
}

export function updateTokenData(mintAddress: string, updates: Partial<TokenData>): void {
  const existing = getTokenData(mintAddress);
  if (existing) {
    saveTokenData({ ...existing, ...updates, mintAddress });
  }
}

export function clearTokenMemory(): void {
  localStorage.removeItem(TOKEN_MEMORY_KEY);
  localStorage.removeItem(LAST_CREATED_MINT_KEY);
}

export function removeTokenData(mintAddress: string): void {
  const memory = getTokenMemory();
  delete memory[mintAddress];
  localStorage.setItem(TOKEN_MEMORY_KEY, JSON.stringify(memory));
  if (getLastCreatedMint() === mintAddress) {
    localStorage.removeItem(LAST_CREATED_MINT_KEY);
  }
}
