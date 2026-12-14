# Standby origin image for Fly.io.
#
# The build artifact is produced LOCALLY by
#   set -a; source .env.build.prod; set +a; npm run build:env -- --env prod
# and never inside this image. That keeps a single build path: the standby runs
# the exact same bytes that `scripts/deploy.sh` ships to the VPS (same
# BUILD_ID, same RELEASE.json, same traced node_modules with the linux-x64
# sharp binaries). Nothing here runs `next build`.
FROM node:22-bookworm-slim

ENV NODE_ENV=production \
    PORT=3000 \
    HOSTNAME=0.0.0.0 \
    NEXT_TELEMETRY_DISABLED=1

WORKDIR /app

# server.js + traced node_modules + .next/server + RELEASE.json
COPY .next/standalone/ ./
# Browser chunks. Next standalone does not bundle these (same as the VPS).
COPY .next/static/ ./.next/static/

# Assets the guest-invitation path serves itself. public/templates (245 MB) is
# excluded on purpose: it is only used by the marketing catalogue.
COPY public/fonts ./public/fonts
COPY public/images ./public/images
COPY public/media ./public/media
COPY public/defaults ./public/defaults
COPY public/og ./public/og
COPY public/frames ./public/frames

USER node
EXPOSE 3000
CMD ["node", "server.js"]
