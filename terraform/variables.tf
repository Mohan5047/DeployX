variable "aws_region" {
  description = "AWS region where the CloudDeploy EC2 infrastructure is provisioned."
  type        = string
  default     = "us-east-1"
}

variable "project_name" {
  description = "Project identifier used in resource naming and AWS tags."
  type        = string
  default     = "clouddeploy"
}

variable "environment" {
  description = "Deployment environment (dev or prod)."
  type        = string

  validation {
    condition     = contains(["dev", "prod"], var.environment)
    error_message = "Environment must be either 'dev' or 'prod'."
  }
}

variable "instance_type" {
  description = "EC2 instance type compatible with Ubuntu and Docker."
  type        = string
  default     = "t3.micro"
}

variable "root_volume_size" {
  description = "Root gp3 EBS volume size in GiB."
  type        = number
  default     = 12

  validation {
    condition     = var.root_volume_size >= 8 && var.root_volume_size <= 50
    error_message = "Root volume size must be between 8 and 50 GiB to prevent unnecessary storage charges."
  }
}

variable "ssh_allowed_cidr" {
  description = "Your public IPv4 CIDR allowed to connect over SSH (e.g., 203.0.113.10/32). Never use 0.0.0.0/0."
  type        = string

  validation {
    condition     = can(cidrhost(var.ssh_allowed_cidr, 0)) && var.ssh_allowed_cidr != "0.0.0.0/0"
    error_message = "ssh_allowed_cidr must be a valid IPv4 CIDR block and cannot be 0.0.0.0/0."
  }
}

variable "key_name" {
  description = "Name of an existing AWS EC2 SSH Key Pair in the target region."
  type        = string

  validation {
    condition     = length(trimspace(var.key_name)) > 0
    error_message = "key_name must reference an existing EC2 key pair."
  }
}

variable "enable_https" {
  description = "Open inbound TCP port 443 for HTTPS traffic when SSL/Certbot is configured."
  type        = bool
  default     = false
}
