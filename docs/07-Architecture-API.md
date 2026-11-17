**INKBASE / PRO**

Solution Architecture & API Specification

Modular-monolith deployment, domain modeling, REST contracts and security integration rules

| Document | Version             | Target market       | Status                                |
|----------|---------------------|---------------------|---------------------------------------|
| ARC-04   | v4.0 \| 06 Nov 2026 | United States first | Design baseline; approval gates noted |

Purpose: provide readable, testable requirements for designers, engineers, QA, product stakeholders and future studio customers. This is a product specification, not legal, tax or accounting advice.

# How to read this document

Intended reader: Technical lead, backend, frontend, DevOps, security engineers and QA. Endpoint catalogue is a contract blueprint for OpenAPI generation, not a claim that backend services already exist.

Terminology: “platform” refers to InkBase Pro; “organization” is a studio-owner tenant (individual or LLC/business); “branch” is a location; “client” is a person receiving a tattoo service; “studio payment” is money payable to the studio; “subscription payment” is money payable to InkBase Pro.

Document hierarchy: BRD explains WHY, PRD explains the user and release experience, SRS states WHAT is required, FRD states HOW each functional workflow behaves, Use Cases show end-to-end scenarios, and Architecture/API defines the technical contract.

## Baseline decisions

- One identity may belong to many organizations; a solo artist and an LLC both use the same Organization tenant model.

- Organization is the isolation boundary. Branch is an operating scope, not a separate tenant.

- Platform subscription funds and individual studio customer payments must never share ledger or provider account assumptions.

- Cash and bank transfers are first-class tender types; bank transfers remain pending until verified by authorized staff.

- Stripe Billing is the primary platform subscription gateway. Stripe Connect supports eligible US studios with provider-managed onboarding.

- Tax is owner-configurable for invoice purposes, but legal applicability must be reviewed; user-entered rates are not tax advice.

- Issued invoices and financial postings are immutable; corrections use credit notes, reversals and append-only journals.

- Marketing messages respect opt-in and opt-out. Transactional messages and legally required communications have separate categories.

- Customer photos, identity data and questionnaire responses are private by default and stored using least-privilege access.

- Public booking pages and embedded widgets operate on the same backend booking rules, rather than different duplicated logic.

- All state-changing payment APIs use idempotency and verified webhooks; browser redirects are not proof of payment.

- Features not necessary for the first usable studio workflow may be phased, without changing the shared architecture.

## Requirement statuses

| Term     | Meaning                                                           |
|----------|-------------------------------------------------------------------|
| P0       | Foundational / minimum commercial pilot                           |
| P1       | Launch extension or near-term differentiated release              |
| P2       | Advanced / subsequent delivery                                    |
| Draft    | Proposed for validation with pilot studios                        |
| Approved | Requires owner/product approval; no approval claimed in this pack |

# 1. Architecture overview

<img src="media/07-Architecture-API/media/image1.png" style="width:5.74611in;height:5.95in" />

*High-level component and data architecture*

Architecture style: Django modular monolith organized by bounded business domain, with a versioned API and transactional outbox. Each Next.js application is a separate UI surface sharing packages and typed API clients. Hosting assumes controlled self-hosted cloud/VPS capacity and production-grade monitoring/backup.

# 2. Technology baseline

| Layer                  | Chosen stack                                                              | Implementation decision                                                  |
|------------------------|---------------------------------------------------------------------------|--------------------------------------------------------------------------|
| Web applications       | Next.js 16, React 19, TypeScript                                          | Tailwind CSS, shadcn/ui, server and client boundary discipline           |
| State, forms           | TanStack Query, Zustand, React Hook Form, Zod                             | API cache distinct from local UI state; shared schemas where practicable |
| Calendar, visuals      | FullCalendar, Recharts, signature_pad                                     | Date/time localization; PDF signing evidence                             |
| Localization/PWA       | next-intl, Serwist/next-pwa                                               | Resilient read-only PWA cached views; no false offline confirmations     |
| API backend            | Python 3.13, Django 5.2 LTS, DRF                                          | Domain service layer, drf-spectacular OpenAPI                            |
| Async/realtime         | Celery + Beat, Channels/ASGI                                              | Outbox consumer, bounded retries, WebSockets/SSE as needed               |
| Database               | PostgreSQL 18, PgBouncer                                                  | Tenant RLS, transactions, migrations, decimal money                      |
| Object and cache       | MinIO, Redis                                                              | Private S3 files; Redis cache and locks not source of truth              |
| Security               | Argon2id, django-otp, django-axes, CSP, Cloudflare                        | Strict permissions, TLS, audit, secrets management                       |
| Delivery/observability | Docker, GitHub Actions, Prometheus, Grafana, Loki, GlitchTip, Uptime Kuma | Staging gates, rollback plans, offsite recoverability                    |

