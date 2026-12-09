#!/usr/bin/env bash
set -euo pipefail

# CloudDeploy Milestone 3 — Deploy existing CloudDeploy container on AWS EC2
# Usage:
#   ./deploy/ec2-deploy.sh --image <dockerhub-username>/clouddeploy-frontend:1.0
#   ./deploy/ec2-deploy.sh --tar ~/clouddeploy-frontend-1.0.tar.gz

CONTAINER_NAME="clouddeploy-app"
IMAGE_REF=""
TAR_PATH=""

while [[ $# -gt 0 ]]; do
  case "$1" in
    --image)
      IMAGE_REF="${2:-}"
      shift 2
      ;;
    --tar)
      TAR_PATH="${2:-}"
      shift 2
      ;;
    *)
      echo "Unknown argument: $1"
      echo "Usage: $0 [--image <dockerhub-user>/clouddeploy-frontend:1.0 | --tar <archive.tar.gz>]"
      exit 1
      ;;
  esac
done

if [[ -z "$IMAGE_REF" && -z "$TAR_PATH" ]]; then
  echo "Error: Specify either --image <dockerhub-user>/clouddeploy-frontend:1.0 or --tar <archive.tar.gz>"
  exit 1
fi

if [[ -n "$TAR_PATH" ]]; then
  if [[ ! -f "$TAR_PATH" ]]; then
    echo "Error: Image archive not found at $TAR_PATH"
    exit 1
  fi
  echo "[1/4] Loading Docker image from archive: $TAR_PATH"
  LOAD_OUTPUT=$(docker load -i "$TAR_PATH")
  echo "$LOAD_OUTPUT"
  if [[ -z "$IMAGE_REF" ]]; then
    IMAGE_REF="clouddeploy-frontend:1.0"
  fi
else
  echo "[1/4] Pulling Docker image from registry: $IMAGE_REF"
  docker pull "$IMAGE_REF"
fi

echo "[2/4] Verifying image availability..."
docker image inspect "$IMAGE_REF" --format 'Image: {{.RepoTags}} | Created: {{.Created}} | Size: {{.Size}} bytes'

if docker ps -a --format '{{.Names}}' | grep -qx "$CONTAINER_NAME"; then
  echo "[3/4] Replacing existing $CONTAINER_NAME container..."
  docker stop "$CONTAINER_NAME" >/dev/null || true
  docker rm "$CONTAINER_NAME" >/dev/null
else
  echo "[3/4] No existing $CONTAINER_NAME container found; creating fresh..."
fi

echo "[4/4] Starting $CONTAINER_NAME on port 80:80 with --restart unless-stopped..."
docker run -d \
  --name "$CONTAINER_NAME" \
  --restart unless-stopped \
  -p 80:80 \
  "$IMAGE_REF"

sleep 2
docker ps --filter "name=$CONTAINER_NAME"
echo ""
echo "Health check response:"
curl -fsS http://127.0.0.1:80/healthz
echo ""
echo "CloudDeploy is running on port 80."
