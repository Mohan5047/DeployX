# CloudDeploy (DeployX) — Production-Ready Dockerized Web Deployment on AWS

CloudDeploy is a modern SaaS cloud deployment console and production DevOps delivery pipeline built with **React, TypeScript, Vite, Tailwind CSS, Docker, Nginx, AWS EC2, Ubuntu Linux, and GitHub Actions**.

---

## Project Objectives

1. **Milestone 1 (Frontend)**: Responsive SaaS control plane with Landing page, Overview dashboard, Projects, Deployments, Containers, Infrastructure, Activity Logs, and Settings.
2. **Milestone 2 (Containerization)**: Multi-stage Docker build (`node:22-alpine` -> `nginx:1.27-alpine`) serving the SPA cleanly with gzip, caching, and security headers.
3. **Milestone 3 (AWS EC2 Deployment)**: Secure deployment onto an AWS EC2 Ubuntu LTS host with least-privilege Security Groups and SSH hardening.
4. **Milestone 4 (Production Readiness & Automation)**: GitHub Actions CI/CD, semantic + SHA image versioning, HTTPS/Certbot readiness, container health checks, log rotation, monitoring, and automated rollback.

---

## Architecture Diagram

```text
Developer Push (main)
        │
        ▼
GitHub Actions (.github/workflows/deploy.yml)
  ├── Job 1: npm ci ─▶ npm run lint ─▶ npm run build
  │          └─▶ docker build ─▶ nginx -t ─▶ container /healthz smoke test
  └── Job 2: docker login ─▶ docker push (:latest, :v1.0.<run>, :sha-<commit>)
             └─▶ SSH (EC2_SSH_KEY) ─▶ AWS EC2 Ubuntu Server
                                        │
        ┌───────────────────────────────┘
        ▼
AWS EC2 (CloudDeploy-Server)
  ├── Security Group: Port 22 (My IP only), Port 80 & 443 (0.0.0.0/0)
  ├── Docker Engine (json-file log rotation, restart: unless-stopped)
  │     └── Container: clouddeploy-app (Nginx 1.27 Alpine + React SPA)
  │           └── Healthcheck: GET /healthz -> 200 OK
  └── Optional Host Nginx + Certbot (HTTPS 443 -> 127.0.0.1:8080)
```

---

## Technologies Used

- **Frontend**: React 19, TypeScript, Vite 8, Tailwind CSS v4, React Router, Lucide React
- **Containerization**: Docker, Multi-stage `Dockerfile`, Docker Compose
- **Web Server / Proxy**: Nginx 1.27 Alpine, Host Nginx + Let's Encrypt Certbot
- **Cloud & OS**: AWS EC2, Ubuntu Server 24.04 LTS
- **CI/CD & Automation**: GitHub Actions, OpenSSH, Bash ops scripts (`deploy/`)

---

## Folder Structure

```text
DeployX/
├── .github/
│   └── workflows/
│       └── deploy.yml              # CI/CD build, Docker validation, push & EC2 deploy
├── deploy/
│   ├── ec2-deploy.sh               # Pull-first safe container swap + auto-rollback
│   ├── ec2-monitor.sh              # Host & container CPU/RAM/disk/health diagnostics
│   ├── ec2-rollback.sh             # Restore previous working image tag
│   ├── ec2-setup.sh                # Ubuntu Docker Engine & Compose installation
│   ├── ec2-verify.sh               # Verify SPA routes, /healthz & restart recovery
│   ├── logrotate-clouddeploy       # Host Nginx log rotation config
│   ├── nginx-ssl.conf.template     # Host Nginx HTTP->HTTPS reverse proxy template
│   └── ssl-setup.sh                # Automated Let's Encrypt Certbot provisioning
├── public/
├── src/                            # Milestone 1 React + TypeScript application
├── .dockerignore
├── .gitattributes                  # Enforces LF line endings for deploy/*.sh
├── .gitignore                      # Excludes node_modules, dist, *.pem, *.key, .aws/, .env
├── docker-compose.yml              # Local Compose config with healthcheck & log rotation
├── Dockerfile                      # Multi-stage Node 22 -> Nginx 1.27 production image
├── nginx.conf                      # Container Nginx SPA routing, caching, gzip & headers
├── package.json
└── README.md
```

---

## Frontend Setup (Local Development)

```bash
npm install
npm run dev
```

Run linter and production bundle check:

