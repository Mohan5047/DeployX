# CloudDeploy Infrastructure as Code (Terraform)

## Why Terraform Is Used
Terraform replaces manual AWS Console clicking with declarative, version-controlled Infrastructure as Code (IaC). Every EC2 instance, Security Group rule, EBS volume setting, and tag can be previewed (`terraform plan`), reproduced identically across `dev` and `prod`, and cleanly torn down (`terraform destroy`) to prevent forgotten AWS charges.

---

## Structure

```text
terraform/
├── environments/
│   ├── dev.tfvars       # Low-cost development EC2 settings (t3.micro, 12 GiB gp3, HTTP)
│   └── prod.tfvars      # Production EC2 settings (t3.small, 20 GiB gp3, HTTP + HTTPS)
├── main.tf              # Canonical Ubuntu 24.04 AMI lookup, Security Group & EC2 instance
├── outputs.tf           # Instance ID, Public IPv4, SG ID, application URL & SSH template
├── variables.tf         # Validated input variables (rejects 0.0.0.0/0 SSH)
├── versions.tf          # Terraform >= 1.5.0 & AWS Provider ~> 5.0 with default tags
└── README.md
```

---

## Security & Cost Controls Built In
- **No Hardcoded Credentials**: Authenticate via `aws configure`, AWS SSO, or environment variables (`AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`) — never inside `.tf` or `.tfvars` files.
- **Strict SSH Guardrail**: `variables.tf` validates `ssh_allowed_cidr` and blocks `0.0.0.0/0`.
- **IMDSv2 Enforced**: `metadata_options` requires session tokens (`http_tokens = "required"`).
- **Encrypted Minimal EBS**: Root `gp3` volume is encrypted and defaults to `12 GiB` (`8–50 GiB` validated).
- **Zero Extra Paid Networking**: Reuses the default VPC and avoids NAT Gateways, Load Balancers, or unattached Elastic IPs.

---

## Execution Commands (Manual Approval Required Before `apply`)

> **Cost Warning:** Running `terraform apply` creates billable AWS EC2 and EBS resources if your account is outside Free Tier / Free Plan limits. Always inspect `terraform plan` first and confirm before running `apply`.

### 1. Initialize Providers & Working Directory
Downloads the `hashicorp/aws` provider plugin:
```bash
cd terraform
terraform init
```

### 2. Validate Syntax & Formatting
Checks HCL formatting and resource configuration without contacting AWS:
```bash
terraform fmt -check
terraform validate
```

### 3. Select Environment Workspace (`dev` or `prod`)
Separates state files cleanly between environments:
```bash
terraform workspace select -or-create dev
```

### 4. Preview Infrastructure Changes (`plan`)
Replace `<YOUR_PUBLIC_IP>` (e.g. `curl -s https://checkip.amazonaws.com`) and `<YOUR_KEY_PAIR>`:
```bash
terraform plan \
  -var-file="environments/dev.tfvars" \
  -var="ssh_allowed_cidr=<YOUR_PUBLIC_IP>/32" \
  -var="key_name=<YOUR_KEY_PAIR>"
```

### 5. Provision Infrastructure (`apply` — Run Only After Approving Plan)
```bash
terraform apply \
  -var-file="environments/dev.tfvars" \
  -var="ssh_allowed_cidr=<YOUR_PUBLIC_IP>/32" \
  -var="key_name=<YOUR_KEY_PAIR>"
```

### 6. Inspect Outputs
```bash
terraform output
```

### 7. Destroy Infrastructure When Testing Finishes (`destroy`)
Removes the EC2 instance, root EBS volume, and Security Group cleanly so billing stops:
```bash
terraform destroy \
  -var-file="environments/dev.tfvars" \
  -var="ssh_allowed_cidr=<YOUR_PUBLIC_IP>/32" \
  -var="key_name=<YOUR_KEY_PAIR>"
```
