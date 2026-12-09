# CloudDeploy (DeployX) — Dockerized Web Application Deployment on AWS

CloudDeploy is a modern SaaS deployment console designed to manage Dockerized web applications across AWS EC2, Nginx, and Ubuntu Linux.

**Current Progress: Milestone 1–3 Prepared (75% Target)**
- **Milestone 1 (25%)**: React + TypeScript + Vite + Tailwind CSS SaaS Frontend Control Plane
- **Milestone 2 (50%)**: Multi-stage Dockerization & Production Nginx Configuration
- **Milestone 3 (75%)**: AWS EC2 Ubuntu Deployment Automation, Security & Operations Guide

---

## Project Architecture

```text
User Browser ──HTTP (Port 80)──▶ AWS EC2 (Ubuntu Server LTS)
                                   └── Security Group (22: My IP, 80: 0.0.0.0/0)
                                   └── Docker Engine (restart: unless-stopped)
                                         └── Container: clouddeploy-app (80:80)
                                               └── Nginx 1.27 Alpine
                                                     └── /usr/share/nginx/html (React + Vite SPA)
```

---

## Folder Structure

```text
DeployX/
├── deploy/
│   ├── ec2-deploy.sh         # Pull/load Docker image and run clouddeploy-app on port 80
│   ├── ec2-setup.sh          # Install Docker Engine, CLI, and Compose plugin on Ubuntu
│   └── ec2-verify.sh         # Verify SPA routes, /healthz, logs, and container restart
├── public/
├── src/                      # React + TypeScript SaaS frontend (Milestone 1)
├── .dockerignore
├── .gitattributes            # Enforces LF line endings for deploy/*.sh
├── .gitignore                # Blocks *.pem, *.ppk, *.key, .aws/, .env, and *.tar.gz
├── docker-compose.yml
├── Dockerfile                # Multi-stage Node 22 build -> Nginx 1.27 runtime
├── nginx.conf                # SPA fallback, gzip, asset caching, security headers
├── package.json
└── README.md
```

---

## Milestone 2: Local Docker Build & Run

Build the production image locally:

```powershell
docker build -t clouddeploy-frontend:1.0 .
```

Run locally on port `8080`:

```powershell
docker run -d --name clouddeploy-app -p 8080:80 clouddeploy-frontend:1.0
```

---

## Milestone 3: AWS EC2 Deployment Guide

### 1. AWS Account & Cost Safety (Before Provisioning)
1. Open **AWS Billing and Cost Management -> Free Tier / Credits** to confirm your account's current Free Tier or Free Plan eligibility (do not assume an instance type is free without checking your account).
2. Create a **Zero-Spend or Low-Spend Budget Alert** (e.g., USD \$1.00–\$5.00 monthly threshold) under **Budgets -> Create budget**.
3. Avoid unnecessary paid add-ons: do **not** attach extra Elastic Load Balancers, NAT Gateways, or unattached Elastic IPs.
4. Use minimal storage (**10–15 GB gp3 EBS** instead of oversized volumes) and stop/terminate the EC2 instance when testing finishes.

