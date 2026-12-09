#!/usr/bin/env bash
set -euo pipefail

# CloudDeploy Milestone 4 — Lightweight Host & Container Monitoring Script
# Usage: ./deploy/ec2-monitor.sh [HOST_PORT]

CONTAINER_NAME="clouddeploy-app"
HOST_PORT="${1:-80}"

echo "=== CloudDeploy System & Container Health Report ==="
echo "Timestamp: $(date -u '+%Y-%m-%d %H:%M:%S UTC')"

echo ""
echo "--- 1. Host CPU, Uptime & Memory ---"
uptime
free -h

echo ""
echo "--- 2. Host Disk Usage ---"
df -h /

echo ""
echo "--- 3. Container Status, Uptime & Health ---"
docker ps --filter "name=${CONTAINER_NAME}" --format "table {{.Names}}\t{{.Image}}\t{{.Status}}\t{{.Ports}}"
docker inspect "${CONTAINER_NAME}" --format 'Health={{if .State.Health}}{{.State.Health.Status}}{{else}}none{{end}} | RestartCount={{.RestartCount}} | StartedAt={{.State.StartedAt}}'

echo ""
echo "--- 4. Container Resource Utilization ---"
docker stats --no-stream "${CONTAINER_NAME}"

echo ""
echo "--- 5. Endpoint Availability & Nginx Health ---"
for path in "/" "/dashboard" "/healthz"; do
  code=$(curl -s -o /dev/null -w "%{http_code}" "http://127.0.0.1:${HOST_PORT}${path}")
  echo "GET http://127.0.0.1:${HOST_PORT}${path} -> HTTP ${code}"
done

echo ""
echo "--- 6. Recent Container Logs (Last 15 lines) ---"
docker logs --tail 15 "${CONTAINER_NAME}"
