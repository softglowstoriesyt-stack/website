// @ts-check
import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
import { readFileSync } from "node:fs";

const episodes = JSON.parse(readFileSync(new URL("./src/data/episodes.json", import.meta.url), "utf8"));

// Nights whose YouTube video is no longer public stay reachable but are kept out of the sitemap.
const hiddenNightPaths = episodes
  .filter((episode) => episode.public === false)
  .map((episode) => "/nights/" + episode.slug + "/");

export default defineConfig({
  site: "https://softglowstories.com",
  base: "/",
  trailingSlash: "always",
  output: "static",
  devToolbar: { enabled: false },
  redirects: {
    "/stories": "/nights/",
  },
  integrations: [
    sitemap({
      filter: (page) => !page.includes("/notes/a-lamp-and-the-rain") && !hiddenNightPaths.some((path) => page.endsWith(path)) && !page.includes("video-sitemap") && !page.endsWith("/links/"),
    }),
  ],
});
