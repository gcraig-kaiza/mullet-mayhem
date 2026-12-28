# Mullet Mayhem

**Zero defects. Full mullet.**

[Play Mullet Mayhem on GitHub Pages](https://gcraig-kaiza.github.io/mullet-mayhem/)

Mullet Mayhem is a browser platformer set on an Australian construction site. Play as Bazza, a clipboard-wielding quality inspector, and make it through **The Concrete Jungle** to release the final hold point.

![Bazza in his yellow hard hat and orange hi-vis shirt, clipboard in hand, on a pixel-art construction site](src/assets/title.jpg)

## Play The Concrete Jungle

Collect golden clipboards, look for certificates on higher routes, and inspect dodgy workmanship when the prompt appears. Watch for trenches, moving excavators, and the warning marker before debris drops.

Bazza starts with three hearts. Falling into a trench costs one heart and returns you to the last checkpoint you reached. Sausage rolls restore one heart, and iced coffee gives you an eight-second speed boost.

| Action | Keyboard | Touch |
| --- | --- | --- |
| Move | A / D or ← / → | Left and right buttons |
| Jump | W, ↑, or Space | Jump button |
| Drop through a platform | S or ↓ | — |
| Inspect a nearby defect | E | Checkmark button |
| Pause / close modal | Escape | Pause button |

Hold jump to go higher, and press S or ↓ on a raised scaffold platform to drop through. On phones, rotate to landscape and hold a direction while tapping jump; the checkmark button highlights when a defect is in range. The game pauses when you switch tabs.

The finish screen rates you on how many of the five defects you identified. Find all five to earn **Certified Legend**. Clipboards are worth 100 points, certificates 500, and inspections 250. Finishing adds 1,000 points plus 250 per remaining heart. Collecting all 12 clipboards and inspecting all five defects each earns a separate 1,000-point bonus.

Your high score, sound and music preferences, and play stats are saved in the current browser. Sound effects and background music can be toggled independently from the main menu, HUD, or pause menu. No account or backend is required.

## Run locally

With Node.js and npm installed, run these commands from the repository root.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite.

## Build and test

```sh
npm run typecheck
npm run build
npm test
npx playwright install chromium  # Once per development environment
npm run test:e2e
```

The production build checks TypeScript and writes the static site to `dist/`. Serve that directory with a static host. Playwright starts its own local server and checks the start, pause, restart, and checkpoint retry flows. Pull requests automatically run type-checking, unit tests, production build, and Playwright E2E tests via GitHub Actions (`.github/workflows/ci.yml`).

## Edit the game

| File | What it controls |
| --- | --- |
| [`src/level.ts`](src/level.ts) | The handcrafted level layout, including platforms, pickups, defects, hazards, checkpoints, and the finish. |
| [`src/model.ts`](src/model.ts) | Scoring, health, power-ups, quality ratings, and versioned browser saves. |
| [`src/main.ts`](src/main.ts) | Phaser scenes, movement and collisions, keyboard and touch input, HUD, and menus. |
| [`src/art.ts`](src/art.ts) | Pixel sprites, Bazza’s animation poses, terrain, parallax, and visual effects. |
| [`src/audio.ts`](src/audio.ts) | Procedural Web Audio background music loop and sound effects. |
| [`src/assets/`](src/assets/) | The 16:9 title illustration and construction site backdrop. |
| [`src/style.css`](src/style.css) | The menus, HUD, and responsive layout around the 960 × 540 game canvas. |
