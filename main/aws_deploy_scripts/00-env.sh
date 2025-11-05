#!/usr/bin/env bash
# Environment config for UnHinged production
set -euo pipefail

# === BASIC PROJECT INFO ===
export REPO="https://github.sydney.edu.au/2025S2-INTERNET-SOFTWARE-PLATFORM/Thu-13-16-11.git"
export PROJECT="unhinged_core"
export DJANGO_DIR="/home/ubuntu/app/main/backend"
export FRONT_DIR="/home/ubuntu/app/main/frontend"

# === DATABASE (least privilege at runtime; separate migrator for schema) ===
export DB_NAME="unhinged"
export DB_APP_USER="app_user"
export DB_APP_PASS="WelcomeToUnHinged2025!"
export DB_MIGRATOR_USER="app_migrator"
export DB_MIGRATOR_PASS="Adm1nM1grat0rUnHinged!"

# === APP SETTINGS ===
export NODE_MAJOR="22"

# Daphne is exposed only via Nginx 
export DAPHNE_HOST="127.0.0.1"
export DAPHNE_PORT="8001"
