export type ProjectStatus = 'Running' | 'Deploying' | 'Stopped' | 'Failed';
export type DeploymentStatus = 'Success' | 'Deploying' | 'Failed' | 'Queued';
export type ContainerStatus = 'Running' | 'Stopped' | 'Restarting' | 'Paused';
export type HealthStatus = 'Healthy' | 'Warning' | 'Degraded';

export interface Project {
  id: string;
  name: string;
  description: string;
  stack: string[];
  status: ProjectStatus;
  lastUpdated: string;
  region: string;
  domain: string;
  repo: string;
  port: number;
  containerCount: number;
}

export interface Deployment {
  id: string;
  projectId: string;
  projectName: string;
  environment: 'Production' | 'Staging' | 'Preview';
  status: DeploymentStatus;
  date: string;
  duration: string;
  commit: string;
  branch: string;
  triggeredBy: string;
}

export interface Container {
  id: string;
  name: string;
  projectName: string;
  image: string;
  status: ContainerStatus;
  port: string;
  cpu: string;
  memory: string;
  uptime: string;
  node: string;
}

export interface ServerNode {
  id: string;
  name: string;
  instanceType: string;
  publicIp: string;
  region: string;
  os: string;
  status: HealthStatus;
  cpuUsage: number;
  memoryUsage: number;
  diskUsage: number;
  nginxStatus: 'Active' | 'Reloading';
  dockerVersion: string;
  uptime: string;
}

export interface ActivityLog {
  id: string;
  timestamp: string;
  actor: string;
  action: string;
  target: string;
  category: 'Deployment' | 'Container' | 'Infrastructure' | 'Security';
  status: 'Success' | 'Info' | 'Warning' | 'Error';
  details: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  time: string;
  read: boolean;
  type: 'success' | 'warning' | 'info' | 'error';
}

export interface WorkspaceSettings {
  workspaceName: string;
  adminEmail: string;
  defaultRegion: string;
  autoTls: boolean;
  deployAlerts: boolean;
}

export const initialSettings: WorkspaceSettings = {
  workspaceName: 'CloudDeploy Production',
  adminEmail: 'mohan@clouddeploy.io',
  defaultRegion: 'us-east-1',
  autoTls: true,
  deployAlerts: true,
};

export const initialProjects: Project[] = [
  {
    id: 'prj-01',
    name: 'clouddeploy-web',
    description:
      'Customer-facing SaaS portal served behind Nginx reverse proxy with automated TLS termination.',
    stack: ['React', 'TypeScript', 'Docker', 'Nginx'],
    status: 'Running',
    lastUpdated: '12 mins ago',
    region: 'us-east-1',
    domain: 'app.clouddeploy.io',
    repo: 'github.com/Mohan5047/clouddeploy-web',
    port: 3000,
    containerCount: 2,
  },
  {
    id: 'prj-02',
    name: 'payments-gateway-api',
    description:
      'High-availability REST & webhook microservice running on containerized Node.js workers.',
    stack: ['Node.js', 'Docker', 'AWS EC2', 'Ubuntu 24.04'],
    status: 'Running',
    lastUpdated: '1 hour ago',
    region: 'us-east-1',
    domain: 'api.clouddeploy.io',
    repo: 'github.com/Mohan5047/payments-gateway',
    port: 8080,
    containerCount: 3,
  },
  {
    id: 'prj-03',
    name: 'analytics-worker-engine',
    description:
      'Asynchronous telemetry ingestion pipeline aggregating Nginx access logs and container metrics.',
    stack: ['Python', 'Docker', 'Redis', 'Ubuntu 24.04'],
    status: 'Deploying',
    lastUpdated: 'Just now',
    region: 'eu-west-1',
    domain: 'telemetry.clouddeploy.io',
    repo: 'github.com/Mohan5047/analytics-worker',
    port: 9001,
    containerCount: 2,
  },
  {
    id: 'prj-04',
    name: 'auth-identity-service',
    description:
      'OAuth2 and JWT session provider with zero-downtime blue/green container swap support.',
    stack: ['Go', 'Docker', 'Nginx', 'AWS EC2'],
    status: 'Running',
    lastUpdated: 'Yesterday',
    region: 'us-west-2',
    domain: 'auth.clouddeploy.io',
    repo: 'github.com/Mohan5047/auth-service',
    port: 8443,
    containerCount: 2,
  },
  {
    id: 'prj-05',
    name: 'docs-static-hub',
    description:
      'Developer documentation portal bundled into a lightweight Alpine Nginx container image.',
    stack: ['Vite', 'Nginx', 'Docker'],
    status: 'Stopped',
    lastUpdated: '3 days ago',
    region: 'ap-south-1',
    domain: 'docs.clouddeploy.io',
    repo: 'github.com/Mohan5047/docs-hub',
    port: 80,
    containerCount: 1,
  },
  {
    id: 'prj-06',
    name: 'staging-preview-proxy',
    description:
      'Dynamic wildcard reverse proxy routing ephemeral pull-request preview environments.',
    stack: ['Nginx', 'Docker', 'Ubuntu 24.04'],
    status: 'Failed',
    lastUpdated: '4 hours ago',
    region: 'us-east-1',
    domain: 'preview.clouddeploy.io',
    repo: 'github.com/Mohan5047/preview-proxy',
    port: 8888,
    containerCount: 1,
  },
];

