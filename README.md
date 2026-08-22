# AERIS — Clean Air & Climate Resilience (BRICS Sustainability Challenge)

**Detect Pollution. Predict Its Movement. Act Before It Spreads.**

AERIS is a concept prototype for an AI-powered, federated climate action platform
that fuses citizen-sourced data, satellite signals, IoT sensors, and weather
models to detect hyper-local and cross-border pollution events across BRICS
cities — and predicts where that pollution is heading next.

> ⚠️ **This is a hackathon concept demo.** Hotspot detection, confidence scores,
> source attribution, and authority alerts shown in the UI are simulated for
> the purpose of this prototype. One thing *is* live: click any hotspot marker
> and the panel fetches a real-time AQI/PM2.5 reading for that exact coordinate
> from the free, no-key [Open-Meteo Air Quality API](https://open-meteo.com/en/docs/air-quality-api),
> so you can see how a real data feed would cross-check the simulated estimate.

## Features

- **Command Center** — a real, geographically-accurate world map (built from
  actual coastline data) with live-feeling pollution hotspots across all 5
  BRICS nations, each backed by a simulated multi-source confidence engine
  (satellite / sensor / citizen / weather / history).
- **Live cross-check** — a genuine API call to Open-Meteo for the clicked
  hotspot's real coordinates, shown alongside the simulated "fused estimate."
- **Predict & Movement** — AQI forecast out to 24h, plus a wind-driven
  movement model showing which downstream region pollution is heading toward.
- **Citizen Report** — simulated photo-upload → AI classification flow.
- **Climate Assistant** — a chat panel that answers using the actual on-screen
  event data.
- **Federated Network** — visualizes the "share model updates, not raw data"
  trust model across BRICS.
- **Intervention Simulator** — compares a "do nothing" vs. "take action"
  projection, plus past-prediction-vs-actual accuracy tracking.
- **Architecture** — a 7-layer technical diagram of how this would really be
  built in production.
- **Judge Mode** — a guided auto-tour that walks through every tab in ~90
  seconds, narrated, with no clicking required.
- Health-impact translation (AQI → cigarette-equivalent, children at risk),
  multi-language toggle, AQI ↔ µg/m³ unit toggle, search, notifications, and
  tooltips throughout.

## Project structure

```
.
├── index.html    # markup / structure
├── styles.css    # all styling
├── script.js     # all application logic (map, tabs, tour, live API call, etc.)
└── README.md
```

## Running it locally

No build step — it's plain HTML/CSS/JS. Just serve the folder:

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

Or open `index.html` directly in a browser (the live AQI cross-check needs
an internet connection to reach the Open-Meteo API; everything else works
fully offline).

## External dependencies

- [Chart.js](https://www.chartjs.org/) (via CDN, `cdnjs.cloudflare.com`)
- Google Fonts: Space Grotesk, Inter, JetBrains Mono (via CDN)
- [Open-Meteo Air Quality API](https://open-meteo.com/en/docs/air-quality-api) —
  free, no API key required, used only for the live cross-check feature
- World coastline data (public domain, via the `world-atlas` dataset) — used
  once at build time to generate the map's `<path>` geometry; no runtime
  dependency

## Data sources referenced in the concept (not connected in this demo)

CPCB, MEE, IBAMA, SAAQIS government air-quality webhooks; satellite AOD
feeds; IoT ground sensor networks — see the **Architecture** tab for how
these would plug into the real pipeline.