# 3. Component boundaries and ownership

<img src="media/07-Architecture-API/media/image2.png" style="width:6.25in;height:3.06013in" />

*Component diagram: major business modules*

| Domain                   | Owns                                           | Emits events                        |
|--------------------------|------------------------------------------------|-------------------------------------|
| Identity/tenancy         | User, membership, organization, branches, RBAC | user.verified, organization.created |
| CRM/booking              | Lead, client, availability, booking            | inquiry.received, booking.confirmed |
| Projects/forms           | TattooProject, sessions, designs, consent      | design.approved, session.completed  |
| Studio finance           | TaxProfile, Invoice, Payment, Journal, refund  | invoice.issued, payment.received    |
| Inventory/aftercare      | Lots, movements, healing plan, followup        | stock.low, aftercare.due            |
| Notifications/automation | Template, sender domain, rule execution        | message.delivered, rule.failed      |
| Platform subscriptions   | Plan, subscription, entitlements               | subscription.updated                |
| Provider integrations    | ConnectedAccount, webhook inbox, adapter       | connect.capability_updated          |

# 4. Tenant boundaries and permissions

<img src="media/07-Architecture-API/media/image3.png" style="width:6.25in;height:3.39674in" />

*Conceptual entity-relationship model (ERD)*

- Users are global identities; memberships connect users to organizations and optional branch scopes.

- Every tenant-owned Django query runs under authenticated organization context and a PostgreSQL policy that denies cross-tenant rows.

- The API never authorizes organization_id merely because it appears in a URL; permission class checks membership, role, target resource and branch.

- Background jobs carry validated tenant context, explicitly reset it between jobs, and are tested for leakage.

- Platform admin access uses separate privilege and approval policies; emergency impersonation is time-bounded, reasoned and audited.

- Global public studio records expose only published/consented fields; private clients and ID files never appear in public queries.

## Reference PostgreSQL RLS concept

Illustrative policy only: ALTER TABLE client ENABLE ROW LEVEL SECURITY; CREATE POLICY tenant_client ON client USING (organization_id = current_setting('app.organization_id')::uuid); production code must also safely set tenant context per transaction, protect privileged connections and test both reads and writes. PgBouncer pooling mode must be compatible with the chosen transaction-scoped context.

# 5. Data dictionary and relationship sketch

| Entity             | Core fields                                                           | Integrity constraints                               |
|--------------------|-----------------------------------------------------------------------|-----------------------------------------------------|
| User               | id, email, passwordHash, verifiedAt, mfaStatus                        | Unique normalized email                             |
| Organization       | id, ownerType, legalName, displayName, status                         | Individual/business type; global tenant ID          |
| Membership         | userId,orgId,role,branchScope,status                                  | Unique active membership policy                     |
| Branch             | id,orgId,name,timezone,address                                        | Belongs to exactly one org                          |
| StudioSubscription | orgId, planId, providerSubscriptionId,status                          | No cross-studio payment mixing                      |
| Client             | id,orgId,contact,consents                                             | Tenant private; retention policy                    |
| ArtistAssignment   | userId,orgId,branchId,schedule                                        | Scoped to valid org membership                      |
| Booking            | id,orgId,branchId,clientId,serviceId,artistId,startsAt,status,version | Unique resource time slot by transaction constraint |
| TattooProject      | id,orgId,clientId,designStatus,estimate                               | Linked sessions and consent                         |
| ConsentResponse    | id,orgId,formVersionId,clientId,signatureHash,signedAt                | Signed evidence cannot be modified                  |
| TaxProfile         | orgId,branchId,jurisdiction,rate,effectiveFrom                        | Rules versioned/effective dated                     |
| Invoice            | id,orgId,clientId,number,status,currency,totals,taxSnapshot           | Issued snapshot immutable                           |
| Payment            | id,orgId,tender,providerRef,status,amount                             | Stable provider ref; idempotency key                |
| PaymentAllocation  | paymentId,invoiceId,amount                                            | No overallocate or cross-org reference              |
| LedgerEntry        | orgId,debit,credit,currency,sourceId                                  | Append only, balanced entries                       |
| InventoryLot       | orgId,branchId,sku,lot,expiry                                         | Movement and traceability                           |
| SenderDomain       | orgId,domain,verified,providerRef                                     | Only verified sender active                         |
| OutboundEvent      | orgId,eventType,payloadRef,processedAt                                | Transactional outbox and retry                      |
| ConnectedAccount   | orgId,providerAccountId,capabilities,status                           | No raw secrets or passwords                         |

