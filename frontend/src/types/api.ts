export interface HealthResponse {
  status: string;
  service: string;
  environment: string;
}

export interface MonthlyFinancialPoint {
  month: string;
  label: string;
  revenue: number;
  expenses: number;
}

export interface RecentActivityItem {
  id: string;
  type: string;
  title: string;
  description: string;
  module: string;
  timestamp: string;
}

export type AlertSeverity = 'high' | 'medium' | 'low';

export interface AttentionAlertItem {
  id: string;
  severity: AlertSeverity;
  category: string;
  title: string;
  description: string;
  due_date: string | null;
  module: string;
}

export interface DashboardComparisons {
  monthly_revenue_change_pct: number | null;
  monthly_expenses_change_pct: number | null;
}

export interface DashboardSalesSummary {
  active_opportunities: number | null;
  active_pipeline_value: number | null;
  won_opportunities: number | null;
  won_deal_value: number | null;
}

export interface DashboardProjectsSummary {
  total_projects: number | null;
  active_projects: number | null;
  planning_projects: number | null;
  on_hold_projects: number | null;
  completed_projects: number | null;
  delayed_projects: number | null;
}

export interface DashboardTasksSummary {
  total_tasks: number | null;
  pending_tasks: number | null;
  todo_tasks: number | null;
  in_progress_tasks: number | null;
  in_review_tasks: number | null;
  completed_tasks: number | null;
  overdue_tasks: number | null;
}

export interface DashboardFinanceSummary {
  total_revenue: number | null;
  total_expenses: number | null;
  net_profit: number | null;
  outstanding_invoice_amount: number | null;
  paid_invoices_count: number | null;
  unpaid_invoices_count: number | null;
  draft_invoices_count: number | null;
  overdue_invoices_count: number | null;
}

export interface DashboardDataStatus {
  database_configured: boolean;
  database_connected: boolean;
  mode: 'live' | 'unconfigured' | 'error';
  message: string;
  currency: string;
  last_updated: string;
}

export interface DashboardOverviewResponse {
  total_customers: number | null;
  active_projects: number | null;
  monthly_revenue: number | null;
  monthly_expenses: number | null;
  unpaid_invoice_amount: number | null;
  pending_tasks: number | null;
  monthly_financial_summary: MonthlyFinancialPoint[];
  recent_activities: RecentActivityItem[];
  attention_alerts: AttentionAlertItem[];
  comparisons: DashboardComparisons;
  sales_summary?: DashboardSalesSummary;
  projects_summary?: DashboardProjectsSummary;
  tasks_summary?: DashboardTasksSummary;
  finance_summary?: DashboardFinanceSummary;
  data_status: DashboardDataStatus;
}

export interface ApiErrorPayload {
  error?: {
    code?: string;
    message?: string;
  };
}

export interface ApiListResponse<T> {
  data: T[];
  meta: {
    total: number;
  };
}

export interface ApiItemResponse<T> {
  data: T;
}

// ============================================================================
// CRM Types (Module 02)
// ============================================================================

export type CustomerType =
  | 'Prospect'
  | 'Active Client'
  | 'Enterprise'
  | 'Partner'
  | 'Other';

export type CustomerStatus = 'Active' | 'Onboarding' | 'Inactive' | 'Churned';

export type LeadStatus =
  | 'New'
  | 'Contacted'
  | 'Interested'
  | 'Negotiation'
  | 'Won'
  | 'Lost';

export type LeadSource =
  | 'Inbound'
  | 'Referral'
  | 'Outbound'
  | 'Website'
  | 'Social'
  | 'Event'
  | 'Partner'
  | 'Other';

export type InteractionType =
  | 'Call'
  | 'Email'
  | 'Meeting'
  | 'Demo'
  | 'Note'
  | 'Other';

export type FollowUpStatus = 'Pending' | 'Completed' | 'Cancelled';

export interface CrmOverview {
  total_customers: number;
  total_leads: number;
  new_leads: number;
  negotiation_leads: number;
  won_opportunities: number;
  total_pipeline_value: number;
  won_deal_value: number;
  pending_follow_ups: number;
  currency: string;
}

