# CloudDeploy (`DeployX`)

[![CloudDeploy CI/CD Pipeline](https://github.com/Mohan5047/DeployX/actions/workflows/deploy.yml/badge.svg)](https://github.com/Mohan5047/DeployX/actions/workflows/deploy.yml)

**Dockerized Web Application Deployment using React, TypeScript, Docker, Nginx, AWS EC2, Ubuntu, and GitHub Actions.**

---

## Introduction

**CloudDeploy** is a modern cloud deployment dashboard and end-to-end DevOps delivery pipeline. It combines a SaaS-style React + TypeScript frontend control plane with multi-stage Docker containerization, hardened Nginx static/SPA serving, automated GitHub Actions CI/CD, and production operational tooling for AWS EC2 Ubuntu servers.

---

## Problem Statement

Deploying modern frontend web applications manually onto cloud virtual machines often leads to environment drift ("works on my machine"), slow uncached builds, broken client-side routing on page refresh, unbounded log growth, and risky downtime during updates. CloudDeploy addresses these challenges through immutable Docker builds, deterministic Nginx configuration, automated CI validation, pull-first container replacement, and one-command rollback recovery.

---

## Project Objectives

1. Build a responsive, clean SaaS frontend interface (`React` + `TypeScript` + `Tailwind CSS`) representing a cloud deployment platform.
2. Package the production app using a lightweight multi-stage `Dockerfile` (`node:22-alpine` -> `nginx:1.27-alpine`).
3. Configure **Nginx** for React Router SPA fallback, asset caching, gzip compression, security headers, and `/healthz` probes.
4. Provide secure **AWS EC2 Ubuntu** provisioning, SSH/Security Group hardening, monitoring, log rotation, and optional Let's Encrypt **Certbot** HTTPS setup.
5. Automate build, Docker/Nginx validation, versioned **Docker Hub** publishing, and **EC2** deployment with **GitHub Actions**.

---

## Features

### Frontend Control Plane
- **Landing Page (`/`)**: Hero section, technology stack showcase (Docker, AWS EC2, Nginx, Ubuntu), platform features, and interactive Documentation modal.
- **Overview Dashboard (`/dashboard`)**: KPI cards, 7-day deployment throughput visualization, latest releases, and activity stream.
- **Projects Management (`/dashboard/projects`)**: Status filters, search, **Create Project** modal, and **View Project** inspector with simulated start/stop/redeploy actions.
- **Deployments (`/dashboard/deployments`)**: Environment filtering, build output log viewer, **Trigger Deployment** modal, and rollback simulation.
- **Containers (`/dashboard/containers`)**: Simulated container fleet console (Start, Stop, Restart, Remove, Console modal).
- **Infrastructure, Activity Logs & Settings**: EC2 node resource bars, Nginx reload simulation, JSON log export, and persistent Light/Dark theme toggle.

### DevOps & Automation
- Multi-stage `Dockerfile` + `docker-compose.yml` with `HEALTHCHECK` and `json-file` log rotation.
- GitHub Actions CI/CD pipeline with `:latest`, `:v1.0.<run>`, and `:sha-<commit>` image tagging.
- Pull-first EC2 deploy script (`deploy/ec2-deploy.sh`) with automatic rollback on failed health checks.
- Standalone rollback (`deploy/ec2-rollback.sh`), host/container monitoring (`deploy/ec2-monitor.sh`), and Certbot SSL (`deploy/ssl-setup.sh`).

---

## Technologies Used

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, TypeScript, Vite 8, Tailwind CSS v4, React Router, Lucide React |
| **Containerization** | Docker, Multi-stage `Dockerfile`, Docker Compose |
| **Web Server / TLS** | Nginx 1.27 Alpine, Host Nginx + Let's Encrypt Certbot |
| **Cloud & OS** | AWS EC2, Ubuntu Server 24.04 LTS, OpenSSH |
| **CI/CD & Ops** | GitHub Actions, Docker Hub, Bash Scripts, `logrotate` |

---

## System Architecture

```text
Developer
   │
   ▼
GitHub Repository (Mohan5047/DeployX)
   │
   ▼
GitHub Actions (.github/workflows/deploy.yml)
   │  (npm ci -> lint -> vite build -> nginx -t -> smoke test)
   ▼
Docker Build (Multi-stage: node:22-alpine -> nginx:1.27-alpine)
   │
   ▼
Docker Hub (:latest, :v1.0.<run>, :sha-<commit>)
   │
   ▼
AWS EC2 Ubuntu (CloudDeploy-Server)
   │  (Security Group: TCP 22 My IP, TCP 80/443 Public)
   ▼
Docker Container (clouddeploy-app, --restart unless-stopped)
   │
   ▼
Nginx (SPA routing, gzip, asset cache, security headers, /healthz)
   │
   ▼
CloudDeploy Web Application (http://<EC2-PUBLIC-IP>)
```

*(When a custom domain is configured, `deploy/ssl-setup.sh` places host Nginx + Certbot HTTPS on port `443` forwarding to the container on `127.0.0.1:8080`.)*

---

## Deployment Workflow

1. Developer pushes code to `main`.
2. **GitHub Actions (`build-and-validate`)** installs dependencies, runs `oxlint` and `tsc -b && vite build`, builds the Docker image, runs `nginx -t`, and smoke-tests `/healthz`, `/`, and `/dashboard/projects`.
3. **GitHub Actions (`publish-and-deploy`)** (when Repository Secrets are configured) pushes `:latest`, `:v1.0.<run>`, and `:sha-<commit>` to Docker Hub.
4. Pipeline connects to AWS EC2 over SSH using a temporary `0600` key file, pulls the `:sha-<commit>` image **before** stopping the active container, records the previous tag in `~/.clouddeploy/previous_image`, swaps `clouddeploy-app`, and verifies `/healthz`.
5. If `/healthz` fails, `clouddeploy-app` automatically rolls back to the previous working image.

---

## Repository Structure

```text
DeployX/
├── .github/workflows/deploy.yml    # CI/CD pipeline
├── deploy/
│   ├── ec2-deploy.sh               # Pull-first EC2 deploy + auto-rollback
│   ├── ec2-monitor.sh              # CPU/RAM/disk/container/Nginx diagnostics
│   ├── ec2-rollback.sh             # Roll back to previous cached image
│   ├── ec2-setup.sh                # Ubuntu Docker Engine setup
│   ├── ec2-verify.sh               # Route, /healthz & restart recovery tests
│   ├── logrotate-clouddeploy       # Host Nginx log rotation rule
│   ├── nginx-ssl.conf.template     # Host Nginx HTTPS reverse proxy template
│   └── ssl-setup.sh                # Let's Encrypt Certbot setup script
├── docs/
│   ├── INTERVIEW_PREP.md           # 30 technical DevOps interview Q&As
│   ├── RESUME_AND_PORTFOLIO.md     # Resume bullets & GitHub metadata
│   └── VALIDATION_CHECKLIST.md     # Verified vs pending testing status
├── screenshots/
│   └── README.md                   # Capture guide for deployment screenshots
├── src/                            # React + TypeScript application
├── .dockerignore
├── .gitattributes
├── .gitignore
├── docker-compose.yml
├── Dockerfile
├── nginx.conf
├── package.json
└── README.md
```

---

## Installation Instructions (Local Frontend & Backend)

### 1. Start the Backend API Process (`http://localhost:4000`)

```bash
cd backend
npm install
npm run build
npm start
# Or for hot-reload development:
npm run dev
```

Key REST endpoints served by the Express + TypeScript API:
- `GET /api/health` — Backend liveness probe
- `GET /api/state` — Hydrates projects, deployments, containers, nodes, logs, notifications, and settings
- `POST /api/projects`, `PATCH /api/projects/:id/toggle`
- `POST /api/deployments`, `POST /api/deployments/:id/rollback`
- `PATCH /api/containers/:id/status`, `DELETE /api/containers/:id`
- `POST /api/infrastructure/:id/reload-nginx`, `PUT /api/settings`

### 2. Start the Frontend Control Plane (`http://localhost:5173`)

```bash
git clone https://github.com/Mohan5047/DeployX.git
cd DeployX
npm install
npm run dev
```

Verify linting and production compilation:

```bash
npm run lint
npm run build
```

---

## Docker Commands

Build and run locally with Docker Desktop:

```powershell
# Build production image
docker build -t clouddeploy-frontend:1.0 .

# Run container on port 8080
docker run -d --name clouddeploy-app --restart unless-stopped -p 8080:80 clouddeploy-frontend:1.0

# Or start via Docker Compose
docker compose up -d --build
```

Common management commands:

```bash
docker images                              # Inspect image tags and sizes
docker ps                                  # Verify running container & health
docker logs -f clouddeploy-app             # Stream container/Nginx logs
docker inspect clouddeploy-app             # Inspect healthcheck & restart policy
docker restart clouddeploy-app             # Restart container
docker stop clouddeploy-app                # Stop container
docker start clouddeploy-app               # Start stopped container
```

---

## AWS Deployment Instructions

1. **Cost Safety**: Verify Free Tier / Free Plan eligibility in AWS Billing and set a monthly Budget Alert before provisioning.
2. **Launch EC2**: Create an **Ubuntu Server 24.04 LTS** (`64-bit x86`) instance named `CloudDeploy-Server` (`t3.micro` / `t2.micro`, `12 GB gp3` storage) and download your `.pem` key pair outside the project folder.
3. **Security Group (`clouddeploy-sg`)**:
   - **TCP `22` (SSH)**: Source = **My IP** only
   - **TCP `80` (HTTP)**: Source = `0.0.0.0/0` (and `::/0` if IPv6 enabled)
   - **TCP `443` (HTTPS)**: Source = `0.0.0.0/0` (if configuring SSL with a domain)
4. **SSH & Ubuntu Setup (Windows PowerShell)**:
   ```powershell
   icacls "$env:USERPROFILE\.ssh\clouddeploy-key.pem" /inheritance:r
   icacls "$env:USERPROFILE\.ssh\clouddeploy-key.pem" /grant:r "$($env:USERNAME):R"
   ssh -i "$env:USERPROFILE\.ssh\clouddeploy-key.pem" ubuntu@<EC2-PUBLIC-IP>
   ```
5. **Install Docker & Deploy on EC2**:
   ```bash
   git clone https://github.com/Mohan5047/DeployX.git
   cd DeployX && chmod +x deploy/*.sh
   ./deploy/ec2-setup.sh
   newgrp docker
   ./deploy/ec2-deploy.sh --image <dockerhub-user>/clouddeploy-frontend:1.0
   ./deploy/ec2-verify.sh http://<EC2-PUBLIC-IP>
   ```
6. **Optional HTTPS (Custom Domain Required)**: Point your domain `A` record to `<EC2-PUBLIC-IP>`, redeploy with `HOST_PORT=8080`, and run `./deploy/ssl-setup.sh <your-domain> <your-email>`.

---

## CI/CD Pipeline Explanation

Configure these **GitHub Repository Secrets** (**Settings -> Secrets and variables -> Actions**) to enable automated Docker Hub publishing and EC2 deployment:

| Secret | Description |
| :--- | :--- |
| `DOCKERHUB_USERNAME` | Docker Hub username |
| `DOCKERHUB_TOKEN` | Docker Hub Personal Access Token |
| `EC2_HOST` | EC2 Public IPv4 address |
| `EC2_USER` | SSH username (`ubuntu`) |
| `EC2_SSH_KEY` | Private `.pem` key content |

*(If secrets are not set, `build-and-validate` still validates the frontend, Dockerfile, `nginx.conf`, and container smoke test while `publish-and-deploy` skips safely with a warning.)*

---

## Monitoring & Logging

- **Container Health & Resource Script**: Run `./deploy/ec2-monitor.sh` on EC2 to inspect CPU, RAM (`free -h`), disk (`df -h /`), `docker stats --no-stream`, container uptime, `/healthz`, and recent logs.
- **Log Rotation**:
  - Docker container logs use `json-file` capped at `10m` × `5` files (`50 MB` max).
  - Host Nginx logs (when SSL is enabled) use `deploy/logrotate-clouddeploy` (`daily`, `rotate 14`, `compress`).
- **Rollback**: Run `./deploy/ec2-rollback.sh` to restore `~/.clouddeploy/previous_image`.

---

## Testing Results

See the full matrix in [docs/VALIDATION_CHECKLIST.md](docs/VALIDATION_CHECKLIST.md).

- **Verified & Passed**:
  - `npm run build` (`tsc -b && vite build`) and `npm run lint` (`oxlint`) pass locally with `0` errors.
  - GitHub Actions Run [`48276528893`](https://github.com/Mohan5047/DeployX/actions/runs/48276528893) passed `Build Frontend & Validate Docker/Nginx`: built the multi-stage Docker image, validated `nginx -t`, and smoke-tested `/healthz`, `/`, and `/dashboard/projects` with HTTP `200`.
- **Pending Manual Execution**:
  - Local Docker Desktop execution (`docker` / WSL 2 not installed on local Windows workstation).
  - Docker Hub push & live AWS EC2 deployment (`publish-and-deploy` awaits Repository Secrets + live EC2 launch).
  - HTTPS via Certbot (requires a registered domain pointing to EC2).

---

## Screenshots

Capture real screenshots into `screenshots/` once your local Docker / AWS EC2 deployment is live (see [screenshots/README.md](screenshots/README.md)):

| Screenshot | Path |
| :--- | :--- |
| Landing Page | `screenshots/landing-page.png` |
| Dashboard Overview | `screenshots/dashboard.png` |
| Running Docker Container | `screenshots/docker-container.png` |
| Docker Images | `screenshots/docker-images.png` |
| AWS EC2 Instance | `screenshots/aws-ec2.png` |
| Nginx Status & Health | `screenshots/nginx-status.png` |
| GitHub Actions Pipeline | `screenshots/github-actions.png` |
| Deployed Live Application | `screenshots/deployed-application.png` |

---

## Future Enhancements

- Backend REST/WebSocket control-plane API (Node.js / Express or FastAPI) with real Docker Engine socket & AWS SDK integration
- PostgreSQL persistence for projects, deployments, users, and audit logs
- Blue/green Nginx upstream switching and Prometheus + Grafana metrics dashboards
- Infrastructure-as-Code provisioning using Terraform for EC2, VPC, and Security Groups

---

## Portfolio Documentation

- [Validation Checklist](docs/VALIDATION_CHECKLIST.md)
- [Resume & Portfolio Summary](docs/RESUME_AND_PORTFOLIO.md)
- [30 Technical Interview Questions & Answers](docs/INTERVIEW_PREP.md)
