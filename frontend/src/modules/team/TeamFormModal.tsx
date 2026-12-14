import { useState, type FormEvent } from 'react';
import { AlertCircle, Users, X } from 'lucide-react';
import type { TeamDepartment, TeamMember } from '../../types/api';

interface TeamFormModalProps {
  initialTeam: TeamDepartment | null;
  members: TeamMember[];
  onClose: () => void;
  onSave: (
    payload: {
      name: string;
      department: string;
      description: string;
      lead_member_id: string | null;
      member_ids: string[];
    },
    teamId?: string
  ) => Promise<void>;
}

export function TeamFormModal({
  initialTeam,
  members,
  onClose,
  onSave,
}: TeamFormModalProps) {
  const [name, setName] = useState(initialTeam?.name ?? '');
  const [department, setDepartment] = useState(initialTeam?.department ?? '');
  const [description, setDescription] = useState(
    initialTeam?.description ?? ''
  );
  const [leadId, setLeadId] = useState(initialTeam?.lead_member_id ?? '');
  const [selectedIds, setSelectedIds] = useState<string[]>(
    () => initialTeam?.members.map((m) => m.id) ?? []
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const toggleMember = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setError(null);
    if (!name.trim()) {
      setError('Team name is required.');
      return;
    }
    setSubmitting(true);
    try {
      await onSave(
        {
          name: name.trim(),
          department: department.trim(),
          description: description.trim(),
          lead_member_id: leadId || null,
          member_ids: selectedIds,
        },
        initialTeam?.id
      );
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save team.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#101C35]/55 p-4 backdrop-blur-[1px]">
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#2563EB]/10 text-[#2563EB]">
              <Users className="h-4 w-4" />
            </span>
            <div>
              <h3 className="text-base font-semibold text-[#101C35]">
                {initialTeam ? 'Edit Team' : 'Create Team / Department'}
              </h3>
              <p className="text-xs text-[#64748B]">
                Group members by function and assign a team lead.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#8B91A8] hover:bg-slate-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4 p-5">
          {error && (
            <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-800">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#101C35]">
                Team Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Growth"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-[#101C35]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#101C35]">
                Department
              </label>
              <input
                type="text"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                placeholder="e.g., Sales & Marketing"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-[#101C35]"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#101C35]">
              Description
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What this team owns..."
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-[#101C35]"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#101C35]">
              Team Lead
            </label>
            <select
              value={leadId}
              onChange={(e) => setLeadId(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-[#101C35]"
            >
              <option value="">No lead assigned</option>
              {members.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.full_name} ({m.role})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#101C35]">
              Assigned Members ({selectedIds.length})
            </label>
            {members.length === 0 ? (
              <p className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs text-[#64748B]">
                Add workspace members first to assign them to this team.
              </p>
            ) : (
              <div className="max-h-40 space-y-1.5 overflow-y-auto rounded-xl border border-slate-200 bg-[#F5F7FB]/60 p-2.5">
                {members.map((m) => (
                  <label
                    key={m.id}
                    className="flex cursor-pointer items-center justify-between rounded-lg bg-white px-3 py-1.5 text-xs"
                  >
                    <span className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(m.id)}
                        onChange={() => toggleMember(m.id)}
                        className="h-3.5 w-3.5 rounded border-slate-300 text-[#2563EB]"
                      />
                      <span className="font-medium text-[#101C35]">
                        {m.full_name}
                      </span>
                    </span>
                    <span className="text-[11px] text-[#8B91A8]">{m.role}</span>
                  </label>
                ))}
              </div>
            )}
          </div>

          <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {submitting ? 'Saving...' : initialTeam ? 'Save Team' : 'Create Team'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
