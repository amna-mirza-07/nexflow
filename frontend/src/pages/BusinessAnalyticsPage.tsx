import { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  CreditCard,
  DollarSign,
  FileWarning,
  FolderKanban,
  Percent,
  RefreshCw,
  TrendingUp,
  Users,
} from 'lucide-react';
import { KpiCard } from '../components/KpiCard';
import {
  DashboardLayout,
  type ActiveNavSection,
} from '../layouts/DashboardLayout';
import {
  FinancialAnalyticsSection,
  ProjectAndTaskAnalyticsSection,
  SalesAndCustomerAnalyticsSection,
} from '../modules/analytics/AnalyticsChartsPanel';
import { BusinessInsightsPanel } from '../modules/analytics/BusinessInsightsPanel';
import {
  formatCurrency,
  formatInteger,
} from '../modules/dashboard/formatters';
import { fetchAnalyticsOverview } from '../services/api';
import type {
  AnalyticsOverviewResponse,
  AnalyticsRangePreset,
} from '../types/api';

const RANGE_OPTIONS: Array<{ id: AnalyticsRangePreset; label: string }> = [
  { id: '7d', label: 'Last 7 Days' },
  { id: '30d', label: 'Last 30 Days' },
  { id: '90d', label: 'Last 90 Days' },
  { id: '6m', label: 'Last 6 Months' },
  { id: '12m', label: 'Last 12 Months' },
  { id: 'custom', label: 'Custom Range' },
];

type AnalyticsTab = 'all' | 'financial' | 'sales_customers' | 'execution';

interface BusinessAnalyticsPageProps {
  onNavigate: (section: ActiveNavSection) => void;
}

