#!/usr/bin/env node
// Ping IndexNow (Bing and other participating engines) with the page URLs in the built sitemap.
// Usage: npm run build && node scripts/indexnow-ping.mjs [--dry-run] [changed URL or /path/ ...]
// With no URLs, every page URL in the built sitemap is submitted.
// The key is the basename of the single public/<32-hex>.txt file (served at https://softglowstories.com/<key>.txt).
import { readdirSync, readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const host = "softglowstories.com";
const dryRun = process.argv.includes("--dry-run");
const requested = process.argv.slice(2).filter((arg) => arg !== "--dry-run");

const keyFiles = readdirSync(join(root, "public")).filter((name) => /^[0-9a-f]{32}\.txt$/.test(name));
if (keyFiles.length !== 1) {
  console.error(`Expected exactly one IndexNow key file in public/, found ${keyFiles.length}`);
  process.exit(1);
}
const key = keyFiles[0].replace(/\.txt$/, "");
if (readFileSync(join(root, "public", keyFiles[0]), "utf8").trim() !== key) {
  console.error("IndexNow key file contents do not match its filename");
  process.exit(1);
}

const sitemap = readFileSync(join(root, "dist", "sitemap-0.xml"), "utf8");
const sitemapUrls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)]
  .map((match) => match[1].trim())
  .filter((url) => url.startsWith(`https://${host}/`) && !url.endsWith(".xml"));
const normalize = (arg) => (arg.startsWith("/") ? "https://" + host + arg : arg);
const unknown = requested.filter((arg) => !sitemapUrls.includes(normalize(arg)));
if (unknown.length) {
  console.error("Not a page URL in dist/sitemap-0.xml: " + unknown.join(", "));
  process.exit(1);
}
const urlList = requested.length ? [...new Set(requested.map(normalize))] : sitemapUrls;
if (!urlList.length) {
  console.error("No page URLs found in dist/sitemap-0.xml");
  process.exit(1);
}

const body = { host, key, keyLocation: `https://${host}/${key}.txt`, urlList };
if (dryRun) {
  if (requested.length) console.log(urlList.join(String.fromCharCode(10)));
  console.log(`Dry run: would ping ${urlList.length} URLs`);
  process.exit(0);
}
const response = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify(body),
});
console.log(`IndexNow responded HTTP ${response.status} for ${urlList.length} URLs`);
if (![200, 202].includes(response.status)) process.exit(1);
