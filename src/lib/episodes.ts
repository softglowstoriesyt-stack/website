import rawEpisodes from "../data/episodes.json";
import links from "../data/links.json";

export type Chapter = { at: string; title: string };

export type Episode = {
  id: string;
  night: number | null;
  kind: "night" | "compilation" | "short";
  slug: string;
  title: string;
  seoTitle: string;
  youtubeId: string;
  spotifyUrl: string;
  spotifyNote: "episode" | "show";
  fullNightId: string | null;
  published: string;
  durationSeconds: number | null;
  lengthLabel: string;
  themes: string[];
  place: string | null;
  year: number | null;
  summary: string;
  description: string;
  opening: string | null;
  voiceFadesAt: string | null;
  chapters: Chapter[];
};

export const episodes = rawEpisodes as Episode[];

export const siteLinks = links;

const byId = new Map(episodes.map((episode) => [episode.id, episode]));

export function episodeById(id: string | null): Episode | undefined {
  if (!id) return undefined;
  return byId.get(id);
}

export function episodeBySlug(slug: string): Episode | undefined {
  return episodes.find((episode) => episode.slug === slug);
}

const localStill: Record<string, string> = {
  yLX3ItEvvVo: "/images/n27-rye.jpg",
  "98k2zBYgIws": "/images/n26-durham.jpg",
  EBYLDaHQ_m8: "/images/n22-plymouth.jpg",
  M4EjGAAjTLs: "/images/n14-scarborough.jpg",
};

/** Large still for a hero. Local files where we have them, otherwise YouTube. */
export function ogCard(episode: Episode): string {
  return `/images/cards/${episode.slug}-og.jpg`;
}

export function storyCard(episode: Episode): string {
  return `/images/cards/${episode.slug}-story.jpg`;
}

export function shareLine(title: string): string {
  return `A calm bedtime story I listened to tonight: ${title}`;
}

export function heroImage(episode: Episode): string {
  return localStill[episode.youtubeId] ?? `https://i.ytimg.com/vi/${episode.youtubeId}/maxresdefault.jpg`;
}

/** Smaller 16:9-ish frame for grids. hqdefault is reliable and light. */
export function cardImage(episode: Episode): string {
  return `https://i.ytimg.com/vi/${episode.youtubeId}/hqdefault.jpg`;
}

export function youtubeWatchUrl(id: string): string {
  return `https://www.youtube.com/watch?v=${id}`;
}

export function formatDate(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function isoDuration(seconds: number | null): string | undefined {
  if (!seconds) return undefined;
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  let value = "PT";
  if (hours) value += `${hours}H`;
  if (minutes) value += `${minutes}M`;
  if (secs) value += `${secs}S`;
  return value === "PT" ? undefined : value;
}

export function paragraphs(text: string): string[] {
  return text
    .split(/\n\n+/)
    .map((part) => part.trim())
    .filter(Boolean);
}

export function relatedEpisodes(episode: Episode, limit = 3): Episode[] {
  return episodes
    .filter((other) => other.slug !== episode.slug && other.kind !== "short")
    .map((other) => {
      let score = 0;
      if (episode.place && other.place === episode.place) score += 5;
      for (const theme of episode.themes) {
        if (theme === "short") continue;
        if (other.themes.includes(theme)) score += theme === "rain" ? 1 : 3;
      }
      return { other, score };
    })
    .sort((a, b) => b.score - a.score || a.other.title.localeCompare(b.other.title, "en-GB"))
    .slice(0, limit)
    .map((item) => item.other);
}

export const themeLabels: Record<string, string> = {
  rain: "Rain",
  sea: "Sea",
  train: "Train",
  snow: "Snow",
  compilation: "Long night",
  short: "Short",
};

export function prettyLength(episode: Episode): string {
  if (episode.kind === "short" || !episode.durationSeconds) return "Short";
  const hours = Math.floor(episode.durationSeconds / 3600);
  const minutes = Math.floor((episode.durationSeconds % 3600) / 60);
  if (hours && minutes) return `${hours} hr ${minutes} min`;
  if (hours === 1) return "1 hour";
  if (hours) return `${hours} hours`;
  return `${minutes} min`;
}

export function shelfName(episode: Episode): string {
  if (episode.kind === "compilation") return "Long nights";
  return episode.place ?? "Other rooms";
}

export function shelves(list: Episode[]): { place: string; episodes: Episode[] }[] {
  const groups = new Map<string, Episode[]>();
  for (const episode of list) {
    const name = shelfName(episode);
    const group = groups.get(name) ?? [];
    group.push(episode);
    groups.set(name, group);
  }
  for (const group of groups.values()) {
    group.sort((a, b) => {
      if (a.kind !== b.kind) return a.kind === "night" ? -1 : 1;
      return a.title.localeCompare(b.title, "en-GB");
    });
  }
  return [...groups.entries()]
    .sort((a, b) => {
      if (a[0] === "Long nights") return 1;
      if (b[0] === "Long nights") return -1;
      return a[0].localeCompare(b[0], "en-GB");
    })
    .map(([place, items]) => ({ place, episodes: items }));
}

export function placeNames(): string[] {
  return [...new Set(episodes.filter((episode) => episode.kind !== "compilation" && episode.place).map((episode) => episode.place as string))].sort(
    (a, b) => a.localeCompare(b, "en-GB"),
  );
}

export function pinterestHref(pageUrl: string, mediaUrl: string, text: string): string {
  const url = new URL("https://www.pinterest.com/pin/create/button/");
  url.searchParams.set("url", pageUrl);
  url.searchParams.set("media", mediaUrl);
  url.searchParams.set("description", text);
  return url.href;
}

export function kindLabel(episode: Episode): string {
  if (episode.kind === "compilation") return "Long night";
  if (episode.kind === "short") return "Short";
  return episode.night ? `Night ${episode.night}` : "Night";
}
