## 1. General API Overview

* **Base URL (local dev)**: `http://127.0.0.1:8000`
* **API prefix**: `/api/v1`
* **Format**: JSON request/response
* **Auth**: (TBD – currently no auth in code; all endpoints are open in dev)

### 1.1. High-level Domains

* **Clients** – Customer companies (billing data, tax info, workspace domain).
* **Users** – Users of this platform (roles: CLIENT, SALES, ADMIN, FINANCE).
* **Products** – Things you sell (Google Workspace, GCP, add-ons, services).
* **Quotations & QuotationItems** – Sales quotations sent to clients.
* **Subscriptions & SubscriptionItems** – Active contracts / recurring services.
* **BillingCycles** – Periodic billing units tied to subscriptions (per month/year/etc.).
* **Payments** – Incoming payments (Xendit / manual).
* **WalletAccounts & WalletTransactions** – Client wallet/deposit ledger.
* **EmailLogs** – Outbound/inbound email logs (LLM-generated drafts etc.).
* **WebhookEvents** – Stored webhooks from Xendit.
* **ProvisioningTasks** – Tasks for provisioning Google Workspace/GCP resources.

All entities use **UUID** as primary keys.

---

## 2. Core Schemas & Data Models (Conceptual)

Below I’ll describe the main schema shapes (not strict JSON Schema, but accurate enough for frontend/backend devs).

### 2.1. Client

**Entity:** `Client`
**Main schema:** `ClientCreate`, `ClientRead`

```jsonc
// ClientCreate
{
  "name": "PT Langit Faldi",
  "legal_name": "PT Langit Faldi Indonesia",
  "billing_email": "billing@langitfaldi.com",
  "contact_email": "owner@langitfaldi.com",
  "phone": "+62-812-1234-5678",
  "billing_address": "Jl. Langit No. 1, Jakarta",
  "tax_number": "01.234.567.8-999.000",
  "tax_card_file_url": null,
  "status": "LEAD",              // LEAD, ACTIVE, SUSPENDED, CHURNED
  "workspace_domain": "example.com",
  "has_portal_account": false,
  "google_customer_id": null
}
```

```jsonc
// ClientRead (response)
{
  "id": "UUID",
  "name": "...",
  "legal_name": "...",
  "billing_email": "...",
  "contact_email": "...",
  "phone": "...",
  "billing_address": "...",
  "tax_number": "...",
  "tax_card_file_url": null,
  "status": "LEAD",
  "workspace_domain": "...",
  "has_portal_account": false,
  "google_customer_id": null,
  "created_at": "2025-01-01T00:00:00Z",
  "updated_at": "2025-01-01T00:00:00Z"
}
```

---

### 2.2. User

**Entity:** `User`
**Main schema:** `UserCreate`, `UserRead`

```jsonc
// UserCreate
{
  "email": "sales@example.com",
  "full_name": "Sales Person",
  "role": "SALES",      // CLIENT, SALES, ADMIN, FINANCE
  "client_id": null,    // only used if role = CLIENT
  "is_active": true,
  "password": "plain-password-here"
}
```

```jsonc
// UserRead
{
  "id": "UUID",
  "email": "sales@example.com",
  "full_name": "Sales Person",
  "role": "SALES",
  "client_id": null,
  "is_active": true,
  "created_at": "2025-01-01T00:00:00Z",
  "updated_at": "2025-01-01T00:00:00Z"
}
```

---

### 2.3. Product

**Entity:** `Product`
**Main schema:** `ProductCreate`, `ProductRead`

```jsonc
// ProductCreate
{
  "code": "GW_BUS_STD",
  "name": "Google Workspace Business Standard",
  "type": "GWORKSPACE",                // GWORKSPACE, GCP, DOMAIN, ADDON, SERVICE
  "description": "Business Standard 1 seat",
  "default_billing_period": "MONTHLY", // MONTHLY, YEARLY
  "is_active": true,
  "google_sku": "Google-Workspace-Business-Standard",
  "metadata_json": {
    "min_seat": 1,
    "max_seat": 300
  }
}
```

`ProductRead` adds `id`, timestamps.

---

