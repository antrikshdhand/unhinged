#!/usr/bin/env bash
# Repo, Python env, DB, collectstatic, build frontend, refresh-host service (CRLF-safe)
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
source "$SCRIPT_DIR/00-env.sh"

APP_ROOT="/home/ubuntu/app"
VENV="$APP_ROOT/.venv"
ENV_FILE="$DJANGO_DIR/.env"
FRONT_DEST="/var/www/unhinged-frontend"

upsert_env () {
  local key="$1"; local val="$2"
  sudo touch "$ENV_FILE"
  sudo chmod 644 "$ENV_FILE"
  sudo chown ubuntu:www-data "$ENV_FILE"
  if grep -q "^${key}=" "$ENV_FILE"; then
    sudo sed -i "s|^${key}=.*|${key}=${val}|" "$ENV_FILE"
  else
    echo "${key}=${val}" | sudo tee -a "$ENV_FILE" >/dev/null
  fi
}

# 1) Clone/pull repo
if [ ! -d "$APP_ROOT/.git" ]; then
  mkdir -p "$APP_ROOT"
  cd /home/ubuntu
  git clone "$REPO" app  
else
  echo "Repo exists, pulling latest..."
  cd "$APP_ROOT"
  git pull --rebase || true
fi

# 2) Python env + deps
python3 -m venv "$VENV"

source "$VENV/bin/activate"
pip install --upgrade pip wheel uwsgi psycopg2-binary
[ -f "$APP_ROOT/requirements.txt" ] && pip install -r "$APP_ROOT/requirements.txt" || true
[ -f "$DJANGO_DIR/requirements.txt" ] && pip install -r "$DJANGO_DIR/requirements.txt" || true

# 3) .env setup  (runtime level privilege)
upsert_env POSTGRES_DB   "$DB_NAME"
upsert_env POSTGRES_HOST "127.0.0.1"
upsert_env POSTGRES_PORT "5432"
upsert_env POSTGRES_USER "$DB_APP_USER"
upsert_env POSTGRES_PASSWORD "$DB_APP_PASS"

upsert_env DJANGO_ENV "production"
upsert_env DJANGO_SETTINGS_MODULE "${PROJECT}.production"

# 4) Create production settings that EXTEND the existing settings
PROD_SETTINGS="$DJANGO_DIR/$PROJECT/production.py"
sudo tee "$PROD_SETTINGS" >/dev/null <<'PY'
from .settings import *   
from pathlib import Path
import os

# Ensure DEBUG is off in production
DEBUG = False

# Reuse BASE_DIR from the settings if defined; else compute it
try:
    BASE_DIR  # noqa:F821
except NameError:
    BASE_DIR = Path(__file__).resolve().parent.parent

# Provide STATIC/MEDIA defaults if the base settings didn't
STATIC_URL = globals().get("STATIC_URL", "/django-static/")
MEDIA_URL = globals().get("MEDIA_URL", "/media/")

# CRITICAL: must be filesystem paths for collectstatic/media
STATIC_ROOT = globals().get("STATIC_ROOT", BASE_DIR / "staticfiles")
MEDIA_ROOT  = globals().get("MEDIA_ROOT",  BASE_DIR / "mediafiles")

ALLOWED_HOSTS = list(set(globals().get("ALLOWED_HOSTS", [])) | {"*"})

# Add EC2 public DNS to CSRF_TRUSTED_ORIGINS  
dns = os.environ.get("HOST_PUBLIC_DNS")
CSRF_TRUSTED_ORIGINS = list(set(globals().get("CSRF_TRUSTED_ORIGINS", [])) |
    {"http://localhost", "http://127.0.0.1", "http://*.amazonaws.com", "https://*.amazonaws.com"})
if dns:
    CSRF_TRUSTED_ORIGINS += [f"http://{dns}", f"https://{dns}"]

