import { useEffect, useState, type FormEvent } from 'react';
import { CreditCard, X } from 'lucide-react';
import { PAYMENT_METHODS } from './financeConstants';
import { formatCurrency } from '../dashboard/formatters';
import type { Invoice, PaymentInput, PaymentMethod } from '../../types/api';

interface RecordPaymentModalProps {
  invoice: Invoice | null;
  currency?: string;
  onSubmit: (invoiceId: string, data: PaymentInput) => Promise<void>;
  onClose: () => void;
}

function getLocalToday(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function RecordPaymentModal({
  invoice,
  currency = 'USD',
  onSubmit,
  onClose,
}: RecordPaymentModalProps) {
  const [amount, setAmount] = useState('');
  const [paymentDate, setPaymentDate] = useState('');
  const [paymentMethod, setPaymentMethod] =
    useState<PaymentMethod>('Bank Transfer');
  const [reference, setReference] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!invoice) return;
    setAmount(String(invoice.balance_due));
    setPaymentDate(getLocalToday());
    setPaymentMethod('Bank Transfer');
    setReference('');
    setNotes('');
    setError(null);
  }, [invoice]);

  if (!invoice) {
    return null;
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const parsedAmount = Number(amount);
    if (!amount.trim() || Number.isNaN(parsedAmount) || parsedAmount <= 0) {
      setError('Payment amount must be greater than zero.');
      return;
    }
    if (parsedAmount > invoice.balance_due) {
      setError(
        `Payment amount cannot exceed remaining balance (${formatCurrency(
          invoice.balance_due,
          currency
        )}).`
      );
      return;
    }

    setIsSaving(true);
    try {
      await onSubmit(invoice.id, {
        amount: amount.trim(),
        payment_date: paymentDate || undefined,
        payment_method: paymentMethod,
        reference: reference.trim(),
        notes: notes.trim(),
      });
      onClose();
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : 'Unable to record payment.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#101C35]/50 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="record-payment-title"
    >
      <div className="w-full max-w-md rounded-xl border border-[#8B91A8]/20 bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between gap-3 border-b border-[#8B91A8]/15 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#2563EB]/10 text-[#2563EB]">
              <CreditCard className="h-4 w-4" />
            </div>
            <div>
              <h2
                id="record-payment-title"
                className="text-base font-semibold text-[#101C35]"
              >
                Record Payment
              </h2>
              <p className="text-xs text-[#8B91A8]">
                {invoice.invoice_number}
                {invoice.customer_name ? ` • ${invoice.customer_name}` : ''}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close payment modal"
            className="rounded-lg p-1.5 text-[#8B91A8] hover:bg-[#F5F7FB] hover:text-[#101C35]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Balance Summary */}
        <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-[#F5F7FB] p-3 text-xs">
          <div>
            <p className="text-[11px] text-[#8B91A8]">Total</p>
            <p className="font-semibold text-[#101C35] tabular-nums">
              {formatCurrency(invoice.total_amount, currency)}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-[#8B91A8]">Paid</p>
            <p className="font-semibold text-emerald-700 tabular-nums">
              {formatCurrency(invoice.paid_amount, currency)}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-[#8B91A8]">Balance Due</p>
            <p className="font-semibold text-[#2563EB] tabular-nums">
              {formatCurrency(invoice.balance_due, currency)}
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {error && (
            <div
              role="alert"
              className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700"
            >
              {error}
            </div>
          )}

          <div>
            <div className="flex items-center justify-between">
              <label className="block text-xs font-medium text-[#101C35]">
                Amount Received ({currency}) <span className="text-rose-500">*</span>
              </label>
              <button
                type="button"
                onClick={() => setAmount(String(invoice.balance_due))}
                className="text-[11px] font-medium text-[#2563EB] hover:underline"
              >
                Use Full Balance
              </button>
            </div>
            <input
              type="number"
              min="0.01"
              max={invoice.balance_due}
              step="0.01"
              required
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-[#8B91A8]/30 px-3 py-2 text-sm text-[#101C35] tabular-nums focus:border-[#2563EB] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#101C35]">
                Payment Date <span className="text-rose-500">*</span>
              </label>
              <input
                type="date"
                required
                value={paymentDate}
                onChange={(e) => setPaymentDate(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-[#8B91A8]/30 px-2.5 py-2 text-sm text-[#101C35] focus:border-[#2563EB] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#101C35]">
                Method
              </label>
              <select
                value={paymentMethod}
                onChange={(e) =>
                  setPaymentMethod(e.target.value as PaymentMethod)
                }
                className="mt-1.5 w-full rounded-lg border border-[#8B91A8]/30 bg-white px-2.5 py-2 text-sm text-[#101C35] focus:border-[#2563EB] focus:outline-none"
              >
                {PAYMENT_METHODS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#101C35]">
              Reference / Transaction ID
            </label>
            <input
              type="text"
              value={reference}
              onChange={(e) => setReference(e.target.value)}
              placeholder="e.g. WIRE-4829 or Stripe #ch_..."
              className="mt-1.5 w-full rounded-lg border border-[#8B91A8]/30 px-3 py-2 text-sm text-[#101C35] focus:border-[#2563EB] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#101C35]">
              Notes
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Optional payment memo..."
              className="mt-1.5 w-full rounded-lg border border-[#8B91A8]/30 px-3 py-2 text-sm text-[#101C35] focus:border-[#2563EB] focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 border-t border-[#8B91A8]/15 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              className="rounded-lg border border-[#8B91A8]/30 px-4 py-2 text-xs font-medium text-[#101C35] hover:bg-[#F5F7FB]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-medium text-white hover:bg-[#1D4ED8] disabled:opacity-60"
            >
              {isSaving ? 'Recording...' : 'Record Payment'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