### 2.4. Quotation & QuotationItem

**Entity:** `Quotation`, `QuotationItem`
**Schemas:** `QuotationCreate`, `QuotationItemCreate`, `QuotationRead`, `QuotationItemRead`

```jsonc
// QuotationCreate (part of QuotationCreateRequest)
{
  "client_id": "UUID",
  "sales_user_id": "UUID",
  "number": "Q-2025-0001",
  "status": "DRAFT",
  "currency": "USD",
  "client_currency": "IDR",
  "exchange_rate": 15000,
  "valid_until": "2025-12-31"
}
```

```jsonc
// QuotationItemCreate
{
  "product_id": "UUID",
  "description": "Google Workspace Business Standard (10 seats)",
  "quantity": 10,
  "unit_price": 6,
  "discount_percent": 0
}
```

The API request for creating a quotation uses a combined body:

```jsonc
// QuotationCreateRequest
{
  "client_id": "UUID",
  "sales_user_id": "UUID",
  "number": "Q-2025-0001",
  "status": "DRAFT",
  "currency": "USD",
  "client_currency": "IDR",
  "exchange_rate": 15000,
  "valid_until": "2025-12-31",
  "items": [ /* QuotationItemCreate[] */ ]
}
```

`QuotationRead` includes:

* `id`, `total_amount`, `total_amount_client`
* `cosmic_id`, `pdf_url`, `gmail_thread_id`
* `status` (DRAFT/SENT/ACCEPTED/REJECTED/EXPIRED)
* `items`: `QuotationItemRead[]`

---

### 2.5. Subscription & SubscriptionItem

**Entity:** `Subscription`, `SubscriptionItem`
**Schemas:** `SubscriptionCreate`, `SubscriptionRead`, `SubscriptionItemRead`

```jsonc
// SubscriptionCreate
{
  "client_id": "UUID",
  "created_by_user_id": "UUID",
  "status": "PENDING_ACTIVATION",
  "billing_period": "MONTHLY",
  "payment_method_type": "XENDIT_SUBSCRIPTION", // or MANUAL, WALLET
  "is_manual": false,
  "currency": "IDR",
  "notes": "Subscription from Q-2025-0001",
  "start_date": null,
  "end_date": null,
  "next_billing_date": null,
  "xendit_subscription_id": null
}
```

`SubscriptionRead` adds `id`, timestamps, and `items: SubscriptionItemRead[]`.

`SubscriptionItemRead` has:

* `id`, `subscription_id`, `product_id`
* `description`, `quantity`, `unit_price`, `amount`
* `provisioning_status` (PENDING/ACTIVE/SUSPENDED/TERMINATED)
* `google_workspace_subscription_id`, `gcp_resource_id`
* `config_json`

---

### 2.6. BillingCycle

**Entity:** `BillingCycle`
**Schemas:** `BillingCycleCreate`, `BillingCycleRead`

```jsonc
// BillingCycleRead
{
  "id": "UUID",
  "subscription_id": "UUID",
  "period_start": "2025-12-01",
  "period_end": "2025-12-31",
  "due_date": "2025-12-20",
  "amount": 9000000,
  "quoted_amount": 9000000,
  "currency": "IDR",
  "status": "INVOICED",       // PENDING, INVOICED, PAID, FAILED, CANCELLED
  "is_initial_cycle": true,
  "invoice_number_external": "INV-2025-0001",
  "invoice_file_url": "https://.../INV-2025-0001.pdf",
  "tax_invoice_file_url": "https://.../FP-2025-0001.pdf",
  "xendit_invoice_id": "xendit-invoice-id",
  "last_reminder_sent_at": null,
  "created_at": "2025-12-01T...",
  "updated_at": "2025-12-01T..."
}
```

---

### 2.7. Payment

**Entity:** `Payment`
**Schemas:** `PaymentCreate`, `PaymentRead`

```jsonc
// PaymentCreate
{
  "client_id": "UUID",
  "subscription_id": "UUID",
  "billing_cycle_id": "UUID",
  "amount": 9000000,
  "currency": "IDR",
  "status": "PENDING",
  "method": "XENDIT_EWALLET",          // XENDIT_EWALLET, XENDIT_CC, XENDIT_VA, MANUAL, ...
  "xendit_payment_id": null,
  "xendit_subscription_id": null,
  "paid_at": null,
  "failure_reason": null
}
```

