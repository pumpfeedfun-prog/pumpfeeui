export type PageId =
  | "feed"
  | "forge"
  | "meteora"
  | "swap"
  | "portfolio"
  | "surge"
  | "academy";

export const MAIN_PAGES: { id: PageId; label: string; short: string }[] = [
  { id: "feed", label: "The Feed", short: "Feed" },
  { id: "forge", label: "Token Forge", short: "Forge" },
  { id: "meteora", label: "Meteora Engine", short: "Meteora" },
  { id: "swap", label: "Swap Terminal", short: "Swap" },
  { id: "portfolio", label: "Portfolio", short: "Portfolio" },
  { id: "surge", label: "Surge Engine", short: "Surge" },
];

export const MOBILE_BOTTOM_PAGES: PageId[] = ["feed", "forge", "meteora", "swap"];

export const DRAWER_PAGES: { id: PageId; label: string }[] = [
  { id: "portfolio", label: "Portfolio" },
  { id: "surge", label: "Surge Engine" },
  { id: "academy", label: "Academy" },
];
