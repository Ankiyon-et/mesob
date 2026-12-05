#!/usr/bin/env bash
# Bootstrap a fresh Ubuntu server for the mesob production stack.
# Tested on Ubuntu 24.04 (Oracle Cloud Always Free A1 Flex / amd64 also works).
# Usage (as root or with sudo):
#   curl -sL https://raw.githubusercontent.com/Ankiyon-et/mesob/main/scripts/deploy-server.sh | sudo bash
#   — or, from a cloned repo:  sudo bash scripts/deploy-server.sh
set -euo pipefail

REPO_URL="${REPO_URL:-https://github.com/Ankiyon-et/mesob.git}"
APP_DIR="${APP_DIR:-/opt/mesob}"
DOMAIN="${DOMAIN:-}"
DEMO_ORG_PUBLIC_JWK="${DEMO_ORG_PUBLIC_JWK:-}"
TELEGRAM_BOT_TOKEN="${TELEGRAM_BOT_TOKEN:-}"

if [ "$(id -u)" -ne 0 ]; then
  echo "run as root: sudo bash scripts/deploy-server.sh" >&2
  exit 1
fi

if [ -z "$DOMAIN" ]; then
  read -rp "public hostname (e.g. mesob.duckdns.org): " DOMAIN </dev/tty
fi

echo "== installing docker =="
if ! command -v docker >/dev/null 2>&1; then
  apt-get update -y
  apt-get install -y ca-certificates curl git ufw
  install -m 0755 -d /etc/apt/keyrings
  curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
  chmod a+r /etc/apt/keyrings/docker.asc
  echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] \
https://download.docker.com/linux/ubuntu $(. /etc/os-release && echo "$VERSION_CODENAME") stable" \
    >/etc/apt/sources.list.d/docker.list
  apt-get update -y
  apt-get install -y docker-ce docker-ce-cli containerd.io docker-compose-plugin
fi

echo "== firewall (ufw + oracle iptables quirk) =="
ufw allow OpenSSH >/dev/null 2>&1 || true
ufw allow 80/tcp >/dev/null 2>&1 || true
ufw allow 443/tcp >/dev/null 2>&1 || true
ufw --force enable >/dev/null 2>&1 || true
# Oracle Ubuntu images add a REJECT rule before ACCEPTs — insert ours ahead of it.
iptables -C INPUT -p tcp --dport 80 -j ACCEPT 2>/dev/null || iptables -I INPUT 5 -p tcp --dport 80 -j ACCEPT
iptables -C INPUT -p tcp --dport 443 -j ACCEPT 2>/dev/null || iptables -I INPUT 5 -p tcp --dport 443 -j ACCEPT

echo "== clone/update repo =="
if [ -d "$APP_DIR/.git" ]; then
  git -C "$APP_DIR" pull --ff-only
else
  git clone --depth 1 --branch main "$REPO_URL" "$APP_DIR"
fi
cd "$APP_DIR"

echo "== writing .env =="
if [ ! -f .env ]; then
  gen_secret() { head -c 32 /dev/urandom | base64 | tr -d '=+/' | head -c 32; }
  cat >.env <<ENV
POSTGRES_USER=bruh
POSTGRES_PASSWORD=$(gen_secret)
POSTGRES_DB=bruh
POSTGRES_PORT=5432
DATABASE_URL=postgresql://bruh:placeholder@localhost:5432/bruh
DOMAIN=$DOMAIN
NEXT_PUBLIC_QUICK_EXIT_URL=https://www.google.com
AI_SERVICE_URL=http://ai:8000
AI_TIMEOUT_MS=3000
PARTNER_AUTH_SECRET=$(gen_secret)
EMBEDDING_MODEL=intfloat/multilingual-e5-small
WHISPER_MODEL=small
ENABLE_TRANSCRIBE=false
TELEGRAM_BOT_TOKEN=$TELEGRAM_BOT_TOKEN
DEMO_ORG_PUBLIC_JWK=$DEMO_ORG_PUBLIC_JWK
ENV
  # DATABASE_URL must match POSTGRES_* — rewrite it now that the password exists.
  DB_PASS=$(grep '^POSTGRES_PASSWORD=' .env | cut -d= -f2)
  sed -i "s|postgresql://bruh:placeholder@|postgresql://bruh:${DB_PASS}@|" .env
  echo "wrote $APP_DIR/.env"
else
  sed -i "s|^DOMAIN=.*|DOMAIN=$DOMAIN|" .env || echo "DOMAIN=$DOMAIN" >>.env
  grep -q '^DOMAIN=' .env || echo "DOMAIN=$DOMAIN" >>.env
fi

echo "== build + up =="
docker compose -f docker-compose.yml -f docker-compose.prod.yml --profile full up -d --build

echo
echo "done. open: https://$DOMAIN  (first visit may take ~30s while caddy issues the cert)"
echo "logs:   cd $APP_DIR && docker compose -f docker-compose.yml -f docker-compose.prod.yml logs -f"
