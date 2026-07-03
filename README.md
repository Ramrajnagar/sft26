# VoiceBridge

> **Clinical speech therapy beyond the clinic.**

AI-powered speech therapy platform for children with articulation disorders, stuttering, and speech delay. Children practice at home every day, parents monitor progress, and therapists remotely track improvement using real voice analytics.

---

## Live Demo

```
npm install && npm run dev
```

Open [http://localhost:5173](http://localhost:5173) and select a demo role to enter the platform.

---

## Features

### 🎮 Speech Rocket — Voice-Controlled Game
- HTML5 Canvas game driven entirely by microphone input
- **Amplitude** controls vertical thrust — speak louder to fly higher
- **Pitch** controls steering — high pitch turns right, low pitch turns left
- Procedurally generated obstacles, parallax star background, particle flame trails
- Web Audio API synthesized sound effects (coin collect chime, crash explosion, thrust hum)
- Local-storage leaderboard with per-patient high scores

### 🗣 Phoneme Practice — Therapeutic Speech Exercises
- Real-time audio analysis via Web Audio API (FFT, amplitude, pitch via autocorrelation)
- **English + Hindi** bilingual practice modes — dynamically loaded target word sets
- Background noise calibration routine (1.5s ambient noise floor measurement)
- Adaptive difficulty — automatically scales accuracy target based on session history
- Metric explanations with hover-activated tooltips (Acoustic Match, Confidence, Consistency, Stability)
- Offline-first: exercises completed without internet are queued and synced on reconnect

### 🏥 Clinical Dashboard — Therapist Portal
- 30-day compliance heatmap (Git contribution-style calendar)
- Animated charts: weekly accuracy trends, speech profile radar, duration bars, stability area
- Session Playback Synthesizer — compare target vocal envelope vs. patient articulation
- AI Clinical Assistant — context-aware treatment recommendations based on recent session data
- Interactive clinical notes with category tags (Clinical, General, Incident)
- **Print-to-PDF** clinical assessment report (HIPAA-styled layout)

### 👨‍👩‍👧 Parent Portal
- Virtual sticker cabinet — unlockable rewards for practice milestones
- Teletherapy booking calendar with appointment management
- Daily reminder scheduler (choose time + practice days)
- Phoneme breakdown progress bars per sound target
- Full session history with scores and durations

### 🌐 App Shell
- Online/Offline sync toggle with queue counter
- Accessibility panel — High-Contrast mode, Text Scale (Small/Normal/Large)
- Animated sidebar navigation with layout-aware active indicators
- Smooth page transitions via Framer Motion
- Role-based access (Therapist, Parent, Child)

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | React 19 + TypeScript + Vite 8 |
| Styling | TailwindCSS v4 |
| State | Zustand |
| Charts | Recharts |
| Animation | Framer Motion |
| Audio | Web Audio API (AudioContext, AnalyserNode, FFT, autocorrelation pitch) |
| Forms | React Hook Form + Zod |
| Routing | React Router v7 |
| Icons | Lucide React |

---

## Architecture

```
src/
├── components/
│   ├── audio/          # Mic button, waveform, spectrogram, phoneme analyzer
│   ├── dashboard/      # Charts, progress visualizations
│   ├── game/           # Rocket game canvas engine
│   ├── layout/         # Sidebar, header, app shell
│   └── ui/             # Reusable primitives (Button, Card, Badge, etc.)
├── hooks/              # useAudioEngine, useGameLoop, useMicPermission
├── pages/              # Home, Login, Game, Therapy, Dashboard, Parent
├── services/           # AudioEngine class, SpeechAnalysis, MockData generator
├── store/              # Zustand stores: auth, game, therapy, task
├── theme/              # Design tokens
└── types/              # Full domain type system
```

---

## Data Model

- **50 seeded historical therapy sessions** across 5 mock patients spanning 6 weeks
- Realistic improvement curves: accuracy, consistency, voice stability, phoneme holds
- English + Hindi phoneme word banks (r, s, sh, th, p, b, m, l, k, g, ch, j / र, स, श, थ)
- Clinical notes, therapist bookings, sticker rewards, offline sync queue

---

## Accessibility

- ARIA labels on all interactive elements
- Keyboard navigable sidebar and modals
- High-contrast filter mode via CSS `filter: contrast(1.2)`
- Global text scale (85% / 100% / 115%) via CSS `font-size` on `:root`
- Print-friendly clinical report layout (`@media print`)

---

## Performance

- TypeScript strict mode — zero type errors
- Production bundle: **950 KB** (~280 KB gzipped)
- Vite HMR for sub-100ms development feedback

---

## Samsung Solve for Tomorrow Alignment

This prototype demonstrates a realistic clinical direction for AI-assisted home speech rehabilitation. Key differentiators:

- **Privacy-first**: All audio analysis happens on-device via Web Audio API — no audio data leaves the browser
- **Offline-first**: Children can practice without internet; sessions sync automatically when reconnected
- **Multilingual**: Bilingual exercise support (Hindi + English) with architecture designed for Indian language expansion
- **Adaptive**: Difficulty automatically adjusts based on rolling session performance
- **Clinical-grade**: Therapist workflow mirrors real EHR systems (notes, risk levels, compliance tracking, printable reports)

---

## License

MIT — Built for Samsung Solve for Tomorrow 2026
