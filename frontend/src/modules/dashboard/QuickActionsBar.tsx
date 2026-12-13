import { useState } from 'react';
import {
  CheckSquare,
  FilePlus2,
  FolderPlus,
  UserPlus,
  Zap,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

interface QuickActionDef {
  id: string;
  label: string;
  moduleName: string;
  icon: LucideIcon;
  enabled: boolean;
}

const QUICK_ACTIONS: QuickActionDef[] = [
  {
    id: 'add-customer',
    label: 'Add Customer',
    moduleName: 'Customers',
    icon: UserPlus,
    enabled: true,
  },
  {
    id: 'create-project',
    label: 'Create Project',
    moduleName: 'Projects',
    icon: FolderPlus,
    enabled: true,
  },
  {
    id: 'create-task',
    label: 'Create Task',
    moduleName: 'Tasks',
    icon: CheckSquare,
    enabled: true,
  },
  {
    id: 'create-invoice',
    label: 'Create Invoice',
    moduleName: 'Financial Management',
    icon: FilePlus2,
    enabled: true,
  },
];

interface QuickActionsBarProps {
  onAddCustomer: () => void;
  onCreateProject: () => void;
  onCreateTask: () => void;
  onCreateInvoice: () => void;
}

export function QuickActionsBar({
  onAddCustomer,
  onCreateProject,
  onCreateTask,
  onCreateInvoice,
}: QuickActionsBarProps) {
  const [notice, setNotice] = useState<string | null>(null);

  const handleAction = (id: string) => {
    if (id === 'add-customer') {
      onAddCustomer();
    } else if (id === 'create-project') {
      onCreateProject();
    } else if (id === 'create-task') {
      onCreateTask();
    } else if (id === 'create-invoice') {
      onCreateInvoice();
    }
  };

  return (
    <section className="rounded-xl border border-[#8B91A8]/20 bg-white p-5 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#2563EB]/10 text-[#2563EB]">
            <Zap className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-[#101C35]">
              Quick Actions
            </h2>
            <p className="text-xs text-[#8B91A8]">
              Start common workflows in one click
            </p>
          </div>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        {QUICK_ACTIONS.map((action) => {
          const Icon = action.icon;
          if (action.enabled) {
            return (
              <button
                key={action.id}
                type="button"
                onClick={() => handleAction(action.id)}
                className="flex items-center justify-between gap-2 rounded-lg border border-[#2563EB]/25 bg-[#2563EB]/5 px-3.5 py-2.5 text-left text-sm font-medium text-[#101C35] transition-colors hover:border-[#2563EB] hover:bg-[#2563EB]/10"
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4 text-[#2563EB]" aria-hidden="true" />
                  <span>{action.label}</span>
                </span>
              </button>
            );
          }

          return (
            <button
              key={action.id}
              type="button"
              onClick={() =>
                setNotice(
                  `${action.label} will become active once ${action.moduleName} is available.`
                )
              }
              aria-label={`${action.label} (coming soon)`}
              className="flex items-center justify-between gap-2 rounded-lg border border-[#8B91A8]/25 bg-[#F5F7FB]/60 px-3.5 py-2.5 text-left text-sm font-medium text-[#101C35]/70 transition-colors hover:border-[#2563EB]/30 hover:bg-[#F5F7FB]"
            >
              <span className="flex items-center gap-2.5">
                <Icon className="h-4 w-4 text-[#8B91A8]" aria-hidden="true" />
                <span>{action.label}</span>
              </span>
              <span className="rounded bg-white px-1.5 py-0.5 text-[10px] font-medium text-[#8B91A8]">
                Soon
              </span>
            </button>
          );
        })}
      </div>

      {notice && (
        <p
          role="status"
          className="mt-3 rounded-lg border border-[#2563EB]/20 bg-[#2563EB]/5 px-3 py-2 text-xs text-[#101C35]"
        >
          {notice}
        </p>
      )}
    </section>
  );
}
