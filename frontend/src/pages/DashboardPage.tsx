import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  CheckSquare,
  CreditCard,
  Database,
  FileWarning,
  FolderKanban,
  RefreshCw,
  Sparkles,
  TrendingUp,
  Users,
} from 'lucide-react';
import { KpiCard } from '../components/KpiCard';
import { RevenueExpenseChart } from '../components/RevenueExpenseChart';
import { useDashboardOverview } from '../hooks/useDashboardOverview';
import {
  DashboardLayout,
  type ActiveNavSection,
} from '../layouts/DashboardLayout';
import { AttentionAlertsPanel } from '../modules/dashboard/AttentionAlertsPanel';
import {
  formatCurrency,
  formatInteger,
} from '../modules/dashboard/formatters';
import { QuickActionsBar } from '../modules/dashboard/QuickActionsBar';
import { RecentActivityPanel } from '../modules/dashboard/RecentActivityPanel';

interface DashboardPageProps {
  onNavigate: (section: ActiveNavSection) => void;
  onQuickAddCustomer: () => void;
  onQuickCreateProject: () => void;
  onQuickCreateTask: () => void;
  onQuickCreateInvoice: () => void;
}

export function DashboardPage({
  onNavigate,
  onQuickAddCustomer,
  onQuickCreateProject,
  onQuickCreateTask,
  onQuickCreateInvoice,
}: DashboardPageProps) {
  const { data, isLoading, error, refresh } = useDashboardOverview();

  const currency = data?.data_status.currency ?? 'USD';
  const databaseConfigured = data?.data_status.database_configured ?? false;
  const databaseConnected = data?.data_status.database_connected ?? false;

  return (
    <DashboardLayout
      activeNav="dashboard"
      onNavigate={onNavigate}
      attentionAlerts={data?.attention_alerts ?? []}
    >
      <div className="space-y-6">
        {/* Welcome Section */}
        <section className="flex flex-col justify-between gap-4 rounded-xl border border-[#8B91A8]/20 bg-white p-6 shadow-xs md:flex-row md:items-center">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-[#2563EB]/10 px-3 py-1 text-xs font-medium text-[#2563EB]">
              <span
                className={`h-2 w-2 rounded-full ${
                  databaseConnected ? 'bg-[#22C7D6]' : 'bg-[#8B91A8]'
                }`}
              />
              {isLoading
                ? 'Loading overview...'
                : databaseConnected
                  ? 'Live Workspace'
                  : 'Setup Required'}
            </div>
            <h2 className="mt-3 text-xl font-semibold tracking-tight text-[#101C35] sm:text-2xl">
              Good morning, Welcome to NexFlow!
            </h2>
            <p className="mt-1 text-sm text-[#8B91A8]">
              Here is what&apos;s happening in your business today.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => onNavigate('copilot')}
              className="inline-flex items-center gap-2 rounded-lg border border-[#7C6CF2]/30 bg-[#7C6CF2]/8 px-3.5 py-2 text-xs font-medium text-[#7C6CF2] transition-colors hover:bg-[#7C6CF2]/15"
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Ask AI Copilot
            </button>
            <button
              type="button"
              onClick={() => onNavigate('analytics')}
              className="inline-flex items-center gap-2 rounded-lg border border-[#2563EB]/25 bg-[#2563EB]/5 px-3.5 py-2 text-xs font-medium text-[#2563EB] transition-colors hover:bg-[#2563EB]/10"
            >
              <BarChart3 className="h-3.5 w-3.5" aria-hidden="true" />
              Business Analytics
            </button>
            <button
              type="button"
              onClick={refresh}
              disabled={isLoading}
              className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-[#1D4ED8] disabled:opacity-60"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              Refresh
            </button>
          </div>
        </section>

        {/* Error Banner */}
        {error && (
          <section
            role="alert"
            className="flex flex-col justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-rose-900 sm:flex-row sm:items-center"
          >
            <div className="flex items-start gap-3">
              <AlertTriangle
                className="mt-0.5 h-5 w-5 shrink-0 text-rose-600"
                aria-hidden="true"
              />
              <div>
                <h3 className="text-sm font-semibold">
                  Unable to load dashboard overview
                </h3>
                <p className="mt-0.5 text-xs text-rose-700">{error}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={refresh}
              className="shrink-0 rounded-lg border border-rose-300 bg-white px-3 py-1.5 text-xs font-medium text-rose-800 transition-colors hover:bg-rose-100"
            >
              Try Again
            </button>
          </section>
        )}

        {/* Unconfigured Database Notice */}
        {!isLoading && !error && data && !databaseConfigured && (
          <section className="flex items-start gap-3 rounded-xl border border-[#2563EB]/20 bg-[#2563EB]/5 p-4">
            <Database
              className="mt-0.5 h-5 w-5 shrink-0 text-[#2563EB]"
              aria-hidden="true"
            />
            <div>
              <h3 className="text-sm font-semibold text-[#101C35]">
                Database connection required
              </h3>
              <p className="mt-0.5 text-xs leading-relaxed text-[#8B91A8]">
                {data.data_status.message}
              </p>
            </div>
          </section>
        )}

        {/* Six KPI Cards */}
        <section aria-label="Key Performance Indicators">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <KpiCard
              title="Total Customers"
              formattedValue={formatInteger(data?.total_customers)}
              hasValue={
                data?.total_customers !== null &&
                data?.total_customers !== undefined
              }
              description="Active customer accounts in your workspace"
              icon={Users}
              accent="blue"
              isLoading={isLoading}
              emptyLabel="No customer data available yet"
            />

            <KpiCard
              title="Active Projects"
              formattedValue={formatInteger(data?.active_projects)}
              hasValue={
                data?.active_projects !== null &&
                data?.active_projects !== undefined
              }
              description="Projects currently open or in progress"
              icon={FolderKanban}
              accent="cyan"
              isLoading={isLoading}
              emptyLabel="No active projects recorded yet"
            />

            <KpiCard
              title="Monthly Revenue"
              formattedValue={formatCurrency(data?.monthly_revenue, currency)}
              hasValue={
                data?.monthly_revenue !== null &&
                data?.monthly_revenue !== undefined
              }
              description="Total money earned this calendar month"
              icon={TrendingUp}
              accent="blue"
              changePct={data?.comparisons.monthly_revenue_change_pct ?? null}
              positiveIsGood={true}
              isLoading={isLoading}
              emptyLabel="No monthly revenue recorded yet"
            />

            <KpiCard
              title="Monthly Expenses"
              formattedValue={formatCurrency(data?.monthly_expenses, currency)}
              hasValue={
                data?.monthly_expenses !== null &&
                data?.monthly_expenses !== undefined
              }
              description="Total money spent this calendar month"
              icon={CreditCard}
              accent="navy"
              changePct={data?.comparisons.monthly_expenses_change_pct ?? null}
              positiveIsGood={false}
              isLoading={isLoading}
              emptyLabel="No monthly expenses recorded yet"
            />

            <KpiCard
              title="Money Customers Still Need to Pay"
              formattedValue={formatCurrency(
                data?.unpaid_invoice_amount,
                currency
              )}
              hasValue={
                data?.unpaid_invoice_amount !== null &&
                data?.unpaid_invoice_amount !== undefined
              }
              description="Open and overdue balances across invoices"
              icon={FileWarning}
              accent="violet"
              isLoading={isLoading}
              emptyLabel="No unpaid invoices recorded yet"
            />

            <KpiCard
              title="Pending Tasks"
              formattedValue={formatInteger(data?.pending_tasks)}
              hasValue={
                data?.pending_tasks !== null &&
                data?.pending_tasks !== undefined
              }
              description="Action items still waiting to be finished"
              icon={CheckSquare}
              accent="cyan"
              isLoading={isLoading}
              emptyLabel="No pending tasks recorded yet"
            />
          </div>
        </section>

        {/* Quick Actions */}
        <QuickActionsBar
          onAddCustomer={onQuickAddCustomer}
          onCreateProject={onQuickCreateProject}
          onCreateTask={onQuickCreateTask}
          onCreateInvoice={onQuickCreateInvoice}
        />

        {/* Sales Pipeline Snapshot */}
        {!isLoading && data?.sales_summary && (
          <section
            aria-label="Sales Pipeline Snapshot"
            className="flex flex-col justify-between gap-4 rounded-xl border border-[#8B91A8]/20 bg-white p-5 shadow-xs lg:flex-row lg:items-center"
          >
            <div>
              <h2 className="text-sm font-semibold text-[#101C35]">
                Sales Pipeline Snapshot
              </h2>
              <p className="mt-0.5 text-xs text-[#8B91A8]">
                Live opportunity totals from your sales pipeline
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:gap-8">
              <div>
                <p className="text-[11px] font-medium text-[#8B91A8]">
                  Active Pipeline
                </p>
                <p className="mt-0.5 text-base font-semibold text-[#101C35] tabular-nums">
                  {formatCurrency(
                    data.sales_summary.active_pipeline_value,
                    currency
                  )}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-medium text-[#8B91A8]">
                  Open Deals
                </p>
                <p className="mt-0.5 text-base font-semibold text-[#101C35] tabular-nums">
                  {formatInteger(data.sales_summary.active_opportunities)}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-medium text-[#8B91A8]">
                  Won Deals
                </p>
                <p className="mt-0.5 text-base font-semibold text-emerald-700 tabular-nums">
                  {formatInteger(data.sales_summary.won_opportunities)} (
                  {formatCurrency(data.sales_summary.won_deal_value, currency)})
                </p>
              </div>
              <div className="flex items-center lg:justify-end">
                <button
                  type="button"
                  onClick={() => onNavigate('sales')}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#2563EB]/25 bg-[#2563EB]/5 px-3 py-2 text-xs font-medium text-[#2563EB] transition-colors hover:bg-[#2563EB]/10"
                >
                  Open Pipeline
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </section>
        )}

        {/* Projects Overview Snapshot */}
        {!isLoading && data?.projects_summary && (
          <section
            aria-label="Projects Overview Snapshot"
            className="flex flex-col justify-between gap-4 rounded-xl border border-[#8B91A8]/20 bg-white p-5 shadow-xs lg:flex-row lg:items-center"
          >
            <div>
              <h2 className="text-sm font-semibold text-[#101C35]">
                Projects Overview Snapshot
              </h2>
              <p className="mt-0.5 text-xs text-[#8B91A8]">
                Live project counts and schedule status
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-5 lg:gap-7">
              <div>
                <p className="text-[11px] font-medium text-[#8B91A8]">
                  Total Projects
                </p>
                <p className="mt-0.5 text-base font-semibold text-[#101C35] tabular-nums">
                  {formatInteger(data.projects_summary.total_projects)}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-medium text-[#8B91A8]">
                  Active
                </p>
                <p className="mt-0.5 text-base font-semibold text-[#2563EB] tabular-nums">
                  {formatInteger(data.projects_summary.active_projects)}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-medium text-[#8B91A8]">
                  Completed
                </p>
                <p className="mt-0.5 text-base font-semibold text-emerald-700 tabular-nums">
                  {formatInteger(data.projects_summary.completed_projects)}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-medium text-[#8B91A8]">
                  Delayed
                </p>
                <p
                  className={`mt-0.5 text-base font-semibold tabular-nums ${
                    (data.projects_summary.delayed_projects ?? 0) > 0
                      ? 'text-rose-600'
                      : 'text-[#101C35]'
                  }`}
                >
                  {formatInteger(data.projects_summary.delayed_projects)}
                </p>
              </div>
              <div className="col-span-2 flex items-center sm:col-span-1 lg:justify-end">
                <button
                  type="button"
                  onClick={() => onNavigate('projects')}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#2563EB]/25 bg-[#2563EB]/5 px-3 py-2 text-xs font-medium text-[#2563EB] transition-colors hover:bg-[#2563EB]/10"
                >
                  Open Projects
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </section>
        )}

        {/* Tasks Overview Snapshot */}
        {!isLoading && data?.tasks_summary && (
          <section
            aria-label="Tasks Overview Snapshot"
            className="flex flex-col justify-between gap-4 rounded-xl border border-[#8B91A8]/20 bg-white p-5 shadow-xs lg:flex-row lg:items-center"
          >
            <div>
              <h2 className="text-sm font-semibold text-[#101C35]">
                Tasks Overview Snapshot
              </h2>
              <p className="mt-0.5 text-xs text-[#8B91A8]">
                Live workspace task execution and overdue status
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-6 lg:gap-6">
              <div>
                <p className="text-[11px] font-medium text-[#8B91A8]">
                  Total Tasks
                </p>
                <p className="mt-0.5 text-base font-semibold text-[#101C35] tabular-nums">
                  {formatInteger(data.tasks_summary.total_tasks)}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-medium text-[#8B91A8]">
                  Pending
                </p>
                <p className="mt-0.5 text-base font-semibold text-[#101C35] tabular-nums">
                  {formatInteger(data.tasks_summary.pending_tasks)}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-medium text-[#8B91A8]">
                  In Progress
                </p>
                <p className="mt-0.5 text-base font-semibold text-[#2563EB] tabular-nums">
                  {formatInteger(data.tasks_summary.in_progress_tasks)}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-medium text-[#8B91A8]">
                  Completed
                </p>
                <p className="mt-0.5 text-base font-semibold text-emerald-700 tabular-nums">
                  {formatInteger(data.tasks_summary.completed_tasks)}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-medium text-[#8B91A8]">
                  Overdue
                </p>
                <p
                  className={`mt-0.5 text-base font-semibold tabular-nums ${
                    (data.tasks_summary.overdue_tasks ?? 0) > 0
                      ? 'text-rose-600'
                      : 'text-[#101C35]'
                  }`}
                >
                  {formatInteger(data.tasks_summary.overdue_tasks)}
                </p>
              </div>
              <div className="col-span-2 flex items-center sm:col-span-1 lg:justify-end">
                <button
                  type="button"
                  onClick={() => onNavigate('tasks')}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#2563EB]/25 bg-[#2563EB]/5 px-3 py-2 text-xs font-medium text-[#2563EB] transition-colors hover:bg-[#2563EB]/10"
                >
                  Open Tasks
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </section>
        )}

        {/* Financial Management Snapshot */}
        {!isLoading && data?.finance_summary && (
          <section
            aria-label="Financial Management Snapshot"
            className="flex flex-col justify-between gap-4 rounded-xl border border-[#8B91A8]/20 bg-white p-5 shadow-xs lg:flex-row lg:items-center"
          >
            <div>
              <h2 className="text-sm font-semibold text-[#101C35]">
                Financial Management Snapshot
              </h2>
              <p className="mt-0.5 text-xs text-[#8B91A8]">
                Recorded cash collected, business expenses, net profit, and invoice status
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-6 lg:gap-6">
              <div>
                <p className="text-[11px] font-medium text-[#8B91A8]">
                  Total Revenue
                </p>
                <p className="mt-0.5 text-base font-semibold text-emerald-700 tabular-nums">
                  {formatCurrency(data.finance_summary.total_revenue, currency)}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-medium text-[#8B91A8]">
                  Total Expenses
                </p>
                <p className="mt-0.5 text-base font-semibold text-[#101C35] tabular-nums">
                  {formatCurrency(data.finance_summary.total_expenses, currency)}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-medium text-[#8B91A8]">
                  Net Profit
                </p>
                <p
                  className={`mt-0.5 text-base font-semibold tabular-nums ${
                    (data.finance_summary.net_profit ?? 0) < 0
                      ? 'text-rose-600'
                      : 'text-[#2563EB]'
                  }`}
                >
                  {formatCurrency(data.finance_summary.net_profit, currency)}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-medium text-[#8B91A8]">
                  Paid Invoices
                </p>
                <p className="mt-0.5 text-base font-semibold text-[#101C35] tabular-nums">
                  {formatInteger(data.finance_summary.paid_invoices_count)}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-medium text-[#8B91A8]">
                  Unpaid Invoices
                </p>
                <p
                  className={`mt-0.5 text-base font-semibold tabular-nums ${
                    (data.finance_summary.overdue_invoices_count ?? 0) > 0
                      ? 'text-rose-600'
                      : 'text-[#101C35]'
                  }`}
                >
                  {formatInteger(data.finance_summary.unpaid_invoices_count)}
                </p>
              </div>
              <div className="col-span-2 flex items-center sm:col-span-1 lg:justify-end">
                <button
                  type="button"
                  onClick={() => onNavigate('finance')}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#2563EB]/25 bg-[#2563EB]/5 px-3 py-2 text-xs font-medium text-[#2563EB] transition-colors hover:bg-[#2563EB]/10"
                >
                  Open Finance
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </section>
        )}

        {/* Revenue & Expenses Chart + Attention Alerts */}
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
          <div className="xl:col-span-2">
            <RevenueExpenseChart
              data={data?.monthly_financial_summary ?? []}
              currency={currency}
              isLoading={isLoading}
              databaseConfigured={databaseConfigured}
            />
          </div>
          <AttentionAlertsPanel
            alerts={data?.attention_alerts ?? []}
            isLoading={isLoading}
            onOpenPulse={() => onNavigate('pulse')}
          />
        </div>

        {/* Recent Activity */}
        <RecentActivityPanel
          activities={data?.recent_activities ?? []}
          isLoading={isLoading}
        />
      </div>
    </DashboardLayout>
  );
}
