/** Client-safe Reown / WalletConnect project ID helpers. */

export function getReownProjectId(): string {
  return process.env.NEXT_PUBLIC_REOWN_PROJECT_ID?.trim() || "";
}

export function isLikelyJupiterApiKey(value: string): boolean {
  return value.startsWith("jup_");
}

export function isValidReownProjectId(value: string): boolean {
  if (!value) return false;
  if (isLikelyJupiterApiKey(value)) return false;
  return /^[a-f0-9]{32}$/i.test(value);
}

export function getReownProjectIdIssue(): string | null {
  const projectId = getReownProjectId();
  if (!projectId) {
    return "NEXT_PUBLIC_REOWN_PROJECT_ID is missing. Create a project at https://cloud.reown.com and add the ID to .env.local.";
  }
  if (isLikelyJupiterApiKey(projectId)) {
    return "NEXT_PUBLIC_REOWN_PROJECT_ID is set to a Jupiter API key (jup_*). Move that value to JUPITER_API_KEY and use a Reown project ID from https://cloud.reown.com instead.";
  }
  if (!isValidReownProjectId(projectId)) {
    return "NEXT_PUBLIC_REOWN_PROJECT_ID does not look like a valid Reown project ID (expected 32-character hex). Check https://cloud.reown.com.";
  }
  return null;
}
