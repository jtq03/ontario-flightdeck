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

Preview release 0.3.0.

## Visual forecast update

The sky card remains a METAR observation, clearly labelled observed or saved. Its clouds and weather glyph reflect reported sky/weather conditions; the landscape is illustrative, not an airport map. The daylight phase and sun arc follow the selected airport’s coordinates and date. The moon is decorative and does not represent its current phase or position. Motion follows a local setting and the device reduced-motion preference.

**Hourly weather** is a separate Open-Meteo model outlook, with a selectable 24-hour temperature curve, precipitation probability and precipitation amount. It is not used as an airport observation or aviation forecast. Each location uses a fixed airport coordinate, metric units and UTC timestamps. The Worker batches three locations and caches the normalized response for ten minutes at `/api/outlook`. Missing fields remain unavailable; a failed model feed does not suppress METAR or TAF data. Forecast retrieval time is not claimed to be model issuance time.

**Aviation · TAF** displays forecast periods and keeps BECMG transition windows and TEMPO / PROB conditions separate. It does not interpolate precise hourly conditions, invent temperatures or silently fill absent group fields. The complete original report remains available.

The new vector icon is in `public/icon.svg`; regenerate its PNG exports with `npm run icons`. On iPhones that retain the previous Home Screen icon, remove and re-add the Home Screen shortcut to pick up the new artwork.

Hourly forecast attribution: [Open-Meteo](https://open-meteo.com/), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). This personal app uses the non-commercial service.

## Adaptive atmosphere update

The entire interface follows airport daylight: blue and gold by day, peach and rose around dawn and sunset, and deep purple at night. SunCalc calculates the solar altitude and sunrise/sunset at each airport, including seasonal changes. The palette is recalculated with the visible clock; no location permission is needed.

The METAR controls cloud cover, overcast, rain, snow and fog. Clear reports remove the cloud layers; overcast hides the sun, moon and stars. Snow adds animated flakes and pale ground cover. Unknown weather does not produce a sunny illustration. Artwork is an at-a-glance interpretation, not a flight condition, runway depiction or forecast. Saved observations retain their existing age and saved-copy labels.

The runway artwork is a scalable original SVG with consistent perspective and separate weather layers. Animation follows the app motion setting and reduced-motion preference. The characterful heading face is self-hosted Bricolage Grotesque, licensed under the [SIL Open Font License](public/fonts/OFL.txt). [SunCalc](https://github.com/mourner/suncalc) is vendored under its [BSD license](public/vendor/SUNCALC-LICENSE.txt); regenerate it after dependency updates with `npm run solar`. Tests include solar phases across seasons, weather layers and text/button contrast throughout a full day.

The atmosphere refresh is published at the main app address above; all three airports share the same adaptive theme system.
