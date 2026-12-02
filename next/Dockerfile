# syntax=docker/dockerfile:1
# Adapted from the official Next.js example:
# https://github.com/vercel/next.js/blob/canary/examples/with-docker/Dockerfile
#
# The image is built in GitHub Actions, never on the 2 GB server, so the build
# stage can use as much memory as it likes. Only the runner stage ships.

# Node.js 26 is the Active LTS (supported until April 2029).
ARG NODE_IMAGE=node:26-alpine

# ---------- build ----------
FROM ${NODE_IMAGE} AS builder
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1 \
    COREPACK_ENABLE_DOWNLOAD_PROMPT=0

# Node.js >= 25 no longer bundles Corepack. Install it so the pnpm version
# keeps coming from "packageManager" in package.json.
RUN npm install --global --no-audit --no-fund corepack@0.36.0 && corepack enable pnpm

# Dependencies first: this layer stays cached until the lockfile changes.
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile

COPY . .
RUN pnpm build

# ---------- runtime ----------
FROM ${NODE_IMAGE} AS runner
WORKDIR /app

ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0

# Standalone output only contains the traced files needed at runtime.
# https://nextjs.org/docs/app/api-reference/config/next-config-js/output
COPY --from=builder --chown=node:node /app/public ./public
COPY --from=builder --chown=node:node /app/.next/standalone ./
COPY --from=builder --chown=node:node /app/.next/static ./.next/static
# SQL migrations, applied on startup by instrumentation.ts.
COPY --from=builder --chown=node:node /app/drizzle ./drizzle

USER node
EXPOSE 3000

CMD ["node", "server.js"]
