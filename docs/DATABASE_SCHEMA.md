# NexFlow — Database Schema

> **Migration Files**: `supabase/migrations/0001_crm_schema.sql`, `supabase/migrations/0002_crm_grants.sql`, `supabase/migrations/0003_projects_schema.sql`, `supabase/migrations/0004_tasks_schema.sql`, and `supabase/migrations/0005_finance_schema.sql`. Apply SQL migrations in Supabase SQL Editor or via Supabase CLI (`supabase db push`).

## 1. Core Design Principles
- All tables live in **Supabase PostgreSQL** and are managed via SQL migration files in `supabase/migrations/`.
- Every domain record uses a `uuid` primary key (`gen_random_uuid()`) and standard audit timestamps (`created_at`, `updated_at`) maintained by `set_updated_at()`.
- Workspace scoping (`workspace_id`) and Row Level Security (`ENABLE ROW LEVEL SECURITY`) support clean multi-tenant isolation.
- Monetary columns use `NUMERIC(12, 2)`, never floating-point storage.

## 2. Implemented Schema

### Module 02 (CRM) & Module 03 (Sales Pipeline — `0001_crm_schema.sql`, `0002_crm_grants.sql`)
- **`customers`**:
  - `id` (`uuid` PK), `workspace_id` (`uuid`), `full_name` (`text` NOT NULL), `company_name` (`text`), `email` (`text`, unique per workspace when non-empty), `phone` (`text`), `website` (`text`), `customer_type` (`Prospect` | `Active Client` | `Enterprise` | `Partner` | `Other`), `status` (`Active` | `Onboarding` | `Inactive` | `Churned`), `address` (`text`), `notes` (`text`), `created_at`, `updated_at`.
- **`leads`** *(shared by CRM and Sales Pipeline)*:
  - `id` (`uuid` PK), `workspace_id` (`uuid`), `customer_id` (`uuid` FK -> `customers.id` ON DELETE SET NULL), `title` (`text` NOT NULL), `contact_name` (`text` NOT NULL), `company_name` (`text`), `email` (`text`), `phone` (`text`), `source` (`Inbound` | `Referral` | `Outbound` | `Website` | `Social` | `Event` | `Partner` | `Other`), `estimated_value` (`numeric(12, 2)` >= 0), `expected_close_date` (`date`), `assigned_to` (`text`), `follow_up_date` (`date`), `status` (`New` | `Contacted` | `Interested` | `Negotiation` | `Won` | `Lost`), `notes` (`text`), `created_at`, `updated_at`.
- **`customer_interactions`**:
  - `id` (`uuid` PK), `workspace_id` (`uuid`), `customer_id` (`uuid` FK -> `customers.id` ON DELETE CASCADE), `lead_id` (`uuid` FK -> `leads.id` ON DELETE SET NULL), `interaction_type`, `summary`, `notes`, `occurred_at`, `created_at`, `updated_at`.
- **`follow_ups`**:
  - `id` (`uuid` PK), `workspace_id` (`uuid`), `customer_id` (`uuid` FK -> `customers.id` ON DELETE CASCADE), `lead_id` (`uuid` FK -> `leads.id` ON DELETE CASCADE), `title`, `due_date`, `status`, `notes`, `completed_at`, `created_at`, `updated_at`.

### Module 04 (Project Management — `0003_projects_schema.sql`)
- **`projects`**:
  - `id` (`uuid` PK), `workspace_id` (`uuid`), `customer_id` (`uuid` NOT NULL FK -> `customers.id` ON DELETE CASCADE), `opportunity_id` (`uuid` nullable FK -> `leads.id` ON DELETE SET NULL), `name` (`text` NOT NULL), `description` (`text`), `start_date` (`date`), `deadline` (`date`, checked `>= start_date`), `budget` (`numeric(12, 2)` nullable, `>= 0`), `status` (`Planning` | `In Progress` | `On Hold` | `Completed`), `priority` (`Low` | `Medium` | `High` | `Urgent`), `progress_percentage` (`integer` `0..100`), `notes` (`text`), `created_at`, `updated_at`.
  - Includes `trg_projects_updated_at`, RLS enabled, and explicit `service_role` table grants.