export interface Customer {
  id: string;
  workspace_id: string;
  full_name: string;
  company_name: string;
  email: string;
  phone: string;
  website: string;
  customer_type: CustomerType;
  status: CustomerStatus;
  address: string;
  notes: string;
  created_at: string;
  updated_at: string;
}

export interface CustomerInput {
  full_name: string;
  company_name?: string;
  email?: string;
  phone?: string;
  website?: string;
  customer_type?: CustomerType;
  status?: CustomerStatus;
  address?: string;
  notes?: string;
}

export interface Lead {
  id: string;
  workspace_id: string;
  customer_id: string | null;
  title: string;
  contact_name: string;
  company_name: string;
  email: string;
  phone: string;
  source: LeadSource;
  estimated_value: number;
  expected_close_date: string | null;
  assigned_to: string;
  follow_up_date: string | null;
  status: LeadStatus;
  notes: string;
  created_at: string;
  updated_at: string;
}

export interface LeadInput {
  customer_id?: string | null;
  title: string;
  contact_name: string;
  company_name?: string;
  email?: string;
  phone?: string;
  source?: LeadSource;
  estimated_value?: number | string;
  expected_close_date?: string | null;
  assigned_to?: string;
  follow_up_date?: string | null;
  status?: LeadStatus;
  notes?: string;
}

export interface CustomerInteraction {
  id: string;
  workspace_id: string;
  customer_id: string;
  lead_id: string | null;
  interaction_type: InteractionType;
  summary: string;
  notes: string;
  occurred_at: string;
  created_at: string;
  updated_at: string;
}

export interface InteractionInput {
  lead_id?: string | null;
  interaction_type: InteractionType;
  summary: string;
  notes?: string;
  occurred_at?: string;
}

