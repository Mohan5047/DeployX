import {
  Box,
  Play,
  RotateCw,
  Square,
  Terminal,
  Trash2,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { StatusBadge } from '../components/StatusBadge';
import { useApp } from '../context/AppContext';
import type { Container, ContainerStatus } from '../data/mockData';

const statusTabs: Array<'All' | ContainerStatus> = [
  'All',
  'Running',
  'Restarting',
  'Stopped',
];

export function Containers() {
  const {
    containers,
    searchQuery,
    updateContainerStatus,
    removeContainer,
  } = useApp();

  const [statusFilter, setStatusFilter] = useState<'All' | ContainerStatus>('All');
  const [inspectContainer, setInspectContainer] = useState<Container | null>(null);

  const query = searchQuery.trim().toLowerCase();
  const filteredContainers = containers.filter((c) => {
    const matchesStatus = statusFilter === 'All' || c.status === statusFilter;
    const matchesQuery =
      !query ||
      c.name.toLowerCase().includes(query) ||
      c.id.toLowerCase().includes(query) ||
      c.image.toLowerCase().includes(query) ||
      c.port.toLowerCase().includes(query);
    return matchesStatus && matchesQuery;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Containers
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Simulated Docker container fleet running across AWS EC2 nodes.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-600 shadow-xs dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
          <Box className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
          {containers.filter((c) => c.status === 'Running').length} running •{' '}
          {containers.length} total
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {statusTabs.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                statusFilter === tab
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <span className="text-xs text-slate-500 dark:text-slate-400">
          Showing {filteredContainers.length} containers
        </span>
      </div>

      {/* Containers Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-400">
              <tr>
                <th className="px-5 py-3.5">Container</th>
                <th className="px-5 py-3.5">Container ID</th>
                <th className="px-5 py-3.5">Image</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5">Port</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredContainers.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-10 text-center text-sm text-slate-500 dark:text-slate-400"
                  >
                    No containers match your current filter.
                  </td>
                </tr>
              ) : (
                filteredContainers.map((container) => (
                  <tr
                    key={container.id}
                    className="transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                  >
                    <td className="whitespace-nowrap px-5 py-4">
                      <p className="font-semibold text-slate-900 dark:text-white">
                        {container.name}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                        {container.node} • CPU {container.cpu} • {container.memory}
                      </p>
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 font-mono text-xs text-slate-600 dark:text-slate-300">
                      {container.id.slice(0, 12)}
                    </td>

                    <td className="max-w-xs truncate px-5 py-4 font-mono text-xs text-slate-600 dark:text-slate-300">
                      {container.image}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4">
                      <StatusBadge status={container.status} />
                    </td>

                    <td className="whitespace-nowrap px-5 py-4">
                      <span className="rounded-md bg-slate-100 px-2 py-1 font-mono text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                        {container.port}
                      </span>
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        {container.status !== 'Running' ? (
                          <button
                            type="button"
                            onClick={() => updateContainerStatus(container.id, 'Running')}
                            title="Start container"
                            className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-xs font-medium text-emerald-700 hover:bg-emerald-100 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-400"
                          >
                            <Play className="h-3.5 w-3.5" />
                            Start
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => updateContainerStatus(container.id, 'Stopped')}
                            title="Stop container"
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                          >
                            <Square className="h-3.5 w-3.5" />
                            Stop
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => updateContainerStatus(container.id, 'Restarting')}
                          title="Restart container"
                          className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-50 hover:text-indigo-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:text-indigo-400"
                          aria-label={`Restart ${container.name}`}
                        >
                          <RotateCw className="h-3.5 w-3.5" />
                        </button>

                        <button
                          type="button"
                          onClick={() => setInspectContainer(container)}
                          title="Inspect container output"
                          className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-50 hover:text-indigo-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:text-indigo-400"
                          aria-label={`Inspect ${container.name}`}
                        >
                          <Terminal className="h-3.5 w-3.5" />
                        </button>

                        {container.status === 'Stopped' && (
                          <button
                            type="button"
                            onClick={() => removeContainer(container.id)}
                            title="Remove stopped container"
                            className="rounded-lg border border-rose-200 bg-rose-50 p-1.5 text-rose-600 hover:bg-rose-100 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-400"
                            aria-label={`Remove ${container.name}`}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Container Inspect Modal */}
      {inspectContainer && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="inspect-container-title"
        >
          <div className="w-full max-w-xl rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-700 dark:bg-slate-900">
            <div className="flex items-start justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
              <div>
                <h2
                  id="inspect-container-title"
                  className="text-base font-semibold text-slate-900 dark:text-white"
                >
                  Container Console • {inspectContainer.name}
                </h2>
                <p className="mt-0.5 font-mono text-xs text-slate-500 dark:text-slate-400">
                  ID: {inspectContainer.id} • Port: {inspectContainer.port}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setInspectContainer(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                aria-label="Close container console"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <pre className="mt-4 max-h-64 overflow-y-auto rounded-xl bg-slate-950 p-4 font-mono text-xs leading-relaxed text-slate-200">
{`[container] ${inspectContainer.name} (${inspectContainer.image})
[host]      ${inspectContainer.node}
[network]   0.0.0.0:${inspectContainer.port} -> bridge
[health]    GET /healthz 200 OK (12ms)
[metrics]   CPU: ${inspectContainer.cpu} | Memory: ${inspectContainer.memory}
[uptime]    ${inspectContainer.uptime}
[notice]    Sample simulated output (no live Docker daemon connected)`}
            </pre>

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setInspectContainer(null)}
                className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
