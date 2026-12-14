import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Copy,
  Database,
  Edit3,
  History,
  Layers,
  Play,
  Plus,
  Power,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldCheck,
  Sparkles,
  Trash2,
  Workflow,
  XCircle,
} from 'lucide-react';
import { KpiCard } from '../components/KpiCard';
import {
  DashboardLayout,
  type ActiveNavSection,
} from '../layouts/DashboardLayout';
import { ManualRunModal } from '../modules/automation/ManualRunModal';
import { WorkflowBuilderModal } from '../modules/automation/WorkflowBuilderModal';
import { formatInteger } from '../modules/dashboard/formatters';
import {
  checkDueFollowUps,
  confirmAutomationExecution,
  createWorkflow,
  deleteWorkflow,
  duplicateWorkflow,
  fetchAutomationExecutions,
  fetchAutomationOverview,
  fetchAutomationTemplates,
  fetchWorkflows,
  retryAutomationExecution,
  runWorkflowManually,
  updateWorkflow,
  updateWorkflowStatus,
} from '../services/api';
import type {
  AutomationExecution,
  AutomationOverviewResponse,
  AutomationTemplate,
  AutomationTemplatesResponse,
  AutomationWorkflow,
  AutomationWorkflowInput,
  ExecutionStatus,
  WorkflowStatus,
} from '../types/api';

interface WorkflowAutomationPageProps {
  onNavigate: (section: ActiveNavSection) => void;
}

type AutomationTab = 'workflows' | 'templates' | 'executions';

const STATUS_BADGES: Record<WorkflowStatus, string> = {
  Active: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  Inactive: 'border-slate-200 bg-slate-100 text-slate-600',
  Draft: 'border-amber-200 bg-amber-50 text-amber-800',
};

const EXEC_STATUS_BADGES: Record<ExecutionStatus, string> = {
  Success: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  Failed: 'border-rose-200 bg-rose-50 text-rose-700',
  Skipped: 'border-slate-200 bg-slate-100 text-slate-600',
  'Pending Confirmation': 'border-amber-200 bg-amber-50 text-amber-800',
};

