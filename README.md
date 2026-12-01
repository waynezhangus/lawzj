Official website for Zhuojian Dalian Law Firm

Create your own .env

`cp .env.template .env`

## Local development

Requires [Node.js](https://nodejs.org) 24 or newer (CI and the Docker image use 26) and pnpm
(`npm install -g pnpm`).

```sh
cd next
pnpm install   # first time, and after dependencies change
pnpm dev
```

Open <http://localhost:3000> (or the URL printed in the terminal if port 3000 is busy). It
redirects to `/zh` or `/en` depending on your browser language; go to
<http://localhost:3000/zh> or <http://localhost:3000/en> to view a specific one. Edits to the code
or to the page text in `next/app/dictionaries/zh.json` / `en.json` appear as soon as you save.
Stop the server with `Ctrl+C`.

The home page needs no database or `.env`; only the `/db` routes and the `pnpm db:*` scripts use
`DATABASE_URL`.

Before pushing, you can check what CI will run and preview the production build:

```sh
pnpm lint
pnpm build
pnpm start     # serves the production build on http://localhost:3000
```

## Deployment

Pushing to `main` (changes under `next/`, `caddy/`, `compose.yaml` or the workflow)
runs `.github/workflows/deploy.yml`:

1. **lint** and **build-and-push** run in parallel on GitHub. The image is built
   there and pushed to `ghcr.io/waynezhangus/lawzj-next`, so the server never builds.
2. **deploy** SSHes into the server, syncs `~/lawzj` to `origin/main`, pulls the
   new image, restarts it, waits for the healthcheck, reloads Caddy and prunes old images.

It can also be run by hand from the Actions tab (e.g. after editing `.env` on the server).

Repository secrets: `SERVER_HOST`, `SERVER_USER`, `SERVER_SSH_KEY`.

### Database access

Postgres is only published on the server's `127.0.0.1:5432`. To run
`pnpm db:push` / `pnpm db:admin` against it from your machine, open an SSH tunnel
first and keep `DATABASE_URL` pointing at `localhost:5432`:

```sh
ssh -N -L 5432:127.0.0.1:5432 user@server
```

### Updating Postgres / Caddy

Deploys only pull the app image. Pick up patch releases of the base services occasionally:

```sh
docker compose pull postgres caddy && docker compose up -d
```
