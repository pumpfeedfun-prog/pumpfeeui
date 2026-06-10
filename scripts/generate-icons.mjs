/**
 * Generates PNG icons and OG image from PumpFeed brand SVG.
 * Run: node scripts/generate-icons.mjs
 */
import sharp from "sharp";
import { readFileSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");
const svgPath = join(root, "public", "icon.svg");
const logoPath = join(root, "public", "logo.svg");
const svg = readFileSync(svgPath);
const logoSvg = readFileSync(logoPath);

const iconOutputs = [
  { size: 32, path: join(root, "app", "icon.png") },
  { size: 180, path: join(root, "app", "apple-icon.png") },
  { size: 180, path: join(root, "public", "apple-icon.png") },
  { size: 192, path: join(root, "public", "icon-192.png") },
  { size: 512, path: join(root, "public", "icon-512.png") },
];

for (const { size, path } of iconOutputs) {
  await sharp(svg).resize(size, size).png().toFile(path);
  console.log(`Wrote ${path} (${size}x${size})`);
}

// OG social preview: black canvas + centered logo
const ogWidth = 1200;
const ogHeight = 630;
const logoPng = await sharp(logoSvg).resize(520, 114).png().toBuffer();
const markPng = await sharp(svg).resize(160, 160).png().toBuffer();

await sharp({
  create: {
    width: ogWidth,
    height: ogHeight,
    channels: 4,
    background: { r: 0, g: 0, b: 0, alpha: 1 },
  },
})
  .composite([
    { input: markPng, top: Math.round(ogHeight / 2 - 120), left: Math.round(ogWidth / 2 - 80) },
    { input: logoPng, top: Math.round(ogHeight / 2 + 60), left: Math.round(ogWidth / 2 - 260) },
  ])
  .png()
  .toFile(join(root, "public", "og-image.png"));

console.log("Wrote public/og-image.png (1200x630)");
