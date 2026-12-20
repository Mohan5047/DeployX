import {
  Activity,
  Box,
  CloudUpload,
  FolderGit2,
  LayoutDashboard,
  Rocket,
  Server,
  Settings,
  X,
} from 'lucide-react';
import { Link, NavLink } from 'react-router-dom';
import { useApp } from '../context/AppContext';

interface SidebarProps {
  mobileOpen: boolean;
  onClose: () => void;
}

const navItems = [
  { label: 'Overview', to: '/dashboard', icon: LayoutDashboard, end: true },
  { label: 'Projects', to: '/dashboard/projects', icon: FolderGit2, end: false },
  { label: 'Deployments', to: '/dashboard/deployments', icon: Rocket, end: false },
  { label: 'Containers', to: '/dashboard/containers', icon: Box, end: false },
  { label: 'Infrastructure', to: '/dashboard/infrastructure', icon: Server, end: false },
  { label: 'Activity Logs', to: '/dashboard/activity', icon: Activity, end: false },
  { label: 'Settings', to: '/dashboard/settings', icon: Settings, end: false },
];

export function Sidebar({ mobileOpen, onClose }: SidebarProps) {
  const { backendConnected } = useApp();
  const sidebarContent = (
    <div className="flex h-full flex-col border-r border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
      <div className="flex h-16 items-center justify-between border-b border-slate-200 px-5 dark:border-slate-800">
        <Link
          to="/"
          className="flex items-center gap-2.5 text-slate-900 transition-opacity hover:opacity-85 dark:text-white"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-xs">
            <CloudUpload className="h-4 w-4" />
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-bold tracking-tight leading-none">CloudDeploy</span>
            <span className="mt-0.5 text-[10px] font-medium uppercase tracking-wider text-slate-400">
              Control Plane
            </span>
          </div>
        </Link>

        <button
          type="button"
          onClick={onClose}
          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 lg:hidden dark:text-slate-400 dark:hover:bg-slate-800"
          aria-label="Close navigation menu"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4" aria-label="Sidebar navigation">
        <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
          Platform
        </p>
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-400'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/70 dark:hover:text-slate-100'
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-slate-200 p-4 dark:border-slate-800">
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-800/50">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
              API Status
            </span>
            <span
              className={`inline-flex items-center gap-1 text-[11px] font-medium ${
                backendConnected
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : 'text-amber-600 dark:text-amber-400'
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  backendConnected ? 'bg-emerald-500' : 'bg-amber-500'
                }`}
              />
              {backendConnected ? 'Connected' : 'Local Mode'}
            </span>
          </div>
          <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
            AWS EC2 • Ubuntu 24.04 • Docker 27
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden w-64 shrink-0 lg:block">{sidebarContent}</aside>

      {/* Mobile drawer overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
            onClick={onClose}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-64 max-w-[80vw]">{sidebarContent}</aside>
        </div>
      )}
    </>
  );
}
