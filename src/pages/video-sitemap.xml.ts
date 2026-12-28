import type { APIRoute } from "astro";
import { episodes, storyName, youtubeThumb } from "../lib/episodes";

export const prerender = true;

const site = "https://softglowstories.com";

function xml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export const GET: APIRoute = () => {
  const body = episodes
    .filter((episode) => episode.public !== false)
    .map((episode) => {
      const loc = `${site}/nights/${episode.slug}/`;
      const thumb = youtubeThumb(episode);
      const description = episode.summary.slice(0, 1800);
      const pubDate = episode.publishedAt ?? `${episode.published}T00:30:00+00:00`;
      // Google Video Sitemap spec allows video:duration up to 28800 seconds (8 hours).
      const duration =
        episode.durationSeconds && episode.durationSeconds > 0 && episode.durationSeconds <= 28800
          ? `\n      <video:duration>${Math.round(episode.durationSeconds)}</video:duration>`
          : "";
      return `  <url>
    <loc>${xml(loc)}</loc>
    <video:video>
      <video:thumbnail_loc>${xml(thumb)}</video:thumbnail_loc>
      <video:title>${xml(episode.seoTitle || storyName(episode))}</video:title>
      <video:description>${xml(description)}</video:description>
      <video:player_loc>${xml(`https://www.youtube-nocookie.com/embed/${episode.youtubeId}`)}</video:player_loc>${duration}
      <video:publication_date>${xml(pubDate)}</video:publication_date>
      <video:family_friendly>yes</video:family_friendly>
      <video:live>no</video:live>
    </video:video>
  </url>`;
    })
    .join("\n");

  const document = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">
${body}
</urlset>
`;

  return new Response(document, {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
};