# 6. API conventions

- Base prefix /api/v1; JSON over HTTPS; pagination cursor or page_size standard defined in OpenAPI.

- Authenticated browser sessions use secure HttpOnly cookies; CSRF tokens required for unsafe methods; alternative scoped API keys only for approved integrators.

- Every private endpoint checks organization membership, branch access, plan entitlement and applicable resource state.

- Mutating payment, booking hold and ledger operations accept Idempotency-Key and return the original consistent result on retry.

- Create POST returns 201 with resource; 202 for asynchronous pending; 422 for field errors; 409 for conflict/stale states.

- Datetime is ISO 8601 UTC in APIs with explicit IANA timezone in branch/profile. Use decimal strings or integer minor units with currency; do not use floats.

- Each request includes correlation ID; errors include stable machine-readable code, localized user message and field-level problems.

- Public booking requests are rate-limited, bot-protected and cannot enumerate private customer records.

## API sample: create booking

POST /api/v1/organizations/{orgId}/bookings \| Authorization: authenticated cashier/manager \| Idempotency-Key: 3bb7…

Request: {"clientId":"cli_123","branchId":"br_123","serviceId":"svc_123","artistId":"art_123","startsAt":"2026-11-20T15:00:00Z","durationMinutes":120,"source":"front_desk"}  
Success 201: {"data":{"id":"bkg_123","status":"pending","version":1,"startsAt":"2026-11-20T15:00:00Z"},"requestId":"req_123"}  
Conflict 409: {"error":{"code":"SLOT_CONFLICT","message":"This time is no longer available.","fields":{"startsAt":\["Choose another time"\]}},"requestId":"req_123"}

## API sample: issue invoice and cash payment

POST /api/v1/organizations/{orgId}/invoices/{invoiceId}/issue -\> 200 {"data":{"status":"issued","total":"302.40","currency":"USD","taxSnapshot":\[{"name":"Configured tax","rate":"8.00","amount":"22.40"}\]}}  
POST /api/v1/organizations/{orgId}/payments/cash -\> 201 {"data":{"id":"pay_cash_123","status":"posted","amount":"100.00","currency":"USD","receiptId":"rcpt_123"}}

## API sample: Stripe-hosted onboarding

POST /api/v1/organizations/{orgId}/stripe-connect/onboarding -\> 201 {"data":{"onboardingUrl":"https://connect.stripe.com/...","expiresAt":"..."}}  
GET /api/v1/organizations/{orgId}/stripe-connect/status -\> 200 {"data":{"status":"action_required","chargesEnabled":false,"payoutsEnabled":false,"requirements":\["business_verification"\]}}

# 7. Endpoint catalogue

The following list is a design-stage endpoint registry; use drf-spectacular to emit actual OpenAPI specs from implemented serializers and permission classes. Paths and example IDs are proposed, not existing deployed APIs.

| Method | Path                               | Permission    | Function / main payload                                         |
|--------|------------------------------------|---------------|-----------------------------------------------------------------|
| POST   | /auth/register                     | Public        | Create pending account \| name, email, password, termsVersion   |
| POST   | /auth/verify-email                 | Public        | Validate one-use email token \| token                           |
| POST   | /auth/login                        | Public        | Begin authenticated session or MFA challenge \| email, password |
| POST   | /auth/mfa/verify                   | MFA-pending   | Finish MFA \| challengeId, code                                 |
| POST   | /auth/password/forgot              | Public        | Send reset if eligible \| email                                 |
| POST   | /auth/password/reset               | Public        | Complete password reset \| token,newPassword                    |
| GET    | /me/memberships                    | Authenticated | List permitted organizations \| —                               |
| POST   | /organizations                     | Authenticated | Create tenant \| type,legalName,displayName                     |
| GET    | /organizations/{orgId}             | Org member    | Read scoped organization \| —                                   |
| PATCH  | /organizations/{orgId}             | Owner         | Update organization profile \| displayName,contact,metadata     |
| POST   | /organizations/{orgId}/branches    | Owner/Admin   | Create branch \| name,timezone,address,hours                    |
| POST   | /organizations/{orgId}/invitations | Owner/Manager | Invite employee \| email,role,branchIds                         |

