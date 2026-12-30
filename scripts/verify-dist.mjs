import { readFileSync, existsSync, readdirSync, statSync } from "node:fs";
import { join, extname } from "node:path";

const root = new URL("..", import.meta.url).pathname;
const dist = join(root, "dist");
const episodes = JSON.parse(readFileSync(join(root, "src/data/episodes.json"), "utf8"));

const cname = readFileSync(join(dist, "CNAME"), "utf8").trim();
if (cname !== "softglowstories.com") {
  throw new Error(`CNAME is ${JSON.stringify(cname)}, expected softglowstories.com`);
}
if (!existsSync(join(dist, ".nojekyll"))) throw new Error("dist is missing .nojekyll");

const robots = readFileSync(join(dist, "robots.txt"), "utf8");
if (!robots.includes("Sitemap: https://softglowstories.com/sitemap-index.xml")) {
  throw new Error("robots.txt is missing the sitemap line");
}
if (!robots.includes("Sitemap: https://softglowstories.com/video-sitemap.xml")) {
  throw new Error("robots.txt is missing the video sitemap");
}
const notes = JSON.parse(readFileSync(join(root, "src/data/notes.json"), "utf8"));
for (const note of notes) {
  const hidden = robots.includes(`Disallow: /notes/${note.slug}`);
  if (note.draft && !hidden) throw new Error(`robots.txt should hide the draft note ${note.slug}`);
  if (!note.draft && hidden) throw new Error(`robots.txt hides the published note ${note.slug}`);
}

const sitemapFiles = ["sitemap-index.xml", "sitemap-0.xml"].map((name) => join(dist, name));
const sitemap = sitemapFiles
  .filter((file) => existsSync(file))
  .map((file) => readFileSync(file, "utf8"))
  .join("\n");
if (!sitemap.includes("softglowstories.com")) throw new Error("sitemap missing");
for (const note of notes) {
  const listed = sitemap.includes(`softglowstories.com/notes/${note.slug}/`);
  if (note.draft && listed) throw new Error(`draft note ${note.slug} leaked into the sitemap`);
  if (!note.draft && !listed) throw new Error(`published note ${note.slug} is missing from the sitemap`);
}
if (!sitemap.includes("softglowstories.com/notes/</loc>")) throw new Error("sleep notes index is missing from the sitemap");

for (const episode of episodes.filter((episode) => episode.public !== false)) {
  const file = join(dist, "nights", episode.slug, "index.html");
  if (!existsSync(file)) throw new Error(`Missing page for ${episode.slug}`);
  const html = readFileSync(file, "utf8");
  if (episode.kind !== "short" && !html.includes("<iframe")) throw new Error(`${episode.slug} is missing its embed`);
  if (html.includes("autoplay=1")) throw new Error(`${episode.slug} autoplays`);
  if (!html.includes(episode.youtubeId)) throw new Error(`${episode.slug} lost its video id`);
  if (!html.includes("application/ld+json")) throw new Error(`${episode.slug} is missing JSON-LD`);
}

const videoSitemap = readFileSync(join(dist, "video-sitemap.xml"), "utf8");
if (!videoSitemap.includes("<video:video>")) throw new Error("video sitemap has no videos");
const newestNight = episodes
  .filter((episode) => episode.kind === "night" && episode.public !== false)
  .sort((a, b) => (a.published < b.published ? 1 : a.published > b.published ? -1 : (b.night ?? 0) - (a.night ?? 0)))[0];
if (!videoSitemap.includes(newestNight.youtubeId)) throw new Error("video sitemap is missing tonight");
if ((videoSitemap.match(/<video:video>/g) || []).length !== episodes.filter((episode) => episode.public !== false).length) {
  throw new Error("video sitemap count does not match the catalogue");
}

