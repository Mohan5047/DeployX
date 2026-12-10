# CloudDeploy — Testing & Validation Checklist

This checklist documents the verification status of every layer in **CloudDeploy (DeployX)** based strictly on observed command and CI outputs.

---

## Summary Status

| Component | Status | Evidence / Notes |
| :--- | :--- | :--- |
| React + TypeScript Frontend | **Completed & Verified** | `npm run build` (`tsc -b && vite build`) and `npm run lint` (`oxlint`) pass with 0 errors |
| Docker Multi-stage Image (`Dockerfile`) | **Completed & Verified (CI)** | Built cleanly in GitHub Actions Run `48276528893` (`build-and-validate`) |
| Docker Container & SPA Routing | **Completed & Verified (CI)** | Smoke-tested in CI on port `8080:80`; `/healthz`, `/`, and `/dashboard/projects` returned HTTP `200` |
| Nginx Configuration (`nginx.conf`) | **Completed & Verified (CI)** | `nginx -t` passed inside built container in CI Run `48276528893` |
| GitHub Actions CI (`build-and-validate`) | **Completed & Verified** | Run `48276528893` passed (`https://github.com/Mohan5047/DeployX/actions/runs/48276528893`) |
| Local Docker Desktop Run (`localhost:8080`) | **Pending Manual Action** | Docker Desktop / WSL 2 is not installed on the local Windows workstation |
| Docker Hub Image Push | **Pending Manual Action** | `publish-and-deploy` skipped cleanly in CI until `DOCKERHUB_USERNAME` & `DOCKERHUB_TOKEN` secrets are added |
| AWS EC2 Provisioning & Deployment | **Pending Manual Action** | No AWS CLI/account credentials configured; EC2 instance launch requires user confirmation & Console setup |
| Public Application Availability (`http://<EC2-IP>`) | **Pending Manual Action** | Awaits live `CloudDeploy-Server` launch and `EC2_HOST` / `EC2_SSH_KEY` secrets |
| HTTPS / SSL (`Certbot + Nginx`) | **Pending Manual Action** | Requires a real registered domain + DNS `A` record pointing to EC2 IP before running `deploy/ssl-setup.sh` |
| Rollback Procedure (`deploy/ec2-rollback.sh`) | **Scripted / Pending Live Drill** | Script and CI auto-rollback logic implemented; live EC2 rollback drill pending active server |

---

## Detailed Verification Checklist

### 1. React Frontend
- [x] `npm install` completes cleanly (`package-lock.json` committed)
- [x] TypeScript compilation (`tsc -b`) passes with 0 errors
- [x] Vite production bundle (`vite build`) emits `dist/` assets
- [x] `oxlint` passes with 0 errors
- [x] Local Vite dev server serves on `http://localhost:5173/`
- [ ] Manual browser walkthrough across all 8 routes (`/` and `/dashboard/*`) captured in `screenshots/`

### 2. Docker Image & Container
- [x] Multi-stage `Dockerfile` (`node:22-alpine` -> `nginx:1.27-alpine`) builds without errors in GitHub Actions
- [x] `.dockerignore` excludes `node_modules`, `dist`, `.git`, `.env`, and logs
- [x] Container exposes port `80` and passes `HEALTHCHECK` via `/healthz`
- [ ] Local Windows verification via `docker build -t clouddeploy-frontend:1.0 .` and `docker run -d --name clouddeploy-app -p 8080:80 clouddeploy-frontend:1.0`

### 3. Nginx
- [x] `nginx -t` syntax validation passes inside container (`deploy.yml` step 8)
- [x] Direct route refresh (`/dashboard/projects`) returns HTTP `200` via `try_files $uri $uri/ /index.html;` (`deploy.yml` step 9)
- [x] Gzip compression, asset caching (`/assets/`), `no-cache` on `index.html`, and security headers configured

### 4. GitHub Actions & Docker Hub
- [x] `.github/workflows/deploy.yml` triggers on push to `main`
- [x] `build-and-validate` job succeeds end-to-end on `ubuntu-latest`
- [ ] Configure Repository Secrets (`DOCKERHUB_USERNAME`, `DOCKERHUB_TOKEN`, `EC2_HOST`, `EC2_USER`, `EC2_SSH_KEY`)
- [ ] Verify `publish-and-deploy` pushes `:latest`, `:v1.0.<run>`, `:sha-<commit>` to Docker Hub

### 5. AWS EC2, HTTPS & Rollback
- [ ] Confirm Free Tier / Free Plan eligibility and set AWS Budget Alert
- [ ] Launch `CloudDeploy-Server` (Ubuntu 24.04 LTS) with Security Group (`22` My IP, `80` `0.0.0.0/0`)
- [ ] Run `./deploy/ec2-setup.sh` on EC2
- [ ] Run `./deploy/ec2-verify.sh http://<EC2-PUBLIC-IP>` and `./deploy/ec2-monitor.sh`
- [ ] Run `./deploy/ec2-rollback.sh` to validate rollback recovery
- [ ] Optional: Point a custom domain `A` record to EC2 and run `./deploy/ssl-setup.sh <domain> <email>`