### Module 05 (Task Management — `0004_tasks_schema.sql`)
- **`tasks`**:
  - `id` (`uuid` PK), `workspace_id` (`uuid`), `project_id` (`uuid` nullable FK -> `projects.id` ON DELETE SET NULL), `customer_id` (`uuid` nullable FK -> `customers.id` ON DELETE SET NULL), `title` (`text` NOT NULL), `description` (`text`), `assigned_to` (`uuid` nullable, ready for Module 11 Team Management), `status` (`Todo` | `In Progress` | `In Review` | `Completed`), `priority` (`Low` | `Medium` | `High` | `Urgent`), `start_date` (`date`), `due_date` (`date`, checked `>= start_date`), `completed_at` (`timestamptz`), `created_at`, `updated_at`.
  - Includes `trg_tasks_updated_at`, RLS enabled, workspace/status/priority/project/customer/due-date indexes, and explicit `service_role` table grants. Deletion of a task does not delete linked projects or customers (`ON DELETE SET NULL` on foreign keys).

### Module 06 (Financial Management — `0005_finance_schema.sql`)
- **`invoices`**:
  - `id` (`uuid` PK), `workspace_id` (`uuid`), `customer_id` (`uuid` nullable FK -> `customers.id` ON DELETE SET NULL), `project_id` (`uuid` nullable FK -> `projects.id` ON DELETE SET NULL), `opportunity_id` (`uuid` nullable FK -> `leads.id` ON DELETE SET NULL), `invoice_number` (`text` NOT NULL, unique case-insensitively per workspace), `title` (`text`), `issue_date` (`date`), `due_date` (`date`, checked `>= issue_date`), `status` (`Draft` | `Sent` | `Partially Paid` | `Paid` | `Overdue` | `Cancelled`), `subtotal` (`numeric(12, 2)`), `tax_rate` (`numeric(5, 2)` `0..100`), `tax_amount` (`numeric(12, 2)`), `total_amount` (`numeric(12, 2)`), `paid_amount` (`numeric(12, 2)` checked `<= total_amount`), `notes` (`text`), `created_at`, `updated_at`.
- **`invoice_items`**:
  - `id` (`uuid` PK), `workspace_id` (`uuid`), `invoice_id` (`uuid` NOT NULL FK -> `invoices.id` ON DELETE CASCADE), `description` (`text` NOT NULL), `quantity` (`numeric(10, 2)` `> 0`), `unit_price` (`numeric(12, 2)` `>= 0`), `line_total` (`numeric(12, 2)` `>= 0`), `sort_order` (`integer`), `created_at`, `updated_at`.
- **`invoice_payments`**:
  - `id` (`uuid` PK), `workspace_id` (`uuid`), `invoice_id` (`uuid` NOT NULL FK -> `invoices.id` ON DELETE CASCADE), `payment_date` (`date`), `amount` (`numeric(12, 2)` `> 0`), `payment_method` (`Bank Transfer` | `Card` | `Cash` | `Check` | `ACH` | `Wire` | `Other`), `reference` (`text`), `notes` (`text`), `created_at`, `updated_at`.
- **`expenses`**:
  - `id` (`uuid` PK), `workspace_id` (`uuid`), `project_id` (`uuid` nullable FK -> `projects.id` ON DELETE SET NULL), `customer_id` (`uuid` nullable FK -> `customers.id` ON DELETE SET NULL), `category`, `description` (`text` NOT NULL), `amount` (`numeric(12, 2)` `> 0`), `expense_date` (`date`), `payment_method`, `notes` (`text`), `created_at`, `updated_at`.
- All four tables include `updated_at` triggers, RLS enabled, and explicit `service_role` table grants.

---

## 3. Planned Future Entities & Relationships

### Platform & Access
- **`workspaces`**, **`users` / `profiles`**, **`workspace_members`**.

### Operations & Intelligence
- **`pulse_snapshots`**, **`pulse_alerts`**, **`activity_logs`**, **`automation_rules`**, **`copilot_conversations`**, **`copilot_messages`**, **`documents`**.
