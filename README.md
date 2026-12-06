# ritme

**Small steps. Steady progress.** A personal, local-first diet and activity journal built on the Solid + Vite starter: a landing page for the 40-week program (100 → 75 kg) and a five-page tracker (Today, Weight, Food, Workout, Settings). No account, no server: data lives in this browser's `localStorage`, with JSON backup/restore.

Stack: [SolidJS](https://www.solidjs.com/), [Vite](https://vite.dev/), Tailwind CSS v4, `@solidjs/router`, `@solid-primitives/i18n`, [TanStack Query](https://tanstack.com/query) (`@tanstack/solid-query`), [TanStack Form](https://tanstack.com/form) (`@tanstack/solid-form`) + [Zod](https://zod.dev), [Lenis](https://lenis.dev/) smooth scroll, `lucide-solid` icons, self-hosted Inter + Anton (condensed display). The weight chart is a small hand-written SVG (Recharts and React Hook Form are React-only).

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

## Folder structure

```
public/                 static files (favicon, brand/ illustrations — see docs/ASSETS.md)
src/
  index.tsx, App.tsx    entry point, QueryClientProvider, Lenis
  index.css             Tailwind entry, sheet/reveal/motion styles
  styles/tokens.css     design tokens for light & dark: Sky Blue, Cloud White, one Scarlet accent
  components/           shared UI, organised by atomic design
    atoms/              Button, IconButton, Input, Select, ProgressBar, Badge, Card, Logo, RhythmLines
    molecules/          FormField, DateSelector, EntryRow, MetricCard, EmptyState, PageHeader, ThemeToggle, LanguageSwitch
    organisms/          Navbar, Footer, AppNav, BottomSheet, Toast
    templates/          LandingLayout, AppShell
  features/             one folder per business feature: landing, today, weight, food, workout, settings
    <feature>/
      components/       UI that belongs to this feature only (<Feature>View is the entry)
      schema.ts         Zod form schemas (if the feature has forms)
      i18n/en.ts, id.ts translations, namespaced as t('<feature>.key')
      index.ts          public API: the only file other code may import
  pages/                thin route components that compose features
  routes/               router setup ('/' landing, '/app/*' tracker)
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
- **Missing is not zero.** No target → "target not set"; no steps logged → "not logged".

### Adding a feature

1. Create `src/features/<name>/components/…`, `i18n/en.ts`, `i18n/id.ts` and `index.ts`.
2. Register the dictionaries in `src/i18n/index.ts`.
3. Add a page in `src/pages/` and a route in `src/routes/index.tsx`.

## i18n

English is served at `/…` and Indonesian at `/id/…`. The locale is read once at startup (`src/i18n/index.ts`). `LanguageSwitch` therefore uses plain links that reload the page.

## Data & backup

The plan from `Pelacak Diet 100 ke 75 kg.csv` is the default configuration (`DEFAULT_SETTINGS` in `services/schema.ts`): start 100 kg on 7 Dec 2026, phases to 92 / 85 / 75 kg at weeks 12 / 26 / 40 with 1,900 / 1,850 / 1,800 kcal and 130 g protein. Weekly weight targets are interpolated linearly per phase and match the CSV. Activity frequencies the CSV leaves open (walking in phases 2–3, light cardio once a week) are assumptions. Everything is editable in Settings except the activity plan.

Export a JSON backup from Settings regularly (browser storage can be cleared). Import validates the file and shows what will be replaced before anything changes.

## Deployment

Deploy `dist/` to any static host, with an SPA fallback to `index.html`.
