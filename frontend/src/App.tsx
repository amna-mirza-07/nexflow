import { useCallback, useEffect, useState } from 'react';
import { Loader2, ShieldAlert } from 'lucide-react';
import { useAuth } from './contexts/AuthContext';
import { DashboardLayout, type ActiveNavSection } from './layouts/DashboardLayout';
import { AuthPage, type AuthViewMode } from './pages/AuthPage';
import { BusinessAnalyticsPage } from './pages/BusinessAnalyticsPage';
import { BusinessPulsePage } from './pages/BusinessPulsePage';
import { CopilotPage } from './pages/CopilotPage';
import { CrmPage } from './pages/CrmPage';
import { DashboardPage } from './pages/DashboardPage';
import { FinancePage } from './pages/FinancePage';
import { ProjectsPage } from './pages/ProjectsPage';
import { SalesPipelinePage } from './pages/SalesPipelinePage';
import { TasksPage } from './pages/TasksPage';
import { TeamManagementPage } from './pages/TeamManagementPage';
import { WorkflowAutomationPage } from './pages/WorkflowAutomationPage';

function getSectionFromHash(): ActiveNavSection {
  const baseHash = window.location.hash.split('?')[0];
  if (baseHash === '#customers') return 'customers';
  if (baseHash === '#sales') return 'sales';
  if (baseHash === '#projects') return 'projects';
  if (baseHash === '#tasks') return 'tasks';
  if (baseHash === '#finance') return 'finance';
  if (baseHash === '#analytics') return 'analytics';
  if (baseHash === '#pulse') return 'pulse';
  if (baseHash === '#copilot') return 'copilot';
  if (baseHash === '#automation') return 'automation';
  if (baseHash === '#team') return 'team';
  return 'dashboard';
}

function getAuthModeFromHash(): AuthViewMode | null {
  const hash = window.location.hash;
  const baseHash = hash.split('?')[0];
  if (baseHash === '#login') return 'login';
  if (baseHash === '#signup') return 'signup';
  if (baseHash === '#forgot-password') return 'forgot-password';
  if (baseHash === '#reset-password' || hash.includes('type=recovery')) {
    return 'reset-password';
  }
  return null;
}

function getInviteTokenFromUrl(): string {
  try {
    const searchToken = new URLSearchParams(window.location.search).get('invite');
    if (searchToken) return searchToken.trim();
    const hashQuery = window.location.hash.split('?')[1] ?? '';
    return new URLSearchParams(hashQuery).get('invite')?.trim() ?? '';
  } catch {
    return '';
  }
}