export const initialDeployments: Deployment[] = [
  {
    id: 'dep-9482a',
    projectId: 'prj-03',
    projectName: 'analytics-worker-engine',
    environment: 'Production',
    status: 'Deploying',
    date: '2026-12-07 14:32',
    duration: '0m 48s',
    commit: '7c4e91b',
    branch: 'main',
    triggeredBy: 'Mohan V',
  },
  {
    id: 'dep-9481f',
    projectId: 'prj-01',
    projectName: 'clouddeploy-web',
    environment: 'Production',
    status: 'Success',
    date: '2026-12-07 14:10',
    duration: '1m 24s',
    commit: 'a91f30d',
    branch: 'main',
    triggeredBy: 'Mohan V',
  },
  {
    id: 'dep-9479c',
    projectId: 'prj-02',
    projectName: 'payments-gateway-api',
    environment: 'Production',
    status: 'Success',
    date: '2026-12-07 13:15',
    duration: '2m 05s',
    commit: 'e42b19c',
    branch: 'release/v2.4',
    triggeredBy: 'CI Pipeline',
  },
  {
    id: 'dep-9476b',
    projectId: 'prj-06',
    projectName: 'staging-preview-proxy',
    environment: 'Staging',
    status: 'Failed',
    date: '2026-12-07 10:42',
    duration: '0m 39s',
    commit: '5f1108e',
    branch: 'feat/wildcard-tls',
    triggeredBy: 'Mohan V',
  },
  {
    id: 'dep-9473d',
    projectId: 'prj-04',
    projectName: 'auth-identity-service',
    environment: 'Production',
    status: 'Success',
    date: '2026-12-06 19:20',
    duration: '1m 52s',
    commit: '9b0d44a',
    branch: 'main',
    triggeredBy: 'CI Pipeline',
  },
  {
    id: 'dep-9469e',
    projectId: 'prj-01',
    projectName: 'clouddeploy-web',
    environment: 'Preview',
    status: 'Success',
    date: '2026-12-06 16:04',
    duration: '1m 11s',
    commit: '31d8a7f',
    branch: 'feat/dark-mode',
    triggeredBy: 'Mohan V',
  },
  {
    id: 'dep-9465a',
    projectId: 'prj-05',
    projectName: 'docs-static-hub',
    environment: 'Staging',
    status: 'Queued',
    date: '2026-12-06 11:30',
    duration: '--',
    commit: '82c1f09',
    branch: 'docs/aws-ec2-guide',
    triggeredBy: 'Aarav K',
  },
];

