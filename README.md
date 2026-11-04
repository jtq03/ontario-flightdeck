# Flightdeck · Southern Ontario

A personal, installable iPhone weather dashboard for **CYKF (Waterloo), CYXU (London), and CYYZ (Toronto Pearson)**.

## Published app

- App: https://jtq03.github.io/ontario-flightdeck/
- Cloudflare app and API: https://ontario-flightdeck.jtquerin.workers.dev
- API health: https://ontario-flightdeck.jtquerin.workers.dev/api/health

GitHub Pages and Cloudflare Workers Builds are both connected to `main`. Each runs the app checks before deployment. Cloudflare uses `npm run check && npm test` followed by `npx wrangler deploy`; preview builds are disabled. No local Cloudflare credentials are needed to publish a source update.

## What works

- Live METAR / SPECI and TAF reports via the documented NOAA Aviation Weather Center API.
- Decoded observation metrics, complete original reports, UTC and Eastern clocks.
- Per-product source timestamps, observation ages, TAF validity and explicit saved-copy / unavailable states.
- Two-minute Worker cache; optional five-minute foreground refresh; refresh on returning to the app.
- Airport preference stored locally, offline app shell and clearly labelled last-known reports.
- iPhone Home Screen manifest and icons; responsive desktop and phone layouts.

## Current limits

**This is not a complete preflight briefing.** NOTAMs, Canadian GFA, upper winds, SIGMETs, AIRMETs, PIREPs and cameras open official tools. They are **not live integrated feeds**. The app does not claim NOTAM completeness, Canadian VFR eligibility, or flight safety. Airport choices are not passed into CFPS.

NAV CANADA's [terms](https://www.navcanada.ca/en/terms-of-use.aspx) restrict integrating its site/database into other software. Before adding CFPS-derived feeds, establish permission and a supported access method. Do not silently replace a complete Canadian NOTAM search with a limited international feed.

## Architecture

`iPhone PWA / GitHub Pages → Cloudflare Worker /api/weather → NOAA AWC METAR + TAF`

Cloudflare can also serve the same `public/` files, giving a working app at its workers.dev address. No database or paid services are required by the code. Published pages are reachable by anyone with their address; this is not an authenticated private service. Preferences and saved reports stay in each browser. No personal information or API secrets are in the frontend.

## Run locally

Node 24 or later:

```sh
npm ci
npm run dev
```

Open `http://127.0.0.1:4173`. This uses real upstream weather, not sample fixtures.

```sh
npm run check
npm test
```

Tests cover partial/full source failure, missing data, unknown ceiling, forecast validity, response validation, latest-report selection, and preserving fetch times on cache hits.

## Cloudflare

```sh
npx wrangler login
npm run deploy
```

`wrangler.jsonc` serves the app and the Worker together. No API key is required for NOAA weather. API station and product queries are fixed to prevent an open arbitrary proxy. Public API responses allow cross-origin reads so GitHub Pages can use the Worker. Cache API storage is per Cloudflare location; it is not a global persistent store.

## GitHub Pages

1. Set the repository Pages source to **GitHub Actions**.
2. Set `public/config.js` `apiBase` to the deployed Worker HTTPS origin.
3. Push to `main`. `.github/workflows/pages.yml` checks the app and publishes `public/`.

All frontend paths are relative so project-site subdirectories work, including the service worker and manifest. Never put Cloudflare tokens in `config.js`.

## iPhone installation

Open the published URL in Safari → Share → Add to Home Screen → Add. Keep Open as Web App enabled if offered. iOS does not keep the app polling while it is closed.

## First pilot review

Ask her to compare each airport's original report against CFPS, check the format and units, test airport switching and Home Screen installation, and identify which official products she uses before a lesson. Test offline mode and verify saved reports are unmistakable. Confirm NOTAM, GFA and advisory access with her instructor; do not treat the dashboard alone as a briefing.

## Sources

- [NOAA AWC API](https://aviationweather.gov/data/api/)
- [NAV CANADA weather and NOTAM](https://plan.navcanada.ca/wxrecall/)
- [NAV CANADA flight planning guidance](https://www.navcanada.ca/en/flight-planning/flight-planning-and-reporting.aspx)

Preview release 0.1.0.
