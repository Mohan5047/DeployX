import { Activity, Download } from 'lucide-react';
import { useState } from 'react';
import { StatusBadge } from '../components/StatusBadge';
import { useApp } from '../context/AppContext';
import type { ActivityLog } from '../data/mockData';

const categories: Array<'All' | ActivityLog['category']> = [
  'All',
  'Deployment',
  'Container',
  'Infrastructure',
  'Security',
];

export function ActivityLogs() {
  const { activityLogs, searchQuery } = useApp();
  const [categoryFilter, setCategoryFilter] =
    useState<'All' | ActivityLog['category']>('All');

  const query = searchQuery.trim().toLowerCase();
  const filteredLogs = activityLogs.filter((log) => {
    const matchesCategory =
      categoryFilter === 'All' || log.category === categoryFilter;
    const matchesQuery =
      !query ||
      log.action.toLowerCase().includes(query) ||
      log.target.toLowerCase().includes(query) ||
      log.details.toLowerCase().includes(query) ||
      log.actor.toLowerCase().includes(query);
    return matchesCategory && matchesQuery;
  });

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(filteredLogs, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'clouddeploy-activity-logs.json';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Activity Logs
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Auditable timeline of deployments, container actions, and Nginx events.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportJson}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 shadow-xs transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <Download className="h-4 w-4" />
          Export JSON
        </button>
      </div>

      {/* Category filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                categoryFilter === cat
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <span className="text-xs text-slate-500 dark:text-slate-400">
          {filteredLogs.length} events
        </span>
      </div>

      {/* Log Feed */}
      <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white shadow-xs dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
        {filteredLogs.length === 0 ? (
          <div className="p-10 text-center">
            <Activity className="mx-auto h-8 w-8 text-slate-400" />
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              No activity events match your filter.
            </p>
          </div>
        ) : (
          filteredLogs.map((log) => (
            <div
              key={log.id}
              className="flex flex-col justify-between gap-3 p-4 transition-colors hover:bg-slate-50/70 sm:flex-row sm:items-center sm:px-5 dark:hover:bg-slate-800/40"
            >
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs text-slate-400">
                    {log.timestamp}
                  </span>
                  <span className="text-sm font-semibold text-slate-900 dark:text-white">
                    {log.action}
                  </span>
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    {log.category}
                  </span>
                </div>
                <p className="text-xs font-medium text-indigo-600 dark:text-indigo-400">
                  {log.target}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {log.details}
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-3">
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  {log.actor}
                </span>
                <StatusBadge status={log.status} />
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
