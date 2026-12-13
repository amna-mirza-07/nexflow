import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowUpDown,
  CheckCircle2,
  ClipboardList,
  Clock,
  Eye,
  FolderKanban,
  PauseCircle,
  Pencil,
  Percent,
  Plus,
  RefreshCw,
  Search,
  Trash2,
} from 'lucide-react';
import { KpiCard } from '../components/KpiCard';
import {
  DashboardLayout,
  type ActiveNavSection,
} from '../layouts/DashboardLayout';
import { ConfirmDeleteModal } from '../modules/crm/ConfirmDeleteModal';
import { formatCurrency, formatInteger, formatShortDate } from '../modules/dashboard/formatters';
import {
  PROJECT_PRIORITY_BADGE,
  PROJECT_STATUSES,
  PROJECT_STATUS_BADGE,
} from '../modules/projects/projectConstants';
import { ProjectDetailDrawer } from '../modules/projects/ProjectDetailDrawer';
import { ProjectFormModal } from '../modules/projects/ProjectFormModal';
import {
  createProject,
  deleteProject,
  fetchCustomers,
  fetchLeads,
  fetchProjects,
  fetchProjectsOverview,
  updateProject,
} from '../services/api';
import type {
  Customer,
  Lead,
  Project,
  ProjectInput,
  ProjectsOverview,
} from '../types/api';

type ProjectSortOption =
  | 'created_at:desc'
  | 'deadline:asc'
  | 'deadline:desc'
  | 'progress_percentage:desc'
  | 'progress_percentage:asc';

const PAGE_SIZE = 10;

interface ProjectsPageProps {
  onNavigate: (section: ActiveNavSection) => void;
  openCreateOnMount?: boolean;
  onHandledInitialAction?: () => void;
}

