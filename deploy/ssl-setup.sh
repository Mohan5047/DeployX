#!/usr/bin/env bash
set -euo pipefail

# CloudDeploy Milestone 4 — Configure Host Nginx + Let's Encrypt HTTPS via Certbot
# Prerequisites:
#   1. A real registered domain whose DNS A record already resolves to this EC2 Public IP.
#   2. Security Group allows TCP ports 80 and 443 from 0.0.0.0/0.
#   3. CloudDeploy container mapped to host port 8080 (`HOST_PORT=8080 ./deploy/ec2-deploy.sh ...`).
#
# Usage:
#   ./deploy/ssl-setup.sh <your-domain> <your-email>

DOMAIN="${1:-}"
EMAIL="${2:-}"

if [[ -z "$DOMAIN" || -z "$EMAIL" ]]; then
  echo "Usage: $0 <your-domain> <your-email>"
  exit 1
fi

echo "[1/5] Checking DNS resolution for ${DOMAIN}..."
RESOLVED_IP=$(getent ahostsv4 "$DOMAIN" | awk '{print $1; exit}' || true)
if [[ -z "$RESOLVED_IP" ]]; then
  echo "ERROR: ${DOMAIN} does not resolve to an IPv4 address yet. Configure DNS A record first."
  exit 1
fi
echo "Resolved ${DOMAIN} -> ${RESOLVED_IP}"

echo "[2/5] Installing host Nginx and Certbot..."
sudo apt-get update -y
sudo apt-get install -y nginx certbot python3-certbot-nginx

echo "[3/5] Writing initial HTTP Nginx site for ${DOMAIN}..."
sudo mkdir -p /var/www/certbot
sudo tee "/etc/nginx/sites-available/${DOMAIN}" >/dev/null <<EOF
server {
    listen 80;
    listen [::]:80;
    server_name ${DOMAIN};

    location /.well-known/acme-challenge/ {
        root /var/www/certbot;
    }

    location / {
        proxy_pass http://127.0.0.1:8080;
        proxy_http_version 1.1;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
    }
}
EOF

sudo ln -sf "/etc/nginx/sites-available/${DOMAIN}" "/etc/nginx/sites-enabled/${DOMAIN}"
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t
sudo systemctl reload nginx

echo "[4/5] Requesting Let's Encrypt SSL certificate and configuring HTTPS redirect..."
sudo certbot --nginx -d "$DOMAIN" --non-interactive --agree-tos -m "$EMAIL" --redirect

echo "[5/5] Testing automated certificate renewal (dry-run)..."
sudo certbot renew --dry-run

echo ""
echo "HTTPS configured for https://${DOMAIN}."
echo "Verify with: curl -I https://${DOMAIN}/healthz"
