# Alumni Connect

A place for students and alumni of a college to keep in touch: sign up, share posts on a common feed (as yourself or anonymously), and reach the organisers through a contact form. Admins can see who has joined and read the messages.

It started as a college project in 2018 and was rebuilt in 2026 on a current **MEAN** stack: **M**ongoDB, **E**xpress, **A**ngular and **N**ode.js.

| Part | Built with |
| --- | --- |
| API (`api/`) | Node.js 22, Express 5, TypeScript, Mongoose 9, Passport sessions stored in MongoDB, zod validation |
| Site (`web/`) | Angular 22 (standalone components, signals), Bootstrap 5 |
| Tooling | pnpm workspace, Biome, Vitest, GitHub Actions |

## Quick start

You need Node.js 22.12+, pnpm 10 (`corepack enable`) and Docker for the local database.

```bash
pnpm install
pnpm db:up                       # starts MongoDB in Docker
cp api/.env.example api/.env
pnpm dev                         # API on http://localhost:3000, site on http://localhost:4200
```

Then open http://localhost:4200 and create an account. To give yourself admin rights:

```bash
pnpm --filter @alumni-connect/api make-admin you@example.com
```

## Common commands

| Command | What it does |
| --- | --- |
| `pnpm dev` | Runs the API and the site together, with reload on save |
| `pnpm test` | API tests (against a real MongoDB) and site tests |
| `pnpm lint` | Biome lint and formatting check (`pnpm format` fixes) |
| `pnpm typecheck` | TypeScript check for both packages |
| `pnpm build` | Builds both; the API then serves the site |
| `pnpm start` | Runs the built app |
| `pnpm db:up` / `pnpm db:down` | Starts or stops the local MongoDB |

## Docs

- [Development guide](docs/development.md): setup, MongoDB Atlas, tests, project layout, running in production
- [API reference](docs/api.md): every endpoint with its rules
- [Web app notes](web/README.md)

## What changed in the 2026 rebuild

The old version no longer ran, and it had security problems. Here is what was fixed:

- **It starts again.** A half-finished move to TypeScript had left the server unable to start. The API is now plain, typed TypeScript on Express 5 and Mongoose 9.
- **No secrets in the code.** The database address and password used to be written in `app.js`. Settings now come from environment variables (`api/.env`, which git ignores), and the server won't start in production without a strong session secret.
- **Password hashes stay private.** The old "all users" endpoint was open to anyone and returned every account with its password hash. Member lists are now admin-only and never include hashes.
- **Real admin accounts.** The old admin login was `admin`/`admin`, checked only in the browser. Admin is now a role on a normal account, checked by the server on every request.
- **Posts can't be faked.** The author used to come from the request, so anyone could post under any name. It now comes from the logged-in session. Anonymous posts don't reveal the author.
- **Safer login.** bcrypt hashing, `HttpOnly` session cookie, the same error for a wrong password or an unknown email, and rate limits on login, sign-up and the contact form. Security headers come from Helmet.
- **Input is checked.** Every request body is validated, with clear messages per field.
- **Current Angular.** Rebuilt from Angular 11 (end of life) on Angular 22, with route guards, lazy-loaded pages, and no jQuery or CDN scripts. The landing page counters are real numbers now, and admins can read contact-form messages.
- **Developer basics.** pnpm workspace, Docker Compose for MongoDB, tests for both parts, CI on GitHub Actions, and docs.

## Licence

MIT
