# InkBase Pro — Architecture Gap Report

**Audit date:** 22 December 2026  
**Target architecture source:** InkBase Pro Architecture API v4, SRS v4, Integration Matrix v4, BRD v4  
**Current system:** Jampack Classic frontend template only

---

## 1. Executive gap

InkBase Pro requires a multi-tenant tattoo studio SaaS with a Django modular monolith, versioned REST API, PostgreSQL, Redis, background jobs, audit trails, and two separate money flows (SaaS subscriptions vs studio customer payments).

The current repository contains none of the backend, data, security, or integration layers. The frontend is an unauthenticated admin template with static demo data.

This report documents the gap and a compatible target architecture. It does **not** substitute another backend.

---

## 2. Target architecture (from documentation)

| Layer | Documented choice |
| --- | --- |
| Style | Django modular monolith by bounded domain |
| API | Django REST Framework, `/api/v1`, OpenAPI via drf-spectacular |
| Language | Python 3.13, Django 5.2 LTS |
| Database | PostgreSQL (SRS/Architecture cite PostgreSQL 18) with tenant RLS |
| Cache / locks | Redis; never source of truth for bookings or money |
| Async | Celery + Beat; transactional outbox |
| Realtime | Channels / WebSockets or SSE as needed |
| Files | Private object storage (MinIO / S3-compatible), signed URLs |
| Auth | Argon2id, email verification, TOTP (`django-otp`), rate limiting (`django-axes`) |
| Sessions | HttpOnly Secure SameSite cookies; CSRF on unsafe methods |
| Payments | Stripe Billing for InkBase subscriptions; Stripe Connect for studio collections |
| Frontend | Docs propose Next.js 16 / TS / Tailwind; **existing repo is Jampack Next 15 / JS / Bootstrap**. Preserve existing frontend stack. |
| Hosting | Self-hosted / VPS capable; GitHub currently deploys the template to Netlify |

Architecture also states: “Each Next.js application is a separate UI surface sharing packages and typed API clients.” The current repo is a single template app. Surface split (marketing, studio, portal, kiosk, admin) can start as route groups inside the existing Next.js app, then be extracted later if needed. That extraction is not required to begin.

---

## 3. Current architecture

```
Browser
  -> Next.js 15 Jampack Classic
       -> static JSX pages
       -> src/data/* demo arrays
       -> React Context for layout/demo apps
  -> no API
  -> no database
  -> no auth server
```

GitHub `main` deploys this frontend to Netlify. Netlify is acceptable for a static/SSR template preview. It is not the documented production topology for Django, workers, PostgreSQL, Redis, or private media.

---

## 4. Domain module gaps

Architecture bounded contexts vs current code:

| Domain | Owns | Current code |
| --- | --- | --- |
| Identity / tenancy | User, membership, organization, branches, RBAC | Missing |
| CRM / booking | Lead, client, availability, booking | Contact/calendar UI demos only |
| Projects / forms | TattooProject, sessions, designs, consent | Missing |
| Studio finance | TaxProfile, Invoice, Payment, Journal, refund | Invoice UI demo only |
| Inventory / aftercare | Lots, movements, healing plan | Missing |
| Notifications / automation | Templates, sender domain, rules | Email UI demo only |
| Platform subscriptions | Plan, subscription, entitlements | Missing |
| Provider integrations | ConnectedAccount, webhook inbox | Integrations UI demo only |

---

## 5. Multi-tenancy and security gaps

Required:

- Organization is the tenant isolation boundary.
- Branch is an operating scope, not a tenant.
- One identity may belong to many organizations.
- Every private API checks membership, role, branch, entitlement, and resource state.
- PostgreSQL RLS as defense in depth.
- Cross-tenant access denied and audited (NFR-01, AT-01, UC-26).
- Platform admin uses separate privilege; no default access to clinical/client detail.

Current:

- No users, orgs, memberships, or roles.
- All template pages are public.
- No audit log.
- No permission-aware navigation.

---

## 6. Authentication gaps

| Requirement | Status |
| --- | --- |
| Email/password with generic errors | PLACEHOLDER form |
| Email verification before org activation | Missing |
| Password reset with one-use token | PLACEHOLDER form |
| MFA TOTP + recovery | Missing |
| Google + Microsoft OIDC + PKCE | Missing (signup shows non-functional Google/Facebook buttons) |
| Facebook / Apple | Conditional; not implemented |
| Workspace switcher AUTH-06 | Missing |
| Rate limiting, lockout, session revocation | Missing |
| Remember-me bounded session | Checkbox UI only |

PRD baseline: email/password + MFA is launch baseline; social login approval remains an open product decision, while the Integration Matrix lists Google and Microsoft as P0. Implement local auth first; add Google/Microsoft only with real app registrations.

---

## 7. API gap

Documented conventions not present:

- `/api/v1` prefix
- Cursor/page pagination
- Correlation IDs
- Stable error codes and field problems
- `Idempotency-Key` on payments, booking holds, ledger writes
- 201 / 202 / 409 / 422 semantics
- ISO 8601 UTC + IANA branch timezone
- Decimal money, never floats
- Public endpoints rate-limited and non-enumerating

The endpoint catalogue in Architecture API v4 is a design contract, not a deployed API. Gap Audit item A22 confirms executable OpenAPI and migrations are **not built**.

Proposed first API slice (after approval, backend phase):

- `POST /api/v1/auth/register|login|verify-email|password/*|mfa/verify`
- `GET /api/v1/me/memberships`
- `POST /api/v1/organizations`
- branches, invitations, onboarding
- services + public studio reads