if (!existsSync(join(dist, "start/index.html"))) throw new Error("Missing Start here");
const start = readFileSync(join(dist, "start/index.html"), "utf8");
if (!start.includes("id=\"faq\"") && !start.includes("id='faq'")) throw new Error("Start here is missing the FAQ");
if (start.includes("FAQPage")) throw new Error("FAQ schema should not be emitted");
if (!start.includes("AI-narrated by Arthur Keel")) throw new Error("Start here is missing the narrator line");
if (!start.includes("exeter-bookshop") || !start.includes("edinburgh-mail-at-berwick") || !start.includes("rye-tea-room")) {
  throw new Error("Start here is missing the three featured nights");
}

if (!existsSync(join(dist, "advent/index.html"))) throw new Error("Missing December doors");
const advent = readFileSync(join(dist, "advent/index.html"), "utf8");
if (!advent.includes("data-advent-day=\"24\"")) throw new Error("Advent is missing a door");
if (!advent.includes("/nights/rye-tea-room/")) throw new Error("Advent did not open 1 December");

const rye = readFileSync(join(dist, "nights/rye-tea-room/index.html"), "utf8");
if (!rye.includes("The Rye Tea Room on a December Night | Rainy Sleep Story")) throw new Error("Rye title is not the script title");
if (!rye.includes("PodcastEpisode")) throw new Error("Rye is missing PodcastEpisode schema");
if (!rye.includes("BreadcrumbList")) throw new Error("Rye is missing breadcrumbs");
if (!rye.includes("Comment on YouTube")) throw new Error("Comment link was not renamed");
if (!rye.includes("rel=\"canonical\"")) throw new Error("Night page is missing a canonical URL");
if (!rye.includes("&amp;t=") && !rye.includes("&t=")) throw new Error("Chapters are missing YouTube timestamps");

const banned = ["for adults", "grown-ups", "grown ups", "AI-free", "insomnia", "no ads", " adults"];
const brandTitle = "Soft Glow Stories | Rainy Victorian Sleep Stories";
const htmlFiles = [join(dist, "index.html"), join(dist, "about/index.html"), join(dist, "start/index.html")];
for (const file of htmlFiles) {
  const html = readFileSync(file, "utf8").replaceAll(brandTitle, "").toLowerCase();
  for (const phrase of banned) {
    if (html.includes(phrase.toLowerCase())) throw new Error(`${file} contains “${phrase}”`);
  }
}

const nights = episodes.filter((episode) => episode.kind === "night" && episode.public !== false);
const tonight = [...nights].sort((a, b) => (a.published < b.published ? 1 : a.published > b.published ? -1 : (b.night ?? 0) - (a.night ?? 0)))[0];
const home = readFileSync(join(dist, "index.html"), "utf8");
if (!home.includes(`<title>${brandTitle}</title>`)) {
  throw new Error("Homepage title should be the brand title");
}
if (!home.includes(`property="og:title" content="${brandTitle}"`)) {
  throw new Error("Homepage og:title should match the brand title");
}
if (!home.includes(`name="twitter:title" content="${brandTitle}"`)) {
  throw new Error("Homepage twitter:title should match the brand title");
}
if ((home.match(/<title>[^<]*Chester/) || []).length) throw new Error("Homepage title still names tonight's story");
if (!home.includes(tonight.youtubeId)) throw new Error("Homepage is missing tonight's story");
if (!home.includes("sub_confirmation=1")) throw new Error("Homepage is missing Subscribe on YouTube");
if (!home.includes("Sleep story with")) throw new Error("Homepage is missing the keyword line");
if (!home.includes("softglowstories.goatcounter.com/count")) throw new Error("GoatCounter tag missing from homepage");
if (home.includes("Stop before the end")) throw new Error("Old timer label is still on the homepage");
if (!home.includes("Stop when the story ends")) throw new Error("Homepage timer was not renamed");
if (!home.includes("PodcastSeries")) throw new Error("Homepage is missing PodcastSeries JSON-LD");
if (!home.includes("\"@type\":\"WebSite\"") && !home.includes('"@type": "WebSite"')) throw new Error("Homepage is missing WebSite JSON-LD");
if (!home.includes("<iframe")) throw new Error("Homepage embed should be in the HTML");
if (home.includes("autoplay=1")) throw new Error("Homepage autoplays");
if (tonight.youtubeId !== newestNight.youtubeId) throw new Error(`Tonight is ${tonight.id}, expected ${newestNight.id}`);
if (home.includes("astro-dev-toolbar")) throw new Error("Dev toolbar leaked into the production homepage");
const builtJs = readFileSync(join(dist, "index.html"), "utf8");
if (builtJs.includes("astro-dev-toolbar")) throw new Error("Dev toolbar leaked into production");

