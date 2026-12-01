# Solid + Vite Starter

A frontend starter built with [SolidJS](https://www.solidjs.com/), [Vite](https://vite.dev/), Tailwind CSS v4, `@solidjs/router` and `@solid-primitives/i18n`. Its code is organised with **feature-based architecture** and **atomic design**.

## Getting started

```bash
pnpm install
cp .env.example .env.local   # optional
pnpm dev                     # http://localhost:3000
```

| Script       | What it does                         |
| ------------ | ------------------------------------ |
| `pnpm dev`   | Start the dev server                 |
| `pnpm build` | Build for production into `dist/`    |
| `pnpm serve` | Preview the production build         |
| `pnpm test`  | Run unit tests (Vitest)              |

## Environment variables

| Variable         | Purpose                                                       |
| ---------------- | ------------------------------------------------------------- |
| `VITE_API_URL`   | Base URL for `services/api.ts` (default `/api`)               |
| `VITE_API_PROXY` | Dev only: proxy `/api/*` to this origin (e.g. a local backend) |

## Folder structure

```
public/                 static files served as-is (favicon, robots.txt…)
src/
  index.tsx, App.tsx    entry point
  index.css             Tailwind entry
  styles/tokens.css     design tokens (colors, radius) for light & dark themes
  components/           shared UI, organised by atomic design
    atoms/              smallest building blocks: Button, Input
    molecules/          small groups of atoms: ThemeToggle, LanguageSwitch
    organisms/          page sections: Navbar, Footer
    templates/          page layouts: MainLayout
  features/             one folder per business feature
    <feature>/
      components/       UI that belongs to this feature only
      i18n/en.ts, id.ts translations, namespaced as t('<feature>.key')
      index.ts          public API: the only file other code may import
  pages/                thin route components that compose features
  routes/               router setup and route guards (PrivateRoute)
  services/             HTTP client (api.ts)
  store/                global state (auth.ts)
  lib/                  framework-agnostic helpers (theme.ts)
  i18n/                 translator, shared strings, locale path helpers
```

### Rules

- **Pages stay thin.** A page imports from `@/features/<name>` (its `index.ts`) and from `@/components/*`, and holds no business logic.
- **Features are isolated.** A feature never reaches into another feature's internals. If code is needed by two features, move it to `components/`, `lib/`, `services/` or `store/`.
- **Atomic direction.** Atoms import nothing from the other levels. Molecules import atoms, organisms import molecules and atoms, and templates import organisms.
- **Use tokens, not raw colors.** Write `bg-background`, `text-muted`, `bg-accent` and similar classes. The values switch with `data-theme` on `<html>`.

### Adding a feature

1. Create `src/features/<name>/components/…`, `i18n/en.ts`, `i18n/id.ts` and `index.ts`.
2. Register the dictionaries in `src/i18n/index.ts`.
3. Add a page in `src/pages/` and a route in `src/routes/index.tsx`. Wrap the route in `PrivateRoute` if it needs login.

## i18n

English is served at `/…` and Indonesian at `/id/…`. The locale is read once at startup (`src/i18n/index.ts`). `LanguageSwitch` therefore uses plain links that reload the page.

## Deployment

Deploy `dist/` to any static host, with an SPA fallback to `index.html`.
