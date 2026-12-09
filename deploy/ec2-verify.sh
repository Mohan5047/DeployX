#!/usr/bin/env bash
set -euo pipefail

# CloudDeploy Milestone 3 — Verify Live Deployment, SPA Routing, and Restart Persistence
# Usage:
#   ./deploy/ec2-verify.sh                  # tests http://127.0.0.1 on the EC2 host
#   ./deploy/ec2-verify.sh http://<EC2-IP>  # tests via public IPv4

BASE_URL="${1:-http://127.0.0.1}"
CONTAINER_NAME="clouddeploy-app"

ROUTES=(
  "/"
  "/dashboard"
  "/dashboard/projects"
  "/dashboard/deployments"
  "/dashboard/containers"
  "/dashboard/infrastructure"
  "/dashboard/activity"
  "/dashboard/settings"
  "/healthz"
)

echo "=== 1. Checking Container Status & Image ==="
docker ps --filter "name=${CONTAINER_NAME}"
docker images --filter "reference=*clouddeploy*"

echo ""
echo "=== 2. Checking HTTP & React SPA Routes against ${BASE_URL} ==="
for route in "${ROUTES[@]}"; do
  status_code=$(curl -s -o /dev/null -w "%{http_code}" "${BASE_URL}${route}")
  echo "GET ${route} -> HTTP ${status_code}"
  if [[ "$status_code" != "200" ]]; then
    echo "ERROR: Expected HTTP 200 for ${route}, got ${status_code}"
    exit 1
  fi
done

echo ""
echo "=== 3. Checking Restart Policy & Recent Logs ==="
docker inspect "${CONTAINER_NAME}" --format 'RestartPolicy={{.HostConfig.RestartPolicy.Name}} Status={{.State.Status}}'
docker logs --tail 20 "${CONTAINER_NAME}"

echo ""
echo "=== 4. Testing Container Restart Recovery ==="
docker restart "${CONTAINER_NAME}" >/dev/null
sleep 2
health_after_restart=$(curl -fsS "${BASE_URL}/healthz")
echo "Health check after restart: ${health_after_restart}"
echo "All Milestone 3 verification checks passed."
