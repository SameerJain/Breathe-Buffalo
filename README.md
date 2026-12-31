# Breathe Buffalo

**[Open the map](https://breathe-buffalo.vercel.app)**

A map of the air people are breathing right now and current wildfires, made for the Clean Air Coalition of Western New York (CACWNY). Buffalo's own reading is in the corner.

![The United States with green, yellow and orange dots for air quality and red flames for wildfires](docs/desktop.jpg)

| Click a dot for its air quality | Click a flame for the wildfire |
|---|---|
| ![The Buffalo monitor, with an AQI of 34, Good](docs/buffalo.jpg) | ![The Aspen Acres fire in Colorado, 102,004 acres and 96% contained](docs/fire.jpg) |

It works on a phone too.

<img src="docs/phone.jpg" alt="The map on a phone" width="280">

These photos are from December 31, 2026. There are many more fires in summer.

## Where the data comes from

| What | Source | How current |
|---|---|---|
| Air quality | [AirNow](https://www.airnow.gov), the EPA's network of about 1,650 monitors reporting from the US, Canada and a few embassies | Hourly, and usually one to two hours behind |
| US wildfires | [NIFC](https://data-nifc.opendata.arcgis.com), the list US fire agencies share | Read each time the page opens |
| Wildfires elsewhere | [NASA EONET](https://eonet.gsfc.nasa.gov) | Fires first reported in the last 7 days |
| The map | [OpenFreeMap](https://openfreemap.org), from OpenStreetMap | |

All of them are free and none needs a key.

**Air quality** is the Air Quality Index (AQI), from 0 for clean air up past 300 for hazardous. Each dot uses the EPA's color for its monitor's worst pollutant out of fine particles (PM2.5), ozone and coarser dust (PM10). AirNow's files can't be read from a browser, so a small server function, `api/air.js`, trims them down first.

**US wildfires** are the ones less than 100% contained that either started or had an official incident report in the last 30 days. Prescribed burns are left out.

## Limits

- A dot is one monitor, not the whole area its color covers. The air a few miles away can be different.
- AirNow's hourly numbers are preliminary and can be corrected later. For health decisions, use [AirNow](https://www.airnow.gov).
- Some small US fires stay listed for a while after they're out, because nobody has closed them yet.
- NASA's list outside the US comes from satellites and misses small fires.
- The readings don't refresh by themselves. Reload the page for new ones.

If one source is down, the page says which one and still shows the rest. If the map stays blank, the browser's graphics acceleration is probably off, and the page says that too.

## What changed in December 2026

The first version, from November 2023, used Google Maps and NASA's fire list. Its air quality layer was only an example, with two fixed points that never changed. By 2026 NASA's list had grown to 7,214 "open" fires, most of them from 2024 or 2025, and the page froze trying to draw them. This version has real air quality readings, only current fires, and a map that needs no key.

## Run it yourself

You need [Node.js](https://nodejs.org) 22 or newer.

```sh
npm install
npm run dev
```

`npm test` runs the tests and `npm run build` makes the site in `dist/`. Vercel deploys every push to `main`.

| File | What it does |
|---|---|
| `src/feeds.js` | gets the readings and fires |
| `src/components/map.jsx` | the map, the dots and the messages |
| `api/air.js` | trims AirNow's files on the server |
| `src/aqi.js` | the AQI levels and colors |

## Credits

Made by [Sameer Jain](https://github.com/SameerJain) and [Jiahao Guo](https://github.com/jayceguo) for the Clean Air Coalition of Western New York.

- [Presentation](https://docs.google.com/presentation/d/1YqDIts5RC02-_AzrsYOhpd9Ybcsxji-y-9P8vS1WH-E/edit?usp=sharing)
- [Proposal](https://docs.google.com/document/d/1misqW2x4Rg2dPtgnNWyYSgn_wyjPlcDnPEjGJlTpyCw/edit?usp=sharing)
