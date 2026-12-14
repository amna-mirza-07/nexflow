import { AlertCircle, BellRing, CalendarClock } from 'lucide-react';
import type { AlertSeverity, AttentionAlertItem } from '../../types/api';

interface AttentionAlertsPanelProps {
  alerts: AttentionAlertItem[];
  isLoading: boolean;
  onOpenPulse?: () => void;
}

const SEVERITY_BADGES: Record<AlertSeverity, string> = {
  critical: 'bg-rose-100 text-rose-800 border-rose-300',
  high: 'bg-rose-50 text-rose-700 border-rose-200',
  medium: 'bg-amber-50 text-amber-700 border-amber-200',
  low: 'bg-[#2563EB]/10 text-[#2563EB] border-[#2563EB]/20',
};

export function AttentionAlertsPanel({
  alerts,
  isLoading,
  onOpenPulse,
}: AttentionAlertsPanelProps) {
  return (
    <section className="flex flex-col rounded-xl border border-[#8B91A8]/20 bg-white p-6 shadow-xs">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-[#101C35]">
            What Needs Your Attention?
          </h2>
          <p className="mt-0.5 text-xs text-[#8B91A8]">
            Priority signals from Business Pulse and connected modules
          </p>
        </div>
        {onOpenPulse ? (
          <button
            type="button"
            onClick={onOpenPulse}
            className="inline-flex items-center gap-1 rounded-full bg-[#7C6CF2]/12 px-2.5 py-1 text-xs font-medium text-[#7C6CF2] transition hover:bg-[#7C6CF2]/20"
          >
            <BellRing className="h-3.5 w-3.5" aria-hidden="true" />
            Open Pulse
          </button>
        ) : (
          <span className="inline-flex items-center gap-1 rounded-full bg-[#7C6CF2]/12 px-2.5 py-1 text-xs font-medium text-[#7C6CF2]">
            <BellRing className="h-3.5 w-3.5" aria-hidden="true" />
            Pulse
          </span>
        )}
      </div>

      {isLoading ? (
        <div className="mt-5 space-y-3">
          {[1, 2, 3].map((row) => (
            <div
              key={row}
              className="h-16 animate-pulse rounded-lg bg-[#F5F7FB]"
            />
          ))}
        </div>
      ) : alerts.length === 0 ? (
        <div className="mt-5 flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-[#8B91A8]/30 bg-[#F5F7FB]/60 px-5 py-8 text-center">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#7C6CF2]/12 text-[#7C6CF2]">
            <AlertCircle className="h-5 w-5" aria-hidden="true" />
          </div>
          <h3 className="mt-3 text-sm font-semibold text-[#101C35]">
            No active attention alerts
          </h3>
          <p className="mt-1 max-w-sm text-xs leading-relaxed text-[#8B91A8]">
            Alerts for overdue invoices, approaching project deadlines, overdue
            tasks, and customer follow-ups will appear here automatically.
          </p>
        </div>
      ) : (
        <ul className="mt-5 space-y-3">
          {alerts.map((alert) => (
            <li
              key={alert.id}
              className="rounded-lg border border-[#8B91A8]/15 bg-[#F5F7FB]/60 p-3.5 transition-colors hover:border-[#2563EB]/25"
            >
              <div className="flex items-start justify-between gap-2">
                <p className="text-sm font-medium text-[#101C35]">
                  {alert.title}
                </p>
                <span
                  className={`shrink-0 rounded-full border px-2 py-0.5 text-[11px] font-medium capitalize ${SEVERITY_BADGES[alert.severity]}`}
                >
                  {alert.severity}
                </span>
              </div>
              {alert.description && (
                <p className="mt-1 text-xs text-[#8B91A8]">
                  {alert.description}
                </p>
              )}
              <div className="mt-2 flex items-center gap-3 text-[11px] text-[#8B91A8]">
                <span>{alert.module}</span>
                {alert.due_date && (
                  <span className="inline-flex items-center gap-1">
                    <CalendarClock className="h-3 w-3" aria-hidden="true" />
                    {alert.due_date}
                  </span>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
