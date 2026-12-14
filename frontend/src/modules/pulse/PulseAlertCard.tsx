import {
  ArrowUpRight,
  CalendarClock,
  Check,
  CheckCircle2,
  Clock,
  Lightbulb,
  RotateCcw,
  Sparkles,
  XCircle,
} from 'lucide-react';
import type { ActiveNavSection } from '../../layouts/DashboardLayout';
import type {
  PulseAlert,
  PulseAlertStatus,
  PulseSeverity,
} from '../../types/api';

interface PulseAlertCardProps {
  alert: PulseAlert;
  persistenceReady: boolean;
  isUpdating: boolean;
  onUpdateStatus: (alertId: string, nextStatus: PulseAlertStatus) => void;
  onNavigate: (section: ActiveNavSection) => void;
}

const SEVERITY_STYLES: Record<PulseSeverity, string> = {
  Critical: 'border-rose-300 bg-rose-100 text-rose-800',
  High: 'border-rose-200 bg-rose-50 text-rose-700',
  Medium: 'border-amber-200 bg-amber-50 text-amber-800',
  Low: 'border-[#2563EB]/25 bg-[#2563EB]/10 text-[#2563EB]',
};

const STATUS_STYLES: Record<PulseAlertStatus, string> = {
  Active: 'border-slate-200 bg-white text-[#101C35]',
  Acknowledged: 'border-cyan-200 bg-cyan-50 text-cyan-800',
  Resolved: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  Dismissed: 'border-slate-200 bg-slate-100 text-slate-600',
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

export function PulseAlertCard({
  alert,
  persistenceReady,
  isUpdating,
  onUpdateStatus,
  onNavigate,
}: PulseAlertCardProps) {
  const isOpen = alert.status === 'Active' || alert.status === 'Acknowledged';
  const canNavigate =
    alert.module_section !== 'pulse' && alert.module_section !== undefined;

  return (
    <article className="rounded-2xl border border-[#8B91A8]/20 bg-white p-5 shadow-xs transition hover:border-[#2563EB]/30">
      {/* Header Row */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${SEVERITY_STYLES[alert.severity]}`}
            >
              {alert.severity}
            </span>
            <span
              className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${STATUS_STYLES[alert.status]}`}
            >
              {alert.status}
              {alert.status === 'Resolved' && alert.resolved_by === 'auto'
                ? ' (Auto)'
                : ''}
            </span>
            <span className="rounded-md bg-[#F5F7FB] px-2 py-0.5 text-xs font-medium text-[#64748B]">
              {alert.module}
            </span>
            {alert.metric_value && (
              <span className="rounded-md bg-[#101C35]/5 px-2 py-0.5 text-xs font-semibold tabular-nums text-[#101C35]">
                {alert.metric_value}
              </span>
            )}
          </div>

          <h3 className="mt-2.5 text-base font-semibold text-[#101C35]">
            {alert.title}
          </h3>
          <p className="mt-1 text-sm leading-relaxed text-[#64748B]">
            {alert.description}
          </p>
        </div>

        {/* Navigation Link to Affected Module */}
        {canNavigate && (
          <button
            type="button"
            onClick={() => onNavigate(alert.module_section)}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-[#2563EB]/25 bg-[#2563EB]/8 px-3 py-1.5 text-xs font-semibold text-[#2563EB] transition hover:bg-[#2563EB] hover:text-white"
          >
            <span>Open {alert.module}</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Why It Matters + Recommended Action */}
      <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
        <div
          className="rounded-xl border border-[#7C6CF2]/20 p-3.5"
          style={{ backgroundColor: 'rgba(124, 108, 242, 0.06)' }}
        >
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#5B4CD4]">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Why It Matters</span>
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-[#101C35]">
            {alert.why_it_matters}
          </p>
        </div>

        <div className="rounded-xl border border-[#2563EB]/20 bg-[#2563EB]/5 p-3.5">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#2563EB]">
            <Lightbulb className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Recommended Action</span>
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-[#101C35]">
            {alert.recommended_action}
          </p>
        </div>
      </div>

      {/* Footer: Record Reference, Timestamps, Status Actions */}
      <div className="mt-4 flex flex-col gap-3 border-t border-[#8B91A8]/15 pt-3.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-[#8B91A8]">
          {alert.record_label && (
            <span>
              Record:{' '}
              <strong className="font-medium text-[#101C35]">
                {alert.record_label}
              </strong>
            </span>
          )}
          {alert.due_date && (
            <span className="inline-flex items-center gap-1">
              <CalendarClock className="h-3 w-3" aria-hidden="true" />
              Due {alert.due_date}
            </span>
          )}
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3 w-3" aria-hidden="true" />
            Detected {formatDateTime(alert.first_detected_at)}
          </span>
          <span>Updated {formatDateTime(alert.last_detected_at)}</span>
          {alert.resolved_at && (
            <span className="text-emerald-700">
              Resolved {formatDateTime(alert.resolved_at)}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!persistenceReady ? (
            <span className="text-[11px] text-amber-700">
              Apply migration 0006 to manage alert status
            </span>
          ) : isOpen ? (
            <>
              {alert.status === 'Active' && (
                <button
                  type="button"
                  disabled={isUpdating}
                  onClick={() => onUpdateStatus(alert.id, 'Acknowledged')}
                  className="inline-flex items-center gap-1 rounded-lg border border-cyan-200 bg-cyan-50 px-2.5 py-1 text-xs font-medium text-cyan-800 transition hover:bg-cyan-100 disabled:opacity-50"
                >
                  <Check className="h-3.5 w-3.5" />
                  Acknowledge
                </button>
              )}
              <button
                type="button"
                disabled={isUpdating}
                onClick={() => onUpdateStatus(alert.id, 'Resolved')}
                className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700 transition hover:bg-emerald-100 disabled:opacity-50"
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                Resolve
              </button>
              <button
                type="button"
                disabled={isUpdating}
                onClick={() => onUpdateStatus(alert.id, 'Dismissed')}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
              >
                <XCircle className="h-3.5 w-3.5" />
                Dismiss
              </button>
            </>
          ) : (
            <button
              type="button"
              disabled={isUpdating}
              onClick={() => onUpdateStatus(alert.id, 'Active')}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-[#101C35] transition hover:bg-slate-50 disabled:opacity-50"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reopen Alert
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
