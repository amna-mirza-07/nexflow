import { useState, type FormEvent } from 'react';
import {
  AlertCircle,
  GitBranch,
  Layers,
  Plus,
  ShieldCheck,
  Trash2,
  X,
  Zap,
} from 'lucide-react';
import type {
  AutomationAction,
  AutomationConditionGroup,
  AutomationConditionRule,
  AutomationTemplatesResponse,
  AutomationWorkflow,
  AutomationWorkflowInput,
  ConditionOperator,
  WorkflowActionType,
  WorkflowStatus,
  WorkflowTriggerEvent,
} from '../../types/api';

interface WorkflowBuilderModalProps {
  isOpen: boolean;
  onClose: () => void;
  metadata: AutomationTemplatesResponse;
  initialWorkflow?: AutomationWorkflow | null;
  initialDraft?: Partial<AutomationWorkflowInput> | null;
  onSubmit: (
    payload: AutomationWorkflowInput,
    workflowId?: string
  ) => Promise<void>;
}

function emptyAction(type: WorkflowActionType = 'create_task'): AutomationAction {
  switch (type) {
    case 'create_task':
      return {
        type: 'create_task',
        title: '',
        description: '',
        priority: 'Medium',
        due_in_days: 2,
      };
    case 'assign_task':
      return {
        type: 'assign_task',
        assigned_to: '',
        task_id: '',
      };
    case 'create_follow_up':
      return {
        type: 'create_follow_up',
        title: '',
        notes: '',
        due_in_days: 2,
      };
    case 'update_record':
      return {
        type: 'update_record',
        record_type: 'customer',
        fields: { status: 'Active' },
      };
    case 'send_notification':
      return {
        type: 'send_notification',
        title: '',
        description: '',
        severity: 'Medium',
      };
  }
}