export interface FollowUp {
  id: string;
  workspace_id: string;
  customer_id: string | null;
  lead_id: string | null;
  title: string;
  due_date: string;
  status: FollowUpStatus;
  notes: string;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface FollowUpInput {
  customer_id?: string | null;
  lead_id?: string | null;
  title: string;
  due_date: string;
  status?: FollowUpStatus;
  notes?: string;
}

export interface CustomerProfileData {
  customer: Customer;
  leads: Lead[];
  interactions: CustomerInteraction[];
  follow_ups: FollowUp[];
}

export interface LeadDetailData {
  lead: Lead;
  interactions: CustomerInteraction[];
  follow_ups: FollowUp[];
}

// ============================================================================
// Sales Pipeline Types (Module 03 — reuses CRM Lead & Customer records)
// ============================================================================

export interface SalesPipelineAnalytics {
  total_active_opportunities: number;
  total_active_pipeline_value: number;
  won_deals_count: number;
  lost_deals_count: number;
  won_deal_value: number;
  conversion_rate: number | null;
  deals_by_stage: Record<LeadStatus, number>;
  pipeline_value_by_stage: Record<LeadStatus, number>;
  currency: string;
}

export interface SalesStageBucket {
  status: LeadStatus;
  count: number;
  total_value: number;
  items: Lead[];
}

export interface SalesPipelineResponse {
  analytics: SalesPipelineAnalytics;
  opportunities: Lead[];
  stages: SalesStageBucket[];
  meta: {
    total: number;
    total_all: number;
  };
}

export interface OpportunityDetailData {
  opportunity: Lead;
  customer: Customer | null;
  interactions: CustomerInteraction[];
  follow_ups: FollowUp[];
  linked_project?: Project | null;
  linked_invoice?: Invoice | null;
}

export interface StageUpdateResult {
  opportunity: Lead;
  previous_status: LeadStatus;
  transitioned_to_won: boolean;
  existing_project_id?: string | null;
  existing_invoice_id?: string | null;
  downstream_modules: {
    projects_ready: boolean;
    finance_ready: boolean;
  };
}

export interface WonActionsRequest {
  create_project: boolean;
  create_invoice: boolean;
  customer_id?: string | null;
  project_name?: string;
  description?: string;
  start_date?: string | null;
  deadline?: string | null;
  budget?: number | string | null;
  priority?: ProjectPriority;
  status?: ProjectStatus;
  allow_duplicate?: boolean;
  invoice_title?: string;
  invoice_amount?: number | string | null;
  invoice_due_date?: string | null;
  tax_rate?: number | string;
  allow_duplicate_invoice?: boolean;
  log_handoff_note?: boolean;
}

export interface WonActionsResponse {
  lead_id: string;
  customer_id: string | null;
  won_confirmed: boolean;
  project_created: boolean;
  created_project?: Project | null;
  invoice_created: boolean;
  created_invoice?: Invoice | null;
  interaction_logged: boolean;
  integration_status: {
    projects_module_available: boolean;
    finance_module_available: boolean;
    message: string;
  };
  prepared_handoff: {
    project_draft: {
      name: string;
      customer_id: string | null;
      lead_id: string;
      due_date: string | null;
    } | null;
    invoice_draft: {
      customer_id: string | null;
      lead_id: string;
      amount: number;
      currency: string;
      status: string;
    } | null;
  };
}

// ============================================================================
// Project Management Types (Module 04)
// ============================================================================

export type ProjectStatus = 'Planning' | 'In Progress' | 'On Hold' | 'Completed';
export type ProjectPriority = 'Low' | 'Medium' | 'High' | 'Urgent';

export interface ProjectsOverview {
  total_projects: number;
  active_projects: number;
  planning_projects: number;
  on_hold_projects: number;
  completed_projects: number;
  delayed_projects: number;
  overall_completion_percentage: number | null;
}

export interface Project {
  id: string;
  workspace_id: string;
  customer_id: string;
  opportunity_id: string | null;
  customer_name?: string;
  company_name?: string;
  name: string;
  description: string;
  start_date: string | null;
  deadline: string | null;
  budget: number | null;
  status: ProjectStatus;
  priority: ProjectPriority;
  progress_percentage: number;
  is_delayed?: boolean;
  task_summary?: {
    tasks_module_ready: boolean;
    total_tasks: number;
    completed_tasks: number;
    progress_source: 'tasks' | 'manual';
  };
  notes: string;
  created_at: string;
  updated_at: string;
}

export interface ProjectInput {
  customer_id: string;
  opportunity_id?: string | null;
  name: string;
  description?: string;
  start_date?: string | null;
  deadline?: string | null;
  budget?: number | string | null;
  status?: ProjectStatus;
  priority?: ProjectPriority;
  progress_percentage?: number;
  notes?: string;
  allow_duplicate?: boolean;
}

export interface ProjectsListResponse {
  data: Project[];
  meta: {
    page: number;
    per_page: number;
    total: number;
  };
}

export interface ProjectTaskItem {
  id: string;
  project_id?: string | null;
  customer_id?: string | null;
  title: string;
  description?: string;
  status: TaskStatus | string;
  priority?: TaskPriority | string;
  start_date?: string | null;
  due_date?: string | null;
  completed_at?: string | null;
  is_overdue?: boolean;
  created_at?: string;
}

export interface ProjectDetailData {
  project: Project;
  customer: Customer | null;
  opportunity: Lead | null;
  tasks: ProjectTaskItem[];
  task_summary: {
    tasks_module_ready: boolean;
    total_tasks: number;
    completed_tasks: number;
    progress_source: 'tasks' | 'manual';
  };
  activities: CustomerInteraction[];
}

// ============================================================================
// Task Management Types (Module 05)
// ============================================================================

export type TaskStatus = 'Todo' | 'In Progress' | 'In Review' | 'Completed';
export type TaskPriority = 'Low' | 'Medium' | 'High' | 'Urgent';

export interface TasksOverview {
  total_tasks: number;
  todo_tasks: number;
  in_progress_tasks: number;
  in_review_tasks: number;
  completed_tasks: number;
  pending_tasks: number;
  overdue_tasks: number;
  completion_rate: number | null;
}

export interface Task {
  id: string;
  workspace_id: string;
  project_id: string | null;
  customer_id: string | null;
  project_name?: string;
  customer_name?: string;
  company_name?: string;
  title: string;
  description: string;
  assigned_to: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  start_date: string | null;
  due_date: string | null;
  completed_at: string | null;
  is_overdue?: boolean;
  created_at: string;
  updated_at: string;
}

export interface TaskInput {
  project_id?: string | null;
  customer_id?: string | null;
  title: string;
  description?: string;
  assigned_to?: string | null;
  status?: TaskStatus;
  priority?: TaskPriority;
  start_date?: string | null;
  due_date?: string | null;
}

export interface TasksListResponse {
  data: Task[];
  meta: {
    page: number;
    per_page: number;
    total: number;
  };
}

export interface TaskDetailData {
  task: Task;
  project: Project | null;
  customer: Customer | null;
}

export interface TaskStatusUpdateResult {
  data: Task;
  previous_status: TaskStatus;
  project_progress_synced: boolean;
}

// ============================================================================
// Financial Management Types (Module 06)
// ============================================================================

export type InvoiceStatus =
  | 'Draft'
  | 'Sent'
  | 'Partially Paid'
  | 'Paid'
  | 'Overdue'
  | 'Cancelled';

export type PaymentMethod =
  | 'Bank Transfer'
  | 'Card'
  | 'Cash'
  | 'Check'
  | 'ACH'
  | 'Wire'
  | 'Other';

export type ExpenseCategory =
  | 'Software & Tools'
  | 'Payroll & Contractors'
  | 'Marketing'
  | 'Office & Operations'
  | 'Travel'
  | 'Professional Services'
  | 'Taxes & Fees'
  | 'Operations'
  | 'Other';

export interface MonthlyTrendPoint {
  month: string;
  label: string;
  revenue: number;
  expenses: number;
  net: number;
}

export interface FinanceOverview {
  total_revenue: number;
  total_expenses: number;
  net_profit: number;
  outstanding_invoice_amount: number;
  paid_invoices_count: number;
  unpaid_invoices_count: number;
  draft_invoices_count: number;
  overdue_invoices_count: number;
  monthly_trends: MonthlyTrendPoint[];
  currency: string;
}

export interface InvoiceItemInput {
  description: string;
  quantity: number | string;
  unit_price: number | string;
}

export interface InvoiceItem {
  id: string;
  workspace_id: string;
  invoice_id: string;
  description: string;
  quantity: number;
  unit_price: number;
  line_total: number;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface InvoicePayment {
  id: string;
  workspace_id: string;
  invoice_id: string;
  payment_date: string;
  amount: number;
  payment_method: PaymentMethod;
  reference: string;
  notes: string;
  created_at: string;
  updated_at: string;
}

export interface PaymentInput {
  amount: number | string;
  payment_date?: string;
  payment_method?: PaymentMethod;
  reference?: string;
  notes?: string;
}

export interface Invoice {
  id: string;
  workspace_id: string;
  customer_id: string | null;
  project_id: string | null;
  opportunity_id: string | null;
  customer_name?: string;
  company_name?: string;
  project_name?: string;
  invoice_number: string;
  title: string;
  issue_date: string;
  due_date: string;
  status: InvoiceStatus;
  subtotal: number;
  tax_rate: number;
  tax_amount: number;
  total_amount: number;
  paid_amount: number;
  balance_due: number;
  is_overdue?: boolean;
  notes: string;
  created_at: string;
  updated_at: string;
}

export interface InvoiceInput {
  customer_id: string;
  project_id?: string | null;
  opportunity_id?: string | null;
  invoice_number?: string;
  title?: string;
  issue_date?: string;
  due_date?: string;
  status?: InvoiceStatus;
  tax_rate?: number | string;
  notes?: string;
  items: InvoiceItemInput[];
  allow_duplicate?: boolean;
}

export interface InvoicesListResponse {
  data: Invoice[];
  meta: {
    page: number;
    per_page: number;
    total: number;
  };
}

export interface InvoiceDetailData {
  invoice: Invoice;
  items: InvoiceItem[];
  payments: InvoicePayment[];
  customer: Customer | null;
  project: Project | null;
  opportunity: Lead | null;
}

export interface RecordPaymentResponse {
  payment: InvoicePayment;
  invoice: Invoice;
}

export interface Expense {
  id: string;
  workspace_id: string;
  project_id: string | null;
  customer_id: string | null;
  project_name?: string;
  customer_name?: string;
  company_name?: string;
  category: ExpenseCategory;
  description: string;
  amount: number;
  expense_date: string;
  payment_method: PaymentMethod;
  notes: string;
  created_at: string;
  updated_at: string;
}

export interface ExpenseInput {
  project_id?: string | null;
  customer_id?: string | null;
  category: ExpenseCategory;
  description: string;
  amount: number | string;
  expense_date?: string;
  payment_method?: PaymentMethod;
  notes?: string;
}

export interface ExpensesListResponse {
  data: Expense[];
  meta: {
    page: number;
    per_page: number;
    total: number;
  };
}

// ============================================================================
// Business Analytics Types (Module 07)
// ============================================================================

export type AnalyticsRangePreset = '7d' | '30d' | '90d' | '6m' | '12m' | 'custom';

export interface AnalyticsDateWindow {
  preset: AnalyticsRangePreset;
  start_date: string;
  end_date: string;
  previous_start_date: string;
  previous_end_date: string;
  days: number;
  granularity: 'day' | 'week' | 'month';
}

export interface AnalyticsOverviewKpis {
  total_revenue: number;
  previous_revenue: number;
  revenue_growth_pct: number | null;
  total_expenses: number;
  previous_expenses: number;
  expenses_growth_pct: number | null;
  net_profit: number;
  previous_net_profit: number;
  net_profit_change_pct: number | null;
  profit_margin_pct: number | null;
  outstanding_invoices: number;
  total_customers: number;
  new_customers: number;
  customer_growth_pct: number | null;
  active_projects: number;
  total_projects: number;
  delayed_projects: number;
  task_completion_rate: number | null;
}

export interface AnalyticsFinancialSection {
  range: AnalyticsDateWindow;
  currency: string;
  summary: {
    total_revenue: number;
    previous_revenue: number;
    revenue_growth_pct: number | null;
    total_expenses: number;
    previous_expenses: number;
    expenses_growth_pct: number | null;
    net_profit: number;
    previous_net_profit: number;
    net_profit_change_pct: number | null;
    profit_margin_pct: number | null;
    collected_payments_count: number;
    average_payment_value: number | null;
  };
  trends: Array<{
    key: string;
    label: string;
    revenue: number;
    expenses: number;
    net_profit: number;
    payment_count: number;
  }>;
  revenue_by_month: Array<{
    month: string;
    label: string;
    revenue: number;
    expenses: number;
    net_profit: number;
  }>;
  expenses_by_category: Array<{
    category: string;
    amount: number;
    count: number;
    share_pct: number;
  }>;
  monthly_comparison: {
    current_label: string;
    previous_label: string;
    current_revenue: number;
    previous_revenue: number;
    revenue_change_pct: number | null;
    current_expenses: number;
    previous_expenses: number;
    expenses_change_pct: number | null;
    current_net_profit: number;
    previous_net_profit: number;
  };
  quarterly_comparison: {
    current_label: string;
    previous_label: string;
    current_revenue: number;
    previous_revenue: number;
    revenue_change_pct: number | null;
    current_expenses: number;
    previous_expenses: number;
    expenses_change_pct: number | null;
    current_net_profit: number;
    previous_net_profit: number;
  };
  outstanding_invoice_analysis: {
    total_outstanding: number;
    current_amount: number;
    overdue_amount: number;
    paid_invoices_count: number;
    unpaid_invoices_count: number;
    overdue_invoices_count: number;
    draft_invoices_count: number;
  };
}

export interface AnalyticsSalesSection {
  range: AnalyticsDateWindow;
  currency: string;
  total_opportunities: number;
  previous_opportunities: number;
  active_opportunities: number;
  active_pipeline_value: number;
  won_opportunities: number;
  lost_opportunities: number;
  won_deal_value: number;
  conversion_rate: number | null;
  previous_conversion_rate: number | null;
  conversion_rate_change_pct: number | null;
  average_deal_value: number | null;
  average_won_deal_value: number | null;
  lead_to_customer_rate: number | null;
  linked_customers_count: number;
  stages: Array<{
    status: LeadStatus;
    count: number;
    total_value: number;
  }>;
  performance_over_time: Array<{
    key: string;
    label: string;
    created_count: number;
    won_count: number;
    won_value: number;
    pipeline_value: number;
  }>;
}

export interface AnalyticsCustomerSection {
  range: AnalyticsDateWindow;
  currency: string;
  total_customers: number;
  new_customers: number;
  previous_new_customers: number;
  growth_rate_pct: number | null;
  growth_trends: Array<{
    key: string;
    label: string;
    new_customers: number;
    cumulative_customers: number;
  }>;
  distribution_by_status: Array<{
    status: string;
    count: number;
    share_pct: number;
  }>;
  distribution_by_type: Array<{
    customer_type: string;
    count: number;
    share_pct: number;
  }>;
  top_customers_by_revenue: Array<{
    customer_id: string;
    customer_name: string;
    company_name: string;
    collected_revenue: number;
    payments_count: number;
    share_pct: number;
  }>;
}

export interface AnalyticsProjectSection {
  range: AnalyticsDateWindow;
  total_projects: number;
  active_projects: number;
  planning_projects: number;
  on_hold_projects: number;
  completed_projects: number;
  delayed_projects: number;
  overall_completion_percentage: number | null;
  projects_by_status: Array<{
    status: string;
    count: number;
  }>;
  completion_trends: Array<{
    key: string;
    label: string;
    created_count: number;
    completed_count: number;
  }>;
  progress_comparisons: Array<{
    id: string;
    name: string;
    status: string;
    progress_percentage: number;
    progress_source: 'tasks' | 'manual';
    total_tasks: number;
    completed_tasks: number;
    is_delayed: boolean;
  }>;
}

export interface AnalyticsTaskSection {
  range: AnalyticsDateWindow;
  total_tasks: number;
  todo_tasks: number;
  in_progress_tasks: number;
  in_review_tasks: number;
  completed_tasks: number;
  pending_tasks: number;
  overdue_tasks: number;
  completion_rate: number | null;
  previous_completion_rate: number | null;
  period_created_tasks: number;
  period_completed_tasks: number;
  period_completion_rate: number | null;
  tasks_by_status: Array<{
    status: string;
    count: number;
  }>;
  tasks_by_priority: Array<{
    priority: string;
    count: number;
  }>;
  completion_trends: Array<{
    key: string;
    label: string;
    created_count: number;
    completed_count: number;
  }>;
}

export type InsightSeverity = 'high' | 'medium' | 'positive' | 'low';

export interface AnalyticsInsight {
  id: string;
  title: string;
  explanation: string;
  supporting_metric: string;
  severity: InsightSeverity;
  module: string;
  module_section: 'finance' | 'sales' | 'customers' | 'projects' | 'tasks';
}

export interface AnalyticsOverviewResponse {
  range: AnalyticsDateWindow;
  currency: string;
  kpis: AnalyticsOverviewKpis;
  financial: AnalyticsFinancialSection;
  sales: AnalyticsSalesSection;
  customers: AnalyticsCustomerSection;
  projects: AnalyticsProjectSection;
  tasks: AnalyticsTaskSection;
  insights: AnalyticsInsight[];
}

// ============================================================================
// AI Business Copilot Types (Module 08)
// ============================================================================

export interface CopilotEvidenceItem {
  module: string;
  module_section:
    | 'dashboard'
    | 'customers'
    | 'sales'
    | 'projects'
    | 'tasks'
    | 'finance'
    | 'analytics';
  summary: string;
}

export interface CopilotSuggestionsResponse {
  suggestions: string[];
  ai_configured: boolean;
  database_configured: boolean;
  model: string;
  read_only: boolean;
}

export interface CopilotChatResponse {
  answer: string;
  conversation_id: string;
  evidence: CopilotEvidenceItem[];
  suggestions: string[];
  read_only: boolean;
  model: string;
  generated_at: string;
}