| Method | Path                                   | Permission        | Function / main payload                                        |
|--------|----------------------------------------|-------------------|----------------------------------------------------------------|
| GET    | /organizations/{orgId}/clients         | Member            | List scoped clients \| pagination,search,branch                |
| POST   | /organizations/{orgId}/clients         | Staff             | Create tenant client \| identity,contacts,preferences          |
| GET    | /organizations/{orgId}/services        | Member            | List services \| branch,active                                 |
| POST   | /organizations/{orgId}/services        | Owner/Manager     | Create service \| name,duration,price,depositPolicy            |
| POST   | /public/studios/{slug}/inquiries       | Public            | Submit inquiry \| name,contact,description,attachments         |
| GET    | /public/studios/{slug}/availability    | Public            | Read free slots \| branch,service,artist,dateRange             |
| POST   | /public/studios/{slug}/booking-holds   | Public            | Temporarily reserve slot \| slot,contact,service               |
| POST   | /organizations/{orgId}/bookings        | Staff             | Create booking \| clientId,serviceId,artistId,startsAt         |
| PATCH  | /organizations/{orgId}/bookings/{id}   | Staff             | Change state with version \| action,expectedVersion,reason     |
| POST   | /organizations/{orgId}/forms/{id}/sign | Authorized signer | Capture accepted version \| answers,signatureRef,formVersion   |
| POST   | /organizations/{orgId}/projects        | Artist/Manager    | Create tattoo project \| clientId,brief,estimate               |
| POST   | /organizations/{orgId}/invoices        | Finance           | Create invoice draft \| clientId,lines,discounts,taxProfileIds |

| Method | Path                                             | Permission     | Function / main payload                                           |
|--------|--------------------------------------------------|----------------|-------------------------------------------------------------------|
| POST   | /organizations/{orgId}/invoices/{id}/issue       | Finance        | Freeze fiscal document \| expectedVersion                         |
| GET    | /organizations/{orgId}/tax-profiles              | Owner/Finance  | List tax policies \| branch,effectiveOn                           |
| POST   | /organizations/{orgId}/tax-profiles              | Owner/Finance  | Create effective tax rule \| name,rate,jurisdiction,effectiveFrom |
| POST   | /organizations/{orgId}/payments/cash             | Cashier        | Record manual cash receipt \| invoiceId,amount,received,currency  |
| POST   | /organizations/{orgId}/payments/bank             | Cashier        | Create pending transfer \| invoiceId,amount,reference,evidence    |
| POST   | /organizations/{orgId}/payments/{id}/verify      | Finance        | Verify bank entry \| bankStatementRef,decision                    |
| POST   | /organizations/{orgId}/payments/stripe-checkout  | Cashier/Client | Start studio customer payment \| invoiceId,amount                 |
| POST   | /organizations/{orgId}/stripe-connect/onboarding | Owner          | Start provider hosted onboarding \| returnUrl                     |
| GET    | /organizations/{orgId}/stripe-connect/status     | Owner/Finance  | Read provider capability state \| —                               |
| POST   | /platform/billing/checkout                       | Owner          | Start SaaS plan checkout \| orgId,priceId                         |
| GET    | /platform/billing/subscription                   | Owner          | View current entitlement \| orgId                                 |
| POST   | /platform/billing/portal                         | Owner          | Open provider billing portal \| orgId                             |

| Method | Path                                              | Permission       | Function / main payload                                     |
|--------|---------------------------------------------------|------------------|-------------------------------------------------------------|
| PATCH  | /organizations/{orgId}/branding                   | Owner/Admin      | Update public identity \| logo,colors,contactLinks          |
| GET    | /public/studios/{slug}                            | Public           | Show studio profile \| —                                    |
| POST   | /organizations/{orgId}/sender-domains             | Owner/Admin      | Register custom sender \| domain,fromName,fromEmail         |
| POST   | /organizations/{orgId}/sender-domains/{id}/verify | Owner/Admin      | Check DNS authentication \| —                               |
| POST   | /organizations/{orgId}/notifications/templates    | Owner/Admin      | Create template \| event,channel,subject,body               |
| POST   | /organizations/{orgId}/automations                | Owner/Admin      | Create automation \| trigger,filters,actions,delay          |
| GET    | /organizations/{orgId}/inventory/items            | Inventory role   | List lot-controlled items \| branch,query                   |
| POST   | /organizations/{orgId}/inventory/movements        | Inventory role   | Receive/consume/transfer stock \| sku,lot,qty,reason,branch |
| GET    | /organizations/{orgId}/reports/revenue            | Finance/Owner    | Revenue summaries \| from,to,branch                         |
| POST   | /organizations/{orgId}/privacy/requests           | Client/Officer   | Request data action \| type,identityEvidence                |
| POST   | /webhooks/stripe/platform                         | Stripe signature | Accept platform billing events \| raw signed body           |
| POST   | /webhooks/stripe/connect                          | Stripe signature | Accept connected-account events \| raw signed body          |

