import { useEffect, useState, type ReactNode } from 'react';
import {
  Activity,
  BarChart3,
  Bell,
  CheckSquare,
  ChevronDown,
  FileText,
  FolderKanban,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Shield,
  Sparkles,
  TrendingUp,
  User,
  UserCog,
  Users,
  Wallet,
  Workflow,
  X,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import type { AttentionAlertItem } from '../types/api';

export type ActiveNavSection =
  | 'dashboard'
  | 'customers'
  | 'sales'
  | 'projects'
  | 'tasks'
  | 'finance'
  | 'analytics'
  | 'pulse'
  | 'copilot'
  | 'automation'
  | 'team';

interface NavItem {
  id: string;
  label: string;
  icon: LucideIcon;
  enabled: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, enabled: true },
  { id: 'customers', label: 'Customers', icon: Users, enabled: true },
  { id: 'sales', label: 'Sales Pipeline', icon: TrendingUp, enabled: true },
  { id: 'projects', label: 'Projects', icon: FolderKanban, enabled: true },
  { id: 'tasks', label: 'Tasks', icon: CheckSquare, enabled: true },
  { id: 'finance', label: 'Financial Management', icon: Wallet, enabled: true },
  { id: 'analytics', label: 'Business Analytics', icon: BarChart3, enabled: true },
  { id: 'pulse', label: 'Business Pulse', icon: Activity, enabled: true },
  { id: 'copilot', label: 'AI Business Copilot', icon: Sparkles, enabled: true },
  { id: 'automation', label: 'Workflow Automation', icon: Workflow, enabled: true },
  { id: 'team', label: 'Team Management', icon: UserCog, enabled: true },
  { id: 'documents', label: 'Documents', icon: FileText, enabled: false },
];

const PAGE_META: Record<ActiveNavSection, { title: string; subtitle: string }> = {
  dashboard: {
    title: 'Dashboard',
    subtitle: 'Operations & financial overview',
  },
  customers: {
    title: 'Customers & CRM',
    subtitle: 'Customers, leads, interactions, and follow-ups',
  },
  sales: {
    title: 'Sales Pipeline',
    subtitle: 'Kanban stages, deal tracking, and conversion analytics',
  },
  projects: {
    title: 'Projects',
    subtitle: 'Client deliverables, timelines, budgets, and progress',
  },
  tasks: {
    title: 'Tasks',
    subtitle: 'Action items, Kanban workflow, priorities, and due dates',
  },
  finance: {
    title: 'Financial Management',
    subtitle: 'Invoices, customer payments, business expenses, and cash trends',
  },
  analytics: {
    title: 'Business Analytics',
    subtitle: 'Cross-module performance trends, comparisons, and grounded insights',
  },
  pulse: {
    title: 'Business Pulse',
    subtitle: 'Operational health score, early-warning risk detection, and recommended actions',
  },
  copilot: {
    title: 'AI Business Copilot',
    subtitle: 'Read-only, evidence-backed answers grounded in your live NexFlow data',
  },
  automation: {
    title: 'Workflow Automation',
    subtitle: 'Visual trigger-condition-action workflows, templates, and execution logs',
  },
  team: {
    title: 'Team Management',
    subtitle: 'Workspace members, invitations, departments, role permissions, and audit logs',
  },
};

interface DashboardLayoutProps {
  children: ReactNode;
  activeNav: ActiveNavSection;
  onNavigate: (section: ActiveNavSection) => void;
  attentionAlerts?: AttentionAlertItem[];
}

