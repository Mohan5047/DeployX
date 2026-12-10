# CloudDeploy — 30 Technical Interview Questions & Practical Answers

These 30 questions cover every technology used in **CloudDeploy (DeployX)** with beginner-friendly explanations and concrete examples from this repository.

---

## Docker (Q1–Q3)

### 1. What problem does Docker solve in CloudDeploy?
**Answer:** Docker packages the compiled CloudDeploy React app, Nginx web server, and Nginx configuration into one portable image (`clouddeploy-frontend`). This guarantees the app runs identically on a developer laptop, a GitHub Actions runner, and an AWS EC2 Ubuntu server without "works on my machine" issues.  
**Practical Example:** Instead of manually installing Node.js or configuring Nginx files on every server, EC2 simply runs:
```bash
docker run -d --name clouddeploy-app -p 80:80 clouddeploy-frontend:1.0
```

### 2. What is the difference between a Docker image and a Docker container?
**Answer:** A **Docker image** is a read-only blueprint (layers of files and configuration), whereas a **Docker container** is a live running instance created from that image with its own writable layer and network port mapping.  
**Practical Example:** `clouddeploy-frontend:1.0` is the image listed in `docker images`, while `clouddeploy-app` is the running container listed in `docker ps`.

### 3. Why do we pass `--restart unless-stopped` when running `clouddeploy-app`?
**Answer:** It tells the Docker daemon to automatically restart the container if it crashes or if the EC2 host reboots, unless an administrator explicitly ran `docker stop clouddeploy-app`.  
**Practical Example:** Used in `deploy/ec2-deploy.sh` and `.github/workflows/deploy.yml` so CloudDeploy recovers automatically after server maintenance.

---

## Dockerfile (Q4–Q6)

### 4. Why does CloudDeploy use a multi-stage `Dockerfile`?
**Answer:** Building a React/TypeScript app requires Node.js, npm, TypeScript, and Vite (`node_modules`), which are large and unnecessary in production. A multi-stage `Dockerfile` uses `node:22-alpine` in Stage 1 (`builder`) to compile `dist/`, then copies only `dist/` into a tiny `nginx:1.27-alpine` runtime image in Stage 2 (`production`).  
**Practical Example:** See `Dockerfile` (`FROM node:22-alpine AS builder` followed by `FROM nginx:1.27-alpine AS production`).

### 5. Why do we copy `package.json` and `package-lock.json` before copying `src/`?
**Answer:** Docker caches each layer. Copying `package*.json` and running `npm ci` before copying `src/` means Docker reuses the cached `node_modules` layer whenever only React code changes, speeding up builds significantly.  
**Practical Example:**
```dockerfile
COPY package.json package-lock.json ./
RUN npm ci
COPY src ./src
```

### 6. Why does the `Dockerfile` end with `CMD ["nginx", "-g", "daemon off;"]`?
**Answer:** Docker tracks PID 1 in the container; if Nginx forks into the background (its default daemon mode), PID 1 exits and Docker immediately stops the container. `daemon off;` keeps Nginx in the foreground so the container stays alive.  
**Practical Example:** Paired with `.dockerignore` (which excludes local `node_modules` and `.git`) for clean, fast container builds.

---

## Docker Compose (Q7–Q8)

### 7. What role does `docker-compose.yml` play in CloudDeploy?
**Answer:** `docker-compose.yml` lets developers define the build context, container name, port mapping (`8080:80`), restart policy, log rotation, and health check in one declarative YAML file so local startup takes a single command (`docker compose up -d --build`).

### 8. How does `docker-compose.yml` protect disk space and verify app readiness?
**Answer:** It configures the `json-file` logging driver with `max-size: "10m"` and `max-file: "5"` (capping logs at 50 MB) and defines a `healthcheck` running `wget -qO- http://127.0.0.1:80/healthz` every 30 seconds.

---

## Nginx (Q9–Q11)

### 9. Why do React Single-Page Applications (SPAs) get 404 errors on refresh without special Nginx config?
**Answer:** React Router handles routes like `/dashboard/projects` in the browser, not as real folders on disk. When a user refreshes `/dashboard/projects`, Nginx looks for `/usr/share/nginx/html/dashboard/projects` and fails with 404 unless configured to fall back to `index.html`.  
**Practical Example:** In `nginx.conf`:
```nginx
location / {
    try_files $uri $uri/ /index.html;
}
```