| Method | Path                    | Permission     | Function / main payload                               |
|--------|-------------------------|----------------|-------------------------------------------------------|
| GET    | /platform/admin/tenants | Platform admin | Search tenants by support scope \| filters,pagination |

# 8. Authentication and state validation

<img src="media/07-Architecture-API/media/image4.png" style="width:1.84399in;height:5.95in" />

*Authentication and organization onboarding*

Authentication challenge states: anonymous -\> email_pending -\> email_verified -\> setup_pending -\> authenticated; if MFA is enabled, require challenge before issuing a privileged session. Sessions must be revocable, org switches must be re-authorized, and user-entered redirect destinations must be validated.

# 9. Booking transaction and payment sequence

<img src="media/07-Architecture-API/media/image5.png" style="width:6.25in;height:1.99156in" />

*Sequence diagram: slot hold and verified deposit*

<img src="media/07-Architecture-API/media/image6.png" style="width:6.25in;height:1.65567in" />

*Booking lifecycle state machine*

- Use authoritative database conflict prevention. Redis caches/restrictions may support slot display but never override PostgreSQL invariants.

- Only Stripe webhook-confirmed states can mark online charge succeeded; checkout redirect is UI feedback.

- Webhooks are signature-verified on original request body. Store provider event IDs and enforce unique replay keys.

- Financial workflows post in one transaction with balance allocation and outbox event; ensure eventual message delivery does not change payment truth.

- Unknown, delayed or out-of-order provider events enter reconciliation work queue rather than coercing an invalid state.

# 10. Studio invoices and tax engine

<img src="media/07-Architecture-API/media/image7.png" style="width:3.84433in;height:5.95in" />

*Invoice builder and multi-tender decision flow*

Data contract: TaxProfile(name, rate_decimal, jurisdiction, branch_scope, inclusive_flag, effective_from/to, applicability, exemption_rule, created_by); InvoiceTaxSnapshot(rate, name, amount, rounded_amount, invoice_line_id). A tax rule edit creates a new effective version; issued records do not recalculate retroactively.

## Financial algorithm

1.  Load eligible invoice lines and pre-tax prices as decimal values.

2.  Apply discount at the configured line or invoice scope and allocate proportionally if policy requires.

3.  Resolve the effective tax profile(s) by branch and service, and remove any verified exempt lines.

4.  Calculate inclusive/exclusive tax at the defined rounding stage, retaining a detailed tax breakdown.

5.  Apply deposits and confirmed credit allocations; pending bank transfers do not reduce confirmed paid balance.

6.  At issue, persist all monetary values, jurisdiction and effective tax identifiers and prevent editing without credit/revision workflow.

7.  On payment, allocate confirmed tender against invoice balance and create balanced journal events; capture overpayment separately as credit/refund candidate.

# 11. Stripe Billing and Connect integration

<img src="media/07-Architecture-API/media/image8.png" style="width:6.25in;height:1.51441in" />

*SaaS subscription states*

| Workflow               | Stripe product                                               | Platform behavior                                                   |
|------------------------|--------------------------------------------------------------|---------------------------------------------------------------------|
| InkBase subscription   | Billing Checkout + Subscriptions + Customer Portal           | Store subscription/customer IDs and reconcile through signed events |
| Studio card collection | Connect + PaymentIntent/Checkout appropriate to charge model | Studio receives payments under approved Connect configuration       |
| Studio onboarding      | Connect hosted/embedded onboarding                           | User completes KYC with provider; platform sees capabilities        |
| Risk updates           | Connected account events                                     | Restrict card actions and surface next actions                      |
| Refund/chargeback      | Payment provider refunds/disputes                            | Produce refunds or dispute journal records and admin alerts         |

The platform should not create Stripe accounts using fictitious US identities, ask studios to share passwords, or store raw payment card data. Whether direct charges, destination charges or separate charges/transfers are appropriate requires Stripe Connect pricing/accountability review; the initial product should choose and document one supported charge model.

