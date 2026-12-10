# CloudDeploy — Resume & GitHub Portfolio Assets

## Project Title
**CloudDeploy — Containerized Web Application & Automated AWS EC2 Delivery Pipeline**

---

## Professional Two-Line Description
Designed and built **CloudDeploy**, a React and TypeScript cloud deployment dashboard packaged into a multi-stage Docker + Nginx image with automated GitHub Actions CI/CD delivery to AWS EC2 Ubuntu servers. Implemented production operational tooling including semantic/SHA image versioning, container health checks, log rotation, Certbot HTTPS templates, and automated rollback recovery.

---

## Technology Stack
- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4, React Router, Lucide React
- **Containerization & Web Server**: Docker (Multi-stage build), Docker Compose, Nginx (`nginx:1.27-alpine`)
- **Cloud & OS**: AWS EC2, Ubuntu Server 24.04 LTS, OpenSSH, Let's Encrypt Certbot
- **CI/CD & Operations**: GitHub Actions, Docker Hub, Bash Automation, `logrotate`

---

## Four Resume Bullet Points

- **Built** a responsive SaaS cloud deployment control plane (`CloudDeploy`) using **React, TypeScript, Vite, and Tailwind CSS**, featuring interactive project creation, deployment history, simulated container lifecycle controls, EC2 host telemetry views, activity logs, and light/dark theming.
- **Engineered** a multi-stage **Docker** (`node:22-alpine` -> `nginx:1.27-alpine`) container image and hardened **Nginx** configuration with React Router SPA fallback (`try_files`), gzip compression, static asset caching, security response headers, and `/healthz` liveness probes.
- **Automated** CI/CD delivery using **GitHub Actions** to lint, build, validate `nginx -t` and container routes on every `main` push, publish versioned images (`:latest`, `:v1.0.<run>`, `:sha-<commit>`) to Docker Hub, and deploy over SSH to **AWS EC2 Ubuntu** with pre-pull validation and automatic rollback on health-check failure.
- **Implemented** production DevOps operational scripts for **Ubuntu Docker** provisioning, **Security Group** & SSH key hardening, `json-file` and `logrotate` log management, CPU/RAM/disk health diagnostics, **Certbot** HTTPS reverse-proxy setup, and single-command rollback recovery.

---

## GitHub Repository Description (for the "About" Panel)
> Dockerized React + TypeScript cloud deployment dashboard with multi-stage Nginx containerization, GitHub Actions CI/CD, AWS EC2 Ubuntu automation, monitoring, log rotation, and rollback recovery.

### Recommended GitHub Topics
`react` `typescript` `vite` `tailwindcss` `docker` `nginx` `aws-ec2` `ubuntu` `github-actions` `cicd` `devops`
