#!/usr/bin/env bash
set -euo pipefail

# Updates & core tooling
sudo apt update && sudo apt -y upgrade
sudo apt -y install build-essential git nginx ufw python3-venv python3-pip python3-dev \
                    libpq-dev postgresql postgresql-contrib redis-server \
                    certbot python3-certbot-nginx

# Optional 1G swap for pip/builds on 1GiB RAM
if ! grep -q "/swapfile" /etc/fstab; then
  sudo fallocate -l 1G /swapfile
  sudo chmod 600 /swapfile && sudo mkswap  /swapfile && sudo swapon /swapfile
  echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab >/dev/null
fi

# Firewall 
sudo ufw allow OpenSSH
sudo ufw allow 'Nginx Full'
sudo ufw --force enable

# Node.js for building React
curl -fsSL https://deb.nodesource.com/setup_${NODE_MAJOR}.x | sudo -E bash -
sudo apt -y install nodejs

# Enable Redis at boot
sudo systemctl enable redis-server
sudo systemctl start redis-server
