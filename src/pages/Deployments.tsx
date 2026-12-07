import {
  FileText,
  GitBranch,
  GitCommit,
  Plus,
  RotateCcw,
  Rocket,
  X,
} from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { StatusBadge } from '../components/StatusBadge';
import { useApp } from '../context/AppContext';
import type { Deployment } from '../data/mockData';

const environments: Array<'All' | Deployment['environment']> = [
  'All',
  'Production',
  'Staging',
  'Preview',
];

export function Deployments() {
  const {
    deployments,
    projects,
    searchQuery,
    triggerDeployment,
    rollbackDeployment,
  } = useApp();

  const [envFilter, setEnvFilter] = useState<'All' | Deployment['environment']>('All');
  const [selectedLogs, setSelectedLogs] = useState<Deployment | null>(null);
  const [newDeployOpen, setNewDeployOpen] = useState(false);
  const [chosenProjectId, setChosenProjectId] = useState(projects[0]?.id ?? '');
  const [chosenEnv, setChosenEnv] = useState<Deployment['environment']>('Production');

  const query = searchQuery.trim().toLowerCase();
  const filteredDeployments = deployments.filter((dep) => {
    const matchesEnv = envFilter === 'All' || dep.environment === envFilter;
    const matchesQuery =
      !query ||
      dep.id.toLowerCase().includes(query) ||
      dep.projectName.toLowerCase().includes(query) ||
      dep.commit.toLowerCase().includes(query) ||
      dep.branch.toLowerCase().includes(query);
    return matchesEnv && matchesQuery;
  });

  const handleNewDeploy = (e: FormEvent) => {
    e.preventDefault();
    const project = projects.find((p) => p.id === chosenProjectId) ?? projects[0];
    if (!project) return;
    triggerDeployment(project, chosenEnv);
    setNewDeployOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Deployments
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Track release pipelines, environments, commit snapshots, and rollbacks.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setChosenProjectId(projects[0]?.id ?? '');
            setNewDeployOpen(true);
          }}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-indigo-700"
        >
          <Plus className="h-4 w-4" />
          Trigger Deployment
        </button>
      </div>

      {/* Environment filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {environments.map((env) => (
            <button
              key={env}
              type="button"
              onClick={() => setEnvFilter(env)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                envFilter === env
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              {env}
            </button>
          ))}
        </div>

        <span className="text-xs text-slate-500 dark:text-slate-400">
          {filteredDeployments.length} deployment records
        </span>
      </div>

      {/* Deployments Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-400">
              <tr>
                <th className="px-5 py-3.5">Deployment ID</th>
                <th className="px-5 py-3.5">Project</th>
                <th className="px-5 py-3.5">Environment</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5">Date</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredDeployments.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-10 text-center text-sm text-slate-500 dark:text-slate-400"
                  >
                    No deployments match your current filters.
                  </td>
                </tr>
              ) : (
                filteredDeployments.map((dep) => (
                  <tr
                    key={dep.id}
                    className="transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                  >
                    <td className="whitespace-nowrap px-5 py-4">
                      <span className="font-mono text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                        {dep.id}
                      </span>
                      <div className="mt-1 flex items-center gap-2 text-[11px] text-slate-400">
                        <span className="inline-flex items-center gap-1">
                          <GitCommit className="h-3 w-3" />
                          {dep.commit}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <GitBranch className="h-3 w-3" />
                          {dep.branch}
                        </span>
                      </div>
                    </td>

                    <td className="whitespace-nowrap px-5 py-4">
                      <p className="font-semibold text-slate-900 dark:text-white">
                        {dep.projectName}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        by {dep.triggeredBy} • {dep.duration}
                      </p>
                    </td>

                    <td className="whitespace-nowrap px-5 py-4">
                      <span className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                        {dep.environment}
                      </span>
                    </td>

                    <td className="whitespace-nowrap px-5 py-4">
                      <StatusBadge status={dep.status} />
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 font-mono text-xs text-slate-500 dark:text-slate-400">
                      {dep.date}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setSelectedLogs(dep)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                        >
                          <FileText className="h-3.5 w-3.5" />
                          Logs
                        </button>
                        <button
                          type="button"
                          onClick={() => rollbackDeployment(dep.id)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:border-indigo-300 hover:text-indigo-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:text-indigo-400"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                          Rollback
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Build Logs Modal */}
      {selectedLogs && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="deploy-logs-title"
        >
          <div className="w-full max-w-xl rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-700 dark:bg-slate-900">
            <div className="flex items-start justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
              <div>
                <h2
                  id="deploy-logs-title"
                  className="text-base font-semibold text-slate-900 dark:text-white"
                >
                  Build Output • {selectedLogs.projectName} ({selectedLogs.id})
                </h2>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  {selectedLogs.environment} • Branch {selectedLogs.branch} • {selectedLogs.date}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedLogs(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                aria-label="Close deployment logs"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <pre className="mt-4 max-h-72 overflow-y-auto rounded-xl bg-slate-950 p-4 font-mono text-xs leading-relaxed text-slate-200">
{`[clouddeploy] Initializing pipeline ${selectedLogs.id}
[git] Checking out ${selectedLogs.branch} @ ${selectedLogs.commit}
[docker] Step 1/5 : FROM node:22-alpine AS builder
[docker] Step 2/5 : WORKDIR /app
[docker] Step 3/5 : RUN npm ci && npm run build
[docker] Step 4/5 : FROM nginx:1.27-alpine
[docker] Step 5/5 : COPY --from=builder /app/dist /usr/share/nginx/html
[ec2] Deploying container to ${selectedLogs.environment} host...
[nginx] Reloading upstream proxy configuration...
[status] Final state: ${selectedLogs.status.toUpperCase()} (${selectedLogs.duration})`}
            </pre>

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedLogs(null)}
                className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Trigger Deployment Modal */}
      {newDeployOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="trigger-deploy-title"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-700 dark:bg-slate-900">
            <div className="flex items-start justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
              <div>
                <h2
                  id="trigger-deploy-title"
                  className="text-base font-semibold text-slate-900 dark:text-white"
                >
                  Trigger New Deployment
                </h2>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  Simulate a release pipeline run for an existing project.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setNewDeployOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                aria-label="Close trigger deployment modal"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleNewDeploy} className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="deploy-project"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Select Project
                </label>
                <select
                  id="deploy-project"
                  value={chosenProjectId}
                  onChange={(e) => setChosenProjectId(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                >
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="deploy-env"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Target Environment
                </label>
                <select
                  id="deploy-env"
                  value={chosenEnv}
                  onChange={(e) =>
                    setChosenEnv(e.target.value as Deployment['environment'])
                  }
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                >
                  <option value="Production">Production</option>
                  <option value="Staging">Staging</option>
                  <option value="Preview">Preview</option>
                </select>
              </div>

              <div className="flex justify-end gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setNewDeployOpen(false)}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
                >
                  <Rocket className="h-3.5 w-3.5" />
                  Deploy Now
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