function formatDateTime(iso: string | null): string {
  if (!iso) return '—';
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return iso;
  return parsed.toLocaleString([], {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function WorkflowAutomationPage({
  onNavigate,
}: WorkflowAutomationPageProps) {
  const [overview, setOverview] = useState<AutomationOverviewResponse | null>(null);
  const [templatesMeta, setTemplatesMeta] =
    useState<AutomationTemplatesResponse | null>(null);
  const [workflows, setWorkflows] = useState<AutomationWorkflow[]>([]);
  const [executions, setExecutions] = useState<AutomationExecution[]>([]);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [bannerSuccess, setBannerSuccess] = useState<string | null>(null);
  const [bannerError, setBannerError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<AutomationTab>('workflows');
  const [statusFilter, setStatusFilter] = useState('');
  const [triggerFilter, setTriggerFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [execStatusFilter, setExecStatusFilter] = useState('');

  const [builderOpen, setBuilderOpen] = useState(false);
  const [editingWorkflow, setEditingWorkflow] =
    useState<AutomationWorkflow | null>(null);
  const [templateDraft, setTemplateDraft] =
    useState<Partial<AutomationWorkflowInput> | null>(null);
  const [manualRunWorkflow, setManualRunWorkflow] =
    useState<AutomationWorkflow | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [checkingDue, setCheckingDue] = useState(false);

  const loadAll = useCallback(async (signal?: AbortSignal) => {
    setIsLoading(true);
    setError(null);
    try {
      const [ov, tpl, wfs, exs] = await Promise.all([
        fetchAutomationOverview(signal),
        fetchAutomationTemplates(signal),
        fetchWorkflows({}, signal),
        fetchAutomationExecutions({ per_page: 50 }, signal),
      ]);
      if (signal?.aborted) return;
      setOverview(ov);
      setTemplatesMeta(tpl);
      setWorkflows(wfs.data);
      setExecutions(exs.data);
    } catch (err) {
      if (signal?.aborted) return;
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load Workflow Automation.'
      );
    } finally {
      if (!signal?.aborted) {
        setIsLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void loadAll(controller.signal);
    return () => controller.abort();
  }, [loadAll]);

  const handleSaveWorkflow = async (
    payload: AutomationWorkflowInput,
    workflowId?: string
  ) => {
    setBannerError(null);
    setBannerSuccess(null);
    if (workflowId) {
      const updated = await updateWorkflow(workflowId, payload);
      setBannerSuccess(`Updated workflow '${updated.name}'.`);
    } else {
      const created = await createWorkflow(payload);
      setBannerSuccess(`Created workflow '${created.name}' (${created.status}).`);
    }
    await loadAll();
  };

  const handleToggleStatus = async (wf: AutomationWorkflow) => {
    setBusyId(wf.id);
    setBannerError(null);
    setBannerSuccess(null);
    const nextStatus: WorkflowStatus =
      wf.status === 'Active' ? 'Inactive' : 'Active';
    try {
      await updateWorkflowStatus(wf.id, nextStatus);
      setBannerSuccess(`Workflow '${wf.name}' is now ${nextStatus}.`);
      await loadAll();
    } catch (err) {
      setBannerError(
        err instanceof Error ? err.message : 'Unable to change workflow status.'
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleDuplicate = async (wf: AutomationWorkflow) => {
    setBusyId(wf.id);
    setBannerError(null);
    setBannerSuccess(null);
    try {
      const copy = await duplicateWorkflow(wf.id);
      setBannerSuccess(`Duplicated workflow as '${copy.name}' (Draft).`);
      await loadAll();
    } catch (err) {
      setBannerError(
        err instanceof Error ? err.message : 'Unable to duplicate workflow.'
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (wf: AutomationWorkflow) => {
    setBusyId(wf.id);
    setBannerError(null);
    setBannerSuccess(null);
    try {
      await deleteWorkflow(wf.id);
      setDeletingId(null);
      setBannerSuccess(`Deleted workflow '${wf.name}'.`);
      await loadAll();
    } catch (err) {
      setBannerError(
        err instanceof Error ? err.message : 'Unable to delete workflow.'
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleManualExecute = async (
    workflowId: string,
    payload: Record<string, unknown>,
    confirmed: boolean
  ) => {
    setBannerError(null);
    setBannerSuccess(null);
    const exec = await runWorkflowManually(workflowId, { payload, confirmed });
    setBannerSuccess(
      `Executed '${exec.workflow_name}' — status: ${exec.status}.`
    );
    setActiveTab('executions');
    await loadAll();
  };

  const handleCheckDue = async () => {
    setCheckingDue(true);
    setBannerError(null);
    setBannerSuccess(null);
    try {
      const res = await checkDueFollowUps();
      setBannerSuccess(
        `Checked ${res.due_follow_ups_checked} due follow-up(s); triggered ${res.executions_created} workflow execution(s).`
      );
      await loadAll();
    } catch (err) {
      setBannerError(
        err instanceof Error ? err.message : 'Due follow-up scan failed.'
      );
    } finally {
      setCheckingDue(false);
    }
  };

  const handleRetryExecution = async (exec: AutomationExecution) => {
    setBusyId(exec.id);
    setBannerError(null);
    setBannerSuccess(null);
    try {
      const retried = await retryAutomationExecution(exec.id);
      setBannerSuccess(
        `Retried '${exec.workflow_name}' — result: ${retried.status}.`
      );
      await loadAll();
    } catch (err) {
      setBannerError(
        err instanceof Error ? err.message : 'Retry failed.'
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleConfirmExecution = async (exec: AutomationExecution) => {
    setBusyId(exec.id);
    setBannerError(null);
    setBannerSuccess(null);
    try {
      const confirmed = await confirmAutomationExecution(exec.id);
      setBannerSuccess(
        `Confirmed '${exec.workflow_name}' — result: ${confirmed.status}.`
      );
      await loadAll();
    } catch (err) {
      setBannerError(
        err instanceof Error ? err.message : 'Confirmation failed.'
      );
    } finally {
      setBusyId(null);
    }
  };

  const openFromTemplate = (tpl: AutomationTemplate) => {
    setEditingWorkflow(null);
    setTemplateDraft({
      name: tpl.name,
      description: tpl.description,
      trigger_event: tpl.trigger_event,
      trigger_config: tpl.trigger_config,
      conditions: tpl.conditions,
      actions: tpl.actions,
      else_actions: tpl.else_actions,
      template_key: tpl.key,
      requires_confirmation: tpl.requires_confirmation,
    });
    setBuilderOpen(true);
  };

  const openBlankBuilder = () => {
    setEditingWorkflow(null);
    setTemplateDraft(null);
    setBuilderOpen(true);
  };

  const openEditBuilder = (wf: AutomationWorkflow) => {
    setTemplateDraft(null);
    setEditingWorkflow(wf);
    setBuilderOpen(true);
  };

  const filteredWorkflows = workflows.filter((wf) => {
    if (statusFilter && wf.status !== statusFilter) return false;
    if (triggerFilter && wf.trigger_event !== triggerFilter) return false;
    if (searchQuery.trim()) {
      const term = searchQuery.trim().toLowerCase();
      if (
        !`${wf.name} ${wf.description}`.toLowerCase().includes(term)
      ) {
        return false;
      }
    }
    return true;
  });

  const filteredExecutions = executions.filter((ex) => {
    if (execStatusFilter && ex.status !== execStatusFilter) return false;
    return true;
  });

  const triggerLabel = (id: string) =>
    templatesMeta?.triggers.find((t) => t.id === id)?.label ?? id;

  return (
    <DashboardLayout activeNav="automation" onNavigate={onNavigate}>
      <div className="space-y-6">
        {/* Header Bar */}
        <section className="flex flex-col justify-between gap-4 rounded-2xl border border-[#8B91A8]/20 bg-white p-6 shadow-xs md:flex-row md:items-center">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-[#2563EB]/10 px-3 py-1 text-xs font-medium text-[#2563EB]">
              <Workflow className="h-3.5 w-3.5" aria-hidden="true" />
              Trigger · Condition · Action Engine
            </div>
            <h2 className="mt-2.5 text-xl font-semibold text-[#101C35]">
              Automate Repetitive Business Operations
            </h2>
            <p className="mt-1 text-sm text-[#64748B]">
              Connect CRM, Sales Pipeline, Projects, Tasks, and Finance with
              guarded IF/ELSE workflows and full execution logs.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              disabled={checkingDue || !overview?.persistence_ready}
              onClick={() => void handleCheckDue()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-[#101C35] transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Clock className="h-4 w-4 text-[#22C7D6]" />
              {checkingDue ? 'Checking Due...' : 'Check Due Follow-Ups'}
            </button>
            <button
              type="button"
              disabled={!templatesMeta}
              onClick={openBlankBuilder}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#2563EB] px-4 py-2.5 text-sm font-medium text-white shadow-xs transition hover:bg-blue-700 disabled:opacity-50"
            >
              <Plus className="h-4 w-4" />
              New Workflow
            </button>
          </div>
        </section>

        {/* Feedback Banners */}
        {error && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-5 py-4 text-sm text-rose-800">
            <div className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 shrink-0" />
              <span>{error}</span>
            </div>
            <button
              type="button"
              onClick={() => void loadAll()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-white px-3 py-1.5 text-xs font-medium text-rose-700"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Retry
            </button>
          </div>
        )}

        {bannerSuccess && (
          <div className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{bannerSuccess}</span>
            </div>
            <button
              type="button"
              onClick={() => setBannerSuccess(null)}
              className="text-xs font-medium underline"
            >
              Dismiss
            </button>
          </div>
        )}

        {bannerError && (
          <div className="flex items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
            <div className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{bannerError}</span>
            </div>
            <button
              type="button"
              onClick={() => setBannerError(null)}
              className="text-xs font-medium underline"
            >
              Dismiss
            </button>
          </div>
        )}

        {!isLoading && overview && !overview.persistence_ready && (
          <div className="flex flex-wrap items-start justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm text-amber-900">
            <div className="flex items-start gap-3">
              <Database className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
              <div>
                <p className="font-semibold">
                  Automation database tables not created yet
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-amber-800">
                  Execute{' '}
                  <code className="rounded bg-amber-100 px-1.5 py-0.5">
                    supabase/migrations/0007_automation_schema.sql
                  </code>{' '}
                  in your Supabase SQL Editor (or wait a few seconds for the API
                  schema cache to reload), then re-check.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => void loadAll()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-xs font-semibold text-amber-900 hover:bg-amber-100"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Re-check
            </button>
          </div>
        )}

        {/* KPI Cards */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <KpiCard
            title="Total Workflows"
            formattedValue={
              overview ? formatInteger(overview.summary.total_workflows) : '—'
            }
            hasValue={Boolean(overview)}
            description={`${overview?.summary.draft_workflows ?? 0} saved as draft`}
            icon={Workflow}
            accent="blue"
            isLoading={isLoading}
          />
          <KpiCard
            title="Active / Inactive"
            formattedValue={
              overview
                ? `${overview.summary.active_workflows} / ${overview.summary.inactive_workflows}`
                : '—'
            }
            hasValue={Boolean(overview)}
            description="Enabled vs. paused rules"
            icon={Power}
            accent="cyan"
            isLoading={isLoading}
          />
          <KpiCard
            title="Successful Executions"
            formattedValue={
              overview
                ? formatInteger(overview.summary.successful_executions)
                : '—'
            }
            hasValue={Boolean(overview)}
            description={`${overview?.summary.total_executions ?? 0} total runs logged`}
            icon={CheckCircle2}
            accent="violet"
            isLoading={isLoading}
          />
          <KpiCard
            title="Failed Executions"
            formattedValue={
              overview ? formatInteger(overview.summary.failed_executions) : '—'
            }
            hasValue={Boolean(overview)}
            description={`${overview?.summary.pending_confirmations ?? 0} pending confirmation`}
            icon={XCircle}
            accent="navy"
            isLoading={isLoading}
          />
        </section>

        {/* Navigation Tabs */}
        <section className="space-y-4">
          <div className="flex flex-col gap-3 rounded-2xl border border-[#8B91A8]/20 bg-white p-4 shadow-xs lg:flex-row lg:items-center lg:justify-between">
            <div className="inline-flex rounded-xl bg-[#F5F7FB] p-1">
              <button
                type="button"
                onClick={() => setActiveTab('workflows')}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                  activeTab === 'workflows'
                    ? 'bg-white text-[#101C35] shadow-2xs'
                    : 'text-[#64748B] hover:text-[#101C35]'
                }`}
              >
                Workflows ({workflows.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('templates')}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                  activeTab === 'templates'
                    ? 'bg-white text-[#101C35] shadow-2xs'
                    : 'text-[#64748B] hover:text-[#101C35]'
                }`}
              >
                Templates ({templatesMeta?.templates.length ?? 0})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('executions')}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                  activeTab === 'executions'
                    ? 'bg-white text-[#101C35] shadow-2xs'
                    : 'text-[#64748B] hover:text-[#101C35]'
                }`}
              >
                Execution History ({executions.length})
              </button>
            </div>

            {activeTab === 'workflows' && (
              <div className="flex flex-wrap items-center gap-2.5">
                <div className="relative flex-1 sm:w-52 sm:flex-none">
                  <Search
                    className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#8B91A8]"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search workflows..."
                    className="w-full rounded-xl border border-slate-200 bg-[#F5F7FB]/70 py-1.5 pl-8 pr-3 text-xs text-[#101C35] focus:border-[#2563EB] focus:bg-white focus:outline-none"
                  />
                </div>

                <select
                  aria-label="Filter by status"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-[#101C35]"
                >
                  <option value="">All Statuses</option>
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                  <option value="Draft">Draft</option>
                </select>

                <select
                  aria-label="Filter by trigger"
                  value={triggerFilter}
                  onChange={(e) => setTriggerFilter(e.target.value)}
                  className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-[#101C35]"
                >
                  <option value="">All Triggers</option>
                  {templatesMeta?.triggers.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {activeTab === 'executions' && (
              <div className="flex items-center gap-2.5">
                <select
                  aria-label="Filter executions by status"
                  value={execStatusFilter}
                  onChange={(e) => setExecStatusFilter(e.target.value)}
                  className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-[#101C35]"
                >
                  <option value="">All Outcomes</option>
                  <option value="Success">Success</option>
                  <option value="Failed">Failed</option>
                  <option value="Skipped">Skipped</option>
                  <option value="Pending Confirmation">Pending Confirmation</option>
                </select>
              </div>
            )}
          </div>

          {/* Tab 1: Workflows */}
          {activeTab === 'workflows' &&
            (isLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="h-32 animate-pulse rounded-2xl bg-white"
                  />
                ))}
              </div>
            ) : filteredWorkflows.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#8B91A8]/30 bg-white px-6 py-12 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#2563EB]/10 text-[#2563EB]">
                  <Workflow className="h-6 w-6" />
                </div>
                <h3 className="mt-3 text-base font-semibold text-[#101C35]">
                  No workflows configured yet
                </h3>
                <p className="mt-1 max-w-md text-xs text-[#64748B]">
                  Start from a ready-made NexFlow template or build a custom
                  trigger-condition-action automation from scratch.
                </p>
                <div className="mt-4 flex flex-wrap justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setActiveTab('templates')}
                    className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-[#101C35] hover:bg-slate-50"
                  >
                    Browse Templates
                  </button>
                  <button
                    type="button"
                    onClick={openBlankBuilder}
                    className="rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                  >
                    Create Workflow
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredWorkflows.map((wf) => (
                  <article
                    key={wf.id}
                    className="rounded-2xl border border-[#8B91A8]/20 bg-white p-5 shadow-xs"
                  >
                    <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${STATUS_BADGES[wf.status]}`}
                          >
                            {wf.status}
                          </span>
                          {wf.requires_confirmation && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-800">
                              <ShieldCheck className="h-3 w-3" />
                              Confirmation required
                            </span>
                          )}
                        </div>
                        <h3 className="mt-2 text-base font-semibold text-[#101C35]">
                          {wf.name}
                        </h3>
                        {wf.description && (
                          <p className="mt-1 text-xs text-[#64748B]">
                            {wf.description}
                          </p>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          disabled={busyId === wf.id}
                          onClick={() => void handleToggleStatus(wf)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-[#101C35] hover:bg-slate-50"
                        >
                          <Power className="h-3.5 w-3.5" />
                          {wf.status === 'Active' ? 'Disable' : 'Enable'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setManualRunWorkflow(wf)}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#2563EB]/30 bg-[#2563EB]/8 px-2.5 py-1.5 text-xs font-semibold text-[#2563EB] hover:bg-[#2563EB]/15"
                        >
                          <Play className="h-3.5 w-3.5" />
                          Run Now
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditBuilder(wf)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-[#101C35] hover:bg-slate-50"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                          Edit
                        </button>
                        <button
                          type="button"
                          disabled={busyId === wf.id}
                          onClick={() => void handleDuplicate(wf)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-[#101C35] hover:bg-slate-50"
                        >
                          <Copy className="h-3.5 w-3.5" />
                          Duplicate
                        </button>
                        {deletingId === wf.id ? (
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              disabled={busyId === wf.id}
                              onClick={() => void handleDelete(wf)}
                              className="rounded-lg bg-rose-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
                            >
                              Confirm Delete
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeletingId(null)}
                              className="rounded-lg border border-slate-200 px-2 py-1.5 text-xs text-slate-600"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setDeletingId(wf.id)}
                            className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-100"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Delete
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Visual Flow Strip */}
                    <div className="mt-4 flex flex-wrap items-center gap-2 rounded-xl bg-[#F5F7FB] px-3.5 py-2.5 text-xs">
                      <span className="font-semibold text-[#0E7490]">
                        Trigger: {triggerLabel(wf.trigger_event)}
                      </span>
                      <ArrowRight className="h-3.5 w-3.5 text-[#8B91A8]" />
                      <span className="font-medium text-[#5B4CD4]">
                        IF {wf.conditions?.rules?.length ?? 0} rule(s) (
                        {wf.conditions?.logic ?? 'AND'})
                      </span>
                      <ArrowRight className="h-3.5 w-3.5 text-[#8B91A8]" />
                      <span className="font-medium text-[#2563EB]">
                        THEN {wf.actions?.length ?? 0} action(s)
                      </span>
                      {(wf.else_actions?.length ?? 0) > 0 && (
                        <>
                          <span className="text-[#8B91A8]">·</span>
                          <span className="font-medium text-[#64748B]">
                            ELSE {wf.else_actions.length} action(s)
                          </span>
                        </>
                      )}
                    </div>

                    <div className="mt-3 flex flex-wrap items-center gap-4 text-[11px] text-[#8B91A8]">
                      <span>Runs: {wf.execution_count}</span>
                      <span>Succeeded: {wf.success_count}</span>
                      <span>Failed: {wf.failure_count}</span>
                      <span>Last run: {formatDateTime(wf.last_executed_at)}</span>
                    </div>
                  </article>
                ))}
              </div>
            ))}

          {/* Tab 2: Templates */}
          {activeTab === 'templates' && templatesMeta && (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {templatesMeta.templates.map((tpl) => (
                <div
                  key={tpl.key}
                  className="flex flex-col justify-between rounded-2xl border border-[#8B91A8]/20 bg-white p-5 shadow-xs"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold"
                        style={{
                          backgroundColor: 'rgba(124, 108, 242, 0.12)',
                          color: '#5B4CD4',
                        }}
                      >
                        <Sparkles className="h-3 w-3" />
                        Template
                      </span>
                      <span className="text-xs font-medium text-[#64748B]">
                        {triggerLabel(tpl.trigger_event)}
                      </span>
                    </div>
                    <h3 className="mt-3 text-base font-semibold text-[#101C35]">
                      {tpl.name}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#64748B]">
                      {tpl.description}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-1.5 text-[11px] text-[#101C35]">
                      <span className="rounded bg-[#F5F7FB] px-2 py-0.5">
                        {tpl.conditions.rules.length} condition(s)
                      </span>
                      <span className="rounded bg-[#F5F7FB] px-2 py-0.5">
                        {tpl.actions.length} THEN action(s)
                      </span>
                      {tpl.else_actions.length > 0 && (
                        <span className="rounded bg-[#F5F7FB] px-2 py-0.5">
                          {tpl.else_actions.length} ELSE action(s)
                        </span>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => openFromTemplate(tpl)}
                    className="mt-5 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                  >
                    <Layers className="h-3.5 w-3.5" />
                    Use This Template
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Tab 3: Execution History */}
          {activeTab === 'executions' &&
            (filteredExecutions.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#8B91A8]/30 bg-white px-6 py-12 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-[#8B91A8]">
                  <History className="h-6 w-6" />
                </div>
                <h3 className="mt-3 text-base font-semibold text-[#101C35]">
                  No workflow executions logged yet
                </h3>
                <p className="mt-1 max-w-md text-xs text-[#64748B]">
                  Execution logs, trigger details, branch outcomes, and error
                  retries will appear here once workflows run.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredExecutions.map((exec) => (
                  <article
                    key={exec.id}
                    className="rounded-2xl border border-[#8B91A8]/20 bg-white p-4 shadow-xs"
                  >
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${EXEC_STATUS_BADGES[exec.status]}`}
                          >
                            {exec.status}
                          </span>
                          <span className="rounded bg-[#F5F7FB] px-2 py-0.5 text-xs font-medium text-[#101C35]">
                            {triggerLabel(exec.trigger_event)}
                          </span>
                          <span className="text-[11px] text-[#8B91A8]">
                            Branch: {exec.branch_taken}
                            {exec.is_manual ? ' · Manual' : ' · Automatic'}
                            {exec.retry_count > 0
                              ? ` · Retry #${exec.retry_count}`
                              : ''}
                          </span>
                        </div>
                        <h4 className="mt-1.5 text-sm font-semibold text-[#101C35]">
                          {exec.workflow_name}
                        </h4>
                        <p className="text-[11px] text-[#8B91A8]">
                          Started {formatDateTime(exec.started_at)}
                          {exec.completed_at
                            ? ` · Completed ${formatDateTime(exec.completed_at)}`
                            : ''}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {exec.status === 'Pending Confirmation' && (
                          <button
                            type="button"
                            disabled={busyId === exec.id}
                            onClick={() => void handleConfirmExecution(exec)}
                            className="inline-flex items-center gap-1 rounded-lg bg-[#2563EB] px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                          >
                            <ShieldCheck className="h-3.5 w-3.5" />
                            Confirm &amp; Execute
                          </button>
                        )}
                        {exec.status === 'Failed' && (
                          <button
                            type="button"
                            disabled={busyId === exec.id}
                            onClick={() => void handleRetryExecution(exec)}
                            className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-50"
                          >
                            <RotateCcw className="h-3.5 w-3.5" />
                            Retry Execution
                          </button>
                        )}
                      </div>
                    </div>

                    {exec.error_message && (
                      <div className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800">
                        {exec.error_message}
                      </div>
                    )}

                    {exec.action_results.length > 0 && (
                      <ul className="mt-3 space-y-1 rounded-xl bg-[#F5F7FB] p-3 text-xs text-[#101C35]">
                        {exec.action_results.map((res, idx) => (
                          <li key={idx} className="flex items-center gap-2">
                            <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                            <span>
                              {res.summary || `${res.type}: ${res.status}`}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </article>
                ))}
              </div>
            ))}
        </section>
      </div>

      {/* Workflow Builder Modal */}
      {templatesMeta && builderOpen && (
        <WorkflowBuilderModal
          isOpen={builderOpen}
          onClose={() => setBuilderOpen(false)}
          metadata={templatesMeta}
          initialWorkflow={editingWorkflow}
          initialDraft={templateDraft}
          onSubmit={handleSaveWorkflow}
        />
      )}

      {/* Manual Run Modal */}
      <ManualRunModal
        workflow={manualRunWorkflow}
        onClose={() => setManualRunWorkflow(null)}
        onExecute={handleManualExecute}
      />
    </DashboardLayout>
  );
}

export default WorkflowAutomationPage;