`PaymentRead` adds `id`, timestamps.

---

### 2.8. WalletAccount & WalletTransaction

**Entity:** `WalletAccount`, `WalletTransaction`
**Schemas:** `WalletAccountRead`, `WalletTransactionRead`, `WalletWithTransactions`

```jsonc
// WalletAccountRead
{
  "id": "UUID",
  "client_id": "UUID",
  "balance": 1000000,
  "currency": "IDR",
  "created_at": "2025-12-01T...",
  "updated_at": "2025-12-01T..."
}
```

```jsonc
// WalletTransactionRead
{
  "id": "UUID",
  "wallet_account_id": "UUID",
  "type": "TOPUP",                    // TOPUP, CHARGE, REFUND, ADJUSTMENT
  "direction": "IN",                  // IN / OUT
  "amount": 1000000,
  "related_type": "PAYMENT",          // PAYMENT, SUBSCRIPTION, MANUAL
  "related_id": "UUID",
  "created_at": "2025-12-01T..."
}
```

```jsonc
// WalletWithTransactions
{
  "id": "UUID",
  "client_id": "UUID",
  "balance": 1000000,
  "currency": "IDR",
  "created_at": "...",
  "updated_at": "...",
  "transactions": [ /* WalletTransactionRead[] */ ]
}
```

---

### 2.9. EmailLog

**Entity:** `EmailLog`
**Schemas:** `EmailLogCreate`, `EmailLogRead`

```jsonc
// EmailLogCreate
{
  "direction": "OUTBOUND",          // OUTBOUND / INBOUND
  "related_type": "QUOTATION",
  "related_id": "UUID",
  "user_id": "UUID",
  "from_email": "sales@example.com",
  "to_email": "client@example.com",
  "subject": "Your quotation",
  "ai_model": "gemini-1.5-pro",
  "ai_prompt": "Write a quotation email...",
  "ai_generated_body": "Dear ...",
  "final_body": "Dear ... (edited)",
  "status": "DRAFT",                // DRAFT, SENT, FAILED, RECEIVED, PARSED
  "gmail_message_id": null,
  "has_attachments": false,
  "attachments_meta_json": null
}
```

---

### 2.10. WebhookEvent

```jsonc
// WebhookEventRead
{
  "id": "UUID",
  "source": "XENDIT",
  "event_type": "PAYMENT_SUCCEEDED",
  "raw_payload_json": { /* original Xendit payload */ },
  "xendit_subscription_id": "sub-123",
  "xendit_invoice_id": "inv-123",
  "processed": true,
  "processed_at": "2025-12-01T...",
  "created_at": "2025-12-01T..."
}
```

---

### 2.11. ProvisioningTask

```jsonc
// ProvisioningTaskRead
{
  "id": "UUID",
  "subscription_item_id": "UUID",
  "action": "ACTIVATE",             // ACTIVATE, SUSPEND, CHANGE_QUANTITY, TERMINATE
  "target_system": "GWORKSPACE",    // GWORKSPACE / GCP
  "payload_json": {
    "domain": "example.com",
    "seats": 10
  },
  "status": "PENDING",              // PENDING, RUNNING, SUCCESS, FAILED
  "external_reference": null,
  "error_message": null,
  "created_at": "2025-12-01T...",
  "executed_at": null
}
```

---

## 3. API Endpoints (v1)

All paths below are prefixed with `/api/v1`.

### 3.1. Clients

* **POST `/clients/`**

  * Create a new client.
  * Body: `ClientCreate`
  * Response: `ClientRead`

* **GET `/clients/`**

  * List clients.
  * Query: `skip`, `limit`
  * Response: `ClientRead[]`

* **GET `/clients/{client_id}`**

  * Get a client by ID.
  * Response: `ClientRead`

* **PATCH `/clients/{client_id}`**

  * Partial update.
  * Body: `ClientUpdate`
  * Response: `ClientRead`