for (const note of notes) {
  const html = readFileSync(join(dist, "notes", note.slug, "index.html"), "utf8");
  if (note.draft && !html.includes("noindex")) throw new Error(`Draft note ${note.slug} should be noindex`);
  if (!note.draft && html.includes("noindex")) throw new Error(`Published note ${note.slug} should be indexable`);
  if (!note.draft && !html.includes('"@type":"BlogPosting"')) throw new Error(`Published note ${note.slug} is missing BlogPosting JSON-LD`);
}
const notesIndex = readFileSync(join(dist, "notes/index.html"), "utf8");
if (notesIndex.includes("still being written")) throw new Error("Sleep notes index still shows the empty placeholder");

const imageRoot = join(root, "public", "images");
const videoExt = new Set([".mp4", ".webm", ".mov", ".mkv"]);
const imageExt = new Set([".jpg", ".jpeg", ".png", ".webp", ".avif", ".gif"]);
function walkImages(dir) {
  for (const name of readdirSync(dir)) {
    const file = join(dir, name);
    if (statSync(file).isDirectory()) {
      walkImages(file);
      continue;
    }
    const ext = extname(name).toLowerCase();
    if (videoExt.has(ext)) throw new Error(`Video in the repo: ${file}`);
    if (imageExt.has(ext) && statSync(file).size > 200 * 1024) throw new Error(`${file} is over 200 KB`);
  }
}
walkImages(imageRoot);

const configSrc = readFileSync(join(root, "src/config.ts"), "utf8");
const slugBlock = configSrc.match(/START_HERE_SLUGS\s*=\s*\[([\s\S]*?)\]/);
if (!slugBlock) throw new Error("START_HERE_SLUGS is missing from config");
const startKeys = [...slugBlock[1].matchAll(/"([^"]+)"/g)].map((match) => match[1]);
if (startKeys.length < 1) throw new Error("START_HERE_SLUGS is empty");
const startSection = home.split('id="start-here"')[1]?.split("</section>")[0] ?? "";
if (!startSection) throw new Error("Homepage is missing the start-here section");
let startPos = -1;
for (const key of startKeys) {
  const episode = episodes.find((item) => item.slug === key || item.id === key);
  if (!episode) throw new Error(`START_HERE slug missing: ${key}`);
  const at = startSection.indexOf(`/nights/${episode.slug}/`);
  if (at < 0 || at < startPos) throw new Error(`Start here is missing ${episode.slug} in order`);
  startPos = at;
}