export const initialContainers: Container[] = [
  {
    id: 'c8f3a19d2b4e',
    name: 'clouddeploy-web-prod-1',
    projectName: 'clouddeploy-web',
    image: 'ghcr.io/mohan5047/clouddeploy-web:v1.8.2',
    status: 'Running',
    port: '80:3000',
    cpu: '12.4%',
    memory: '184 MB / 512 MB',
    uptime: '6d 14h',
    node: 'ec2-prod-us-east-01',
  },
  {
    id: 'b41e77c90a12',
    name: 'nginx-edge-proxy',
    projectName: 'clouddeploy-web',
    image: 'nginx:1.27-alpine',
    status: 'Running',
    port: '443:443',
    cpu: '4.1%',
    memory: '48 MB / 256 MB',
    uptime: '14d 03h',
    node: 'ec2-prod-us-east-01',
  },
  {
    id: 'f902d44a8e31',
    name: 'payments-api-worker-1',
    projectName: 'payments-gateway-api',
    image: 'ghcr.io/mohan5047/payments-api:v2.4.0',
    status: 'Running',
    port: '8080:8080',
    cpu: '28.9%',
    memory: '412 MB / 1024 MB',
    uptime: '3d 09h',
    node: 'ec2-prod-us-east-01',
  },
  {
    id: 'a77c12b54d89',
    name: 'analytics-ingest-01',
    projectName: 'analytics-worker-engine',
    image: 'ghcr.io/mohan5047/analytics-worker:latest',
    status: 'Restarting',
    port: '9001:9001',
    cpu: '44.2%',
    memory: '310 MB / 512 MB',
    uptime: '0d 00h',
    node: 'ec2-eu-west-02',
  },
  {
    id: 'e12f68a39c04',
    name: 'auth-oauth-core',
    projectName: 'auth-identity-service',
    image: 'ghcr.io/mohan5047/auth-service:v1.3.5',
    status: 'Running',
    port: '8443:8443',
    cpu: '9.6%',
    memory: '128 MB / 512 MB',
    uptime: '9d 21h',
    node: 'ec2-us-west-03',
  },
  {
    id: 'd55a09e81f72',
    name: 'docs-nginx-static',
    projectName: 'docs-static-hub',
    image: 'nginx:1.27-alpine',
    status: 'Stopped',
    port: '8088:80',
    cpu: '0.0%',
    memory: '0 MB / 128 MB',
    uptime: 'Stopped',
    node: 'ec2-ap-south-04',
  },
];

export const serverNodes: ServerNode[] = [
  {
    id: 'i-0a94f82c1e34b7d10',
    name: 'ec2-prod-us-east-01',
    instanceType: 't3.medium (2 vCPU, 4 GB RAM)',
    publicIp: '54.211.148.92',
    region: 'us-east-1a',
    os: 'Ubuntu 24.04.1 LTS',
    status: 'Healthy',
    cpuUsage: 38,
    memoryUsage: 62,
    diskUsage: 44,
    nginxStatus: 'Active',
    dockerVersion: 'Docker 27.3.1',
    uptime: '42d 18h 12m',
  },
  {
    id: 'i-0c71b23a9d40e5a22',
    name: 'ec2-eu-west-02',
    instanceType: 't3.small (2 vCPU, 2 GB RAM)',
    publicIp: '34.244.89.17',
    region: 'eu-west-1b',
    os: 'Ubuntu 24.04.1 LTS',
    status: 'Warning',
    cpuUsage: 74,
    memoryUsage: 81,
    diskUsage: 59,
    nginxStatus: 'Active',
    dockerVersion: 'Docker 27.3.1',
    uptime: '19d 04h 51m',
  },
  {
    id: 'i-0f18e44d7b29c8e05',
    name: 'ec2-us-west-03',
    instanceType: 't3.medium (2 vCPU, 4 GB RAM)',
    publicIp: '52.36.210.44',
    region: 'us-west-2a',
    os: 'Ubuntu 22.04.5 LTS',
    status: 'Healthy',
    cpuUsage: 24,
    memoryUsage: 49,
    diskUsage: 37,
    nginxStatus: 'Active',
    dockerVersion: 'Docker 26.1.4',
    uptime: '64d 11h 05m',
  },
];

