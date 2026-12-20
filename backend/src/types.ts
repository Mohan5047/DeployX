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

export interface DeploymentChartPoint {
  day: string;
  success: number;
  failed: number;
}

export interface CloudDeployState {
  projects: Project[];
  deployments: Deployment[];
  containers: Container[];
  nodes: ServerNode[];
  activityLogs: ActivityLog[];
  notifications: NotificationItem[];
  settings: WorkspaceSettings;
  chartData: DeploymentChartPoint[];
}