export function App() {
  const {
    isAuthConfigured,
    isInitializing,
    isRecoveryMode,
    user,
    canViewModule,
  } = useAuth();
  const [activeSection, setActiveSection] = useState<ActiveNavSection>(
    getSectionFromHash
  );
  const [authRouteMode, setAuthRouteMode] = useState<AuthViewMode | null>(
    getAuthModeFromHash
  );
  const [inviteToken, setInviteToken] = useState<string>(getInviteTokenFromUrl);
  const [openAddCustomer, setOpenAddCustomer] = useState(false);
  const [openCreateProject, setOpenCreateProject] = useState(false);
  const [openCreateTask, setOpenCreateTask] = useState(false);
  const [openCreateInvoice, setOpenCreateInvoice] = useState(false);

  useEffect(() => {
    const onHashChange = () => {
      setActiveSection(getSectionFromHash());
      setAuthRouteMode(getAuthModeFromHash());
      const nextInvite = getInviteTokenFromUrl();
      if (nextInvite) {
        setInviteToken(nextInvite);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    if (user && !isRecoveryMode && authRouteMode && authRouteMode !== 'reset-password') {
      setAuthRouteMode(null);
      window.location.hash = '#dashboard';
    }
  }, [authRouteMode, isRecoveryMode, user]);

  const handleNavigate = useCallback((section: ActiveNavSection) => {
    setAuthRouteMode(null);
    setActiveSection(section);
    window.location.hash = `#${section}`;
  }, []);

  const handleAuthModeChange = useCallback((mode: AuthViewMode) => {
    setAuthRouteMode(mode);
    window.location.hash = `#${mode}`;
  }, []);

  const handleQuickAddCustomer = useCallback(() => {
    setOpenAddCustomer(true);
    handleNavigate('customers');
  }, [handleNavigate]);

  const handleQuickCreateProject = useCallback(() => {
    setOpenCreateProject(true);
    handleNavigate('projects');
  }, [handleNavigate]);

  const handleQuickCreateTask = useCallback(() => {
    setOpenCreateTask(true);
    handleNavigate('tasks');
  }, [handleNavigate]);

  const handleQuickCreateInvoice = useCallback(() => {
    setOpenCreateInvoice(true);
    handleNavigate('finance');
  }, [handleNavigate]);

  if (isAuthConfigured && isInitializing) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#F5F7FB] text-[#101C35]">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#2563EB] to-[#7C6CF2] text-base font-bold text-white shadow-md">
          N
        </div>
        <div className="mt-4 flex items-center gap-2 text-sm font-medium text-[#8B91A8]">
          <Loader2 className="h-4 w-4 animate-spin text-[#2563EB]" aria-hidden="true" />
          Restoring your NexFlow session...
        </div>
      </div>
    );
  }

  if (isRecoveryMode) {
    return (
      <AuthPage
        initialMode="reset-password"
        initialInviteToken={inviteToken}
        onModeChange={handleAuthModeChange}
      />
    );
  }

  if (isAuthConfigured && !user) {
    return (
      <AuthPage
        initialMode={authRouteMode ?? (inviteToken ? 'signup' : 'login')}
        initialInviteToken={inviteToken}
        onModeChange={handleAuthModeChange}
      />
    );
  }

  if (!isAuthConfigured && authRouteMode !== null) {
    return (
      <AuthPage
        initialMode={authRouteMode}
        initialInviteToken={inviteToken}
        onModeChange={handleAuthModeChange}
        onContinueToWorkspace={() => handleNavigate('dashboard')}
      />
    );
  }

  const rbacKey = activeSection === 'customers' ? 'crm' : activeSection;
  if (!canViewModule(rbacKey)) {
    return (
      <DashboardLayout activeNav="dashboard" onNavigate={handleNavigate}>
        <div className="mx-auto mt-12 max-w-lg rounded-2xl border border-[#8B91A8]/20 bg-white p-8 text-center shadow-xs">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
            <ShieldAlert className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="mt-4 text-lg font-semibold text-[#101C35]">
            Access restricted by workspace permissions
          </h2>
          <p className="mt-2 text-sm text-[#8B91A8]">
            Your current role does not have view access to this module. Contact a
            workspace Owner or Admin if you need access.
          </p>
          <button
            type="button"
            onClick={() => handleNavigate('dashboard')}
            className="mt-5 inline-flex items-center justify-center rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1D4ED8]"
          >
            Return to Dashboard
          </button>
        </div>
      </DashboardLayout>
    );
  }

  const effectiveSection = activeSection;

  if (effectiveSection === 'customers') {
    return (
      <CrmPage
        onNavigate={handleNavigate}
        openAddCustomerOnMount={openAddCustomer}
        onHandledInitialAction={() => setOpenAddCustomer(false)}
      />
    );
  }

  if (effectiveSection === 'sales') {
    return <SalesPipelinePage onNavigate={handleNavigate} />;
  }

  if (effectiveSection === 'projects') {
    return (
      <ProjectsPage
        onNavigate={handleNavigate}
        openCreateOnMount={openCreateProject}
        onHandledInitialAction={() => setOpenCreateProject(false)}
      />
    );
  }

  if (effectiveSection === 'tasks') {
    return (
      <TasksPage
        onNavigate={handleNavigate}
        openCreateOnMount={openCreateTask}
        onHandledInitialAction={() => setOpenCreateTask(false)}
      />
    );
  }

  if (effectiveSection === 'finance') {
    return (
      <FinancePage
        onNavigate={handleNavigate}
        openCreateInvoiceOnMount={openCreateInvoice}
        onHandledInitialAction={() => setOpenCreateInvoice(false)}
      />
    );
  }

  if (effectiveSection === 'analytics') {
    return <BusinessAnalyticsPage onNavigate={handleNavigate} />;
  }

  if (effectiveSection === 'pulse') {
    return <BusinessPulsePage onNavigate={handleNavigate} />;
  }

  if (effectiveSection === 'copilot') {
    return <CopilotPage onNavigate={handleNavigate} />;
  }

  if (effectiveSection === 'automation') {
    return <WorkflowAutomationPage onNavigate={handleNavigate} />;
  }

  if (effectiveSection === 'team') {
    return <TeamManagementPage onNavigate={handleNavigate} />;
  }

  return (
    <DashboardPage
      onNavigate={handleNavigate}
      onQuickAddCustomer={handleQuickAddCustomer}
      onQuickCreateProject={handleQuickCreateProject}
      onQuickCreateTask={handleQuickCreateTask}
      onQuickCreateInvoice={handleQuickCreateInvoice}
    />
  );
}

export default App;
