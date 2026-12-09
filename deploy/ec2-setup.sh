#!/usr/bin/env bash
set -euo pipefail

# CloudDeploy Milestone 3 — Ubuntu LTS Host Preparation & Docker Engine Setup
# Run on AWS EC2 Ubuntu Server (22.04 / 24.04 LTS) as the ubuntu user with sudo.

echo "[1/5] Updating Ubuntu package index and installed packages..."
sudo apt-get update -y
sudo apt-get upgrade -y

echo "[2/5] Installing prerequisite packages..."
sudo apt-get install -y ca-certificates curl gnupg

echo "[3/5] Configuring official Docker apt repository..."
sudo install -m 0755 -d /etc/apt/keyrings
if [ ! -f /etc/apt/keyrings/docker.asc ]; then
  curl -fsSL https://download.docker.com/linux/ubuntu/gpg | sudo tee /etc/apt/keyrings/docker.asc >/dev/null
  sudo chmod a+r /etc/apt/keyrings/docker.asc
fi

# shellcheck source=/dev/null
source /etc/os-release
echo \
  "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu \
  ${VERSION_CODENAME} stable" | sudo tee /etc/apt/sources.list.d/docker.list >/dev/null

echo "[4/5] Installing Docker Engine, CLI, and Compose plugin..."
sudo apt-get update -y
sudo apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin

echo "[5/5] Enabling Docker service on boot and configuring non-root access..."
sudo systemctl enable --now docker
sudo usermod -aG docker "$USER"

echo ""
echo "=== Docker Verification ==="
docker --version
docker compose version
sudo systemctl status docker --no-pager -l | head -n 12

echo ""
echo "Setup complete. Log out and reconnect over SSH (or run 'newgrp docker') so group membership takes effect."
