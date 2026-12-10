# Screenshots Directory

Place real screenshots captured from your running environment here using the exact filenames below so `README.md` renders them automatically:

| Filename | What to Capture |
| :--- | :--- |
| `landing-page.png` | CloudDeploy homepage (`/`) showing hero, tech stack cards, and features |
| `dashboard.png` | Dashboard overview (`/dashboard`) showing KPI cards, chart, and recent activity |
| `docker-container.png` | Terminal output of `docker ps` showing `clouddeploy-app` running and healthy |
| `docker-images.png` | Terminal output of `docker images` showing `clouddeploy-frontend` tags and sizes |
| `aws-ec2.png` | AWS EC2 Console showing `CloudDeploy-Server` (`running`), instance type, and Public IPv4 |
| `nginx-status.png` | Output of `curl -I http://<EC2-IP>/healthz` and `docker logs clouddeploy-app` |
| `github-actions.png` | GitHub Actions workflow summary showing `CloudDeploy CI/CD Pipeline` green |
| `deployed-application.png` | Browser accessing the live application via `http://<EC2-PUBLIC-IP>` (or HTTPS domain) |

> Only real captures from your local/EC2 runs should be committed here. Placeholder or fabricated images are intentionally excluded.
