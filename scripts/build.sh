#!/usr/bin/env bash
# Builds the backend jar and the frontend bundle.
set -euo pipefail
cd "$(dirname "$0")/.."
(cd backend && mvn -B package)
(cd frontend && npm ci && npm run build)
echo "Backend jar: backend/target/core-api-1.0.0.jar"
echo "Frontend:    frontend/dist/"
