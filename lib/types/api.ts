// API Schema Types - matching api_docs.md

export type UserRole = "CLIENT" | "SALES" | "ADMIN" | "FINANCE"

export type ClientStatus = "LEAD" | "ACTIVE" | "SUSPENDED" | "CHURNED"

export type QuotationStatus = "DRAFT" | "SENT" | "ACCEPTED" | "REJECTED" | "EXPIRED"

export type SubscriptionStatus = "PENDING_ACTIVATION" | "ACTIVE" | "SUSPENDED" | "CANCELLED" | "EXPIRED"

export type BillingCycleStatus = "PENDING" | "INVOICED" | "PAID" | "FAILED" | "CANCELLED"

export type PaymentStatus = "PENDING" | "SUCCESS" | "FAILED" | "REFUNDED"

export type PaymentMethod = "XENDIT_EWALLET" | "XENDIT_CC" | "XENDIT_VA" | "MANUAL" | "XENDIT_SUBSCRIPTION" | "WALLET"

export type ProductType = "GWORKSPACE" | "GCP" | "DOMAIN" | "ADDON" | "SERVICE"

export type BillingPeriod = "MONTHLY" | "YEARLY"

export type ProvisioningStatus = "PENDING" | "ACTIVE" | "SUSPENDED" | "TERMINATED"

export type ProvisioningAction = "ACTIVATE" | "SUSPEND" | "CHANGE_QUANTITY" | "TERMINATE"

export type ProvisioningTaskStatus = "PENDING" | "RUNNING" | "SUCCESS" | "FAILED"

export type WalletTransactionType = "TOPUP" | "CHARGE" | "REFUND" | "ADJUSTMENT"

export type WalletTransactionDirection = "IN" | "OUT"

// Client
export interface ClientCreate {
  name: string
  legal_name: string
  billing_email: string
  contact_email: string
  phone?: string
  billing_address: string
  tax_number?: string
  tax_card_file_url?: string | null
  status: ClientStatus
  workspace_domain?: string
  has_portal_account?: boolean
  google_customer_id?: string | null
}

export interface ClientRead extends ClientCreate {
  id: string
  created_at: string
  updated_at: string
}

// User
export interface UserCreate {
  email: string
  full_name: string
  role: UserRole
  client_id?: string | null
  is_active: boolean
  password: string
}

export interface UserRead {
  id: string
  email: string
  full_name: string
  role: UserRole
  client_id?: string | null
  is_active: boolean
  created_at: string
  updated_at: string
}

// Product
export interface ProductCreate {
  code: string
  name: string
  type: ProductType
  description?: string
  default_billing_period: BillingPeriod
  is_active: boolean
  google_sku?: string | null
  metadata_json?: Record<string, any>
}

export interface ProductRead extends ProductCreate {
  id: string
  created_at: string
  updated_at: string
}

// Quotation
export interface QuotationItemCreate {
  product_id: string
  description: string
  quantity: number
  unit_price: number
  discount_percent?: number
}

export interface QuotationItemRead extends QuotationItemCreate {
  id: string
  quotation_id: string
  created_at: string
  updated_at: string
}

export interface QuotationCreate {
  client_id: string
  sales_user_id: string
  number: string
  status: QuotationStatus
  currency: string
  client_currency: string
  exchange_rate: number
  valid_until: string
}

export interface QuotationCreateRequest extends QuotationCreate {
  items: QuotationItemCreate[]
}

export interface QuotationRead extends QuotationCreate {
  id: string
  total_amount: number
  total_amount_client: number
  cosmic_id?: string | null
  pdf_url?: string | null
  gmail_thread_id?: string | null
  items: QuotationItemRead[]
  created_at: string
  updated_at: string
}

// Subscription
export interface SubscriptionItemRead {
  id: string
  subscription_id: string
  product_id: string
  description: string
  quantity: number
  unit_price: number
  amount: number
  provisioning_status: ProvisioningStatus
  google_workspace_subscription_id?: string | null
  gcp_resource_id?: string | null
  config_json?: Record<string, any>
}

export interface SubscriptionCreate {
  client_id: string
  created_by_user_id: string
  status: SubscriptionStatus
  billing_period: BillingPeriod
  payment_method_type: PaymentMethod
  is_manual: boolean
  currency: string
  notes?: string
  start_date?: string | null
  end_date?: string | null
  next_billing_date?: string | null
  xendit_subscription_id?: string | null
}

export interface SubscriptionRead extends SubscriptionCreate {
  id: string
  items: SubscriptionItemRead[]
  created_at: string
  updated_at: string
}

// Billing Cycle
export interface BillingCycleRead {
  id: string
  subscription_id: string
  period_start: string
  period_end: string
  due_date: string
  amount: number
  quoted_amount: number
  currency: string
  status: BillingCycleStatus
  is_initial_cycle: boolean
  invoice_number_external?: string | null
  invoice_file_url?: string | null
  tax_invoice_file_url?: string | null
  xendit_invoice_id?: string | null
  last_reminder_sent_at?: string | null
  created_at: string
  updated_at: string
}

export interface InvoiceUploadRequest {
  subscription_id: string
  amount: number
  currency: string
  invoice_number_external: string
  invoice_file_url: string
  tax_invoice_file_url?: string
  due_date: string
  is_initial: boolean
  quoted_amount: number
}

// Payment
export interface PaymentCreate {
  client_id: string
  subscription_id?: string | null
  billing_cycle_id?: string | null
  amount: number
  currency: string
  status: PaymentStatus
  method: PaymentMethod
  xendit_payment_id?: string | null
  xendit_subscription_id?: string | null
  paid_at?: string | null
  failure_reason?: string | null
}

export interface PaymentRead extends PaymentCreate {
  id: string
  created_at: string
  updated_at: string
}

// Wallet
export interface WalletAccountRead {
  id: string
  client_id: string
  balance: number
  currency: string
  created_at: string
  updated_at: string
}

export interface WalletTransactionRead {
  id: string
  wallet_account_id: string
  type: WalletTransactionType
  direction: WalletTransactionDirection
  amount: number
  related_type?: string
  related_id?: string | null
  created_at: string
}

export interface WalletWithTransactions extends WalletAccountRead {
  transactions: WalletTransactionRead[]
}

// Provisioning
export interface ProvisioningTaskRead {
  id: string
  subscription_item_id: string
  action: ProvisioningAction
  target_system: string
  payload_json: Record<string, any>
  status: ProvisioningTaskStatus
  external_reference?: string | null
  error_message?: string | null
  created_at: string
  executed_at?: string | null
}

// Email Log
export interface EmailLogCreate {
  direction: "OUTBOUND" | "INBOUND"
  related_type: string
  related_id: string
  user_id?: string | null
  from_email: string
  to_email: string
  subject: string
  ai_model?: string
  ai_prompt?: string
  ai_generated_body?: string
  final_body: string
  status: string
  gmail_message_id?: string | null
  has_attachments?: boolean
  attachments_meta_json?: Record<string, any> | null
}

export interface EmailLogRead extends EmailLogCreate {
  id: string
  created_at: string
}

// Auth
export interface LoginRequest {
  email: string
  password: string
}

export interface LoginResponse {
  user: UserRead
  token: string
}