# For Django-cors-headers allow the detected origins
CORS_ALLOWED_ORIGINS = list(set(globals().get("CORS_ALLOWED_ORIGINS", [])) |
    {"http://localhost", "http://127.0.0.1", "http://*.amazonaws.com", "https://*.amazonaws.com"})
if dns:     
    CORS_ALLOWED_ORIGINS += [f"http://{dns}", f"https://{dns}"]
PY

# 5) Database init 
sudo -u postgres psql <<SQL
-- Create roles if missing
DO \$\$
BEGIN
   IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = '${DB_MIGRATOR_USER}') THEN
      CREATE ROLE ${DB_MIGRATOR_USER} LOGIN PASSWORD '${DB_MIGRATOR_PASS}';
   END IF;
   IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = '${DB_APP_USER}') THEN
      CREATE ROLE ${DB_APP_USER} LOGIN PASSWORD '${DB_APP_PASS}';
   END IF;
END
\$\$;
SQL

# Create database 
if ! sudo -u postgres psql -tAc "SELECT 1 FROM pg_database WHERE datname='${DB_NAME}'" | grep -q 1; then
  sudo -u postgres createdb -O "${DB_MIGRATOR_USER}" "${DB_NAME}"
fi

sudo -u postgres psql -c "GRANT CONNECT ON DATABASE ${DB_NAME} TO ${DB_MIGRATOR_USER}, ${DB_APP_USER};"

# Schema hardening inside the unhinged DB
sudo -u postgres psql -d "$DB_NAME" <<SQL
REVOKE CREATE ON SCHEMA public FROM PUBLIC;
REVOKE ALL PRIVILEGES ON DATABASE ${DB_NAME} FROM PUBLIC;

ALTER SCHEMA public OWNER TO app_migrator;
GRANT CREATE ON SCHEMA public TO app_migrator;

GRANT USAGE ON SCHEMA public TO app_user;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO app_user;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO app_user;

ALTER DEFAULT PRIVILEGES FOR ROLE app_migrator IN SCHEMA public
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO app_user;
ALTER DEFAULT PRIVILEGES FOR ROLE app_migrator IN SCHEMA public
GRANT USAGE, SELECT ON SEQUENCES TO app_user;
SQL

