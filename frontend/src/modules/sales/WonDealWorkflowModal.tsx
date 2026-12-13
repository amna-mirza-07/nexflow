import { useEffect, useState, type FormEvent } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  FileText,
  FolderPlus,
  PartyPopper,
  X,
} from 'lucide-react';
import { PROJECT_PRIORITIES } from '../projects/projectConstants';
import { formatCurrency } from '../dashboard/formatters';
import { submitWonDealActions } from '../../services/api';
import type {
  Customer,
  Lead,
  ProjectPriority,
  WonActionsResponse,
} from '../../types/api';

interface WonDealWorkflowModalProps {
  lead: Lead | null;
  existingProjectId?: string | null;
  existingInvoiceId?: string | null;
  customers: Customer[];
  currency?: string;
  onClose: () => void;
  onCompleted: () => void;
  onOpenProjects: () => void;
  onOpenFinance: () => void;
}

export function WonDealWorkflowModal({
  lead,
  existingProjectId = null,
  existingInvoiceId = null,
  customers,
  currency = 'USD',
  onClose,
  onCompleted,
  onOpenProjects,
  onOpenFinance,
}: WonDealWorkflowModalProps) {
  const [createProject, setCreateProject] = useState(true);
  const [createInvoice, setCreateInvoice] = useState(false);
  const [customerId, setCustomerId] = useState('');
  const [projectName, setProjectName] = useState('');
  const [description, setDescription] = useState('');
  const [startDate, setStartDate] = useState('');
  const [deadline, setDeadline] = useState('');
  const [budget, setBudget] = useState('');
  const [priority, setPriority] = useState<ProjectPriority>('Medium');
  const [allowDuplicate, setAllowDuplicate] = useState(false);
  const [invoiceTitle, setInvoiceTitle] = useState('');
  const [invoiceAmount, setInvoiceAmount] = useState('');
  const [invoiceDueDate, setInvoiceDueDate] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<WonActionsResponse | null>(null);

  useEffect(() => {
    if (!lead) return;
    setCreateProject(!existingProjectId);
    setCreateInvoice(!existingInvoiceId);
    setCustomerId(lead.customer_id ?? '');
    setProjectName(lead.title);
    setDescription(lead.notes ?? '');
    setStartDate('');
    setDeadline(lead.expected_close_date ?? '');
    setBudget(lead.estimated_value ? String(lead.estimated_value) : '');
    setPriority('Medium');
    setAllowDuplicate(false);
    setInvoiceTitle(lead.title);
    setInvoiceAmount(lead.estimated_value ? String(lead.estimated_value) : '0.00');
    const due = new Date();
    due.setDate(due.getDate() + 30);
    setInvoiceDueDate(
      `${due.getFullYear()}-${String(due.getMonth() + 1).padStart(2, '0')}-${String(
        due.getDate()
      ).padStart(2, '0')}`
    );
    setError(null);
    setResult(null);
  }, [lead, existingProjectId, existingInvoiceId]);

  if (!lead) {
    return null;
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!createProject && !createInvoice) {
      onClose();
      return;
    }

    if (!customerId) {
      setError('Please select a customer before creating downstream records.');
      return;
    }
    if (createProject) {
      if (!projectName.trim()) {
        setError('Project name is required.');
        return;
      }
      if (startDate && deadline && deadline < startDate) {
        setError('Deadline cannot be earlier than the start date.');
        return;
      }
    }
    if (createInvoice) {
      if (!invoiceTitle.trim()) {
        setError('Invoice title is required.');
        return;
      }
      if (Number(invoiceAmount) < 0 || Number.isNaN(Number(invoiceAmount))) {
        setError('Invoice amount must be zero or greater.');
        return;
      }
    }

    setError(null);
    setIsSubmitting(true);
    try {
      const response = await submitWonDealActions(lead.id, {
        create_project: createProject,
        create_invoice: createInvoice,
        customer_id: customerId,
        project_name: projectName.trim(),
        description: description.trim(),
        start_date: startDate || null,
        deadline: deadline || null,
        budget: budget.trim() || null,
        priority,
        status: 'Planning',
        allow_duplicate: allowDuplicate,
        invoice_title: invoiceTitle.trim(),
        invoice_amount: invoiceAmount.trim() || '0.00',
        invoice_due_date: invoiceDueDate || null,
        allow_duplicate_invoice: allowDuplicate,
        log_handoff_note: true,
      });
      setResult(response);
      onCompleted();
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to process won deal actions.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#101C35]/50 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="won-deal-modal-title"
    >
      <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-xl border border-[#8B91A8]/20 bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between gap-3 border-b border-[#8B91A8]/15 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
              <PartyPopper className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2
                id="won-deal-modal-title"
                className="text-base font-semibold text-[#101C35]"
              >
                Deal Marked as Won
              </h2>
              <p className="mt-0.5 text-xs text-[#8B91A8]">
                {lead.title} • {formatCurrency(lead.estimated_value, currency)}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close won deal workflow"
            className="rounded-lg p-1.5 text-[#8B91A8] hover:bg-[#F5F7FB] hover:text-[#101C35]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {result ? (
          <div className="mt-5 space-y-4">
            <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-900">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
              <div className="text-xs leading-relaxed">
                <p className="font-semibold">Won Deal Workflow Completed</p>
                <p className="mt-1">{result.integration_status.message}</p>
              </div>
            </div>

            {result.created_project && (
              <div className="rounded-lg border border-[#8B91A8]/20 bg-[#F5F7FB]/70 p-3.5 text-xs">
                <p className="font-semibold text-[#101C35]">
                  Project: {result.created_project.name}
                </p>
                <p className="mt-1 text-[#8B91A8]">
                  Status: {result.created_project.status} • Priority:{' '}
                  {result.created_project.priority}
                  {result.created_project.budget !== null
                    ? ` • Budget: ${formatCurrency(result.created_project.budget, currency)}`
                    : ''}
                </p>
              </div>
            )}

            {result.created_invoice && (
              <div className="rounded-lg border border-[#2563EB]/20 bg-[#2563EB]/5 p-3.5 text-xs">
                <p className="font-semibold text-[#101C35]">
                  Draft Invoice: {result.created_invoice.invoice_number}
                </p>
                <p className="mt-1 text-[#8B91A8]">
                  Status: {result.created_invoice.status} • Total:{' '}
                  {formatCurrency(result.created_invoice.total_amount, currency)} •
                  Paid: {formatCurrency(result.created_invoice.paid_amount, currency)}
                </p>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-[#8B91A8]/30 bg-white px-4 py-2 text-xs font-medium text-[#101C35] hover:bg-[#F5F7FB]"
              >
                Stay in Pipeline
              </button>
              {result.created_invoice && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenFinance();
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#2563EB]/30 bg-[#2563EB]/5 px-4 py-2 text-xs font-medium text-[#2563EB] hover:bg-[#2563EB]/10"
                >
                  Open Finance
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              )}
              {result.created_project && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenProjects();
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-medium text-white hover:bg-[#1D4ED8]"
                >
                  Open Projects
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            {error && (
              <div
                role="alert"
                className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700"
              >
                {error}
              </div>
            )}

            <p className="text-xs leading-relaxed text-[#8B91A8]">
              Confirm whether you want to launch a client project for{' '}
              <span className="font-medium text-[#101C35]">
                {lead.contact_name}
                {lead.company_name ? ` (${lead.company_name})` : ''}
              </span>
              . Records are only created after you confirm.
            </p>

            {existingProjectId && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
                <p className="font-semibold">
                  A project is already linked to this Won opportunity
                </p>
                <p className="mt-1 text-amber-800">
                  Duplicate project creation is prevented by default. Check
                  &ldquo;Allow additional project&rdquo; below only if you
                  intentionally want another project.
                </p>
                <label className="mt-2 inline-flex cursor-pointer items-center gap-2 font-medium">
                  <input
                    type="checkbox"
                    checked={allowDuplicate}
                    onChange={(e) => setAllowDuplicate(e.target.checked)}
                    className="h-3.5 w-3.5 rounded border-amber-400 text-[#2563EB]"
                  />
                  <span>Allow additional project for this opportunity</span>
                </label>
              </div>
            )}

            {/* Create Project Option */}
            <div className="rounded-xl border border-[#8B91A8]/20 bg-[#F5F7FB]/60 p-4">
              <label className="flex cursor-pointer items-center gap-2.5 text-xs font-semibold text-[#101C35]">
                <input
                  type="checkbox"
                  checked={createProject}
                  onChange={(e) => setCreateProject(e.target.checked)}
                  className="h-4 w-4 rounded border-[#8B91A8]/40 text-[#2563EB]"
                />
                <FolderPlus className="h-4 w-4 text-[#2563EB]" />
                <span>Create a Project for this Won Opportunity</span>
              </label>

              {createProject && (
                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-medium text-[#101C35]">
                      Project Name <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={projectName}
                      onChange={(e) => setProjectName(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-[#8B91A8]/25 bg-white px-3 py-1.5 text-xs text-[#101C35] focus:border-[#2563EB] focus:outline-none"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-medium text-[#101C35]">
                      Customer <span className="text-rose-500">*</span>
                    </label>
                    <select
                      required
                      value={customerId}
                      onChange={(e) => setCustomerId(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-[#8B91A8]/25 bg-white px-3 py-1.5 text-xs text-[#101C35] focus:border-[#2563EB] focus:outline-none"
                    >
                      <option value="">Select customer...</option>
                      {customers.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.full_name}
                          {c.company_name ? ` — ${c.company_name}` : ''}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium text-[#101C35]">
                      Start Date
                    </label>
                    <input
                      type="date"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-[#8B91A8]/25 bg-white px-2.5 py-1.5 text-xs text-[#101C35] focus:border-[#2563EB] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium text-[#101C35]">
                      Deadline
                    </label>
                    <input
                      type="date"
                      value={deadline}
                      onChange={(e) => setDeadline(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-[#8B91A8]/25 bg-white px-2.5 py-1.5 text-xs text-[#101C35] focus:border-[#2563EB] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium text-[#101C35]">
                      Budget (USD)
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={budget}
                      onChange={(e) => setBudget(e.target.value)}
                      placeholder="0.00"
                      className="mt-1 w-full rounded-lg border border-[#8B91A8]/25 bg-white px-2.5 py-1.5 text-xs text-[#101C35] tabular-nums focus:border-[#2563EB] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium text-[#101C35]">
                      Priority
                    </label>
                    <select
                      value={priority}
                      onChange={(e) =>
                        setPriority(e.target.value as ProjectPriority)
                      }
                      className="mt-1 w-full rounded-lg border border-[#8B91A8]/25 bg-white px-2.5 py-1.5 text-xs text-[#101C35] focus:border-[#2563EB] focus:outline-none"
                    >
                      {PROJECT_PRIORITIES.map((p) => (
                        <option key={p} value={p}>
                          {p}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-medium text-[#101C35]">
                      Description
                    </label>
                    <textarea
                      rows={2}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Project scope and initial deliverables..."
                      className="mt-1 w-full rounded-lg border border-[#8B91A8]/25 bg-white px-2.5 py-1.5 text-xs text-[#101C35] focus:border-[#2563EB] focus:outline-none"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Create Draft Invoice Option */}
            <div className="rounded-xl border border-[#8B91A8]/20 bg-[#F5F7FB]/60 p-4">
              <label className="flex cursor-pointer items-center gap-2.5 text-xs font-semibold text-[#101C35]">
                <input
                  type="checkbox"
                  checked={createInvoice}
                  onChange={(e) => setCreateInvoice(e.target.checked)}
                  className="h-4 w-4 rounded border-[#8B91A8]/40 text-[#2563EB]"
                />
                <FileText className="h-4 w-4 text-[#2563EB]" />
                <span>Create Draft Invoice for this Won Opportunity</span>
              </label>

              {existingInvoiceId && (
                <p className="mt-2 text-[11px] font-medium text-amber-800">
                  A draft invoice is already linked to this opportunity. Duplicate creation is prevented unless allowed above.
                </p>
              )}

              {createInvoice && (
                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-medium text-[#101C35]">
                      Invoice Title <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={invoiceTitle}
                      onChange={(e) => setInvoiceTitle(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-[#8B91A8]/25 bg-white px-3 py-1.5 text-xs text-[#101C35] focus:border-[#2563EB] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-[#101C35]">
                      Invoice Amount ({currency})
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={invoiceAmount}
                      onChange={(e) => setInvoiceAmount(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-[#8B91A8]/25 bg-white px-2.5 py-1.5 text-xs text-[#101C35] tabular-nums focus:border-[#2563EB] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-[#101C35]">
                      Due Date
                    </label>
                    <input
                      type="date"
                      value={invoiceDueDate}
                      onChange={(e) => setInvoiceDueDate(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-[#8B91A8]/25 bg-white px-2.5 py-1.5 text-xs text-[#101C35] focus:border-[#2563EB] focus:outline-none"
                    />
                  </div>
                  {!createProject && (
                    <div className="sm:col-span-2">
                      <label className="block text-[11px] font-medium text-[#101C35]">
                        Customer <span className="text-rose-500">*</span>
                      </label>
                      <select
                        required
                        value={customerId}
                        onChange={(e) => setCustomerId(e.target.value)}
                        className="mt-1 w-full rounded-lg border border-[#8B91A8]/25 bg-white px-3 py-1.5 text-xs text-[#101C35] focus:border-[#2563EB] focus:outline-none"
                      >
                        <option value="">Select customer...</option>
                        {customers.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.full_name}
                            {c.company_name ? ` — ${c.company_name}` : ''}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                  <p className="sm:col-span-2 text-[11px] text-[#8B91A8]">
                    Creates a Draft invoice with $0.00 paid. Payments are recorded later when funds are received.
                  </p>
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-2.5 border-t border-[#8B91A8]/15 pt-4">
              <button
                type="button"
                onClick={onClose}
                disabled={isSubmitting}
                className="rounded-lg border border-[#8B91A8]/30 bg-white px-4 py-2 text-xs font-medium text-[#101C35] hover:bg-[#F5F7FB]"
              >
                Skip for Now
              </button>
              <button
                type="submit"
                disabled={
                  isSubmitting ||
                  (!createProject && !createInvoice) ||
                  (createProject && Boolean(existingProjectId) && !allowDuplicate) ||
                  (createInvoice && Boolean(existingInvoiceId) && !allowDuplicate)
                }
                className="rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-medium text-white hover:bg-[#1D4ED8] disabled:opacity-50"
              >
                {isSubmitting ? 'Creating...' : 'Confirm & Create'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