export const initialActivityLogs: ActivityLog[] = [
  {
    id: 'log-101',
    timestamp: '14:32:18',
    actor: 'Mohan V',
    action: 'Triggered deployment',
    target: 'analytics-worker-engine (dep-9482a)',
    category: 'Deployment',
    status: 'Info',
    details: 'Rolling container replacement started on ec2-eu-west-02.',
  },
  {
    id: 'log-102',
    timestamp: '14:11:04',
    actor: 'CI Pipeline',
    action: 'Reloaded Nginx configuration',
    target: 'nginx-edge-proxy',
    category: 'Infrastructure',
    status: 'Success',
    details: 'Zero-downtime upstream reload completed in 18ms.',
  },
  {
    id: 'log-103',
    timestamp: '14:10:02',
    actor: 'Mohan V',
    action: 'Completed production release',
    target: 'clouddeploy-web (dep-9481f)',
    category: 'Deployment',
    status: 'Success',
    details: 'Image ghcr.io/mohan5047/clouddeploy-web:v1.8.2 verified healthy.',
  },
  {
    id: 'log-104',
    timestamp: '13:45:30',
    actor: 'System Monitor',
    action: 'High memory utilization alert',
    target: 'ec2-eu-west-02',
    category: 'Infrastructure',
    status: 'Warning',
    details: 'RAM usage reached 81% during analytics container build.',
  },
  {
    id: 'log-105',
    timestamp: '10:42:49',
    actor: 'Mohan V',
    action: 'Deployment failed health check',
    target: 'staging-preview-proxy (dep-9476b)',
    category: 'Deployment',
    status: 'Error',
    details: 'Nginx upstream port 8888 did not respond within 30s timeout.',
  },
  {
    id: 'log-106',
    timestamp: '09:18:12',
    actor: 'Security Daemon',
    action: 'Renewed Let’s Encrypt SSL certificate',
    target: '*.clouddeploy.io',
    category: 'Security',
    status: 'Success',
    details: 'TLS 1.3 certificate valid for next 89 days.',
  },
];

export const initialNotifications: NotificationItem[] = [
  {
    id: 'notif-1',
    title: 'Deployment in progress',
    message: 'analytics-worker-engine (dep-9482a) is deploying to Production.',
    time: '2m ago',
    read: false,
    type: 'info',
  },
  {
    id: 'notif-2',
    title: 'Production deploy succeeded',
    message: 'clouddeploy-web v1.8.2 passed Nginx health checks.',
    time: '24m ago',
    read: false,
    type: 'success',
  },
  {
    id: 'notif-3',
    title: 'EC2 memory threshold warning',
    message: 'ec2-eu-west-02 memory usage is at 81% (1.62 GB / 2.0 GB).',
    time: '49m ago',
    read: false,
    type: 'warning',
  },
  {
    id: 'notif-4',
    title: 'Staging deployment failed',
    message: 'staging-preview-proxy exited with health check timeout.',
    time: '4h ago',
    read: true,
    type: 'error',
  },
];

export const deploymentChartData = [
  { day: 'Mon', success: 12, failed: 1 },
  { day: 'Tue', success: 18, failed: 0 },
  { day: 'Wed', success: 15, failed: 2 },
  { day: 'Thu', success: 22, failed: 1 },
  { day: 'Fri', success: 27, failed: 0 },
  { day: 'Sat', success: 14, failed: 0 },
  { day: 'Sun', success: 19, failed: 1 },
];
