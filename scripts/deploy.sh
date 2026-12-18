#!/usr/bin/env bash
# Builds and starts the full stack with Docker Compose. Requires a filled-in .env in the project root.
set -euo pipefail
cd "$(dirname "$0")/.."
[ -f .env ] || { echo "Missing .env - copy .env.example to .env and fill it in."; exit 1; }
docker compose up -d --build
docker compose ps
