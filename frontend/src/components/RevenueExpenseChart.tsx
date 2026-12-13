import { BarChart3 } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formatCurrency } from '../modules/dashboard/formatters';
import type { MonthlyFinancialPoint } from '../types/api';

interface RevenueExpenseChartProps {
  data: MonthlyFinancialPoint[];
  currency: string;
  isLoading: boolean;
  databaseConfigured: boolean;
}

interface ChartTooltipProps {
  active?: boolean;
  payload?: Array<{
    name?: string;
    value?: number;
    color?: string;
  }>;
  label?: string;
  currency: string;
}

function CustomFinancialTooltip({
  active,
  payload,
  label,
  currency,
}: ChartTooltipProps) {
  if (!active || !payload || payload.length === 0) {
    return null;
  }

  return (
    <div className="rounded-lg border border-[#8B91A8]/25 bg-white px-3.5 py-2.5 shadow-md">
      <p className="text-xs font-semibold text-[#101C35]">{label}</p>
      <div className="mt-1.5 space-y-1">
        {payload.map((entry) => (
          <div
            key={entry.name}
            className="flex items-center justify-between gap-4 text-xs"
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

export function RevenueExpenseChart({
  data,
  currency,
  isLoading,
  databaseConfigured,
}: RevenueExpenseChartProps) {
  return (
    <section className="rounded-xl border border-[#8B91A8]/20 bg-white p-6 shadow-xs">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-[#101C35]">
            Monthly Revenue &amp; Expenses
          </h2>
          <p className="mt-0.5 text-xs text-[#8B91A8]">
            Money coming in vs. money spent over the last 6 months
          </p>
        </div>
        <span className="rounded-full bg-[#F5F7FB] px-2.5 py-1 text-xs font-medium text-[#8B91A8]">
          Last 6 Months
        </span>
      </div>

      {isLoading ? (
        <div className="mt-6 flex h-72 items-end gap-4 rounded-lg bg-[#F5F7FB]/70 p-6">
          {[45, 70, 55, 80, 65, 90].map((height, idx) => (
            <div key={idx} className="flex flex-1 items-end gap-1.5">
              <div
                className="w-full animate-pulse rounded-t bg-[#8B91A8]/20"
                style={{ height: `${height}%` }}
              />
              <div
                className="w-full animate-pulse rounded-t bg-[#8B91A8]/15"
                style={{ height: `${Math.max(25, height - 22)}%` }}
              />
            </div>
          ))}
        </div>
      ) : data.length === 0 ? (
        <div className="mt-6 flex h-72 flex-col items-center justify-center rounded-xl border border-dashed border-[#8B91A8]/30 bg-[#F5F7FB]/60 px-6 text-center">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#2563EB]/10 text-[#2563EB]">
            <BarChart3 className="h-5 w-5" aria-hidden="true" />
          </div>
          <h3 className="mt-3 text-sm font-semibold text-[#101C35]">
            No financial history yet
          </h3>
          <p className="mt-1 max-w-md text-xs leading-relaxed text-[#8B91A8]">
            {databaseConfigured
              ? 'Your 6-month revenue and expense chart will appear automatically once income and expense records are added in Financial Management.'
              : 'Connect your Supabase database and record income or expenses in Financial Management to see your 6-month cash trend here.'}
          </p>
        </div>
      ) : (
        <div className="mt-6 h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data}
              margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
              barGap={6}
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
                tick={{ fill: '#8B91A8', fontSize: 12 }}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#8B91A8', fontSize: 12 }}
                width={68}
                tickFormatter={(value: number) =>
                  formatCurrency(value, currency)
                }
              />
              <Tooltip
                cursor={{ fill: '#F5F7FB' }}
                content={<CustomFinancialTooltip currency={currency} />}
              />
              <Legend
                wrapperStyle={{ fontSize: '12px', paddingTop: '12px' }}
                iconType="circle"
              />
              <Bar
                dataKey="revenue"
                name="Revenue"
                fill="#2563EB"
                radius={[6, 6, 0, 0]}
                maxBarSize={28}
              />
              <Bar
                dataKey="expenses"
                name="Expenses"
                fill="#22C7D6"
                radius={[6, 6, 0, 0]}
                maxBarSize={28}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}