export function BusinessAnalyticsPage({
  onNavigate,
}: BusinessAnalyticsPageProps) {
  const [rangePreset, setRangePreset] = useState<AnalyticsRangePreset>('30d');
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');
  const [appliedCustom, setAppliedCustom] = useState<{
    start: string;
    end: string;
  } | null>(null);
  const [customError, setCustomError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<AnalyticsTab>('all');
  const [data, setData] = useState<AnalyticsOverviewResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadAnalytics = useCallback(
    (signal?: AbortSignal) => {
      if (rangePreset === 'custom' && !appliedCustom) {
        return;
      }

      setIsLoading(true);
      setError(null);
      fetchAnalyticsOverview(
        rangePreset === 'custom' && appliedCustom
          ? {
              range: 'custom',
              start_date: appliedCustom.start,
              end_date: appliedCustom.end,
            }
          : { range: rangePreset },
        signal
      )
        .then((res) => setData(res))
        .catch((err: unknown) => {
          if (err instanceof DOMException && err.name === 'AbortError') return;
          setError(
            err instanceof Error
              ? err.message
              : 'Unable to load business analytics.'
          );
        })
        .finally(() => {
          if (!signal?.aborted) setIsLoading(false);
        });
    },
    [rangePreset, appliedCustom]
  );

  useEffect(() => {
    const controller = new AbortController();
    loadAnalytics(controller.signal);
    return () => controller.abort();
  }, [loadAnalytics]);

  const handleApplyCustom = () => {
    setCustomError(null);
    if (!customStart || !customEnd) {
      setCustomError('Please select both start and end dates.');
      return;
    }
    if (customEnd < customStart) {
      setCustomError('End date cannot be earlier than start date.');
      return;
    }
    setAppliedCustom({ start: customStart, end: customEnd });
  };

  const currency = data?.currency ?? 'USD';
  const kpis = data?.kpis;

  return (
    <DashboardLayout activeNav="analytics" onNavigate={onNavigate}>
      <div className="space-y-6">
        {/* Header & Date Range Selector */}
        <section className="rounded-xl border border-[#8B91A8]/20 bg-white p-6 shadow-xs">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div>
              <h2 className="text-xl font-semibold tracking-tight text-[#101C35]">
                Business Analytics
              </h2>
              <p className="mt-1 text-sm text-[#8B91A8]">
                Historical performance, period-over-period comparisons, and cross-module metrics from live NexFlow records.
              </p>
              {data && (
                <p className="mt-1.5 inline-flex items-center gap-1.5 text-[11px] font-medium text-[#8B91A8]">
                  <Calendar className="h-3.5 w-3.5 text-[#2563EB]" />
                  <span>
                    Active Window: {data.range.start_date} to{' '}
                    {data.range.end_date} (compared vs.{' '}
                    {data.range.previous_start_date} to{' '}
                    {data.range.previous_end_date})
                  </span>
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {RANGE_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setCustomError(null);
                    setRangePreset(opt.id);
                    if (opt.id !== 'custom') {
                      setAppliedCustom(null);
                    }
                  }}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                    rangePreset === opt.id
                      ? 'border-[#2563EB] bg-[#2563EB] text-white'
                      : 'border-[#8B91A8]/25 bg-white text-[#101C35] hover:bg-[#F5F7FB]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}

              <button
                type="button"
                onClick={() => loadAnalytics()}
                disabled={isLoading}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#8B91A8]/30 bg-white px-3 py-1.5 text-xs font-medium text-[#101C35] hover:bg-[#F5F7FB] disabled:opacity-60"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`}
                />
                Refresh
              </button>
            </div>
          </div>

          {rangePreset === 'custom' && (
            <div className="mt-4 flex flex-wrap items-end gap-3 border-t border-[#8B91A8]/15 pt-4">
              <div>
                <label className="block text-[11px] font-medium text-[#101C35]">
                  Start Date
                </label>
                <input
                  type="date"
                  value={customStart}
                  onChange={(e) => setCustomStart(e.target.value)}
                  className="mt-1 rounded-lg border border-[#8B91A8]/30 px-3 py-1.5 text-xs text-[#101C35] focus:border-[#2563EB] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-[#101C35]">
                  End Date
                </label>
                <input
                  type="date"
                  value={customEnd}
                  onChange={(e) => setCustomEnd(e.target.value)}
                  className="mt-1 rounded-lg border border-[#8B91A8]/30 px-3 py-1.5 text-xs text-[#101C35] focus:border-[#2563EB] focus:outline-none"
                />
              </div>
              <button
                type="button"
                onClick={handleApplyCustom}
                className="rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-medium text-white hover:bg-[#1D4ED8]"
              >
                Apply Range
              </button>
              {customError && (
                <p className="text-xs font-medium text-rose-600">{customError}</p>
              )}
            </div>
          )}
        </section>

        {/* Error Banner */}
        {error && (
          <div
            role="alert"
            className="flex flex-col justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-xs text-rose-800 sm:flex-row sm:items-center"
          >
            <div className="flex items-center gap-2.5">
              <AlertTriangle className="h-4 w-4 shrink-0 text-rose-600" />
              <span>{error}</span>
            </div>
            <button
              type="button"
              onClick={() => loadAnalytics()}
              className="rounded-lg border border-rose-300 bg-white px-3 py-1.5 font-medium text-rose-800 hover:bg-rose-100"
            >
              Retry
            </button>
          </div>
        )}

        {/* 8 Business Performance Overview KPI Cards */}
        <section
          aria-label="Business Performance Overview"
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
        >
          <KpiCard
            title="Collected Revenue"
            formattedValue={formatCurrency(kpis?.total_revenue, currency)}
            hasValue={Boolean(kpis)}
            description="Cash collected from recorded invoice payments"
            icon={TrendingUp}
            accent="blue"
            changePct={kpis?.revenue_growth_pct ?? null}
            changeLabel="vs prior period"
            positiveIsGood={true}
            isLoading={isLoading}
          />
          <KpiCard
            title="Total Expenses"
            formattedValue={formatCurrency(kpis?.total_expenses, currency)}
            hasValue={Boolean(kpis)}
            description="Recorded operating expenses in period"
            icon={CreditCard}
            accent="navy"
            changePct={kpis?.expenses_growth_pct ?? null}
            changeLabel="vs prior period"
            positiveIsGood={false}
            isLoading={isLoading}
          />
          <KpiCard
            title="Net Profit"
            formattedValue={formatCurrency(kpis?.net_profit, currency)}
            hasValue={Boolean(kpis)}
            description="Collected revenue minus period expenses"
            icon={DollarSign}
            accent="cyan"
            changePct={kpis?.net_profit_change_pct ?? null}
            changeLabel="vs prior period"
            positiveIsGood={true}
            isLoading={isLoading}
          />
          <KpiCard
            title="Profit Margin"
            formattedValue={
              kpis?.profit_margin_pct !== null &&
              kpis?.profit_margin_pct !== undefined
                ? `${kpis.profit_margin_pct.toFixed(1)}%`
                : '—'
            }
            hasValue={
              kpis?.profit_margin_pct !== null &&
              kpis?.profit_margin_pct !== undefined
            }
            description="Net profit as a percentage of collected revenue"
            icon={Percent}
            accent="violet"
            isLoading={isLoading}
            emptyLabel="Needs collected revenue in period"
          />
          <KpiCard
            title="Outstanding Invoices"
            formattedValue={formatCurrency(kpis?.outstanding_invoices, currency)}
            hasValue={Boolean(kpis)}
            description="Remaining balance on Sent & Overdue invoices"
            icon={FileWarning}
            accent="navy"
            isLoading={isLoading}
          />
          <KpiCard
            title="Total Customers"
            formattedValue={formatInteger(kpis?.total_customers)}
            hasValue={Boolean(kpis)}
            description={`${formatInteger(kpis?.new_customers)} new customer(s) in selected period`}
            icon={Users}
            accent="blue"
            changePct={kpis?.customer_growth_pct ?? null}
            changeLabel="vs prior period"
            positiveIsGood={true}
            isLoading={isLoading}
          />
          <KpiCard
            title="Active Projects"
            formattedValue={formatInteger(kpis?.active_projects)}
            hasValue={Boolean(kpis)}
            description={`${formatInteger(kpis?.total_projects)} total • ${formatInteger(kpis?.delayed_projects)} delayed`}
            icon={FolderKanban}
            accent="cyan"
            isLoading={isLoading}
          />
          <KpiCard
            title="Task Completion Rate"
            formattedValue={
              kpis?.task_completion_rate !== null &&
              kpis?.task_completion_rate !== undefined
                ? `${kpis.task_completion_rate.toFixed(1)}%`
                : '—'
            }
            hasValue={
              kpis?.task_completion_rate !== null &&
              kpis?.task_completion_rate !== undefined
            }
            description="Completed tasks divided by total workspace tasks"
            icon={CheckCircle2}
            accent="blue"
            isLoading={isLoading}
            emptyLabel="No tasks created yet"
          />
        </section>

        {/* Rule-Based Business Insights */}
        <BusinessInsightsPanel
          insights={data?.insights ?? []}
          isLoading={isLoading}
          onNavigate={onNavigate}
        />

        {/* Domain Focus Tabs */}
        <div className="flex flex-wrap items-center gap-2 border-b border-[#8B91A8]/20 pb-3">
          {(
            [
              { id: 'all', label: 'All Analytics' },
              { id: 'financial', label: 'Financial Analytics' },
              { id: 'sales_customers', label: 'Sales & Customer Analytics' },
              { id: 'execution', label: 'Projects & Tasks Analytics' },
            ] as Array<{ id: AnalyticsTab; label: string }>
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
                activeTab === tab.id
                  ? 'bg-[#101C35] text-white'
                  : 'bg-white text-[#8B91A8] hover:text-[#101C35]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {(activeTab === 'all' || activeTab === 'financial') && (
          <FinancialAnalyticsSection
            financial={data?.financial ?? null}
            isLoading={isLoading}
          />
        )}

        {(activeTab === 'all' || activeTab === 'sales_customers') && (
          <SalesAndCustomerAnalyticsSection
            sales={data?.sales ?? null}
            customers={data?.customers ?? null}
            isLoading={isLoading}
          />
        )}

        {(activeTab === 'all' || activeTab === 'execution') && (
          <ProjectAndTaskAnalyticsSection
            projects={data?.projects ?? null}
            tasks={data?.tasks ?? null}
            isLoading={isLoading}
          />
        )}
      </div>
    </DashboardLayout>
  );
}
