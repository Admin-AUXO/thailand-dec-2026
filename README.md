# Thailand Dec 2026: two private trip sites

One Astro project that builds two installable web apps for GitHub Pages:

- `/her/`: her guide for 5 to 11 Dec (day plan, stays with Thai addresses, Thailand Quest game, packing, phrases, photos). Prices in £ with baht for cash. No cannabis, no dating phrases, no care notes, none of his solo days.
- `/trip/`: his quick-access site for 4 to 16 Dec (today view, bookings with Thai addresses, days, pins, transport, money, food, smoking, health, phrases including the dating sheet, poses, care notes, packing, her progress).

Live: https://admin-auxo.github.io/thailand-dec-2026/her/ and https://admin-auxo.github.io/thailand-dec-2026/trip/

## Privacy

GitHub Pages is public, so every HTML page is encrypted at build time with StatiCrypt (AES-256, PBKDF2 key from the passphrase). Each site has its own passphrase and its own salt. The lock screen offers "Remember me on this device" (30 days), and the remembered hash is stored under a per-site localStorage key, so each phone unlocks once per site.

- Passphrases and the data key live only in GitHub Actions secrets (`HER_PASSPHRASE`, `TRIP_PASSPHRASE`, `DATA_KEY`, `HER_SALT`, `TRIP_SALT`) and in the gitignored `.secrets.env` next to this file.
- Photos are inlined into the encrypted pages as small WebP data URIs (converted at build), so no image is a public file. Only the manifest, icons and service worker are plain files (they hold no trip content).
- The trip content (JSON, markdown copies and resized photos) is committed only as `data.enc`, sealed with AES-256-GCM using `DATA_KEY`. The workflow opens it at build time. No trip data is readable in the repository, but page names, section titles, code and this README are, so keep the repository private or accept that before publishing it.
- Every page carries `noindex`.
- Limits: anyone with a passphrase can read that whole site. A remembered phone stays unlocked until its browser data is cleared.

## Data flow

The content is not hand-copied. `scripts/export-data.py` reads the trip folder one level up (`itinerary-4-16-dec.md`, `pins-and-stops.md`, `costs.md`, `care-one-pager.md`, `solo/solo-10-16-dec.md`, the pins CSV, `_build-trip/data/her-pages.json`, the checklist `_build-checklist/make.py`, the phrase builders, the poses builders and the cheat sheet) and writes `data/`. `scripts/seal.mjs` packs `data/` into `data.enc`.

Update after the plan changes:

```
set -a; . ./.secrets.env; set +a
npm run data
git add data.enc && git commit -m "Refresh trip data" && git push
```

Pins with an empty `Latitude` in `_build-trip/data/extra-pins.json` use their `Query` text as a Google Maps search. The "More places" lists on both sites (`src/components/MorePlaces.astro`, parsed by `src/lib/moreplaces.ts`) come from the `## More places` section of `pins-and-stops.md`: bold lines inside a base set the group (Eat, Bakery and dessert, Bars), and his site filters them with chips while her site shows Beyond Thai food, Sweet stops and Evening drinks for her bases only, skipping anything cannabis-related.

Long timeline titles are split in the export: a short bold title and the detail on the grey note line (`split_what` in `export-data.py`).

Her badges unlock by rules in `src/client/app.js` (`RULES`) matched on the badge name; a badge with no rule is a manual tick. The quest cards, points, tiers and packing items come straight from `make.py`.

## Build and deploy

```
npm ci
node scripts/seal.mjs open          needs DATA_KEY
npm run build                       SITE_URL and BASE_PATH set for Pages
node scripts/finish.mjs             needs the passphrases and salts
```

`finish.mjs` encrypts every page, adds the manifest and iOS tags to the lock screen, and writes `sw.js` per site. It stops the build if a private word is on a her page or a page is not encrypted. The workflow `.github/workflows/deploy.yml` does all of this on every push to `main`.

## Installable and offline

Each site has a web app manifest (standalone, icons 192, 512 and maskable, scope under its own base path) and a service worker that precaches every page of that site. Pages are served from the cache without re-downloading; a new deploy installs a new cache and shows on the next open. Pages are cached as ciphertext and decrypted on the phone, so offline works behind the encryption after the first visit. Android Chrome shows an Install button; iOS Safari shows an "Add to Home Screen" hint. iOS keeps separate storage for the Home Screen app, so unlock once inside it.

## Tracking, history and sync

Ticks, notes and packing live in localStorage first. Every change is appended to an event log (time, device label, item, old and new value). The History page filters by type, undoes recent changes, restores to any point, exports and imports a JSON backup. With `PUBLIC_SUPABASE_URL` and `PUBLIC_SUPABASE_ANON_KEY` set, changes also sync to Supabase; see `docs/supabase.md`. The header pill shows Sync off, Sync on, Syncing or Offline.

## Developing

`npm run dev` after `node scripts/seal.mjs open` (or `npm run data`). Tabs: Her is Today, Days, Quest, Pack, Phrases; Trip is Today, Days, Places, Phrases, More. Append `#2026-12-06T07:30` to the Today URL to preview another date and time.

## Links and layout

`src/lib/links.ts` links place names, phone numbers and services on every page at build time (first mention per block) and keeps numbers with their units on one line. Add a name to `ALIAS` (a pin in the CSV) or `SEARCH` (a Google Maps search). Timeline rows show a pin button, long notes fold after three lines, and pages go to two columns from 900 px.

## Focus, expenses and notes

- **Focus now** (Today): uses Thai time and the day's rows to show the current item, time left, what is next, an early start tomorrow and dated to-dos (`prep` in each `index.astro`). Done hides an item and moves the focus on, with undo. Preview any moment with `#2026-12-06T09:00`.
- **Expenses** (`ex-` private, `exs-` shared) and **notes** (`jn-`) are JSON strings in the same store, so history, backup and sync cover them. The exchange rate is fixed when an expense is added. Each site loads only the other site's `exs-` rows.
- **Colours:** ink, one accent per site (anything tappable) and teal (times, prices, done). Tokens are at the top of `app.css`.
- **Search:** `scripts/index.mjs` runs after `astro build`, adds anchors and contents chips, and puts the index inside the encrypted More page.

Icons are from Lucide (ISC licence), stored in `src/lib/icons.json` and, as CSS masks for buttons and chevrons, in `src/styles/icons.css`.

## Tools, weather and the short undo list

- **Tools:** converter, bill splitter, big-text card, weather and clock. Everything but the weather works offline.
- **Weather:** `src/client/live.js` asks Open-Meteo (no key) for the base of the day and caches it for 90 minutes. Only fixed city coordinates are sent, never the phone's location.
- **Undo:** the old history log is gone. The last 60 changes are kept, repeat edits within 10 minutes count as one, and Backup and sync shows the 10 that can still be undone.

## Food and care

- **Food:** `src/lib/food.ts` holds dishes with what they usually contain. Each person's diet is `jr-food`; hers is shared so his app can order for her. Dishes that clash move to "Ask first", never hidden.
- **Check-in:** her feeling (`jr-feel`, valid three hours) and wish (`jr-wish`) appear on his Today, which syncs every minute while open.
- **Care:** timed ideas come from `care-now.json` in the trip folder, sealed with the rest of the data and used only on his Today.