export function ProjectsPage({
  onNavigate,
  openCreateOnMount = false,
  onHandledInitialAction,
}: ProjectsPageProps) {
  const [overview, setOverview] = useState<ProjectsOverview | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [totalProjectsCount, setTotalProjectsCount] = useState(0);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [wonLeads, setWonLeads] = useState<Lead[]>([]);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  // Filters & sorting
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [customerFilter, setCustomerFilter] = useState('');
  const [deadlineFilter, setDeadlineFilter] = useState('');
  const [sortOption, setSortOption] = useState<ProjectSortOption>('created_at:desc');
  const [page, setPage] = useState(1);

  // Modals & Drawers
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [viewingProjectId, setViewingProjectId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Project | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadAll = useCallback(
    (signal?: AbortSignal) => {
      const [sort_by, sort_dir] = sortOption.split(':');
      setIsLoading(true);
      setError(null);

      Promise.all([
        fetchProjectsOverview(signal),
        fetchProjects(
          {
            search,
            status: statusFilter,
            customer_id: customerFilter,
            deadline_filter: deadlineFilter,
            sort_by,
            sort_dir,
            page,
            per_page: PAGE_SIZE,
          },
          signal
        ),
        fetchCustomers({}, signal),
        fetchLeads({ status: 'Won' }, signal),
      ])
        .then(([ov, projRes, custRes, wonRes]) => {
          setOverview(ov);
          setProjects(projRes.data);
          setTotalProjectsCount(projRes.meta.total);
          setCustomers(custRes);
          setWonLeads(wonRes);
        })
        .catch((err: unknown) => {
          if (err instanceof DOMException && err.name === 'AbortError') return;
          setError(
            err instanceof Error
              ? err.message
              : 'Unable to load projects workspace.'
          );
        })
        .finally(() => {
          if (!signal?.aborted) setIsLoading(false);
        });
    },
    [search, statusFilter, customerFilter, deadlineFilter, sortOption, page]
  );

  useEffect(() => {
    const controller = new AbortController();
    loadAll(controller.signal);
    return () => controller.abort();
  }, [loadAll]);

  useEffect(() => {
    setPage(1);
  }, [search, statusFilter, customerFilter, deadlineFilter, sortOption]);

  useEffect(() => {
    if (openCreateOnMount) {
      setEditingProject(null);
      setModalOpen(true);
      onHandledInitialAction?.();
    }
  }, [openCreateOnMount, onHandledInitialAction]);

  const handleSaveProject = async (input: ProjectInput) => {
    if (editingProject) {
      await updateProject(editingProject.id, input);
    } else {
      await createProject(input);
    }
    loadAll();
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    setActionError(null);
    try {
      await deleteProject(deleteTarget.id);
      if (viewingProjectId === deleteTarget.id) {
        setViewingProjectId(null);
      }
      setDeleteTarget(null);
      loadAll();
    } catch (err: unknown) {
      setActionError(
        err instanceof Error ? err.message : 'Unable to delete project.'
      );
      setDeleteTarget(null);
    } finally {
      setIsDeleting(false);
    }
  };

  const totalPages = Math.max(1, Math.ceil(totalProjectsCount / PAGE_SIZE));
  const hasCompletion =
    overview?.overall_completion_percentage !== null &&
    overview?.overall_completion_percentage !== undefined;

  return (
    <DashboardLayout activeNav="projects" onNavigate={onNavigate}>
      <div className="space-y-6">
        {/* Header */}
        <section className="flex flex-col justify-between gap-4 rounded-xl border border-[#8B91A8]/20 bg-white p-6 shadow-xs md:flex-row md:items-center">
          <div>
            <h2 className="text-xl font-semibold tracking-tight text-[#101C35]">
              Project Management
            </h2>
            <p className="mt-1 text-sm text-[#8B91A8]">
              Track client deliverables, deadlines, budgets, and completion
              progress in one workspace.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => loadAll()}
              disabled={isLoading}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#8B91A8]/30 bg-white px-3 py-2 text-xs font-medium text-[#101C35] hover:bg-[#F5F7FB] disabled:opacity-60"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`}
              />
              Refresh
            </button>
            <button
              type="button"
              onClick={() => {
                setEditingProject(null);
                setModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#1D4ED8]"
            >
              <Plus className="h-3.5 w-3.5" />
              New Project
            </button>
          </div>
        </section>

        {/* Error Banner */}
        {(error || actionError) && (
          <section
            role="alert"
            className="flex flex-col justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-rose-900 sm:flex-row sm:items-center"
          >
            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
              <div>
                <h3 className="text-sm font-semibold">Projects notice</h3>
                <p className="mt-0.5 text-xs text-rose-700">
                  {error ?? actionError}
                </p>
              </div>
            </div>
            {error && (
              <button
                type="button"
                onClick={() => loadAll()}
                className="shrink-0 rounded-lg border border-rose-300 bg-white px-3 py-1.5 text-xs font-medium text-rose-800 hover:bg-rose-100"
              >
                Retry
              </button>
            )}
          </section>
        )}

        {/* A. Project Overview Metrics */}
        <section aria-label="Project Overview Metrics">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <KpiCard
              title="Total Projects"
              formattedValue={formatInteger(overview?.total_projects)}
              hasValue={overview !== null}
              description="All client and operational projects"
              icon={FolderKanban}
              accent="navy"
              isLoading={isLoading}
            />
            <KpiCard
              title="Active Projects"
              formattedValue={formatInteger(overview?.active_projects)}
              hasValue={overview !== null}
              description="Projects currently In Progress"
              icon={Clock}
              accent="blue"
              isLoading={isLoading}
            />
            <KpiCard
              title="In Planning"
              formattedValue={formatInteger(overview?.planning_projects)}
              hasValue={overview !== null}
              description="Projects scoped and preparing kickoff"
              icon={ClipboardList}
              accent="violet"
              isLoading={isLoading}
            />
            <KpiCard
              title="On Hold"
              formattedValue={formatInteger(overview?.on_hold_projects)}
              hasValue={overview !== null}
              description="Projects currently paused"
              icon={PauseCircle}
              accent="navy"
              isLoading={isLoading}
            />
            <KpiCard
              title="Completed Projects"
              formattedValue={formatInteger(overview?.completed_projects)}
              hasValue={overview !== null}
              description="Successfully delivered projects"
              icon={CheckCircle2}
              accent="cyan"
              isLoading={isLoading}
            />
            <KpiCard
              title="Delayed Projects"
              formattedValue={formatInteger(overview?.delayed_projects)}
              hasValue={overview !== null}
              description="Open projects past their deadline"
              icon={AlertCircle}
              accent="violet"
              isLoading={isLoading}
            />
            <div className="sm:col-span-2">
              <KpiCard
                title="Overall Project Completion"
                formattedValue={
                  hasCompletion
                    ? `${overview!.overall_completion_percentage!.toFixed(1)}%`
                    : '—'
                }
                hasValue={overview !== null && hasCompletion}
                description="Average progress across all recorded projects"
                icon={Percent}
                accent="blue"
                isLoading={isLoading}
                emptyLabel="No projects recorded yet"
              />
            </div>
          </div>
        </section>

        {/* B. Project Directory */}
        <section className="rounded-xl border border-[#8B91A8]/20 bg-white p-5 shadow-xs">
          <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#8B91A8]" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search projects by name, customer, or description..."
                className="w-full rounded-lg border border-[#8B91A8]/25 bg-[#F5F7FB] py-2 pl-9 pr-3 text-xs text-[#101C35] placeholder:text-[#8B91A8] focus:border-[#2563EB] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <select
                aria-label="Filter by project status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="rounded-lg border border-[#8B91A8]/25 bg-white px-3 py-2 text-xs text-[#101C35] focus:border-[#2563EB] focus:outline-none"
              >
                <option value="">All Statuses</option>
                {PROJECT_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter by customer"
                value={customerFilter}
                onChange={(e) => setCustomerFilter(e.target.value)}
                className="rounded-lg border border-[#8B91A8]/25 bg-white px-3 py-2 text-xs text-[#101C35] focus:border-[#2563EB] focus:outline-none"
              >
                <option value="">All Customers</option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.full_name}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter by deadline"
                value={deadlineFilter}
                onChange={(e) => setDeadlineFilter(e.target.value)}
                className="rounded-lg border border-[#8B91A8]/25 bg-white px-3 py-2 text-xs text-[#101C35] focus:border-[#2563EB] focus:outline-none"
              >
                <option value="">All Deadlines</option>
                <option value="delayed">Delayed / Overdue</option>
                <option value="this_month">Due This Month</option>
                <option value="next_30_days">Due Next 30 Days</option>
                <option value="no_date">No Deadline</option>
              </select>

              <div className="flex items-center gap-1.5 rounded-lg border border-[#8B91A8]/25 bg-white px-2.5 py-1.5">
                <ArrowUpDown className="h-3.5 w-3.5 text-[#8B91A8]" />
                <select
                  aria-label="Sort projects"
                  value={sortOption}
                  onChange={(e) =>
                    setSortOption(e.target.value as ProjectSortOption)
                  }
                  className="bg-transparent text-xs text-[#101C35] focus:outline-none"
                >
                  <option value="created_at:desc">Newest First</option>
                  <option value="deadline:asc">Deadline: Soonest</option>
                  <option value="deadline:desc">Deadline: Latest</option>
                  <option value="progress_percentage:desc">
                    Progress: High to Low
                  </option>
                  <option value="progress_percentage:asc">
                    Progress: Low to High
                  </option>
                </select>
              </div>
            </div>
          </div>

          {isLoading ? (
            <div className="mt-5 space-y-3">
              {[1, 2, 3, 4].map((row) => (
                <div
                  key={row}
                  className="h-12 animate-pulse rounded-lg bg-[#F5F7FB]"
                />
              ))}
            </div>
          ) : projects.length === 0 ? (
            <div className="mt-6 flex flex-col items-center justify-center rounded-xl border border-dashed border-[#8B91A8]/30 bg-[#F5F7FB]/50 px-6 py-12 text-center">
              <FolderKanban className="h-8 w-8 text-[#2563EB]" />
              <h3 className="mt-3 text-sm font-semibold text-[#101C35]">
                {(overview?.total_projects ?? 0) === 0
                  ? 'No projects created yet'
                  : 'No matching projects found'}
              </h3>
              <p className="mt-1 max-w-md text-xs text-[#8B91A8]">
                {(overview?.total_projects ?? 0) === 0
                  ? customers.length === 0
                    ? 'Add a customer in CRM first, or create a project directly from a Won opportunity.'
                    : 'Create your first project to track deadlines, budgets, and client delivery progress.'
                  : 'Try clearing or adjusting your search and filter selections.'}
              </p>
              {(overview?.total_projects ?? 0) === 0 && customers.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingProject(null);
                    setModalOpen(true);
                  }}
                  className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-medium text-white hover:bg-[#1D4ED8]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Create First Project
                </button>
              )}
            </div>
          ) : (
            <>
              <div className="mt-5 overflow-x-auto">
                <table className="w-full min-w-[920px] text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#8B91A8]/15 text-[#8B91A8]">
                      <th className="pb-3 font-medium">Project</th>
                      <th className="pb-3 font-medium">Customer / Company</th>
                      <th className="pb-3 font-medium">Status</th>
                      <th className="pb-3 font-medium">Priority</th>
                      <th className="pb-3 font-medium">Start Date</th>
                      <th className="pb-3 font-medium">Deadline</th>
                      <th className="pb-3 font-medium">Budget</th>
                      <th className="pb-3 font-medium">Progress</th>
                      <th className="pb-3 text-right font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#8B91A8]/10">
                    {projects.map((project) => (
                      <tr
                        key={project.id}
                        className="transition-colors hover:bg-[#F5F7FB]/70"
                      >
                        <td className="py-3 pr-3 font-medium text-[#101C35]">
                          <button
                            type="button"
                            onClick={() => setViewingProjectId(project.id)}
                            className="text-left hover:text-[#2563EB] hover:underline"
                          >
                            {project.name}
                          </button>
                          {project.is_delayed && (
                            <span className="ml-2 inline-flex items-center rounded bg-rose-50 px-1.5 py-0.5 text-[10px] font-semibold text-rose-700">
                              Delayed
                            </span>
                          )}
                        </td>
                        <td className="py-3 pr-3">
                          <p className="font-medium text-[#101C35]">
                            {project.customer_name || '—'}
                          </p>
                          {project.company_name && (
                            <p className="text-[11px] text-[#8B91A8]">
                              {project.company_name}
                            </p>
                          )}
                        </td>
                        <td className="py-3 pr-3">
                          <span
                            className={`inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${PROJECT_STATUS_BADGE[project.status]}`}
                          >
                            {project.status}
                          </span>
                        </td>
                        <td className="py-3 pr-3">
                          <span
                            className={`inline-block rounded-full border px-2 py-0.5 text-[11px] font-medium ${PROJECT_PRIORITY_BADGE[project.priority]}`}
                          >
                            {project.priority}
                          </span>
                        </td>
                        <td className="py-3 pr-3 text-[#8B91A8]">
                          {formatShortDate(project.start_date)}
                        </td>
                        <td
                          className={`py-3 pr-3 ${
                            project.is_delayed
                              ? 'font-medium text-rose-600'
                              : 'text-[#8B91A8]'
                          }`}
                        >
                          {formatShortDate(project.deadline)}
                        </td>
                        <td className="py-3 pr-3 font-medium text-[#101C35] tabular-nums">
                          {project.budget !== null
                            ? formatCurrency(project.budget)
                            : '—'}
                        </td>
                        <td className="py-3 pr-3">
                          <div className="flex items-center gap-2">
                            <div className="h-1.5 w-16 overflow-hidden rounded-full bg-[#F5F7FB]">
                              <div
                                className="h-full rounded-full bg-[#2563EB]"
                                style={{
                                  width: `${project.progress_percentage}%`,
                                }}
                              />
                            </div>
                            <span className="text-[11px] font-medium text-[#101C35] tabular-nums">
                              {project.progress_percentage}%
                            </span>
                          </div>
                        </td>
                        <td className="py-3 text-right">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => setViewingProjectId(project.id)}
                              title="View project details"
                              aria-label={`View ${project.name}`}
                              className="rounded-lg p-1.5 text-[#8B91A8] hover:bg-[#2563EB]/10 hover:text-[#2563EB]"
                            >
                              <Eye className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setEditingProject(project);
                                setModalOpen(true);
                              }}
                              title="Edit project"
                              aria-label={`Edit ${project.name}`}
                              className="rounded-lg p-1.5 text-[#8B91A8] hover:bg-[#F5F7FB] hover:text-[#101C35]"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(project)}
                              title="Delete project"
                              aria-label={`Delete ${project.name}`}
                              className="rounded-lg p-1.5 text-[#8B91A8] hover:bg-rose-50 hover:text-rose-600"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {totalPages > 1 && (
                <div className="mt-4 flex items-center justify-between border-t border-[#8B91A8]/15 pt-3 text-xs text-[#8B91A8]">
                  <span>
                    Page {page} of {totalPages} ({totalProjectsCount} projects)
                  </span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      disabled={page <= 1}
                      onClick={() => setPage((p) => p - 1)}
                      className="rounded-lg border border-[#8B91A8]/25 px-3 py-1 text-[#101C35] disabled:opacity-50"
                    >
                      Previous
                    </button>
                    <button
                      type="button"
                      disabled={page >= totalPages}
                      onClick={() => setPage((p) => p + 1)}
                      className="rounded-lg border border-[#8B91A8]/25 px-3 py-1 text-[#101C35] disabled:opacity-50"
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </section>
      </div>

      {/* Create / Edit Modal */}
      <ProjectFormModal
        isOpen={modalOpen}
        initialProject={editingProject}
        customers={customers}
        wonLeads={wonLeads}
        onSubmit={handleSaveProject}
        onClose={() => {
          setModalOpen(false);
          setEditingProject(null);
        }}
      />

      {/* Detail Drawer */}
      <ProjectDetailDrawer
        projectId={viewingProjectId}
        onClose={() => setViewingProjectId(null)}
        onEdit={(proj) => {
          setEditingProject(proj);
          setModalOpen(true);
        }}
        onDataChanged={() => loadAll()}
      />

      {/* Delete Confirmation */}
      <ConfirmDeleteModal
        isOpen={deleteTarget !== null}
        title="Delete Project"
        description={`Are you sure you want to delete "${deleteTarget?.name ?? ''}"? This action cannot be undone.`}
        isDeleting={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </DashboardLayout>
  );
}
