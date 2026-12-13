import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  Building2,
  Calendar,
  CalendarPlus,
  CheckCircle2,
  Circle,
  Globe,
  Mail,
  MessageSquarePlus,
  Pencil,
  Phone,
  UserCheck,
  X,
} from 'lucide-react';
import {
  CUSTOMER_STATUS_BADGE,
  INTERACTION_TYPES,
  LEAD_STATUSES,
  LEAD_STATUS_BADGE,
} from '../crm/crmConstants';
import {
  formatActivityTimestamp,
  formatCurrency,
  formatShortDate,
} from '../dashboard/formatters';
import {
  createCustomerInteraction,
  createFollowUp,
  fetchOpportunityDetail,
  updateFollowUp,
} from '../../services/api';
import type {
  FollowUp,
  InteractionType,
  Lead,
  LeadStatus,
  OpportunityDetailData,
} from '../../types/api';

interface OpportunityDetailModalProps {
  leadId: string | null;
  onClose: () => void;
  onEdit: (lead: Lead) => void;
  onMoveStage: (lead: Lead, status: LeadStatus) => Promise<void>;
  onDataChanged: () => void;
}

export function OpportunityDetailModal({
  leadId,
  onClose,
  onEdit,
  onMoveStage,
  onDataChanged,
}: OpportunityDetailModalProps) {
  const [detail, setDetail] = useState<OpportunityDetailData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [interactionType, setInteractionType] = useState<InteractionType>('Note');
  const [interactionSummary, setInteractionSummary] = useState('');
  const [isSavingInteraction, setIsSavingInteraction] = useState(false);

  const [followUpTitle, setFollowUpTitle] = useState('');
  const [followUpDueDate, setFollowUpDueDate] = useState('');
  const [isSavingFollowUp, setIsSavingFollowUp] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const loadDetail = useCallback(
    (signal?: AbortSignal) => {
      if (!leadId) return;
      setIsLoading(true);
      setError(null);
      fetchOpportunityDetail(leadId, signal)
        .then((res) => setDetail(res))
        .catch((err: unknown) => {
          if (err instanceof DOMException && err.name === 'AbortError') return;
          setError(
            err instanceof Error
              ? err.message
              : 'Unable to load opportunity details.'
          );
        })
        .finally(() => {
          if (!signal?.aborted) setIsLoading(false);
        });
    },
    [leadId]
  );

  useEffect(() => {
    if (!leadId) {
      setDetail(null);
      return;
    }
    const controller = new AbortController();
    loadDetail(controller.signal);
    return () => controller.abort();
  }, [leadId, loadDetail]);

  if (!leadId) {
    return null;
  }

  const lead = detail?.opportunity;
  const customer = detail?.customer;

  const handleLogInteraction = async (e: FormEvent) => {
    e.preventDefault();
    if (!lead?.customer_id || !interactionSummary.trim()) return;
    setActionError(null);
    setIsSavingInteraction(true);
    try {
      await createCustomerInteraction(lead.customer_id, {
        lead_id: lead.id,
        interaction_type: interactionType,
        summary: interactionSummary.trim(),
      });
      setInteractionSummary('');
      loadDetail();
      onDataChanged();
    } catch (err: unknown) {
      setActionError(
        err instanceof Error ? err.message : 'Unable to log interaction.'
      );
    } finally {
      setIsSavingInteraction(false);
    }
  };

  const handleScheduleFollowUp = async (e: FormEvent) => {
    e.preventDefault();
    if (!lead || !followUpTitle.trim() || !followUpDueDate) return;
    setActionError(null);
    setIsSavingFollowUp(true);
    try {
      await createFollowUp({
        customer_id: lead.customer_id,
        lead_id: lead.id,
        title: followUpTitle.trim(),
        due_date: followUpDueDate,
      });
      setFollowUpTitle('');
      setFollowUpDueDate('');
      loadDetail();
      onDataChanged();
    } catch (err: unknown) {
      setActionError(
        err instanceof Error ? err.message : 'Unable to schedule follow-up.'
      );
    } finally {
      setIsSavingFollowUp(false);
    }
  };

  const handleToggleFollowUp = async (item: FollowUp) => {
    setActionError(null);
    try {
      await updateFollowUp(item.id, {
        status: item.status === 'Completed' ? 'Pending' : 'Completed',
      });
      loadDetail();
      onDataChanged();
    } catch (err: unknown) {
      setActionError(
        err instanceof Error ? err.message : 'Unable to update follow-up.'
      );
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#101C35]/50 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="opportunity-detail-title"
    >
      <div className="flex h-full w-full max-w-2xl flex-col bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[#8B91A8]/20 px-6 py-4">
          <div>
            <h2
              id="opportunity-detail-title"
              className="text-lg font-semibold text-[#101C35]"
            >
              {lead?.title ?? 'Deal Details'}
            </h2>
            {lead && (
              <p className="mt-0.5 text-xs text-[#8B91A8]">
                {lead.contact_name}
                {lead.company_name ? ` • ${lead.company_name}` : ''}
              </p>
            )}
          </div>
          <div className="flex items-center gap-2">
            {lead && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onEdit(lead);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#8B91A8]/30 px-3 py-1.5 text-xs font-medium text-[#101C35] hover:bg-[#F5F7FB]"
              >
                <Pencil className="h-3.5 w-3.5" />
                Edit Deal
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close deal details"
              className="rounded-lg p-1.5 text-[#8B91A8] hover:bg-[#F5F7FB] hover:text-[#101C35]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-6 overflow-y-auto p-6">
          {actionError && (
            <div
              role="alert"
              className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700"
            >
              {actionError}
            </div>
          )}

          {isLoading ? (
            <div className="space-y-4">
              <div className="h-24 animate-pulse rounded-xl bg-[#F5F7FB]" />
              <div className="h-28 animate-pulse rounded-xl bg-[#F5F7FB]" />
              <div className="h-32 animate-pulse rounded-xl bg-[#F5F7FB]" />
            </div>
          ) : error ? (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-xs text-rose-700">
              {error}
            </div>
          ) : lead && detail ? (
            <>
              {/* Deal Summary Strip */}
              <div className="grid grid-cols-1 gap-4 rounded-xl bg-[#F5F7FB] p-4 sm:grid-cols-3">
                <div>
                  <p className="text-[11px] font-medium text-[#8B91A8]">
                    Estimated Deal Value
                  </p>
                  <p className="mt-1 text-lg font-semibold text-[#101C35] tabular-nums">
                    {formatCurrency(lead.estimated_value)}
                  </p>
                </div>

                <div>
                  <p className="text-[11px] font-medium text-[#8B91A8]">
                    Current Stage
                  </p>
                  <select
                    aria-label="Change opportunity stage"
                    value={lead.status}
                    onChange={async (e) => {
                      const next = e.target.value as LeadStatus;
                      await onMoveStage(lead, next);
                      setDetail((prev) =>
                        prev
                          ? {
                              ...prev,
                              opportunity: { ...prev.opportunity, status: next },
                            }
                          : prev
                      );
                    }}
                    className={`mt-1 rounded-full border px-2.5 py-1 text-xs font-semibold focus:outline-none ${LEAD_STATUS_BADGE[lead.status]}`}
                  >
                    {LEAD_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <p className="text-[11px] font-medium text-[#8B91A8]">
                    Lead Source
                  </p>
                  <p className="mt-1 text-sm font-medium text-[#101C35]">
                    {lead.source}
                  </p>
                </div>
              </div>

              {/* Lead Metadata & Notes */}
              <section className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-2">
                <div className="flex items-center gap-2 text-[#101C35]">
                  <Calendar className="h-4 w-4 text-[#8B91A8]" />
                  <span>
                    Expected Close: {formatShortDate(lead.expected_close_date)}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-[#101C35]">
                  <Calendar className="h-4 w-4 text-[#2563EB]" />
                  <span>
                    Next Follow-up: {formatShortDate(lead.follow_up_date)}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-[#101C35]">
                  <Mail className="h-4 w-4 text-[#8B91A8]" />
                  <span>{lead.email || 'No email provided'}</span>
                </div>
                <div className="flex items-center gap-2 text-[#101C35]">
                  <Phone className="h-4 w-4 text-[#8B91A8]" />
                  <span>{lead.phone || 'No phone provided'}</span>
                </div>
                <div className="flex items-center gap-2 text-[#101C35] sm:col-span-2">
                  <UserCheck className="h-4 w-4 text-[#8B91A8]" />
                  <span>Assigned to: {lead.assigned_to || 'Unassigned'}</span>
                </div>
              </section>

              <section>
                <h3 className="text-xs font-semibold text-[#101C35]">Notes</h3>
                <p className="mt-1.5 rounded-lg border border-[#8B91A8]/15 bg-[#F5F7FB]/50 p-3 text-xs leading-relaxed text-[#101C35]">
                  {lead.notes || 'No deal notes recorded yet.'}
                </p>
              </section>

              {/* Associated Customer Profile */}
              <section className="rounded-xl border border-[#8B91A8]/20 bg-white p-4">
                <h3 className="text-xs font-semibold uppercase tracking-wide text-[#8B91A8]">
                  Associated Customer Profile
                </h3>
                {customer ? (
                  <div className="mt-3 space-y-2 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-sm font-semibold text-[#101C35]">
                          {customer.full_name}
                        </p>
                        {customer.company_name && (
                          <p className="mt-0.5 flex items-center gap-1 text-[#8B91A8]">
                            <Building2 className="h-3.5 w-3.5" />
                            {customer.company_name}
                          </p>
                        )}
                      </div>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${CUSTOMER_STATUS_BADGE[customer.status]}`}
                      >
                        {customer.customer_type} • {customer.status}
                      </span>
                    </div>
                    <div className="grid grid-cols-1 gap-2 pt-2 text-[#101C35] sm:grid-cols-2">
                      <span className="flex items-center gap-1.5">
                        <Mail className="h-3.5 w-3.5 text-[#8B91A8]" />
                        {customer.email || '—'}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Phone className="h-3.5 w-3.5 text-[#8B91A8]" />
                        {customer.phone || '—'}
                      </span>
                      {customer.website && (
                        <span className="flex items-center gap-1.5 sm:col-span-2">
                          <Globe className="h-3.5 w-3.5 text-[#8B91A8]" />
                          <a
                            href={customer.website}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[#2563EB] hover:underline"
                          >
                            {customer.website}
                          </a>
                        </span>
                      )}
                    </div>
                  </div>
                ) : (
                  <p className="mt-2 text-xs text-[#8B91A8]">
                    This opportunity is not linked to a CRM customer profile
                    yet. Click &ldquo;Edit Deal&rdquo; to associate one.
                  </p>
                )}
              </section>

              {/* Follow-ups */}
              <section>
                <div className="flex items-center gap-2">
                  <CalendarPlus className="h-4 w-4 text-[#2563EB]" />
                  <h3 className="text-sm font-semibold text-[#101C35]">
                    Follow-ups ({detail.follow_ups.length})
                  </h3>
                </div>

                <form
                  onSubmit={handleScheduleFollowUp}
                  className="mt-2.5 grid grid-cols-1 gap-2 rounded-xl border border-[#8B91A8]/20 bg-[#F5F7FB]/60 p-3 sm:grid-cols-3"
                >
                  <input
                    type="text"
                    required
                    value={followUpTitle}
                    onChange={(e) => setFollowUpTitle(e.target.value)}
                    placeholder="Next follow-up action..."
                    className="rounded-lg border border-[#8B91A8]/25 bg-white px-2.5 py-1.5 text-xs text-[#101C35] focus:border-[#2563EB] focus:outline-none sm:col-span-2"
                  />
                  <div className="flex gap-2">
                    <input
                      type="date"
                      required
                      value={followUpDueDate}
                      onChange={(e) => setFollowUpDueDate(e.target.value)}
                      className="min-w-0 flex-1 rounded-lg border border-[#8B91A8]/25 bg-white px-2 py-1.5 text-xs text-[#101C35] focus:border-[#2563EB] focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={isSavingFollowUp}
                      className="shrink-0 rounded-lg bg-[#2563EB] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#1D4ED8] disabled:opacity-60"
                    >
                      Add
                    </button>
                  </div>
                </form>

                {detail.follow_ups.length === 0 ? (
                  <p className="mt-2 text-xs text-[#8B91A8]">
                    No follow-ups scheduled for this deal.
                  </p>
                ) : (
                  <ul className="mt-2.5 space-y-2">
                    {detail.follow_ups.map((item) => {
                      const isDone = item.status === 'Completed';
                      return (
                        <li
                          key={item.id}
                          className="flex items-start gap-2.5 rounded-lg border border-[#8B91A8]/20 p-3 text-xs"
                        >
                          <button
                            type="button"
                            onClick={() => handleToggleFollowUp(item)}
                            aria-label={
                              isDone
                                ? 'Mark follow-up as pending'
                                : 'Mark follow-up as completed'
                            }
                            className="mt-0.5"
                          >
                            {isDone ? (
                              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                            ) : (
                              <Circle className="h-4 w-4 text-[#8B91A8] hover:text-[#2563EB]" />
                            )}
                          </button>
                          <div>
                            <p
                              className={`font-medium ${
                                isDone
                                  ? 'text-[#8B91A8] line-through'
                                  : 'text-[#101C35]'
                              }`}
                            >
                              {item.title}
                            </p>
                            <p className="mt-0.5 text-[11px] text-[#8B91A8]">
                              Due {formatShortDate(item.due_date)} •{' '}
                              {item.status}
                            </p>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </section>

              {/* Interaction History */}
              <section>
                <div className="flex items-center gap-2">
                  <MessageSquarePlus className="h-4 w-4 text-[#7C6CF2]" />
                  <h3 className="text-sm font-semibold text-[#101C35]">
                    Interaction History ({detail.interactions.length})
                  </h3>
                </div>

                {lead.customer_id && (
                  <form
                    onSubmit={handleLogInteraction}
                    className="mt-2.5 flex flex-col gap-2 rounded-xl border border-[#8B91A8]/20 bg-[#F5F7FB]/60 p-3 sm:flex-row"
                  >
                    <select
                      value={interactionType}
                      onChange={(e) =>
                        setInteractionType(e.target.value as InteractionType)
                      }
                      className="rounded-lg border border-[#8B91A8]/25 bg-white px-2.5 py-1.5 text-xs text-[#101C35] focus:border-[#2563EB] focus:outline-none"
                    >
                      {INTERACTION_TYPES.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                    <input
                      type="text"
                      required
                      value={interactionSummary}
                      onChange={(e) => setInteractionSummary(e.target.value)}
                      placeholder="Log call, email, or meeting note..."
                      className="flex-1 rounded-lg border border-[#8B91A8]/25 bg-white px-2.5 py-1.5 text-xs text-[#101C35] focus:border-[#2563EB] focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={isSavingInteraction}
                      className="rounded-lg bg-[#101C35] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#101C35]/90 disabled:opacity-60"
                    >
                      Log
                    </button>
                  </form>
                )}

                {detail.interactions.length === 0 ? (
                  <p className="mt-2 text-xs text-[#8B91A8]">
                    No interactions recorded for this opportunity yet.
                  </p>
                ) : (
                  <ul className="mt-2.5 space-y-2">
                    {detail.interactions.map((item) => (
                      <li
                        key={item.id}
                        className="rounded-lg border border-[#8B91A8]/20 p-3 text-xs"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-medium text-[#101C35]">
                            <span className="mr-2 rounded bg-[#7C6CF2]/12 px-2 py-0.5 text-[11px] font-medium text-[#7C6CF2]">
                              {item.interaction_type}
                            </span>
                            {item.summary}
                          </span>
                          <span className="shrink-0 text-[11px] text-[#8B91A8]">
                            {formatActivityTimestamp(item.occurred_at)}
                          </span>
                        </div>
                        {item.notes && (
                          <p className="mt-1 text-[#8B91A8]">{item.notes}</p>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
}