export function WorkflowBuilderModal({
  isOpen,
  onClose,
  metadata,
  initialWorkflow,
  initialDraft,
  onSubmit,
}: WorkflowBuilderModalProps) {
  const source = initialWorkflow ?? initialDraft ?? null;

  const [name, setName] = useState(source?.name ?? '');
  const [description, setDescription] = useState(source?.description ?? '');
  const [triggerEvent, setTriggerEvent] = useState<WorkflowTriggerEvent>(
    (source?.trigger_event as WorkflowTriggerEvent) ?? 'lead.status_changed'
  );
  const [toStatusFilter, setToStatusFilter] = useState(
    source?.trigger_config?.to_status ?? ''
  );
  const [conditions, setConditions] = useState<AutomationConditionGroup>(
    source?.conditions ?? { logic: 'AND', rules: [] }
  );
  const [actions, setActions] = useState<AutomationAction[]>(
    source?.actions && source.actions.length > 0
      ? source.actions
      : [emptyAction('create_task')]
  );
  const [elseActions, setElseActions] = useState<AutomationAction[]>(
    source?.else_actions ?? []
  );
  const [requiresConfirmation, setRequiresConfirmation] = useState(
    Boolean(source?.requires_confirmation)
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const selectedTrigger = metadata.triggers.find((t) => t.id === triggerEvent);

  const addConditionRule = () => {
    const defaultField = selectedTrigger?.sample_fields?.[0] ?? 'status';
    setConditions((prev) => ({
      ...prev,
      rules: [
        ...prev.rules,
        { field: defaultField, operator: 'equals', value: '' },
      ],
    }));
  };

  const updateConditionRule = (
    index: number,
    patch: Partial<AutomationConditionRule>
  ) => {
    setConditions((prev) => ({
      ...prev,
      rules: prev.rules.map((r, i) => (i === index ? { ...r, ...patch } : r)),
    }));
  };

  const removeConditionRule = (index: number) => {
    setConditions((prev) => ({
      ...prev,
      rules: prev.rules.filter((_, i) => i !== index),
    }));
  };

  const updateActionItem = (
    listType: 'then' | 'else',
    index: number,
    patch: Partial<AutomationAction>
  ) => {
    const updater = (list: AutomationAction[]) =>
      list.map((item, i) => (i === index ? { ...item, ...patch } : item));
    if (listType === 'then') setActions(updater);
    else setElseActions(updater);
  };

  const switchActionType = (
    listType: 'then' | 'else',
    index: number,
    nextType: WorkflowActionType
  ) => {
    const replacement = emptyAction(nextType);
    const updater = (list: AutomationAction[]) =>
      list.map((item, i) => (i === index ? replacement : item));
    if (listType === 'then') setActions(updater);
    else setElseActions(updater);
    if (nextType === 'update_record') {
      setRequiresConfirmation(true);
    }
  };

  const removeActionItem = (listType: 'then' | 'else', index: number) => {
    const updater = (list: AutomationAction[]) =>
      list.filter((_, i) => i !== index);
    if (listType === 'then') setActions(updater);
    else setElseActions(updater);
  };

  const handleSave = async (targetStatus: WorkflowStatus, e?: FormEvent) => {
    if (e) e.preventDefault();
    if (submitting) return;
    setError(null);

    if (!name.trim()) {
      setError('Workflow name is required.');
      return;
    }
    if (targetStatus === 'Active' && actions.length === 0) {
      setError('Add at least one THEN action before activating this workflow.');
      return;
    }

    const triggerConfig: Record<string, string> = {};
    if (toStatusFilter.trim()) {
      triggerConfig.to_status = toStatusFilter.trim();
    }

    const payload: AutomationWorkflowInput = {
      name: name.trim(),
      description: description.trim(),
      status: targetStatus,
      trigger_event: triggerEvent,
      trigger_config: triggerConfig,
      conditions,
      actions,
      else_actions: elseActions,
      template_key: source?.template_key ?? null,
      requires_confirmation: requiresConfirmation,
    };

    setSubmitting(true);
    try {
      await onSubmit(payload, initialWorkflow?.id);
      onClose();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to save workflow.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const renderActionEditor = (
    listType: 'then' | 'else',
    list: AutomationAction[]
  ) => (
    <div className="space-y-3">
      {list.map((action, index) => (
        <div
          key={`${listType}-${index}`}
          className="rounded-xl border border-slate-200 bg-[#F5F7FB]/70 p-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="rounded-md bg-[#101C35] px-2 py-0.5 text-[11px] font-semibold text-white">
                Step {index + 1}
              </span>
              <select
                value={action.type}
                onChange={(e) =>
                  switchActionType(
                    listType,
                    index,
                    e.target.value as WorkflowActionType
                  )
                }
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#101C35] focus:border-[#2563EB] focus:outline-none"
              >
                {metadata.actions.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="button"
              onClick={() => removeActionItem(listType, index)}
              className="rounded-lg p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
              title="Remove action"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {(action.type === 'create_task' ||
              action.type === 'create_follow_up' ||
              action.type === 'send_notification') && (
              <div className="sm:col-span-2">
                <label className="mb-1 block text-[11px] font-medium text-[#64748B]">
                  Title (supports tokens like {'{{lead.title}}'},{' '}
                  {'{{customer.full_name}}'})
                </label>
                <input
                  type="text"
                  value={action.title ?? ''}
                  onChange={(e) =>
                    updateActionItem(listType, index, { title: e.target.value })
                  }
                  placeholder="Enter action title..."
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-[#101C35] focus:border-[#2563EB] focus:outline-none"
                />
              </div>
            )}

            {action.type === 'create_task' && (
              <>
                <div>
                  <label className="mb-1 block text-[11px] font-medium text-[#64748B]">
                    Priority
                  </label>
                  <select
                    value={action.priority ?? 'Medium'}
                    onChange={(e) =>
                      updateActionItem(listType, index, {
                        priority: e.target.value as AutomationAction['priority'],
                      })
                    }
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-[#101C35]"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                    <option value="Urgent">Urgent</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-medium text-[#64748B]">
                    Due in (days)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={365}
                    value={action.due_in_days ?? 2}
                    onChange={(e) =>
                      updateActionItem(listType, index, {
                        due_in_days: Number(e.target.value || 0),
                      })
                    }
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-[#101C35]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-[11px] font-medium text-[#64748B]">
                    Task Description
                  </label>
                  <input
                    type="text"
                    value={action.description ?? ''}
                    onChange={(e) =>
                      updateActionItem(listType, index, {
                        description: e.target.value,
                      })
                    }
                    placeholder="Optional details..."
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-[#101C35]"
                  />
                </div>
              </>
            )}

            {action.type === 'assign_task' && (
              <>
                <div>
                  <label className="mb-1 block text-[11px] font-medium text-[#64748B]">
                    Assignee UUID
                  </label>
                  <input
                    type="text"
                    value={action.assigned_to ?? ''}
                    onChange={(e) =>
                      updateActionItem(listType, index, {
                        assigned_to: e.target.value,
                      })
                    }
                    placeholder="00000000-0000-0000-0000-000000000000"
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-[#101C35]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-medium text-[#64748B]">
                    Task UUID (optional if chained after Create Task)
                  </label>
                  <input
                    type="text"
                    value={action.task_id ?? ''}
                    onChange={(e) =>
                      updateActionItem(listType, index, {
                        task_id: e.target.value,
                      })
                    }
                    placeholder="Uses previous step or trigger task"
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-[#101C35]"
                  />
                </div>
              </>
            )}

            {action.type === 'create_follow_up' && (
              <>
                <div>
                  <label className="mb-1 block text-[11px] font-medium text-[#64748B]">
                    Due in (days)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={365}
                    value={action.due_in_days ?? 2}
                    onChange={(e) =>
                      updateActionItem(listType, index, {
                        due_in_days: Number(e.target.value || 0),
                      })
                    }
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-[#101C35]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-medium text-[#64748B]">
                    Notes
                  </label>
                  <input
                    type="text"
                    value={action.notes ?? ''}
                    onChange={(e) =>
                      updateActionItem(listType, index, {
                        notes: e.target.value,
                      })
                    }
                    placeholder="Reminder notes..."
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-[#101C35]"
                  />
                </div>
              </>
            )}

            {action.type === 'update_record' && (
              <>
                <div>
                  <label className="mb-1 block text-[11px] font-medium text-[#64748B]">
                    Target Record Type
                  </label>
                  <select
                    value={action.record_type ?? 'customer'}
                    onChange={(e) =>
                      updateActionItem(listType, index, {
                        record_type: e.target.value as AutomationAction['record_type'],
                      })
                    }
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-[#101C35]"
                  >
                    <option value="customer">Customer</option>
                    <option value="lead">Lead</option>
                    <option value="project">Project</option>
                    <option value="task">Task</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-medium text-[#64748B]">
                    Field to Update (status / priority / notes)
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={Object.keys(action.fields ?? { status: '' })[0] ?? 'status'}
                      onChange={(e) => {
                        const val = Object.values(action.fields ?? { status: '' })[0] ?? '';
                        updateActionItem(listType, index, {
                          fields: { [e.target.value || 'status']: val },
                        });
                      }}
                      placeholder="status"
                      className="w-1/2 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-[#101C35]"
                    />
                    <input
                      type="text"
                      value={Object.values(action.fields ?? { status: '' })[0] ?? ''}
                      onChange={(e) => {
                        const key = Object.keys(action.fields ?? { status: '' })[0] ?? 'status';
                        updateActionItem(listType, index, {
                          fields: { [key]: e.target.value },
                        });
                      }}
                      placeholder="New value..."
                      className="w-1/2 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-[#101C35]"
                    />
                  </div>
                </div>
              </>
            )}

            {action.type === 'send_notification' && (
              <>
                <div>
                  <label className="mb-1 block text-[11px] font-medium text-[#64748B]">
                    Severity
                  </label>
                  <select
                    value={action.severity ?? 'Medium'}
                    onChange={(e) =>
                      updateActionItem(listType, index, {
                        severity: e.target.value as AutomationAction['severity'],
                      })
                    }
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-[#101C35]"
                  >
                    <option value="Critical">Critical</option>
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-medium text-[#64748B]">
                    Description
                  </label>
                  <input
                    type="text"
                    value={action.description ?? ''}
                    onChange={(e) =>
                      updateActionItem(listType, index, {
                        description: e.target.value,
                      })
                    }
                    placeholder="Notification details..."
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-[#101C35]"
                  />
                </div>
              </>
            )}
          </div>
        </div>
      ))}
    </div>
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#101C35]/55 p-4 backdrop-blur-[1px]">
      <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h2 className="text-lg font-semibold text-[#101C35]">
              {initialWorkflow ? 'Edit Workflow' : 'Workflow Builder'}
            </h2>
            <p className="text-xs text-[#64748B]">
              Configure Trigger → IF/ELSE Conditions → Automated Actions
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#8B91A8] hover:bg-slate-100 hover:text-[#101C35]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Builder Body */}
        <form
          onSubmit={(e) => void handleSave('Active', e)}
          className="flex-1 space-y-6 overflow-y-auto px-6 py-5"
        >
          {error && (
            <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Basic Info */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-[#101C35]">
                Workflow Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Won Deal Onboarding Kit"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-[#101C35] focus:border-[#2563EB] focus:outline-none"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-[#101C35]">
                Description
              </label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Plain-language summary of what this automation handles..."
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-[#101C35] focus:border-[#2563EB] focus:outline-none"
              />
            </div>
          </div>

          {/* Step 1: Trigger */}
          <section className="rounded-2xl border border-[#22C7D6]/30 bg-[#22C7D6]/5 p-4">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#0E7490]">
              <Zap className="h-4 w-4" />
              <span>1. When This Happens (Trigger)</span>
            </div>

            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-[#101C35]">
                  Business Event
                </label>
                <select
                  value={triggerEvent}
                  onChange={(e) =>
                    setTriggerEvent(e.target.value as WorkflowTriggerEvent)
                  }
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-[#101C35]"
                >
                  {metadata.triggers.map((trig) => (
                    <option key={trig.id} value={trig.id}>
                      {trig.module}: {trig.label}
                    </option>
                  ))}
                </select>
              </div>

              {(triggerEvent === 'lead.status_changed' ||
                triggerEvent === 'project.status_changed' ||
                triggerEvent === 'invoice.payment_status_changed') && (
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#101C35]">
                    Only when new status equals (optional)
                  </label>
                  <input
                    type="text"
                    value={toStatusFilter}
                    onChange={(e) => setToStatusFilter(e.target.value)}
                    placeholder="e.g., Won, Completed, Overdue"
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-[#101C35]"
                  />
                </div>
              )}
            </div>

            {selectedTrigger && (
              <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-[11px] text-[#64748B]">
                <span>Available fields:</span>
                {selectedTrigger.sample_fields.map((field) => (
                  <code
                    key={field}
                    className="rounded bg-white px-1.5 py-0.5 text-[11px] text-[#101C35]"
                  >
                    {field}
                  </code>
                ))}
              </div>
            )}
          </section>

          {/* Step 2: IF Conditions */}
          <section className="rounded-2xl border border-[#7C6CF2]/25 bg-[#7C6CF2]/5 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#5B4CD4]">
                <GitBranch className="h-4 w-4" />
                <span>2. IF Conditions (Optional)</span>
              </div>
              <div className="flex items-center gap-2">
                <select
                  aria-label="Logical operator"
                  value={conditions.logic}
                  onChange={(e) =>
                    setConditions((prev) => ({
                      ...prev,
                      logic: e.target.value as 'AND' | 'OR',
                    }))
                  }
                  className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-[#101C35]"
                >
                  <option value="AND">Match ALL (AND)</option>
                  <option value="OR">Match ANY (OR)</option>
                </select>
                <button
                  type="button"
                  onClick={addConditionRule}
                  className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-xs font-semibold text-[#5B4CD4] shadow-2xs hover:bg-slate-50"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Condition
                </button>
              </div>
            </div>

            {conditions.rules.length === 0 ? (
              <p className="mt-2 text-xs text-[#64748B]">
                No conditions added — THEN actions will run every time this
                trigger fires.
              </p>
            ) : (
              <div className="mt-3 space-y-2">
                {conditions.rules.map((rule, idx) => (
                  <div
                    key={idx}
                    className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-white p-2.5"
                  >
                    <input
                      type="text"
                      value={rule.field}
                      onChange={(e) =>
                        updateConditionRule(idx, { field: e.target.value })
                      }
                      placeholder="Field path (e.g. lead.estimated_value)"
                      className="min-w-44 flex-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-[#101C35]"
                    />
                    <select
                      value={rule.operator}
                      onChange={(e) =>
                        updateConditionRule(idx, {
                          operator: e.target.value as ConditionOperator,
                        })
                      }
                      className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-[#101C35]"
                    >
                      {metadata.operators.map((op) => (
                        <option key={op.id} value={op.id}>
                          {op.label}
                        </option>
                      ))}
                    </select>
                    {rule.operator !== 'is_empty' &&
                      rule.operator !== 'is_not_empty' && (
                        <input
                          type="text"
                          value={rule.value}
                          onChange={(e) =>
                            updateConditionRule(idx, { value: e.target.value })
                          }
                          placeholder="Value..."
                          className="min-w-32 flex-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-[#101C35]"
                        />
                      )}
                    <button
                      type="button"
                      onClick={() => removeConditionRule(idx)}
                      className="rounded-lg p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Step 3: THEN Actions */}
          <section className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
                <Layers className="h-4 w-4" />
                <span>3. THEN Execute Actions</span>
              </div>
              <button
                type="button"
                onClick={() => setActions((prev) => [...prev, emptyAction()])}
                className="inline-flex items-center gap-1 rounded-lg border border-[#2563EB]/30 bg-[#2563EB]/8 px-2.5 py-1 text-xs font-semibold text-[#2563EB] hover:bg-[#2563EB]/15"
              >
                <Plus className="h-3.5 w-3.5" />
                Add THEN Action
              </button>
            </div>
            {renderActionEditor('then', actions)}
          </section>

          {/* Step 4: ELSE Actions (Optional) */}
          <section className="space-y-3 border-t border-slate-100 pt-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                <GitBranch className="h-4 w-4" />
                <span>4. ELSE Actions (If Conditions Do Not Match)</span>
              </div>
              <button
                type="button"
                onClick={() =>
                  setElseActions((prev) => [
                    ...prev,
                    emptyAction('create_follow_up'),
                  ])
                }
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-[#101C35] hover:bg-slate-50"
              >
                <Plus className="h-3.5 w-3.5" />
                Add ELSE Action
              </button>
            </div>
            {elseActions.length > 0 && renderActionEditor('else', elseActions)}
          </section>

          {/* Safety Toggle */}
          <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
            <input
              type="checkbox"
              checked={requiresConfirmation}
              onChange={(e) => setRequiresConfirmation(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#2563EB]"
            />
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#101C35]">
                <ShieldCheck className="h-4 w-4 text-[#2563EB]" />
                Require explicit confirmation before consequential updates
              </span>
              <p className="mt-0.5 text-[11px] text-[#64748B]">
                When checked, executions pause in Pending Confirmation until
                approved in Execution History (recommended when modifying records).
              </p>
            </div>
          </label>
        </form>

        {/* Modal Footer */}
        <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-slate-200 bg-slate-50 px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={submitting}
            onClick={() => void handleSave('Draft')}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-[#101C35] hover:bg-slate-100 disabled:opacity-50"
          >
            Save as Draft
          </button>
          <button
            type="button"
            disabled={submitting}
            onClick={() => void handleSave('Active')}
            className="rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-blue-700 disabled:opacity-50"
          >
            {submitting ? 'Saving...' : 'Save & Activate'}
          </button>
        </div>
      </div>
    </div>
  );
}
