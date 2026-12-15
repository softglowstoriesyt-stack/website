// Adds a Content-Security-Policy <meta> to every built page.
// GitHub Pages cannot send custom headers, so the policy lives in the HTML.
// Inline scripts are allowed by their exact SHA-256 hash, page by page.
// frame-ancestors, report-uri and sandbox are ignored in <meta>, so they are not used.
import { readFileSync, writeFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { createHash } from "node:crypto";

const dist = new URL("../dist", import.meta.url).pathname;

const base = {
  "default-src": ["'self'"],
  "script-src": [
    "'self'",
    "https://gc.zgo.at",
    "https://www.youtube.com",
    "https://www.google.com/recaptcha/",
    "https://www.gstatic.com/recaptcha/",
  ],
  "style-src": ["'self'", "'unsafe-inline'"],
  "img-src": ["'self'", "data:", "https://i.ytimg.com", "https://softglowstories.goatcounter.com", "https://www.gstatic.com/recaptcha/"],
  "font-src": ["'self'"],
  "connect-src": ["'self'", "https://softglowstories.goatcounter.com", "https://assets.mailerlite.com"],
  "frame-src": [
    "https://www.youtube-nocookie.com",
    "https://www.youtube.com",
    "https://www.google.com/recaptcha/",
    "https://recaptcha.google.com/recaptcha/",
  ],
  "media-src": ["'self'"],
  "manifest-src": ["'self'"],
  "worker-src": ["'self'"],
  "form-action": ["'self'", "https://assets.mailerlite.com"],
  "base-uri": ["'self'"],
  "object-src": ["'none'"],
  "upgrade-insecure-requests": [],
};

const SCRIPT_RE = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
const DATA_TYPES = /type\s*=\s*["']?(application\/(ld\+)?json|text\/plain)/i;

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const file = join(dir, name);
    if (statSync(file).isDirectory()) walk(file, out);
    else if (name.endsWith(".html")) out.push(file);
  }
  return out;
}

let pages = 0;
let hashes = 0;
for (const file of walk(dist)) {
  let html = readFileSync(file, "utf8");
  if (html.includes('http-equiv="Content-Security-Policy"')) continue;
  const pageHashes = new Set();
  for (const match of html.matchAll(SCRIPT_RE)) {
    const [, attrs, body] = match;
    if (/\bsrc\s*=/.test(attrs) || DATA_TYPES.test(attrs) || body.length === 0) continue;
    pageHashes.add(`'sha256-${createHash("sha256").update(body, "utf8").digest("base64")}'`);
  }
  const directives = { ...base, "script-src": [...base["script-src"], ...pageHashes] };
  const policy = Object.entries(directives)
    .map(([key, values]) => [key, ...values].join(" "))
    .join("; ");
  const tag = `<meta http-equiv="Content-Security-Policy" content="${policy}">`;
  const anchor = html.match(/<meta charset="utf-8"\s*\/?>/i);
  if (anchor) {
    html = html.replace(anchor[0], `${anchor[0]}${tag}`);
  } else if (/<head[^>]*>/i.test(html)) {
    html = html.replace(/<head[^>]*>/i, (head) => `${head}${tag}`);
  } else {
    continue; // not a full page (fragments are left alone)
  }
  writeFileSync(file, html);
  pages += 1;
  hashes += pageHashes.size;
}
console.log(`CSP meta added to ${pages} pages (${hashes} inline script hashes).`);
