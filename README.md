# 🏎️ F1 Live Track Visualizer

A web-based Formula 1 race visualization tool that renders all 20 cars moving across the actual circuit in real time — powered by the [OpenF1 public API](https://openf1.org).

> **Status:** 🚧 In development — Phase 1 of 4

---

## What is this?

F1 broadcasts show you one car at a time. This project shows you **everything at once**.

Pick any race from 2023 onwards, and watch all 20 cars move around the actual circuit layout — drawn automatically from telemetry data — with live stats for each driver: speed, gear, tyre compound, race position, and gap to the leader.

No paid subscriptions. No proprietary data feeds. Just the free [OpenF1 API](https://openf1.org) and a browser.

![Screenshot placeholder](./public/screenshot-placeholder.png)

---

## Features (v1)

- 🗺️ **Auto-generated circuit map** — the track outline is derived from real GPS/telemetry coordinates, not a static image
- 🚗 **20 cars as live dots** — each coloured with the real team colour (Ferrari red, Mercedes teal, etc.)
- ▶️ **Replay controls** — play, pause, reset, and speed up to 5×
- 📊 **Driver telemetry panel** — position, speed (km/h), current gear, tyre compound, gap to leader
- 🏁 **Session selector** — browse by year → Grand Prix → session type (Race, Qualifying, Practice)

---

## How the Data Works

The OpenF1 API is **free for all historical data from 2023 onwards**. Real-time live data requires a paid plan, so this project uses a **controlled replay** approach:

```
┌──────────────────────────────────────────────────────────┐
│  1. User selects a session (e.g. Brazil 2024 — Race)     │
│  2. App fetches ALL location data for that session       │
│  3. Data is grouped into time-indexed "frames"           │
│  4. A replay loop plays frame-by-frame at chosen speed   │
│  5. Driver panel syncs telemetry to the current frame    │
└──────────────────────────────────────────────────────────┘
```

### The Circuit Drawing Problem

The OpenF1 API does not serve circuit SVGs or images. Instead, it streams each car's **3D position in metres** (x, y, z) ~3.7 times per second during a session.

To draw the circuit, we:
1. Take the full location history of one reference driver
2. Extract the `x, y` coordinates (ignoring `z` altitude)
3. Normalise the coordinate space to fit the SVG viewport
4. Render it as a `<polyline>` — giving us a perfect circuit outline

The same coordinate system is used to position all 20 car dots in real time.

---

## API Endpoints Used

| Endpoint | Purpose |
|---|---|
| `GET /sessions` | Browse available GPs and session types |
| `GET /meetings` | Grand Prix metadata (circuit name, country) |
| `GET /drivers` | Driver info: name, number, team, team colour, photo |
| `GET /location` | Car coordinates (x, y, z) at ~3.7 Hz — **core data** |
| `GET /car_data` | Speed, gear, throttle, brake, DRS, RPM |
| `GET /intervals` | Gap between drivers and to the leader |
| `GET /position` | Race position changes over time |
| `GET /stints` | Tyre compound and age per stint |
| `GET /laps` | Lap times, sector times |

All requests go directly to `https://api.openf1.org/v1` — no backend proxy needed.

---

## Tech Stack

| Layer | Technology | Why |
|---|---|---|
| Framework | React 19 + Vite | Fast setup, reactive state |
| Rendering | SVG (inline) | Direct mapping from API coordinates |
| Styling | Tailwind CSS v4 | Rapid prototyping |
| HTTP | Native `fetch` | No extra dependencies |
| Animation | `requestAnimationFrame` | Smooth, performant loop |

---

## Project Structure

```
formula1livedata/
├── CLAUDE.md                  ← Development plan and session guide
├── index.html
├── vite.config.js
├── tailwind.config.js
└── src/
    ├── main.jsx
    ├── App.jsx
    │
    ├── api/
    │   └── openf1.js          ← All OpenF1 API calls in one place
    │
    ├── components/
    │   ├── SessionPicker.jsx  ← Year → GP → session type selector
    │   ├── TrackMap.jsx       ← Main SVG container
    │   ├── TrackOutline.jsx   ← Circuit path from location data
    │   ├── CarDot.jsx         ← Animated dot per driver
    │   ├── DriverList.jsx     ← Right-side telemetry panel
    │   ├── DriverCard.jsx     ← Per-driver stats card
    │   └── PlaybackControls.jsx ← Play / Pause / Speed controls
    │
    ├── hooks/
    │   ├── useSession.js      ← Session loading and data fetching
    │   └── useReplay.js       ← Frame loop, playback state
    │
    └── utils/
        ├── normalize.js       ← Coordinate normalisation to SVG space
        ├── groupFrames.js     ← Group location data by timestamp
        └── teamColors.js      ← Fallback team colour map
```

---

## Getting Started

```bash
# Clone the repo
git clone https://github.com/YOUR_USERNAME/formula1livedata.git
cd formula1livedata

# Install dependencies
npm install

# Start dev server
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

No environment variables or API keys required.

---

## Development Roadmap

This project is being built in 4 focused sessions:

| Phase | Status | Goal |
|---|---|---|
| **Phase 1** — Skeleton | 🚧 In progress | API connected, session picker, driver list |
| **Phase 2** — Circuit | ⏳ Planned | Circuit drawn in SVG, static car positions |
| **Phase 3** — Animation | ⏳ Planned | Cars moving, replay controls working |
| **Phase 4** — Polish | ⏳ Planned | Full telemetry panel, visual design complete |

See [CLAUDE.md](./CLAUDE.md) for the detailed technical plan per phase.

---

## Known Limitations

- **No live data** — the OpenF1 free tier covers historical data from 2023 onwards only. Live race data requires a [paid OpenF1 subscription](https://openf1.org/#pricing).
- **Location data volume** — a full race session contains ~500k position points per driver. The app downsamples this for performance.
- **Lateral circuit accuracy** — the OpenF1 location data lacks precise lateral placement, so the circuit outline is an approximation of the real track width.
- **Team radio** — the API provides only a curated subset of radio communications, not the full feed.

---

## Data Source

All data is provided by **[OpenF1](https://openf1.org)** — an open-source, community-built F1 data API.

- API docs: https://openf1.org/docs
- Data coverage: 2023 season onwards
- Update frequency: historical data updated continuously; live data via paid plan

---

## License

MIT — do whatever you want with it.

---

*Built as a learning project and design experiment. Not affiliated with Formula 1, the FIA, or OpenF1.*
