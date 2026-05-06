# Culinary Quest

Retro pixel-art educational web game teaching Hospitality Management students to identify common kitchen tools through Mario-style platforming. Built as a thesis project; runs fully offline after first load.

## Stack

- Vite 6 + React 19 + TypeScript (strict)
- Phaser 3 for gameplay (mounted inside one React component)
- React Router 7 for meta-UI navigation
- Tailwind CSS 4 with a custom retro palette
- Howler.js for audio
- idb (IndexedDB wrapper) for analytics
- vite-plugin-pwa for offline caching
- Press Start 2P loaded locally (offline-first, no CDN)

## Setup

```bash
# Install dependencies
pnpm install

# Run dev server
pnpm dev

# Production build
pnpm build

# Preview production build locally
pnpm preview
```

## Why pnpm

This project uses **pnpm** for faster installs, stricter dependency resolution, and a single content-addressable store on disk. The `packageManager` field in `package.json` enforces it via Corepack. Don't use `npm install` or `yarn`.

## Project Layout

```
src/
├── routes/      # Boot, Title, SaveSelect, Game, Codex, Settings
├── game/        # Phaser config, scenes, React mount component
├── storage/     # localStorage + IndexedDB modules
├── components/  # PixelButton, PixelBorder, DialogBox, DevMenu
├── hooks/       # useSettings, useSaveSlots, useDevMenu
├── lib/         # eventBus (React <-> Phaser bridge)
└── types/       # Shared TS types
```

## Dev Menu

Press **Ctrl+Shift+D** anywhere to open the dev menu. It can:

- Export all thesis data (JSON download)
- Show current storage counts
- Wipe everything (with confirmation)

## Validating Offline Mode

1. `pnpm build` then `pnpm preview`
2. Open the preview URL in Chrome
3. Open DevTools → Application → Service Workers, confirm it's registered
4. Open DevTools → Network tab and tick **Offline**
5. Reload the page — the game should still load and play

## Manual Storage Inspection

In the browser DevTools console you can poke storage directly:

```js
// Built-in shortcut once App mounts
__culquest__.export();

// Or, access the full module
const s = await import('/src/storage/index.ts');
await s.getDevStorageReport();
await s.exportThesisData();
```

## Asset Notes

- Sprite sheets, tilemaps, and audio go under `public/assets/`. Empty for now (`.gitkeep`).
- Press Start 2P TTF lives in `public/assets/fonts/`.
- PWA icons (`/public/icons/icon-192.png`, `icon-512.png`) are placeholder solid panels with "CQ".

## License

Thesis project — © CJ Jutba 2026