### 2. Create AWS EC2 Instance (AWS Console)
1. Go to **EC2 -> Instances -> Launch instances**.
2. **Name**: `CloudDeploy-Server`
3. **AMI (OS)**: **Ubuntu Server 24.04 LTS (HVM), SSD Volume Type** (64-bit x86).
4. **Instance type**: Choose an eligible low-cost x86 instance compatible with Docker (for example `t2.micro` or `t3.micro` / `t3.small` depending on your account's Free Tier eligibility; `t3.micro` / `t2.micro` has 1 GB RAM which runs the pre-built Nginx `clouddeploy-frontend:1.0` image comfortably).
5. **Key pair**: Create a new RSA `.pem` key pair (e.g., `clouddeploy-key.pem`) and store it safely outside the Git repository (e.g., `C:\Users\<YourUser>\.ssh\clouddeploy-key.pem`).
6. **Storage**: `12 GB` `gp3` root volume.

### 3. Security Group Configuration
Create a dedicated security group (e.g., `clouddeploy-sg`) with **only** these inbound rules:

| Type | Protocol | Port | Source | Purpose |
| :--- | :--- | :--- | :--- | :--- |
| **SSH** | TCP | `22` | **My IP** (`<your-ip>/32`) | Restricts administrative shell access solely to your current IP |
| **HTTP** | TCP | `80` | `0.0.0.0/0` (and `::/0` if IPv6 enabled) | Serves the public CloudDeploy web interface via Nginx |

> **Security Note**: Never expose port `22` to `0.0.0.0/0`, never expose Docker daemon ports (`2375`/`2376`), and never open unused database/management ports.

### 4. Connect to EC2 from Windows PowerShell
Protect your private key permissions and connect via OpenSSH (`ssh.exe`):

```powershell
# Restrict key permissions to your Windows user only
icacls "$env:USERPROFILE\.ssh\clouddeploy-key.pem" /inheritance:r
icacls "$env:USERPROFILE\.ssh\clouddeploy-key.pem" /grant:r "$($env:USERNAME):R"

# Connect to the Ubuntu server
ssh -i "$env:USERPROFILE\.ssh\clouddeploy-key.pem" ubuntu@<EC2-PUBLIC-IP>
```

Once connected, verify system resources on Ubuntu:

```bash
lsb_release -a
uname -m
free -h
df -h /
```

### 5. Prepare Ubuntu Server & Install Docker
Clone the repository (or copy `deploy/`) onto EC2 and run the setup script:

```bash
git clone https://github.com/Mohan5047/DeployX.git
cd DeployX
chmod +x deploy/*.sh
./deploy/ec2-setup.sh
```

Reconnect SSH (or run `newgrp docker`) and confirm:

```bash
docker --version
docker compose version
sudo systemctl status docker
```

### 6. Deploy CloudDeploy Application

#### Option A — Using Docker Hub (Recommended)
1. On your local machine (with Docker Desktop running):
   ```powershell
   docker login
   docker tag clouddeploy-frontend:1.0 <dockerhub-username>/clouddeploy-frontend:1.0
   docker push <dockerhub-username>/clouddeploy-frontend:1.0
   ```
2. On the EC2 Ubuntu instance:
   ```bash
   ./deploy/ec2-deploy.sh --image <dockerhub-username>/clouddeploy-frontend:1.0
   ```

#### Option B — Without Docker Hub (Secure `scp` Transfer)
1. On your local machine:
   ```powershell
   docker save clouddeploy-frontend:1.0 | gzip > clouddeploy-frontend-1.0.tar.gz
   scp -i "$env:USERPROFILE\.ssh\clouddeploy-key.pem" clouddeploy-frontend-1.0.tar.gz ubuntu@<EC2-PUBLIC-IP>:~/
   ```
2. On the EC2 Ubuntu instance:
   ```bash
   ./deploy/ec2-deploy.sh --tar ~/clouddeploy-frontend-1.0.tar.gz
   ```

### 7. Public Access & Verification
Once deployed, access CloudDeploy at:
- `http://<EC2-PUBLIC-IP>`
- `http://<EC2-PUBLIC-IP>/dashboard`
- `http://<EC2-PUBLIC-IP>/healthz`

Run the automated verification script on EC2 (or pass `http://<EC2-PUBLIC-IP>`):

```bash
./deploy/ec2-verify.sh http://<EC2-PUBLIC-IP>
```

### 8. Container Management Commands on EC2

| Command | Purpose |
| :--- | :--- |
| `docker ps` | Confirm `clouddeploy-app` is running and healthy on `0.0.0.0:80->80/tcp` |
| `docker images` | List downloaded/loaded images and sizes |
| `docker logs clouddeploy-app` | View Nginx startup messages, access logs, and any errors |
| `docker inspect clouddeploy-app` | Inspect restart policy (`unless-stopped`), port bindings, and health state |
| `docker restart clouddeploy-app` | Restart Nginx container cleanly |
| `docker stop clouddeploy-app` | Stop the running container |
| `docker start clouddeploy-app` | Start the stopped container |

Verify automatic recovery after Docker daemon restart:

```bash
sudo systemctl restart docker
docker ps --filter "name=clouddeploy-app"
```

---

## Deployment Screenshots

After deploying to your live EC2 instance, add real screenshots under `screenshots/`:

```text
screenshots/
  aws-ec2-instance.png    # EC2 Console showing CloudDeploy-Server running + Public IPv4
  docker-running.png      # SSH terminal output of docker ps, docker logs, and curl /healthz
  clouddeploy-live.png    # Browser showing http://<EC2-PUBLIC-IP>
```

---

## Troubleshooting Guide

- **SSH Connection Timeout**: Confirm EC2 instance state is `Running`, you used `ubuntu@<EC2-PUBLIC-IP>`, and Security Group port `22` matches your current public IP (`curl ifconfig.me`).
- **SSH `Permission denied (publickey)` / `UNPROTECTED PRIVATE KEY FILE`**: Run the `icacls` commands above so only your Windows user has read access to `.pem`.
- **Docker `permission denied` on socket**: Run `sudo usermod -aG docker $USER` and start a new SSH session.
- **Docker Image Pull Failure**: Verify the image is public on Docker Hub or run `docker login` before `docker pull`, or use Option B (`scp` tarball).
- **Container Exiting Immediately**: Check `docker logs clouddeploy-app` and ensure `nginx -g "daemon off;"` is the container command.
- **Port 80 Connection Failure**: Verify Security Group inbound HTTP `80` allows `0.0.0.0/0` and nothing else on Ubuntu (like host `apache2` or `nginx`) is already binding port `80` (`sudo ss -tulpn | grep :80`).
- **React Routing 404 on Refresh**: Ensure `nginx.conf` is mounted/copied to `/etc/nginx/conf.d/default.conf` with `try_files $uri $uri/ /index.html;`.

---

## Cleanup & Security Best Practices

When finished testing:
1. **Stop** (`Instance state -> Stop instance`) to pause EC2 compute billing while keeping EBS storage, **or Terminate** (`Terminate instance`) to delete the VM and root EBS volume completely.
2. Check **EC2 -> Elastic IPs**, **Volumes**, and **Snapshots** to ensure no orphaned billable resources remain.
3. On EC2 before stopping/removing containers:
   ```bash
   docker stop clouddeploy-app && docker rm clouddeploy-app
   docker image prune -a
   ```
4. Never commit `.pem` SSH keys, `.aws/` credentials, or Docker Hub tokens to GitHub.
