import rawEpisodes from "../data/episodes.json";
import links from "../data/links.json";
import { START_HERE_SLUGS } from "../config";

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
  /** Optional shorter <title> used only for search results; does not change displayed story names. */
  searchTitle?: string;
  youtubeId: string;
  /** Spotify episode URL when one exists. Empty uses the show. */
  spotifyUrl: string;
  spotifyNote: "episode" | "show";
  fullNightId: string | null;
  /** YouTube publish date, YYYY-MM-DD. */
  published: string;
  publishedAt?: string;
  settle?: string | null;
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
  /** Script opening, 150–300 words. Empty until the real script is supplied. */
  storyOpening?: string | null;
  /** Exact document title when a script supplies one. */
  metaDescription?: string;
  /** Text-free still. The YouTube thumbnail is only for sharing. */
  still?: string | null;
  voiceFadesAt: string | null;
  chapters: Chapter[];
  /** Rain only, no spoken story (R044): never called a sleep story or a voice. */
  rainOnly?: boolean;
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

/** The three nights named in START_HERE_SLUGS, in that order. */
export function startHereEpisodes(): Episode[] {
  return START_HERE_SLUGS.map((key) => {
    const found = episodes.find((episode) => episode.slug === key || episode.id === key);
    if (!found) throw new Error(`START_HERE slug missing: ${key}`);
    return found;
  });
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

/** Small WebP copy (800x450) of the YouTube thumbnail for the on-page share preview. og:image keeps the JPG. */
export function sharePreview(episode: Episode): string {
  return `/images/share/${episode.slug}.webp`;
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
  const channel = siteLinks.youtube.replace(/\/$/, "");
  return `${channel}?sub_confirmation=1`;
}

export const startPlaylist = "https://www.youtube.com/playlist?list=PLLYtElnQfH1Q";

export function recentNights(exceptSlug: string, count = 3): Episode[] {
  return episodes
    .filter((episode) => episode.kind === "night" && episode.public !== false && episode.slug !== exceptSlug)
    .sort((a, b) => (a.published < b.published ? 1 : a.published > b.published ? -1 : (b.night ?? 0) - (a.night ?? 0)))
    .slice(0, count);
}

export function longListenFor(episode: Episode): { href: string; title: string; detail: string } {
  const compilations = episodes.filter((item) => item.kind === "compilation" && item.public !== false && !item.rainOnly);
  const themed = compilations.find((item) =>
    item.themes.some((theme) => theme !== "compilation" && episode.themes.includes(theme)),
  );
  const pick = themed ?? compilations[0];
  if (pick) {
    return { href: `/nights/${pick.slug}/`, title: storyName(pick), detail: "A long night, one voice, no music" };
  }
  const playlist = playlists.find((item) => item.themes.some((theme) => episode.themes.includes(theme)));
  if (playlist) return { href: playlist.url, title: playlist.label, detail: "A playlist of this theme" };
  return { href: siteLinks.playAll, title: "All nights", detail: "The public playlist" };
}

export function keywordLine(episode: Episode): string {
  if (episode.rainOnly) return `Rain sounds for sleeping · no spoken story · no music · ${spokenLength(episode)}`;
  const withWhat = episode.themes.includes("snow")
    ? "snow"
    : episode.themes.includes("sea")
      ? "the sea"
      : episode.themes.includes("train")
        ? "a train"
        : "rain";
  return `Sleep story with ${withWhat} · soft British voice · no music · ${spokenLength(episode)}`;
}

/**
 * Name shown on night pages. Older uploads still carry the retired "Fall Asleep to ..." YouTube title;
 * for those, use the page's own search title instead.
 */
export function nightDisplayName(episode: Episode): string {
  return storyName(episode);
}

/** The story name, without the YouTube suffix or a trailing town. Older uploads still carry the retired "Fall Asleep to ..." YouTube title; for those, the page's own search title is used instead. */
export function storyName(episode: Episode): string {
  const retiredOpener = /^Fall Asleep to\s+/i;
  const source = retiredOpener.test(episode.title) && episode.seoTitle ? episode.seoTitle : episode.title;
  const head = source.split("|")[0].trim().replace(retiredOpener, "");
  const town = episode.place ? `, ${episode.place}` : "";
  if (town && head.endsWith(town)) return head.slice(0, -town.length).trim();
  return head;
}

export function documentTitle(episode: Episode): string {
  if (episode.searchTitle) return episode.searchTitle;
  if (episode.seoTitle && episode.seoTitle !== episode.title) return episode.seoTitle;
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
/**
 * Descriptive alt text for a night's still or thumbnail.
 * Built from the story name and its one-line summary, kept short and calm.
 */
export function imageAlt(episode: Episode): string {
  const name = nightDisplayName(episode).replace(/\s+/g, " ").trim();
  let summary = (episode.summary || "").replace(/\s+/g, " ").trim();
  // A few Shorts carry upload boilerplate rather than a description of the picture.
  if (/^AI-narrated/i.test(summary) || summary.includes("•")) {
    const full = episode.fullNightId ? episodes.find((item) => item.id === episode.fullNightId) : undefined;
    summary = full ? (full.summary || "").replace(/\s+/g, " ").trim() : "";
  }
  summary = summary
    .replace(/\s*[—-]\s*soft British voice, Victorian night, no music\.?$/i, "")
    .replace(/\s*No voice and no music:[^.]*\.?$/i, "")
    .replace(/,\s*soft British voice, Victorian night, no music\.?$/i, "")
    .trim();
  if (!summary) return `${name}: a warm, lamplit Victorian room at night`;
  let text = `${name}: ${summary.charAt(0).toLowerCase()}${summary.slice(1)}`;
  if (text.length > 125) {
    const cut = text.slice(0, 122);
    text = cut.slice(0, cut.lastIndexOf(" ")).replace(/[,;:]$/, "") + "…";
  }
  return text;
}

/** Clean, textless 16:9 WebP card artwork generated from each episode's own still. */
export function cardImage(episode: Episode): string {
  if (episode.kind === "short" && episode.fullNightId) {
    const parent = byId.get(episode.fullNightId);
    if (parent) return `/images/cards-16x9/${parent.slug}.webp`;
  }
  return `/images/cards-16x9/${episode.slug}.webp`;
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
    .filter((other) => other.slug !== episode.slug && other.kind !== "short" && other.public !== false)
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
  // Shorts keep their "Short" label even when the clip length in seconds is known (used for schema duration).
  if (episode.kind === "short") return episode.lengthLabel || "Short";
  if (!episode.durationSeconds) return episode.lengthLabel || "a short listen";
  const hours = Math.floor(episode.durationSeconds / 3600);
  const minutes = Math.floor((episode.durationSeconds % 3600) / 60);
  // Non-breaking spaces keep a length such as "1 h 40 min" on one line instead of leaving "min" alone.
  if (hours && minutes) return `${hours} h ${minutes} min`;
  if (hours) return `${hours} h`;
  return `${minutes} min`;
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

const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

/** Weekday counts for public long nights, from the stored publish dates. */
export function longNightWeekdays(): { weekday: string; count: number }[] {
  const counts = new Array(7).fill(0);
  for (const episode of episodes) {
    if (episode.kind !== "night" || episode.public === false) continue;
    const [year, month, day] = episode.published.split("-").map(Number);
    counts[new Date(Date.UTC(year, month - 1, day)).getUTCDay()] += 1;
  }
  return WEEKDAYS.map((weekday, index) => ({ weekday, count: counts[index] })).filter((row) => row.count > 0);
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

export const towns = [
  { slug: "whitby", name: "Whitby", match: "whitby" },
  { slug: "rye", name: "Rye", match: "rye" },
  { slug: "chester", name: "Chester", match: "chester" },
  { slug: "leeds", name: "Leeds", match: "leeds" },
  { slug: "york", name: "York", match: "york" },
  { slug: "bath", name: "Bath", match: "bath" },
  { slug: "edinburgh", name: "Edinburgh", match: "edinburgh" },
  { slug: "scarborough", name: "Scarborough", match: "scarborough" },
  { slug: "durham", name: "Durham", match: "durham" },
  { slug: "haworth", name: "Haworth", match: "haworth" },
  { slug: "plymouth", name: "Plymouth", match: "plymouth" },
  { slug: "winchester", name: "Winchester", match: "winchester" },
  { slug: "harrogate", name: "Harrogate", match: "harrogate" },
  { slug: "lincoln", name: "Lincoln", match: "lincoln" },
  { slug: "grasmere", name: "Grasmere", match: "grasmere" },
  { slug: "bristol", name: "Bristol", match: "bristol" },
  { slug: "norwich", name: "Norwich", match: "norwich" },
  { slug: "oxford", name: "Oxford", match: "oxford" },
  { slug: "cambridge", name: "Cambridge", match: "cambridge" },
  { slug: "dundee", name: "Dundee", match: "dundee" },
  { slug: "berwick-upon-tweed", name: "Berwick-upon-Tweed", match: "berwick" },
  { slug: "exeter", name: "Exeter", match: "exeter" },
  { slug: "devizes", name: "Devizes", match: "devizes" },
  { slug: "keswick", name: "Keswick", match: "keswick" },
  { slug: "stamford", name: "Stamford", match: "stamford" },
  { slug: "wimborne", name: "Wimborne", match: "wimborne" },
  { slug: "ripon", name: "Ripon", match: "ripon" },
  { slug: "hawes", name: "Hawes", match: "hawes" },
  { slug: "carlisle", name: "Carlisle", match: "carlisle" },
] as const;

/**
 * Match a town name as a whole word, so "Winchester" is not read as Chester
 * and "West Yorkshire" is not read as York.
 */
export function placeMatches(place: string | undefined, match: string): boolean {
  const escaped = match.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(^|[^a-z])${escaped}([^a-z]|$)`).test((place ?? "").toLowerCase());
}

export function townFor(episode: Episode) {
  // A compilation visits several towns, so it does not belong to one place page.
  if (episode.kind === "compilation") return undefined;
  return towns.find((town) => placeMatches(episode.place, town.match));
}

export function nightsInTown(slug: string): Episode[] {
  const town = towns.find((item) => item.slug === slug);
  if (!town) return [];
  return episodes.filter((episode) => episode.kind === "night" && episode.public !== false && placeMatches(episode.place, town.match));
}

export const themeHubs = [
  { slug: "rain", name: "Rain", blurb: "Tea rooms, mills, and rooms with the window shut against the rain." },
  { slug: "sea", name: "Sea", blurb: "Harbours, cabins, and a lamp above the water." },
  { slug: "train", name: "Train and mail", blurb: "Night mail, stations, and a quiet berth." },
  { slug: "libraries", name: "Libraries and bookshops", blurb: "Shelves, bindings, and a lamp left on." },
  { slug: "inns", name: "Inns", blurb: "Taverns, coaching inns, and a fire banked for the night." },
  { slug: "christmas", name: "Christmas and winter", blurb: "Holly, snow, and December rain." },
] as const;

export function townCount(): number {
  return towns.filter((town) => nightsInTown(town.slug).length > 0).length;
}

export function themeCount(): number {
  return themeHubs.filter((theme) => nightsForTheme(theme.slug).length > 0).length;
}

export function nightsForTheme(slug: string): Episode[] {
  return episodes.filter((episode) => {
    if (episode.kind !== "night" || episode.public === false) return false;
    const haystack = `${episode.title} ${episode.place ?? ""}`;
    if (slug === "rain") return episode.themes.includes("rain");
    if (slug === "sea") return episode.themes.includes("sea");
    if (slug === "train") return episode.themes.includes("train");
    if (slug === "libraries") return episode.themes.includes("library");
    if (slug === "inns") return /inn|tavern/i.test(haystack) || episode.themes.includes("village");
    if (slug === "christmas") return /christmas|winter|snow/i.test(haystack) || episode.themes.includes("snow") || episode.themes.includes("christmas");
    return false;
  });
}

export function themesFor(episode: Episode) {
  return themeHubs.filter((theme) => nightsForTheme(theme.slug).some((night) => night.slug === episode.slug));
}

export function neighbours(episode: Episode) {
  const nights = episodes
    .filter((item) => item.kind === "night" && item.public !== false)
    .sort((a, b) => (a.night ?? 0) - (b.night ?? 0));
  // A night whose video is no longer public is not placed in the previous/next chain.
  if (episode.public === false) return { prev: undefined, next: undefined };
  const index = nights.findIndex((item) => item.slug === episode.slug);
  return { prev: index > 0 ? nights[index - 1] : undefined, next: index >= 0 ? nights[index + 1] : undefined };
}

export function kindLabel(episode: Episode): string {
  if (episode.kind === "compilation") return "Long night";
  if (episode.kind === "short") return "Short";
  return episode.night ? `Night ${episode.night}` : "Night";
}
