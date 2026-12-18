# REVERIE — Moon Wave

> *Find your feeling. Lose yourself in the music.*

**REVERIE (Moon Wave)** is an audiovisual music player and cinematic lyric visualizer built with React, TypeScript, Vite, Tailwind CSS, Framer Motion, WebGL2, and the Web Audio API. Every track in the archive opens into its own living atmosphere with frame-accurate lyric synchronization, beat-reactive visuals, and bespoke song-specific visual worlds.

---

## Highlights

- **23-Track Auto-Discovered Local Library**
  - Custom Vite plugin (`vite-plugin-reverie-library.ts`) automatically scans `songs,lyrics,coverpghoto/` for audio, cover art, and lyrics, plus `photos/` for scenic backdrops.
  - Browse via **Library**, **Explore** (artist filters, mood tags, and *Surprise Me* shuffle), and **Collections** (emotional mood collections, favourites, and custom persistent playlists).
  - Interactive **Featured Experience**, **Recently Added** carousel, and **Mood of the Moment** strip.
- **22+ Exclusive Song-Specific Lyric Worlds**
  - Individually art-directed full-screen visual environments and lyric treatments tailored to each track (including *Memory Horizon* for *End Of Beginning*, *Unbroken Ash* for *The Last Stand*, and 21 dedicated worlds for Don Toliver, Travis Scott, Kanye West, Arctic Monkeys, Tame Impala, C418, Lena Raine, ORANGE RANGE, Reble, and Txmy).
  - Full preservation of the core lyric treatment library (`AUTO`, `FLOATING_TYPE`, `TYPEWRITER_WHISPER`, `CINEMATIC_SUBTITLE`, `KINETIC_FLOW`, `POETIC_MINIMAL`, `NEON_ECHO`, and more) with live switching and sync calibration.
- **Audio-Reactive & Beat-Synced Engine**
  - Real-time Web Audio API FFT analysis (`AudioEngine.ts`, `AudioReactiveEngine.ts`) paired with precomputed beat grids (`src/data/songBeats.json`) and a `Beats: ON / OFF` toggle.
  - Line- and word-level synchronized lyrics (`src/data/songs.json`, `LyricsSynchronizer.ts`) with optional translated subtitles (Hindi & Japanese) and an interactive tap-to-calibrate sync tool.
- **Living Backgrounds & Sliced Waves**
  - Time-of-day and season-aware **Atmosphere Engine** (Morning, Afternoon, Evening, Midnight × Winter, Monsoon, Summer, Autumn + Cosmic Drift nebula, Glitter Warp, Aurora Blur, Grain Mass).
  - WebGL2 **Sliced Waves** interactive home background with a live **Customize** side drawer (colors, ribbons, spacing, perspective, curve, blur, glow, slices, grain, mouse interaction) and a top-right `Waves: ON / OFF` toggle.
- **Tactile Web Audio UI Click Sounds**
  - Synthesized zero-latency micro-interaction sounds (`SoundEffectsEngine.ts`) across buttons, switches, song cards, and sliders, toggleable inside the **Atmosphere** menu.
- **Playback Controls & Personalization**
  - Persistent bottom mini-player, full-screen cinematic stage, shuffle, single-track loop (`Loop Off` by default), favourites, saved lyric moments, custom playlists, and `Reduced Motion` support stored in `localStorage`.

---

## Tech Stack

- **Frontend:** React 19, TypeScript 5.7, Vite 6
- **Styling:** Tailwind CSS 4
- **Motion & 3D / Shaders:** Framer Motion, GSAP, Three.js, custom WebGL2 & Canvas 2D shaders
- **Icons:** Lucide React
- **Audio:** HTML5 Audio + Web Audio API (`AnalyserNode` + procedural SFX synthesis)

---

## Project Structure

```text
├── index.html
├── vite.config.ts
├── vite-plugin-reverie-library.ts   # Auto-discovers local songs, covers & scene photos
├── photos/                          # Scenic backdrop photography
├── songs,lyrics,coverpghoto/        # Local track folders (audio + cover + lyrics)
├── scripts/                         # Audio & beat helper scripts
└── src/
    ├── App.tsx
    ├── components/
    │   ├── Atmosphere/              # Living skies, Cosmic Drift, Glitter Warp, Aurora, Popover
    │   ├── CinematicPlayer/         # Full-screen player & floating MiniPlayerBar
    │   ├── LyricsEngine/            # Active lyric renderer & translation subtitles
    │   ├── LyricTreatments/         # Core treatments + exclusive/ song-specific worlds
    │   ├── MusicLibrary/            # Library, Explore, Collections & Playlists UI
    │   └── reactbits/               # SlicedWaves WebGL2 background, Customizer & SmoothCursor
    ├── data/
    │   ├── collections.ts           # Emotional mood collections
    │   ├── localLibrary.ts          # Song metadata & verified timing loader
    │   ├── songs.json               # Verified synced lyrics & translations
    │   └── songBeats.json           # Precomputed beat timestamps
    ├── engines/
    │   ├── AtmosphereEngine.ts
    │   ├── AudioEngine.ts
    │   ├── AudioReactiveEngine.ts
    │   ├── ExclusiveTreatmentRegistry.ts
    │   ├── LyricsAnimationController.ts
    │   ├── LyricsSynchronizer.ts
    │   ├── PersonalizationEngine.ts
    │   └── SoundEffectsEngine.ts
    └── types/reverie.ts
```

---

## Getting Started

### Prerequisites

- **Node.js** 18+ and **npm**

### Install & Run Locally

```bash
npm install
npm run dev
```

Open the local Vite URL printed in your terminal (usually `http://localhost:5173`).

### Production Build

```bash
npm run build
npm run preview
```

---

## Adding Your Own Songs

Create a new folder inside `songs,lyrics,coverpghoto/` containing:
1. An audio file (`.mp3`, `.m4a`, `.wav`, `.ogg`, or `.flac`)
2. An optional cover image (`.jpg`, `.jpeg`, `.png`, or `.webp`)
3. Optional `.lrc` / `.txt` lyrics (or add verified timings to `src/data/songs.json`)

Restart or reload the dev server — `vite-plugin-reverie-library.ts` automatically discovers and adds the track to your library.
