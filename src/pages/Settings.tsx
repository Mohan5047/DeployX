import { Check, Moon, Save, Sun } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { useApp } from '../context/AppContext';
import type { WorkspaceSettings } from '../data/mockData';

export function Settings() {
  const { theme, setTheme, settings, saveSettings } = useApp();

  const [draft, setDraft] = useState<Partial<WorkspaceSettings>>({});
  const [savedBanner, setSavedBanner] = useState(false);

  const workspaceName = draft.workspaceName ?? settings.workspaceName;
  const adminEmail = draft.adminEmail ?? settings.adminEmail;
  const defaultRegion = draft.defaultRegion ?? settings.defaultRegion;
  const autoTls = draft.autoTls ?? settings.autoTls;
  const deployAlerts = draft.deployAlerts ?? settings.deployAlerts;

  const setWorkspaceName = (value: string) =>
    setDraft((prev) => ({ ...prev, workspaceName: value }));
  const setAdminEmail = (value: string) =>
    setDraft((prev) => ({ ...prev, adminEmail: value }));
  const setDefaultRegion = (value: string) =>
    setDraft((prev) => ({ ...prev, defaultRegion: value }));
  const setAutoTls = (value: boolean) =>
    setDraft((prev) => ({ ...prev, autoTls: value }));
  const setDeployAlerts = (value: boolean) =>
    setDraft((prev) => ({ ...prev, deployAlerts: value }));

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    saveSettings({
      workspaceName,
      adminEmail,
      defaultRegion,
      autoTls,
      deployAlerts,
    });
    setDraft({});
    setSavedBanner(true);
    window.setTimeout(() => setSavedBanner(false), 2500);
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Settings
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Configure appearance, default AWS deployment regions, and notification preferences.
        </p>
      </div>

      {savedBanner && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-400">
          <Check className="h-4 w-4" />
          Workspace preferences saved locally.
        </div>
      )}

      {/* Appearance Card */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-base font-semibold text-slate-900 dark:text-white">
          Theme Preference
        </h2>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Switch between light and dark mode across the CloudDeploy console.
        </p>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => setTheme('light')}
            className={`flex items-center gap-3 rounded-xl border p-4 text-left transition-colors ${
              theme === 'light'
                ? 'border-indigo-600 bg-indigo-50/50 dark:bg-indigo-500/10'
                : 'border-slate-200 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800'
            }`}
          >
            <Sun className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                Light Mode
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Clean white and light-grey SaaS surface
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setTheme('dark')}
            className={`flex items-center gap-3 rounded-xl border p-4 text-left transition-colors ${
              theme === 'dark'
                ? 'border-indigo-600 bg-indigo-50/50 dark:bg-indigo-500/10'
                : 'border-slate-200 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800'
            }`}
          >
            <Moon className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                Dark Mode
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Low-glare slate palette for night operations
              </p>
            </div>
          </button>
        </div>
      </section>

      {/* Workspace Form */}
      <form
        onSubmit={handleSave}
        className="space-y-5 rounded-xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900"
      >
        <h2 className="text-base font-semibold text-slate-900 dark:text-white">
          Workspace & Deployment Defaults
        </h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="workspace-name"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Workspace Name
            </label>
            <input
              id="workspace-name"
              type="text"
              value={workspaceName}
              onChange={(e) => setWorkspaceName(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>

          <div>
            <label
              htmlFor="admin-email"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Operator Email
            </label>
            <input
              id="admin-email"
              type="email"
              value={adminEmail}
              onChange={(e) => setAdminEmail(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="default-region"
            className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
          >
            Default AWS EC2 Region
          </label>
          <select
            id="default-region"
            value={defaultRegion}
            onChange={(e) => setDefaultRegion(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          >
            <option value="us-east-1">us-east-1 (N. Virginia)</option>
            <option value="eu-west-1">eu-west-1 (Ireland)</option>
            <option value="us-west-2">us-west-2 (Oregon)</option>
            <option value="ap-south-1">ap-south-1 (Mumbai)</option>
          </select>
        </div>

        <div className="space-y-3 border-t border-slate-100 pt-4 dark:border-slate-800">
          <label className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-slate-900 dark:text-white">
                Automatic Nginx TLS Provisioning
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Request Let’s Encrypt certificates when binding new domains
              </p>
            </div>
            <input
              type="checkbox"
              checked={autoTls}
              onChange={(e) => setAutoTls(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
          </label>

          <label className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-slate-900 dark:text-white">
                Deployment Status Alerts
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Notify console header when a container or pipeline fails
              </p>
            </div>
            <input
              type="checkbox"
              checked={deployAlerts}
              onChange={(e) => setDeployAlerts(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
          </label>
        </div>

        <div className="flex justify-end border-t border-slate-100 pt-4 dark:border-slate-800">
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-indigo-700"
          >
            <Save className="h-4 w-4" />
            Save Settings
          </button>
        </div>
      </form>
    </div>
  );
}
