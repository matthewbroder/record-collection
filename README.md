# The Listening Room

A personal music collection site with a warm 1970s hi-fi aesthetic. The app includes a responsive vinyl-and-CD grid, search, format and genre filtering, sorting, tracklists, favorites, editable personal details, and shareable album-detail URLs.

The catalog currently contains 23 vinyl records and 29 CDs from my collection. Album-level metadata is normalized from MusicBrainz and the collection itself; artwork is served by the Cover Art Archive and Deezer.

## Run locally

Requirements: Node.js 20.19+ or 22.12+ (Node 22 recommended) and pnpm. Corepack, included with Node, can enable pnpm for you.

```bash
corepack enable
pnpm install
pnpm dev
```

Open the local URL printed by Vite. Other useful commands:

```bash
pnpm typecheck
pnpm build
pnpm preview
```

The production build is written to `dist/`.

## Personal details

Condition, acquisition date and source, favorite status, and notes can be edited from each album detail view. These fields are saved to browser `localStorage`, so they remain private to that browser and device. They are not committed to the public repository or synchronized between devices.

## Project structure

```text
src/
  components/       Album card, artwork, and detail dialog
  data/             Manually curated collection catalog
  App.tsx            Catalog experience and URL state
  types.ts           Discogs-ready normalized schema
  styles.css         Responsive hi-fi visual system
.github/workflows/   GitHub Pages deployment
```
