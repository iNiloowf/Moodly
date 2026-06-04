# Moodly 🌸

A cute, minimal daily journal web app for tracking mood, energy, sleep, appetite, and focus in under 10 seconds.

## Features

- **Quick Check-in** — Log mood, energy, sleep, appetite, focus, habits & optional note
- **Journal Feed** — Aesthetic mood cards with human-friendly summaries
- **Timeline** — Vertical chronological view of all entries
- **Weekly Insights** — Rule-based pattern detection (no AI API)
- **Habit Tags** — Track gym, work, study, social, rest and see mood correlations
- **Profile** — Avatar, bio, wellness goal, sign out
- **Cloud sync** — Same account on phone & PC (with Supabase)

## Run locally

```bash
npm install
npm run dev
```

Open the URL shown in your terminal (usually `http://localhost:5173`). Best viewed on mobile or with browser dev tools in mobile mode.

## Cross-device login (phone + PC)

Accounts are **local-only by default** — an account created on PC won't exist on your phone until cloud sync is enabled.

### Setup Supabase (one time)

1. Create a free project at [supabase.com](https://supabase.com)
2. Open **SQL Editor** → paste & run `supabase/schema.sql`
3. Copy **Project URL** and **anon public key** from Settings → API
4. Create `.env` in the project root:

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

5. Restart the dev server: `npm run dev`
6. Rebuild for production with the same env vars

### Migrate your PC account

1. Log in on PC (existing local account)
2. Go to **Profile** → **Enable cross-device sync**
3. Enter your password → tap sync
4. On your phone: **Log in** with the same name & password

### New users

Sign up once on any device — then log in everywhere.

## Tech stack

- React 19 + TypeScript + Vite
- Tailwind CSS (pastel bullet-journal aesthetic)
- localStorage + Supabase (optional cloud sync)

## Project structure

```
src/
├── types/          # Shared types & constants
├── storage/        # Auth & entries (local + cloud)
├── lib/            # Supabase client
├── journal/        # Summaries & check-in flow
├── insights/       # Weekly insights engine
├── ui/             # Reusable components
└── pages/          # Screen components
supabase/
└── schema.sql      # Cloud database setup
```
