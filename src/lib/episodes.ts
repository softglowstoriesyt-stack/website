import rawEpisodes from "../data/episodes.json";
import links from "../data/links.json";

export type Chapter = { at: string; title: string };

export type Episode = {
  id: string;
  night: number | null;
  kind: "night" | "compilation" | "short";
  /** Place id. It does not change when the title is edited. */
  slug: string;
  /** Exact YouTube title. */
  title: string;
  seoTitle: string;
  youtubeId: string;
  /** Spotify episode URL when one exists. Empty uses the show. */
  spotifyUrl: string;
  spotifyNote: "episode" | "show";
  fullNightId: string | null;
  /** YouTube publish date, YYYY-MM-DD. */
  published: string;
  /** False hides a night from Tonight until it is public. */
  public?: boolean;
  featured?: boolean;
  durationSeconds: number | null;
  lengthLabel: string;
  themes: string[];
  place: string | null;
  year: number | null;
  summary: string;
  description: string;
  opening: string | null;
  /** Text-free still. The YouTube thumbnail is only for sharing. */
  still?: string | null;
  voiceFadesAt: string | null;
  chapters: Chapter[];
};

export type PlaylistLink = {
  id: string;
  label: string;
  url: string;
  themes: string[];
};

export const episodes = rawEpisodes as Episode[];

export const siteLinks = links as typeof links & {
  subscribe: string;
  playlistsPage: string;
  playlists: PlaylistLink[];
  analytics?: { goatcounter?: string };
};

export const playlists = siteLinks.playlists;

/** Newest public night. A new JSON entry with a later publish date becomes Tonight. */
export function tonightEpisode(): Episode {
  const nights = episodes.filter((episode) => episode.kind === "night" && episode.public !== false);
  if (!nights.length) throw new Error("No public night in the catalogue");
  return [...nights].sort((a, b) => {
    if (a.published !== b.published) return a.published < b.published ? 1 : -1;
    return (b.night ?? 0) - (a.night ?? 0);
  })[0];
}

export function featuredEpisodes(): Episode[] {
  const picked = episodes.filter((episode) => episode.featured && episode.public !== false);
  const order = ["n15", "n24", "n27"];
  return [...picked].sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
}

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

/** Share card made from the night's maxres YouTube thumbnail. */
export function ogCard(episode: Episode): string {
  return `/images/cards/${episode.slug}-og.jpg`;
}

export function pinCard(episode: Episode): string {
  return `/images/cards/${episode.slug}-pin.jpg`;
}

/** YouTube's own thumbnail. Used for og:image and VideoObject, not the hero. */
export function youtubeThumb(episode: Episode): string {
  return `https://i.ytimg.com/vi/${episode.youtubeId}/maxresdefault.jpg`;
}

export function storyCard(episode: Episode): string {
  return `/images/cards/${episode.slug}-story.jpg`;
}

export function shareLine(title: string): string {
  return `A calm bedtime story I listened to tonight: ${title}`;
}

/** Text-free still for the hero. Falls back only when no still has been made. */
export function heroImage(episode: Episode): string | undefined {
  if (episode.still) return episode.still;
  return localStill[episode.youtubeId];
}

export function spotifyHref(episode: Episode): string {
  if (episode.spotifyUrl?.includes("/episode/")) return episode.spotifyUrl;
  return siteLinks.spotify;
}

export function subscribeHref(): string {
  return siteLinks.subscribe || `${siteLinks.youtube}?sub_confirmation=1`;
}

export function keywordLine(episode: Episode): string {
  const withWhat = episode.themes.includes("snow")
    ? "snow"
    : episode.themes.includes("sea")
      ? "the sea"
      : episode.themes.includes("train")
        ? "a train"
        : "rain";
  return `Sleep story with ${withWhat} · soft British voice · no music · ${spokenLength(episode)}`;
}

export function documentTitle(episode: Episode): string {
  return `${episode.title} | Rain Sleep Story, Soft British Voice`;
}

export function timestampSeconds(at: string): number {
  const parts = at.split(":").map((part) => Number(part));
  if (parts.some((part) => Number.isNaN(part))) return 0;
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  return parts[0];
}

export function chapterHref(episode: Episode, at: string): string {
  return `${youtubeWatchUrl(episode.youtubeId)}&t=${timestampSeconds(at)}s`;
}

/** Two or three paragraphs of the opening, or the full text when it is already written in paragraphs. */
export function storyParagraphs(episode: Episode): string[] {
  if (episode.opening?.includes("\n\n")) return paragraphs(episode.opening);
  const scene = paragraphs(episode.description).find((paragraph) => !/invented|are real|is real/.test(paragraph));
  const cleaned = scene
    ?.replace(/\s*No plot[\s\S]*$/, "")
    .replace(/\s*Nothing to solve[\s\S]*$/, "")
    .replace(/\s*The voice fades[\s\S]*$/, "")
    .trim();
  const blocks = [episode.opening, episode.summary, cleaned].filter((paragraph): paragraph is string => Boolean(paragraph));
  const unique: string[] = [];
  for (const block of blocks) {
    if (!unique.includes(block)) unique.push(block);
  }
  return unique.slice(0, 3);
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
  village: "Village",
  library: "Library",
  compilation: "Long night",
  short: "Short",
};

export function spokenLength(episode: Episode): string {
  if (!episode.durationSeconds) return episode.lengthLabel || "a short listen";
  const hours = Math.floor(episode.durationSeconds / 3600);
  const minutes = Math.floor((episode.durationSeconds % 3600) / 60);
  if (hours && minutes) return `${hours} h ${minutes} min`;
  if (hours) return `${hours} h`;
  return `${minutes} min`;
}

export function prettyLength(episode: Episode): string {
  if (episode.kind === "short" || !episode.durationSeconds) return "Short";
  return spokenLength(episode);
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