### 10. Why does `nginx.conf` cache `/assets/` for 1 year while marking `index.html` as `no-cache`?
**Answer:** Vite gives JS/CSS bundles content-hashed filenames (e.g. `index-zVMcXQoe.js`), so caching them for 1 year (`Cache-Control "public, immutable"`) is safe and fast. `index.html` keeps the same filename across deploys, so `no-cache, no-store, must-revalidate` forces browsers to fetch the latest bundle references immediately.

### 11. What security and performance settings are configured in CloudDeploy's `nginx.conf`?
**Answer:** `server_tokens off` hides the Nginx version; `gzip on` shrinks text/JS/CSS payloads; and security headers (`X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`) mitigate clickjacking and MIME-sniffing.

---

## AWS EC2 (Q12–Q14)

### 12. Why did we choose Ubuntu Server LTS on AWS EC2 for CloudDeploy?
**Answer:** Ubuntu 24.04 LTS offers long-term security patches, native `apt` packages for Docker Engine and Certbot, wide community support, and low memory overhead—ideal for running containerized web workloads on a `t3.micro`/`t2.micro` instance.

### 13. What AWS cost-safety precautions should be taken before launching an EC2 instance?
**Answer:** Check your account's current Free Tier / Free Plan eligibility in AWS Billing (never assume an instance is free), set an AWS Budget alert (e.g., \$1–\$5/month), choose minimal `gp3` EBS storage (12 GB), avoid unnecessary load balancers/NAT Gateways, and stop or terminate the instance after testing.

### 14. What is the difference between stopping and terminating an EC2 instance?
**Answer:** **Stopping** shuts down the virtual machine (halting hourly compute charges while preserving the EBS root disk and its cost), whereas **Terminating** permanently deletes the instance and (by default) its root EBS volume.

---

## Ubuntu (Q15–Q16)

### 15. Why does `deploy/ec2-setup.sh` install Docker from Docker's official `apt` repository instead of default Ubuntu `docker.io`?
**Answer:** Docker's official repository (`download.docker.com`) provides up-to-date `docker-ce`, `docker-ce-cli`, and `docker-compose-plugin` versions with consistent support for modern `docker compose` and BuildKit features.

### 16. Why do we run `sudo usermod -aG docker "$USER"` on Ubuntu?
**Answer:** By default, `/var/run/docker.sock` is owned by `root:docker`. Adding the `ubuntu` user to the `docker` group allows running `docker ps` and `docker deploy` scripts without prefixing every command with `sudo`.

---

## SSH (Q17–Q18)

### 17. Why does Windows PowerShell / OpenSSH reject a `.pem` key with `UNPROTECTED PRIVATE KEY FILE`?
**Answer:** OpenSSH refuses to use a private key if other OS users or inherited Windows permissions can read it.  
**Practical Example:** We lock down permissions with:
```powershell
icacls "$env:USERPROFILE\.ssh\clouddeploy-key.pem" /inheritance:r
icacls "$env:USERPROFILE\.ssh\clouddeploy-key.pem" /grant:r "$($env:USERNAME):R"
```

### 18. How does GitHub Actions securely use the SSH key without saving it in the repository?
**Answer:** The private key is stored encrypted in GitHub Repository Secrets (`EC2_SSH_KEY`). During the workflow run, it is written to a temporary file (`mktemp`), locked to `chmod 600`, and guaranteed to be deleted on exit via `trap 'rm -f "$KEY_FILE"' EXIT`.

---

## Security Groups (Q19–Q20)

### 19. What is an AWS Security Group, and which ports does CloudDeploy open?
**Answer:** A Security Group is a stateful virtual firewall controlling inbound and outbound traffic at the EC2 network interface level. CloudDeploy opens only **TCP 22 (SSH)** restricted to **My IP**, **TCP 80 (HTTP)** (`0.0.0.0/0`), and **TCP 443 (HTTPS)** when SSL is configured.

