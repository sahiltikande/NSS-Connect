#!/usr/bin/env bash
# Builds the React website and publishes it to the gh-pages branch (GitHub Pages).
# Usage: scripts/deploy-pages.sh [API_BASE_URL]
#   API_BASE_URL defaults to the Render service in render.yaml.
set -euo pipefail

API_BASE="${1:-https://nss-connect-api.onrender.com}"
REPO_NAME="$(basename "$(git rev-parse --show-toplevel)")"
ROOT="$(git rev-parse --show-toplevel)"
OUT="$(mktemp -d)"

cd "$ROOT/frontend"
[ -x node_modules/.bin/vite ] || npm ci
# MSYS_NO_PATHCONV stops Git Bash on Windows from rewriting /NSS-Connect/ into a Windows path
MSYS_NO_PATHCONV=1 MSYS2_ENV_CONV_EXCL='*' \
  VITE_BASE="/$REPO_NAME/" VITE_API_BASE="$API_BASE" VITE_DEMO=true npx vite build

cp -r dist/. "$OUT/"
touch "$OUT/.nojekyll"

cd "$OUT"
git init -q -b gh-pages
git add -A
git commit -q -m "Deploy website ($(date -u +%Y-%m-%dT%H:%MZ))"
git push -f "$(git -C "$ROOT" remote get-url origin)" gh-pages
echo "Published to the gh-pages branch."
