# Still Loading

Still Loading is a React + TypeScript idle pet web game about caring for a tiny loading spinner with feelings, cache problems, RAM hunger, and a suspicious relationship with 99%.

## Features

- Idle loading pet with mood, stats, dialogue, upgrades, skins, evolutions, and achievements.
- Core care loop: Feed RAM, Clean Cache, Comfort.
- 99% Crisis mini-game where the correct move is doing absolutely nothing.
- Side mini-games: Cache Cleaner, Feed RAM, Popup Exorcism.
- Upgrade branches: Spin Mastery, Emotional Firmware, Cache Management, Error Handling.
- Save/load with localStorage, capped offline progress, reset save, and daily report export.
- Responsive indie web game UI with CSS animations and sound placeholders.

## Run Locally

```bash
npm install
npm run dev
```

Then open:

```text
http://127.0.0.1:5173/
```

## Build

```bash
npm run build
```

Preview a production build:

```bash
npm run preview
```

## Project Structure

```text
src/
  components/          Shared layout/header components
  data/                Static game data: dialogue, upgrades, skins, achievements
  features/
    achievements/      Achievement/progression logic and UI
    dialogue/          Dialogue selection system
    minigames/         Crisis99 and side mini-games
    pet/               Pet UI and core game reducer logic
    save/              localStorage save/load and daily report
    stats/             Stats/resources panels
    upgrades/          Upgrade and skin UI/utilities
  hooks/               Game loop hook
  styles/              Global CSS
  types/               Shared TypeScript game types
  utils/               Small utility helpers
```

## Deploy

Still Loading is a static Vite app with no backend and no required environment variables.

### Vercel

1. Import the repository into Vercel.
2. Framework preset: `Vite`.
3. Build command: `npm run build`.
4. Output directory: `dist`.

### Netlify

1. Import the repository into Netlify.
2. Build command: `npm run build`.
3. Publish directory: `dist`.

## Roadmap

- More pet dialogue packs and event chains.
- More skins with small visual behavior differences.
- Better balancing after playtesting.
- Optional audio assets wired into `SoundManager`.
- More save migration support when the save schema changes.
