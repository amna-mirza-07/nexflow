import { BarChart3 } from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formatCurrency, formatInteger } from '../dashboard/formatters';
import type {
  AnalyticsCustomerSection,
  AnalyticsFinancialSection,
  AnalyticsProjectSection,
  AnalyticsSalesSection,
  AnalyticsTaskSection,
} from '../../types/api';

function EmptyChartNotice({
  title,
  message,
}: {
  title: string;
  message: string;
}) {
  return (
    <div className="mt-4 flex h-64 flex-col items-center justify-center rounded-xl border border-dashed border-[#8B91A8]/30 bg-[#F5F7FB]/60 px-6 text-center">
      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#2563EB]/10 text-[#2563EB]">
        <BarChart3 className="h-5 w-5" aria-hidden="true" />
      </div>
      <h4 className="mt-3 text-xs font-semibold text-[#101C35]">{title}</h4>
      <p className="mt-1 max-w-sm text-[11px] leading-relaxed text-[#8B91A8]">
        {message}
      </p>
    </div>
  );
}

function CurrencyTooltip({
  active,
  payload,
  label,
  currency,
}: {
  active?: boolean;
  payload?: Array<{ name?: string; value?: number; color?: string }>;
  label?: string;
  currency: string;
}) {
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div className="rounded-lg border border-[#8B91A8]/25 bg-white px-3 py-2 shadow-md text-xs">
      <p className="font-semibold text-[#101C35]">{label}</p>
      <div className="mt-1 space-y-1">
        {payload.map((entry) => (
          <div
            key={entry.name}
            className="flex items-center justify-between gap-4"
          >
            <span className="flex items-center gap-1.5 text-[#8B91A8]">
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: entry.color }}
              />
              {entry.name}
            </span>
            <span className="font-medium text-[#101C35] tabular-nums">
              {formatCurrency(entry.value ?? 0, currency)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function CountTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: Array<{ name?: string; value?: number; color?: string }>;
  label?: string;
}) {
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div className="rounded-lg border border-[#8B91A8]/25 bg-white px-3 py-2 shadow-md text-xs">
      <p className="font-semibold text-[#101C35]">{label}</p>
      <div className="mt-1 space-y-1">
        {payload.map((entry) => (
          <div
            key={entry.name}
            className="flex items-center justify-between gap-4"
          >
            <span className="flex items-center gap-1.5 text-[#8B91A8]">
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: entry.color }}
              />
              {entry.name}
            </span>
            <span className="font-medium text-[#101C35] tabular-nums">
              {formatInteger(entry.value ?? 0)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function FinancialAnalyticsSection({
  financial,
  isLoading,
}: {
  financial: AnalyticsFinancialSection | null;
  isLoading: boolean;
}) {
  const currency = financial?.currency ?? 'USD';
  const hasTrends = Boolean(
    financial?.trends.some((t) => t.revenue > 0 || t.expenses > 0)
  );
  const hasMonthly = Boolean(
    financial?.revenue_by_month.some((m) => m.revenue > 0 || m.expenses > 0)
  );

  return (
    <div className="space-y-6">
      {/* Cash Trends & Category Expenses */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <section className="rounded-xl border border-[#8B91A8]/20 bg-white p-6 shadow-xs xl:col-span-2">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h3 className="text-base font-semibold text-[#101C35]">
                Collected Revenue, Expenses &amp; Net Profit
              </h3>
              <p className="mt-0.5 text-xs text-[#8B91A8]">
                Revenue reflects actual recorded payments, never unpaid invoice totals
              </p>
            </div>
            {financial && (
              <span className="rounded-full bg-[#F5F7FB] px-2.5 py-1 text-[11px] font-medium text-[#8B91A8]">
                {financial.summary.collected_payments_count} payment(s) collected
              </span>
            )}
          </div>

          {isLoading ? (
            <div className="mt-4 h-64 animate-pulse rounded-xl bg-[#F5F7FB]" />
          ) : !hasTrends || !financial ? (
            <EmptyChartNotice
              title="No payment or expense activity in this range"
              message="Record customer payments or business expenses within the selected period to visualize revenue, expenses, and net profit trends."
            />
          ) : (
            <div className="mt-4 h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={financial.trends}
                  margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="#E6EAF2"
                  />
                  <XAxis
                    dataKey="label"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#8B91A8', fontSize: 11 }}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    width={68}
                    tick={{ fill: '#8B91A8', fontSize: 11 }}
                    tickFormatter={(v: number) => formatCurrency(v, currency)}
                  />
                  <Tooltip content={<CurrencyTooltip currency={currency} />} />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    name="Collected Revenue"
                    stroke="#2563EB"
                    fill="#2563EB"
                    fillOpacity={0.14}
                    strokeWidth={2}
                  />
                  <Area
                    type="monotone"
                    dataKey="expenses"
                    name="Expenses"
                    stroke="#22C7D6"
                    fill="#22C7D6"
                    fillOpacity={0.14}
                    strokeWidth={2}
                  />
                  <Area
                    type="monotone"
                    dataKey="net_profit"
                    name="Net Profit"
                    stroke="#101C35"
                    fill="#101C35"
                    fillOpacity={0.05}
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>

        {/* Expenses by Category */}
        <section className="rounded-xl border border-[#8B91A8]/20 bg-white p-6 shadow-xs">
          <h3 className="text-base font-semibold text-[#101C35]">
            Expenses by Category
          </h3>
          <p className="mt-0.5 text-xs text-[#8B91A8]">
            Distribution of spending across operating categories
          </p>

          {isLoading ? (
            <div className="mt-4 h-64 animate-pulse rounded-xl bg-[#F5F7FB]" />
          ) : !financial || financial.expenses_by_category.length === 0 ? (
            <EmptyChartNotice
              title="No categorized expenses"
              message="Expenses recorded during this timeframe will appear here ranked by spend."
            />
          ) : (
            <div className="mt-4 space-y-3">
              {financial.expenses_by_category.map((cat) => (
                <div key={cat.category} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-[#101C35]">
                      {cat.category}
                    </span>
                    <span className="font-semibold text-[#101C35] tabular-nums">
                      {formatCurrency(cat.amount, currency)} ({cat.share_pct}%)
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[#F5F7FB]">
                    <div
                      className="h-full rounded-full bg-[#22C7D6]"
                      style={{ width: `${Math.min(100, cat.share_pct)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Monthly Breakdown + Monthly/Quarterly + Outstanding Invoice Analysis */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <section className="rounded-xl border border-[#8B91A8]/20 bg-white p-6 shadow-xs lg:col-span-2">
          <h3 className="text-base font-semibold text-[#101C35]">
            Monthly Revenue vs. Expenses (Trailing 6 Months)
          </h3>
          <p className="mt-0.5 text-xs text-[#8B91A8]">
            Calendar month comparison of collected payments and expenses
          </p>

          {isLoading ? (
            <div className="mt-4 h-64 animate-pulse rounded-xl bg-[#F5F7FB]" />
          ) : !hasMonthly || !financial ? (
            <EmptyChartNotice
              title="No trailing 6-month cash history"
              message="Record payments or expenses to compare monthly revenue and burn."
            />
          ) : (
            <div className="mt-4 h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={financial.revenue_by_month}
                  margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="#E6EAF2"
                  />
                  <XAxis
                    dataKey="label"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#8B91A8', fontSize: 11 }}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    width={68}
                    tick={{ fill: '#8B91A8', fontSize: 11 }}
                    tickFormatter={(v: number) => formatCurrency(v, currency)}
                  />
                  <Tooltip content={<CurrencyTooltip currency={currency} />} />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Bar
                    dataKey="revenue"
                    name="Revenue"
                    fill="#2563EB"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={26}
                  />
                  <Bar
                    dataKey="expenses"
                    name="Expenses"
                    fill="#22C7D6"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={26}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>

        {/* Comparisons & Outstanding */}
        <section className="space-y-4 rounded-xl border border-[#8B91A8]/20 bg-white p-6 shadow-xs">
          <h3 className="text-base font-semibold text-[#101C35]">
            Period Comparisons &amp; Receivables
          </h3>

          {financial && (
            <div className="space-y-3 text-xs">
              <div className="rounded-lg bg-[#F5F7FB] p-3">
                <p className="font-semibold text-[#101C35]">
                  {financial.monthly_comparison.current_label} vs.{' '}
                  {financial.monthly_comparison.previous_label}
                </p>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  <div>
                    <span className="text-[#8B91A8]">Revenue</span>
                    <p className="font-semibold text-[#2563EB] tabular-nums">
                      {formatCurrency(
                        financial.monthly_comparison.current_revenue,
                        currency
                      )}
                    </p>
                  </div>
                  <div>
                    <span className="text-[#8B91A8]">Expenses</span>
                    <p className="font-semibold text-[#101C35] tabular-nums">
                      {formatCurrency(
                        financial.monthly_comparison.current_expenses,
                        currency
                      )}
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-lg bg-[#F5F7FB] p-3">
                <p className="font-semibold text-[#101C35]">
                  {financial.quarterly_comparison.current_label} vs.{' '}
                  {financial.quarterly_comparison.previous_label}
                </p>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  <div>
                    <span className="text-[#8B91A8]">Quarter Revenue</span>
                    <p className="font-semibold text-[#2563EB] tabular-nums">
                      {formatCurrency(
                        financial.quarterly_comparison.current_revenue,
                        currency
                      )}
                    </p>
                  </div>
                  <div>
                    <span className="text-[#8B91A8]">Quarter Net</span>
                    <p className="font-semibold text-[#101C35] tabular-nums">
                      {formatCurrency(
                        financial.quarterly_comparison.current_net_profit,
                        currency
                      )}
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-lg border border-[#8B91A8]/20 p-3">
                <p className="font-semibold text-[#101C35]">
                  Outstanding Invoice Breakdown
                </p>
                <div className="mt-2 space-y-1.5">
                  <div className="flex justify-between">
                    <span className="text-[#8B91A8]">Current Unpaid</span>
                    <span className="font-semibold text-[#101C35] tabular-nums">
                      {formatCurrency(
                        financial.outstanding_invoice_analysis.current_amount,
                        currency
                      )}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-rose-600">
                      Overdue (
                      {financial.outstanding_invoice_analysis.overdue_invoices_count}
                      )
                    </span>
                    <span className="font-semibold text-rose-600 tabular-nums">
                      {formatCurrency(
                        financial.outstanding_invoice_analysis.overdue_amount,
                        currency
                      )}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-[#8B91A8]/15 pt-1.5">
                    <span className="text-[#8B91A8]">Paid / Unpaid / Draft</span>
                    <span className="font-semibold text-[#101C35] tabular-nums">
                      {financial.outstanding_invoice_analysis.paid_invoices_count}{' '}
                      /{' '}
                      {
                        financial.outstanding_invoice_analysis
                          .unpaid_invoices_count
                      }{' '}
                      /{' '}
                      {
                        financial.outstanding_invoice_analysis
                          .draft_invoices_count
                      }
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export function SalesAndCustomerAnalyticsSection({
  sales,
  customers,
  isLoading,
}: {
  sales: AnalyticsSalesSection | null;
  customers: AnalyticsCustomerSection | null;
  isLoading: boolean;
}) {
  const currency = sales?.currency ?? customers?.currency ?? 'USD';
  const hasStages = Boolean(sales && sales.total_opportunities > 0);
  const hasGrowth = Boolean(
    customers && customers.growth_trends.some((g) => g.cumulative_customers > 0)
  );

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        {/* Sales Pipeline by Stage */}
        <section className="rounded-xl border border-[#8B91A8]/20 bg-white p-6 shadow-xs">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h3 className="text-base font-semibold text-[#101C35]">
                Sales Pipeline by Stage
              </h3>
              <p className="mt-0.5 text-xs text-[#8B91A8]">
                Opportunity value across stages created in selected period
              </p>
            </div>
            {sales && (
              <div className="text-right text-xs">
                <p className="font-semibold text-[#101C35] tabular-nums">
                  Win Rate:{' '}
                  {sales.conversion_rate !== null
                    ? `${sales.conversion_rate}%`
                    : '—'}
                </p>
                <p className="text-[11px] text-[#8B91A8] tabular-nums">
                  Avg Deal:{' '}
                  {sales.average_deal_value !== null
                    ? formatCurrency(sales.average_deal_value, currency)
                    : '—'}
                </p>
              </div>
            )}
          </div>

          {isLoading ? (
            <div className="mt-4 h-64 animate-pulse rounded-xl bg-[#F5F7FB]" />
          ) : !hasStages || !sales ? (
            <EmptyChartNotice
              title="No sales opportunities in this period"
              message="Create opportunities in CRM or Sales Pipeline to analyze stage distribution and conversion rates."
            />
          ) : (
            <div className="mt-4 h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={sales.stages}
                  margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="#E6EAF2"
                  />
                  <XAxis
                    dataKey="status"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#8B91A8', fontSize: 11 }}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    width={68}
                    tick={{ fill: '#8B91A8', fontSize: 11 }}
                    tickFormatter={(v: number) => formatCurrency(v, currency)}
                  />
                  <Tooltip content={<CurrencyTooltip currency={currency} />} />
                  <Bar
                    dataKey="total_value"
                    name="Stage Value"
                    fill="#2563EB"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={32}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}

          {sales && (
            <div className="mt-4 grid grid-cols-3 gap-3 border-t border-[#8B91A8]/15 pt-3 text-xs">
              <div>
                <span className="text-[#8B91A8]">Won / Lost</span>
                <p className="font-semibold text-[#101C35] tabular-nums">
                  {sales.won_opportunities} / {sales.lost_opportunities}
                </p>
              </div>
              <div>
                <span className="text-[#8B91A8]">Won Deal Value</span>
                <p className="font-semibold text-emerald-700 tabular-nums">
                  {formatCurrency(sales.won_deal_value, currency)}
                </p>
              </div>
              <div>
                <span className="text-[#8B91A8]">Lead-to-Customer</span>
                <p className="font-semibold text-[#101C35] tabular-nums">
                  {sales.lead_to_customer_rate !== null
                    ? `${sales.lead_to_customer_rate}%`
                    : '—'}
                </p>
              </div>
            </div>
          )}
        </section>

        {/* Customer Growth & Status */}
        <section className="rounded-xl border border-[#8B91A8]/20 bg-white p-6 shadow-xs">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h3 className="text-base font-semibold text-[#101C35]">
                Customer Growth Over Time
              </h3>
              <p className="mt-0.5 text-xs text-[#8B91A8]">
                Cumulative customer accounts and new additions
              </p>
            </div>
            {customers && (
              <span className="rounded-full bg-[#F5F7FB] px-2.5 py-1 text-[11px] font-medium text-[#101C35] tabular-nums">
                +{customers.new_customers} new in period
              </span>
            )}
          </div>

          {isLoading ? (
            <div className="mt-4 h-64 animate-pulse rounded-xl bg-[#F5F7FB]" />
          ) : !hasGrowth || !customers ? (
            <EmptyChartNotice
              title="No customer growth history yet"
              message="Add customers in CRM to track customer acquisition and retention trends."
            />
          ) : (
            <div className="mt-4 h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={customers.growth_trends}
                  margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="#E6EAF2"
                  />
                  <XAxis
                    dataKey="label"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#8B91A8', fontSize: 11 }}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    allowDecimals={false}
                    width={40}
                    tick={{ fill: '#8B91A8', fontSize: 11 }}
                  />
                  <Tooltip content={<CountTooltip />} />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Area
                    type="monotone"
                    dataKey="cumulative_customers"
                    name="Total Customers"
                    stroke="#2563EB"
                    fill="#2563EB"
                    fillOpacity={0.14}
                    strokeWidth={2}
                  />
                  <Area
                    type="monotone"
                    dataKey="new_customers"
                    name="New Customers"
                    stroke="#22C7D6"
                    fill="#22C7D6"
                    fillOpacity={0.2}
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}

          {customers && customers.distribution_by_status.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2 border-t border-[#8B91A8]/15 pt-3">
              {customers.distribution_by_status.map((item) => (
                <span
                  key={item.status}
                  className="rounded-full bg-[#F5F7FB] px-2.5 py-1 text-[11px] font-medium text-[#101C35] tabular-nums"
                >
                  {item.status}: {item.count} ({item.share_pct}%)
                </span>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Top Customers by Collected Revenue */}
      <section className="rounded-xl border border-[#8B91A8]/20 bg-white p-6 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-semibold text-[#101C35]">
              Top Customers by Collected Revenue
            </h3>
            <p className="mt-0.5 text-xs text-[#8B91A8]">
              Calculated strictly from recorded invoice payments during this period (unpaid invoices are excluded)
            </p>
          </div>
        </div>

        {!customers || customers.top_customers_by_revenue.length === 0 ? (
          <p className="mt-4 rounded-xl border border-dashed border-[#8B91A8]/30 bg-[#F5F7FB]/50 p-6 text-center text-xs text-[#8B91A8]">
            No collected customer payments recorded in this date range yet.
          </p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#8B91A8]/15 bg-[#F5F7FB]/80 text-[11px] font-semibold uppercase tracking-wide text-[#8B91A8]">
                  <th className="px-4 py-2.5">Customer</th>
                  <th className="px-4 py-2.5">Payments</th>
                  <th className="px-4 py-2.5 text-right">Share</th>
                  <th className="px-4 py-2.5 text-right">Collected Revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#8B91A8]/15">
                {customers.top_customers_by_revenue.map((row) => (
                  <tr key={row.customer_id}>
                    <td className="px-4 py-2.5">
                      <p className="font-semibold text-[#101C35]">
                        {row.customer_name}
                      </p>
                      {row.company_name && (
                        <p className="text-[11px] text-[#8B91A8]">
                          {row.company_name}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-2.5 tabular-nums text-[#8B91A8]">
                      {row.payments_count}
                    </td>
                    <td className="px-4 py-2.5 text-right tabular-nums text-[#8B91A8]">
                      {row.share_pct}%
                    </td>
                    <td className="px-4 py-2.5 text-right font-semibold tabular-nums text-emerald-700">
                      {formatCurrency(row.collected_revenue, currency)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

export function ProjectAndTaskAnalyticsSection({
  projects,
  tasks,
  isLoading,
}: {
  projects: AnalyticsProjectSection | null;
  tasks: AnalyticsTaskSection | null;
  isLoading: boolean;
}) {
  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
      {/* Projects Performance */}
      <section className="rounded-xl border border-[#8B91A8]/20 bg-white p-6 shadow-xs">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h3 className="text-base font-semibold text-[#101C35]">
              Project Progress &amp; Status
            </h3>
            <p className="mt-0.5 text-xs text-[#8B91A8]">
              Live completion driven by linked task progress where tasks exist
            </p>
          </div>
          {projects && (
            <span className="rounded-full bg-[#F5F7FB] px-2.5 py-1 text-[11px] font-medium text-[#101C35] tabular-nums">
              Avg:{' '}
              {projects.overall_completion_percentage !== null
                ? `${projects.overall_completion_percentage}%`
                : '—'}
            </span>
          )}
        </div>

        {isLoading ? (
          <div className="mt-4 h-64 animate-pulse rounded-xl bg-[#F5F7FB]" />
        ) : !projects || projects.total_projects === 0 ? (
          <EmptyChartNotice
            title="No projects available yet"
            message="Create projects in Project Management to track delivery status and completion comparisons."
          />
        ) : (
          <div className="mt-4 space-y-4">
            <div className="flex flex-wrap gap-2 text-[11px]">
              {projects.projects_by_status.map((item) => (
                <span
                  key={item.status}
                  className="rounded-full bg-[#F5F7FB] px-2.5 py-1 font-medium text-[#101C35] tabular-nums"
                >
                  {item.status}: {item.count}
                </span>
              ))}
              {projects.delayed_projects > 0 && (
                <span className="rounded-full bg-rose-50 px-2.5 py-1 font-semibold text-rose-700 tabular-nums">
                  Delayed: {projects.delayed_projects}
                </span>
              )}
            </div>

            <div className="space-y-3">
              {projects.progress_comparisons.map((proj) => (
                <div key={proj.id} className="space-y-1 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate font-medium text-[#101C35]">
                      {proj.name}
                      {proj.is_delayed && (
                        <span className="ml-2 text-[10px] font-semibold text-rose-600">
                          (Delayed)
                        </span>
                      )}
                    </span>
                    <span className="shrink-0 font-semibold text-[#101C35] tabular-nums">
                      {proj.progress_percentage}%
                      {proj.progress_source === 'tasks'
                        ? ` (${proj.completed_tasks}/${proj.total_tasks} tasks)`
                        : ' (manual)'}
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[#F5F7FB]">
                    <div
                      className={`h-full rounded-full ${
                        proj.is_delayed ? 'bg-rose-500' : 'bg-[#2563EB]'
                      }`}
                      style={{ width: `${proj.progress_percentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Task Distribution & Trends */}
      <section className="rounded-xl border border-[#8B91A8]/20 bg-white p-6 shadow-xs">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h3 className="text-base font-semibold text-[#101C35]">
              Task Execution &amp; Completion
            </h3>
            <p className="mt-0.5 text-xs text-[#8B91A8]">
              Workspace tasks by status, overdue count, and completion rate
            </p>
          </div>
          {tasks && (
            <span className="rounded-full bg-[#F5F7FB] px-2.5 py-1 text-[11px] font-medium text-[#101C35] tabular-nums">
              Rate:{' '}
              {tasks.completion_rate !== null ? `${tasks.completion_rate}%` : '—'}
            </span>
          )}
        </div>

        {isLoading ? (
          <div className="mt-4 h-64 animate-pulse rounded-xl bg-[#F5F7FB]" />
        ) : !tasks || tasks.total_tasks === 0 ? (
          <EmptyChartNotice
            title="No tasks tracked yet"
            message="Add tasks in Task Management to monitor workload status and completion velocity."
          />
        ) : (
          <>
            <div className="mt-4 h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={tasks.tasks_by_status}
                  margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="#E6EAF2"
                  />
                  <XAxis
                    dataKey="status"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#8B91A8', fontSize: 11 }}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    allowDecimals={false}
                    width={36}
                    tick={{ fill: '#8B91A8', fontSize: 11 }}
                  />
                  <Tooltip content={<CountTooltip />} />
                  <Bar
                    dataKey="count"
                    name="Tasks"
                    fill="#22C7D6"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={36}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-3 border-t border-[#8B91A8]/15 pt-3 text-xs">
              <div>
                <span className="text-[#8B91A8]">Total / Completed</span>
                <p className="font-semibold text-[#101C35] tabular-nums">
                  {tasks.total_tasks} / {tasks.completed_tasks}
                </p>
              </div>
              <div>
                <span className="text-[#8B91A8]">Pending</span>
                <p className="font-semibold text-[#101C35] tabular-nums">
                  {tasks.pending_tasks}
                </p>
              </div>
              <div>
                <span className="text-[#8B91A8]">Overdue</span>
                <p
                  className={`font-semibold tabular-nums ${
                    tasks.overdue_tasks > 0 ? 'text-rose-600' : 'text-[#101C35]'
                  }`}
                >
                  {tasks.overdue_tasks}
                </p>
              </div>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