# 12. Notification and custom sending domain

<img src="media/07-Architecture-API/media/image9.png" style="width:6.25in;height:0.30694in" />

*Notification data and delivery pipeline*

- Use provider adapters, tenant/branch template resolution, a transactional outbox and an event-version registry.

- Owners configure sender display name, verified domain and reply-to address. Collect DNS records for SPF/DKIM/DMARC rather than SMTP mailbox passwords when provider supports domain verification.

- Use platform-branded fallback sender until domain verification is complete; include studio identity in body and reply-to.

- Design retries with exponential backoff, event deduplication, bounce handling and delivery history; booking reminders have cancellation guard.

- Marketing consent and transactional necessities are distinct. Time-sensitive notification content uses branch local timezone.

# 13. Deployment, CI/CD and operational controls

<img src="media/07-Architecture-API/media/image10.png" style="width:6.25in;height:3.70473in" />

*Deployment diagram: edge, apps, workers and storage*

| Control          | Implementation acceptance                                                            |
|------------------|--------------------------------------------------------------------------------------|
| Environments     | Local Docker Compose, staging parity, production isolated secrets                    |
| CI pipeline      | Ruff, MyPy, pytest, frontend typecheck, Vitest, dependency scan, Playwright smoke    |
| Migrations       | Reviewed Django migrations with backward compatible rollout when needed              |
| Monitoring       | Metrics, structured logs with correlation IDs, error tracking and uptime checks      |
| Backup           | pgBackRest + restic offsite, encryption and scheduled restore drills                 |
| Security         | Cloudflare WAF, TLS, HSTS, CSP, 2FA, auditlog, least privilege, Vault/secret manager |
| Storage          | Private MinIO objects, scan uploads, expiring signed access, retention deletion      |
| Failure response | Runbooks for Stripe outage, mail outage, DB failure and pending bank reconciliations |

# 14. Technical acceptance test matrix

| Test ID | Scenario                                        | Expected                                     |
|---------|-------------------------------------------------|----------------------------------------------|
| AT-01   | Cross-tenant client ID in authenticated request | 403/404 and no data exposure                 |
| AT-02   | Concurrent reservation of same slot             | Exactly one valid booking                    |
| AT-03   | Stripe webhook replay                           | One payment/ledger posting                   |
| AT-04   | Bank transfer pending without verification      | Invoice remains partially/unpaid             |
| AT-05   | Tax rule changed after issuing invoice          | Issued invoice unchanged                     |
| AT-06   | Revoked artist branch access                    | Previously cached scoped calls denied        |
| AT-07   | Owner uses unverified sender domain             | Fallback sender; verification warning        |
| AT-08   | Canceled booking with queued reminder           | No canceled reminder is delivered            |
| AT-09   | Backup restore into isolated environment        | Data integrity verified and audit logged     |
| AT-10   | Plan downgrade below branch quota               | Clear remediation; no silent branch deletion |

# 15. Technical decisions requiring sign-off

- Choose initial Stripe Connect charge type and account management configuration with payment/legal owners.

- Choose exact JWT/cookie refresh behavior and how Next.js server rendering safely obtains session context.

- Validate US state-by-state tax/legal expectations with qualified advisor before enabling automated default collection.

- Define exact subscription plan/prices, usage thresholds, and payment failure grace periods.

- Approve RPO/RTO and realistic traffic scale for infrastructure sizing.

- Agree event versioning, outbox deduplication, branch timezone/DST edge-case coverage and data retention schedules.

# 16. Authoritative sources

| Reference                    | URL                                                           |
|------------------------------|---------------------------------------------------------------|
| Stripe Connect onboarding    | https://docs.stripe.com/connect/onboarding                    |
| Stripe Connect capabilities  | https://docs.stripe.com/connect/account-capabilities          |
| Stripe Billing subscriptions | https://docs.stripe.com/billing/subscriptions/overview        |
| Stripe webhook signatures    | https://docs.stripe.com/webhooks                              |
| Stripe Tax US                | https://docs.stripe.com/tax/supported-countries/united-states |
| Django 5.2 release notes     | https://docs.djangoproject.com/en/5.2/releases/5.2/           |
| Django REST framework        | https://www.django-rest-framework.org/                        |
| Next.js documentation        | https://nextjs.org/docs                                       |
| US sales tax applicability   | https://www.streamlinedsalestax.org/                          |

# v4.0 Consolidation and Final Gap-Closure Addendum

