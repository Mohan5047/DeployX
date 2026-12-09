#!/usr/bin/env bash
set -euo pipefail

# CloudDeploy Milestone 4 — Safe Automated Container Deployment with Rollback
# Usage:
#   ./deploy/ec2-deploy.sh --image <dockerhub-user>/clouddeploy-frontend:<tag>
#   ./deploy/ec2-deploy.sh --tar ~/clouddeploy-frontend-1.0.tar.gz
#   HOST_PORT=8080 ./deploy/ec2-deploy.sh --image <user>/clouddeploy-frontend:latest  (when host Nginx handles TLS)

CONTAINER_NAME="clouddeploy-app"
HOST_PORT="${HOST_PORT:-80}"
STATE_DIR="${HOME}/.clouddeploy"
PREV_IMAGE_FILE="${STATE_DIR}/previous_image"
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
      echo "Usage: $0 [--image <repo/image:tag> | --tar <archive.tar.gz>]"
      exit 1
      ;;
  esac
done

if [[ -z "$IMAGE_REF" && -z "$TAR_PATH" ]]; then
  echo "Error: Specify either --image <repo/image:tag> or --tar <archive.tar.gz>"
  exit 1
fi

mkdir -p "$STATE_DIR"

# Step 1: Pull or load the new image BEFORE touching the currently running container
if [[ -n "$TAR_PATH" ]]; then
  if [[ ! -f "$TAR_PATH" ]]; then
    echo "Error: Image archive not found at $TAR_PATH"
    exit 1
  fi
  echo "[1/5] Loading Docker image from archive: $TAR_PATH"
  docker load -i "$TAR_PATH"
  if [[ -z "$IMAGE_REF" ]]; then
    IMAGE_REF="clouddeploy-frontend:1.0"
  fi
else
  echo "[1/5] Pulling candidate image before stopping active container: $IMAGE_REF"
  docker pull "$IMAGE_REF"
fi

echo "[2/5] Validating candidate image..."
docker image inspect "$IMAGE_REF" --format 'Candidate Image: {{.RepoTags}} | ID: {{.Id}} | Size: {{.Size}} bytes'

# Step 2: Record previous working image tag for rollback
PREV_IMAGE=""
if docker ps -a --format '{{.Names}}' | grep -qx "$CONTAINER_NAME"; then
  PREV_IMAGE=$(docker inspect "$CONTAINER_NAME" --format '{{.Config.Image}}' || true)
  if [[ -n "$PREV_IMAGE" && "$PREV_IMAGE" != "$IMAGE_REF" ]]; then
    echo "$PREV_IMAGE" > "$PREV_IMAGE_FILE"
    echo "[3/5] Recorded previous image for rollback: $PREV_IMAGE"
  else
    echo "[3/5] Active container uses same reference ($IMAGE_REF)."
  fi
  docker stop "$CONTAINER_NAME" >/dev/null || true
  docker rm "$CONTAINER_NAME" >/dev/null
else
  echo "[3/5] No existing $CONTAINER_NAME container found; deploying fresh."
fi

start_container() {
  local img="$1"
  docker run -d \
    --name "$CONTAINER_NAME" \
    --restart unless-stopped \
    --log-driver json-file \
    --log-opt max-size=10m \
    --log-opt max-file=5 \
    -p "${HOST_PORT}:80" \
    "$img" >/dev/null
}

echo "[4/5] Starting $CONTAINER_NAME (${HOST_PORT}:80) with log rotation..."
start_container "$IMAGE_REF"

echo "[5/5] Verifying deployment health on http://127.0.0.1:${HOST_PORT}/healthz..."
HEALTHY=false
for attempt in 1 2 3 4 5; do
  if curl -fsS "http://127.0.0.1:${HOST_PORT}/healthz" >/dev/null 2>&1; then
    HEALTHY=true
    break
  fi
  sleep 2
done

if [[ "$HEALTHY" != "true" ]]; then
  echo "ERROR: Health check failed for $IMAGE_REF!"
  docker logs --tail 30 "$CONTAINER_NAME" || true
  if [[ -n "$PREV_IMAGE" ]] && docker image inspect "$PREV_IMAGE" >/dev/null 2>&1; then
    echo "Attempting automatic rollback to previous working image: $PREV_IMAGE"
    docker stop "$CONTAINER_NAME" >/dev/null || true
    docker rm "$CONTAINER_NAME" >/dev/null || true
    start_container "$PREV_IMAGE"
    echo "Rollback container started with $PREV_IMAGE."
  fi
  exit 1
fi

docker ps --filter "name=${CONTAINER_NAME}"
echo "Deployment verified healthy at http://127.0.0.1:${HOST_PORT}."
