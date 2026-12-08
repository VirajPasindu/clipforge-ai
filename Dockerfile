# Worker image: long-running FFmpeg processing, run separately from the
# Vercel-hosted Next.js app (see section 1 of the build spec).
#
# NOTE: this Dockerfile targets worker/index.ts, which is scaffolded but not
# implemented until Phase 5. Building this image before then will fail —
# that's expected, not a bug.
FROM node:20-bookworm-slim AS base

RUN apt-get update \
  && apt-get install -y --no-install-recommends ffmpeg \
  && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY package.json package-lock.json* ./
RUN npm ci --omit=dev=false

COPY . .
RUN npm run worker:build

CMD ["node", "dist/worker/index.js"]