export function DashboardLayout({
  children,
  activeNav,
  onNavigate,
  attentionAlerts = [],
}: DashboardLayoutProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const {
    user,
    authMe,
    activeWorkspaceId,
    workspaceSyncStatus,
    setActiveWorkspaceId,
    signOut,
    canViewModule,
  } = useAuth();

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsNotificationsOpen(false);
        setIsProfileOpen(false);
        setIsMobileOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const pageMeta = PAGE_META[activeNav];
  const displayName =
    authMe?.full_name ||
    (typeof user?.user_metadata?.full_name === 'string' &&
      user.user_metadata.full_name) ||
    user?.email ||
    'Workspace';
  const visibleNavItems = NAV_ITEMS.filter((item) => {
    if (!item.enabled) return true;
    const rbacKey = item.id === 'customers' ? 'crm' : item.id;
    return canViewModule(rbacKey);
  });

  const handleSignOut = async () => {
    setIsSigningOut(true);
    try {
      await signOut();
      setIsProfileOpen(false);
      window.location.hash = '#login';
    } finally {
      setIsSigningOut(false);
    }
  };

  const handleSelectNav = (id: string) => {
    if (
      id === 'dashboard' ||
      id === 'customers' ||
      id === 'sales' ||
      id === 'projects' ||
      id === 'tasks' ||
      id === 'finance' ||
      id === 'analytics' ||
      id === 'pulse' ||
      id === 'copilot' ||
      id === 'automation' ||
      id === 'team'
    ) {
      onNavigate(id);
      setIsMobileOpen(false);
    }
  };

  const renderNavContent = (collapsed: boolean) => (
    <div className="flex h-full flex-col bg-[#101C35] text-white">
      {/* Brand Header */}
      <div
        className={`flex items-center border-b border-white/10 px-4 py-4 ${
          collapsed ? 'justify-center' : 'justify-between'
        }`}
      >
        <div className="flex items-center gap-3 overflow-hidden">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#2563EB] text-sm font-bold text-white shadow-xs">
            N
          </div>
          {!collapsed && (
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="truncate text-base font-semibold tracking-tight text-white">
                  NexFlow
                </span>
                <span className="h-1.5 w-1.5 rounded-full bg-[#22C7D6]" />
              </div>
              <p className="truncate text-[11px] text-[#8B91A8]">
                One Platform. Every Business Flow.
              </p>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => setIsMobileOpen(false)}
          aria-label="Close navigation menu"
          className="rounded-lg p-1.5 text-[#8B91A8] hover:bg-white/10 hover:text-white lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Navigation Links */}
      <nav
        aria-label="Primary Navigation"
        className="flex-1 space-y-1 overflow-y-auto px-3 py-4"
      >
        {visibleNavItems.map((item) => {
          const Icon = item.icon;
          const isActive = item.id === activeNav;

          if (item.enabled) {
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectNav(item.id)}
                aria-current={isActive ? 'page' : undefined}
                title={collapsed ? item.label : undefined}
                className={`flex w-full items-center rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-colors ${
                  collapsed ? 'justify-center' : 'justify-between'
                } ${
                  isActive
                    ? 'bg-[#2563EB] text-white shadow-xs'
                    : 'text-white/80 hover:bg-white/10 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  {!collapsed && <span className="truncate">{item.label}</span>}
                </span>
              </button>
            );
          }

          return (
            <button
              key={item.id}
              type="button"
              disabled
              aria-disabled="true"
              title={`${item.label} — Coming soon`}
              className={`flex w-full cursor-not-allowed items-center rounded-lg px-3 py-2 text-left text-sm font-medium text-[#8B91A8]/80 transition-colors hover:bg-white/5 ${
                collapsed ? 'justify-center' : 'justify-between'
              }`}
            >
              <span className="flex min-w-0 items-center gap-3">
                <Icon
                  className={`h-4 w-4 shrink-0 ${
                    item.id === 'copilot' ? 'text-[#7C6CF2]/80' : ''
                  }`}
                  aria-hidden="true"
                />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </span>
              {!collapsed && (
                <span className="ml-2 shrink-0 rounded bg-white/8 px-1.5 py-0.5 text-[10px] font-medium text-[#8B91A8]">
                  Soon
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Collapse Toggle Footer (Desktop) */}
      <div className="hidden border-t border-white/10 p-3 lg:block">
        <button
          type="button"
          onClick={() => setIsCollapsed((prev) => !prev)}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-[#8B91A8] transition-colors hover:bg-white/10 hover:text-white ${
            collapsed ? 'justify-center' : 'justify-between'
          }`}
        >
          {!collapsed && <span>Collapse sidebar</span>}
          {collapsed ? (
            <PanelLeftOpen className="h-4 w-4" />
          ) : (
            <PanelLeftClose className="h-4 w-4" />
          )}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F5F7FB] text-[#101C35]">
      {/* Mobile Backdrop */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#101C35]/50 backdrop-blur-[1px] lg:hidden"
          onClick={() => setIsMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Mobile Drawer */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-72 transform transition-transform duration-200 lg:hidden ${
          isMobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {renderNavContent(false)}
      </aside>

      {/* Desktop Fixed Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-30 hidden transition-all duration-200 lg:block ${
          isCollapsed ? 'w-20' : 'w-68'
        }`}
      >
        {renderNavContent(isCollapsed)}
      </aside>

      {/* Main Content Area */}
      <div
        className={`flex min-h-screen flex-col transition-all duration-200 ${
          isCollapsed ? 'lg:pl-20' : 'lg:pl-68'
        }`}
      >
        {/* Top Navigation Bar */}
        <header className="sticky top-0 z-20 border-b border-[#8B91A8]/20 bg-white/95 backdrop-blur-sm">
          <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setIsMobileOpen(true)}
                aria-label="Open navigation menu"
                className="rounded-lg border border-[#8B91A8]/25 p-2 text-[#101C35] hover:bg-[#F5F7FB] lg:hidden"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div>
                <h1 className="text-base font-semibold text-[#101C35] sm:text-lg">
                  {pageMeta.title}
                </h1>
                <p className="hidden text-xs text-[#8B91A8] sm:block">
                  {pageMeta.subtitle}
                </p>
              </div>
            </div>

            {/* Global Search */}
            <div className="hidden max-w-sm flex-1 md:block">
              <div className="flex items-center gap-2 rounded-lg border border-[#8B91A8]/25 bg-[#F5F7FB] px-3 py-1.5 text-xs text-[#8B91A8]">
                <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
                <input
                  type="search"
                  readOnly
                  disabled
                  placeholder="Search workspace..."
                  aria-label="Global workspace search"
                  className="w-full cursor-not-allowed bg-transparent text-xs text-[#101C35] placeholder:text-[#8B91A8] focus:outline-none"
                />
              </div>
            </div>

            {/* Right Controls */}
            <div className="flex items-center gap-2 sm:gap-3">
              {/* Notifications Popover */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setIsNotificationsOpen((prev) => !prev);
                    setIsProfileOpen(false);
                  }}
                  aria-label="Notifications"
                  className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-[#8B91A8]/25 bg-white text-[#101C35] transition-colors hover:bg-[#F5F7FB]"
                >
                  <Bell className="h-4 w-4" />
                  {attentionAlerts.length > 0 && (
                    <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#2563EB] px-1 text-[10px] font-semibold text-white">
                      {attentionAlerts.length}
                    </span>
                  )}
                </button>

                {isNotificationsOpen && (
                  <div className="absolute right-0 mt-2 w-80 rounded-xl border border-[#8B91A8]/20 bg-white p-4 shadow-lg">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-[#101C35]">
                        Notifications
                      </span>
                      <span className="text-[11px] text-[#8B91A8]">
                        {attentionAlerts.length} active
                      </span>
                    </div>
                    {attentionAlerts.length === 0 ? (
                      <p className="mt-3 text-xs leading-relaxed text-[#8B91A8]">
                        You are all caught up. Priority alerts and follow-ups
                        will appear here.
                      </p>
                    ) : (
                      <ul className="mt-3 max-h-60 space-y-2 overflow-y-auto">
                        {attentionAlerts.slice(0, 5).map((alert) => (
                          <li
                            key={alert.id}
                            className="rounded-lg bg-[#F5F7FB] p-2.5 text-xs"
                          >
                            <p className="font-medium text-[#101C35]">
                              {alert.title}
                            </p>
                            <p className="mt-0.5 text-[#8B91A8]">
                              {alert.description}
                            </p>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </div>

              {/* Workspace Profile Menu */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setIsProfileOpen((prev) => !prev);
                    setIsNotificationsOpen(false);
                  }}
                  aria-label="Workspace menu"
                  className="flex items-center gap-2 rounded-lg border border-[#8B91A8]/25 bg-white px-2.5 py-1.5 text-left transition-colors hover:bg-[#F5F7FB]"
                >
                  <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[#101C35] text-white">
                    <User className="h-3.5 w-3.5" aria-hidden="true" />
                  </div>
                  <span className="hidden max-w-36 truncate text-xs font-medium text-[#101C35] sm:inline">
                    {displayName}
                  </span>
                  <ChevronDown className="h-3.5 w-3.5 text-[#8B91A8]" />
                </button>

                {isProfileOpen && (
                  <div className="absolute right-0 mt-2 w-72 rounded-xl border border-[#8B91A8]/20 bg-white p-4 shadow-lg">
                    {user ? (
                      <div className="space-y-3">
                        <div className="border-b border-[#8B91A8]/15 pb-3">
                          <div className="flex items-center justify-between gap-2">
                            <p className="truncate text-xs font-semibold text-[#101C35]">
                              {displayName}
                            </p>
                            {authMe?.role && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-[#2563EB]/10 px-2 py-0.5 text-[10px] font-semibold text-[#2563EB]">
                                <Shield className="h-3 w-3" aria-hidden="true" />
                                {authMe.role}
                              </span>
                            )}
                          </div>
                          {user.email && (
                            <p className="mt-0.5 truncate text-[11px] text-[#8B91A8]">
                              {user.email}
                            </p>
                          )}
                          <p className="mt-1 text-[11px] text-[#8B91A8]">
                            Workspace:{' '}
                            <span className="font-medium text-[#101C35]">
                              {authMe?.workspace_name || 'NexFlow Workspace'}
                            </span>
                          </p>
                          {workspaceSyncStatus === 'backend_pending' && (
                            <p className="mt-1.5 rounded-md bg-amber-50 px-2 py-1 text-[10px] text-amber-800">
                              Backend RBAC sync pending (<code className="font-mono">/api/auth/me</code>)
                            </p>
                          )}
                        </div>

                        {authMe && authMe.workspaces.length > 1 && (
                          <div>
                            <label
                              htmlFor="workspace-switcher"
                              className="mb-1 block text-[11px] font-medium text-[#8B91A8]"
                            >
                              Switch workspace
                            </label>
                            <select
                              id="workspace-switcher"
                              value={activeWorkspaceId ?? authMe.workspace_id}
                              onChange={(e) => setActiveWorkspaceId(e.target.value)}
                              className="w-full rounded-lg border border-[#8B91A8]/30 bg-[#F5F7FB] px-2.5 py-1.5 text-xs text-[#101C35] focus:border-[#2563EB] focus:outline-none"
                            >
                              {authMe.workspaces.map((ws) => (
                                <option key={ws.id} value={ws.id}>
                                  {ws.name} ({ws.role})
                                </option>
                              ))}
                            </select>
                          </div>
                        )}

                        <button
                          type="button"
                          onClick={() => void handleSignOut()}
                          disabled={isSigningOut}
                          className="flex w-full items-center justify-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-100 disabled:opacity-60"
                        >
                          <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                          {isSigningOut ? 'Signing out...' : 'Sign Out'}
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <div>
                          <p className="text-xs font-semibold text-[#101C35]">
                            NexFlow Workspace
                          </p>
                          <p className="mt-1 text-xs text-[#8B91A8]">
                            Startup Operations &amp; Intelligence
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setIsProfileOpen(false);
                            window.location.hash = '#login';
                          }}
                          className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1D4ED8]"
                        >
                          <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
                          Sign In / Account
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
