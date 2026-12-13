# NexFlow — Module Status

This document tracks implementation status across all 12 official NexFlow modules. Update this file whenever work on a module begins or completes.

| # | Module | Backend Package | Frontend Module | Status | Notes |
|---|--------|-----------------|-----------------|--------|-------|
| 1 | Dashboard | `backend/app/dashboard/` | `frontend/src/pages/DashboardPage.tsx`, `frontend/src/modules/dashboard/` | Complete | `GET /api/dashboard/overview`, KPI cards, Recharts overview, CRM, Sales & Projects summaries integrated |
| 2 | Customers | `backend/app/customers/` | `frontend/src/pages/CrmPage.tsx`, `frontend/src/modules/crm/` | In Progress | Backend CRUD, `0001_crm_schema.sql` & `0002_crm_grants.sql`, live Supabase persistence, 22 backend tests, and frontend build passed; awaiting manual/browser UI click-through confirmation |
| 3 | Sales Pipeline | `backend/app/sales/` | `frontend/src/pages/SalesPipelinePage.tsx`, `frontend/src/modules/sales/` | Complete | Kanban board, drag-and-drop stage persistence, deal detail drawer, Decimal analytics & conversion rate, Won->Project workflow integrated |
| 4 | Projects | `backend/app/projects/` | `frontend/src/pages/ProjectsPage.tsx`, `frontend/src/modules/projects/` | Complete | `0003_projects_schema.sql` applied; live Supabase CRUD, Won->Project persistence & duplicate guard (`409`), Dashboard `projects_summary`, 22 backend tests & Vite production build passed |
| 5 | Tasks | `backend/app/tasks/` | `frontend/src/pages/TasksPage.tsx`, `frontend/src/modules/tasks/` | Complete | `0004_tasks_schema.sql` applied; live Supabase CRUD, Kanban transitions & `completed_at`, Project progress auto-sync (`50%`/`67%`/`0%` on delete), Dashboard `tasks_summary`, 28 backend tests & Vite production build passed |
| 6 | Financial Management | `backend/app/finance/` | `frontend/src/pages/FinancePage.tsx`, `frontend/src/modules/finance/` | Complete | `0005_finance_schema.sql` applied; live Supabase CRUD for invoices/payments/expenses, Won->Draft Invoice (`409` duplicate guard), Dashboard `finance_summary` & alerts, 32 backend tests & Vite production build passed |
| 7 | Business Analytics | `backend/app/analytics/` | `frontend/src/pages/BusinessAnalyticsPage.tsx`, `frontend/src/modules/analytics/` | Complete | 7 `/api/analytics/*` endpoints (`7d`/`30d`/`90d`/`6m`/`12m`/`custom`), Decimal financial/customer revenue attribution, Sales/Project/Task analytics, rule-based insights, Recharts UI, 36 backend tests, Vite build & live Supabase QA passed |
| 8 | Business Pulse | `backend/app/pulse/` | `frontend/src/modules/` | Not Started | Folder scaffold created |
| 9 | AI Business Copilot | `backend/app/copilot/` | `frontend/src/pages/CopilotPage.tsx` | Complete | Read-only Groq Copilot (`openai/gpt-oss-120b`), selective cross-module grounding across Modules 01–07, evidence navigation chips, rate-limit/auth/injection guards, 41 backend tests, Vite build & live Groq/Supabase verification passed |
| 10 | Workflow Automation | `backend/app/automation/` | `frontend/src/modules/` | Not Started | Folder scaffold created |
| 11 | Team Management | Core / `routes/` | `frontend/src/modules/` | Not Started | Pending implementation |
| 12 | Documents | Supabase Storage | `frontend/src/modules/` | Not Started | Pending implementation |
