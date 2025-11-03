#!/usr/bin/env bash
# uWSGI (socket), Daphne, permissions, and Nginx
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
source "$SCRIPT_DIR/00-env.sh"

APP_ROOT="/home/ubuntu/app"
VENV="$APP_ROOT/.venv"
ENV_FILE="$DJANGO_DIR/.env"
FRONT_ROOT="/var/www/unhinged-frontend"
STATIC_DIR="$DJANGO_DIR/staticfiles"
MEDIA_DIR="$DJANGO_DIR/mediafiles"
UWSGI_INI="$APP_ROOT/uwsgi.ini"
UWSGI_SOCK="/run/uwsgi/unhinged.sock"

echo "Configuring uWSGI, Daphne, and Nginx..."

# Setting the DJANGO_SETTINGS_MODULE to production mode
if grep -q '^DJANGO_SETTINGS_MODULE=' "$ENV_FILE"; then
  sudo sed -i "s|^DJANGO_SETTINGS_MODULE=.*|DJANGO_SETTINGS_MODULE=${PROJECT}.production|" "$ENV_FILE"
else
  echo "DJANGO_SETTINGS_MODULE=${PROJECT}.production" | sudo tee -a "$ENV_FILE" >/dev/null
fi

# uWSGI (unix socket)
cat > "$UWSGI_INI" <<UWSGI
[uwsgi]
chdir = $DJANGO_DIR
module = $PROJECT.wsgi:application
home = $VENV

master = true
processes = 2
threads = 2

socket = $UWSGI_SOCK
chmod-socket = 660
uid = www-data
gid = www-data

harakiri = 30
max-requests = 1000
vacuum = true
env = DJANGO_SETTINGS_MODULE=${PROJECT}.production
UWSGI

# uWSGI service (runs as www-data, matches socket perms)
sudo tee /etc/systemd/system/uwsgi.service >/dev/null <<'UNIT'
[Unit]
Description=uWSGI for Django
After=network-online.target
Wants=network-online.target

[Service]
User=www-data
Group=www-data
WorkingDirectory=/home/ubuntu/app/main/backend

ExecStartPre=/usr/bin/mkdir -p /run/uwsgi
ExecStartPre=/usr/bin/chown www-data:www-data /run/uwsgi

RuntimeDirectory=uwsgi
RuntimeDirectoryMode=0755
UMask=0007

ExecStart=/home/ubuntu/app/.venv/bin/uwsgi --ini /home/ubuntu/app/uwsgi.ini
Restart=always

[Install]
WantedBy=multi-user.target
UNIT

# Daphne (ASGI / websockets)
sudo tee /etc/systemd/system/daphne.service >/dev/null <<'UNIT'
[Unit]
Description=Daphne ASGI Server
After=network.target

[Service]
User=www-data
WorkingDirectory=/home/ubuntu/app/main/backend
ExecStart=/home/ubuntu/app/.venv/bin/daphne -b 0.0.0.0 -p 8001 unhinged_core.asgi:application
Restart=always

[Install]
WantedBy=multi-user.target
UNIT

# Permissions & runtime dirs
sudo chmod 755 /home/ubuntu
sudo chmod 755 /home/ubuntu/app || true
sudo chmod 755 /home/ubuntu/app/main || true
sudo chmod 755 /home/ubuntu/app/main/backend || true

sudo mkdir -p /run/uwsgi
sudo chown www-data:www-data /run/uwsgi

sudo chown ubuntu:www-data "$ENV_FILE"
sudo chmod 644 "$ENV_FILE"

sudo find /home/ubuntu/app -type d -exec chmod 755 {} +
sudo find /home/ubuntu/app -type f ! -path "/home/ubuntu/app/.venv/bin/*" -exec chmod 644 {} +
sudo chmod 755 /home/ubuntu/app/.venv/bin/* || true

# Systemd
sudo systemctl daemon-reload
sudo systemctl enable uwsgi daphne
sudo systemctl restart uwsgi daphne

# Nginx (SPA + API + WS + static/media)
sudo bash -c "cat > /etc/nginx/sites-available/unhinged" <<NGINX
# Redirect all HTTP to HTTPS
server {
    listen 80;
    server_name _;
    return 301 https://\$host\$request_uri;
}

# HTTPS server block
server {
    listen 443 ssl;
    server_name _;

    ssl_certificate     /etc/nginx/ssl/selfsigned.crt;
    ssl_certificate_key /etc/nginx/ssl/selfsigned.key;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;

    # React SPA
    root $FRONT_ROOT;
    index index.html;
    location / {
        try_files \$uri /index.html;
    }

    # Django API via uWSGI
    location /api/ {
        include uwsgi_params;
        uwsgi_pass unix:$UWSGI_SOCK;
        uwsgi_read_timeout 60;
    }

    # WebSockets via Daphne
    location /ws/ {
        proxy_pass http://127.0.0.1:8001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host \$host;
        proxy_read_timeout 60;
    }

    # Django static & media
    location /django-static/ {
        alias $STATIC_DIR/;
        access_log off;
        add_header Cache-Control "public, max-age=31536000, immutable";
    }

    location /media/ {
        alias $MEDIA_DIR/;
    }

    client_max_body_size 20m;
    add_header X-Frame-Options SAMEORIGIN;
    add_header X-Content-Type-Options nosniff;
}
NGINX


sudo ln -sf /etc/nginx/sites-available/unhinged /etc/nginx/sites-enabled/unhinged
sudo rm -f /etc/nginx/sites-enabled/default

sudo nginx -t
sudo systemctl restart nginx
sudo systemctl enable nginx

echo "Services & Nginx configured."
echo "  - uWSGI socket: $UWSGI_SOCK"
echo "  - Daphne:       0.0.0.0:8001"
echo "  - Frontend:     $FRONT_ROOT"
echo "  - Django prod:  ${PROJECT}.production"
