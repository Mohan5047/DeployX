# CloudDeploy (DeployX) — Containerized Cloud Deployment Platform

CloudDeploy is a modern SaaS deployment console designed to manage Dockerized web applications across AWS EC2, Nginx, and Ubuntu Linux.

**Current Progress: 50% (Milestone 1 + Milestone 2)**
- **Milestone 1 (25%)**: React + TypeScript + Vite + Tailwind CSS SaaS Frontend Control Plane
- **Milestone 2 (50%)**: Multi-stage Dockerization & Production Nginx Configuration

---

## Technologies Used

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4, React Router, Lucide React
- **Containerization**: Docker Desktop, Docker Engine, Multi-stage `Dockerfile`, Docker Compose
- **Web Server**: Nginx (`nginx:1.27-alpine`) with SPA routing, gzip compression, caching, and security headers
- **Build Runtime**: Node.js 22 (`node:22-alpine`)

---

## Docker Architecture

CloudDeploy uses a **2-stage Docker build** to keep the runtime image minimal, secure, and free of Node.js build tooling:

1. **Stage 1 (`builder` — `node:22-alpine`)**:
   - Copies `package.json` and `package-lock.json` and installs exact dependencies via `npm ci`.
   - Copies TypeScript/Vite config and `src/`, then runs `npm run build` (`tsc -b && vite build`) to produce static assets in `/app/dist`.
2. **Stage 2 (`production` — `nginx:1.27-alpine`)**:
   - Replaces the default Nginx server block with `nginx.conf` at `/etc/nginx/conf.d/default.conf`.
   - Copies only the compiled `/app/dist` bundle into `/usr/share/nginx/html`.
   - Exposes port `80`, configures a `/healthz` health check, and runs `nginx -g "daemon off;"` in the foreground.

