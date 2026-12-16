import { readFileSync } from "node:fs";

const episodes = JSON.parse(readFileSync(new URL("../src/data/episodes.json", import.meta.url), "utf8"));
const required = ["id", "kind", "slug", "title", "seoTitle", "youtubeId", "published", "summary", "themes"];
const ids = new Set();
const slugs = new Set();
const videos = new Set();
const nights = new Map();

if (!Array.isArray(episodes) || episodes.length === 0) {
  throw new Error("episodes.json must be a non-empty array");
}

for (const episode of episodes) {
  for (const key of required) {
    if (episode[key] === undefined || episode[key] === "") {
      throw new Error(`${episode.id || episode.slug || "episode"} is missing ${key}`);
    }
  }
  if (ids.has(episode.id)) throw new Error(`Duplicate id ${episode.id}`);
  if (slugs.has(episode.slug)) throw new Error(`Duplicate slug ${episode.slug}`);
  if (videos.has(episode.youtubeId)) throw new Error(`Duplicate YouTube id ${episode.youtubeId}`);
  ids.add(episode.id);
  slugs.add(episode.slug);
  videos.add(episode.youtubeId);
  if (episode.spotifyUrl && !String(episode.spotifyUrl).startsWith("https://")) {
    throw new Error(`${episode.id} has a bad Spotify URL`);
  }
  if (episode.public !== undefined && typeof episode.public !== "boolean") {
    throw new Error(`${episode.id} public must be true or false`);
  }
  if (episode.still && !String(episode.still).startsWith("/images/")) {
    throw new Error(`${episode.id} still must be a local image path`);
  }
  if (episode.storyOpening != null && episode.storyOpening !== "") {
    const words = String(episode.storyOpening).trim().split(/\s+/).filter(Boolean).length;
    if (words < 150 || words > 300) {
      console.warn(`${episode.id} storyOpening is ${words} words. The script text is kept as supplied.`);
    }
  }
  if (episode.kind === "night") {
    if (typeof episode.night !== "number") throw new Error(`${episode.id} needs a night number`);
    // A remake (id like "n12r") is a separate public video of the same night number, so it may share that number.
    if (nights.has(episode.night) && !/r$/.test(episode.id) && !/r$/.test(nights.get(episode.night))) throw new Error(`Duplicate night ${episode.night}`);
    nights.set(episode.night, episode.id);
  }
}

for (let night = 2; night <= 29; night += 1) {
  if (!nights.has(night)) throw new Error(`Missing night ${night}`);
}

const publicNights = episodes.filter((episode) => episode.kind === "night" && episode.public !== false);
const newest = [...publicNights].sort((a, b) => (a.published < b.published ? 1 : a.published > b.published ? -1 : (b.night ?? 0) - (a.night ?? 0)))[0];
console.log(`Tonight: newest public long night in the catalogue is ${newest?.id} ${newest?.title}.`);

try {
  const rss = await fetch("https://www.youtube.com/feeds/videos.xml?channel_id=UC57F4xOqI6JLolRMlJl4HAA");
  if (rss.ok) {
    const xml = await rss.text();
    const entries = [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].map((match) => {
      const id = match[1].match(/<yt:videoId>(.*?)<\/yt:videoId>/)?.[1] ?? "";
      const title = match[1].match(/<title>(.*?)<\/title>/)?.[1] ?? "";
      return { id, title };
    });
    const long = entries.find((entry) => /Victorian Sleep Story/i.test(entry.title) && !/hours|compilation/i.test(entry.title));
    if (long && !videos.has(long.id)) {
      console.warn(`Tonight warning: public long night ${long.id} is not in the catalogue (${long.title}).`);
    }
  }
} catch (error) {
  console.warn(`Tonight warning: could not read the public channel RSS (${error.message}).`);
}

const lockPath = new URL("../src/data/slug-lock.json", import.meta.url);
const lock = JSON.parse(readFileSync(lockPath, "utf8"));
for (const episode of episodes) {
  const locked = lock[episode.id];
  if (!locked) throw new Error(`Slug lock is missing ${episode.id}. Published slugs stay put.`);
  if (locked !== episode.slug) {
    throw new Error(`Slug for ${episode.id} changed from ${locked} to ${episode.slug}. Published slugs stay put.`);
  }
}

const nightSlugs = episodes.filter((episode) => episode.kind === "night").map((episode) => episode.slug);
if (new Set(nightSlugs).size !== nightSlugs.length) throw new Error("Two nights share a slug");

async function oembedPublic(id) {
  const url = `https://www.youtube.com/oembed?url=${encodeURIComponent(`https://www.youtube.com/watch?v=${id}`)}&format=json`;
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Video ${id} is not public (oEmbed ${response.status})`);
}

const videoIds = [...videos];
for (let index = 0; index < videoIds.length; index += 6) {
  await Promise.all(videoIds.slice(index, index + 6).map((id) => oembedPublic(id)));
}

console.log(`Catalogue ok: ${episodes.length} episodes, nights ${Math.min(...nights)}–${Math.max(...nights)}. Tonight is ${newest?.id}.`);
