import type { LucideIcon } from 'lucide-react';
import { ArrowDownRight, ArrowUpRight } from 'lucide-react';

export type KpiAccent = 'blue' | 'cyan' | 'violet' | 'navy';

interface KpiCardProps {
  title: string;
  formattedValue: string;
  hasValue: boolean;
  description: string;
  icon: LucideIcon;
  accent?: KpiAccent;
  changePct?: number | null;
  changeLabel?: string;
  positiveIsGood?: boolean;
  isLoading?: boolean;
  emptyLabel?: string;
}

const ACCENT_STYLES: Record<KpiAccent, { iconBg: string; iconText: string }> = {
  blue: {
    iconBg: 'bg-[#2563EB]/10',
    iconText: 'text-[#2563EB]',
  },
  cyan: {
    iconBg: 'bg-[#22C7D6]/12',
    iconText: 'text-[#0E9AA8]',
  },
  violet: {
    iconBg: 'bg-[#7C6CF2]/12',
    iconText: 'text-[#7C6CF2]',
  },
  navy: {
    iconBg: 'bg-[#101C35]/8',
    iconText: 'text-[#101C35]',
  },
};

export function KpiCard({
  title,
  formattedValue,
  hasValue,
  description,
  icon: Icon,
  accent = 'blue',
  changePct = null,
  changeLabel = 'vs last month',
  positiveIsGood = true,
  isLoading = false,
  emptyLabel = 'No data available yet',
}: KpiCardProps) {
  const styles = ACCENT_STYLES[accent];

  if (isLoading) {
    return (
      <article className="rounded-xl border border-[#8B91A8]/20 bg-white p-5 shadow-xs">
        <div className="flex items-start justify-between gap-3">
          <div className="h-4 w-32 animate-pulse rounded bg-[#F5F7FB]" />
          <div className="h-10 w-10 animate-pulse rounded-lg bg-[#F5F7FB]" />
        </div>
        <div className="mt-4 h-8 w-28 animate-pulse rounded bg-[#F5F7FB]" />
        <div className="mt-3 h-3.5 w-44 animate-pulse rounded bg-[#F5F7FB]" />
      </article>
    );
  }

  const showTrend =
    hasValue && changePct !== null && changePct !== undefined && !Number.isNaN(changePct);
  const isUp = (changePct ?? 0) >= 0;
  const isFavorable = positiveIsGood ? isUp : !isUp;

  return (
    <article className="group rounded-xl border border-[#8B91A8]/20 bg-white p-5 shadow-xs transition-all duration-150 hover:border-[#2563EB]/30 hover:shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-medium text-[#8B91A8]">{title}</h3>
          <div className="mt-2 flex items-baseline gap-2.5">
            <span className="text-2xl font-semibold tracking-tight text-[#101C35] tabular-nums">
              {hasValue ? formattedValue : '—'}
            </span>
            {showTrend && (
              <span
                className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-xs font-medium tabular-nums ${
                  isFavorable
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'bg-amber-50 text-amber-700'
                }`}
              >
                {isUp ? (
                  <ArrowUpRight className="h-3.5 w-3.5" />
                ) : (
                  <ArrowDownRight className="h-3.5 w-3.5" />
                )}
                {Math.abs(changePct!).toFixed(1)}% {changeLabel}
              </span>
            )}
          </div>
        </div>

        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${styles.iconBg} ${styles.iconText}`}
        >
          <Icon className="h-5 w-5" aria-hidden="true" />
        </div>
      </div>

      <p className="mt-3 text-xs leading-relaxed text-[#8B91A8]">
        {hasValue ? description : emptyLabel}
      </p>
    </article>
  );
}