---

### 3.2. Users

* **POST `/users/`**

  * Create user (Sales/Admin/Finance/Client).
  * Body: `UserCreate`
  * Response: `UserRead`

* **GET `/users/`**

  * List users.
  * Query: `skip`, `limit`
  * Response: `UserRead[]`

* **GET `/users/{user_id}`**

  * Response: `UserRead`

* **PATCH `/users/{user_id}`**

  * Body: `UserUpdate`
  * Response: `UserRead`

---

### 3.3. Products

* **POST `/products/`**

  * Create product.
  * Body: `ProductCreate`
  * Response: `ProductRead`

* **GET `/products/`**

  * List products.
  * Query: `skip`, `limit`, `only_active` (bool)
  * Response: `ProductRead[]`

* **GET `/products/{product_id}`**

  * Response: `ProductRead`

* **PATCH `/products/{product_id}`**

  * Body: `ProductUpdate`
  * Response: `ProductRead`

---

### 3.4. Quotations

* **POST `/quotations/`**

  * Create quotation with line items.
  * Body: `QuotationCreateRequest` = `QuotationCreate` + `items: QuotationItemCreate[]` + `sales_user_id`.
  * Response: `QuotationRead` (including computed totals and items).

* **GET `/quotations/`**

  * List quotations.
  * Query: `client_id` (optional), `skip`, `limit`.
  * Response: `QuotationRead[]`.

* **GET `/quotations/{quotation_id}`**

  * Response: `QuotationRead`.

* **POST `/quotations/{quotation_id}/generate-cosmic`**

  * Stub: generate a Cosmic quotation, set `cosmic_id` & `pdf_url`.
  * Response: updated `QuotationRead`.

* **POST `/quotations/{quotation_id}/send`**

  * Mark quotation as `SENT` (after email is sent).
  * Response: updated `QuotationRead`.

* **POST `/quotations/{quotation_id}/accept`**

  * Mark quotation as `ACCEPTED` (deal won).
  * Response: updated `QuotationRead`.

* (Optional) **POST `/quotations/{quotation_id}/request-invoice`**

  * If implemented: flag that Finance should issue an invoice.

---

### 3.5. Subscriptions

* **POST `/subscriptions/`**

  * Create subscription manually (direct, not via quotation).
  * Body: `SubscriptionCreate`
  * Response: `SubscriptionRead`.

* **GET `/subscriptions/`**

  * List subscriptions.
  * Query: `client_id` (optional), `skip`, `limit`.
  * Response: `SubscriptionRead[]`.

* **GET `/subscriptions/{subscription_id}`**

  * Response: `SubscriptionRead`.

* **PATCH `/subscriptions/{subscription_id}`**

  * Body: `SubscriptionUpdate`
  * Response: `SubscriptionRead`.

* **POST `/subscriptions/{subscription_id}/status/{status}`**

  * Change subscription status (e.g. ACTIVE, SUSPENDED, CANCELLED, EXPIRED).
  * Response: `SubscriptionRead`.

---

### 3.6. Billing

* **POST `/billing/invoice-upload`**

  * Create a `BillingCycle` from a Finance invoice upload.
  * Body: `InvoiceUploadRequest`:

    ```jsonc
    {
      "subscription_id": "UUID",
      "amount": 9000000,
      "currency": "IDR",
      "invoice_number_external": "INV-2025-0001",
      "invoice_file_url": "https://.../INV-2025-0001.pdf",
      "tax_invoice_file_url": "https://.../FP-2025-0001.pdf",
      "due_date": "2025-12-20",
      "is_initial": true,
      "quoted_amount": 9000000
    }
    ```
  * Response: `BillingCycleRead`.

* **GET `/billing/`**

  * List billing cycles.
  * Query: `subscription_id` (optional), `skip`, `limit`.
  * Response: `BillingCycleRead[]`.

* **GET `/billing/{billing_cycle_id}`**

  * Response: `BillingCycleRead`.

---

### 3.7. Payments

* **POST `/payments/`**

  * Manually create a payment record (for testing/manual flows).
  * Body: `PaymentCreate`
  * Response: `PaymentRead`.

