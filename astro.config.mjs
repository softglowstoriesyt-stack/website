// @ts-check
import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";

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
      filter: (page) => !page.includes("/notes/a-lamp-and-the-rain") && !page.includes("video-sitemap") && !page.endsWith("/links/"),
    }),
  ],
});