const guidePaths = ["/guides/", "/guides/rain-sounds-for-sleep/", "/guides/calm-bedtime-stories/", "/guides/rain-sounds/", "/guides/wind-down/", "/guides/a-sleep-story/"];
for (const path of guidePaths) {
  if (!sitemap.includes(`https://softglowstories.com${path}`)) throw new Error(`sitemap missing ${path}`);
  const file = join(dist, path, "index.html");
  if (!existsSync(file)) throw new Error(`Missing ${path}`);
}
for (const path of guidePaths.slice(1)) {
  const html = readFileSync(join(dist, path, "index.html"), "utf8");
  if (!html.includes('rel="canonical"')) throw new Error(`${path} is missing a canonical URL`);
  if (!html.includes('"@type":"Article"') && !html.includes('"@type": "Article"')) throw new Error(`${path} is missing Article schema`);
  if (!html.includes("Subscribe for the next quiet night")) throw new Error(`${path} is missing the subscribe button`);
  const body = html.split('data-guide-body')[1]?.split("</div>")[0] ?? "";
  const words = body.replace(/<[^>]+>/g, " ").replace(/&[a-z]+;/g, " ").split(/\s+/).filter(Boolean);
  const maxWords = {
    "/guides/calm-bedtime-stories/": 2500, // the page holds complete stories to read in bed
    "/guides/rain-sounds/": 1600,
    "/guides/a-sleep-story/": 1600,
  }[path] ?? 1250;
  if (words.length < 600 || words.length > maxWords) throw new Error(`${path} is ${words.length} words, expected 600–${maxWords}`);
}

const chester = readFileSync(join(dist, "nights/chester-rows-tavern/index.html"), "utf8");
const subscribeCount = chester.split("Subscribe for the next quiet night").length - 1;
if (subscribeCount < 2) throw new Error("A night page should offer the subscribe button twice");
if (!chester.includes('target="_blank"') || !chester.includes("noopener")) throw new Error("Subscribe button should open in a new tab");
const about = readFileSync(join(dist, "about/index.html"), "utf8");
if (!about.includes("Subscribe for the next quiet night")) throw new Error("About is missing the subscribe button");
if (!home.includes("data-signup")) throw new Error("Footer email signup form is missing from the homepage");
if ((home.match(/<form[^>]*data-signup/g) || []).length !== 1) throw new Error("Homepage should have exactly one email signup form");
const ryeForms = (rye.match(/<form[^>]*data-signup/g) || []).length;
if (ryeForms !== 1) throw new Error(`A night page should have exactly one email signup form, found ${ryeForms}`);
if (!rye.includes("All nights playlist")) throw new Error("Night page is missing the All nights playlist link");
if (rye.includes(">PLLYtElnQfH1Q<")) throw new Error("Night page still shows the raw playlist id");

// Security: every page carries the meta CSP, GoatCounter is pinned with SRI, security.txt is present.
for (const file of [join(dist, "index.html"), join(dist, "guides/rain-sounds-for-sleep/index.html"), rye]) {
  const html = file.startsWith("<") ? file : readFileSync(file, "utf8");
  if (!html.includes('http-equiv="Content-Security-Policy"')) throw new Error("A page is missing the CSP meta");
  if (!html.includes('name="referrer"')) throw new Error("A page is missing the referrer policy");
}
if (!home.includes('src="https://gc.zgo.at/count.v5.js"') || !home.includes('integrity="sha384-')) throw new Error("GoatCounter must use the pinned script with SRI");
const securityTxt = join(dist, ".well-known", "security.txt");
if (!existsSync(securityTxt)) throw new Error("dist is missing /.well-known/security.txt");
const expires = readFileSync(securityTxt, "utf8").match(/^Expires:\s*(\S+)/m)?.[1];
if (!expires || Date.parse(expires) - Date.now() > 366 * 864e5 || Date.parse(expires) < Date.now()) throw new Error("security.txt Expires must be in the next year");
for (const path of ["/guides/rain-sounds-for-sleep/", "/guides/calm-bedtime-stories/"]) {
  const html = readFileSync(join(dist, path, "index.html"), "utf8");
  if (!html.includes("BreadcrumbList")) throw new Error(`${path} is missing breadcrumbs`);
  if (!html.includes('property="og:title"')) throw new Error(`${path} is missing OG tags`);
  if (!html.includes("youtube.com/watch?v=")) throw new Error(`${path} should link straight to a night on YouTube`);
}

console.log(`Dist ok: ${episodes.length} episode pages, Tonight is ${tonight.id}, notes checked.`);
