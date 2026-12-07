# ritme

**Small steps. Steady progress.** A personal, local-first diet and activity journal built on the Solid + Vite starter: a five-page tracker for the 40-week program (100 → 75 kg) (Today, Weight, Food, Workout, Settings). No account: data lives in this browser's `localStorage`, with JSON backup/restore.

Stack: [SolidJS](https://www.solidjs.com/), [Vite](https://vite.dev/), Tailwind CSS v4, `@solidjs/router`, `@solid-primitives/i18n`, [TanStack Query](https://tanstack.com/query) (`@tanstack/solid-query`), [TanStack Form](https://tanstack.com/form) (`@tanstack/solid-form`) + [Zod](https://zod.dev), `lucide-solid` icons, self-hosted Inter + Anton (condensed display). The weight chart is a small hand-written SVG (Recharts and React Hook Form are React-only).

## Getting started

```bash
pnpm install
pnpm dev                     # http://localhost:3000
```

| Script       | What it does                         |
| ------------ | ------------------------------------ |
| `pnpm dev`   | Start the dev server                 |
| `pnpm build` | Build for production into `dist/`    |
| `pnpm serve` | Preview the production build         |
| `pnpm test`  | Run unit tests (Vitest)              |
| `pnpm typecheck` | Type-check with `tsc --noEmit`   |

### Food search (optional)

The Food page looks up calories through the [FatSecret Platform API](https://platform.fatsecret.com/docs/guides). `api/foods.ts` makes the calls on the server (a Vercel function; Vite middleware in dev), so the secret never reaches the browser. Set `FATSECRET_CLIENT_ID` and `FATSECRET_CLIENT_SECRET` in `.env.local` and in the Vercel project, and allow the server's IP address in the FatSecret console (error 21 in the log means it isn't). The Basic plan is US data in English, 5,000 calls a day, with attribution; results may not be stored.

## Folder structure

```
public/                 static files (favicon, brand/ illustrations, media/ photos & loops — see docs/ASSETS.md)
api/                    Vercel functions (foods.ts: FatSecret search)
src/
  index.tsx, App.tsx    entry point, QueryClientProvider
  index.css             Tailwind entry, sheet and motion styles
  styles/tokens.css     design tokens for dark (default) & light: Navy, Sky Blue, one Scarlet accent
  components/           shared UI, organised by atomic design
    atoms/              Button, IconButton, Input, Select, ProgressBar, Badge, Card, Logo, RhythmLines
    molecules/          FormField, DateSelector, EntryRow, MetricCard, EmptyState, PageHeader, ThemeToggle, LanguageSwitch
    organisms/          AppNav (mobile tab bar + desktop sidebar), TopBar, BottomSheet, Toast
    templates/          AppShell
  features/             one folder per business feature: today, weight, food, workout, settings
    <feature>/
      components/       UI that belongs to this feature only (<Feature>View is the entry)
      schema.ts         Zod form schemas (if the feature has forms)
      i18n/en.ts, id.ts translations, namespaced as t('<feature>.key')
      index.ts          public API: the only file other code may import
  pages/                thin route components that compose features
  routes/               router setup ('/app/*' tracker; '/' redirects to '/app')
  services/             data layer: schema.ts (Zod models + CSV defaults), storage.ts (only file touching
                        localStorage), queries.ts (shared TanStack Query hooks)
  store/                global state (activeDate.ts)
  lib/                  helpers: calc.ts (all targets & totals), dates.ts, format.ts, motion.ts, theme.ts
  i18n/                 translator, shared strings, locale path helpers
```

### Rules

- **Pages stay thin.** A page imports from `@/features/<name>` (its `index.ts`) and from `@/components/*`, and holds no business logic.
- **Features are isolated.** A feature never reaches into another feature's internals. If code is needed by two features, move it to `components/`, `lib/`, `services/` or `store/`.
- **Atomic direction.** Atoms import nothing from the other levels. Molecules import atoms, organisms import molecules and atoms, and templates import organisms.
- **Use tokens, not raw colors.** Write `bg-background`, `text-muted`, `bg-primary` and similar classes. The values switch with `data-theme` on `<html>`.
- **Data goes through services.** Components never touch `localStorage`; they use the hooks in `services/queries.ts`. Every number shown (targets, phases, totals) comes from `lib/calc.ts`.
- **Missing is not zero.** No target → "target not set".
- **Done or not done.** Meals and workout sessions are only ticked off (tap again to undo); nothing asks for calories, minutes or steps. Per-meal calorie targets stay as guidance.
- **GPS recordings stay on the device.** Walks and runs recorded on the Workout page store a compressed route (`lib/geo.ts`) on the workout entry; maps use Leaflet with OpenStreetMap tiles (attribution required, light personal use only). A web app only gets GPS while the screen is on, so the recorder holds a screen wake lock and keeps a draft (`ritme:run-draft`) to resume after a reload. Unticking a session never deletes a recording; that happens on the activity page.

### Adding a feature

1. Create `src/features/<name>/components/…`, `i18n/en.ts`, `i18n/id.ts` and `index.ts`.
2. Register the dictionaries in `src/i18n/index.ts`.
3. Add a page in `src/pages/` and a route in `src/routes/index.tsx`.

## i18n

English is served at `/…` and Indonesian at `/id/…`. The locale is read once at startup (`src/i18n/index.ts`). `LanguageSwitch` therefore uses plain links that reload the page.

## Data & backup

The plan from `Pelacak Diet 100 ke 75 kg.csv` is the default configuration (`DEFAULT_SETTINGS` in `services/schema.ts`): start 100 kg on 7 Dec 2026, phases to 92 / 85 / 75 kg at weeks 12 / 26 / 40 with 1,900 / 1,850 / 1,800 kcal and 130 g protein. Weekly weight targets are interpolated linearly per phase and match the CSV. Activity frequencies the CSV leaves open (walking in phases 2–3, light cardio once a week) are assumptions. Everything is editable in Settings except the activity plan.

Export a JSON backup from Settings regularly (browser storage can be cleared). Import validates the file and shows what will be replaced before anything changes.

## Installable app (PWA)

The production build is a Progressive Web App: `public/manifest.webmanifest` (name, icons, standalone display, start URL `/id/app`, shortcuts for logging food, weight and workouts) and a service worker that keeps the whole app usable offline after the first visit.

- `src/pwa/sw.js` is the worker template. The `ritme-sw` plugin in `vite.config.ts` writes `dist/sw.js` with every built file plus `public/` (except `og-image.png`) as the precache list, and a cache name hashed from that list and the worker code, so each deploy replaces the old cache.
- Pages are network-first (new deploys show up on the next load) and fall back to the cached app shell offline. Assets are cache-first.
- The worker is registered only in production builds (`src/index.tsx`). To try it locally: `pnpm build && pnpm serve`, then open http://localhost:4173/id/app.
- Install: Chrome/Edge show an install button in the address bar; on iPhone use Share → Add to Home Screen.

## Deployment

Food search needs Vercel (or another host that runs `api/`); the rest works from any static host. Deploy `dist/` over HTTPS (service workers need it; localhost is the exception), with an SPA fallback to `index.html`. Serve `sw.js` with `Cache-Control: no-cache` so browsers pick up new versions promptly.