```bash
npm run lint
npm run build
```

---

## Docker Setup

Build and run locally using Docker:

```powershell
docker build -t clouddeploy-frontend:1.0 .
docker run -d --name clouddeploy-app --restart unless-stopped -p 8080:80 clouddeploy-frontend:1.0
```

Or with Docker Compose (includes health check and `json-file` log rotation):

```powershell
docker compose up -d --build
```

Verify locally at `http://localhost:8080` and `http://localhost:8080/healthz`.

---

## AWS EC2 Configuration

1. Confirm Free Tier / Free Plan eligibility in **AWS Billing -> Free Tier** and create a **Budget Alert** before launching resources.
2. Launch an instance named `CloudDeploy-Server` with **Ubuntu Server 24.04 LTS (64-bit x86)**, an eligible low-cost instance type (e.g., `t3.micro` / `t2.micro`), and `12 GB gp3` storage.
3. Configure Security Group `clouddeploy-sg`:
   - **SSH (TCP `22`)**: Source = **My IP** (`<your-ip>/32`) only.
   - **HTTP (TCP `80`)**: Source = `0.0.0.0/0` (and `::/0` if IPv6 enabled).
   - **HTTPS (TCP `443`)**: Source = `0.0.0.0/0` (enable when configuring a domain + SSL).
4. Prepare Ubuntu & Docker via SSH:
   ```bash
   git clone https://github.com/Mohan5047/DeployX.git
   cd DeployX && chmod +x deploy/*.sh
   ./deploy/ec2-setup.sh
   newgrp docker
   ```

---

## Nginx Configuration

- **Container Nginx ([nginx.conf](nginx.conf))**:
  - `server_tokens off;` hides server version headers.
  - `try_files $uri $uri/ /index.html;` handles all React Router client routes on refresh.
  - `/assets/` cached `1y` (`public, immutable`); `index.html` served with `no-cache, no-store, must-revalidate`.
  - Gzip compression enabled for JS, CSS, HTML, JSON, and SVG.
  - Security headers (`X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`).
  - `/healthz` returns `200 ok` without cluttering access logs.
  - `error_page 500 502 503 504 /50x.html;` handles server-side faults cleanly.

---

## CI/CD Architecture & GitHub Actions Workflow

The pipeline in [.github/workflows/deploy.yml](.github/workflows/deploy.yml) triggers automatically on pushes to `main` (and manually via `workflow_dispatch`):

1. **`build-and-validate` Job**:
   - Checks out code, installs dependencies (`npm ci`), runs `npm run lint` and `npm run build`.
   - Builds the production Docker image, runs `nginx -t` inside the container, and smoke-tests `/healthz`, `/`, and `/dashboard/projects`.
2. **`publish-and-deploy` Job**:
   - Verifies required GitHub Repository Secrets before publishing:
     - `DOCKERHUB_USERNAME`
     - `DOCKERHUB_TOKEN` (Docker Hub Access Token, not your account password)
     - `EC2_HOST` (EC2 Public IPv4 or hostname)
     - `EC2_USER` (`ubuntu`)
     - `EC2_SSH_KEY` (private `.pem` contents)
     - Optional Repository Variable: `EC2_HOST_PORT` (`80` by default, or `8080` when host Nginx terminates HTTPS)
   - Tags and pushes images to Docker Hub (`:latest`, `:v1.0.<run_number>`, `:sha-<short_sha>`).
   - Connects to EC2 over SSH using a temporary `0600` key file wiped on exit, pulls the new image **before** stopping the active container, saves the previous tag to `~/.clouddeploy/previous_image`, swaps `clouddeploy-app`, checks `/healthz`, and automatically rolls back if health checks fail.

---

## Docker Image Versioning

Every release publishes three immutable/trackable tags:
- `<user>/clouddeploy-frontend:latest` — convenience tag for the newest main build
- `<user>/clouddeploy-frontend:v1.0.<run_number>` — monotonically increasing CI release tag
- `<user>/clouddeploy-frontend:sha-<short_sha>` — exact Git commit traceability (used for EC2 deploys)

Keeping previous tagged images on EC2 allows deterministic one-command rollbacks without rebuilding.

---

## HTTPS & SSL Configuration (Let's Encrypt + Certbot)

