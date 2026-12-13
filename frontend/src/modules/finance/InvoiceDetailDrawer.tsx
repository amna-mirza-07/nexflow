import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  Building2,
  Calendar,
  CreditCard,
  FolderKanban,
  Pencil,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { INVOICE_STATUS_BADGE } from './financeConstants';
import { formatCurrency, formatShortDate } from '../dashboard/formatters';
import {
  deleteInvoicePayment,
  fetchInvoiceDetail,
} from '../../services/api';
import type {
  Invoice,
  InvoiceDetailData,
  InvoiceItem,
} from '../../types/api';

interface InvoiceDetailDrawerProps {
  invoiceId: string | null;
  currency?: string;
  onClose: () => void;
  onEdit: (invoice: Invoice, items: InvoiceItem[]) => void;
  onRecordPayment: (invoice: Invoice) => void;
  onDelete: (invoice: Invoice) => void;
  onDataChanged: () => void;
}

export function InvoiceDetailDrawer({
  invoiceId,
  currency = 'USD',
  onClose,
  onEdit,
  onRecordPayment,
  onDelete,
  onDataChanged,
}: InvoiceDetailDrawerProps) {
  const [detail, setDetail] = useState<InvoiceDetailData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [deletingPaymentId, setDeletingPaymentId] = useState<string | null>(null);

  const loadDetail = useCallback(
    (signal?: AbortSignal) => {
      if (!invoiceId) return;
      setIsLoading(true);
      setError(null);
      fetchInvoiceDetail(invoiceId, signal)
        .then((res) => setDetail(res))
        .catch((err: unknown) => {
          if (err instanceof DOMException && err.name === 'AbortError') return;
          setError(
            err instanceof Error
              ? err.message
              : 'Unable to load invoice details.'
          );
        })
        .finally(() => {
          if (!signal?.aborted) setIsLoading(false);
        });
    },
    [invoiceId]
  );

  useEffect(() => {
    if (!invoiceId) {
      setDetail(null);
      return;
    }
    const controller = new AbortController();
    loadDetail(controller.signal);
    return () => controller.abort();
  }, [invoiceId, loadDetail]);

  if (!invoiceId) {
    return null;
  }

  const invoice = detail?.invoice;
  const canRecordPayment =
    Boolean(invoice) &&
    invoice!.status !== 'Cancelled' &&
    invoice!.status !== 'Paid' &&
    invoice!.balance_due > 0;

  const handleDeletePayment = async (paymentId: string) => {
    setDeletingPaymentId(paymentId);
    setError(null);
    try {
      await deleteInvoicePayment(paymentId);
      loadDetail();
      onDataChanged();
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : 'Unable to delete payment.'
      );
    } finally {
      setDeletingPaymentId(null);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#101C35]/50 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="invoice-detail-title"
    >
      <div className="flex h-full w-full max-w-2xl flex-col bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[#8B91A8]/20 px-6 py-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2
                id="invoice-detail-title"
                className="text-lg font-semibold text-[#101C35]"
              >
                {invoice?.invoice_number ?? 'Invoice Details'}
              </h2>
              {invoice && (
                <span
                  className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${INVOICE_STATUS_BADGE[invoice.status]}`}
                >
                  {invoice.status}
                </span>
              )}
              {invoice?.is_overdue && (
                <span className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-2 py-0.5 text-[11px] font-medium text-rose-700">
                  <AlertCircle className="h-3 w-3" />
                  Overdue
                </span>
              )}
            </div>
            {invoice?.title && (
              <p className="mt-0.5 text-xs text-[#8B91A8]">{invoice.title}</p>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {canRecordPayment && invoice && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onRecordPayment(invoice);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#1D4ED8]"
              >
                <Plus className="h-3.5 w-3.5" />
                Record Payment
              </button>
            )}
            {invoice && detail && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onEdit(invoice, detail.items);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#8B91A8]/30 px-3 py-1.5 text-xs font-medium text-[#101C35] hover:bg-[#F5F7FB]"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onDelete(invoice);
                  }}
                  aria-label="Delete invoice"
                  className="rounded-lg border border-rose-200 bg-rose-50 p-1.5 text-rose-700 hover:bg-rose-100"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close invoice details"
              className="rounded-lg p-1.5 text-[#8B91A8] hover:bg-[#F5F7FB] hover:text-[#101C35]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-6 overflow-y-auto p-6">
          {isLoading ? (
            <div className="space-y-4">
              <div className="h-24 animate-pulse rounded-xl bg-[#F5F7FB]" />
              <div className="h-40 animate-pulse rounded-xl bg-[#F5F7FB]" />
              <div className="h-32 animate-pulse rounded-xl bg-[#F5F7FB]" />
            </div>
          ) : error ? (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-xs text-rose-700">
              {error}
            </div>
          ) : invoice && detail ? (
            <>
              {/* Financial Summary Strip */}
              <div className="grid grid-cols-1 gap-4 rounded-xl bg-[#F5F7FB] p-4 sm:grid-cols-3">
                <div>
                  <p className="text-[11px] font-medium text-[#8B91A8]">
                    Total Amount
                  </p>
                  <p className="mt-1 text-base font-semibold text-[#101C35] tabular-nums">
                    {formatCurrency(invoice.total_amount, currency)}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-medium text-[#8B91A8]">
                    Paid to Date
                  </p>
                  <p className="mt-1 text-base font-semibold text-emerald-700 tabular-nums">
                    {formatCurrency(invoice.paid_amount, currency)}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-medium text-[#8B91A8]">
                    Balance Remaining
                  </p>
                  <p className="mt-1 text-base font-semibold text-[#2563EB] tabular-nums">
                    {formatCurrency(invoice.balance_due, currency)}
                  </p>
                </div>
              </div>

              {/* Customer, Project & Dates */}
              <section className="grid grid-cols-1 gap-4 rounded-xl border border-[#8B91A8]/20 p-4 sm:grid-cols-2 text-xs">
                <div className="space-y-1.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-[#8B91A8]">
                    Billed To
                  </p>
                  {detail.customer ? (
                    <>
                      <p className="text-sm font-semibold text-[#101C35]">
                        {detail.customer.full_name}
                      </p>
                      {detail.customer.company_name && (
                        <p className="flex items-center gap-1.5 text-[#8B91A8]">
                          <Building2 className="h-3.5 w-3.5" />
                          {detail.customer.company_name}
                        </p>
                      )}
                    </>
                  ) : (
                    <p className="text-[#8B91A8]">Customer not linked</p>
                  )}
                  {detail.project && (
                    <p className="flex items-center gap-1.5 pt-1 font-medium text-[#2563EB]">
                      <FolderKanban className="h-3.5 w-3.5" />
                      {detail.project.name}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-[#8B91A8]">
                    Billing Dates
                  </p>
                  <div className="flex items-center gap-2 text-[#101C35]">
                    <Calendar className="h-4 w-4 text-[#8B91A8]" />
                    <span>Issue Date: {formatShortDate(invoice.issue_date)}</span>
                  </div>
                  <div className="flex items-center gap-2 text-[#101C35]">
                    <Calendar
                      className={`h-4 w-4 ${
                        invoice.is_overdue ? 'text-rose-600' : 'text-[#2563EB]'
                      }`}
                    />
                    <span
                      className={
                        invoice.is_overdue ? 'font-semibold text-rose-700' : ''
                      }
                    >
                      Due Date: {formatShortDate(invoice.due_date)}
                    </span>
                  </div>
                </div>
              </section>

              {/* Line Items */}
              <section className="overflow-hidden rounded-xl border border-[#8B91A8]/20">
                <div className="border-b border-[#8B91A8]/15 bg-[#F5F7FB]/80 px-4 py-2.5 text-xs font-semibold text-[#101C35]">
                  Line Items ({detail.items.length})
                </div>
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#8B91A8]/15 text-[11px] font-medium text-[#8B91A8]">
                      <th className="px-4 py-2">Description</th>
                      <th className="px-4 py-2 text-right">Qty</th>
                      <th className="px-4 py-2 text-right">Unit Price</th>
                      <th className="px-4 py-2 text-right">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#8B91A8]/15">
                    {detail.items.map((item) => (
                      <tr key={item.id}>
                        <td className="px-4 py-2.5 font-medium text-[#101C35]">
                          {item.description}
                        </td>
                        <td className="px-4 py-2.5 text-right tabular-nums text-[#8B91A8]">
                          {item.quantity}
                        </td>
                        <td className="px-4 py-2.5 text-right tabular-nums text-[#8B91A8]">
                          {formatCurrency(item.unit_price, currency)}
                        </td>
                        <td className="px-4 py-2.5 text-right font-semibold tabular-nums text-[#101C35]">
                          {formatCurrency(item.line_total, currency)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div className="space-y-1 border-t border-[#8B91A8]/15 bg-[#F5F7FB]/50 px-4 py-3 text-xs">
                  <div className="flex justify-between text-[#8B91A8]">
                    <span>Subtotal</span>
                    <span className="tabular-nums text-[#101C35]">
                      {formatCurrency(invoice.subtotal, currency)}
                    </span>
                  </div>
                  <div className="flex justify-between text-[#8B91A8]">
                    <span>Tax ({invoice.tax_rate.toFixed(2)}%)</span>
                    <span className="tabular-nums text-[#101C35]">
                      {formatCurrency(invoice.tax_amount, currency)}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-[#8B91A8]/15 pt-1 text-sm font-semibold text-[#101C35]">
                    <span>Invoice Total</span>
                    <span className="tabular-nums">
                      {formatCurrency(invoice.total_amount, currency)}
                    </span>
                  </div>
                </div>
              </section>

              {/* Payments */}
              <section>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CreditCard className="h-4 w-4 text-[#2563EB]" />
                    <h3 className="text-sm font-semibold text-[#101C35]">
                      Payments Recorded ({detail.payments.length})
                    </h3>
                  </div>
                  {canRecordPayment && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onRecordPayment(invoice);
                      }}
                      className="text-xs font-medium text-[#2563EB] hover:underline"
                    >
                      + Record Payment
                    </button>
                  )}
                </div>

                {detail.payments.length === 0 ? (
                  <div className="mt-2.5 rounded-xl border border-dashed border-[#8B91A8]/30 bg-[#F5F7FB]/50 p-4 text-xs text-[#8B91A8]">
                    No payments have been recorded against this invoice yet.
                  </div>
                ) : (
                  <ul className="mt-2.5 space-y-2">
                    {detail.payments.map((payment) => (
                      <li
                        key={payment.id}
                        className="flex items-center justify-between gap-3 rounded-lg border border-[#8B91A8]/20 px-3.5 py-2.5 text-xs"
                      >
                        <div>
                          <p className="font-semibold text-emerald-700 tabular-nums">
                            +{formatCurrency(payment.amount, currency)}
                          </p>
                          <p className="mt-0.5 text-[11px] text-[#8B91A8]">
                            {formatShortDate(payment.payment_date)} •{' '}
                            {payment.payment_method}
                            {payment.reference ? ` • Ref: ${payment.reference}` : ''}
                          </p>
                        </div>
                        <button
                          type="button"
                          disabled={deletingPaymentId === payment.id}
                          onClick={() => handleDeletePayment(payment.id)}
                          aria-label="Remove payment"
                          className="rounded-lg p-1.5 text-[#8B91A8] hover:bg-rose-50 hover:text-rose-600 disabled:opacity-40"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              {/* Notes */}
              {invoice.notes && (
                <section>
                  <h3 className="text-xs font-semibold text-[#101C35]">Notes</h3>
                  <p className="mt-1 rounded-lg border border-[#8B91A8]/15 bg-[#F5F7FB]/50 p-3 text-xs leading-relaxed text-[#101C35]">
                    {invoice.notes}
                  </p>
                </section>
              )}
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
}
