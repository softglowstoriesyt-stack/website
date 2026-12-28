# Soft Glow Stories

The website for [softglowstories.com](https://softglowstories.com): slow bedtime stories, set in rainy British towns. One soft British voice, rain, and no music.

The site is a static build. GitHub Pages serves the `dist` folder. There is no server, no account, and no tracking script.

## Run it locally

Node.js 22 or newer.

```bash
npm install
npm run dev
```

The dev server listens on port 4187. `npm run build` checks the catalogue, writes `dist/`, and checks that every episode page exists.

## Add a night

Tonight is the newest public night, sorted by `published`. It is not pinned to a night number. Append one object to `src/data/episodes.json`. The slug is the place id and does not change. The next build makes the page, the still, the share images, and the sitemap entry.

```json
{
  "id": "n28",
  "night": 28,
  "kind": "night",
  "slug": "whitstable-oyster-loft",
  "title": "A Rainy Night in the Whitstable Oyster Loft",
  "place": "Whitstable",
  "description": "What a listener should know: the place, what is real, and when the voice fades.",
  "youtubeId": "xxxxxxxxxxx",
  "published": "2026-12-05",
  "public": true,
  "featured": false,
  "durationSeconds": 6000,
  "still": null,
  "spotifyUrl": "",
  "seoTitle": "A Rainy Night in the Whitstable Oyster Loft",
  "spotifyNote": "show",
  "fullNightId": null,
  "lengthLabel": "1 h 40 min",
  "themes": ["rain", "sea"],
  "year": 1888,
  "summary": "Rain on an oyster loft above the street in Whitstable, one gold lamp in the window.",
  "opening": "Tonight the last tub is covered, the lamp stays gold, and the rain keeps on the glass.",
  "voiceFadesAt": "01:12:00",
  "chapters": [{ "at": "0:00", "title": "The loft" }]
}
```

`title` is the exact YouTube title. `spotifyUrl` is the episode URL when one exists, and may be left empty (the link then goes to the show). `still` is filled by the share-card script with a text-free picture; leave it null when you add the night. Set `public` to false to keep a night off Tonight until it is published.

`kind` is `night`, `compilation`, or `short`. Themes used by the filters are `rain`, `sea`, `train`, `snow`, `village`, `library`, and `compilation`. A short can point at its long night with `fullNightId` (for example `"n22"`). `spotifyNote` is `episode` when `spotifyUrl` is that night, and `show` when it opens the show.

`opening` is optional. Leave it out, or set it to `null`, when there is no story opening to print.

Sleep notes live in `src/data/notes.json`. Published notes (`"draft": false`) are indexable, listed on `/notes/` and included in the sitemap with BlogPosting schema. A note with `"draft": true` is built so you can read it, marked noindex, left out of the sitemap, and disallowed in `robots.txt`.

The contact address for "Suggest a town" is `contact` in `src/data/links.json` (currently `hello@softglowstories.com`). TikTok, Instagram and Pinterest rows on `/links/` appear when those fields are filled in.

GoatCounter is off until `analytics.goatcounter` in `src/data/links.json` is a site code. With that empty, no analytics script is written and no cookie banner is needed.

`/advent/` is a door for each day of 1–24 December. A door opens onto the night published that day, and only once the date has arrived. `/start/` lists the nights marked `featured`.

The catalogue page groups nights by place, with theme filters. It is not ordered by date.

`/start/` is the first-visit page, including the visible questions. It does not emit FAQ schema.

Each night page includes VideoObject JSON-LD. `video-sitemap.xml` lists every episode for Google. `robots.txt` points at both sitemaps.

Lights down is a header control. It stores the choice in `localStorage` under `sgs-lights`. The sleep timer sits beside the player and uses the YouTube IFrame API only after Play. Where `setVolume` is available the sound eases down, then the story pauses. On iPhone and iPad it pauses without a fade.

A night page has a Pinterest link. It is a normal link to Pinterest’s save page, not a Pinterest script.

## Deploy

Push to `main`. The GitHub Actions workflow `.github/workflows/pages.yml` builds the site and deploys it to GitHub Pages.

In the repository settings, set Pages to **GitHub Actions**. The custom domain is `softglowstories.com`. `public/CNAME` is copied into the build and contains that hostname. Point the domain’s A records and `www` CNAME at GitHub Pages, then wait for the certificate.

## Fonts

Headings and the story text use Libre Caslon Text, self-hosted from `public/fonts/`. The files are the SIL Open Font License build. The license is `public/fonts/OFL.txt`.

## What is not here

There is no email form that sends anywhere, and no affiliate code. Two hidden sections in the footer (`future-signup` and `future-sleep-kit`) are placeholders for later. They are not shown, and they do not load a third-party script.
