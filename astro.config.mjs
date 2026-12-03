// @ts-check
import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";

export default defineConfig({
  site: "https://softglowstories.com",
  trailingSlash: "always",
  output: "static",
  integrations: [
    sitemap({
      filter: (page) => !page.includes("/notes/a-lamp-and-the-rain") && !page.includes("video-sitemap"),
    }),
  ],
});
