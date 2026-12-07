import {
  ExternalLink,
  FolderGit2,
  GitBranch,
  Globe,
  Play,
  Plus,
  Rocket,
  Server,
  Square,
  X,
} from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { ProjectCard } from '../components/ProjectCard';
import { StatusBadge } from '../components/StatusBadge';
import { useApp } from '../context/AppContext';
import type { Project, ProjectStatus } from '../data/mockData';

const statusFilters: Array<'All' | ProjectStatus> = [
  'All',
  'Running',
  'Deploying',
  'Stopped',
  'Failed',
];

const availableStacks = [
  'Docker',
  'AWS EC2',
  'Nginx',
  'Ubuntu 24.04',
  'React',
  'Node.js',
  'Python',
  'Go',
];

export function Projects() {
  const {
    projects,
    searchQuery,
    addProject,
    toggleProjectStatus,
    triggerDeployment,
  } = useApp();

  const [statusFilter, setStatusFilter] = useState<'All' | ProjectStatus>('All');
  const [createOpen, setCreateOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  // Create Project form state
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [region, setRegion] = useState('us-east-1');
  const [repo, setRepo] = useState('');
  const [port, setPort] = useState('3000');
  const [selectedStacks, setSelectedStacks] = useState<string[]>([
    'Docker',
    'AWS EC2',
    'Nginx',
  ]);
  const [formError, setFormError] = useState('');

  const query = searchQuery.trim().toLowerCase();
  const filteredProjects = projects.filter((project) => {
    const matchesStatus = statusFilter === 'All' || project.status === statusFilter;
    const matchesQuery =
      !query ||
      project.name.toLowerCase().includes(query) ||
      project.description.toLowerCase().includes(query) ||
      project.stack.some((s) => s.toLowerCase().includes(query));
    return matchesStatus && matchesQuery;
  });

  const activeSelectedProject = selectedProject
    ? projects.find((p) => p.id === selectedProject.id) ?? selectedProject
    : null;

  const toggleStackOption = (tech: string) => {
    setSelectedStacks((prev) =>
      prev.includes(tech) ? prev.filter((item) => item !== tech) : [...prev, tech],
    );
  };

  const handleCreateSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setFormError('Project name is required.');
      return;
    }

    addProject({
      name,
      description,
      stack: selectedStacks,
      region,
      repo,
      port: Number(port) || 3000,
    });

    setName('');
    setDescription('');
    setRegion('us-east-1');
    setRepo('');
    setPort('3000');
    setSelectedStacks(['Docker', 'AWS EC2', 'Nginx']);
    setFormError('');
    setCreateOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Projects
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Manage containerized web applications, domains, and deployment targets.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-indigo-700"
        >
          <Plus className="h-4 w-4" />
          Create Project
        </button>
      </div>

      {/* Filter Pills */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {statusFilters.map((filter) => {
            const active = statusFilter === filter;
            return (
              <button
                key={filter}
                type="button"
                onClick={() => setStatusFilter(filter)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                {filter}
              </button>
            );
          })}
        </div>

        <span className="text-xs text-slate-500 dark:text-slate-400">
          Showing {filteredProjects.length} of {projects.length} projects
        </span>
      </div>

      {/* Projects Grid */}
      {filteredProjects.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center dark:border-slate-700 dark:bg-slate-900">
          <FolderGit2 className="mx-auto h-10 w-10 text-slate-400" />
          <h3 className="mt-3 text-sm font-semibold text-slate-900 dark:text-white">
            No matching projects
          </h3>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Try clearing your search filter or create a new CloudDeploy project.
          </p>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filteredProjects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              onViewProject={(item) => setSelectedProject(item)}
            />
          ))}
        </div>
      )}

      {/* Create Project Modal */}
      {createOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="create-project-title"
        >
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-700 dark:bg-slate-900">
            <div className="flex items-start justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
              <div>
                <h2
                  id="create-project-title"
                  className="text-lg font-semibold text-slate-900 dark:text-white"
                >
                  Create New Project
                </h2>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  Configure a Dockerized workload for AWS EC2 & Nginx routing.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                aria-label="Close create project modal"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="mt-5 space-y-4">
              {formError && (
                <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-400">
                  {formError}
                </div>
              )}

              <div>
                <label
                  htmlFor="project-name"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Project Name *
                </label>
                <input
                  id="project-name"
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (formError) setFormError('');
                  }}
                  placeholder="e.g. billing-portal-web"
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>

              <div>
                <label
                  htmlFor="project-desc"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Description
                </label>
                <textarea
                  id="project-desc"
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Short summary of the service and Nginx proxy role..."
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="project-region"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                  >
                    AWS Region
                  </label>
                  <select
                    id="project-region"
                    value={region}
                    onChange={(e) => setRegion(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  >
                    <option value="us-east-1">us-east-1 (N. Virginia)</option>
                    <option value="eu-west-1">eu-west-1 (Ireland)</option>
                    <option value="us-west-2">us-west-2 (Oregon)</option>
                    <option value="ap-south-1">ap-south-1 (Mumbai)</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="project-port"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                  >
                    Container Port
                  </label>
                  <input
                    id="project-port"
                    type="number"
                    min={80}
                    max={65535}
                    value={port}
                    onChange={(e) => setPort(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="project-repo"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Git Repository
                </label>
                <input
                  id="project-repo"
                  type="text"
                  value={repo}
                  onChange={(e) => setRepo(e.target.value)}
                  placeholder="github.com/Mohan5047/my-service"
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>

              <div>
                <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Technology Stack
                </span>
                <div className="mt-2 flex flex-wrap gap-2">
                  {availableStacks.map((tech) => {
                    const checked = selectedStacks.includes(tech);
                    return (
                      <button
                        key={tech}
                        type="button"
                        onClick={() => toggleStackOption(tech)}
                        className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                          checked
                            ? 'bg-indigo-600 text-white'
                            : 'border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                        }`}
                      >
                        {tech}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-indigo-700"
                >
                  Create & Deploy
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Project Details Modal */}
      {activeSelectedProject && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="view-project-title"
        >
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-700 dark:bg-slate-900">
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4 dark:border-slate-800">
              <div>
                <div className="flex items-center gap-2.5">
                  <h2
                    id="view-project-title"
                    className="text-lg font-semibold text-slate-900 dark:text-white"
                  >
                    {activeSelectedProject.name}
                  </h2>
                  <StatusBadge status={activeSelectedProject.status} />
                </div>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Updated {activeSelectedProject.lastUpdated}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                aria-label="Close project details"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 space-y-4 text-sm">
              <p className="leading-relaxed text-slate-600 dark:text-slate-300">
                {activeSelectedProject.description}
              </p>

              <div className="grid gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs dark:border-slate-800 dark:bg-slate-950/60">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                    <Globe className="h-3.5 w-3.5" /> Domain
                  </span>
                  <span className="inline-flex items-center gap-1 font-medium text-indigo-600 dark:text-indigo-400">
                    {activeSelectedProject.domain}
                    <ExternalLink className="h-3 w-3" />
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                    <GitBranch className="h-3.5 w-3.5" /> Repository
                  </span>
                  <span className="font-mono text-slate-700 dark:text-slate-200">
                    {activeSelectedProject.repo}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                    <Server className="h-3.5 w-3.5" /> AWS Region & Port
                  </span>
                  <span className="font-mono text-slate-700 dark:text-slate-200">
                    {activeSelectedProject.region} • :{activeSelectedProject.port}
                  </span>
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Stack Components
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {activeSelectedProject.stack.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
              <button
                type="button"
                onClick={() => toggleProjectStatus(activeSelectedProject.id)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                {activeSelectedProject.status === 'Running' ? (
                  <>
                    <Square className="h-3.5 w-3.5" />
                    Stop Service
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5" />
                    Start Service
                  </>
                )}
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    triggerDeployment(activeSelectedProject, 'Production');
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
                >
                  <Rocket className="h-3.5 w-3.5" />
                  Redeploy Now
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
