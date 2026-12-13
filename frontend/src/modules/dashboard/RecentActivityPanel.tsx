import { Activity, Clock } from 'lucide-react';
import { formatActivityTimestamp } from './formatters';
import type { RecentActivityItem } from '../../types/api';

interface RecentActivityPanelProps {
  activities: RecentActivityItem[];
  isLoading: boolean;
}

export function RecentActivityPanel({
  activities,
  isLoading,
}: RecentActivityPanelProps) {
  return (
    <section className="flex flex-col rounded-xl border border-[#8B91A8]/20 bg-white p-6 shadow-xs">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-[#101C35]">
            Recent Activity
          </h2>
          <p className="mt-0.5 text-xs text-[#8B91A8]">
            Latest updates recorded across your workspace
          </p>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-[#22C7D6]/12 px-2.5 py-1 text-xs font-medium text-[#0E9AA8]">
          <Activity className="h-3.5 w-3.5" aria-hidden="true" />
          Live Feed
        </span>
      </div>

      {isLoading ? (
        <div className="mt-5 space-y-3">
          {[1, 2, 3].map((row) => (
            <div
              key={row}
              className="h-14 animate-pulse rounded-lg bg-[#F5F7FB]"
            />
          ))}
        </div>
      ) : activities.length === 0 ? (
        <div className="mt-5 flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-[#8B91A8]/30 bg-[#F5F7FB]/60 px-5 py-8 text-center">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#22C7D6]/12 text-[#0E9AA8]">
            <Clock className="h-5 w-5" aria-hidden="true" />
          </div>
          <h3 className="mt-3 text-sm font-semibold text-[#101C35]">
            No recent activity recorded
          </h3>
          <p className="mt-1 max-w-sm text-xs leading-relaxed text-[#8B91A8]">
            Events like new customers added, sales pipeline updates, invoice
            payments, created projects, and completed tasks will show up here as
            you use NexFlow.
          </p>
        </div>
      ) : (
        <ul className="mt-5 divide-y divide-[#8B91A8]/15">
          {activities.map((item) => (
            <li key={item.id} className="py-3 first:pt-0 last:pb-0">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-medium text-[#101C35]">
                    {item.title}
                  </p>
                  {item.description && (
                    <p className="mt-0.5 text-xs text-[#8B91A8]">
                      {item.description}
                    </p>
                  )}
                </div>
                <span className="shrink-0 text-[11px] text-[#8B91A8]">
                  {formatActivityTimestamp(item.timestamp)}
                </span>
              </div>
              <span className="mt-1.5 inline-block rounded bg-[#F5F7FB] px-2 py-0.5 text-[11px] font-medium text-[#8B91A8]">
                {item.module}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
