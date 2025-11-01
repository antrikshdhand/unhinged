#!/usr/bin/env bash
# 30-https-setup.sh — Self-signed HTTPS setup using existing env vars
set -euo pipefail

echo "🔒 Setting up HTTPS with self-signed certificate..."

# 1️⃣ Read host values that appsetup.sh already generated
ENV_FILE="/home/ubuntu/app/main/backend/.env"
HOSTNAME_EFFECTIVE=""

# Try environment variable first (if refresh-host has run)
if [ -n "${HOST_PUBLIC_DNS:-}" ]; then
  HOSTNAME_EFFECTIVE="$HOST_PUBLIC_DNS"
elif [ -n "${HOST_PUBLIC_IP:-}" ]; then
  HOSTNAME_EFFECTIVE="$HOST_PUBLIC_IP"
# Otherwise, fallback to reading the .env file
elif [ -f "$ENV_FILE" ]; then
  HOSTNAME_EFFECTIVE=$(grep -E '^HOST_PUBLIC_DNS=' "$ENV_FILE" | cut -d= -f2- || true)
  if [ -z "$HOSTNAME_EFFECTIVE" ]; then
    HOSTNAME_EFFECTIVE=$(grep -E '^HOST_PUBLIC_IP=' "$ENV_FILE" | cut -d= -f2- || true)
  fi
fi

# If still blank, bail
if [ -z "$HOSTNAME_EFFECTIVE" ]; then
  echo "❌ Could not determine hostname/IP. Ensure app has been setup."
  exit 1
fi

echo "  → Using host: $HOSTNAME_EFFECTIVE"

SSL_DIR="/etc/nginx/ssl"
sudo mkdir -p "$SSL_DIR"

# 2️⃣ Generate new cert + key
sudo openssl req -x509 -nodes -days 365 \
  -newkey rsa:2048 \
  -keyout "$SSL_DIR/selfsigned.key" \
  -out "$SSL_DIR/selfsigned.crt" \
  -subj "/CN=$HOSTNAME_EFFECTIVE"

sudo chmod 600 "$SSL_DIR/selfsigned.key"
sudo chmod 644 "$SSL_DIR/selfsigned.crt"

# 3️⃣ Update Nginx HTTPS config
NGINX_SITE="/etc/nginx/sites-available/unhinged"

sudo tee "$NGINX_SITE" >/dev/null <<NGINX
# Redirect all HTTP to HTTPS
server {
    listen 80;
    server_name _;
    return 301 https://\$host\$request_uri;
}

# HTTPS
server {
    listen 443 ssl;
    server_name $HOSTNAME_EFFECTIVE;

    ssl_certificate     $SSL_DIR/selfsigned.crt;
    ssl_certificate_key $SSL_DIR/selfsigned.key;

    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;

    root /var/www/unhinged-frontend;
    index index.html;
    location / {
        try_files \$uri /index.html;
    }

    location /api/ {
        include uwsgi_params;
        uwsgi_pass unix:/run/uwsgi/unhinged.sock;
        uwsgi_read_timeout 60;
    }

    location /ws/ {
        proxy_pass http://127.0.0.1:8001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host \$host;
        proxy_read_timeout 60;
    }

    location /django-static/ {
        alias /home/ubuntu/app/main/backend/staticfiles/;
        add_header Cache-Control "public, max-age=31536000, immutable";
    }

    location /media/ {
        alias /home/ubuntu/app/main/backend/mediafiles/;
    }

    client_max_body_size 20m;
    add_header X-Frame-Options SAMEORIGIN;
    add_header X-Content-Type-Options nosniff;
}
NGINX

# 4️⃣ Reload Nginx safely
sudo ln -sf /etc/nginx/sites-available/unhinged /etc/nginx/sites-enabled/unhinged
sudo rm -f /etc/nginx/sites-enabled/default

sudo nginx -t
sudo systemctl reload nginx

echo "✅ HTTPS configured for https://$HOSTNAME_EFFECTIVE"
