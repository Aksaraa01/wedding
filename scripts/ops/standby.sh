#!/usr/bin/env bash
# Build, deploy and inspect the Fly.io standby origin for the wedding app.
#
#   scripts/ops/standby.sh build            # prod build (same artifact as the VPS)
#   scripts/ops/standby.sh secrets          # push runtime secrets (idempotent)
#   scripts/ops/standby.sh deploy           # docker build + fly deploy + smoke
#   scripts/ops/standby.sh status           # machines, health, current DNS
#
# Why a script and not a `fly deploy` one-liner: the standby must run the exact
# bytes that `scripts/deploy.sh` ships to the VPS, so the build is the same
# `npm run build:env -- --env prod` and the image only *copies* `.next/standalone`
# (it never runs `next build`). Keeping that order in one place means the two
# deploy paths cannot drift.
#
# Nothing here touches DNS, the VPS, or production data. The app only becomes
# reachable at its own *.fly.dev hostname; `failover.mjs` is the only thing that
# moves a DNS record.
set -euo pipefail

REPO="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
cd "$REPO"

APP="${STANDBY_APP:-aksaraa-wedding-standby}"
FLY_HOST="${FLY_HOST:-aksaraa-wedding-standby.fly.dev}"
SMOKE_SLUG="${SMOKE_SLUG:-rafi-novi}"
export PATH="$HOME/.fly/bin:$PATH"
STATE_DIR="$REPO/.ops-state"
SECRETS_FILE="$STATE_DIR/standby-secrets.json"

# Env files live next to the checkout you normally work in. When this script
# runs from a build worktree (git worktree add), point ENV_ROOT at the main
# checkout so the secrets are read from one place, not copied around.
ENV_ROOT="${ENV_ROOT:-$REPO}"

say() { printf '\n▸ %s\n' "$*"; }
die() { printf '\n✗ %s\n\n' "$*" >&2; exit 1; }

load_env() { # load_env .env.build.prod .env.runtime.prod …
  local name f
  for name in "$@"; do
    f="$ENV_ROOT/$name"
    [ -f "$f" ] || die "$f is missing — a prod build/deploy needs it"
    set -a
    # shellcheck disable=SC1090
    . "$f"
    set +a
  done
}

need_fly_token() {
  if [ -z "${FLY_API_TOKEN:-}" ] && [ -f "$ENV_ROOT/.env.local.prod" ]; then
    FLY_API_TOKEN="$(sed -n 's/^FLY_API_TOKEN=//p' "$ENV_ROOT/.env.local.prod" | head -1 | tr -d "\r\"'")"
    export FLY_API_TOKEN
  fi
  [ -n "${FLY_API_TOKEN:-}" ] || die "FLY_API_TOKEN is not set (add it to .env.local.prod or the environment)"
  flyctl auth whoami >/dev/null 2>&1 || die "flyctl cannot authenticate with FLY_API_TOKEN"
}

cmd="${1:-status}"
[ $# -gt 0 ] && shift

case "$cmd" in
  build)
    load_env .env.build.prod .env.runtime.prod
    say "prod build (identical artifact to the VPS deploy)"
    npm run build:env -- --env prod "$@"
    ;;

  secrets)
    need_fly_token
    load_env .env.runtime.prod
    [ -n "${SUPABASE_SERVICE_ROLE_KEY:-}" ] || die "SUPABASE_SERVICE_ROLE_KEY missing from .env.runtime.prod"
    mkdir -p "$STATE_DIR"
    if [ ! -f "$SECRETS_FILE" ]; then
      # Fresh, standby-only values. They are deliberately NOT the production
      # ones: the five prod runtime secrets exist only on the VPS, and a standby
      # must never be able to authenticate as the VPS's cron caller or WP client.
      node -e '
        const { randomBytes } = require("node:crypto");
        const fs = require("node:fs");
        fs.writeFileSync(process.argv[1], JSON.stringify({
          CRON_SECRET: randomBytes(32).toString("hex"),
          WP_INTERNAL_SECRET: randomBytes(32).toString("hex"),
        }, null, 2) + "\n", { mode: 0o600 });
      ' "$SECRETS_FILE"
      say "generated standby-only CRON_SECRET / WP_INTERNAL_SECRET → .ops-state/standby-secrets.json"
    fi
    CRON_SECRET="$(node -p 'require(process.argv[1]).CRON_SECRET' "$SECRETS_FILE")"
    WP_INTERNAL_SECRET="$(node -p 'require(process.argv[1]).WP_INTERNAL_SECRET' "$SECRETS_FILE")"
    say "pushing secrets to $APP (values never printed)"
    # Without CRON_SECRET the /api/cron/* guard compares "" to "" and lets an
    # unauthenticated caller through; with a random value it refuses everyone.
    flyctl secrets set \
      -a "$APP" \
      SUPABASE_SERVICE_ROLE_KEY="$SUPABASE_SERVICE_ROLE_KEY" \
      CRON_SECRET="$CRON_SECRET" \
      WP_INTERNAL_SECRET="$WP_INTERNAL_SECRET"
    ;;

  deploy)
    need_fly_token
    [ -f .next/standalone/server.js ] || die "no .next/standalone — run: scripts/ops/standby.sh build"
    [ -f .next/standalone/RELEASE.json ] || die "RELEASE.json missing — the build did not come from build:env"
    say "image + deploy (linux/amd64, build happens locally)"
    # The build context is the working directory (repo root) and `[build]
    # dockerfile = "Dockerfile"` in ops/fly/fly.toml is resolved relative to
    # that config file, i.e. ops/fly/Dockerfile. Pass --dockerfile and flyctl
    # joins the two paths again (ops/fly/ops/fly/Dockerfile) — do not add it.
    if [ -z "${FLY_REMOTE_BUILD:-}" ] && docker info >/dev/null 2>&1; then
      flyctl deploy --local-only --ha=false -c ops/fly/fly.toml -a "$APP"
    else
      flyctl deploy --ha=false -c ops/fly/fly.toml -a "$APP"
    fi
    say "smoke"
    "$0" smoke
    ;;

  smoke)
    say "health"
    curl -sS --max-time 25 "https://$FLY_HOST/api/health" || die "health endpoint unreachable"
    printf '\n'
    code=$(curl -s -o /dev/null -w '%{http_code}' --max-time 25 "https://$FLY_HOST/w/$SMOKE_SLUG?to=Tamu")
    printf 'invitation /w/%s?to=Tamu → %s\n' "$SMOKE_SLUG" "$code"
    [ "$code" -lt 500 ] || die "invitation page failed on the standby"
    ;;

  status)
    need_fly_token
    say "machines"
    flyctl status -a "$APP" 2>/dev/null | head -20 || true
    say "health"
    curl -sS --max-time 25 "https://$FLY_HOST/api/health" || die "health endpoint unreachable"
    printf '\n'
    say "DNS (read-only)"
    node scripts/ops/failover.mjs status
    ;;

  *)
    die "unknown command: $cmd (build | secrets | deploy | smoke | status)"
    ;;
esac