* **GET `/payments/{payment_id}`**

  * Response: `PaymentRead`.

(You can add list later if needed.)

---

### 3.8. Wallet

* **GET `/wallet/{client_id}`**

  * Get wallet account + transactions for a client.
  * Response: `WalletWithTransactions`.

* **POST `/wallet/{client_id}/topup`**

  * Top up wallet manually (for tests).
  * Body:

    ```jsonc
    { "amount": 1000000 }
    ```
  * Response: `WalletTransactionRead`.

* **POST `/wallet/{client_id}/charge`**

  * Charge wallet for a subscription.
  * Body:

    ```jsonc
    {
      "amount": 1000000,
      "subscription_id": "UUID"
    }
    ```
  * Response: `WalletTransactionRead`.

---

### 3.9. Email Logs

* **POST `/email-logs/`**

  * Create an email draft/log.
  * Body: `EmailLogCreate`.
  * Response: `EmailLogRead`.

* **GET `/email-logs/{email_log_id}`**

  * Response: `EmailLogRead`.

* **GET `/email-logs/`**

  * List email logs.
  * Query: `related_type`, `related_id`, `skip`, `limit`.
  * Response: `EmailLogRead[]`.

---

### 3.10. Provisioning

* **GET `/provisioning/`**

  * List provisioning tasks.
  * Query:

    * `subscription_id` (optional)
    * `subscription_item_id` (optional)
  * Response: `ProvisioningTaskRead[]`.

* **POST `/provisioning/{task_id}/status`**

  * Update provisioning task status (e.g. from worker/n8n).
  * Body: `ProvisioningTaskUpdate` (mainly `status`, `external_reference`, `error_message`).
  * Response: `ProvisioningTaskRead`.

---

### 3.11. Webhooks (Xendit)

* **POST `/webhooks/xendit`**

  * Entry point for Xendit webhooks.
  * Body: raw Xendit payload (e.g. `invoice.paid`, `invoice.expired`, etc.)
  * Response: `WebhookEventRead`.

The handler:

* Persists a `WebhookEvent`.
* For `invoice.paid` / `PAYMENT_SUCCEEDED`:

  * Creates `Payment`.
  * Marks `BillingCycle` as `PAID`.
  * Activates `Subscription`.
  * Ensures `WalletAccount` and portal `User`.
  * Creates `ProvisioningTask`s for the subscription items.

---

## 4. Mermaid Workflows (Using Existing APIs)

Now, workflows as Mermaid diagrams based on the Pseudo-SRS, but explicitly going through your API.

### 4.1. Sales → Quotation → Invoice Request

```mermaid
sequenceDiagram
    participant Sales as Sales UI
    participant Backend as Backend API
    participant Finance as Finance UI

    Note over Sales,Backend: Client & Sales user setup
    Sales->>Backend: POST /api/v1/clients (ClientCreate)
    Backend-->>Sales: ClientRead (CLIENT_ID)

    Sales->>Backend: POST /api/v1/users (role=SALES)
    Backend-->>Sales: UserRead (SALES_USER_ID)

    Note over Sales,Backend: Configure product catalog
    Sales->>Backend: POST /api/v1/products (ProductCreate)
    Backend-->>Sales: ProductRead (PRODUCT_ID)

    Note over Sales,Backend: Create quotation from UI
    Sales->>Backend: POST /api/v1/quotations\n(QuotationCreateRequest with items)
    Backend-->>Sales: QuotationRead (status=DRAFT, totals, items)

    Note over Sales,Backend: Generate PDF via Cosmic (stub now)
    Sales->>Backend: POST /api/v1/quotations/{quotation_id}/generate-cosmic
    Backend-->>Sales: QuotationRead (cosmic_id, pdf_url)

    Note over Sales,Backend: Send quotation email (external Gmail + EmailLogs)
    Sales->>Backend: POST /api/v1/email-logs (direction=OUTBOUND, related_type=QUOTATION)
    Backend-->>Sales: EmailLogRead

    Sales->>Backend: POST /api/v1/quotations/{quotation_id}/send
    Backend-->>Sales: QuotationRead (status=SENT)

    Note over Finance,Backend: Client accepts quotation out-of-band, Sales marks ACCEPTED
    Sales->>Backend: POST /api/v1/quotations/{quotation_id}/accept
    Backend-->>Sales: QuotationRead (status=ACCEPTED)

    Note over Finance,Backend: Finance prepares invoice & uploads via platform
    Finance->>Backend: POST /api/v1/subscriptions\n(SubscriptionCreate for the client)
    Backend-->>Finance: SubscriptionRead (SUBSCRIPTION_ID)

    Finance->>Backend: POST /api/v1/billing/invoice-upload\n(InvoiceUploadRequest with SUBSCRIPTION_ID)
    Backend-->>Finance: BillingCycleRead (status=INVOICED, BILLING_CYCLE_ID)
```