### Prerequisites (Custom Domain Required)
1. Own a registered domain name and create an **A record** pointing `<your-domain>` to your **EC2 Public IPv4**.
2. Open inbound **TCP Port 443** in the EC2 Security Group.
3. Run the CloudDeploy container bound to loopback port `8080`:
   ```bash
   HOST_PORT=8080 ./deploy/ec2-deploy.sh --image <dockerhub-user>/clouddeploy-frontend:latest
   ```
4. Provision SSL certificates and automatic renewal:
   ```bash
   ./deploy/ssl-setup.sh <your-domain> <your-email>
   ```
5. Verify HTTPS and renewal timer:
   ```bash
   curl -I https://<your-domain>/healthz
   sudo certbot renew --dry-run
   ```

### HTTP-Only Testing Alternative (No Custom Domain)
If you do not own a domain yet, keep `HOST_PORT=80` (default) so the container serves directly over `http://<EC2-PUBLIC-IP>` without Certbot.

---

## Monitoring & Health Checks

Run the lightweight monitoring report on EC2:

```bash
./deploy/ec2-monitor.sh
```

Useful diagnostic commands (zero paid monitoring tools required):

```bash
docker ps                                              # Container status & health
docker stats --no-stream clouddeploy-app               # Live CPU & memory usage
docker inspect clouddeploy-app --format '{{json .State.Health}}'
free -h && df -h / && uptime                           # Host memory, disk & load
curl -fsS http://127.0.0.1/healthz                     # Nginx liveness probe
```

---

## Logging & Log Rotation

- **Container Logs (`json-file` rotation)**: Both `docker-compose.yml` and `deploy/ec2-deploy.sh` cap container logs at `10 MB` × `5` files (`max-size=10m`, `max-file=5`) so logs never fill the EC2 root disk.
- **Inspect Logs**:
  ```bash
  docker logs -f clouddeploy-app          # Stream live Nginx access & error logs
  docker logs --tail 100 clouddeploy-app # Inspect recent 100 log lines
  ```
- **Host Nginx Log Rotation** (when using host Nginx + SSL):
  ```bash
  sudo cp deploy/logrotate-clouddeploy /etc/logrotate.d/clouddeploy
  sudo logrotate -d /etc/logrotate.d/clouddeploy
  ```
- **Log Hygiene**: Never echo SSH keys, Docker tokens, or `.env` values into stdout or log files.

---

## Backup & Rollback

1. **Automatic Previous Tag Tracking**: `deploy/ec2-deploy.sh` and GitHub Actions store the last working image tag in `~/.clouddeploy/previous_image` and keep that image cached on EC2.
2. **Rollback to Previous Working Version**:
   ```bash
   ./deploy/ec2-rollback.sh
   ```
   Or roll back to a specific commit/version tag:
   ```bash
   ./deploy/ec2-rollback.sh <dockerhub-user>/clouddeploy-frontend:sha-<previous_sha>
   ```
3. **Configuration Backup**: All Nginx, Compose, Dockerfile, and deployment scripts are version-controlled in GitHub; before modifying `/etc/nginx` on EC2, back up `/etc/nginx/sites-available` with `sudo tar -czf ~/nginx-backup-$(date +%F).tar.gz /etc/nginx`.

---

## Troubleshooting

- **GitHub Actions `publish-and-deploy` skipped**: Add all 5 secrets (`DOCKERHUB_USERNAME`, `DOCKERHUB_TOKEN`, `EC2_HOST`, `EC2_USER`, `EC2_SSH_KEY`) in **GitHub Repo -> Settings -> Secrets and variables -> Actions**.
- **SSH failure in CI**: Confirm Security Group port `22` permits GitHub Actions runner connections or deploy manually via `deploy/ec2-deploy.sh` from your SSH session.
- **Health check failure during deploy**: `deploy/ec2-deploy.sh` prints the last 30 container log lines and automatically rolls back to `~/.clouddeploy/previous_image`.
- **Port 80 conflict when enabling host Nginx + SSL**: Deploy the container with `HOST_PORT=8080` so host Nginx owns `80` and `443`.
- **Certbot fails**: Verify DNS `A` record propagation (`dig +short <your-domain>`) and Security Group port `80` openness before running `deploy/ssl-setup.sh`.

---

## Deployment Screenshots

Add real captures under `screenshots/` once your AWS EC2 & GitHub Actions runs are live:
- `screenshots/aws-ec2-instance.png`
- `screenshots/docker-running.png`
- `screenshots/clouddeploy-live.png`
- `screenshots/github-actions-pipeline.png`
