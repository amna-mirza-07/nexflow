import { useCallback, useEffect, useState } from 'react';
import type { ActiveNavSection } from './layouts/DashboardLayout';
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
  if (window.location.hash === '#customers') return 'customers';
  if (window.location.hash === '#sales') return 'sales';
  if (window.location.hash === '#projects') return 'projects';
  if (window.location.hash === '#tasks') return 'tasks';
  if (window.location.hash === '#finance') return 'finance';
  if (window.location.hash === '#analytics') return 'analytics';
  if (window.location.hash === '#pulse') return 'pulse';
  if (window.location.hash === '#copilot') return 'copilot';
  if (window.location.hash === '#automation') return 'automation';
  if (window.location.hash === '#team') return 'team';
  return 'dashboard';
}

export function App() {
  const [activeSection, setActiveSection] = useState<ActiveNavSection>(
    getSectionFromHash
  );
  const [openAddCustomer, setOpenAddCustomer] = useState(false);
  const [openCreateProject, setOpenCreateProject] = useState(false);
  const [openCreateTask, setOpenCreateTask] = useState(false);
  const [openCreateInvoice, setOpenCreateInvoice] = useState(false);

  useEffect(() => {
    const onHashChange = () => setActiveSection(getSectionFromHash());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const handleNavigate = useCallback((section: ActiveNavSection) => {
    setActiveSection(section);
    window.location.hash = `#${section}`;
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

  if (activeSection === 'customers') {
    return (
      <CrmPage
        onNavigate={handleNavigate}
        openAddCustomerOnMount={openAddCustomer}
        onHandledInitialAction={() => setOpenAddCustomer(false)}
      />
    );
  }

  if (activeSection === 'sales') {
    return <SalesPipelinePage onNavigate={handleNavigate} />;
  }

  if (activeSection === 'projects') {
    return (
      <ProjectsPage
        onNavigate={handleNavigate}
        openCreateOnMount={openCreateProject}
        onHandledInitialAction={() => setOpenCreateProject(false)}
      />
    );
  }

  if (activeSection === 'tasks') {
    return (
      <TasksPage
        onNavigate={handleNavigate}
        openCreateOnMount={openCreateTask}
        onHandledInitialAction={() => setOpenCreateTask(false)}
      />
    );
  }

  if (activeSection === 'finance') {
    return (
      <FinancePage
        onNavigate={handleNavigate}
        openCreateInvoiceOnMount={openCreateInvoice}
        onHandledInitialAction={() => setOpenCreateInvoice(false)}
      />
    );
  }

  if (activeSection === 'analytics') {
    return <BusinessAnalyticsPage onNavigate={handleNavigate} />;
  }

  if (activeSection === 'pulse') {
    return <BusinessPulsePage onNavigate={handleNavigate} />;
  }

  if (activeSection === 'copilot') {
    return <CopilotPage onNavigate={handleNavigate} />;
  }

  if (activeSection === 'automation') {
    return <WorkflowAutomationPage onNavigate={handleNavigate} />;
  }

  if (activeSection === 'team') {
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
