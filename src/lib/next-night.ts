import { episodes, episodeById, type Episode } from "./episodes";

/**
 * "Next Night to Listen To" (28 Dec 2026): 2–3 published nights that share this page's
 * setting, mood or region, so a listener can drift from one night to the next and every
 * night page links across the shelf. Deterministic: same data, same cards.
 */

const REGION: [string, string][] = [
  ["Keswick", "lakes"], ["Grasmere", "lakes"], ["Hawes", "dales"],
  ["Edinburgh", "scotland"], ["Dundee", "scotland"], ["Berwick-upon-Tweed", "borders"],
  ["York", "yorkshire"], ["Whitby", "yorkshire"], ["Scarborough", "yorkshire"], ["Haworth", "yorkshire"],
  ["Leeds", "yorkshire"], ["Harrogate", "yorkshire"], ["Ripon", "yorkshire"],
  ["Bath", "west"], ["Bristol", "west"], ["Gloucestershire", "west"], ["Somerset", "west"],
  ["Exeter", "southwest"], ["Plymouth", "southwest"], ["Devon", "southwest"],
  ["Norwich", "east"], ["Essex", "east"], ["Suffolk", "east"], ["Cambridge", "east"], ["Lincoln", "east"],
  ["Winchester", "south"], ["Rye", "south"], ["Wimborne", "south"], ["Oxford", "south"],
  ["Chester", "northwest"], ["Durham", "northeast"], ["Stamford", "midlands"],
];

const SETTING_WEIGHT: Record<string, number> = {
  winter: 4, train: 5, books: 4, inn: 4, coastal: 4, tea: 3, bakery: 3, craft: 2, village: 2, post: 3,
};

/** One calm line of atmosphere per night, shown under the card title. */
export const nextNightHooks: Record<string, string> = {
  "dark-screen-rainy-nights": "Four rainy rooms, then a dark screen.",
  "keswick-pencil-works": "December rain, the water wheel stopped.",
  "stamford-schoolhouse": "An empty schoolhouse, the stove still warm.",
  "exeter-colour-plates": "A green-shaded lamp over Devon views.",
  "edinburgh-late-letter-window": "One brass grille still open for letters.",
  "wimborne-chained-library": "Rain on the leads, one lamp by the desk.",
  "ripon-coaching-inn": "The last coach gone, one lamp still lit.",
  "hawes-dairy": "Cheeses turned by one gold lantern.",
  "leeds-mill-watch": "One gold lantern among the quiet looms.",
  "chester-rows-tavern": "Holly on the beams, one gold lamp lit.",
  "rye-tea-room": "A bow window, one gold lamp burning.",
  "durham-bakehouse": "Warm ovens below the cathedral.",
  "haworth-snowed-in": "Snow on the cobbles, a fire in the inn.",
  "edinburgh-mail-at-berwick": "Wet platform lamps on Christmas Eve.",
  "winchester-library": "Tall wet windows, a green-shaded lamp.",
  "plymouth-cabin": "At anchor, one lamp over the chart table.",
  "grasmere-cottage": "Rain on the slate, a lamp by the settle.",
  "lincoln-clockmaker": "Clocks wound by lamplight on Steep Hill.",
  "harrogate-tea-room": "Rain on the glass, a lamp on the mantel.",
  "bristol-harbour": "A night-watch lodge by the harbour.",
  "norwich-bindery": "A bookbinder's bench off Elm Hill.",
  "dundee-lighthouse": "The lamp trimmed at the mouth of the Tay.",
  "exeter-bookshop": "Wet cobbles, one lamp in the bookshop.",
  "scarborough-bakehouse": "Warm oven light above the harbour.",
  "cambridge-tavern": "Wet cobbles, one gold lamp in the window.",
  "whitby-lighthouse": "Wet pier stone, one lamp in the window.",
  "oxford-bookshop": "A small bookshop, one gold lamp lit.",
  "bath-night-mail": "Lamps soft on the letters bound for Bath.",
  "york-coaching-inn": "A wet November night inside Micklegate Bar.",
  "essex-tide-mill": "A tide mill kitchen, the range kept warm.",
  "glove-makers-window": "A glove maker's window, lit late.",
  "dyers-loft": "A dyer's loft, quiet after the day.",
  "gloucestershire-choir-vestry": "A choir vestry, the lamps turned low.",
  "chandlers-back-room": "A ship chandler's bench, rain on the glass.",
  "lending-library": "A lending library, one lamp left on.",
  "rainy-victorian-rooms": "Four quiet rooms, Exeter to Plymouth.",
  "nine-hours": "Four rainy nights, York to Cambridge.",
  "victorian-christmas-nights": "Four Christmas rooms, Berwick to Chester.",
  "exeter-bookshop-rain": "Rain on a bookshop window until morning.",
};

function haystack(e: Episode): string {
  return `${e.title} ${e.slug} ${e.summary ?? ""}`.toLowerCase();
}

function townOf(e: Episode): string | null {
  if (e.kind === "compilation" || !e.place) return null;
  return e.place.split(",")[0].trim();
}

