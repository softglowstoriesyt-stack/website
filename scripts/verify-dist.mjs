import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";

const root = new URL("..", import.meta.url).pathname;
const dist = join(root, "dist");
const episodes = JSON.parse(readFileSync(join(root, "src/data/episodes.json"), "utf8"));

const cname = readFileSync(join(dist, "CNAME"), "utf8").trim();
if (cname !== "softglowstories.com") {
  throw new Error(`CNAME is ${JSON.stringify(cname)}, expected softglowstories.com`);
}

const robots = readFileSync(join(dist, "robots.txt"), "utf8");
if (!robots.includes("Sitemap: https://softglowstories.com/sitemap-index.xml")) {
  throw new Error("robots.txt is missing the sitemap line");
}
if (!robots.includes("Sitemap: https://softglowstories.com/video-sitemap.xml")) {
  throw new Error("robots.txt is missing the video sitemap");
}
if (!robots.includes("Disallow: /notes/a-lamp-and-the-rain")) {
  throw new Error("robots.txt should hide the draft note");
}

const sitemapFiles = ["sitemap-index.xml", "sitemap-0.xml"].map((name) => join(dist, name));
const sitemap = sitemapFiles
  .filter((file) => existsSync(file))
  .map((file) => readFileSync(file, "utf8"))
  .join("\n");
if (!sitemap.includes("softglowstories.com")) throw new Error("sitemap missing");
if (sitemap.includes("a-lamp-and-the-rain")) throw new Error("draft note leaked into the sitemap");

for (const episode of episodes) {
  const file = join(dist, "nights", episode.slug, "index.html");
  if (!existsSync(file)) throw new Error(`Missing page for ${episode.slug}`);
  const html = readFileSync(file, "utf8");
  if (html.includes("<iframe")) throw new Error(`${episode.slug} includes an iframe before click`);
  if (!html.includes(episode.youtubeId)) throw new Error(`${episode.slug} lost its video id`);
  if (!html.includes("application/ld+json")) throw new Error(`${episode.slug} is missing JSON-LD`);
}

const videoSitemap = readFileSync(join(dist, "video-sitemap.xml"), "utf8");
if (!videoSitemap.includes("<video:video>")) throw new Error("video sitemap has no videos");
if (!videoSitemap.includes("yLX3ItEvvVo")) throw new Error("video sitemap is missing tonight");
if ((videoSitemap.match(/<video:video>/g) || []).length !== episodes.length) {
  throw new Error("video sitemap count does not match the catalogue");
}

if (!existsSync(join(dist, "start/index.html"))) throw new Error("Missing Start here");
const start = readFileSync(join(dist, "start/index.html"), "utf8");
if (!start.includes("id=\"faq\"") && !start.includes("id='faq'")) throw new Error("Start here is missing the FAQ");
if (start.includes("FAQPage")) throw new Error("FAQ schema should not be emitted");

const banned = ["for adults", "grown-ups", "grown ups", "AI-free", "insomnia"];
const htmlFiles = [join(dist, "index.html"), join(dist, "about/index.html"), join(dist, "start/index.html")];
for (const file of htmlFiles) {
  const html = readFileSync(file, "utf8").toLowerCase();
  for (const phrase of banned) {
    if (html.includes(phrase.toLowerCase())) throw new Error(`${file} contains “${phrase}”`);
  }
}

const home = readFileSync(join(dist, "index.html"), "utf8");
if (!home.includes("yLX3ItEvvVo")) throw new Error("Homepage is missing tonight's story");
if (!home.includes("PodcastSeries")) throw new Error("Homepage is missing PodcastSeries JSON-LD");
if (home.includes("<iframe")) throw new Error("Homepage embed should wait for a click");
if (home.includes("astro-dev-toolbar")) throw new Error("Dev toolbar leaked into the production homepage");
const builtJs = readFileSync(join(dist, "index.html"), "utf8");
if (builtJs.includes("astro-dev-toolbar")) throw new Error("Dev toolbar leaked into production");

const draft = readFileSync(join(dist, "notes/a-lamp-and-the-rain/index.html"), "utf8");
if (!draft.includes("noindex")) throw new Error("Draft note should be noindex");

console.log(`Dist ok: ${episodes.length} episode pages, no eager iframes, draft kept out of the sitemap.`);
