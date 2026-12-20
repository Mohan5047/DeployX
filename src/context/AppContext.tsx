import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import {
  initialActivityLogs,
  initialContainers,
  initialDeployments,
  initialNotifications,
  initialProjects,
  initialSettings,
  serverNodes,
  type ActivityLog,
  type Container,
  type ContainerStatus,
  type Deployment,
  type NotificationItem,
  type Project,
  type ServerNode,
  type WorkspaceSettings,
} from '../data/mockData';

type Theme = 'light' | 'dark';

export interface NewProjectInput {
  name: string;
  description: string;
  stack: string[];
  region: string;
  repo: string;
  port: number;
}

interface BackendStateSnapshot {
  projects: Project[];
  deployments: Deployment[];
  containers: Container[];
  nodes: ServerNode[];
  activityLogs: ActivityLog[];
  notifications: NotificationItem[];
  settings: WorkspaceSettings;
}

interface AppContextValue {
  theme: Theme;
  toggleTheme: () => void;
  setTheme: (theme: Theme) => void;
  backendConnected: boolean;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  projects: Project[];
  addProject: (input: NewProjectInput) => Project;
  toggleProjectStatus: (projectId: string) => void;
  deployments: Deployment[];
  triggerDeployment: (project: Project, environment?: Deployment['environment']) => void;
  rollbackDeployment: (deploymentId: string) => void;
  containers: Container[];
  updateContainerStatus: (containerId: string, status: ContainerStatus) => void;
  removeContainer: (containerId: string) => void;
  nodes: ServerNode[];
  reloadNginx: (nodeId: string) => void;
  activityLogs: ActivityLog[];
  addActivityLog: (entry: Omit<ActivityLog, 'id' | 'timestamp'>) => void;
  notifications: NotificationItem[];
  markAllNotificationsRead: () => void;
  markNotificationRead: (id: string) => void;
  settings: WorkspaceSettings;
  saveSettings: (next: WorkspaceSettings) => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

function getInitialTheme(): Theme {
  if (typeof window === 'undefined') return 'light';
  const stored = window.localStorage.getItem('clouddeploy-theme');
  if (stored === 'dark' || stored === 'light') return stored;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function formatCurrentTime(): string {
  const now = new Date();
  return now.toTimeString().slice(0, 8);
}

function formatCurrentDateTime(): string {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const hh = String(now.getHours()).padStart(2, '0');
  const min = String(now.getMinutes()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd} ${hh}:${min}`;
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<Theme>(getInitialTheme);
  const [backendConnected, setBackendConnected] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [projects, setProjects] = useState<Project[]>(initialProjects);
  const [deployments, setDeployments] = useState<Deployment[]>(initialDeployments);
  const [containers, setContainers] = useState<Container[]>(initialContainers);
  const [nodes, setNodes] = useState<ServerNode[]>(serverNodes);
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>(initialActivityLogs);
  const [notifications, setNotifications] = useState<NotificationItem[]>(initialNotifications);
  const [settings, setSettings] = useState<WorkspaceSettings>(initialSettings);

  const applySnapshot = (snapshot: BackendStateSnapshot) => {
    setProjects(snapshot.projects);
    setDeployments(snapshot.deployments);
    setContainers(snapshot.containers);
    if (snapshot.nodes) setNodes(snapshot.nodes);
    setActivityLogs(snapshot.activityLogs);
    setNotifications(snapshot.notifications);
    if (snapshot.settings) setSettings(snapshot.settings);
  };

  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/state', { signal: controller.signal })
      .then(async (res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = (await res.json()) as BackendStateSnapshot;
        applySnapshot(data);
        setBackendConnected(true);
      })
      .catch(() => {
        setBackendConnected(false);
      });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    window.localStorage.setItem('clouddeploy-theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setThemeState((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  const setTheme = (next: Theme) => {
    setThemeState(next);
  };

  const syncRequest = async (url: string, options: RequestInit) => {
    try {
      const res = await fetch(url, {
        headers: { 'Content-Type': 'application/json' },
        ...options,
      });
      if (!res.ok) return;
      setBackendConnected(true);
      const data = (await res.json()) as Partial<BackendStateSnapshot> & {
        state?: BackendStateSnapshot;
      };
      if (data.state) {
        applySnapshot(data.state);
      } else if (data.projects && data.deployments && data.containers && data.activityLogs) {
        applySnapshot(data as BackendStateSnapshot);
      }
    } catch {
      // Keep optimistic local state when backend is unavailable
    }
  };

  const addActivityLog = (entry: Omit<ActivityLog, 'id' | 'timestamp'>) => {
    const newLog: ActivityLog = {
      ...entry,
      id: `log-${Date.now().toString(36)}`,
      timestamp: formatCurrentTime(),
    };
    setActivityLogs((prev) => [newLog, ...prev]);

    void fetch('/api/activity', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(entry),
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((logs: ActivityLog[] | null) => {
        if (Array.isArray(logs)) {
          setActivityLogs(logs);
          setBackendConnected(true);
        }
      })
      .catch(() => {});
  };

  const addNotification = (item: Omit<NotificationItem, 'id' | 'time' | 'read'>) => {
    setNotifications((prev) => [
      {
        ...item,
        id: `notif-${Date.now().toString(36)}`,
        time: 'Just now',
        read: false,
      },
      ...prev,
    ]);
  };

  const addProject = (input: NewProjectInput): Project => {
    const slug = input.name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9-]+/g, '-')
      .replace(/^-|-$/g, '');

    const newProject: Project = {
      id: `prj-${String(projects.length + 1).padStart(2, '0')}`,
      name: slug || `project-${projects.length + 1}`,
      description:
        input.description.trim() ||
        'Dockerized web service configured for AWS EC2 & Nginx.',
      stack: input.stack.length > 0 ? input.stack : ['Docker', 'AWS EC2', 'Nginx'],
      status: 'Running',
      lastUpdated: 'Just now',
      region: input.region,
      domain: `${slug || 'app'}.clouddeploy.io`,
      repo: input.repo.trim() || `github.com/Mohan5047/${slug || 'service'}`,
      port: input.port || 3000,
      containerCount: 1,
    };

    setProjects((prev) => [newProject, ...prev]);

    const newContainer: Container = {
      id: Math.random().toString(16).slice(2, 14).padEnd(12, '0'),
      name: `${newProject.name}-prod-1`,
      projectName: newProject.name,
      image: `ghcr.io/mohan5047/${newProject.name}:v1.0.0`,
      status: 'Running',
      port: `${newProject.port}:${newProject.port}`,
      cpu: '6.2%',
      memory: '96 MB / 512 MB',
      uptime: '0d 00h',
      node: 'ec2-prod-us-east-01',
    };
    setContainers((prev) => [newContainer, ...prev]);

    const newDeployment: Deployment = {
      id: `dep-${Math.random().toString(16).slice(2, 7)}`,
      projectId: newProject.id,
      projectName: newProject.name,
      environment: 'Production',
      status: 'Success',
      date: formatCurrentDateTime(),
      duration: '1m 08s',
      commit: Math.random().toString(16).slice(2, 9),
      branch: 'main',
      triggeredBy: 'Mohan V',
    };
    setDeployments((prev) => [newDeployment, ...prev]);

    setActivityLogs((prev) => [
      {
        id: `log-${Date.now().toString(36)}`,
        timestamp: formatCurrentTime(),
        actor: 'Mohan V',
        action: 'Created project & provisioned container',
        target: newProject.name,
        category: 'Deployment',
        status: 'Success',
        details: `Provisioned Docker container on ${newProject.region} behind Nginx port ${newProject.port}.`,
      },
      ...prev,
    ]);

    addNotification({
      title: 'Project created',
      message: `${newProject.name} is now live on ${newProject.domain}.`,
      type: 'success',
    });

    void syncRequest('/api/projects', {
      method: 'POST',
      body: JSON.stringify(input),
    });

    return newProject;
  };

  const toggleProjectStatus = (projectId: string) => {
    const target = projects.find((p) => p.id === projectId);
    if (!target) return;
    const nextStatus = target.status === 'Running' ? 'Stopped' : 'Running';

    setProjects((prev) =>
      prev.map((p) =>
        p.id === projectId ? { ...p, status: nextStatus, lastUpdated: 'Just now' } : p,
      ),
    );
    setActivityLogs((prev) => [
      {
        id: `log-${Date.now().toString(36)}`,
        timestamp: formatCurrentTime(),
        actor: 'Mohan V',
        action:
          nextStatus === 'Running' ? 'Started project service' : 'Stopped project service',
        target: target.name,
        category: 'Container',
        status: nextStatus === 'Running' ? 'Success' : 'Warning',
        details: `Project state transitioned to ${nextStatus}.`,
      },
      ...prev,
    ]);

    void syncRequest(`/api/projects/${encodeURIComponent(projectId)}/toggle`, {
      method: 'PATCH',
    });
  };

  const triggerDeployment = (
    project: Project,
    environment: Deployment['environment'] = 'Production',
  ) => {
    const depId = `dep-${Math.random().toString(16).slice(2, 7)}`;
    const newDep: Deployment = {
      id: depId,
      projectId: project.id,
      projectName: project.name,
      environment,
      status: 'Success',
      date: formatCurrentDateTime(),
      duration: '1m 18s',
      commit: Math.random().toString(16).slice(2, 9),
      branch: 'main',
      triggeredBy: 'Mohan V',
    };

    setDeployments((prev) => [newDep, ...prev]);
    setProjects((prev) =>
      prev.map((p) =>
        p.id === project.id ? { ...p, status: 'Running', lastUpdated: 'Just now' } : p,
      ),
    );
    setActivityLogs((prev) => [
      {
        id: `log-${Date.now().toString(36)}`,
        timestamp: formatCurrentTime(),
        actor: 'Mohan V',
        action: 'Triggered deployment',
        target: `${project.name} (${depId})`,
        category: 'Deployment',
        status: 'Success',
        details: `Deployed ${environment} build via Docker image update.`,
      },
      ...prev,
    ]);
    addNotification({
      title: 'Deployment completed',
      message: `${project.name} (${depId}) deployed to ${environment}.`,
      type: 'success',
    });

    void syncRequest('/api/deployments', {
      method: 'POST',
      body: JSON.stringify({ projectId: project.id, environment }),
    });
  };

  const rollbackDeployment = (deploymentId: string) => {
    const dep = deployments.find((d) => d.id === deploymentId);
    if (!dep) return;

    const rollbackId = `dep-${Math.random().toString(16).slice(2, 7)}`;
    const rollbackEntry: Deployment = {
      id: rollbackId,
      projectId: dep.projectId,
      projectName: dep.projectName,
      environment: dep.environment,
      status: 'Success',
      date: formatCurrentDateTime(),
      duration: '0m 42s',
      commit: dep.commit,
      branch: `${dep.branch} (rollback)`,
      triggeredBy: 'Mohan V',
    };

    setDeployments((prev) => [rollbackEntry, ...prev]);
    setActivityLogs((prev) => [
      {
        id: `log-${Date.now().toString(36)}`,
        timestamp: formatCurrentTime(),
        actor: 'Mohan V',
        action: 'Rolled back deployment',
        target: `${dep.projectName} to ${dep.id}`,
        category: 'Deployment',
        status: 'Warning',
        details: `Reverted container tag to commit ${dep.commit}.`,
      },
      ...prev,
    ]);
    addNotification({
      title: 'Rollback complete',
      message: `${dep.projectName} restored to snapshot ${dep.commit}.`,
      type: 'info',
    });

    void syncRequest(`/api/deployments/${encodeURIComponent(deploymentId)}/rollback`, {
      method: 'POST',
    });
  };

  const updateContainerStatus = (containerId: string, status: ContainerStatus) => {
    const target = containers.find((c) => c.id === containerId);
    if (!target) return;

    setContainers((prev) =>
      prev.map((c) => {
        if (c.id !== containerId) return c;
        return {
          ...c,
          status,
          cpu: status === 'Stopped' ? '0.0%' : status === 'Restarting' ? '18.5%' : '11.2%',
          memory:
            status === 'Stopped'
              ? '0 MB / 512 MB'
              : c.memory === '0 MB / 512 MB'
                ? '142 MB / 512 MB'
                : c.memory,
          uptime: status === 'Stopped' ? 'Stopped' : '0d 00h',
        };
      }),
    );
    setActivityLogs((prev) => [
      {
        id: `log-${Date.now().toString(36)}`,
        timestamp: formatCurrentTime(),
        actor: 'Mohan V',
        action: `Container ${status.toLowerCase()}`,
        target: target.name,
        category: 'Container',
        status: status === 'Stopped' ? 'Warning' : 'Success',
        details: `Updated container state on ${target.node}.`,
      },
      ...prev,
    ]);

    void syncRequest(`/api/containers/${encodeURIComponent(containerId)}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  };

  const removeContainer = (containerId: string) => {
    const target = containers.find((c) => c.id === containerId);
    if (!target) return;
    setContainers((prev) => prev.filter((c) => c.id !== containerId));
    setActivityLogs((prev) => [
      {
        id: `log-${Date.now().toString(36)}`,
        timestamp: formatCurrentTime(),
        actor: 'Mohan V',
        action: 'Removed container',
        target: target.name,
        category: 'Container',
        status: 'Warning',
        details: `Removed stopped container ${target.id.slice(0, 12)} from ${target.node}.`,
      },
      ...prev,
    ]);

    void syncRequest(`/api/containers/${encodeURIComponent(containerId)}`, {
      method: 'DELETE',
    });
  };

  const reloadNginx = (nodeId: string) => {
    const node = nodes.find((n) => n.id === nodeId);
    if (!node) return;
    setNodes((prev) =>
      prev.map((n) => (n.id === nodeId ? { ...n, nginxStatus: 'Active' } : n)),
    );
    setActivityLogs((prev) => [
      {
        id: `log-${Date.now().toString(36)}`,
        timestamp: formatCurrentTime(),
        actor: 'Mohan V',
        action: 'Reloaded Nginx proxy',
        target: node.name,
        category: 'Infrastructure',
        status: 'Success',
        details: `Graceful Nginx reload executed on ${node.publicIp} (${node.region}).`,
      },
      ...prev,
    ]);

    void syncRequest(`/api/infrastructure/${encodeURIComponent(nodeId)}/reload-nginx`, {
      method: 'POST',
    });
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    void fetch('/api/notifications/read-all', { method: 'POST' }).catch(() => {});
  };

  const markNotificationRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n)),
    );
    void fetch(`/api/notifications/${encodeURIComponent(id)}/read`, {
      method: 'PATCH',
    }).catch(() => {});
  };

  const saveSettings = (next: WorkspaceSettings) => {
    setSettings(next);
    setActivityLogs((prev) => [
      {
        id: `log-${Date.now().toString(36)}`,
        timestamp: formatCurrentTime(),
        actor: 'Mohan V',
        action: 'Updated workspace settings',
        target: next.workspaceName,
        category: 'Security',
        status: 'Success',
        details: `Default AWS region set to ${next.defaultRegion}; Auto TLS: ${next.autoTls ? 'Enabled' : 'Disabled'}.`,
      },
      ...prev,
    ]);

    void syncRequest('/api/settings', {
      method: 'PUT',
      body: JSON.stringify(next),
    });
  };

  return (
    <AppContext.Provider
      value={{
        theme,
        toggleTheme,
        setTheme,
        backendConnected,
        searchQuery,
        setSearchQuery,
        projects,
        addProject,
        toggleProjectStatus,
        deployments,
        triggerDeployment,
        rollbackDeployment,
        containers,
        updateContainerStatus,
        removeContainer,
        nodes,
        reloadNginx,
        activityLogs,
        addActivityLog,
        notifications,
        markAllNotificationsRead,
        markNotificationRead,
        settings,
        saveSettings,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return ctx;
}
