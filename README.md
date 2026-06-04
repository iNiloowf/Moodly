# Moodly 🌸

A cute, minimal daily journal web app for tracking mood, energy, sleep, appetite, and focus in under 10 seconds.

## Features

- **Quick Check-in** — Log mood, energy, sleep, appetite, focus, habits & optional note
- **Journal Feed** — Aesthetic mood cards with human-friendly summaries
- **Timeline** — Vertical chronological view of all entries
- **Weekly Insights** — Rule-based pattern detection (no AI API)
- **Habit Tags** — Track gym, work, study, social, rest and see mood correlations

## Run locally

```bash
npm install
npm run dev
```

Open the URL shown in your terminal (usually `http://localhost:5173`). Best viewed on mobile or with browser dev tools in mobile mode.

## Tech stack

- React 19 + TypeScript + Vite
- Tailwind CSS (pastel bullet-journal aesthetic)
- localStorage for persistence

## Project structure

```
src/
├── types/          # Shared types & constants
├── storage/        # localStorage layer
├── journal/        # Summaries & check-in flow
├── insights/       # Weekly insights engine
├── ui/             # Reusable components
└── pages/          # Screen components
```