### 20. Why must Docker daemon ports (`2375` / `2376`) and `0.0.0.0/0` SSH never be exposed?
**Answer:** Opening port `2375` gives anyone on the internet unauthenticated root-equivalent control over the host via Docker. Opening SSH (`22`) to `0.0.0.0/0` exposes the server to automated brute-force scanners.

---

## GitHub Actions (Q21–Q22)

### 21. How is `.github/workflows/deploy.yml` structured to fail safely?
**Answer:** It splits execution into `build-and-validate` and `publish-and-deploy`. Only if linting, TypeScript/Vite build, `docker build`, `nginx -t`, and container `/healthz` smoke tests pass does `publish-and-deploy` run—and it skips safely with a warning if deployment secrets are not yet configured.

### 22. What is the difference between GitHub Actions Secrets and Variables in `deploy.yml`?
**Answer:** **Secrets** (like `DOCKERHUB_TOKEN` and `EC2_SSH_KEY`) are encrypted and masked in logs, whereas **Variables** (like `vars.EC2_HOST_PORT`) hold non-sensitive configuration values such as `80` or `8080`.

---

## CI/CD (Q23–Q24)

### 23. Why do we validate `nginx -t` and smoke-test the container inside CI before pushing to Docker Hub?
**Answer:** Catching syntax errors in `nginx.conf` or broken asset paths inside CI prevents bad images from ever reaching Docker Hub or breaking the live EC2 container.

### 24. Why does `deploy/ec2-deploy.sh` pull the new Docker image before stopping the running container?
**Answer:** If `docker pull` fails (due to network error or typo in tag), the existing `clouddeploy-app` container remains untouched and serving traffic with zero downtime.

---

## Docker Hub (Q25–Q26)

### 25. Why should we tag CloudDeploy images with `:latest`, `:v1.0.<run>`, and `:sha-<commit>`?
**Answer:** Using `:latest` alone makes it impossible to know which commit is running or revert cleanly. Tagging with `sha-<short_sha>` ties every running container directly to an exact Git commit for traceability and deterministic rollbacks.

### 26. Why should you use a Docker Hub Access Token (`DOCKERHUB_TOKEN`) instead of your account password in CI?
**Answer:** Access tokens follow least-privilege principles—you can scope permissions (e.g., Read & Write only) and revoke/rotate a token without changing your primary Docker Hub password.

---

## Monitoring (Q27)

### 27. How can you monitor a Dockerized EC2 deployment without paying for external APM services?
**Answer:** Combine Docker's native `HEALTHCHECK` (`wget -qO- http://127.0.0.1:80/healthz`), `docker stats --no-stream`, and Linux tools (`uptime`, `free -h`, `df -h /`) via a lightweight script like `deploy/ec2-monitor.sh`.

---

## Logging (Q28)

### 28. How does CloudDeploy prevent Nginx/Docker logs from filling up the EC2 root disk?
**Answer:** Container runs specify `--log-driver json-file --log-opt max-size=10m --log-opt max-file=5` (limiting container logs to 50 MB max), and `deploy/logrotate-clouddeploy` rotates host Nginx logs daily with 14-day compressed retention.

---

## Deployment Troubleshooting (Q29–Q30)

### 29. Users report "Connection timed out" on `http://<EC2-PUBLIC-IP>` even though `docker ps` shows `clouddeploy-app` is Up. What do you check?
**Answer:**
1. Check AWS Security Group inbound rules for TCP port `80` (`0.0.0.0/0`).
2. Verify port mapping in `docker ps` shows `0.0.0.0:80->80/tcp` (not `127.0.0.1:8080->80` without host Nginx running).
3. Test locally on EC2 via `curl -I http://127.0.0.1/healthz` to isolate host vs AWS network firewall.

### 30. A newly deployed image fails `/healthz` on EC2. How do you inspect the issue and roll back?
**Answer:** Inspect logs with `docker logs --tail 50 clouddeploy-app` and container state with `docker inspect clouddeploy-app`. In CloudDeploy, `deploy/ec2-deploy.sh` automatically restores `~/.clouddeploy/previous_image`, or you can manually trigger `./deploy/ec2-rollback.sh` to verify the previous cached image and swap back cleanly.
