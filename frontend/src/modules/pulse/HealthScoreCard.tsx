import {
  Activity,
  CheckCircle2,
  CreditCard,
  FolderKanban,
  ListChecks,
  TrendingUp,
} from 'lucide-react';
import type { PulseHealthPillar, PulseHealthScore } from '../../types/api';

interface HealthScoreCardProps {
  health: PulseHealthScore | null;
  isLoading: boolean;
}

const BAND_STYLES: Record<
  string,
  { badge: string; ring: string; bar: string; text: string }
> = {
  Healthy: {
    badge: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    ring: '#10B981',
    bar: 'bg-emerald-500',
    text: 'text-emerald-700',
  },
  'Attention Needed': {
    badge: 'border-amber-200 bg-amber-50 text-amber-800',
    ring: '#F59E0B',
    bar: 'bg-amber-500',
    text: 'text-amber-700',
  },
  'At Risk': {
    badge: 'border-orange-200 bg-orange-50 text-orange-800',
    ring: '#EA580C',
    bar: 'bg-orange-500',
    text: 'text-orange-700',
  },
  Critical: {
    badge: 'border-rose-200 bg-rose-50 text-rose-700',
    ring: '#E11D48',
    bar: 'bg-rose-600',
    text: 'text-rose-700',
  },
  'No Data': {
    badge: 'border-slate-200 bg-slate-50 text-slate-600',
    ring: '#8B91A8',
    bar: 'bg-slate-300',
    text: 'text-slate-600',
  },
};

function pillarIcon(key: PulseHealthPillar['key']) {
  switch (key) {
    case 'financial':
      return CreditCard;
    case 'projects':
      return FolderKanban;
    case 'tasks':
      return ListChecks;
    case 'sales_crm':
      return TrendingUp;
  }
}

export function HealthScoreCard({ health, isLoading }: HealthScoreCardProps) {
  if (isLoading) {
    return (
      <section className="rounded-2xl border border-[#8B91A8]/20 bg-white p-6 shadow-xs">
        <div className="h-40 animate-pulse rounded-xl bg-[#F5F7FB]" />
      </section>
    );
  }

  if (!health) {
    return null;
  }

  const bandStyle = BAND_STYLES[health.band] ?? BAND_STYLES['No Data'];
  const scoreValue = health.score;
  const pct = scoreValue !== null ? Math.max(0, Math.min(100, scoreValue)) : 0;
  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (pct / 100) * circumference;

  return (
    <section className="rounded-2xl border border-[#8B91A8]/20 bg-white p-6 shadow-xs">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
        {/* Left: Health Score Dial */}
        <div className="flex flex-col items-center gap-4 border-b border-[#8B91A8]/15 pb-6 sm:flex-row lg:col-span-4 lg:border-b-0 lg:border-r lg:pb-0 lg:pr-6">
          <div className="relative flex h-28 w-28 shrink-0 items-center justify-center">
            <svg className="h-28 w-28 -rotate-90" viewBox="0 0 104 104" aria-hidden="true">
              <circle
                cx="52"
                cy="52"
                r={radius}
                fill="none"
                stroke="#F1F5F9"
                strokeWidth="10"
              />
              {scoreValue !== null && (
                <circle
                  cx="52"
                  cy="52"
                  r={radius}
                  fill="none"
                  stroke={bandStyle.ring}
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                />
              )}
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-bold tabular-nums text-[#101C35]">
                {scoreValue !== null ? scoreValue : '—'}
              </span>
              <span className="text-[11px] font-medium text-[#8B91A8]">
                / {health.max_score}
              </span>
            </div>
          </div>

          <div className="text-center sm:text-left">
            <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
              <span className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-[#8B91A8]">
                <Activity className="h-3.5 w-3.5 text-[#22C7D6]" />
                Business Health
              </span>
            </div>
            <div className="mt-1.5">
              <span
                className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${bandStyle.badge}`}
              >
                {health.band}
              </span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-[#64748B]">
              {health.summary}
            </p>
          </div>
        </div>

        {/* Right: 4 Transparent Pillar Breakdowns */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:col-span-8">
          {health.pillars.map((pillar) => {
            const Icon = pillarIcon(pillar.key);
            const pStyle = BAND_STYLES[pillar.status] ?? BAND_STYLES['No Data'];
            const pPct =
              pillar.score !== null
                ? Math.max(0, Math.min(100, (pillar.score / pillar.max_score) * 100))
                : 0;

            return (
              <div
                key={pillar.key}
                className="flex flex-col justify-between rounded-xl border border-[#8B91A8]/15 bg-[#F5F7FB]/60 p-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white text-[#2563EB] shadow-2xs">
                        <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                      <span className="text-sm font-semibold text-[#101C35]">
                        {pillar.label}
                      </span>
                    </div>
                    <span className="text-xs font-semibold tabular-nums text-[#101C35]">
                      {pillar.score !== null
                        ? `${pillar.score}/${pillar.max_score}`
                        : '—'}
                    </span>
                  </div>

                  <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                    <div
                      className={`h-full rounded-full ${pStyle.bar}`}
                      style={{ width: `${pPct}%` }}
                    />
                  </div>
                </div>

                <ul className="mt-3 space-y-1">
                  {pillar.factors.map((factor) => (
                    <li
                      key={factor}
                      className="flex items-start gap-1.5 text-xs text-[#64748B]"
                    >
                      <CheckCircle2
                        className={`mt-0.5 h-3 w-3 shrink-0 ${pStyle.text}`}
                        aria-hidden="true"
                      />
                      <span>{factor}</span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
