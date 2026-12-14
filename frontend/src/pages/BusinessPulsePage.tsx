import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Database,
  History,
  RefreshCw,
  Search,
  ShieldAlert,
} from 'lucide-react';
import { KpiCard } from '../components/KpiCard';
import {
  DashboardLayout,
  type ActiveNavSection,
} from '../layouts/DashboardLayout';
import { HealthScoreCard } from '../modules/pulse/HealthScoreCard';
import { PulseAlertCard } from '../modules/pulse/PulseAlertCard';
import { formatInteger } from '../modules/dashboard/formatters';
import {
  fetchPulseOverview,
  triggerPulseScan,
  updatePulseAlertStatus,
} from '../services/api';
import type {
  PulseAlertStatus,
  PulseCategory,
  PulseOverviewResponse,
  PulseSeverity,
} from '../types/api';

interface BusinessPulsePageProps {
  onNavigate: (section: ActiveNavSection) => void;
}

type PulseTab = 'active' | 'history';

const SEVERITIES: Array<'All' | PulseSeverity> = [
  'All',
  'Critical',
  'High',
  'Medium',
  'Low',
];

const CATEGORIES: Array<{ id: 'All' | PulseCategory; label: string }> = [
  { id: 'All', label: 'All Modules' },
  { id: 'financial', label: 'Finance' },
  { id: 'projects', label: 'Projects' },
  { id: 'tasks', label: 'Tasks' },
  { id: 'sales', label: 'Sales Pipeline' },
  { id: 'crm', label: 'Customers & CRM' },
];

