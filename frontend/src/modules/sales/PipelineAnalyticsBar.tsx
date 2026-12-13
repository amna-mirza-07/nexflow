import {
  Briefcase,
  CheckCircle2,
  Percent,
  TrendingUp,
  Trophy,
  XCircle,
} from 'lucide-react';
import { KpiCard } from '../../components/KpiCard';
import { LEAD_STATUSES, LEAD_STATUS_BADGE } from '../crm/crmConstants';
import { formatCurrency, formatInteger } from '../dashboard/formatters';
import type { SalesPipelineAnalytics } from '../../types/api';

interface PipelineAnalyticsBarProps {
  analytics: SalesPipelineAnalytics | null;
  isLoading: boolean;
}

export function PipelineAnalyticsBar({
  analytics,
  isLoading,
}: PipelineAnalyticsBarProps) {
  const currency = analytics?.currency ?? 'USD';
  const hasConversion =
    analytics?.conversion_rate !== null &&
    analytics?.conversion_rate !== undefined;

  return (
    <div className="space-y-4">
      {/* Core Pipeline Metrics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <KpiCard
          title="Active Opportunities"
          formattedValue={formatInteger(analytics?.total_active_opportunities)}
          hasValue={analytics !== null}
          description="Open deals in New, Contacted, Interested, or Negotiation"
          icon={Briefcase}
          accent="blue"
          isLoading={isLoading}
        />
        <KpiCard
          title="Active Pipeline Value"
          formattedValue={formatCurrency(
            analytics?.total_active_pipeline_value,
            currency
          )}
          hasValue={analytics !== null}
          description="Total estimated value of active open deals"
          icon={TrendingUp}
          accent="cyan"
          isLoading={isLoading}
        />
        <KpiCard
          title="Won Deal Value"
          formattedValue={formatCurrency(analytics?.won_deal_value, currency)}
          hasValue={analytics !== null}
          description="Total revenue value across closed-won deals"
          icon={Trophy}
          accent="violet"
          isLoading={isLoading}
        />
        <KpiCard
          title="Won Deals"
          formattedValue={formatInteger(analytics?.won_deals_count)}
          hasValue={analytics !== null}
          description="Opportunities successfully closed as Won"
          icon={CheckCircle2}
          accent="cyan"
          isLoading={isLoading}
        />
        <KpiCard
          title="Lost Deals"
          formattedValue={formatInteger(analytics?.lost_deals_count)}
          hasValue={analytics !== null}
          description="Closed-lost opportunities excluded from active pipeline"
          icon={XCircle}
          accent="navy"
          isLoading={isLoading}
        />
        <KpiCard
          title="Conversion Rate"
          formattedValue={
            hasConversion ? `${analytics!.conversion_rate!.toFixed(1)}%` : '—'
          }
          hasValue={analytics !== null && hasConversion}
          description="Won deals divided by all closed deals (Won + Lost)"
          icon={Percent}
          accent="blue"
          isLoading={isLoading}
          emptyLabel="No closed deals (Won or Lost) yet"
        />
      </div>

      {/* Stage Breakdown Strip */}
      <section
        aria-label="Deals and Value by Stage"
        className="rounded-xl border border-[#8B91A8]/20 bg-white p-4 shadow-xs"
      >
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-[#8B91A8]">
            Stage Breakdown
          </h3>
          <span className="text-[11px] text-[#8B91A8]">
            Deals &amp; value by stage
          </span>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
          {LEAD_STATUSES.map((stage) => {
            const count = analytics?.deals_by_stage[stage] ?? 0;
            const value = analytics?.pipeline_value_by_stage[stage] ?? 0;
            return (
              <div
                key={stage}
                className="rounded-lg border border-[#8B91A8]/15 bg-[#F5F7FB]/60 p-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${LEAD_STATUS_BADGE[stage]}`}
                  >
                    {stage}
                  </span>
                  <span className="text-xs font-semibold text-[#101C35] tabular-nums">
                    {isLoading ? '—' : count}
                  </span>
                </div>
                <p className="mt-2 text-xs font-semibold text-[#101C35] tabular-nums">
                  {isLoading ? '—' : formatCurrency(value, currency)}
                </p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
