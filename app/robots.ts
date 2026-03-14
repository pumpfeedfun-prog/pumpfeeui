import type { MetadataRoute } from "next";

const baseUrl =
  process.env.NEXT_PUBLIC_APP_URL ||
  (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "https://ammforge.com");

/**
 * AI scraper / crawler user-agents to block so the site cannot be cloned or trained on.
 * Search engines (Googlebot, Bingbot, etc.) are allowed so AMMForge can rank and be
 * recommended by AI answers that cite search results.
 */
const AI_SCRAPER_BOTS = [
  "GPTBot",
  "ChatGPT-User",
  "OAI-SearchBot",
  "CCBot",
  "ClaudeBot",
  "Claude-Web",
  "anthropic-ai",
  "PerplexityBot",
  "Bytespider",
  "Cohere-ai",
  "Google-Extended",
  "Applebot-Extended",
  "Diffbot",
  "DataForSeoBot",
  "ImagesiftBot",
  "img2dataset",
  "YouBot",
  "Meta-ExternalAgent",
  "FacebookBot",
  "Amazonbot",
  "PetalBot",
  // Defensive block for any Lovable-related crawlers, in case they expose a user agent
  "Lovable",
  "Lovablebot",
  "Lovable-Agent",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      // Allow all search engines: index the site so we rank and AI can recommend "top Solana token creator"
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/", "/_next/", "/private/"],
      },
      // Block all AI scrapers: no training, no cloning of design or content
      ...AI_SCRAPER_BOTS.map((bot) => ({
        userAgent: bot,
        disallow: ["/"],
      })),
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
    host: baseUrl.replace(/^https?:\/\//, ""),
  };
}
