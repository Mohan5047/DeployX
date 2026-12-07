import {
  ArrowRight,
  BookOpen,
  Box,
  CheckCircle2,
  Cloud,
  CloudUpload,
  Cpu,
  GitBranch,
  Globe,
  Layers,
  Lock,
  Menu,
  Moon,
  Server,
  ShieldCheck,
  Sun,
  Terminal,
  X,
  Zap,
} from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';

const stackItems = [
  {
    name: 'Docker',
    role: 'Containerization',
    description:
      'Consistent, isolated application builds packaged into portable OCI containers across environments.',
    icon: Box,
    badge: 'Engine v27',
  },
  {
    name: 'AWS EC2',
    role: 'Cloud Compute',
    description:
      'Elastic compute nodes with security groups, elastic IPs, and predictable regional scaling.',
    icon: Cloud,
    badge: 'us-east-1 / eu-west-1',
  },
  {
    name: 'Nginx',
    role: 'Reverse Proxy & TLS',
    description:
      'High-throughput HTTP/2 routing, upstream health checks, and automated Let’s Encrypt SSL.',
    icon: Globe,
    badge: 'v1.27 Alpine',
  },
  {
    name: 'Ubuntu Linux',
    role: 'Host Operating System',
    description:
      'Hardened LTS server base with UFW firewall rules, systemd supervision, and automated patching.',
    icon: Terminal,
    badge: '24.04 LTS',
  },
];

const features = [
  {
    title: 'Zero-Downtime Container Swaps',
    description:
      'Build new Docker images, verify container health probes, and switch Nginx upstreams without dropping active connections.',
    icon: Zap,
  },
  {
    title: 'Unified Project Control Plane',
    description:
      'Manage repositories, runtime ports, environment routing, and container replicas from one clean operational view.',
    icon: Layers,
  },
  {
    title: 'AWS EC2 Fleet Visibility',
    description:
      'Inspect CPU, memory, disk utilization, and Nginx proxy status across every Ubuntu host in real time.',
    icon: Server,
  },
  {
    title: 'Automated TLS & Security',
    description:
      'Enforce HTTPS termination at the Nginx edge with automated certificate renewal and audit logging.',
    icon: Lock,
  },
  {
    title: 'Git-Driven Release History',
    description:
      'Track every commit hash, branch, build duration, and one-click rollback across Production and Staging.',
    icon: GitBranch,
  },
  {
    title: 'Actionable Container Telemetry',
    description:
      'Monitor running container ports, uptime, and resource footprints with instant lifecycle controls.',
    icon: Cpu,
  },
];

const CURRENT_YEAR = new Date().getFullYear();

