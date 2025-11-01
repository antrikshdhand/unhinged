#!/usr/bin/env bash
# Environment config for UnHinged production
set -euo pipefail

# === BASIC PROJECT INFO ===
export REPO="https://github.sydney.edu.au/2025S2-INTERNET-SOFTWARE-PLATFORM/Thu-13-16-11.git"
export PROJECT="unhinged_core"
export DJANGO_DIR="/home/ubuntu/app/main/backend"
export FRONT_DIR="/home/ubuntu/app/main/frontend"

# === DATABASE (server-local Postgres) ===
export DB_NAME="unhinged"
export DB_USER="postgres"
export DB_PASS="difficultpassword"

# === APP SETTINGS ===
export NODE_MAJOR="22"
# Daphne is exposed only via Nginx; keep it bound to localhost internally.
export DAPHNE_HOST="127.0.0.1"
export DAPHNE_PORT="8001"