# Branding research

One pass, 8 December 2026. The live channel is the source of truth. The two JPGs sent earlier are a check, not the master.

## Favicons from a photograph

A tab icon is often the only brand left once the title is cut off, so it has to read on its own at 16 and 32 pixels ([Document structure](https://web.dev/learn/html/document-structure)). Ship a real 16 and a real 32, downsampled from a larger master. Do not upscale a 64px crop to 180 or 512. Also ship a 192px icon and a 180px apple touch icon; Chrome and Opera scale from the larger PNG when they need to ([Icons and browser colors](https://web.dev/articles/icons-and-browser-colors)).

A photograph cannot switch with `prefers-color-scheme` the way an SVG favicon can ([An adaptive favicon](https://web.dev/articles/building/an-adaptive-favicon)). The same pixels have to hold on a light tab and a dark one. [Nothing Much Happens](https://www.nothingmuchhappens.com/) does this by shipping two favicons, one for light chrome and one for dark. A bright subject on a quiet ground can do the same job in one file. A full window scene at 16px turns into a brown square. A tight crop of the glowing chimney still reads as a lamp on `#1B1D27` and on a light tab.

Maskable icons are a separate file. The important art sits inside a circle whose radius is 40% of the image width (the centre 80%). The outer 10% may be cropped. The bitmap is opaque, because a transparent icon is placed on white. Do not mark one padded file as both `any` and `maskable` ([Maskable icons](https://web.dev/articles/maskable-icon)).

## The channel, and what other sleep channels do

Live channel: [Soft Glow Stories](https://www.youtube.com/@SoftGlowStories), id `UC57F4xOqI6JLolRMlJl4HAA`. The handle `@softglowstoriesyt` 404s. `@SoftGlowStories` is the live one.

- Avatar, requested at s800: `https://yt3.googleusercontent.com/T3pvWX-dmX_HpRYV1V0UwcvMKC1t0yg4UbWX7P6PSN-Eytse59cG0joktipxsD8YWeoe4c5q=s800` — 800×800, the oil lamp in the rainy window. The page `og:image` is the same file at s900 with a circular crop.
- Banner art, uncropped: `https://yt3.googleusercontent.com/5us1uKFs7zqAmciIR9tnv45NF9bBwoJrjA8V7rcqiWCJhlMtFFg_5oJypo_W0jglBPEL2SghsQ=w2560` — 2560×1440, snowy street, cream wordmark “Soft Glow Stories” already painted on. The channel page also serves a 2560×424 safe-area strip of that same art.

The supplied tight JPG is 64×64 of that same chimney. Against a 64px downsample of the live crop, the mean absolute channel difference is about 36/255: same lamp, already small. It is not the master for 180 or 512. The supplied full JPG is 7,983 bytes and does not decode (`broken data stream`). The live s800 is the file we used.

Sleep and ambient channels that keep a site and a YouTube channel feeling like one place reuse the channel’s own picture. Nothing Much Happens does not invent a second mark for the browser; the site icon is the channel’s icon, with a light and a dark version so the tab stays legible. This site was still drawing a candle. The drawing is gone wherever a logo appears.

The page palette already matches the channel art: ground `#1B1D27`, cards `#23232E`, cream `#F3EBDD` / `#E9DFC9`, brass line `#C9A86A`, lamp `#D88E34`. No new colours.

## Decisions

- **16 and 32, and the `.ico`.** Square crop of the chimney from the 800px master, then Lanczos down. The flame is the only thing that survives at 16px, and it holds on both tab colours, so one icon is enough.
- **Header, footer, and 404.** The full avatar, circular, at 32px (26px on a phone, 44px on the 404). At 32px the window and the lamp still read, and that circle is what the channel shows. A drawn candle next to it would be a second logo.
- **180, 192, and 512 `any`.** The full avatar, edge to edge, no extra padding. Apple’s own mask rounds the 180.
- **512 `maskable`.** Separate file. Opaque `#1B1D27`, avatar scaled to 410px (80%) and centred, so the lamp stays inside the safe circle. `purpose` is only `maskable`.
- **Default share image.** The 2560×1440 banner, cropped to 1200×630 by trimming a little sky and foreground, then downscaled. JPEG quality 84, 150 KB. The wordmark on it is the channel’s, not a second typesetting pass.
- **No `favicon.svg`.** A drawn SVG would win over the photograph in browsers that prefer SVG.

The lights-down control stays a small drawn lamp. It is an 18px button, not the logo. A photograph at that size would not read as a control.

## Audit

| File | Decision | Why |
| --- | --- | --- |
| Header mark (was an inline candle SVG) | Replace | At 32px the live avatar still reads, and it is the channel’s circle. |
| Footer mark (same candle) | Replace | Same lockup as the header. |
| `src/pages/404.astro` candle | Replace | The empty page was using the drawn stand-in. |
| Lights-down button SVG in the header | Keep | Control glyph at 18px, not a logo. |
| `public/favicon.ico` | Replace | Was a drawn lamp. Now 16 and 32 of the chimney. |
| `public/favicon-32.png` | Replace | Chimney crop, downsampled. |
| `public/favicon-16.png` | Replace | The link was already in the head; the file was missing or still the drawing. |
| `public/apple-touch-icon.png` | Replace | Full avatar at 180, from the 800px master. |
| `public/favicon.svg` | Keep gone | A drawn SVG would be preferred over the photo. |
| `public/icon-192.png` | Add | Full avatar, `purpose: any`. |
| `public/icon-512.png` | Add | Full avatar, `purpose: any`, 152 KB. |
| `public/icon-512-maskable.png` | Add | Padded safe-zone icon, 133 KB. Not also marked `any`. |
| `public/site.webmanifest` | Add | How the maskable icon is discovered. `theme_color` `#1B1D27`. |
| `public/images/avatar.webp` | Add | 256px WebP of the live avatar, 10 KB, used at 26–44px. |
| `public/images/og-home.jpg` | Replace | Was a different rainy street with our own type. Now the channel banner, 1200×630, 150 KB. |
| Homepage `og:image` | Keep | Tonight’s own YouTube still, not the default card. |
| `public/images/street/street-960.webp` | Keep | Homepage cinema plate. Rain, not the Christmas banner, and already sized. The banner has the wordmark painted on, so it would double the hero line. |
| `public/images/street/street-960.avif` | Keep | Same plate, smaller. |
| `public/images/street/street-1280.webp` | Keep | Desktop cinema plate. |
| `public/images/street/street-1280.avif` | Keep | Same plate, smaller. |
| `public/images/fog.webp` | Keep | Mist layer, not a logo. |
| `public/images/rain.svg` | Keep | Rain layer. |
| `public/images/rain-far.svg` | Keep | Far rain layer. |
| `public/images/mark.jpg` | Keep | Not referenced by a page. Rainy street study, not shown, not a logo. |
| `public/images/n14-scarborough.jpg` | Keep | Source plate for share cards, not a page image. |
| `public/images/n22-plymouth.jpg` | Keep | Source plate for share cards. |
| `public/images/n26-durham.jpg` | Keep | Source plate for share cards. |
| `public/images/n27-rye.jpg` | Keep | Source plate for share cards. |
| Start here | Keep | No image of its own. The three cards use night stills. |
| About | Keep | No image. |
| Catalogue empty state (“Nothing on this shelf.”) | Keep | Text only. No placeholder picture to replace. |
| Town empty state (“No public night is filed under this town yet.”) | Keep | Text only. |
| `public/images/stills/*.webp` (43 files, listed below) | Keep | Textless episode plates. One scene per night. Not logos, and not the channel avatar. |
| `public/images/cards/*-og.jpg`, `*-pin.jpg`, `*-story.jpg` | Keep | Per-night share crops of those stills, each under 200 KB. Not the default brand card. |

Night stills, all keep: `bath-night-mail`, `bristol-harbour`, `cambridge-tavern`, `chandlers-back-room`, `chester-rows-tavern`, `dundee-lighthouse`, `durham-bakehouse`, `dyers-loft`, `edinburgh-mail-at-berwick`, `edinburgh-night-mail`, `essex-tide-mill`, `exeter-bookshop`, `gloucestershire-choir-vestry`, `glove-makers-window`, `grasmere-cottage`, `harrogate-tea-room`, `haworth-snowed-in`, `leeds-mill-watch`, `lending-library`, `lincoln-clockmaker`, `nine-hours`, `norwich-bindery`, `oxford-bookshop`, `plymouth-cabin`, `rainy-victorian-rooms`, `rye-tea-room`, `scarborough-bakehouse`, `short-berwick`, `short-bristol`, `short-durham-christmas`, `short-harrogate`, `short-haworth-snow`, `short-norwich`, `short-plymouth`, `short-rye-christmas`, `short-scarborough`, `short-whitby`, `short-whitby-keeper`, `short-whitby-lantern-room`, `short-winchester`, `whitby-lighthouse`, `winchester-library`, `york-coaching-inn`.

Share cards follow the same slugs, three files each (`-og`, `-pin`, `-story`), including `short-whitby-keeper` and `short-whitby-lantern-room`. All keep.