Date: 06 November 2026. These sections supersede conflicting shorthand elsewhere in this document. The original detailed baseline remains included for traceability. "Final" means comprehensive design baseline, not legal approval, production readiness, or confirmed supplier fees.

## A. Provider adapter architecture and cost policy

One IdentityProvider interface supports Google/Microsoft/Facebook/Apple; one BillingProvider for platform subscriptions (Stripe Billing primary); one StudioPaymentProvider for studio customer payments (Stripe Connect primary); one NotificationTransport per channel. Optional integrations are feature flagged, and provider failures never erase core operational data.

| **Interface**         | **Contract operations**                                                   | **Implementation rule**                                                                                                 |
|-----------------------|---------------------------------------------------------------------------|-------------------------------------------------------------------------------------------------------------------------|
| IdentityProvider      | build_auth_url, callback, verify_id_token, link_identity, unlink_identity | OIDC code + PKCE; enforce state, nonce, issuer, audience and redirect allowlist; never trust client-only profile claims |
| BillingProvider       | checkout_session, manage_subscription, receive_webhook, entitlements      | Signed Stripe webhook is source of truth; replay-safe processing and reconciliation                                     |
| StudioPaymentProvider | connect_onboarding, create_intent, refund, reconcile                      | Tenant-scoped connected account and capability check; no raw card or Stripe secret collection                           |
| NotificationTransport | enqueue, render, send, status, suppress, retry                            | SPF/DKIM sender verification; quiet hours and consent/transactional separation                                          |
| CalendarAdapter       | connect, list_freebusy, publish_event, revoke                             | Narrow scopes; handle quota limits and token rotation; never override local slot locking                                |

## B. Data model additions for custom studio services

| **Table**        | **Important fields / foreign keys / constraints**                                                                                                             |
|------------------|---------------------------------------------------------------------------------------------------------------------------------------------------------------|
| service_category | id, organization_id, name, slug, display_order, archived_at; unique(org,slug)                                                                                 |
| service          | id, org_id, name, slug, description, mode, base_amount_decimal, currency, duration_minutes, buffer_before, buffer_after, booking_mode, publish_state, version |
| service_branch   | org_id, service_id, branch_id, active, price_override, availability_policy_id; unique(service,branch)                                                         |
| service_artist   | org_id, service_id, artist_membership_id, duration_override, price_override, enabled                                                                          |
| service_addon    | org_id, service_id, title, price_delta, duration_delta, max_quantity, published                                                                               |
| service_policy   | service_id, lead_time, notice_period, max_booking_window, cancellation_policy_version, deposit_type/value                                                     |
| service_form     | service_id, form_template_id, required_for_booking, required_for_session                                                                                      |
| service_version  | service_id, version, snapshot_json, created_by, created_at; immutable history                                                                                 |
| booking_line     | booking_id, service_id, service_version_id, quoted_amount, agreed_duration; historical snapshot                                                               |
| invoice_line     | invoice_id, service_snapshot, quantity, unit_amount, discount, tax_rate_snapshot, total; immutable after issue                                                |

## C. Additional REST endpoints — proposed OpenAPI design baseline

