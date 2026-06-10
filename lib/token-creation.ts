export interface TokenCreationParams {
  name: string;
  symbol: string;
  description?: string;
  decimals: number;
  totalSupply: number;
  revokeMintAuthority: boolean;
  revokeFreezeAuthority: boolean;
  revokeUpdateAuthority?: boolean;
  website?: string;
  twitter?: string;
  telegram?: string;
  discord?: string;
  imageUri?: string;
  creatorWebsite?: string;
  creatorName?: string;
}

export interface TokenCreationResult {
  mintAddress: string;
  signature: string;
}
