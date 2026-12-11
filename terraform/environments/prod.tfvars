# Production Environment Configuration
# Pass your current IP CIDR and key pair at plan/apply time or via secret.tfvars:
#   terraform plan -var-file="environments/prod.tfvars" -var="ssh_allowed_cidr=203.0.113.10/32" -var="key_name=clouddeploy-prod"

aws_region       = "us-east-1"
project_name     = "clouddeploy"
environment      = "prod"
instance_type    = "t3.small"
root_volume_size = 20
enable_https     = true