export function BusinessPulsePage({ onNavigate }: BusinessPulsePageProps) {
  const [data, setData] = useState<PulseOverviewResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isScanning, setIsScanning] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<PulseTab>('active');
  const [severityFilter, setSeverityFilter] = useState<'All' | PulseSeverity>('All');
  const [categoryFilter, setCategoryFilter] = useState<'All' | PulseCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const loadPulse = useCallback(async (signal?: AbortSignal) => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetchPulseOverview(signal);
      if (!signal?.aborted) {
        setData(response);
      }
    } catch (err) {
      if (signal?.aborted) return;
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load Business Pulse monitoring.'
      );
    } finally {
      if (!signal?.aborted) {
        setIsLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void loadPulse(controller.signal);
    return () => controller.abort();
  }, [loadPulse]);

  const handleRunScan = async () => {
    if (isScanning) return;
    setIsScanning(true);
    setActionError(null);
    try {
      const response = await triggerPulseScan();
      setData(response);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Pulse scan failed to complete.'
      );
    } finally {
      setIsScanning(false);
    }
  };

  const handleUpdateStatus = async (
    alertId: string,
    nextStatus: PulseAlertStatus
  ) => {
    setUpdatingId(alertId);
    setActionError(null);
    try {
      await updatePulseAlertStatus(alertId, nextStatus);
      const refreshed = await fetchPulseOverview();
      setData(refreshed);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Unable to update alert status.'
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const visibleAlerts = useMemo(() => {
    const list =
      activeTab === 'active' ? data?.alerts ?? [] : data?.history ?? [];
    const term = searchQuery.trim().toLowerCase();

    return list.filter((alert) => {
      if (severityFilter !== 'All' && alert.severity !== severityFilter) {
        return false;
      }
      if (categoryFilter !== 'All' && alert.category !== categoryFilter) {
        return false;
      }
      if (term) {
        const haystack = [
          alert.title,
          alert.description,
          alert.why_it_matters,
          alert.recommended_action,
          alert.record_label,
          alert.module,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(term)) {
          return false;
        }
      }
      return true;
    });
  }, [activeTab, categoryFilter, data, searchQuery, severityFilter]);

  const criticalAndHighCount =
    (data?.summary.by_severity.Critical ?? 0) +
    (data?.summary.by_severity.High ?? 0);

  return (
    <DashboardLayout activeNav="pulse" onNavigate={onNavigate}>
      <div className="space-y-6">
        {/* Top Action Bar */}
        <section className="flex flex-col justify-between gap-4 rounded-2xl border border-[#8B91A8]/20 bg-white p-6 shadow-xs md:flex-row md:items-center">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-[#22C7D6]/12 px-3 py-1 text-xs font-medium text-[#0E7490]">
              <Activity className="h-3.5 w-3.5" aria-hidden="true" />
              Live Rule-Based Risk Monitor
            </div>
            <h2 className="mt-2.5 text-xl font-semibold text-[#101C35]">
              Operational Early-Warning System
            </h2>
            <p className="mt-1 text-sm text-[#64748B]">
              Continuously checks overdue invoices, project deadlines, overdue tasks,
              stalled deals, and follow-ups using live NexFlow database records.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {data?.last_scanned_at && (
              <span className="text-xs text-[#8B91A8]">
                Last scanned:{' '}
                {new Date(data.last_scanned_at).toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </span>
            )}
            <button
              type="button"
              disabled={isScanning || isLoading}
              onClick={() => void handleRunScan()}
              className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-4 py-2.5 text-sm font-medium text-white shadow-xs transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RefreshCw
                className={`h-4 w-4 ${isScanning ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              {isScanning ? 'Scanning Workspace...' : 'Run Pulse Scan'}
            </button>
          </div>
        </section>

        {/* Error State */}
        {error && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-5 py-4 text-sm text-rose-800">
            <div className="flex items-center gap-2.5">
              <AlertCircle className="h-5 w-5 shrink-0" />
              <span>{error}</span>
            </div>
            <button
              type="button"
              onClick={() => void loadPulse()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-white px-3 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-50"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Retry
            </button>
          </div>
        )}

        {/* Action Error */}
        {actionError && (
          <div className="flex items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
            <div className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{actionError}</span>
            </div>
            <button
              type="button"
              onClick={() => setActionError(null)}
              className="text-xs font-medium underline"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Migration Notice if pulse_alerts table is not yet created */}
        {!isLoading && data && !data.alerts_persistence_ready && (
          <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm text-amber-900">
            <Database className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
            <div>
              <p className="font-semibold">
                Live risk checks active — alert status &amp; history table not yet initialized
              </p>
              <p className="mt-0.5 text-xs leading-relaxed text-amber-800">
                Run <code className="rounded bg-amber-100 px-1.5 py-0.5">supabase/migrations/0006_pulse_schema.sql</code>{' '}
                in your Supabase SQL Editor to persist acknowledgements, dismissals, and
                resolved alert history.
              </p>
            </div>
          </div>
        )}

        {/* Summary KPI Strip */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <KpiCard
            title="Business Health Score"
            formattedValue={
              data?.health.score !== null && data?.health.score !== undefined
                ? `${data.health.score} / 100`
                : 'No Data'
            }
            hasValue={data?.health.score !== null && data?.health.score !== undefined}
            emptyLabel="No data yet"
            description={data?.health.band ?? 'Add records to score workspace'}
            icon={Activity}
            accent="cyan"
            isLoading={isLoading}
          />
          <KpiCard
            title="Open Risk Alerts"
            formattedValue={data ? formatInteger(data.summary.total_open) : '—'}
            hasValue={Boolean(data)}
            description={`${data?.summary.active_count ?? 0} active · ${data?.summary.acknowledged_count ?? 0} acknowledged`}
            icon={AlertTriangle}
            accent="violet"
            isLoading={isLoading}
          />
          <KpiCard
            title="Critical & High Risks"
            formattedValue={data ? formatInteger(criticalAndHighCount) : '—'}
            hasValue={Boolean(data)}
            description={`${data?.summary.by_severity.Critical ?? 0} critical · ${data?.summary.by_severity.High ?? 0} high`}
            icon={ShieldAlert}
            accent="navy"
            isLoading={isLoading}
          />
          <KpiCard
            title="Alert History"
            formattedValue={
              data
                ? formatInteger(
                    data.summary.resolved_count + data.summary.dismissed_count
                  )
                : '—'
            }
            hasValue={Boolean(data)}
            description={`${data?.summary.resolved_count ?? 0} resolved · ${data?.summary.dismissed_count ?? 0} dismissed`}
            icon={History}
            accent="blue"
            isLoading={isLoading}
          />
        </section>

        {/* Health Score Breakdown */}
        <HealthScoreCard health={data?.health ?? null} isLoading={isLoading} />

        {/* Alerts & History Workspace */}
        <section className="space-y-4">
          {/* Tabs & Filters Bar */}
          <div className="flex flex-col gap-3 rounded-2xl border border-[#8B91A8]/20 bg-white p-4 shadow-xs lg:flex-row lg:items-center lg:justify-between">
            {/* Tabs */}
            <div className="inline-flex rounded-xl bg-[#F5F7FB] p-1">
              <button
                type="button"
                onClick={() => setActiveTab('active')}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                  activeTab === 'active'
                    ? 'bg-white text-[#101C35] shadow-2xs'
                    : 'text-[#64748B] hover:text-[#101C35]'
                }`}
              >
                Active Alerts ({data?.alerts.length ?? 0})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('history')}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                  activeTab === 'history'
                    ? 'bg-white text-[#101C35] shadow-2xs'
                    : 'text-[#64748B] hover:text-[#101C35]'
                }`}
              >
                Alert History ({data?.history.length ?? 0})
              </button>
            </div>

            {/* Search & Filters */}
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative flex-1 sm:w-56 sm:flex-none">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#8B91A8]"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search alerts..."
                  className="w-full rounded-xl border border-slate-200 bg-[#F5F7FB]/70 py-1.5 pl-8 pr-3 text-xs text-[#101C35] placeholder:text-[#8B91A8] focus:border-[#2563EB] focus:bg-white focus:outline-none"
                />
              </div>

              <select
                aria-label="Filter by severity"
                value={severityFilter}
                onChange={(e) =>
                  setSeverityFilter(e.target.value as 'All' | PulseSeverity)
                }
                className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-[#101C35] focus:border-[#2563EB] focus:outline-none"
              >
                {SEVERITIES.map((sev) => (
                  <option key={sev} value={sev}>
                    {sev === 'All' ? 'All Severities' : sev}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter by module"
                value={categoryFilter}
                onChange={(e) =>
                  setCategoryFilter(e.target.value as 'All' | PulseCategory)
                }
                className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-[#101C35] focus:border-[#2563EB] focus:outline-none"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Alerts Feed */}
          {isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((row) => (
                <div
                  key={row}
                  className="h-44 animate-pulse rounded-2xl border border-slate-200 bg-white"
                />
              ))}
            </div>
          ) : visibleAlerts.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#8B91A8]/30 bg-white px-6 py-12 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
              </div>
              <h3 className="mt-3 text-base font-semibold text-[#101C35]">
                {activeTab === 'active'
                  ? 'No active alerts match your current filters'
                  : 'No alert history yet'}
              </h3>
              <p className="mt-1 max-w-md text-xs leading-relaxed text-[#64748B]">
                {activeTab === 'active'
                  ? 'When overdue invoices, delayed projects, overdue tasks, missed deal deadlines, or overdue follow-ups occur, Business Pulse will surface them here with recommended next actions.'
                  : 'Resolved and dismissed alerts are archived here automatically so your team retains an audit trail.'}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {visibleAlerts.map((alert) => (
                <PulseAlertCard
                  key={alert.id}
                  alert={alert}
                  persistenceReady={data?.alerts_persistence_ready ?? false}
                  isUpdating={updatingId === alert.id}
                  onUpdateStatus={(id, status) => void handleUpdateStatus(id, status)}
                  onNavigate={onNavigate}
                />
              ))}
            </div>
          )}
        </section>
      </div>
    </DashboardLayout>
  );
}

export default BusinessPulsePage;
