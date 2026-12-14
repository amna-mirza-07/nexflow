import {
  Activity,
  ArrowRight,
  FolderKanban,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Users,
  Wallet,
} from 'lucide-react';

const FLOW_NODES = [
  {
    label: 'CRM & Leads',
    detail: 'Unified customer records',
    icon: Users,
    accent: 'from-[#22C7D6]/25 to-[#2563EB]/20 border-[#22C7D6]/35 text-[#22C7D6]',
  },
  {
    label: 'Sales Pipeline',
    detail: 'Deal stages to Won actions',
    icon: TrendingUp,
    accent: 'from-[#2563EB]/25 to-[#7C6CF2]/20 border-[#2563EB]/40 text-[#93C5FD]',
  },
  {
    label: 'Delivery & Tasks',
    detail: 'Synced milestones & progress',
    icon: FolderKanban,
    accent: 'from-[#7C6CF2]/25 to-[#2563EB]/20 border-[#7C6CF2]/40 text-[#C4B5FD]',
  },
  {
    label: 'Finance & Cash',
    detail: 'Invoices, payments & runway',
    icon: Wallet,
    accent: 'from-[#22C7D6]/20 to-[#7C6CF2]/25 border-[#22C7D6]/35 text-[#67E8F9]',
  },
];

export function AuthWorkflowVisual() {
  return (
    <div
      className="relative overflow-hidden rounded-2xl border border-white/15 bg-white/[0.06] p-5 shadow-2xl backdrop-blur-md"
      aria-hidden="true"
    >
      {/* Subtle animated gradient sheen */}
      <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-[#22C7D6]/20 blur-2xl" />
      <div className="pointer-events-none absolute -bottom-12 -left-12 h-40 w-40 rounded-full bg-[#7C6CF2]/25 blur-2xl" />

      <div className="relative space-y-4">
        <div className="flex items-center justify-between">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-medium text-white/90">
            <span className="h-2 w-2 animate-pulse rounded-full bg-[#22C7D6]" />
            Connected Operations Graph
          </div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#C4B5FD]">
            <Sparkles className="h-3.5 w-3.5" />
            AI Intelligence Ready
          </span>
        </div>

        {/* Connected 2x2 Node Flow */}
        <div className="grid grid-cols-2 gap-3">
          {FLOW_NODES.map((node, index) => {
            const Icon = node.icon;
            return (
              <div
                key={node.label}
                className="group relative rounded-xl border border-white/12 bg-[#101C35]/65 p-3.5 transition-all duration-300 hover:border-white/25 hover:bg-[#101C35]/80"
              >
                <div className="flex items-center justify-between">
                  <div
                    className={`flex h-8 w-8 items-center justify-center rounded-lg border bg-gradient-to-br ${node.accent}`}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  {index < FLOW_NODES.length - 1 && (
                    <ArrowRight className="h-3.5 w-3.5 text-white/35 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:text-white/70" />
                  )}
                </div>
                <p className="mt-2.5 text-xs font-semibold text-white">
                  {node.label}
                </p>
                <p className="mt-0.5 text-[11px] text-white/65">{node.detail}</p>
              </div>
            );
          })}
        </div>

        {/* Bottom Intelligence & Security Strip */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/12 bg-gradient-to-r from-[#2563EB]/20 via-[#7C6CF2]/20 to-[#22C7D6]/15 px-3.5 py-2.5">
          <div className="flex items-center gap-2 text-xs text-white/90">
            <Activity className="h-4 w-4 text-[#22C7D6]" />
            <span>Business Pulse &amp; Automation Engine</span>
          </div>
          <div className="inline-flex items-center gap-1.5 rounded-md bg-white/10 px-2 py-1 text-[11px] font-medium text-white/85">
            <ShieldCheck className="h-3.5 w-3.5 text-[#22C7D6]" />
            Workspace RBAC
          </div>
        </div>
      </div>
    </div>
  );
}
