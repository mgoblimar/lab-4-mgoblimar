# Lab-4 Docker Setup Guide

Run the entire Lab-4 app in Docker with a self-contained local PostgreSQL database.
No Supabase DB required — anyone who clones this repo can spin it up with a single command.

---

## What's inside the stack

```
┌─────────────────────────────────────────────────────────┐
│  docker compose up                                      │
│                                                         │
│  ┌──────────────────┐      ┌──────────────────────┐     │
│  │ lab4-db          │      │ lab4-mgoblimar       │     │
│  │ postgres:16      │◄─────┤ next.js (standalone) │     │
│  │ port 5433:5432   │      │ port 3000:3000       │     │
│  │ volume: pgdata   │      │ entrypoint pushes    │     │
│  │                  │      │ prisma schema first  │     │
│  └──────────────────┘      └──────────────────────┘     │
│                                                         │
│  Supabase is used ONLY for image storage (bucket).      │
└─────────────────────────────────────────────────────────┘
```

| Component | Role |
|-----------|------|
| `db` service | PostgreSQL 16, isolated, data persists in the `lab4_pgdata` volume |
| `app` service | Next.js in standalone mode, runs `prisma db push` on startup |
| Supabase | Still used for product image uploads via Storage (not for DB) |

---

## Prerequisites

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) installed and running
- Ports `3000` and `5433` free on your host
- A Supabase account (**for image storage only** — free tier works)
- Google Cloud OAuth credentials (for Google sign-in)
- A Gmail account with an [App Password](https://myaccount.google.com/apppasswords) (for verification emails)

---

## Step-by-step: first-time setup

### 1. Clone and enter the project

```bash
git clone <your-repo-url>
cd lab-4-mgoblimar
```

### 2. Create your local secrets file

```bash
cp .env.docker.example .env.docker
```

Open `.env.docker` in your editor and fill in **your own** values for:

| Variable | Where to get it |
|----------|-----------------|
| `NEXTAUTH_SECRET` | Run `openssl rand -hex 32` in a terminal |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | [Google Cloud Console → Credentials](https://console.cloud.google.com/apis/credentials). Add `http://localhost:3000/api/auth/callback/google` as an authorized redirect URI |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase dashboard → Project Settings → API |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase dashboard → Project Settings → API |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase dashboard → Project Settings → API |
| `EMAIL_SERVER_USER` | Your Gmail address |
| `EMAIL_SERVER_PASSWORD` | Gmail [app password](https://myaccount.google.com/apppasswords) (16 chars) |

> **Leave `DATABASE_URL` and `DIRECT_URL` blank.** Compose sets them automatically.

### 3. Build and start everything

```bash
docker compose up --build
```

What happens on first run:

1. Postgres container boots on internal port `5432` (exposed on host port `5433`).
2. Compose waits for the DB's health check to pass.
3. The app container runs `prisma db push` → creates all Lab-4 tables in the fresh DB.
4. Next.js starts on `http://localhost:3000`.

### 4. Open the app

Visit [**http://localhost:3000**](http://localhost:3000) — you should see the login page.

---

## Everyday commands

```bash
# Start in background
docker compose up -d

# Watch logs
docker compose logs -f app
docker compose logs -f db

# Stop (keeps data)
docker compose down

# Stop AND wipe the database volume (full reset)
docker compose down -v

# Rebuild after code changes
docker compose up --build

# Open a shell in the app container
docker compose exec app sh

# Open psql in the DB container
docker compose exec db psql -U postgres -d lab4db
```

---

## Connecting to the DB from your host

If you want to inspect the data with a GUI tool like TablePlus, DBeaver, or pgAdmin:

| Setting | Value |
|---------|-------|
| Host | `localhost` |
| Port | `5433` |
| User | `postgres` |
| Password | `lab4secret` (or whatever `POSTGRES_PASSWORD` you set) |
| Database | `lab4db` |

---

## File overview

```
lab-4-mgoblimar/
├── Dockerfile                  # Multi-stage build: deps → builder → runner
├── docker-compose.yml          # Defines db + app services
├── docker-entrypoint.sh        # Runs `prisma db push` then `node server.js`
├── .dockerignore               # Keeps node_modules, .env, .next out of the image
├── .env.docker.example         # Safe template — commit this
├── .env.docker                 # Your real secrets — gitignored
├── next.config.ts              # Has `output: 'standalone'` for Docker
└── prisma/
    ├── schema.prisma           # Uses DATABASE_URL (runtime) + DIRECT_URL (migrations)
    └── client.ts               # Single Prisma client instance
```

---

## How the schema gets into the DB

On every container start, `docker-entrypoint.sh` runs:

```sh
npx prisma db push --skip-generate
```

- `db push` is **idempotent** — if tables already exist and match the schema, nothing changes.
- If you modify `schema.prisma`, restart the app container and the DB will update.
- The Prisma client is already generated during `docker build`, hence `--skip-generate`.

If you want a destructive reset:

```bash
docker compose down -v      # removes volume
docker compose up --build   # fresh DB + fresh push
```

---

## Troubleshooting

### App exits with `PrismaClientInitializationError`
The DB isn't ready yet. Check `docker compose logs db` — you should see
`database system is ready to accept connections`. The `depends_on.condition:
service_healthy` block should prevent this, but if you hit it, try `docker
compose down && docker compose up --build`.

### `Error: bcrypt ... was compiled against a different Node.js version`
Something forced a rebuild on the host and polluted the image. Fix:

```bash
docker compose down
docker compose build --no-cache app
docker compose up
```

### Port 3000 or 5433 already in use
Edit the host-side port in `docker-compose.yml`:

```yaml
ports:
  - "3001:3000"   # map Next.js to localhost:3001 instead
  - "5434:5432"   # map Postgres to localhost:5434 instead
```

### Google sign-in redirects back to the login page
Make sure your Google OAuth app has **both** authorized JavaScript origins and
redirect URIs set:

- Origin: `http://localhost:3000`
- Redirect: `http://localhost:3000/api/auth/callback/google`

### Email verification link not sent
Gmail requires an App Password — **not** your regular Google password.
Generate one at [myaccount.google.com/apppasswords](https://myaccount.google.com/apppasswords)
and put the 16-character string (keep the spaces) into `EMAIL_SERVER_PASSWORD`.

### I need to change the Prisma schema
1. Edit `prisma/schema.prisma`
2. `docker compose up --build` — the entrypoint runs `prisma db push` and applies changes

For destructive changes (column type changes, dropped tables with data), wipe first:

```bash
docker compose down -v && docker compose up --build
```

---

## What's safe to commit vs what's gitignored

| File | Commit? | Reason |
|------|---------|--------|
| `Dockerfile` | ✅ | No secrets |
| `docker-compose.yml` | ✅ | Only has default local DB password (non-sensitive) |
| `docker-entrypoint.sh` | ✅ | No secrets |
| `.dockerignore` | ✅ | No secrets |
| `.env.docker.example` | ✅ | Template only, no real values |
| `.env.docker` | ❌ | **Real secrets — covered by `.env*` in `.gitignore`** |
| `.env` / `.env.local` | ❌ | Same as above |

Verify with:

```bash
git check-ignore .env.docker   # should print the filename
```

---

## Build vs. run — what actually happens

Three commands, same family, different behaviors:

| Command | Builds the image? | Starts containers? | Uses cache if image exists? |
|---------|-------------------|--------------------|-----------------------------|
| `docker compose build` | ✅ | ❌ | ✅ (layer cache) |
| `docker compose up` | Only if missing | ✅ | ✅ |
| `docker compose up --build` | ✅ always | ✅ | Partial (layer cache) |

### Recommended workflows

**First run (no cached image exists):**
```bash
docker compose up --build
# equivalent to `docker compose up` on first run — both will build
```

**Subsequent runs (no code changes):**
```bash
docker compose up
# skips build, starts instantly
```

**After editing source code or Dockerfile:**
```bash
docker compose up --build
# forces rebuild, then starts
```

**Build-only sanity check (e.g. in CI):**
```bash
docker compose build
# produces image, exits. Does not start containers or touch the DB.
```

### Gotcha: plain `up` doesn't rebuild

If you edit a React component and run `docker compose up`, your change will **not** appear — Docker uses the cached image from last time. Always use `--build` after touching source code, or set up a volume mount for hot reload (outside the scope of a graded lab).

### Force a totally clean rebuild (ignore all cache)

```bash
docker compose build --no-cache
docker compose up
```

Slow (~2-5 min) but guarantees nothing stale is reused. Useful when debugging "works on my machine" problems.

---

## Publishing to Docker Hub

Once the local setup is solid, you can publish the built image so graders / teammates pull it instead of building from source.

### One-time setup

1. Create a Docker Hub account at [hub.docker.com/signup](https://hub.docker.com/signup).
2. Create a public repository named `lab-4-mgoblimar`.
3. Log in from your terminal:
   ```bash
   docker login
   ```
4. Edit these two files and replace `YOUR_USERNAME` with your Docker Hub username:
   - `docker-compose.hub.yml` → `image: YOUR_USERNAME/lab-4-mgoblimar:latest`
   - `package.json` → `docker:publish` script

### Pre-flight check (avoid leaking secrets)

The Dockerfile is already set up to use placeholder env vars at build time, so real secrets never land inside the image. Verify before your first push:

```bash
# Build locally
docker build -t lab-4-mgoblimar .

# Scan for any real Supabase project ref in the image filesystem
docker run --rm lab-4-mgoblimar sh -c "grep -r 'your-supabase-project-ref' / 2>/dev/null | head -5"

# Scan for any env file that shouldn't be there
docker run --rm lab-4-mgoblimar ls -la /app/.env.docker 2>&1
```

Expected output:
- First scan: **empty** (no matches)
- Second scan: `No such file or directory`

If either test fails, DO NOT push. Your `.dockerignore` is doing its job if the checks pass.

### Build, tag, push

```bash
# Tag two labels at once: immutable version + floating latest
docker build \
  -t YOUR_USERNAME/lab-4-mgoblimar:v1.0.0 \
  -t YOUR_USERNAME/lab-4-mgoblimar:latest .

docker push YOUR_USERNAME/lab-4-mgoblimar:v1.0.0
docker push YOUR_USERNAME/lab-4-mgoblimar:latest
```

Or use the npm shortcut (after replacing `YOUR_USERNAME` in `package.json`):

```bash
npm run docker:publish
```

Verify at `https://hub.docker.com/r/YOUR_USERNAME/lab-4-mgoblimar`.

### What graders/consumers do with the pushed image

They don't need the source code — just two files:

- `docker-compose.hub.yml`
- `.env.docker` (filled in with their own secrets)

```bash
# 1. Pull the pre-built image
docker compose -f docker-compose.hub.yml pull

# 2. Start everything
docker compose -f docker-compose.hub.yml up
```

Equivalent npm shortcuts:

```bash
npm run docker:hub:pull
npm run docker:hub
```

### Updating the image after code changes

```bash
# Build and push a new version
docker build \
  -t YOUR_USERNAME/lab-4-mgoblimar:v1.0.1 \
  -t YOUR_USERNAME/lab-4-mgoblimar:latest .

docker push YOUR_USERNAME/lab-4-mgoblimar:v1.0.1
docker push YOUR_USERNAME/lab-4-mgoblimar:latest

# Consumers pull the new version
docker compose -f docker-compose.hub.yml pull
docker compose -f docker-compose.hub.yml up -d
```

### Versioning tip

Always push a specific version tag (`v1.0.1`) alongside `latest`. That way:
- `latest` is a moving target — newest build
- `v1.0.1` is frozen forever — reproducible for graders

If someone reports "it worked last week and not today," you can tell them to pin `image: YOUR_USERNAME/lab-4-mgoblimar:v1.0.0` in their compose file to reproduce the old behavior.

### Private repos

If you make the repo private on Docker Hub, consumers must also `docker login` before they can pull. Public repos work for anyone with no login.

### Three files distributed per mode

| Mode | What you distribute |
|------|---------------------|
| Source-code build | Full repo (Dockerfile + source + `docker-compose.yml` + `.env.docker.example`) |
| Pre-built image (hub) | Just `docker-compose.hub.yml` + `.env.docker.example` + a `README` |
| Remote Supabase | Full repo + `docker-compose.supabase.yml` + `.env.docker.example` with DB URLs filled in |

---

## Switching between local DB and Supabase

You can flip between a fully-local Postgres and a remote Supabase project at any time —
same `Dockerfile`, same `.env.docker`, different compose file.

| Mode | Compose file | npm shortcut |
|------|--------------|--------------|
| Local Postgres (default) | `docker-compose.yml` | `npm run docker:local` |
| Remote Supabase | `docker-compose.supabase.yml` | `npm run docker:supabase` |

### Local → Supabase

1. Stop the local stack:
   ```bash
   npm run docker:local:down
   ```
2. Create a Supabase project at [supabase.com/dashboard](https://supabase.com/dashboard).
3. In **Project Settings → Database → Connection String**, copy:
   - The **pooler** URL (port 6543, `?pgbouncer=true`) → `DATABASE_URL`
   - The **direct** URL (port 5432) → `DIRECT_URL`
4. Paste both into `.env.docker`:
   ```env
   DATABASE_URL=postgresql://postgres.xxxxx:password@aws-1-...pooler.supabase.com:6543/postgres?pgbouncer=true
   DIRECT_URL=postgresql://postgres.xxxxx:password@aws-1-...pooler.supabase.com:5432/postgres
   ```
5. Boot the Supabase-backed stack:
   ```bash
   npm run docker:supabase
   ```

The entrypoint's `prisma db push` creates all Lab-4 tables in your new Supabase
project on the first run.

### Supabase → Local

1. Stop the Supabase stack:
   ```bash
   npm run docker:supabase:down
   ```
2. Start the local stack — `DATABASE_URL`/`DIRECT_URL` in `.env.docker` are
   **ignored** here because `docker-compose.yml` overrides them to point at the
   internal `db` service:
   ```bash
   npm run docker:local
   ```

No code changes, no schema changes — same `prisma db push` runs in both modes.

### Why the switch is safe

- `docker-compose.yml` (local) sets `DATABASE_URL`/`DIRECT_URL` in its
  `environment:` block → **always** wins over `.env.docker`.
- `docker-compose.supabase.yml` has **no** `environment:` block for those →
  uses whatever `.env.docker` says.
- Volume `lab4_pgdata` is local-only. Supabase data lives in the cloud. They
  never mix.

### Caveat

The two stores hold **separate data**. When you switch back to local, the local
DB still has whatever you seeded before; Supabase keeps its own copy.
To wipe local data: `npm run docker:local:reset`.

---

## Production notes

This setup is tuned for **local development / labs**. For real production you'd want to:

- Use a managed Postgres (Supabase, Neon, RDS) instead of a Docker volume
- Put the app behind a reverse proxy (Caddy, nginx) with HTTPS
- Pin image digests instead of tags
- Mount secrets via Docker secrets or a secrets manager rather than `.env` files
- Add a healthcheck on the `app` service too