If later you auto-create `Subscription` from accepted `Quotation`, the flow between `accept` and `invoice-upload` just moves into service logic instead of Finance calling `/subscriptions/` manually.

---

### 4.2. Invoice → Payment → Subscription Activation → Provisioning

```mermaid
sequenceDiagram
    participant ClientPortal as Client Portal / Payment UI
    participant Backend as Backend API
    participant Xendit as Xendit
    participant Worker as Provisioning Worker

    Note over ClientPortal,Backend: Client sees invoice via Finance process (out-of-scope here)

    ClientPortal->>Xendit: Open Xendit payment link\n(pay invoice INV-2025-0001)
    Xendit-->>ClientPortal: Payment confirmation page

    Note over Xendit,Backend: Xendit sends webhook to backend
    Xendit->>Backend: POST /api/v1/webhooks/xendit\n(invoice.paid with metadata\n{client_id, subscription_id, billing_cycle_id})
    Backend->>Backend: Save WebhookEvent\n(source=XENDIT, event_type=PAYMENT_SUCCEEDED)

    Note over Backend: Process PAYMENT_SUCCEEDED webhook
    Backend->>Backend: Create Payment record\nlinked to client/subscription/billing_cycle
    Backend->>Backend: Set BillingCycle.status=PAID
    Backend->>Backend: Set Subscription.status=ACTIVE,\nset start_date & next_billing_date
    Backend->>Backend: Ensure client portal User (CLIENT role)
    Backend->>Backend: Ensure WalletAccount for client (balance may remain 0)
    Backend->>Backend: Create ProvisioningTask(s) for\nSubscriptionItem(s), status=PENDING

    Note over Worker,Backend: Provisioning worker / n8n polls /provisioning
    Worker->>Backend: GET /api/v1/provisioning?subscription_id={SUBSCRIPTION_ID}
    Backend-->>Worker: ProvisioningTaskRead[] (status=PENDING)

    Worker->>External: Call Google Workspace / GCP APIs\nusing payload_json
    External-->>Worker: Success/failure for each task

    Worker->>Backend: POST /api/v1/provisioning/{task_id}/status\n(status=SUCCESS, external_reference="gw-sub-123")
    Backend-->>Worker: Updated ProvisioningTaskRead (status=SUCCESS)

    Note over Backend,ClientPortal: Frontend can show activation status\nby polling GET /subscriptions/{id}\n+ GET /provisioning?subscription_id={id}
```

---

### 4.3. Wallet Top-up & Charge Flow (Optional extension)

This is how you’d use wallet once you wire it to payments.

```mermaid
flowchart TD
    A[Payment completed (manual or Xendit)] --> B[Backend determines part of amount is deposit]
    B --> C[Backend calls wallet_service.topup_wallet_from_payment]
    C --> D[WalletAccount.balance increases\nWalletTransaction(type=TOPUP, direction=IN)]

    E[Next renewal invoice generated] --> F[Backend decides to use wallet]
    F --> G[Backend calls charge_wallet_for_subscription]
    G --> H[WalletAccount.balance decreases\nWalletTransaction(type=CHARGE, direction=OUT)]
    H --> I[Optional: BillingCycle marked as PAID\nwithout external payment]
```

Once you connect `/webhooks/xendit` to wallet logic in `process_payment_succeeded`, that flow becomes automatic.