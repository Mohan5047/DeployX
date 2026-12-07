import {
  Cpu,
  Globe,
  HardDrive,
  RefreshCw,
  Server,
  ShieldCheck,
} from 'lucide-react';
import { useState } from 'react';
import { StatusBadge } from '../components/StatusBadge';
import { useApp } from '../context/AppContext';
import { serverNodes, type ServerNode } from '../data/mockData';

function UsageBar({ label, percent }: { label: string; percent: number }) {
  const barColor =
    percent >= 80
      ? 'bg-amber-500'
      : percent >= 60
        ? 'bg-indigo-600'
        : 'bg-emerald-500';

  return (
    <div>
      <div className="mb-1 flex items-center justify-between text-xs">
        <span className="text-slate-500 dark:text-slate-400">{label}</span>
        <span className="font-semibold text-slate-800 dark:text-slate-200">
          {percent}%
        </span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
        <div
          className={`h-full rounded-full transition-all ${barColor}`}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}

export function Infrastructure() {
  const { addActivityLog, searchQuery } = useApp();
  const [nodes, setNodes] = useState<ServerNode[]>(serverNodes);
  const [reloadedNodeId, setReloadedNodeId] = useState<string | null>(null);

  const query = searchQuery.trim().toLowerCase();
  const filteredNodes = nodes.filter(
    (node) =>
      !query ||
      node.name.toLowerCase().includes(query) ||
      node.region.toLowerCase().includes(query) ||
      node.publicIp.includes(query),
  );

  const handleReloadNginx = (node: ServerNode) => {
    setReloadedNodeId(node.id);
    addActivityLog({
      actor: 'Mohan V',
      action: 'Reloaded Nginx proxy',
      target: node.name,
      category: 'Infrastructure',
      status: 'Success',
      details: `Simulated graceful Nginx reload on ${node.publicIp} (${node.region}).`,
    });
    setNodes((prev) =>
      prev.map((n) => (n.id === node.id ? { ...n, nginxStatus: 'Active' } : n)),
    );
    window.setTimeout(() => setReloadedNodeId(null), 1500);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Infrastructure
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            AWS EC2 host telemetry, Ubuntu LTS status, and Nginx reverse proxy nodes.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-400">
          <ShieldCheck className="h-4 w-4" />
          SSL Auto-Renewal Enabled
        </div>
      </div>

      {/* Node Cards */}
      <div className="grid gap-5 lg:grid-cols-3">
        {filteredNodes.map((node) => (
          <div
            key={node.id}
            className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900"
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400">
                    <Server className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                      {node.name}
                    </h2>
                    <p className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                      {node.id}
                    </p>
                  </div>
                </div>
                <StatusBadge status={node.status} />
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2.5 rounded-lg border border-slate-100 bg-slate-50/70 p-3 text-xs dark:border-slate-800 dark:bg-slate-950/50">
                <div>
                  <span className="text-slate-400">Public IP</span>
                  <p className="mt-0.5 font-mono font-medium text-slate-800 dark:text-slate-200">
                    {node.publicIp}
                  </p>
                </div>
                <div>
                  <span className="text-slate-400">Region</span>
                  <p className="mt-0.5 font-mono font-medium text-slate-800 dark:text-slate-200">
                    {node.region}
                  </p>
                </div>
                <div>
                  <span className="text-slate-400">Host OS</span>
                  <p className="mt-0.5 font-medium text-slate-800 dark:text-slate-200">
                    {node.os}
                  </p>
                </div>
                <div>
                  <span className="text-slate-400">Runtime</span>
                  <p className="mt-0.5 font-medium text-slate-800 dark:text-slate-200">
                    {node.dockerVersion}
                  </p>
                </div>
              </div>

              <div className="mt-4 space-y-3">
                <UsageBar label="CPU Utilization" percent={node.cpuUsage} />
                <UsageBar label="Memory Utilization" percent={node.memoryUsage} />
                <UsageBar label="EBS Disk Usage" percent={node.diskUsage} />
              </div>
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 dark:border-slate-800">
              <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <Globe className="h-3.5 w-3.5 text-emerald-500" />
                <span>Nginx: {node.nginxStatus}</span>
              </div>

              <button
                type="button"
                onClick={() => handleReloadNginx(node)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${
                    reloadedNodeId === node.id ? 'animate-spin text-indigo-600' : ''
                  }`}
                />
                {reloadedNodeId === node.id ? 'Reloaded' : 'Reload Nginx'}
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Infrastructure Summary Strip */}
      <div className="grid gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-xs sm:grid-cols-3 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-3">
          <Cpu className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Compute Spec</p>
            <p className="text-sm font-semibold text-slate-900 dark:text-white">
              6 vCPU • 10 GB RAM Total
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <HardDrive className="h-5 w-5 text-blue-600 dark:text-blue-400" />
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Storage Volume</p>
            <p className="text-sm font-semibold text-slate-900 dark:text-white">
              120 GB gp3 NVMe EBS
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Globe className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Edge Ingress</p>
            <p className="text-sm font-semibold text-slate-900 dark:text-white">
              HTTP/2 + TLS 1.3 via Nginx
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