---

## 8. Data and persistence gaps

No physical ERD or migrations exist (Gap Audit document 12). Conceptual entities required before pilot:

- User, Organization, Membership, Branch
- ServiceCategory, Service, ServiceBranch, ServiceArtist, ServiceAddon, ServiceVersion
- Client, Inquiry, Booking, BookingHold
- FormTemplate, ConsentResponse
- TaxProfile, Invoice, InvoiceLine, Payment, PaymentAllocation, LedgerEntry
- StudioSubscription, ConnectedAccount, OutboundEvent, SenderDomain

Money rules that the data model must enforce:

- Issued invoices immutable
- Tax snapshots frozen at issue
- Pending bank transfers do not reduce confirmed paid balance
- SaaS subscription ledger separate from studio customer ledger
- No raw card storage

---

## 9. Financial architecture gap

Two money systems must never share provider-account assumptions (BR-03):

1. **InkBase Pro SaaS subscriptions** — Stripe Billing, Checkout, Customer Portal, platform webhooks.
2. **Studio customer payments** — cash, verified bank transfer, and Stripe Connect for eligible studios.

Current invoice screens cannot issue, tax, collect, refund, or reconcile. Account page card widgets must not become a card-entry store.

Webhook rules:

- Verify signatures on the raw body
- Store provider event IDs
- Idempotent posting
- Browser redirect is not proof of payment (BR-11)

Stripe Connect charge model (direct vs destination vs separate charges/transfers) is an **open sign-off item**. Do not implement a live Connect integration until that decision and real platform credentials exist.

---

## 10. File storage and privacy gaps

Required:

- Private storage for client photos, consent, identity documents
- Least-privilege signed access
- Upload scanning, MIME checks
- Public portfolio only for published/consented media

Current gallery/file-manager demos use public template images and have no access control.

---

## 11. Background processing and notifications gaps

Required:

- Transactional outbox
- Celery retries with dead-letter investigation
- Booking reminder cancellation guards
- Custom sender domain SPF/DKIM/DMARC with platform fallback
- Separate transactional vs marketing consent

Current: no mailer, no queue, no templates, no domain verification.

---

## 12. Frontend/backend integration gap

The Next.js app must become a client of Django `/api/v1`. Recommended compatibility approach that preserves the template:

- Add a small API client module in the existing JS codebase
- Keep Bootstrap forms; validate on client for UX and on server for authority
- Use cookie sessions issued by Django, not localStorage tokens, unless a later ADR changes this
- Next.js Route Handlers may proxy only if needed for cookie/CSRF topology; they are not the system of record

Open architecture decision: exact cookie/CSRF topology between Next.js and Django (Architecture §15).

---

## 13. Environment, CI, and operations gaps

| Control | Documented | Current |
| --- | --- | --- |
| Local Docker Compose | Yes | Missing |
| Staging parity | Yes | Missing |
| GitHub Actions | Yes | Missing |
| pytest / Vitest / Playwright | Yes | Missing |
| Monitoring | Prometheus, Grafana, Loki, GlitchTip, Uptime Kuma | Missing |
| Backups | pgBackRest + restic | Missing |
| Secrets | Vault / secret manager | Missing |
| WAF / CSP / HSTS | Cloudflare + headers | Missing |

---

## 14. Frontend stack conflict (must be acknowledged)

| Topic | Existing repo | Architecture/SRS proposal | Audit recommendation |
| --- | --- | --- | --- |
| Next.js | 15.5.7 | 16 | Keep 15.5.7 |
| Language | JavaScript | TypeScript | Keep JavaScript |
| CSS/UI | Bootstrap 5 + Jampack SCSS | Tailwind + shadcn/ui | Keep Bootstrap/Jampack |
| Client data | Context | TanStack Query + Zustand | Keep Context; add a thin API client |
| Forms | react-bootstrap Form | React Hook Form + Zod | Keep existing forms; add validation without a kit swap |

Backend proposal is accepted as the target. Frontend proposal is **not** applied unless the owner overrides the preservation rule.

---

## 15. Proposed compatible repository shape (not implemented)

```
/                      Next.js Jampack Classic (existing)
/backend               Django modular monolith (new, later)
  config/
  apps/identity/
  apps/organizations/
  apps/catalog/
  apps/booking/
  apps/crm/
  apps/finance/
  apps/notifications/
  apps/platform_admin/
/docs                  v4 product documentation
```

Do not create `backend/` until Phase 1 is approved and a backend phase is authorized. Creating it now would exceed the audit gate.

---

## 16. Non-negotiable implementation constraints

- No fake Stripe, Google, Microsoft, Apple, or Facebook integrations
- No fabricated API keys or merchant identities
- No public URLs for private client media or consent files
- No treating mock dashboard numbers as studio KPIs
- No silent replacement of Django with another backend
- Payment success only from verified provider events or authorized offline posting rules

---

## 17. Gap summary

| Area | Gap severity |
| --- | --- |
| Backend / DB / Redis | Critical — absent |
| AuthN / AuthZ / tenancy | Critical — absent |
| Payments / webhooks | Critical — absent |
| Product domain APIs | Critical — absent |
| Frontend product screens | High — template placeholders only |
| Design system identity | Medium — Jampack tokens exist; InkBase brand open |
| Tests / CI / ops | High — absent |
| Docs in repo | Medium — v4 pack is outside the repo |

The frontend template can be transformed. The product cannot operate until the Django architecture is implemented.
