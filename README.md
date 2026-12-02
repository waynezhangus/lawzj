Official website for Zhuojian Dalian Law Firm

## Settings files

| File | Used by | Database host |
| --- | --- | --- |
| `.env` (repo root) | `compose.yaml` on the server: the app and Postgres containers. Create it on the server with `cp .env.template .env` and fill it in. | `postgres` (the container's name on the Docker network) |
| `next/.env` | `pnpm dev`, `pnpm start` and drizzle-kit on your computer | `localhost` |
| `compose.local.yaml` | The local Docker stack below. Its test values are written in the file. | `postgres` |

None of the `.env` files are committed or copied into the Docker image.

## Local development

### Run the whole site in Docker

The closest thing to production. From the repo root, with Docker Desktop running:

```sh
docker compose -f compose.local.yaml up --build
```

This builds the app image from your checkout and starts it with its own Postgres. Open
<http://localhost:8080/zh>. `Ctrl+C` stops both. The data is kept between runs;
`docker compose -f compose.local.yaml down -v` deletes it. The invitation code is `test-invite`
and the admin code is `test-admin`.

### Edit with live reload

Requires [Node.js](https://nodejs.org) 24 or newer (CI and the Docker image use 26) and pnpm
(`npm install -g pnpm`). The home page needs no database; the other pages use the Postgres from
`compose.local.yaml`:

```sh
docker compose -f compose.local.yaml up -d postgres   # from the repo root
cd next
pnpm install   # first time, and after dependencies change
pnpm dev
```

with this `next/.env`:

```sh
DATABASE_URL="postgresql://lawzj:lawzj@localhost:5432/lawzj"
INVITE_CODE=test-invite
ADMIN_CODE=test-admin
```

Open <http://localhost:3000> (or the URL printed in the terminal if port 3000 is busy). It
redirects to `/zh` or `/en` depending on your browser language; go to
<http://localhost:3000/zh> or <http://localhost:3000/en> to view a specific one. Edits to the code
or to the page text in `next/app/dictionaries/zh.json` / `en.json` appear as soon as you save.
Stop the server with `Ctrl+C`. The tables are created when `pnpm dev` starts (see
[Database changes](#database-changes)).

Before pushing, you can check what CI will run and preview the production build:

```sh
pnpm lint
pnpm build
pnpm start     # serves the production build on http://localhost:3000
```

## Accounts and roles

- Anyone can sign up at `/zh/signup`. New accounts are **clients** (no features yet).
- Firm staff tick "internal" and enter the shared invitation code (`INVITE_CODE`) to become
  **lawyers**. A client can also enter it later on their account page.
- A lawyer who enters the admin code (`ADMIN_CODE`) on their account page becomes an **admin**.
- Lawyers edit their own profile; changes wait in `/zh/admin` until an admin approves them
  (optionally correcting them first) or declines them with a note. Admins' own edits, and
  profiles they create, edit or delete, take effect immediately.
- No emails are sent. If someone forgets their password, an admin resets it in `/zh/admin` and
  passes on the temporary password.

The real codes live only in the server's `.env` (see `.env.template`), never in this
repository.

## Database changes

The schema is `next/app/db/schema.ts`. After changing it, run `pnpm db:generate` and commit the
new SQL file in `next/drizzle/`. The app applies new migrations when it starts, locally and on
the server, so deploys need no manual step. If a migration fails in production, the new
container doesn't start and the deploy job fails, showing its log.

## Deployment

Pushing to `main` (changes under `next/`, `caddy/`, `compose.yaml` or the workflow)
runs `.github/workflows/deploy.yml`:

1. **lint** and **build-and-push** run in parallel on GitHub. The image is built
   there and pushed to `ghcr.io/waynezhangus/lawzj-next`, so the server never builds.
2. **deploy** SSHes into the server, syncs `~/lawzj` to `origin/main`, pulls the
   new image, restarts it, waits for the healthcheck, reloads Caddy and prunes old images.

It can also be run by hand from the Actions tab (e.g. after editing `.env` on the server).

The server's `~/lawzj/.env` needs every variable in `.env.template`, including `INVITE_CODE`
and `ADMIN_CODE`.

Repository secrets: `SERVER_HOST`, `SERVER_USER`, `SERVER_SSH_KEY`.

### Database access

Postgres is only published on the server's `127.0.0.1:5432`, not to the internet. To reach
the production database from your computer, forward it over SSH to local port 15432 (5432 is
the local database):

```sh
ssh -N -o ExitOnForwardFailure=yes -L 15432:127.0.0.1:5432 user@server
```

It prints nothing and keeps running: that is the tunnel. Leave it open and `Ctrl+C` it when
done. Then, in another terminal in `next/`, point `DATABASE_URL` at the tunnel for that terminal
only (it takes precedence over `next/.env`):

```powershell
$env:DATABASE_URL = "postgresql://admin:<server POSTGRES_PASSWORD>@localhost:15432/lawzj"
pnpm db:admin     # Drizzle Studio
pnpm db:migrate   # only if needed; deploys already do this
```

### Updating Postgres / Caddy

Deploys only pull the app image. Pick up patch releases of the base services occasionally:

```sh
docker compose pull postgres caddy && docker compose up -d
```
