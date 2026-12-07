# CloudDeploy (DeployX) — Frontend Control Plane (Milestone 1)

CloudDeploy is a modern SaaS deployment console designed to manage Dockerized web applications across AWS EC2, Nginx, and Ubuntu Linux.

This repository currently implements **Milestone 1 (25% — Frontend Only)** built with React, TypeScript, Vite, Tailwind CSS, React Router, and Lucide React.

## Tech Stack

- **React 19** + **TypeScript**
- **Vite**
- **Tailwind CSS v4**
- **React Router**
- **Lucide React**

## Getting Started

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```

## Implemented Pages

- `/` — Landing Page (Hero, Tech Stack, Features, Documentation Modal, Footer)
- `/dashboard` — Overview Dashboard (KPI Cards, Deployment Throughput Chart, Recent Activity)
- `/dashboard/projects` — Projects Management (Filterable Cards, Create Project Modal, Project Detail Modal)
- `/dashboard/deployments` — Deployment History (Logs Modal, Rollback, Trigger Deployment Modal)
- `/dashboard/containers` — Container Fleet (Start, Stop, Restart, Remove, Console Modal)
- `/dashboard/infrastructure` — AWS EC2 & Nginx Host Telemetry
- `/dashboard/activity` — Filterable Activity Logs & JSON Export
- `/dashboard/settings` — Theme Toggle & Workspace Defaults
