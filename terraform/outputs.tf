output "instance_id" {
  description = "EC2 instance ID of the provisioned CloudDeploy server."
  value       = aws_instance.clouddeploy.id
}

output "ami_id" {
  description = "Ubuntu 24.04 LTS AMI ID selected by Terraform."
  value       = aws_instance.clouddeploy.ami
}

output "public_ip" {
  description = "Public IPv4 address of the CloudDeploy server."
  value       = aws_instance.clouddeploy.public_ip
}

output "public_dns" {
  description = "Public DNS hostname of the CloudDeploy server."
  value       = aws_instance.clouddeploy.public_dns
}

output "security_group_id" {
  description = "Security Group ID attached to the EC2 instance."
  value       = aws_security_group.clouddeploy.id
}

output "application_url" {
  description = "Base HTTP URL for CloudDeploy."
  value       = "http://${aws_instance.clouddeploy.public_ip}"
}

output "ssh_command" {
  description = "SSH connection command template."
  value       = "ssh -i ~/.ssh/${var.key_name}.pem ubuntu@${aws_instance.clouddeploy.public_ip}"
}