# 6) Detect public DNS/IP now and write URL envs  
TOKEN=$(curl -sS -m 2 -X PUT "http://169.254.169.254/latest/api/token" -H "X-aws-ec2-metadata-token-ttl-seconds: 21600" || true)
HDR=(); [ -n "$TOKEN" ] && HDR=(-H "X-aws-ec2-metadata-token: $TOKEN")
PUB_IP=$(curl -sS "${HDR[@]}" http://169.254.169.254/latest/meta-data/public-ipv4 || true)
PUB_DNS=$(curl -sS "${HDR[@]}" http://169.254.169.254/latest/meta-data/public-hostname || true)

HOSTNAME_EFFECTIVE="${PUB_DNS:-$PUB_IP}"
BASE_SCHEME="https"   
PUBLIC_BASE_URL="${BASE_SCHEME}://${HOSTNAME_EFFECTIVE}"
API_BASE_URL="${PUBLIC_BASE_URL}/api"
WS_BASE_URL="wss://${HOSTNAME_EFFECTIVE}/ws"

upsert_env HOST_PUBLIC_IP  "${PUB_IP}"
upsert_env HOST_PUBLIC_DNS "${PUB_DNS}"
upsert_env PUBLIC_BASE_URL "${PUBLIC_BASE_URL}"
upsert_env API_BASE_URL    "${API_BASE_URL}"
upsert_env WS_BASE_URL     "${WS_BASE_URL}"

# 7) Django migrate + collectstatic using migrator privileges
cd "$DJANGO_DIR"
POSTGRES_USER="$DB_MIGRATOR_USER" POSTGRES_PASSWORD="$DB_MIGRATOR_PASS" \
  python manage.py migrate --settings="${PROJECT}.production"

POSTGRES_USER="$DB_MIGRATOR_USER" POSTGRES_PASSWORD="$DB_MIGRATOR_PASS" \
  python manage.py collectstatic --noinput --settings="${PROJECT}.production"

POSTGRES_USER="$DB_APP_USER" POSTGRES_PASSWORD="$DB_APP_PASS" \
  python manage.py seed --settings="${PROJECT}.production" || true

# 8) Build React frontend using production settings
cd "$FRONT_DIR"
if command -v npm >/dev/null 2>&1; then
  sudo tee "$FRONT_DIR/.env.production" >/dev/null <<ENVF
# Auto-generated by 20-app-setup.sh
VITE_PUBLIC_BASE_URL=${PUBLIC_BASE_URL}
VITE_API_BASE_URL=${API_BASE_URL}
VITE_WS_BASE_URL=${WS_BASE_URL}
ENVF

  (npm ci || npm install)
  npm run build
  sudo mkdir -p "$FRONT_DEST"
  if [ -d "$FRONT_DIR/dist" ]; then
    sudo rsync -a --delete "$FRONT_DIR/dist/" "$FRONT_DEST/"
  elif [ -d "$FRONT_DIR/build" ]; then
    sudo rsync -a --delete "$FRONT_DIR/build/" "$FRONT_DEST/"
  fi
else
  echo "npm not found; skipping frontend build"
fi

# 9) Install a CRLF-safe refresh-host via external script  
sudo tee /usr/local/bin/refresh-host.sh >/dev/null <<'SH'
#!/usr/bin/env bash
set -euo pipefail

ENV_FILE=/home/ubuntu/app/main/backend/.env

TOKEN=$(curl -sS -m 2 -X PUT "http://169.254.169.254/latest/api/token" -H "X-aws-ec2-metadata-token-ttl-seconds: 21600" || true)
HDR=(); [ -n "$TOKEN" ] && HDR=(-H "X-aws-ec2-metadata-token: $TOKEN")

PUB_IP=$(curl -sS "${HDR[@]}" http://169.254.169.254/latest/meta-data/public-ipv4 || true)
PUB_DNS=$(curl -sS "${HDR[@]}" http://169.254.169.254/latest/meta-data/public-hostname || true)

HOSTNAME_EFFECTIVE="${PUB_DNS:-$PUB_IP}"
BASE_SCHEME="https"   
PUBLIC_BASE_URL="${BASE_SCHEME}://${HOSTNAME_EFFECTIVE}"
API_BASE_URL="${PUBLIC_BASE_URL}/api"
WS_BASE_URL="ws://${HOSTNAME_EFFECTIVE}/ws"

touch "$ENV_FILE"
chmod 644 "$ENV_FILE"
chown ubuntu:www-data "$ENV_FILE"

upsert() {
  local key="$1" ; local val="$2"
  if grep -q "^${key}=" "$ENV_FILE"; then
    sed -i "s|^${key}=.*|${key}=${val}|" "$ENV_FILE"
  else
    echo "${key}=${val}" >> "$ENV_FILE"
  fi
}

upsert HOST_PUBLIC_IP  "${PUB_IP}"
upsert HOST_PUBLIC_DNS "${PUB_DNS}"
upsert PUBLIC_BASE_URL "${PUBLIC_BASE_URL}"
upsert API_BASE_URL    "${API_BASE_URL}"
upsert WS_BASE_URL     "${WS_BASE_URL}"

# Restart app to pick up new env
systemctl restart uwsgi daphne nginx || true
SH
sudo chmod +x /usr/local/bin/refresh-host.sh

sudo tee /etc/systemd/system/refresh-host.service >/dev/null <<'UNIT'
[Unit]
Description=Update HOST env and restart app after network is online
After=network-online.target
Wants=network-online.target

[Service]
Type=oneshot
ExecStart=/usr/local/bin/refresh-host.sh

[Install]
WantedBy=multi-user.target
UNIT

sudo sed -i 's/\r$//' /etc/systemd/system/refresh-host.service

sudo systemctl daemon-reload
sudo systemctl enable --now refresh-host.service

echo "App setup complete."