### Nginx Configuration Highlights (`nginx.conf`)
- **SPA Routing Fallback**: `try_files $uri $uri/ /index.html;` ensures direct visits and browser refreshes on `/dashboard/projects`, `/dashboard/deployments`, etc. resolve properly.
- **Asset Caching**: Fingerprinted Vite bundles under `/assets/` are cached for 1 year (`public, immutable`), while `index.html` uses `no-cache, no-store, must-revalidate`.
- **Gzip Compression**: Compresses HTML, CSS, JS, JSON, and SVG responses.
- **Security Headers**: Adds `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, and `Permissions-Policy`.

---

## Folder Structure

```text
DeployX/
├── public/
│   ├── favicon.svg
│   └── icons.svg
├── src/
│   ├── components/
│   │   ├── Navbar.tsx
│   │   ├── ProjectCard.tsx
│   │   ├── Sidebar.tsx
│   │   ├── StatCard.tsx
│   │   └── StatusBadge.tsx
│   ├── context/
│   │   └── AppContext.tsx
│   ├── data/
│   │   └── mockData.ts
│   ├── layouts/
│   │   └── DashboardLayout.tsx
│   ├── pages/
│   │   ├── ActivityLogs.tsx
│   │   ├── Containers.tsx
│   │   ├── Dashboard.tsx
│   │   ├── Deployments.tsx
│   │   ├── Infrastructure.tsx
│   │   ├── Landing.tsx
│   │   ├── Projects.tsx
│   │   └── Settings.tsx
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── .dockerignore
├── docker-compose.yml
├── Dockerfile
├── index.html
├── nginx.conf
├── package.json
├── package-lock.json
├── README.md
├── tsconfig.app.json
├── tsconfig.json
├── tsconfig.node.json
└── vite.config.ts
```

---

## Installation Requirements

- **For Local Development**: Node.js 20+ and npm 10+
- **For Docker Containerization (Windows)**:
  - Windows 10/11 with **WSL 2** enabled
  - **Docker Desktop for Windows** installed and running

---

## Docker Build Commands

Build the production Docker image tagged `clouddeploy-frontend:1.0`:

```bash
docker build -t clouddeploy-frontend:1.0 .
```

Verify the built image and inspect the compiled files inside it:

```bash
docker images clouddeploy-frontend
docker run --rm --entrypoint sh clouddeploy-frontend:1.0 -c "ls -la /usr/share/nginx/html"
```

---

## Docker Run Commands

Run the container in detached mode mapping host port `8080` to container port `80`:

```bash
docker run -d --name clouddeploy-app -p 8080:80 clouddeploy-frontend:1.0
```

Or using Docker Compose:

```bash
docker compose up -d --build
```

### Local Application URL

Open in your browser:

- **Application**: http://localhost:8080
- **Health Check**: http://localhost:8080/healthz

---

## Container Management Commands

| Command | Purpose |
| :--- | :--- |
| `docker images` | List locally built and pulled Docker images and sizes |
| `docker ps` | List currently running containers |
| `docker ps -a` | List all containers including stopped/exited ones |
| `docker run -d --name clouddeploy-app -p 8080:80 clouddeploy-frontend:1.0` | Create and start a new detached container |
| `docker exec -it clouddeploy-app sh` | Open a shell inside the running container to inspect Nginx or `/usr/share/nginx/html` |
| `docker logs -f clouddeploy-app` | Stream Nginx access and error logs from the container |
| `docker stop clouddeploy-app` | Gracefully stop the running container |
| `docker start clouddeploy-app` | Start a previously stopped container |
| `docker restart clouddeploy-app` | Restart the container |
| `docker rm <container>` | Remove a stopped container |
| `docker rmi <image>` | Remove an unused local Docker image |

---

## Docker Hub Publishing (Optional Manual Workflow)

1. Sign in to [Docker Hub](https://hub.docker.com) and ensure your Docker Hub username is ready.
2. Authenticate from your terminal (never store credentials in files):
   ```bash
   docker login
   ```
3. Tag your local image with your Docker Hub namespace:
   ```bash
   docker tag clouddeploy-frontend:1.0 <your-dockerhub-username>/clouddeploy-frontend:1.0
   ```
4. Push the image to Docker Hub:
   ```bash
   docker push <your-dockerhub-username>/clouddeploy-frontend:1.0
   ```
5. Pull the image on another host (e.g., AWS EC2 in Milestone 3):
   ```bash
   docker pull <your-dockerhub-username>/clouddeploy-frontend:1.0
   ```

---

## Testing Procedure

1. Build the image: `docker build -t clouddeploy-frontend:1.0 .`
2. Start the container: `docker run -d --name clouddeploy-app -p 8080:80 clouddeploy-frontend:1.0`
3. Verify status: `docker ps` shows `clouddeploy-app` as `Up` and `(healthy)`.
4. Open `http://localhost:8080` and verify the Landing page loads.
5. Navigate to `/dashboard`, `/dashboard/projects`, `/dashboard/deployments`, `/dashboard/containers`, `/dashboard/infrastructure`, `/dashboard/activity`, and `/dashboard/settings`.
6. Refresh the browser directly on `/dashboard/projects` (confirm Nginx `try_files` returns `index.html` without 404).
7. Check logs: `docker logs clouddeploy-app` (no Nginx critical errors).
8. Restart test: `docker stop clouddeploy-app && docker start clouddeploy-app`, then reload `http://localhost:8080`.

---

## Troubleshooting Guide

- **`docker` command not found / daemon not running**: Install Docker Desktop for Windows, enable WSL 2, and start Docker Desktop before running `docker` commands.
- **Port `8080` already in use**: Map a different host port such as `-p 8081:80` and access `http://localhost:8081`.
- **404 on page refresh**: Verify `nginx.conf` is copied to `/etc/nginx/conf.d/default.conf` and includes `try_files $uri $uri/ /index.html;`.
- **Changes not reflected in container**: Rebuild with `docker build --no-cache -t clouddeploy-frontend:1.0 .` and recreate the container.
