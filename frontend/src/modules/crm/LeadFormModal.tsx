import { useEffect, useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import { LEAD_SOURCES, LEAD_STATUSES } from './crmConstants';
import type {
  Customer,
  Lead,
  LeadInput,
  LeadSource,
  LeadStatus,
} from '../../types/api';

interface LeadFormModalProps {
  isOpen: boolean;
  initialLead: Lead | null;
  defaultCustomerId?: string | null;
  customers: Customer[];
  onSubmit: (data: LeadInput) => Promise<void>;
  onClose: () => void;
}

export function LeadFormModal({
  isOpen,
  initialLead,
  defaultCustomerId = null,
  customers,
  onSubmit,
  onClose,
}: LeadFormModalProps) {
  const [title, setTitle] = useState('');
  const [customerId, setCustomerId] = useState<string>('');
  const [contactName, setContactName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [source, setSource] = useState<LeadSource>('Inbound');
  const [estimatedValue, setEstimatedValue] = useState('0');
  const [expectedCloseDate, setExpectedCloseDate] = useState('');
  const [assignedTo, setAssignedTo] = useState('');
  const [followUpDate, setFollowUpDate] = useState('');
  const [status, setStatus] = useState<LeadStatus>('New');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const linkedId = initialLead?.customer_id ?? defaultCustomerId ?? '';
    const linkedCustomer = customers.find((c) => c.id === linkedId);

    setTitle(initialLead?.title ?? '');
    setCustomerId(linkedId);
    setContactName(initialLead?.contact_name ?? linkedCustomer?.full_name ?? '');
    setCompanyName(initialLead?.company_name ?? linkedCustomer?.company_name ?? '');
    setEmail(initialLead?.email ?? linkedCustomer?.email ?? '');
    setPhone(initialLead?.phone ?? linkedCustomer?.phone ?? '');
    setSource(initialLead?.source ?? 'Inbound');
    setEstimatedValue(
      initialLead ? String(initialLead.estimated_value ?? 0) : '0'
    );
    setExpectedCloseDate(initialLead?.expected_close_date ?? '');
    setAssignedTo(initialLead?.assigned_to ?? '');
    setFollowUpDate(initialLead?.follow_up_date ?? '');
    setStatus(initialLead?.status ?? 'New');
    setNotes(initialLead?.notes ?? '');
    setError(null);
  }, [isOpen, initialLead, defaultCustomerId, customers]);

  if (!isOpen) {
    return null;
  }

  const handleCustomerLinkChange = (newId: string) => {
    setCustomerId(newId);
    const matched = customers.find((c) => c.id === newId);
    if (matched) {
      if (!contactName.trim()) setContactName(matched.full_name);
      if (!companyName.trim()) setCompanyName(matched.company_name);
      if (!email.trim()) setEmail(matched.email);
      if (!phone.trim()) setPhone(matched.phone);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!title.trim()) {
      setError('Lead title is required.');
      return;
    }
    if (!contactName.trim()) {
      setError('Customer or contact name is required.');
      return;
    }

    setIsSaving(true);
    try {
      await onSubmit({
        customer_id: customerId || null,
        title: title.trim(),
        contact_name: contactName.trim(),
        company_name: companyName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        source,
        estimated_value: estimatedValue.trim() || '0',
        expected_close_date: expectedCloseDate || null,
        assigned_to: assignedTo.trim(),
        follow_up_date: followUpDate || null,
        status,
        notes: notes.trim(),
      });
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to save lead.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#101C35]/50 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="lead-modal-title"
    >
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-[#8B91A8]/20 bg-white p-6 shadow-xl">
        <div className="flex items-center justify-between border-b border-[#8B91A8]/15 pb-4">
          <div>
            <h2
              id="lead-modal-title"
              className="text-base font-semibold text-[#101C35]"
            >
              {initialLead ? 'Edit Lead' : 'Create Lead'}
            </h2>
            <p className="mt-0.5 text-xs text-[#8B91A8]">
              Track an opportunity from initial outreach to close
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-[#8B91A8] hover:bg-[#F5F7FB] hover:text-[#101C35]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {error && (
            <div
              role="alert"
              className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700"
            >
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#101C35]">
                Lead Title <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Annual Team Plan Expansion"
                className="mt-1.5 w-full rounded-lg border border-[#8B91A8]/30 px-3 py-2 text-sm text-[#101C35] focus:border-[#2563EB] focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#101C35]">
                Link Existing Customer (Optional)
              </label>
              <select
                value={customerId}
                onChange={(e) => handleCustomerLinkChange(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-[#8B91A8]/30 bg-white px-3 py-2 text-sm text-[#101C35] focus:border-[#2563EB] focus:outline-none"
              >
                <option value="">Standalone lead (no customer linked)</option>
                {customers.map((customer) => (
                  <option key={customer.id} value={customer.id}>
                    {customer.full_name}
                    {customer.company_name ? ` — ${customer.company_name}` : ''}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#101C35]">
                Customer / Contact Name <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
                placeholder="e.g. Alex Rivera"
                className="mt-1.5 w-full rounded-lg border border-[#8B91A8]/30 px-3 py-2 text-sm text-[#101C35] focus:border-[#2563EB] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#101C35]">
                Company
              </label>
              <input
                type="text"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="e.g. Rivera Logistics"
                className="mt-1.5 w-full rounded-lg border border-[#8B91A8]/30 px-3 py-2 text-sm text-[#101C35] focus:border-[#2563EB] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#101C35]">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="contact@company.com"
                className="mt-1.5 w-full rounded-lg border border-[#8B91A8]/30 px-3 py-2 text-sm text-[#101C35] focus:border-[#2563EB] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#101C35]">
                Phone
              </label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+1 (555) 234-5678"
                className="mt-1.5 w-full rounded-lg border border-[#8B91A8]/30 px-3 py-2 text-sm text-[#101C35] focus:border-[#2563EB] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#101C35]">
                Source
              </label>
              <select
                value={source}
                onChange={(e) => setSource(e.target.value as LeadSource)}
                className="mt-1.5 w-full rounded-lg border border-[#8B91A8]/30 bg-white px-3 py-2 text-sm text-[#101C35] focus:border-[#2563EB] focus:outline-none"
              >
                {LEAD_SOURCES.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#101C35]">
                Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as LeadStatus)}
                className="mt-1.5 w-full rounded-lg border border-[#8B91A8]/30 bg-white px-3 py-2 text-sm text-[#101C35] focus:border-[#2563EB] focus:outline-none"
              >
                {LEAD_STATUSES.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#101C35]">
                Estimated Deal Value (USD)
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={estimatedValue}
                onChange={(e) => setEstimatedValue(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-[#8B91A8]/30 px-3 py-2 text-sm text-[#101C35] tabular-nums focus:border-[#2563EB] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#101C35]">
                Expected Closing Date
              </label>
              <input
                type="date"
                value={expectedCloseDate}
                onChange={(e) => setExpectedCloseDate(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-[#8B91A8]/30 px-3 py-2 text-sm text-[#101C35] focus:border-[#2563EB] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#101C35]">
                Assigned Team Member
              </label>
              <input
                type="text"
                value={assignedTo}
                onChange={(e) => setAssignedTo(e.target.value)}
                placeholder="e.g. Founder / Account Owner"
                className="mt-1.5 w-full rounded-lg border border-[#8B91A8]/30 px-3 py-2 text-sm text-[#101C35] focus:border-[#2563EB] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#101C35]">
                Follow-up Date
              </label>
              <input
                type="date"
                value={followUpDate}
                onChange={(e) => setFollowUpDate(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-[#8B91A8]/30 px-3 py-2 text-sm text-[#101C35] focus:border-[#2563EB] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#101C35]">
              Notes
            </label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Deal context, requirements, or next steps..."
              className="mt-1.5 w-full rounded-lg border border-[#8B91A8]/30 px-3 py-2 text-sm text-[#101C35] focus:border-[#2563EB] focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 border-t border-[#8B91A8]/15 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              className="rounded-lg border border-[#8B91A8]/30 bg-white px-4 py-2 text-xs font-medium text-[#101C35] hover:bg-[#F5F7FB]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-medium text-white hover:bg-[#1D4ED8] disabled:opacity-60"
            >
              {isSaving
                ? 'Saving...'
                : initialLead
                  ? 'Save Changes'
                  : 'Create Lead'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
