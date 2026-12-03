import { readFileSync } from "node:fs";

const episodes = JSON.parse(readFileSync(new URL("../src/data/episodes.json", import.meta.url), "utf8"));
const required = ["id", "kind", "slug", "title", "seoTitle", "youtubeId", "published", "summary", "themes"];
const ids = new Set();
const slugs = new Set();
const videos = new Set();
const nights = new Set();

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
  if (episode.kind === "night") {
    if (typeof episode.night !== "number") throw new Error(`${episode.id} needs a night number`);
    if (nights.has(episode.night)) throw new Error(`Duplicate night ${episode.night}`);
    nights.add(episode.night);
  }
}

for (let night = 2; night <= 27; night += 1) {
  if (!nights.has(night)) throw new Error(`Missing night ${night}`);
}

console.log(`Catalogue ok: ${episodes.length} episodes, nights ${Math.min(...nights)}–${Math.max(...nights)}.`);