| **Verb** | **Path**                               | **Auth scope**         | **Responsibility**                                                  |
|----------|----------------------------------------|------------------------|---------------------------------------------------------------------|
| GET      | /api/v1/services                       | service.read           | Search, category/status/branch filters, pagination                  |
| POST     | /api/v1/services                       | service.manage         | Create unpublished custom service; validate model and tenant scope  |
| GET      | /api/v1/services/{id}                  | service.read           | Read service + current version + assignments                        |
| PATCH    | /api/v1/services/{id}                  | service.manage         | ETag/If-Match concurrency protection; generate audit/version record |
| POST     | /api/v1/services/{id}/publish          | service.publish        | Validate eligibility + public content; return publication warnings  |
| POST     | /api/v1/services/{id}/archive          | service.publish        | Block new bookings; keep historical relations                       |
| POST     | /api/v1/services/{id}/duplicate        | service.manage         | Clone settings into new draft                                       |
| GET      | /api/v1/service-categories             | service.read           | List tenant-defined categories                                      |
| POST     | /api/v1/service-categories             | service.manage         | Create org-scoped category with unique slug                         |
| PUT      | /api/v1/services/{id}/branches         | service.manage         | Assign branches and optional overrides                              |
| PUT      | /api/v1/services/{id}/artists          | service.manage         | Assign eligible artist memberships                                  |
| GET      | /api/v1/public/studios/{slug}/services | public                 | List only public, currently eligible services                       |
| GET      | /api/v1/public/availability            | public                 | Return slots scoped to service, artist, branch and timezone         |
| POST     | /api/v1/public/booking-holds           | public + anti-abuse    | Create short expiring slot hold idempotently                        |
| POST     | /api/v1/auth/oauth/{provider}/start    | public                 | Start whitelisted OAuth flow; signed state and PKCE                 |
| GET      | /api/v1/auth/oauth/{provider}/callback | public                 | Validate provider response; establish limited session               |
| POST     | /api/v1/auth/identities/link           | member                 | Step-up authorization then link provider account                    |
| GET      | /api/v1/organization/onboarding        | owner                  | Return all steps, statuses and resumable drafts                     |
| PATCH    | /api/v1/organizations/{id}/onboarding  | owner                  | Save one validated step; optimistic concurrency                     |
| GET      | /api/v1/integrations/providers         | admin                  | Return feature toggles, eligibility, cost metadata and status       |
| POST     | /api/v1/tax-rules                      | finance.tax.manage     | Create effective-dated org/branch-specific rule                     |
| POST     | /api/v1/invoices/{id}/payments         | finance.collect        | Record offline tender or initiate approved provider flow            |
| POST     | /api/v1/stripe/connect/onboarding      | owner                  | Create one-time provider-managed onboarding link                    |
| POST     | /api/v1/webhooks/stripe                | public signed endpoint | Signature verification + replay protection; enqueue durable event   |
| POST     | /api/v1/notifications/domains          | settings.mail.manage   | Start domain verification; return DNS instructions                  |

## D. Example service-create request and response

Request POST /api/v1/services (requires a tenant-scoped session and permission service.manage; all amounts represented as decimal strings)

{

"category_id": "cat_uuid", "name": "Small Custom Tattoo",

"pricing_mode": "fixed", "price_amount": "150.00", "currency": "USD",

"duration_minutes": 90, "buffer_after_minutes": 15,

"deposit": {"type": "fixed", "value": "50.00"},

"booking_mode": "public", "publish_state": "draft",

"branch_ids": \["branch_uuid"\], "artist_ids": \["artist_membership_uuid"\],

"tax_category_id": "tax_class_uuid"

}

Response 201: {"id":"service_uuid", "version":1, "publish_state":"draft", "public_url":null}. On validation error return a stable code + per-field details + correlation ID. Publishing is a separate authorized operation.

## E. Security and transactional invariants

- Authentication: backend verifies OAuth ID tokens against provider trust metadata, authenticates with secure cookies and refresh-rotation; strong CSRF controls for state-changing requests.

- Social identity link: store (provider, sub) unique; verified email alone must not take over an existing user; step-up required to link or unlink.

- Stripe Billing / Connect webhooks: signature check, event_id uniqueness, transactional outbox, idempotent ledger, failure replay queue and reconciliation dashboard.

- Booking lock: PostgreSQL exclusion/unique constraints plus transaction and slot eligibility enforce correctness; Redis locks are only advisory.

- Tenant data: organization_id on relevant rows, API queryset checks, RLS set with transaction-scoped variables, deny by default and tests for bypass.

- Studio tax: rate is configured by tenant admin and maintained with effective dates; applied tax snapshot is computed server-side; optional tax automation is a separate paid integration.

- Attachments: signed upload/download URLs, virus scans, MIME validation, encryption at rest, purpose-based permissions and expiring access.

- Domain/email: verify DNS sender records and restrict transport to verified identities, with bounce and complaint handling.

- API hygiene: /api/v1, cursor pagination for activity logs, consistent error envelope, request IDs, idempotency keys for money and bookings, OpenAPI 3 schema generation.

- Operations: backups must be restored in a test environment periodically; provider costs and failure modes monitored by tenant and platform.

## F. Sources for current provider policy

- Google Identity Services: https://developers.google.com/identity/gsi/web/guides/overview

- Microsoft app registration: https://learn.microsoft.com/en-us/entra/identity-platform/quickstart-register-app

- Apple Developer membership: https://developer.apple.com/programs/

- Apple web sign in: https://developer.apple.com/help/account/capabilities/configure-sign-in-with-apple-for-the-web

- Stripe Billing: https://stripe.com/billing/pricing

- Stripe Connect: https://stripe.com/connect/pricing

- Google Calendar quotas: https://developers.google.com/workspace/calendar/api/guides/quota
