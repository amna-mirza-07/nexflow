import { useState } from 'react';
import { AlertCircle, Play, ShieldCheck, X } from 'lucide-react';
import type { AutomationWorkflow } from '../../types/api';

interface ManualRunModalProps {
  workflow: AutomationWorkflow | null;
  onClose: () => void;
  onExecute: (
    workflowId: string,
    payload: Record<string, unknown>,
    confirmed: boolean
  ) => Promise<void>;
}

function defaultPayloadForTrigger(triggerEvent: string): string {
  switch (triggerEvent) {
    case 'customer.created':
      return JSON.stringify(
        {
          customer_id: '',
          customer: { full_name: 'Test Customer', status: 'Active' },
        },
        null,
        2
      );
    case 'lead.created':
    case 'lead.status_changed':
      return JSON.stringify(
        {
          customer_id: '',
          lead: {
            title: 'Sample Deal',
            contact_name: 'Primary Contact',
            status: 'Won',
            estimated_value: 6000,
          },
        },
        null,
        2
      );
    case 'project.created':
    case 'project.status_changed':
      return JSON.stringify(
        {
          customer_id: '',
          project: { name: 'Website Launch', status: 'Completed', priority: 'High' },
        },
        null,
        2
      );
    case 'invoice.created':
    case 'invoice.payment_status_changed':
      return JSON.stringify(
        {
          customer_id: '',
          invoice: { invoice_number: 'INV-1001', status: 'Overdue' },
        },
        null,
        2
      );
    default:
      return JSON.stringify({ note: 'Manual workflow execution' }, null, 2);
  }
}

export function ManualRunModal({
  workflow,
  onClose,
  onExecute,
}: ManualRunModalProps) {
  const [payloadText, setPayloadText] = useState(() =>
    workflow ? defaultPayloadForTrigger(workflow.trigger_event) : '{}'
  );
  const [confirmed, setConfirmed] = useState(true);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!workflow) return null;

  const handleRun = async () => {
    setError(null);
    let parsed: Record<string, unknown> = {};
    try {
      const candidate = JSON.parse(payloadText || '{}');
      if (!candidate || typeof candidate !== 'object' || Array.isArray(candidate)) {
        setError('Payload must be a JSON object.');
        return;
      }
      parsed = candidate as Record<string, unknown>;
    } catch {
      setError('Trigger payload must be valid JSON.');
      return;
    }

    setRunning(true);
    try {
      await onExecute(workflow.id, parsed, confirmed);
      onClose();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Manual workflow execution failed.'
      );
    } finally {
      setRunning(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#101C35]/55 p-4 backdrop-blur-[1px]">
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div>
            <h3 className="text-base font-semibold text-[#101C35]">
              Run Workflow Manually
            </h3>
            <p className="text-xs text-[#64748B]">{workflow.name}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#8B91A8] hover:bg-slate-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 p-5">
          {error && (
            <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-800">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#101C35]">
              Trigger Context Payload (JSON)
            </label>
            <textarea
              rows={8}
              value={payloadText}
              onChange={(e) => setPayloadText(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-[#F5F7FB] p-3 font-mono text-xs text-[#101C35] focus:border-[#2563EB] focus:bg-white focus:outline-none"
            />
            <p className="mt-1 text-[11px] text-[#64748B]">
              Provide valid workspace UUIDs (`customer_id`, `project_id`, etc.) when
              actions create or update linked records.
            </p>
          </div>

          {workflow.requires_confirmation && (
            <label className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
              <input
                type="checkbox"
                checked={confirmed}
                onChange={(e) => setConfirmed(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-amber-300 text-[#2563EB]"
              />
              <div>
                <span className="inline-flex items-center gap-1 font-semibold">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Confirm consequential actions immediately
                </span>
                <p className="mt-0.5 text-[11px]">
                  Uncheck to queue this run in Pending Confirmation for approval.
                </p>
              </div>
            </label>
          )}
        </div>

        <div className="flex items-center justify-end gap-2.5 border-t border-slate-200 bg-slate-50 px-5 py-3.5">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={running}
            onClick={() => void handleRun()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            <Play className="h-3.5 w-3.5" />
            {running ? 'Running...' : 'Execute Now'}
          </button>
        </div>
      </div>
    </div>
  );
}
