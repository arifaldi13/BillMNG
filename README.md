# Subscription Platform Frontend

A modern frontend application for managing subscription-based services (Google Workspace, GCP, etc.) with role-based access control.

## Features

- **Role-Based Access Control**: Different UI and permissions for ADMIN, SALES, FINANCE, and CLIENT roles
- **Client Management**: Create and manage customer organizations
- **Quotations**: Sales can create, send, and track quotations
- **Subscriptions**: Manage recurring subscriptions with billing cycles
- **Billing & Invoicing**: Finance can upload invoices and track payment status
- **Wallet System**: Client wallet for deposits and charges
- **Provisioning Tracking**: Monitor Google Workspace and GCP provisioning status

## Tech Stack

- **Framework**: Next.js 16 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4
- **State Management**: Zustand (for auth)
- **API Client**: Axios
- **UI Components**: shadcn/ui

## Getting Started

### Prerequisites

- Node.js 18+ 
- Backend API running at `http://127.0.0.1:8000` (or configure via `.env`)

### Installation

1. Clone the repository
2. Install dependencies:
   \`\`\`bash
   npm install
   \`\`\`

3. Create `.env.local` file:
   \`\`\`env
   NEXT_PUBLIC_API_BASE_URL=http://127.0.0.1:8000/api/v1
   \`\`\`

4. Run the development server:
   \`\`\`bash
   npm run dev
   \`\`\`

5. Open [http://localhost:3000](http://localhost:3000)

### Demo Login

The application currently uses mock authentication. Use these email patterns:

- `admin@example.com` - Admin role (full access)
- `sales@example.com` - Sales role (quotations management)
- `finance@example.com` - Finance role (billing & invoicing)
- `client@example.com` - Client role (view subscriptions & invoices)

Password: any value (mock auth)

## Project Structure

\`\`\`
├── app/                      # Next.js app router pages
│   ├── login/               # Login page
│   ├── dashboard/           # Dashboard page
│   ├── clients/             # Client management
│   ├── quotations/          # Quotation management
│   ├── subscriptions/       # Subscription viewing
│   ├── billing/             # Billing cycles & invoices
│   └── wallet/              # Wallet management
├── components/
│   ├── layout/              # Shared layout components
│   │   ├── sidebar.tsx     # Navigation sidebar
│   │   └── dashboard-layout.tsx
│   └── ui/                  # shadcn/ui components
├── lib/
│   ├── api/                 # API client modules
│   │   ├── client.ts       # Axios instance & interceptors
│   │   ├── auth.ts         # Authentication
│   │   ├── clients.ts      # Client API
│   │   ├── quotations.ts   # Quotation API
│   │   └── ...             # Other API modules
│   ├── types/
│   │   └── api.ts          # TypeScript types from API schemas
│   ├── hooks/
│   │   └── use-auth.ts     # Auth state management
│   └── utils/
│       └── role-check.ts   # Permission utilities
└── .env.example             # Environment variables template
\`\`\`

## API Integration

All API calls go through the centralized API client layer (`lib/api/`). Each module corresponds to a domain:

- `auth.ts` - Authentication (login/logout)
- `clients.ts` - Client CRUD operations
- `products.ts` - Product catalog management
- `quotations.ts` - Quotation management
- `subscriptions.ts` - Subscription management
- `billing.ts` - Billing cycles & invoice upload
- `payments.ts` - Payment tracking
- `wallet.ts` - Wallet operations
- `provisioning.ts` - Provisioning task tracking

The API base URL is configured via the `NEXT_PUBLIC_API_BASE_URL` environment variable.

## Role-Based Access

Each role has specific permissions defined in `lib/utils/role-check.ts`:

### ADMIN
- Full access to all features
- Can manage clients, users, products
- Can override subscriptions manually

### SALES
- Create and manage quotations
- View and manage clients
- Track quotation status (DRAFT → SENT → ACCEPTED)

### FINANCE
- View accepted quotations
- Upload invoices and tax documents
- Manage billing cycles
- Track payments

### CLIENT
- View own subscriptions
- See invoices and billing cycles
- Manage wallet balance
- View payment history

## Extension Points for n8n

The codebase includes TODO comments marking integration points for n8n workflows:

1. **Quotation Email** (`lib/api/quotations.ts`):
   - Trigger LLM email generation
   - Send via Gmail

2. **Invoice Email** (`lib/api/billing.ts`):
   - Send invoice with payment link
   - Include PDF attachments

3. **Provisioning** (`lib/api/provisioning.ts`):
   - Trigger Google Workspace provisioning
   - Trigger GCP resource activation

4. **Follow-up Emails**:
   - Payment reminders
   - Failed payment notifications
   - Subscription renewal reminders

## Business Flows

### Sales → Quotation → Invoice → Payment Flow

1. **Sales** creates quotation with line items
2. System generates PDF via Cosmic (stub)
3. **Sales** sends quotation to client (TODO: integrate n8n for email)
4. **Sales** marks quotation as ACCEPTED
5. **Finance** receives request to create invoice
6. **Finance** uploads invoice PDF and tax invoice
7. System creates payment link (Xendit integration)
8. Client pays → webhook updates payment status
9. Subscription activates
10. Provisioning tasks created for GWS/GCP

## TODO: Real Authentication

Currently using mock authentication. To implement real auth:

1. Update backend to provide `/auth/login` endpoint
2. Modify `lib/api/auth.ts` to call real endpoint
3. Handle token refresh logic
4. Implement password reset flow

## TODO: n8n Integration

Add n8n webhook URLs to environment variables:

\`\`\`env
N8N_WEBHOOK_QUOTATION_EMAIL_URL=https://n8n.example.com/webhook/quotation-email
N8N_WEBHOOK_INVOICE_EMAIL_URL=https://n8n.example.com/webhook/invoice-email  
N8N_WEBHOOK_PROVISIONING_URL=https://n8n.example.com/webhook/provisioning
N8N_WEBHOOK_FOLLOWUP_URL=https://n8n.example.com/webhook/followup
\`\`\`

Then implement the webhook calls in the respective API modules.

## Building for Production

\`\`\`bash
npm run build
npm start
\`\`\`

## License

Proprietary - Internal Use Only
