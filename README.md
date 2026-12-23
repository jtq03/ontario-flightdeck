# Flightdeck

A personal, installable airport weather app for a student pilot, built for iPhone. Waterloo (CYKF) is home; twelve more southern Ontario airports are extras you can pin.

- App: https://jtq03.github.io/ontario-flightdeck/
- Cloudflare app and API: https://ontario-flightdeck.jtquerin.workers.dev
- API health: https://ontario-flightdeck.jtquerin.workers.dev/api/health

**This is not a complete preflight briefing.** NOTAMs, GFA, upper winds, SIGMETs, AIRMETs, PIREPs and cameras are links to official tools, not feeds in the app. Nothing here is a go decision.

## Tabs

| Tab | What it shows |
| --- | --- |
| Sky | The latest METAR as a scene, plus cloud layers, visibility, pressure, temperature spread and the last six hours of wind |
| Forecast | Hourly model outlook (Open-Meteo) or the airport's TAF |
| Flight | Runway wind components, your minimums, density altitude, daylight, links to official briefing tools |
| Reports | Original METAR and TAF. Tap any code to decode it |
| Settings | Airports, minimums, refresh, launch animation, sky motion |

Swipe the Sky to change airports, pull down to refresh. `?view=forecast` (or `flight`, `reports`, `settings`) opens a tab directly.

## Rules the app keeps

- Missing data is shown as missing. It is never guessed, and never counts as meeting a minimum.
- Saved reports are always labelled with their age. A failed source does not hide a working one.
- There are no default minimums. She sets them, ideally with her instructor.
- TEMPO, PROB and BECMG groups stay separate from the prevailing forecast.
- The hourly outlook is a model, not an aviation forecast, and is labelled that way.
- The sky and landmarks are illustrations, not an airport map.

Runway components use true headings against true METAR wind, and report the gust as well as the steady wind. Runway data in `public/airports.js` was entered by hand from [OurAirports](https://ourairports.com/data/), using threshold coordinates where the listed heading was wrong. **Check it against the current CFS.** Runway closures are NOTAMs and are not in the app. Density altitude is an estimate from reported temperature and altimeter; dew point is not included.

## Design

The reference is the mid-century travel poster: flat ink layers, hard edges, light from the right, paper grain, a banded sun, and one landmark per airport. Colours follow the real daylight at each airport and the reported weather. Text over the sky is kept at 4.5:1 contrast or better.

The app and icon share four inks: sky blue `#599bb3`, navy `#1b3544`, cream `#fdf6e4` and one yellow accent, `#e6aa4a`. Yellow is used sparingly, for the sun, the wind and what is active. Field strips are a muted wheat so they do not fight the blue. Brick red is kept for landmarks and for anything outside her minimums.

## Run locally

Node 24 or later:

```sh
npm ci
npm run dev          # real weather, http://127.0.0.1:4173
npm run dev:sample   # made-up weather, works offline
npm run check
npm test
```

After changing anything in `public/`, run `npm run shell`. It updates the service worker version so installed copies are offered the update. A test fails if you forget.

`npm run icons` rebuilds the icons and iPhone launch images. `npm run solar` rebuilds the vendored SunCalc.

### Add an airport

Add one entry to `public/airports.js`; the app and the Worker both read it. The `art` value picks a landmark from `public/scene.js`. Tests check that each runway heading agrees with its painted number.

## How it fits together

`iPhone app → Cloudflare Worker → NOAA AWC and Open-Meteo`

| Endpoint | Returns | Cache |
| --- | --- | --- |
| `/api/weather` | Latest METAR and TAF for every airport | 2 minutes |
| `/api/history` | About seven hours of METARs, for trends | 5 minutes |
| `/api/outlook` | Hourly model forecast | 30 minutes |
| `/api/health` | Service status | |

There is no build step, database, account or API key. Station and product queries are fixed, so the Worker is not an open proxy. Pins, minimums and saved reports stay in the browser. The published pages are public to anyone with the address.

## Deploying

A push to `main` publishes to both GitHub Pages and Cloudflare, after `npm run check && npm test`. Preview builds are off. `public/config.js` holds the Worker address used by the Pages copy. For a manual Worker deploy, use `npx wrangler login` then `npm run deploy`.

## On the iPhone

Safari → Share → Add to Home Screen. If an older version is already there, remove it and add it again to pick up the new status bar and launch images. iOS does not refresh the app while it is closed.

Have her compare a few airports with [CFPS](https://plan.navcanada.ca/wxrecall/) before relying on it, and confirm the runway numbers and minimums with her instructor.

## Sources and licences

- [NOAA Aviation Weather Center](https://aviationweather.gov/data/api/): METAR and TAF
- [Open-Meteo](https://open-meteo.com/), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), non-commercial service: hourly outlook
- [OurAirports](https://ourairports.com/data/): runways and coordinates
- [SunCalc](https://github.com/mourner/suncalc), [BSD](public/vendor/SUNCALC-LICENSE.txt): daylight
- Bricolage Grotesque, [SIL Open Font License](public/fonts/OFL.txt)

NAV CANADA's [terms](https://www.navcanada.ca/en/terms-of-use.aspx) restrict putting its data into other software. Get permission before adding any CFPS feed, and do not swap in a partial NOTAM source.
