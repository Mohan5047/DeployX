# Development Environment Configuration
# Pass your current IP CIDR and key pair at plan/apply time or via secret.tfvars:
#   terraform plan -var-file="environments/dev.tfvars" -var="ssh_allowed_cidr=203.0.113.10/32" -var="key_name=clouddeploy-dev"

aws_region       = "us-east-1"
project_name     = "clouddeploy"
environment      = "dev"
instance_type    = "t3.micro"
root_volume_size = 12
enable_https     = false
