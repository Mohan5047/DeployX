import {
  Activity,
  ArrowRight,
  Box,
  FolderGit2,
  Plus,
  Rocket,
  Server,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { StatCard } from '../components/StatCard';
import { StatusBadge } from '../components/StatusBadge';
import { useApp } from '../context/AppContext';
import { deploymentChartData, serverNodes } from '../data/mockData';

export function Dashboard() {
  const { projects, deployments, containers, activityLogs, searchQuery } = useApp();

  const runningContainersCount = containers.filter((c) => c.status === 'Running').length;
  const activeDeploymentsCount = deployments.filter(
    (d) => d.status === 'Deploying' || d.status === 'Success',
  ).length;
  const healthyNodes = serverNodes.filter((n) => n.status === 'Healthy').length;

  const query = searchQuery.trim().toLowerCase();
  const filteredActivity = activityLogs
    .filter(
      (log) =>
        !query ||
        log.action.toLowerCase().includes(query) ||
        log.target.toLowerCase().includes(query) ||
        log.actor.toLowerCase().includes(query),
    )
    .slice(0, 5);

  const recentDeployments = deployments
    .filter(
      (dep) =>
        !query ||
        dep.projectName.toLowerCase().includes(query) ||
        dep.id.toLowerCase().includes(query) ||
        dep.environment.toLowerCase().includes(query),
    )
    .slice(0, 5);

  const maxWeeklyDeployments = Math.max(
    ...deploymentChartData.map((d) => d.success + d.failed),
  );

  return (
    <div className="space-y-6">
      {/* Welcome header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Welcome back, Mohan
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Here is an overview of your Dockerized workloads across AWS EC2 and Nginx.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            to="/dashboard/deployments"
            className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-xs transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            View History
          </Link>
          <Link
            to="/dashboard/projects"
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-indigo-700"
          >
            <Plus className="h-4 w-4" />
            New Project
          </Link>
        </div>
      </div>

      {/* KPI Stat Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Projects"
          value={projects.length}
          subtitle={`${projects.filter((p) => p.status === 'Running').length} active services`}
          icon={FolderGit2}
          trend="+2 this week"
          accent="indigo"
        />
        <StatCard
          title="Active Deployments"
          value={activeDeploymentsCount}
          subtitle={`${deployments.filter((d) => d.status === 'Deploying').length} in progress`}
          icon={Rocket}
          trend="98.4% pass rate"
          accent="blue"
        />
        <StatCard
          title="Running Containers"
          value={`${runningContainersCount} / ${containers.length}`}
          subtitle="Across 3 EC2 host nodes"
          icon={Box}
          trend="Docker 27.3"
          accent="emerald"
        />
        <StatCard
          title="Server Status"
          value={`${healthyNodes} / ${serverNodes.length} Healthy`}
          subtitle="Ubuntu 24.04 • Nginx Active"
          icon={Server}
          trend="1 memory alert"
          trendPositive={false}
          accent="amber"
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Deployment Overview Section */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-2 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                Deployment Overview
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                7-day release throughput and latest pipeline outcomes
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs">
              <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                <span className="h-2.5 w-2.5 rounded-xs bg-indigo-600" />
                Succeeded
              </span>
              <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                <span className="h-2.5 w-2.5 rounded-xs bg-rose-500" />
                Failed
              </span>
            </div>
          </div>

          {/* Weekly Bar Visualization */}
          <div className="mt-5 grid grid-cols-7 items-end gap-3 rounded-xl border border-slate-100 bg-slate-50/70 px-4 py-5 dark:border-slate-800 dark:bg-slate-950/50">
            {deploymentChartData.map((day) => {
              const total = day.success + day.failed;
              const successHeight = Math.round((day.success / maxWeeklyDeployments) * 100);
              const failedHeight = Math.round((day.failed / maxWeeklyDeployments) * 100);

              return (
                <div key={day.day} className="flex flex-col items-center gap-2">
                  <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    {total}
                  </span>
                  <div className="flex h-28 w-full max-w-8 flex-col justify-end gap-0.5 rounded-md bg-slate-200/60 p-1 dark:bg-slate-800/70">
                    {day.failed > 0 && (
                      <div
                        className="w-full rounded-xs bg-rose-500 transition-all"
                        style={{ height: `${Math.max(failedHeight, 8)}%` }}
                        title={`${day.failed} failed`}
                      />
                    )}
                    <div
                      className="w-full rounded-xs bg-indigo-600 transition-all dark:bg-indigo-500"
                      style={{ height: `${Math.max(successHeight, 10)}%` }}
                      title={`${day.success} succeeded`}
                    />
                  </div>
                  <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                    {day.day}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Recent Deployments mini-table */}
          <div className="mt-5">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Latest Releases
              </h3>
              <Link
                to="/dashboard/deployments"
                className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
              >
                All deployments
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {recentDeployments.length === 0 ? (
                <p className="py-6 text-center text-sm text-slate-500 dark:text-slate-400">
                  No deployments match your search query.
                </p>
              ) : (
                recentDeployments.map((dep) => (
                  <div
                    key={dep.id}
                    className="flex flex-wrap items-center justify-between gap-3 py-2.5"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-semibold text-slate-700 dark:text-slate-200">
                          {dep.id}
                        </span>
                        <span className="truncate text-sm font-medium text-slate-900 dark:text-white">
                          {dep.projectName}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                        {dep.environment} • {dep.branch} ({dep.commit})
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="hidden text-xs text-slate-400 sm:inline">{dep.date}</span>
                      <StatusBadge status={dep.status} />
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </section>

        {/* Recent Activity Section */}
        <section className="flex flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <Activity className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                Recent Activity
              </h2>
            </div>
            <Link
              to="/dashboard/activity"
              className="text-xs font-medium text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
            >
              View all
            </Link>
          </div>

          <div className="mt-4 flex-1 space-y-4">
            {filteredActivity.length === 0 ? (
              <p className="py-8 text-center text-sm text-slate-500 dark:text-slate-400">
                No recent events match your filter.
              </p>
            ) : (
              filteredActivity.map((log) => (
                <div
                  key={log.id}
                  className="flex items-start gap-3 rounded-lg border border-slate-100 bg-slate-50/60 p-3 dark:border-slate-800 dark:bg-slate-800/40"
                >
                  <span
                    className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                      log.status === 'Success'
                        ? 'bg-emerald-500'
                        : log.status === 'Warning'
                          ? 'bg-amber-500'
                          : log.status === 'Error'
                            ? 'bg-rose-500'
                            : 'bg-indigo-500'
                    }`}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-xs font-semibold text-slate-900 dark:text-white">
                        {log.action}
                      </p>
                      <span className="shrink-0 font-mono text-[11px] text-slate-400">
                        {log.timestamp}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-xs font-medium text-indigo-600 dark:text-indigo-400">
                      {log.target}
                    </p>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      {log.details}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
