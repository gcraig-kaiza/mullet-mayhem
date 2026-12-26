# Mullet Mayhem

Zero defects. Full mullet. A small, standalone Phaser platformer about getting quality sorted on an Australian construction site.

## Get on the tools

```sh
npm install
npm run dev
npm run build
npm test
npm run test:e2e
```

Open the local Vite URL in a browser. The production build is static in `dist/` and can be served from any static host. Playwright requires a Chromium installation (`npx playwright install chromium`). No server or account is required. The fixed 960 × 540 canvas scales to fit; rotate a mobile device to landscape.

Move with A/D or arrows, jump with W/up/space, inspect with E, and pause with Escape. Touch controls appear on touch devices. Hold jump for a higher leap. Collect records and inspect defects before reaching the hold point. Iced coffee gives a temporary speed boost; sausage rolls restore health.

## Under the hard hat

`src/level.ts` contains the handcrafted level definition and is the starting point for adding levels or replacing placeholder artwork. `src/model.ts` holds session rules, scoring and versioned localStorage persistence independently of Phaser. `src/main.ts` contains scenes, physics and presentation. The title and site illustrations live in `src/assets/`. Replace them with images in the same 16:9 aspect ratio. `src/art.ts` defines the in-game pixel sprites, animation poses, terrain surfaces and effects. Balancing values are in the model. Audio uses short original synthesized effects and can be replaced independently in the `sound` function. No external assets are required for gameplay; web fonts have local fallbacks. This static web app can later be wrapped with Capacitor.