export function Landing() {
  const { theme, toggleTheme } = useApp();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [docsModalOpen, setDocsModalOpen] = useState(false);

  return (
    <div className="min-h-screen bg-white text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {/* Top Navigation */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/90">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-xs">
              <CloudUpload className="h-5 w-5" />
            </div>
            <span className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
              CloudDeploy
            </span>
          </Link>

          <nav className="hidden items-center gap-8 md:flex" aria-label="Primary navigation">
            <a
              href="#stack"
              className="text-sm font-medium text-slate-600 transition-colors hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
            >
              Technology Stack
            </a>
            <a
              href="#features"
              className="text-sm font-medium text-slate-600 transition-colors hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
            >
              Features
            </a>
            <button
              type="button"
              onClick={() => setDocsModalOpen(true)}
              className="text-sm font-medium text-slate-600 transition-colors hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
            >
              Documentation
            </button>
            <Link
              to="/dashboard"
              className="text-sm font-medium text-slate-600 transition-colors hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
            >
              Console
            </Link>
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <Link
              to="/dashboard"
              className="hidden items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-indigo-700 sm:inline-flex"
            >
              Open Dashboard
              <ArrowRight className="h-4 w-4" />
            </Link>

            <button
              type="button"
              onClick={() => setMobileNavOpen((prev) => !prev)}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 md:hidden dark:border-slate-800 dark:text-slate-300"
              aria-label="Toggle mobile navigation"
            >
              {mobileNavOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileNavOpen && (
          <div className="border-t border-slate-200 bg-white px-4 py-4 md:hidden dark:border-slate-800 dark:bg-slate-950">
            <div className="flex flex-col space-y-3">
              <a
                href="#stack"
                onClick={() => setMobileNavOpen(false)}
                className="text-sm font-medium text-slate-700 dark:text-slate-300"
              >
                Technology Stack
              </a>
              <a
                href="#features"
                onClick={() => setMobileNavOpen(false)}
                className="text-sm font-medium text-slate-700 dark:text-slate-300"
              >
                Features
              </a>
              <button
                type="button"
                onClick={() => {
                  setMobileNavOpen(false);
                  setDocsModalOpen(true);
                }}
                className="text-left text-sm font-medium text-slate-700 dark:text-slate-300"
              >
                Documentation
              </button>
              <Link
                to="/dashboard"
                onClick={() => setMobileNavOpen(false)}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white"
              >
                Open Dashboard
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-200 bg-slate-50/70 py-20 sm:py-28 dark:border-slate-800/80 dark:bg-slate-950">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-3.5 py-1 text-xs font-semibold text-indigo-700 dark:border-indigo-500/30 dark:bg-indigo-500/10 dark:text-indigo-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              Milestone 1 • Cloud Deployment Control Plane
            </div>

            <h1 className="mt-6 text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl dark:text-white">
              Deploy Applications. Simplify Infrastructure.
            </h1>

            <p className="mt-6 text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-400">
              CloudDeploy unifies Dockerized application delivery across AWS EC2 instances,
              Nginx reverse proxies, and Ubuntu Linux servers—giving engineering teams one
              clear dashboard for releases, containers, and node health.
            </p>

            <div className="mt-9 flex flex-col items-center justify-center gap-3.5 sm:flex-row">
              <Link
                to="/dashboard"
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-xs transition-all hover:bg-indigo-700 sm:w-auto"
              >
                Get Started
                <ArrowRight className="h-4 w-4" />
              </Link>
              <button
                type="button"
                onClick={() => setDocsModalOpen(true)}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-700 shadow-xs transition-colors hover:bg-slate-50 sm:w-auto dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <BookOpen className="h-4 w-4" />
                View Documentation
              </button>
            </div>
          </div>

          {/* Minimal Dashboard Preview Frame */}
          <div className="mx-auto mt-16 max-w-5xl rounded-2xl border border-slate-200 bg-white p-3 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between border-b border-slate-100 px-3 pb-3 dark:border-slate-800">
              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-slate-300 dark:bg-slate-700" />
                <span className="h-2.5 w-2.5 rounded-full bg-slate-300 dark:bg-slate-700" />
                <span className="h-2.5 w-2.5 rounded-full bg-slate-300 dark:bg-slate-700" />
              </div>
              <span className="rounded-md bg-slate-100 px-2.5 py-0.5 font-mono text-[11px] text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                console.clouddeploy.io/dashboard
              </span>
              <span className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                ● 3 Nodes Online
              </span>
            </div>

            <div className="grid gap-3 p-4 sm:grid-cols-3">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800/40">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Active Containers
                </p>
                <p className="mt-1 text-2xl font-semibold text-slate-900 dark:text-white">
                  11 / 12
                </p>
                <p className="mt-1 text-xs text-emerald-600 dark:text-emerald-400">
                  99.98% uptime (30d)
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800/40">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Latest Release
                </p>
                <p className="mt-1 text-2xl font-semibold text-slate-900 dark:text-white">
                  clouddeploy-web
                </p>
                <p className="mt-1 text-xs text-indigo-600 dark:text-indigo-400">
                  dep-9481f • Production
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800/40">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Edge Proxy
                </p>
                <p className="mt-1 text-2xl font-semibold text-slate-900 dark:text-white">
                  Nginx + TLS 1.3
                </p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  18ms avg upstream latency
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Technology Stack Section */}
      <section id="stack" className="border-b border-slate-200 py-20 dark:border-slate-800/80">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              Core Infrastructure Stack
            </h2>
            <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              Built on proven cloud-native foundations
            </p>
            <p className="mt-3 text-sm text-slate-600 sm:text-base dark:text-slate-400">
              Every deployment follows a clean, reproducible pipeline from container image to
              production Nginx routing on AWS EC2.
            </p>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {stackItems.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.name}
                  className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs transition-all duration-200 hover:border-indigo-300 hover:shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-500/40"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                      {item.badge}
                    </span>
                  </div>
                  <h3 className="mt-4 text-base font-semibold text-slate-900 dark:text-white">
                    {item.name}
                  </h3>
                  <p className="text-xs font-medium text-indigo-600 dark:text-indigo-400">
                    {item.role}
                  </p>
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section
        id="features"
        className="border-b border-slate-200 bg-slate-50/70 py-20 dark:border-slate-800/80 dark:bg-slate-900/30"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              Platform Capabilities
            </h2>
            <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              Everything needed to operate containerized apps
            </p>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <div
                  key={feature.title}
                  className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs transition-all duration-200 hover:border-slate-300 hover:shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-semibold text-slate-900 dark:text-white">
                    {feature.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-6 rounded-2xl border border-slate-200 bg-white p-8 shadow-xs sm:flex-row sm:items-center sm:p-10 dark:border-slate-800 dark:bg-slate-900">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                Ready to explore the CloudDeploy dashboard?
              </h2>
              <p className="mt-2 max-w-xl text-sm text-slate-600 dark:text-slate-400">
                Inspect projects, simulate container lifecycle actions, and review deployment
                history in the interactive frontend console.
              </p>
            </div>
            <Link
              to="/dashboard"
              className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-indigo-700"
            >
              Launch Console
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-10 dark:border-slate-800 dark:bg-slate-950">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-4 sm:flex-row sm:px-6 lg:px-8">
          <div className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-md bg-indigo-600 text-white">
              <CloudUpload className="h-4 w-4" />
            </div>
            <span className="text-sm font-semibold text-slate-900 dark:text-white">
              CloudDeploy
            </span>
            <span className="text-xs text-slate-400">• Milestone 1 Frontend</span>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs font-medium text-slate-500 dark:text-slate-400">
            <Link to="/dashboard" className="hover:text-slate-900 dark:hover:text-white">
              Overview
            </Link>
            <Link
              to="/dashboard/projects"
              className="hover:text-slate-900 dark:hover:text-white"
            >
              Projects
            </Link>
            <Link
              to="/dashboard/deployments"
              className="hover:text-slate-900 dark:hover:text-white"
            >
              Deployments
            </Link>
            <Link
              to="/dashboard/containers"
              className="hover:text-slate-900 dark:hover:text-white"
            >
              Containers
            </Link>
            <button
              type="button"
              onClick={() => setDocsModalOpen(true)}
              className="hover:text-slate-900 dark:hover:text-white"
            >
              Docs
            </button>
          </div>

          <p className="text-xs text-slate-400">
            © {CURRENT_YEAR} CloudDeploy. Docker • AWS EC2 • Nginx • Ubuntu.
          </p>
        </div>
      </footer>

      {/* Documentation Modal */}
      {docsModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="docs-modal-title"
        >
          <div className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-700 dark:bg-slate-900">
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4 dark:border-slate-800">
              <div>
                <h3
                  id="docs-modal-title"
                  className="text-lg font-semibold text-slate-900 dark:text-white"
                >
                  CloudDeploy Architecture & Milestone Guide
                </h3>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Phase 1 (25%): Frontend Control Plane • React + TypeScript + Tailwind CSS
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDocsModalOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                aria-label="Close documentation modal"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 space-y-5 text-sm text-slate-600 dark:text-slate-300">
              <div>
                <h4 className="font-semibold text-slate-900 dark:text-white">
                  1. Target Deployment Pipeline
                </h4>
                <p className="mt-1 leading-relaxed">
                  Applications are containerized using multi-stage Dockerfiles, pushed to a
                  container registry, pulled onto Ubuntu 24.04 AWS EC2 hosts, and exposed safely
                  through Nginx reverse proxy blocks with TLS termination.
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 font-mono text-xs text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300">
                <p className="text-slate-400"># Planned Production Flow (Milestone 2–4)</p>
                <p className="mt-1">Git Push → Docker Build → Registry Push → EC2 Pull → Nginx Reload</p>
              </div>

              <div>
                <h4 className="font-semibold text-slate-900 dark:text-white">
                  2. Included in This Milestone (Frontend Only)
                </h4>
                <ul className="mt-2 space-y-1.5">
                  {[
                    'Interactive Dashboard Overview with real-time sample state',
                    'Projects management with Create Project modal & detail drawer',
                    'Deployment history table with rollback & redeploy simulations',
                    'Container lifecycle console (Start, Stop, Restart, Remove)',
                    'EC2 Infrastructure, Activity Logs, Settings, and Light/Dark theme',
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setDocsModalOpen(false)}
                className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                Close
              </button>
              <Link
                to="/dashboard"
                onClick={() => setDocsModalOpen(false)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
              >
                Go to Dashboard
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
