# Alumni Connect web app

The Angular site for Alumni Connect. See the [main README](../README.md) for how to run the whole project.

- Angular 22 with standalone components, signals and the new `@if` / `@for` template syntax.
- Bootstrap 5 for layout (CSS only, no jQuery). Fonts are bundled from npm, so nothing loads from third-party CDNs.
- All API calls go to relative `/api/...` paths. In development `ng serve` forwards them to the API on port 3000 (see `proxy.conf.json`); in production the API serves this site itself, so both share one origin and the session cookie just works.

## Layout

```
src/app/
  core/       services (auth, API), route guards, shared types, error helper
  layout/     navbar and footer
  pages/      one folder per page: home, login, register, feed, profile, admin, contact, about
```

## Commands

Run these from this folder, or from the repo root with `pnpm --filter @alumni-connect/web <command>`.

| Command | What it does |
| --- | --- |
| `pnpm dev` | Dev server on http://localhost:4200 with live reload |
| `pnpm build` | Production build into `dist/web/browser` |
| `pnpm test` | Unit tests (Vitest + jsdom) |
| `pnpm typecheck` | TypeScript check of app and test code |
