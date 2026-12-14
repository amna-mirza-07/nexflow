# NexFlow

**AI-Powered Startup Operations & Intelligence Platform**  
*One Platform. Every Business Flow.*

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)
[![Frontend: React + TypeScript](https://img.shields.io/badge/Frontend-React%2019%20%7C%20TypeScript%20%7C%20Vite-2563EB.svg)](#technology-stack)
[![Backend: Python + Flask](https://img.shields.io/badge/Backend-Python%20%7C%20Flask-101C35.svg)](#technology-stack)
[![Database: Supabase PostgreSQL](https://img.shields.io/badge/Database-Supabase%20PostgreSQL-22C7D6.svg)](#technology-stack)
[![AI: Groq API](https://img.shields.io/badge/AI-Groq%20API-7C6CF2.svg)](#ai--intelligence-capabilities)

NexFlow is an end-to-end startup operations and decision-intelligence platform built to centralize daily execution, customer relationships, sales pipelines, project delivery, financial tracking, proactive risk monitoring, workflow automation, and grounded AI assistance in a single plain-language workspace.

---

## Problem Statement & Purpose

Early-stage startups and small teams typically scatter critical operational data across disconnected spreadsheets, Kanban boards, invoicing tools, and chat threads. Most enterprise ERP or BI software assumes specialized finance or operations expertise and takes weeks to configure.

**NexFlow solves this by:**
- Unifying core business entities (`customers` -> `leads` -> `projects` -> `tasks` -> `invoices` -> `payments`) in one shared PostgreSQL data model so numbers never drift across tools.
- Presenting financial and operational health in plain English (for example, showing actual collected payments separately from unpaid invoices and expected pipeline value).
- Proactively detecting operational risks (**Business Pulse**), automating repetitive handoffs (**Workflow Automation**), and answering founder questions using live, workspace-scoped backend records (**AI Business Copilot**).

---

## Key Features & All 12 Modules

NexFlow is designed around **12 official business modules** ([`docs/MODULE_STATUS.md`](./docs/MODULE_STATUS.md)):

| # | Module | Status | Key Capabilities |
|---|--------|--------|------------------|
| 01 | **Dashboard** | Complete | Six real-time KPI cards, 6-month revenue vs. expense Recharts view, quick actions, and live priority alerts |
| 02 | **Customers (CRM)** | Backend & Live DB Complete *(UI verification pending in status doc)* | Searchable/filterable customer directory, customer profile drawer, lead tracking, interaction timeline, and follow-up scheduling |
| 03 | **Sales Pipeline** | Complete | Drag-and-drop Kanban board (`New` -> `Contacted` -> `Interested` -> `Negotiation` -> `Won` / `Lost`), `Decimal` pipeline analytics, conversion rate, and confirmed Won-Deal workflow to create linked projects or draft invoices |
| 04 | **Projects** | Complete | Project directory, budget and deadline tracking, delayed-project detection, detail drawer, and integration with Sales and Tasks |
| 05 | **Tasks** | Complete | List and Kanban views (`Todo`, `In Progress`, `In Review`, `Completed`), overdue tracking, priority badges, `completed_at` timestamps, and automatic project completion percentage sync |
| 06 | **Financial Management** | Complete | Invoice builder with line items and `NUMERIC`/`Decimal` totals, partial/full payment recording with overpayment guard, expense tracking by category, and payment-backed revenue calculation |
| 07 | **Business Analytics** | Complete | Time-range analytics (`7d`, `30d`, `90d`, `6m`, `12m`, custom) across Finance, Sales, Customers, Projects, and Tasks, plus rule-based insights |
| 08 | **Business Pulse** | Complete | Rule-based `0–100` Business Health Score across 5 pillars, deduplicated persistent alerts, `Active` / `Acknowledged` / `Resolved` / `Dismissed` lifecycle, and "Why It Matters" explanations |
| 09 | **AI Business Copilot** | Complete | Natural-language Q&A powered by Groq API, selective service-layer retrieval across Modules 01–07, clickable module evidence chips, rate limiting, and read-only prompt-injection guards |
| 10 | **Workflow Automation** | Complete | Visual trigger-condition-action workflow builder, `AND`/`OR` IF/ELSE branching, predefined templates, execution history with retry/confirmation gates, deduplication, and recursion loop protection |
| 11 | **Team Management** | Complete | Workspace member directory, email invitation lifecycle with expiry/resend/revoke, teams/departments, 5-role × 11-module RBAC permission matrix, last-owner protection, and audit logs |
| 12 | **Documents** | Planned (Not Started) | Planned Supabase Storage document uploads, organization, and previews (currently visible as a coming-soon destination in the sidebar) |

---

## AI & Intelligence Capabilities

NexFlow combines **grounded LLM reasoning** with **deterministic operational intelligence**:

1. **Read-Only AI Business Copilot ([`backend/app/copilot/`](./backend/app/copilot/))**
   - Uses the **Groq Chat Completions API** (`GROQ_MODEL`, defaulting to `openai/gpt-oss-120b`) exclusively on the Flask backend so `GROQ_API_KEY` never reaches the browser.
   - Retrieves only domain summaries relevant to the user's question directly from verified NexFlow service layers (rather than dumping entire database tables).
   - Enforces input length bounds (`1–2000` characters), per-workspace rate limiting, optional bearer authentication (`COPILOT_AUTH_TOKEN`), and prompt-injection / mutation-refusal checks.
   - Returns evidence references so users can jump straight to the underlying NexFlow module.

2. **Business Pulse Early-Warning Engine ([`backend/app/pulse/`](./backend/app/pulse/))**
   - Computes an honest, rule-based **Business Health Score** (`0–100`, or empty state when no records exist) across Financial, Projects, Tasks, Sales, and CRM.
   - Persists deduplicated alerts in `pulse_alerts`, auto-resolves issues when conditions clear, and avoids inflating alert counts on page refresh.

3. **Event-Driven Workflow Automation ([`backend/app/automation/`](./backend/app/automation/))**
   - Fires on real domain events (`customer.created`, `lead.created`, `lead.status_changed`, `project.created`, `project.status_changed`, `task.created`, `task.completed`, `invoice.created`, `invoice.payment_status_changed`, `follow_up.due`).
   - Supports `AND`/`OR` conditions, `THEN`/`ELSE` actions, loop depth/visit guards, duplicate execution prevention, and explicit confirmation for sensitive actions.

---

## Technology Stack

| Layer | Technologies |
|-------|-------------|
| **Frontend** | React 19, TypeScript 5.8, Vite 7, Tailwind CSS v4, Recharts, Lucide React |
| **Backend** | Python, Flask 3, Flask-CORS, Gunicorn, REST APIs (modular monolith), `pytest` |
| **Database & Storage** | Supabase PostgreSQL (SQL migrations + Row Level Security), Supabase Storage *(planned for Module 12)* |
| **AI Inference** | Groq API (backend-only via `GROQ_API_KEY`) |
| **Deployment Configs** | Vercel ([`frontend/vercel.json`](./frontend/vercel.json)) and Railway ([`backend/railway.json`](./backend/railway.json), [`backend/Procfile`](./backend/Procfile)) |

---

## System Architecture

NexFlow follows a decoupled **SPA + Modular Monolith REST API** architecture designed for clean domain boundaries, strict server-side secret isolation, and straightforward deployment:

```text
[ Browser / Founder Workspace ]
        │  Hash Navigation (#dashboard, #customers, #sales, ...)
        ▼
[ Frontend: React + TypeScript + Vite + Tailwind + Recharts ]
        │  HTTPS / JSON REST (/api/* + X-Workspace-Id / Role Headers)
        ▼
[ Backend: Flask Modular Monolith (backend/app/) ]
   ├── routes/health.py       (/api/health)
   ├── dashboard/             (cross-module read aggregation)
   ├── customers/             (CRM directory, leads, interactions, follow-ups)
   ├── sales/                 (Kanban pipeline & Won-Deal orchestrator)
   ├── projects/ & tasks/     (delivery & auto-synced progress)
   ├── finance/               (Decimal invoices, payments, expenses)
   ├── analytics/             (time-series KPIs & rule-based insights)
   ├── pulse/                 (health score & deduplicated risk alerts)
   ├── automation/            (event dispatcher, IF/ELSE & actions)
   ├── copilot/               (read-only Groq AI assistant)
   └── team/ + rbac.py        (5-role RBAC, teams, invitations, audit logs)
        │
        ├──► [ Supabase PostgreSQL ]   (8 versioned SQL migrations, RLS, NUMERIC money)
        └──► [ Groq API ]              (backend-only AI chat completions)
```

For deeper architecture, schema, design system, and API specs, see the [`docs/`](./docs/) folder.

---

## Project Structure

```text
NexFlow/
├── backend/
│   ├── app/
│   │   ├── __init__.py            # Flask app factory, multi-origin CORS & blueprint registration
│   │   ├── config.py              # Environment configuration & CORS parser
│   │   ├── extensions.py          # Shared Flask extensions
│   │   ├── rbac.py                # 5-role x 11-module RBAC matrix & permission helpers
│   │   ├── supabase_client.py     # Shared Supabase PostgREST client & workspace helpers
│   │   ├── routes/health.py       # GET /api/health
│   │   ├── dashboard/             # Module 01: Dashboard aggregation
│   │   ├── customers/             # Module 02: CRM repository, service, routes
│   │   ├── sales/                 # Module 03: Sales Pipeline & Won-Deal workflow
│   │   ├── projects/              # Module 04: Project Management
│   │   ├── tasks/                 # Module 05: Task Management & project progress sync
│   │   ├── finance/               # Module 06: Invoices, payments, expenses
│   │   ├── analytics/             # Module 07: Cross-module Business Analytics
│   │   ├── pulse/                 # Module 08: Business Pulse alerts & health score
│   │   ├── copilot/               # Module 09: Read-only Groq AI Copilot
│   │   ├── automation/            # Module 10: Trigger-condition-action workflow engine
│   │   └── team/                  # Module 11: Members, invitations, teams, audit logs
│   ├── tests/                     # 12 pytest suites covering all implemented modules
│   ├── .env.example               # Backend environment variable template (placeholders only)
│   ├── Procfile                   # Gunicorn web process definition for Railway
│   ├── railway.json               # Railway build & healthcheck configuration
│   ├── requirements.txt           # Python dependencies
│   └── run.py                     # Local & WSGI entry point (`run:app`)
├── frontend/
│   ├── src/
│   │   ├── App.tsx                # Hash-based workspace routing across implemented pages
│   │   ├── layouts/               # Shared DashboardLayout (Deep Navy sidebar + header)
│   │   ├── components/            # Shared KPI cards and Recharts components
│   │   ├── hooks/                 # Custom React hooks
│   │   ├── modules/               # Domain modals, drawers, Kanban boards & helpers
│   │   ├── pages/                 # 11 implemented page views under src/pages/
│   │   ├── services/api.ts        # Centralized typed REST API client
│   │   ├── types/api.ts           # Synchronized TypeScript API contracts
│   │   └── styles/index.css       # Tailwind CSS theme setup
│   ├── index.html
│   ├── package.json
│   ├── tsconfig.json
│   ├── vercel.json                # Vercel Vite build & SPA rewrite configuration
│   └── vite.config.ts             # Vite config with /api dev proxy to Flask
├── supabase/
│   └── migrations/                # Ordered SQL migrations (0001 through 0008)
├── docs/                          # Architecture, API contracts, schema, design & status docs
├── screenshots/                   # Reserved for application screenshots
├── .env.example                   # Root reference environment variable template
├── .gitignore                     # Ignores .env, .venv, node_modules, dist, caches, logs
├── AGENTS.md                      # Permanent instructions for AI coding agents
├── LICENSE                        # MIT License
└── README.md
```

---

## Local Installation & Setup

### Prerequisites
- **Python** `3.11+` (tested locally with Python `3.13`)
- **Node.js** `18+` (or `20+`) and **npm**
- A **Supabase** project (for PostgreSQL tables and keys)
- A **Groq API key** (optional for core CRUD modules, required for live AI Business Copilot chat)

### 1. Clone the Repository

```bash
git clone https://github.com/amna-mirza-07/nexflow.git
cd nexflow
```

### 2. Database Setup (Supabase PostgreSQL)

Apply the SQL migrations in `supabase/migrations/` **in exact numerical order** inside your Supabase Dashboard **SQL Editor** (or via Supabase CLI):

1. [`0001_crm_schema.sql`](./supabase/migrations/0001_crm_schema.sql) — `customers`, `leads`, `customer_interactions`, `follow_ups`
2. [`0002_crm_grants.sql`](./supabase/migrations/0002_crm_grants.sql) — `service_role` privileges for CRM tables
3. [`0003_projects_schema.sql`](./supabase/migrations/0003_projects_schema.sql) — `projects`
4. [`0004_tasks_schema.sql`](./supabase/migrations/0004_tasks_schema.sql) — `tasks`
5. [`0005_finance_schema.sql`](./supabase/migrations/0005_finance_schema.sql) — `invoices`, `invoice_items`, `invoice_payments`, `expenses`
6. [`0006_pulse_schema.sql`](./supabase/migrations/0006_pulse_schema.sql) — `pulse_alerts`
7. [`0007_automation_schema.sql`](./supabase/migrations/0007_automation_schema.sql) — `automation_workflows`, `automation_executions`
8. [`0008_team_schema.sql`](./supabase/migrations/0008_team_schema.sql) — `teams`, `team_members`, `team_invitations`, `team_role_permissions`, `team_activity_logs`

### 3. Environment Variable Setup

Copy [`backend/.env.example`](./backend/.env.example) to `backend/.env` and fill in your own credentials. **Never commit `.env` files or expose backend secret keys in frontend variables.**

| Variable | Location | Required | Purpose |
|----------|----------|----------|---------|
| `FLASK_ENV` | Backend | Yes | `development` locally or `production` in deployment |
| `FLASK_PORT` / `PORT` | Backend | Local / Host | Local port (`5000` default); `PORT` injected automatically on Railway |
| `FLASK_SECRET_KEY` | Backend | Yes | Flask session/app secret |
| `CORS_ORIGINS` | Backend | Yes | Comma-separated allowed frontend origins (e.g. `http://localhost:5173`) |
| `FRONTEND_APP_URL` | Backend | Optional | Explicit frontend base URL used in team invitation links |
| `DEFAULT_WORKSPACE_ID` | Backend | Optional | Default UUID workspace fallback when `X-Workspace-Id` is omitted |
| `SUPABASE_URL` | Backend | Yes (live DB) | Supabase project URL |
| `SUPABASE_PUBLISHABLE_KEY` | Backend | Yes | Supabase publishable key (`SUPABASE_ANON_KEY` supported as legacy fallback) |
| `SUPABASE_SECRET_KEY` | Backend | Yes (live DB) | Supabase backend secret key (`SUPABASE_SERVICE_ROLE_KEY` supported as legacy fallback) |
| `GROQ_API_KEY` | Backend | For AI Copilot | Groq API key used exclusively server-side |
| `GROQ_MODEL` | Backend | Optional | Groq model identifier (default: `openai/gpt-oss-120b`) |
| `COPILOT_AUTH_TOKEN` / `AUTOMATION_AUTH_TOKEN` / `TEAM_AUTH_TOKEN` | Backend | Optional | Optional bearer tokens protecting sensitive endpoints |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USERNAME`, `SMTP_PASSWORD`, `SMTP_FROM_EMAIL`, `SMTP_USE_TLS` | Backend | Optional | Optional SMTP settings for team invitation emails (otherwise invitations return copyable tokens) |
| `VITE_API_BASE_URL` | Frontend | Production | Blank locally (uses Vite `/api` proxy); set to deployed backend HTTPS URL in Vercel |

See [`backend/.env.example`](./backend/.env.example) and [`.env.example`](./.env.example) for full placeholder templates.

### 4. Start the Backend (Flask)

**Windows PowerShell:**
```powershell
cd backend
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python run.py
```

**macOS / Linux:**
```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python run.py
```

Verify the backend is running:
- `GET http://localhost:5000/api/health` -> `{"status": "ok", "service": "nexflow-backend", "environment": "development"}`

### 5. Start the Frontend (React + Vite)

In a second terminal from the repository root:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`. Vite proxies `/api/*` requests directly to `http://localhost:5000` during local development (`frontend/vite.config.ts`).

### 6. Run Tests & Production Build Verification

```bash
# Backend unit & integration tests (from repository root)
backend\.venv\Scripts\python.exe -m pytest backend\tests -v
# (On macOS/Linux: backend/.venv/bin/pytest backend/tests -v)

# Frontend TypeScript check & Vite production bundle
cd frontend
npm run build
```

---

## API Overview

All endpoints live under `/api` and return JSON errors in a consistent `{"error": {"code": ..., "message": ...}}` format.

- **Infrastructure**: `GET /api/health`
- **Dashboard**: `GET /api/dashboard/overview`
- **CRM**: `/api/crm/overview`, `/api/customers`, `/api/customers/<id>/interactions`, `/api/leads`, `/api/follow-ups`
- **Sales Pipeline**: `/api/sales/pipeline`, `/api/sales/analytics`, `/api/sales/opportunities/<id>`, `/api/sales/opportunities/<id>/stage`, `/api/sales/opportunities/<id>/won-actions`
- **Projects & Tasks**: `/api/projects`, `/api/projects/overview`, `/api/tasks`, `/api/tasks/overview`, `/api/tasks/<id>/status`
- **Finance**: `/api/finance/overview`, `/api/finance/invoices`, `/api/finance/invoices/<id>/payments`, `/api/finance/payments/<id>`, `/api/finance/expenses`
- **Analytics**: `/api/analytics/overview`, `/financial`, `/sales`, `/customers`, `/projects`, `/tasks`, `/insights`
- **Business Pulse**: `/api/pulse/overview`, `POST /api/pulse/scan`, `/api/pulse/alerts`, `PATCH /api/pulse/alerts/<id>/status`
- **AI Business Copilot**: `GET /api/copilot/suggestions`, `POST /api/copilot/chat`
- **Workflow Automation**: `/api/automation/overview`, `/templates`, `/workflows`, `/workflows/<id>/run`, `/check-due`, `/executions`, `/executions/<id>/retry`, `/executions/<id>/confirm`
- **Team Management & RBAC**: `/api/team/overview`, `/members`, `/invitations`, `/teams`, `/permissions`, `/activity`

Full request/response contracts are documented in [`docs/API_CONTRACTS.md`](./docs/API_CONTRACTS.md).

---

## Screenshots

The [`screenshots/`](./screenshots/) directory is prepared for application screenshots. No screenshot image files are currently committed in this repository; add PNG/WebP captures to `screenshots/` and link them here once captured from a running instance.

---

## Documentation Index

- [`docs/PROJECT_OVERVIEW.md`](./docs/PROJECT_OVERVIEW.md) — Product vision, target users, and module scope
- [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md) — Frontend/backend modular monolith, security boundaries, and stack diagram
- [`docs/DATABASE_SCHEMA.md`](./docs/DATABASE_SCHEMA.md) — PostgreSQL tables, constraints, RLS, and migrations
- [`docs/API_CONTRACTS.md`](./docs/API_CONTRACTS.md) — Complete REST endpoint contracts and error envelopes
- [`docs/DESIGN_SYSTEM.md`](./docs/DESIGN_SYSTEM.md) — Color palette, typography, and plain-language UX guidelines
- [`docs/MODULE_STATUS.md`](./docs/MODULE_STATUS.md) — Detailed implementation status of all 12 modules
- [`docs/DEVELOPMENT_RULES.md`](./docs/DEVELOPMENT_RULES.md) — Engineering, testing, security, and Git rules
- [`docs/CURRENT_TASK.md`](./docs/CURRENT_TASK.md) — Latest completed milestone and QA summary

---

## Future Improvements

- **Module 12 — Documents**: Implement Supabase Storage document uploads, metadata tagging, and signed preview URLs.
- **Full User Authentication**: Connect Supabase Auth login/signup sessions alongside workspace RBAC so multi-workspace isolation moves from header-based context to authenticated JWT identities.
- **UI Click-Through Completion & Visual Captures**: Finalize formal browser UI sign-off for Module 02 (`MODULE_STATUS.md`) and populate `screenshots/` with verified product previews.
- **Outbound Email & CI**: Configure SMTP credentials for live team invitation email delivery, split large frontend bundles via dynamic imports, and add GitHub Actions CI for `pytest` + `npm run build`.

---

## Contributing

1. Review [`AGENTS.md`](./AGENTS.md) and [`docs/DEVELOPMENT_RULES.md`](./docs/DEVELOPMENT_RULES.md) before making changes.
2. Create a focused feature branch (`git checkout -b feat/your-feature`).
3. Keep frontend `types/` and `services/` synchronized with backend routes and [`docs/API_CONTRACTS.md`](./docs/API_CONTRACTS.md).
4. Ensure backend `pytest` tests and `frontend` `npm run build` pass cleanly without committing `.env` files or credentials.

---

## License

This project is licensed under the **MIT License** — see [`LICENSE`](./LICENSE) for details.
