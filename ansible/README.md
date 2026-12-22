# CloudDeploy Configuration Management (Ansible)

## Why Ansible Is Used
Terraform provisions the AWS EC2 virtual machine and Security Group, while **Ansible** configures the operating system and software inside the server idempotently over SSH. Using Ansible ensures Ubuntu packages, UFW firewall rules, Docker Engine, Nginx reverse proxy configs, and CloudDeploy container deployments can be applied repeatedly without configuration drift or manual SSH steps.

---

## Structure

```text
ansible/
├── ansible.cfg                        # Default inventory, role path, sudo & SSH pipelining
├── group_vars/
│   └── all.yml                        # Shared non-secret ports, packages & deployment defaults
├── inventories/
│   ├── dev/hosts.ini                  # Development EC2 inventory template
│   └── prod/hosts.ini                 # Production EC2 inventory template
├── playbooks/
│   ├── site.yml                       # Full stack: common + docker + nginx + clouddeploy
│   ├── setup-server.yml               # Server bootstrap only: Ubuntu + Docker + Nginx
│   └── deploy-app.yml                 # Application rollout/update only
└── roles/
    ├── common/tasks/main.yml          # apt updates, base tools, timezone, UFW firewall
    ├── docker/tasks/main.yml          # Official Docker CE + Compose plugin + ubuntu group
    ├── nginx/
    │   ├── handlers/main.yml          # nginx -t validation + reload
    │   ├── tasks/main.yml             # Install Nginx, apply site template, logrotate
    │   └── templates/clouddeploy.conf.j2  # Port 80 reverse proxy (/api/ -> 4000, / -> 8080)
    └── clouddeploy/tasks/main.yml     # Deploy via Docker Compose or Docker Hub + health checks
```

---

## Prerequisites
- Ansible control node (Linux, macOS, or **WSL 2 Ubuntu** on Windows):
  ```bash
  sudo apt-get update && sudo apt-get install -y ansible
  ```
- Existing Ubuntu EC2 instance (provisioned via `terraform/`) and your private SSH `.pem` key stored outside the repository (`chmod 600 ~/.ssh/<key>.pem`).

---

## Inventory Setup
Copy an inventory template into an untracked local file (gitignored automatically) and set your EC2 Public IP:

```bash
cd ansible
cp inventories/dev/hosts.ini inventories/dev/hosts.local.ini
# Edit <DEV_EC2_PUBLIC_IP> and ansible_ssh_private_key_file
```

Test SSH + Python connectivity:

```bash
ansible -i inventories/dev/hosts.local.ini clouddeploy_servers -m ping
```

---

## Execution Commands

### 1. Syntax & Dry-Run Check (`--syntax-check` / `--check`)
Validates playbook syntax before connecting, then previews changes without applying:
```bash
ansible-playbook playbooks/site.yml --syntax-check
ansible-playbook -i inventories/dev/hosts.local.ini playbooks/site.yml --check --diff
```

### 2. Full Server Bootstrap + Application Deployment (`site.yml`)
Configures Ubuntu, installs Docker & Nginx, and deploys CloudDeploy:
```bash
ansible-playbook -i inventories/dev/hosts.local.ini playbooks/site.yml
```

### 3. Bootstrap Server Only (`setup-server.yml`)
Useful when preparing a fresh EC2 instance before CI/CD pushes images:
```bash
ansible-playbook -i inventories/prod/hosts.local.ini playbooks/setup-server.yml
```

### 4. Deploy / Update Application Only (`deploy-app.yml`)
- **Compose mode (default)**: clones/pulls `main` and runs `docker compose up -d --build`:
  ```bash
  ansible-playbook -i inventories/dev/hosts.local.ini playbooks/deploy-app.yml
  ```
- **Registry mode (Docker Hub)**: pulls prebuilt images for a specific tag:
  ```bash
  ansible-playbook -i inventories/prod/hosts.local.ini playbooks/deploy-app.yml \
    -e "clouddeploy_mode=registry" \
    -e "dockerhub_namespace=<your-dockerhub-username>" \
    -e "clouddeploy_image_tag=v1.0.0"
  ```

### 5. Run Specific Tags Only
```bash
ansible-playbook -i inventories/dev/hosts.local.ini playbooks/site.yml --tags "nginx"
```
