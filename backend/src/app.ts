import cors from 'cors';
import express, { type NextFunction, type Request, type Response } from 'express';
import helmet from 'helmet';
import { formatDateTimeNow, formatTimeNow, StateStore } from './store.js';
import type {
  ActivityLog,
  ContainerStatus,
  Deployment,
  NotificationItem,
  Project,
  WorkspaceSettings,
} from './types.js';

export function createApp(store = new StateStore()) {
  const app = express();

  app.use(helmet());
  app.use(cors());
  app.use(express.json({ limit: '1mb' }));

  // Lightweight request log (never logs bodies/credentials)
  app.use((req: Request, _res: Response, next: NextFunction) => {
    console.log(`[api] ${new Date().toISOString()} ${req.method} ${req.path}`);
    next();
  });

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      status: 'ok',
      service: 'clouddeploy-backend',
      uptimeSeconds: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
    });
  });

  app.get('/api/state', (_req: Request, res: Response) => {
    res.json(store.getState());
  });

  // Projects endpoints
  app.get('/api/projects', (_req: Request, res: Response) => {
    res.json(store.getState().projects);
  });

  app.post('/api/projects', (req: Request, res: Response) => {
    const body = req.body as Partial<{
      name: string;
      description: string;
      stack: string[];
      region: string;
      repo: string;
      port: number;
    }>;

    const rawName = typeof body.name === 'string' ? body.name.trim() : '';
    if (!rawName) {
      res.status(400).json({ error: 'Project name is required.' });
      return;
    }

    const slug = rawName
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, '-')
      .replace(/^-|-$/g, '');
    const safeName = slug || `project-${store.getState().projects.length + 1}`;
    const port = Number(body.port) || 3000;
    const region = typeof body.region === 'string' && body.region ? body.region : 'us-east-1';

    let createdProject!: Project;
    let createdContainerId = '';
    let createdDeploymentId = '';

    const updated = store.update((state) => {
      createdProject = {
        id: `prj-${String(state.projects.length + 1).padStart(2, '0')}`,
        name: safeName,
        description:
          typeof body.description === 'string' && body.description.trim()
            ? body.description.trim()
            : 'Dockerized web service configured for AWS EC2 & Nginx.',
        stack:
          Array.isArray(body.stack) && body.stack.length > 0
            ? body.stack
            : ['Docker', 'AWS EC2', 'Nginx'],
        status: 'Running',
        lastUpdated: 'Just now',
        region,
        domain: `${safeName}.clouddeploy.io`,
        repo:
          typeof body.repo === 'string' && body.repo.trim()
            ? body.repo.trim()
            : `github.com/Mohan5047/${safeName}`,
        port,
        containerCount: 1,
      };

      createdContainerId = Math.random().toString(16).slice(2, 14).padEnd(12, '0');
      createdDeploymentId = `dep-${Math.random().toString(16).slice(2, 7)}`;

      state.projects.unshift(createdProject);
      state.containers.unshift({
        id: createdContainerId,
        name: `${createdProject.name}-prod-1`,
        projectName: createdProject.name,
        image: `ghcr.io/mohan5047/${createdProject.name}:v1.0.0`,
        status: 'Running',
        port: `${port}:${port}`,
        cpu: '6.2%',
        memory: '96 MB / 512 MB',
        uptime: '0d 00h',
        node: 'ec2-prod-us-east-01',
      });
      state.deployments.unshift({
        id: createdDeploymentId,
        projectId: createdProject.id,
        projectName: createdProject.name,
        environment: 'Production',
        status: 'Success',
        date: formatDateTimeNow(),
        duration: '1m 08s',
        commit: Math.random().toString(16).slice(2, 9),
        branch: 'main',
        triggeredBy: 'Mohan V',
      });
      state.activityLogs.unshift({
        id: `log-${Date.now().toString(36)}`,
        timestamp: formatTimeNow(),
        actor: 'Mohan V',
        action: 'Created project & provisioned container',
        target: createdProject.name,
        category: 'Deployment',
        status: 'Success',
        details: `Provisioned Docker container on ${region} behind Nginx port ${port}.`,
      });
      state.notifications.unshift({
        id: `notif-${Date.now().toString(36)}`,
        title: 'Project created',
        message: `${createdProject.name} is now live on ${createdProject.domain}.`,
        time: 'Just now',
        read: false,
        type: 'success',
      });
    });

    res.status(201).json({
      project: createdProject,
      state: updated,
    });
  });

  app.patch('/api/projects/:id/toggle', (req: Request, res: Response) => {
    const projectId = String(req.params.id);
    const existing = store.getState().projects.find((p) => p.id === projectId);
    if (!existing) {
      res.status(404).json({ error: 'Project not found.' });
      return;
    }

    const nextStatus = existing.status === 'Running' ? 'Stopped' : 'Running';
    const updated = store.update((state) => {
      state.projects = state.projects.map((p) =>
        p.id === projectId ? { ...p, status: nextStatus, lastUpdated: 'Just now' } : p,
      );
      state.activityLogs.unshift({
        id: `log-${Date.now().toString(36)}`,
        timestamp: formatTimeNow(),
        actor: 'Mohan V',
        action: nextStatus === 'Running' ? 'Started project service' : 'Stopped project service',
        target: existing.name,
        category: 'Container',
        status: nextStatus === 'Running' ? 'Success' : 'Warning',
        details: `Project state transitioned to ${nextStatus}.`,
      });
    });

    res.json(updated);
  });

  // Deployments endpoints
  app.get('/api/deployments', (_req: Request, res: Response) => {
    res.json(store.getState().deployments);
  });

  app.post('/api/deployments', (req: Request, res: Response) => {
    const body = req.body as Partial<{
      projectId: string;
      environment: Deployment['environment'];
    }>;

    const project = store.getState().projects.find((p) => p.id === body.projectId);
    if (!project) {
      res.status(404).json({ error: 'Target project not found.' });
      return;
    }

    const environment: Deployment['environment'] =
      body.environment === 'Staging' || body.environment === 'Preview'
        ? body.environment
        : 'Production';
    const depId = `dep-${Math.random().toString(16).slice(2, 7)}`;

    const updated = store.update((state) => {
      state.deployments.unshift({
        id: depId,
        projectId: project.id,
        projectName: project.name,
        environment,
        status: 'Success',
        date: formatDateTimeNow(),
        duration: '1m 18s',
        commit: Math.random().toString(16).slice(2, 9),
        branch: 'main',
        triggeredBy: 'Mohan V',
      });
      state.projects = state.projects.map((p) =>
        p.id === project.id ? { ...p, status: 'Running', lastUpdated: 'Just now' } : p,
      );
      state.activityLogs.unshift({
        id: `log-${Date.now().toString(36)}`,
        timestamp: formatTimeNow(),
        actor: 'Mohan V',
        action: 'Triggered deployment',
        target: `${project.name} (${depId})`,
        category: 'Deployment',
        status: 'Success',
        details: `Deployed ${environment} build via Docker image update.`,
      });
      state.notifications.unshift({
        id: `notif-${Date.now().toString(36)}`,
        title: 'Deployment completed',
        message: `${project.name} (${depId}) deployed to ${environment}.`,
        time: 'Just now',
        read: false,
        type: 'success',
      });
    });

    res.status(201).json(updated);
  });

  app.post('/api/deployments/:id/rollback', (req: Request, res: Response) => {
    const depId = String(req.params.id);
    const dep = store.getState().deployments.find((d) => d.id === depId);
    if (!dep) {
      res.status(404).json({ error: 'Deployment record not found.' });
      return;
    }

    const rollbackId = `dep-${Math.random().toString(16).slice(2, 7)}`;
    const updated = store.update((state) => {
      state.deployments.unshift({
        id: rollbackId,
        projectId: dep.projectId,
        projectName: dep.projectName,
        environment: dep.environment,
        status: 'Success',
        date: formatDateTimeNow(),
        duration: '0m 42s',
        commit: dep.commit,
        branch: `${dep.branch} (rollback)`,
        triggeredBy: 'Mohan V',
      });
      state.activityLogs.unshift({
        id: `log-${Date.now().toString(36)}`,
        timestamp: formatTimeNow(),
        actor: 'Mohan V',
        action: 'Rolled back deployment',
        target: `${dep.projectName} to ${dep.id}`,
        category: 'Deployment',
        status: 'Warning',
        details: `Reverted container tag to commit ${dep.commit}.`,
      });
      state.notifications.unshift({
        id: `notif-${Date.now().toString(36)}`,
        title: 'Rollback complete',
        message: `${dep.projectName} restored to snapshot ${dep.commit}.`,
        time: 'Just now',
        read: false,
        type: 'info',
      });
    });

    res.json(updated);
  });

  // Containers endpoints
  app.get('/api/containers', (_req: Request, res: Response) => {
    res.json(store.getState().containers);
  });

  app.patch('/api/containers/:id/status', (req: Request, res: Response) => {
    const containerId = String(req.params.id);
    const { status } = req.body as Partial<{ status: ContainerStatus }>;
    const validStatuses: ContainerStatus[] = ['Running', 'Stopped', 'Restarting', 'Paused'];
    if (!status || !validStatuses.includes(status)) {
      res.status(400).json({ error: 'Invalid container status.' });
      return;
    }

    const target = store.getState().containers.find((c) => c.id === containerId);
    if (!target) {
      res.status(404).json({ error: 'Container not found.' });
      return;
    }

    const updated = store.update((state) => {
      state.containers = state.containers.map((c) => {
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
      });
      state.activityLogs.unshift({
        id: `log-${Date.now().toString(36)}`,
        timestamp: formatTimeNow(),
        actor: 'Mohan V',
        action: `Container ${status.toLowerCase()}`,
        target: target.name,
        category: 'Container',
        status: status === 'Stopped' ? 'Warning' : 'Success',
        details: `Updated container state on ${target.node}.`,
      });
    });

    res.json(updated);
  });

  app.delete('/api/containers/:id', (req: Request, res: Response) => {
    const containerId = String(req.params.id);
    const target = store.getState().containers.find((c) => c.id === containerId);
    if (!target) {
      res.status(404).json({ error: 'Container not found.' });
      return;
    }

    const updated = store.update((state) => {
      state.containers = state.containers.filter((c) => c.id !== containerId);
      state.activityLogs.unshift({
        id: `log-${Date.now().toString(36)}`,
        timestamp: formatTimeNow(),
        actor: 'Mohan V',
        action: 'Removed container',
        target: target.name,
        category: 'Container',
        status: 'Warning',
        details: `Removed stopped container ${target.id.slice(0, 12)} from ${target.node}.`,
      });
    });

    res.json(updated);
  });

  // Infrastructure endpoints
  app.get('/api/infrastructure', (_req: Request, res: Response) => {
    res.json(store.getState().nodes);
  });

  app.post('/api/infrastructure/:id/reload-nginx', (req: Request, res: Response) => {
    const nodeId = String(req.params.id);
    const node = store.getState().nodes.find((n) => n.id === nodeId);
    if (!node) {
      res.status(404).json({ error: 'Server node not found.' });
      return;
    }

    const updated = store.update((state) => {
      state.nodes = state.nodes.map((n) =>
        n.id === nodeId ? { ...n, nginxStatus: 'Active' } : n,
      );
      state.activityLogs.unshift({
        id: `log-${Date.now().toString(36)}`,
        timestamp: formatTimeNow(),
        actor: 'Mohan V',
        action: 'Reloaded Nginx proxy',
        target: node.name,
        category: 'Infrastructure',
        status: 'Success',
        details: `Graceful Nginx reload executed on ${node.publicIp} (${node.region}).`,
      });
    });

    res.json(updated);
  });

  // Activity logs
  app.get('/api/activity', (_req: Request, res: Response) => {
    res.json(store.getState().activityLogs);
  });

  app.post('/api/activity', (req: Request, res: Response) => {
    const entry = req.body as Partial<Omit<ActivityLog, 'id' | 'timestamp'>>;
    if (!entry.action || !entry.target) {
      res.status(400).json({ error: 'action and target are required.' });
      return;
    }

    const updated = store.update((state) => {
      state.activityLogs.unshift({
        id: `log-${Date.now().toString(36)}`,
        timestamp: formatTimeNow(),
        actor: entry.actor || 'Mohan V',
        action: entry.action!,
        target: entry.target!,
        category: entry.category || 'Infrastructure',
        status: entry.status || 'Info',
        details: entry.details || '',
      });
    });

    res.status(201).json(updated.activityLogs);
  });

  // Notifications
  app.get('/api/notifications', (_req: Request, res: Response) => {
    res.json(store.getState().notifications);
  });

  app.post('/api/notifications/read-all', (_req: Request, res: Response) => {
    const updated = store.update((state) => {
      state.notifications = state.notifications.map((n: NotificationItem) => ({
        ...n,
        read: true,
      }));
    });
    res.json(updated.notifications);
  });

  app.patch('/api/notifications/:id/read', (req: Request, res: Response) => {
    const notifId = String(req.params.id);
    const updated = store.update((state) => {
      state.notifications = state.notifications.map((n) =>
        n.id === notifId ? { ...n, read: true } : n,
      );
    });
    res.json(updated.notifications);
  });

  // Settings
  app.get('/api/settings', (_req: Request, res: Response) => {
    res.json(store.getState().settings);
  });

  app.put('/api/settings', (req: Request, res: Response) => {
    const body = req.body as Partial<WorkspaceSettings>;
    const updated = store.update((state) => {
      state.settings = {
        workspaceName: body.workspaceName?.trim() || state.settings.workspaceName,
        adminEmail: body.adminEmail?.trim() || state.settings.adminEmail,
        defaultRegion: body.defaultRegion || state.settings.defaultRegion,
        autoTls: typeof body.autoTls === 'boolean' ? body.autoTls : state.settings.autoTls,
        deployAlerts:
          typeof body.deployAlerts === 'boolean'
            ? body.deployAlerts
            : state.settings.deployAlerts,
      };
      state.activityLogs.unshift({
        id: `log-${Date.now().toString(36)}`,
        timestamp: formatTimeNow(),
        actor: 'Mohan V',
        action: 'Updated workspace settings',
        target: state.settings.workspaceName,
        category: 'Security',
        status: 'Success',
        details: `Default AWS region set to ${state.settings.defaultRegion}; Auto TLS: ${state.settings.autoTls ? 'Enabled' : 'Disabled'}.`,
      });
    });

    res.json(updated);
  });

  app.use((_req: Request, res: Response) => {
    res.status(404).json({ error: 'API route not found.' });
  });

  app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
    console.error('[api] Unhandled error:', err);
    res.status(500).json({ error: 'Internal server error.' });
  });

  return app;
}