function regionOf(e: Episode): string | null {
  const town = townOf(e);
  if (!town) return null;
  return REGION.find(([name]) => town.includes(name))?.[1] ?? null;
}

function settingsOf(e: Episode): Set<string> {
  const h = haystack(e);
  const t = e.themes;
  const s = new Set<string>();
  if (t.includes("snow") || t.includes("christmas") || /december|christmas/.test(h)) s.add("winter");
  if (t.includes("train") || /\bmail\b|station/.test(h)) s.add("train");
  if (t.includes("library") || /bookshop|binder|bindery|librar|plates/.test(h)) s.add("books");
  if (/\binn\b|tavern|innkeeper/.test(h)) s.add("inn");
  if (t.includes("sea") || /harbour|lighthouse|cabin|wharf|tide|coast/.test(h)) s.add("coastal");
  if (/tea room/.test(h)) s.add("tea");
  if (/bake|oven|baker/.test(h)) s.add("bakery");
  if (/mill|loom|dye|glove|pencil|dairy|clockmaker|chandler|works/.test(h)) s.add("craft");
  if (t.includes("village")) s.add("village");
  if (/post office|letter/.test(h)) s.add("post");
  return s;
}

const isPublished = (e: Episode) => e.public !== false;

/** A short clip borrows the setting of the full night it comes from. */
function baseOf(e: Episode): Episode {
  if (e.kind === "short" && e.fullNightId) {
    const parent = episodeById(e.fullNightId);
    if (parent) return parent;
  }
  return e;
}

function score(src: Episode, cand: Episode): number {
  const b = baseOf(src);
  let s = 0;
  const ss = settingsOf(b);
  const cs = settingsOf(cand);
  for (const k of ss) if (cs.has(k)) s += SETTING_WEIGHT[k] ?? 1;
  const tb = townOf(b);
  if (tb && tb === townOf(cand)) s += 6;
  else if (regionOf(b) && regionOf(b) === regionOf(cand)) s += 3;
  if (b.themes.includes("rain") && cand.themes.includes("rain")) s += 1;
  if (b.kind === "compilation" && cand.kind === "compilation") s += 3;
  if (b.kind !== "compilation" && cand.kind === "compilation") s -= 2;
  if (Math.abs((b.durationSeconds ?? 0) - (cand.durationSeconds ?? 0)) < 1800) s += 1;
  return s;
}

const targets = episodes.filter((e) => isPublished(e) && e.kind !== "short");

function buildAll(): Map<string, Episode[]> {
  const inbound = new Map<string, number>();
  const bump = (slug: string, by: number) => inbound.set(slug, (inbound.get(slug) ?? 0) + by);
  // Draft pages are built too (noindex), so they get cards as well; drafts are never picked as targets.
  const pages = [...episodes].sort((a, b) => (a.night ?? 99) - (b.night ?? 99) || a.slug.localeCompare(b.slug, "en-GB"));
  const result = new Map<string, Episode[]>();
  const locked = new Map<string, number>(); // leading picks that must stay (a short's full night)

  for (const src of pages) {
    const base = baseOf(src);
    const exclude = new Set([src.slug, base.slug]);
    const picks: Episode[] = [];
    if (src.kind === "short" && base !== src && isPublished(base) && base.kind !== "short") picks.push(base);
    locked.set(src.slug, picks.length);
    const cands = targets
      .filter((c) => !exclude.has(c.slug))
      .sort(
        (a, b) =>
          score(src, b) - score(src, a) ||
          (inbound.get(a.slug) ?? 0) - (inbound.get(b.slug) ?? 0) ||
          a.slug.localeCompare(b.slug, "en-GB"),
      );
    for (const c of cands) {
      if (picks.length >= 3) break;
      picks.push(c);
    }
    for (const p of picks) bump(p.slug, 1);
    result.set(src.slug, picks);
  }

  // Every published night should receive at least one recommendation link.
  for (const lonely of targets) {
    if ((inbound.get(lonely.slug) ?? 0) > 0) continue;
    let best: { src: Episode; index: number; gain: number } | undefined;
    for (const src of pages) {
      if (src.slug === lonely.slug || baseOf(src).slug === lonely.slug) continue;
      const picks = result.get(src.slug)!;
      for (let i = picks.length - 1; i >= (locked.get(src.slug) ?? 0); i--) {
        const current = picks[i];
        if ((inbound.get(current.slug) ?? 0) < 2) continue;
        if (picks.includes(lonely)) break;
        const gain = score(src, lonely) - score(src, current);
        if (!best || gain > best.gain) best = { src, index: i, gain };
        break;
      }
    }
    if (best) {
      const picks = result.get(best.src.slug)!;
      bump(picks[best.index].slug, -1);
      picks[best.index] = lonely;
      bump(lonely.slug, 1);
    }
  }
  return result;
}

let cache: Map<string, Episode[]> | undefined;

export function nextNightsFor(episode: Episode, limit = 3): Episode[] {
  cache ??= buildAll();
  return (cache.get(episode.slug) ?? []).slice(0, limit);
}

export function nextNightHook(episode: Episode): string {
  return nextNightHooks[episode.slug] ?? episode.summary;
}
