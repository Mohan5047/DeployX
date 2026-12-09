#!/usr/bin/env bash
set -euo pipefail

# CloudDeploy Milestone 4 — Rollback to Previous Working Docker Image
# Usage:
#   ./deploy/ec2-rollback.sh                           # restores ~/.clouddeploy/previous_image
#   ./deploy/ec2-rollback.sh <repo/image:tag>          # restores an explicit image tag

CONTAINER_NAME="clouddeploy-app"
HOST_PORT="${HOST_PORT:-80}"
PREV_IMAGE_FILE="${HOME}/.clouddeploy/previous_image"
TARGET_IMAGE="${1:-}"

if [[ -z "$TARGET_IMAGE" ]]; then
  if [[ ! -f "$PREV_IMAGE_FILE" ]]; then
    echo "Error: No saved previous image at $PREV_IMAGE_FILE. Pass an explicit image tag:"
    echo "  $0 <repo/clouddeploy-frontend:tag>"
    exit 1
  fi
  TARGET_IMAGE=$(cat "$PREV_IMAGE_FILE")
fi

echo "[1/4] Verifying rollback image exists before stopping running container: $TARGET_IMAGE"
if ! docker image inspect "$TARGET_IMAGE" >/dev/null 2>&1; then
  echo "Image not cached locally; pulling $TARGET_IMAGE..."
  docker pull "$TARGET_IMAGE"
fi

echo "[2/4] Replacing $CONTAINER_NAME with $TARGET_IMAGE..."
if docker ps -a --format '{{.Names}}' | grep -qx "$CONTAINER_NAME"; then
  docker stop "$CONTAINER_NAME" >/dev/null || true
  docker rm "$CONTAINER_NAME" >/dev/null
fi

echo "[3/4] Starting rolled-back container on port ${HOST_PORT}:80..."
docker run -d \
  --name "$CONTAINER_NAME" \
  --restart unless-stopped \
  --log-driver json-file \
  --log-opt max-size=10m \
  --log-opt max-file=5 \
  -p "${HOST_PORT}:80" \
  "$TARGET_IMAGE" >/dev/null

sleep 2
echo "[4/4] Verifying health after rollback..."
curl -fsS "http://127.0.0.1:${HOST_PORT}/healthz"
echo ""
docker ps --filter "name=${CONTAINER_NAME}"
echo "Rollback to $TARGET_IMAGE completed successfully."
