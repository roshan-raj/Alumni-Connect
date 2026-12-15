# Development guide

## What you need

- **Node.js 22.12 or newer** (`.nvmrc` says 22, so `nvm use` picks it up).
- **pnpm 10**. The easiest way is `corepack enable`, which uses the version pinned in `package.json`.
- **MongoDB**. Either Docker (the repo has a `docker-compose.yml`) or a free MongoDB Atlas cluster.

## First run

```bash
pnpm install
pnpm db:up                       # MongoDB 8 in Docker on localhost:27017
cp api/.env.example api/.env     # the defaults work with the Docker database
pnpm dev                         # API on :3000 and the site on :4200
```

Open http://localhost:4200. `pnpm dev` runs both apps together; the Angular dev server forwards every `/api` request to the API, so cookies work without any CORS setup.

### Using MongoDB Atlas instead of Docker

Create a free cluster, add a database user, allow your IP address, then put the connection string in `api/.env`:

```
MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/alumni-connect
```

Keep that string out of git. `.env` files are ignored for exactly this reason.

## Making an admin

There is no built-in admin account. Register normally, then promote yourself:

```bash
pnpm --filter @alumni-connect/api make-admin you@example.com
```

Log out and back in (or refresh) and an **Admin** link appears in the navbar.

## Tests

```bash
pnpm test        # API and web tests
pnpm lint        # Biome lint + format check
pnpm typecheck   # TypeScript, both packages
```

- **API tests** (`api/test`) use Vitest and Supertest against a real MongoDB. With no setup they start an in-memory MongoDB through `mongodb-memory-server`; the first run downloads a MongoDB binary of about 100 MB. To use a database you already have running, set `TEST_MONGODB_URI=mongodb://localhost:27017`. The tests create and drop their own databases (`auth-tests`, `posts-admin-tests`).
- **Web tests** (`web/src/**/*.spec.ts`) run in Vitest with jsdom through `ng test`.

CI (`.github/workflows/ci.yml`) runs lint, type-check, tests and build on every push, with MongoDB as a service container.

## Project layout

```
api/                    Express 5 + TypeScript REST API
  src/config.ts         reads and checks environment variables
  src/app.ts            builds the Express app (middleware, routes, error handler)
  src/server.ts         connects to MongoDB and starts listening
  src/models/           Mongoose models: User, Post, Contact
  src/routes/           one router per area: auth, posts, contact, admin, stats
  src/auth/passport.ts  email + password login
  src/schemas.ts        zod schemas for request bodies
  test/                 API tests
web/                    Angular 22 site (see web/README.md)
docs/                   this guide and the API reference
```

## Running it in production

```bash
pnpm install --frozen-lockfile
pnpm build
NODE_ENV=production SESSION_SECRET=... MONGODB_URI=... pnpm start
```

In production the API also serves the built site from `web/dist/web/browser`, so you run one Node process and point one domain at it. Things to know:

- `SESSION_SECRET` must be at least 32 characters, or the server refuses to start. `openssl rand -base64 48` makes a good one.
- Cookies are sent over HTTPS only when `NODE_ENV=production` (override with `COOKIE_SECURE`). Put it behind HTTPS, for example Cloudflare in front of the server.
- The app trusts one proxy hop for the client IP, which is right behind Cloudflare or a single load balancer.
- If you ever host the site separately from the API, list the site's address in `CORS_ORIGIN`. The cookie is `SameSite=Lax`, so the two should share a parent domain.
