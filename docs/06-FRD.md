**INKBASE / PRO**

Functional Requirements Document

Screen-by-screen behavior, business validations and end-to-end functional rules

| Document | Version             | Target market       | Status                                |
|----------|---------------------|---------------------|---------------------------------------|
| FRD-04   | v4.0 \| 06 Nov 2026 | United States first | Design baseline; approval gates noted |

Purpose: provide readable, testable requirements for designers, engineers, QA, product stakeholders and future studio customers. This is a product specification, not legal, tax or accounting advice.

# How to read this document

Intended reader: UI/UX designers, product analysts, developers, manual and automation testers. Focus on what each actor sees, enters, clicks and receives from a workflow.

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

# 1. Navigation and page structure

| Application            | Main navigation                                                                                                                            | Notes                                              |
|------------------------|--------------------------------------------------------------------------------------------------------------------------------------------|----------------------------------------------------|
| Studio panel           | Dashboard / Calendar / Inquiries / Clients / Projects / Artists / Forms / Invoices / Payments / Inventory / Reports / Marketing / Settings | Role-based visibility and branch selector          |
| SaaS super admin       | Overview / Tenants / Plans / Subscriptions / Connect requests / Support / Feature flags / Audit / Monitoring                               | No direct clinical/client detail access by default |
| Public + client portal | Discover studio / Portfolio / Inquiry / Booking / My appointments / Payments / Forms / Aftercare / Profile                                 | Guest or client login as needed                    |
| Kiosk                  | Check-in / Search visit / Forms / Signature / Done                                                                                         | Privacy-first short session and auto-clear         |

# 2. Screen specifications

## 2.1 AUTH-01: Login

| Property                    | Details                                                                                                                |
|-----------------------------|------------------------------------------------------------------------------------------------------------------------|
| Primary actor               | Guest                                                                                                                  |
| Inputs and displayed fields | Email, password, remember device toggle                                                                                |
| User actions                | Sign in, show/hide password, forgot password, sign up                                                                  |
| Validation and rejection    | Required, email format, nonempty password; generic error                                                               |
| Successful outcome          | If MFA enabled -\> challenge; if multi-org -\> org selector                                                            |
| Standard UX states          | Skeleton/loading; empty; inline field error; permission denied; retry; success toast; save-and-return where applicable |
| Audit / access              | Server checks tenant/branch scope and role; meaningful state transitions audited                                       |

Interaction walk-through: The user navigates to login, reviews the current context and required information, enters or selects email, password, remember device toggle, activates an allowed action (sign in, show/hide password, forgot password, sign up), receives immediate field-specific feedback on failures, and sees the confirmed resulting state. A second submission must not duplicate the action.

## 2.2 AUTH-02: Sign up

| Property                    | Details                                                                                                                |
|-----------------------------|------------------------------------------------------------------------------------------------------------------------|
| Primary actor               | Guest                                                                                                                  |
| Inputs and displayed fields | Full name, work email, password, confirm password, terms acceptance                                                    |
| User actions                | Create account, Google login (future optional)                                                                         |
| Validation and rejection    | Email unique, verified terms, password strength, privacy link                                                          |
| Successful outcome          | Verification email and pending account; no auto tenant creation until verified                                         |
| Standard UX states          | Skeleton/loading; empty; inline field error; permission denied; retry; success toast; save-and-return where applicable |
| Audit / access              | Server checks tenant/branch scope and role; meaningful state transitions audited                                       |

Interaction walk-through: The user navigates to sign up, reviews the current context and required information, enters or selects full name, work email, password, confirm password, terms acceptance, activates an allowed action (create account, google login (future optional)), receives immediate field-specific feedback on failures, and sees the confirmed resulting state. A second submission must not duplicate the action.

## 2.3 AUTH-03: Verify email

| Property                    | Details                                                                                                                |
|-----------------------------|------------------------------------------------------------------------------------------------------------------------|
| Primary actor               | Pending user                                                                                                           |
| Inputs and displayed fields | Email and signed verification token                                                                                    |
| User actions                | Resend, change email                                                                                                   |
| Validation and rejection    | Token expiry, resend cooldown, abuse limit                                                                             |
| Successful outcome          | Verified -\> organization wizard; expired -\> request new                                                              |
| Standard UX states          | Skeleton/loading; empty; inline field error; permission denied; retry; success toast; save-and-return where applicable |
| Audit / access              | Server checks tenant/branch scope and role; meaningful state transitions audited                                       |

Interaction walk-through: The user navigates to verify email, reviews the current context and required information, enters or selects email and signed verification token, activates an allowed action (resend, change email), receives immediate field-specific feedback on failures, and sees the confirmed resulting state. A second submission must not duplicate the action.

## 2.4 AUTH-04: Forgot/reset password

| Property                    | Details                                                                                                                |
|-----------------------------|------------------------------------------------------------------------------------------------------------------------|
| Primary actor               | User                                                                                                                   |
| Inputs and displayed fields | Email, token, new password, confirmation                                                                               |
| User actions                | Send reset, set password                                                                                               |
| Validation and rejection    | Generic acknowledgement, one-use token, password policy                                                                |
| Successful outcome          | Invalidate older active sessions according to security policy                                                          |
| Standard UX states          | Skeleton/loading; empty; inline field error; permission denied; retry; success toast; save-and-return where applicable |
| Audit / access              | Server checks tenant/branch scope and role; meaningful state transitions audited                                       |

Interaction walk-through: The user navigates to forgot/reset password, reviews the current context and required information, enters or selects email, token, new password, confirmation, activates an allowed action (send reset, set password), receives immediate field-specific feedback on failures, and sees the confirmed resulting state. A second submission must not duplicate the action.

## 2.5 AUTH-05: 2FA challenge

| Property                    | Details                                                                                                                |
|-----------------------------|------------------------------------------------------------------------------------------------------------------------|
| Primary actor               | User                                                                                                                   |
| Inputs and displayed fields | Authenticator TOTP or recovery code                                                                                    |
| User actions                | Verify, choose recovery                                                                                                |
| Validation and rejection    | Attempt limits, one-use recovery code                                                                                  |
| Successful outcome          | Issue authenticated session only after MFA                                                                             |
| Standard UX states          | Skeleton/loading; empty; inline field error; permission denied; retry; success toast; save-and-return where applicable |
| Audit / access              | Server checks tenant/branch scope and role; meaningful state transitions audited                                       |

Interaction walk-through: The user navigates to 2fa challenge, reviews the current context and required information, enters or selects authenticator totp or recovery code, activates an allowed action (verify, choose recovery), receives immediate field-specific feedback on failures, and sees the confirmed resulting state. A second submission must not duplicate the action.

## 2.6 ORG-01: Account / business type

| Property                    | Details                                                                                                                |
|-----------------------------|------------------------------------------------------------------------------------------------------------------------|
| Primary actor               | Verified user                                                                                                          |
| Inputs and displayed fields | Individual artist or registered business, desired studio name                                                          |
| User actions                | Continue, back                                                                                                         |
| Validation and rejection    | One required selection; type editable by owner with guardrails                                                         |
| Successful outcome          | Same tenant structure regardless of selection                                                                          |
| Standard UX states          | Skeleton/loading; empty; inline field error; permission denied; retry; success toast; save-and-return where applicable |
| Audit / access              | Server checks tenant/branch scope and role; meaningful state transitions audited                                       |

Interaction walk-through: The user navigates to account / business type, reviews the current context and required information, enters or selects individual artist or registered business, desired studio name, activates an allowed action (continue, back), receives immediate field-specific feedback on failures, and sees the confirmed resulting state. A second submission must not duplicate the action.

## 2.7 ORG-02: Business identity

| Property                    | Details                                                                                                                |
|-----------------------------|------------------------------------------------------------------------------------------------------------------------|
| Primary actor               | Owner                                                                                                                  |
| Inputs and displayed fields | Legal name, display name, contact, website, state, address                                                             |
| User actions                | Save and continue                                                                                                      |
| Validation and rejection    | Legal name separate from DBA; state and ZIP validation                                                                 |
| Successful outcome          | Draft preserved; no LLC proof required to begin a trial                                                                |
| Standard UX states          | Skeleton/loading; empty; inline field error; permission denied; retry; success toast; save-and-return where applicable |
| Audit / access              | Server checks tenant/branch scope and role; meaningful state transitions audited                                       |

Interaction walk-through: The user navigates to business identity, reviews the current context and required information, enters or selects legal name, display name, contact, website, state, address, activates an allowed action (save and continue), receives immediate field-specific feedback on failures, and sees the confirmed resulting state. A second submission must not duplicate the action.

## 2.8 ORG-03: Default branch setup

| Property                    | Details                                                                                                                |
|-----------------------------|------------------------------------------------------------------------------------------------------------------------|
| Primary actor               | Owner                                                                                                                  |
| Inputs and displayed fields | Branch name, address, timezone, hours, appointment policy                                                              |
| User actions                | Create branch                                                                                                          |
| Validation and rejection    | Unique branch within tenant, valid hours                                                                               |
| Successful outcome          | One default branch even for solo artist                                                                                |
| Standard UX states          | Skeleton/loading; empty; inline field error; permission denied; retry; success toast; save-and-return where applicable |
| Audit / access              | Server checks tenant/branch scope and role; meaningful state transitions audited                                       |

Interaction walk-through: The user navigates to default branch setup, reviews the current context and required information, enters or selects branch name, address, timezone, hours, appointment policy, activates an allowed action (create branch), receives immediate field-specific feedback on failures, and sees the confirmed resulting state. A second submission must not duplicate the action.

## 2.9 ORG-04: Choose plan

| Property                    | Details                                                                                                                |
|-----------------------------|------------------------------------------------------------------------------------------------------------------------|
| Primary actor               | Owner                                                                                                                  |
| Inputs and displayed fields | Trial/plan, seats/branches, billing email                                                                              |
| User actions                | Start trial, go to secure checkout                                                                                     |
| Validation and rejection    | Plan entitlement, eligibility, confirmed Stripe response                                                               |
| Successful outcome          | Activate entitlements from verified webhook, not success redirect                                                      |
| Standard UX states          | Skeleton/loading; empty; inline field error; permission denied; retry; success toast; save-and-return where applicable |
| Audit / access              | Server checks tenant/branch scope and role; meaningful state transitions audited                                       |

Interaction walk-through: The user navigates to choose plan, reviews the current context and required information, enters or selects trial/plan, seats/branches, billing email, activates an allowed action (start trial, go to secure checkout), receives immediate field-specific feedback on failures, and sees the confirmed resulting state. A second submission must not duplicate the action.

## 2.10 STU-01: Studio dashboard

| Property                    | Details                                                                                                                |
|-----------------------------|------------------------------------------------------------------------------------------------------------------------|
| Primary actor               | Member                                                                                                                 |
| Inputs and displayed fields | Branch selector, date filter, key metrics                                                                              |
| User actions                | New booking, new client, view queue                                                                                    |
| Validation and rejection    | Respect role and branch scope                                                                                          |
| Successful outcome          | Empty state gives setup checklist; errors do not leak tenant data                                                      |
| Standard UX states          | Skeleton/loading; empty; inline field error; permission denied; retry; success toast; save-and-return where applicable |
| Audit / access              | Server checks tenant/branch scope and role; meaningful state transitions audited                                       |

Interaction walk-through: The user navigates to studio dashboard, reviews the current context and required information, enters or selects branch selector, date filter, key metrics, activates an allowed action (new booking, new client, view queue), receives immediate field-specific feedback on failures, and sees the confirmed resulting state. A second submission must not duplicate the action.

## 2.11 STU-02: Booking calendar

| Property                    | Details                                                                                                                |
|-----------------------------|------------------------------------------------------------------------------------------------------------------------|
| Primary actor               | Receptionist/Artist                                                                                                    |
| Inputs and displayed fields | Date, artist, branch, room/station, booking status                                                                     |
| User actions                | Create, move, cancel, waitlist                                                                                         |
| Validation and rejection    | Conflict protection, DST/timezone, cancellation rules                                                                  |
| Successful outcome          | Collision shown clearly before confirmation                                                                            |
| Standard UX states          | Skeleton/loading; empty; inline field error; permission denied; retry; success toast; save-and-return where applicable |
| Audit / access              | Server checks tenant/branch scope and role; meaningful state transitions audited                                       |

Interaction walk-through: The user navigates to booking calendar, reviews the current context and required information, enters or selects date, artist, branch, room/station, booking status, activates an allowed action (create, move, cancel, waitlist), receives immediate field-specific feedback on failures, and sees the confirmed resulting state. A second submission must not duplicate the action.

## 2.12 STU-03: Booking details

| Property                    | Details                                                                                                                |
|-----------------------------|------------------------------------------------------------------------------------------------------------------------|
| Primary actor               | Authorized staff                                                                                                       |
| Inputs and displayed fields | Client, service, project, duration, artist, quote, deposit, notes                                                      |
| User actions                | Confirm, check-in, reschedule, cancel, send reminder                                                                   |
| Validation and rejection    | State-based actions; audit actions                                                                                     |
| Successful outcome          | Full timeline, payments and notifications connected                                                                    |
| Standard UX states          | Skeleton/loading; empty; inline field error; permission denied; retry; success toast; save-and-return where applicable |
| Audit / access              | Server checks tenant/branch scope and role; meaningful state transitions audited                                       |

Interaction walk-through: The user navigates to booking details, reviews the current context and required information, enters or selects client, service, project, duration, artist, quote, deposit, notes, activates an allowed action (confirm, check-in, reschedule, cancel, send reminder), receives immediate field-specific feedback on failures, and sees the confirmed resulting state. A second submission must not duplicate the action.

## 2.13 STU-04: Client record

| Property                    | Details                                                                                                                |
|-----------------------------|------------------------------------------------------------------------------------------------------------------------|
| Primary actor               | Staff                                                                                                                  |
| Inputs and displayed fields | Contact, preferences, photos permissions, projects, invoices                                                           |
| User actions                | Edit, tag, export authorized data                                                                                      |
| Validation and rejection    | Consent for sensitive media and outreach                                                                               |
| Successful outcome          | Client history scoped to organization                                                                                  |
| Standard UX states          | Skeleton/loading; empty; inline field error; permission denied; retry; success toast; save-and-return where applicable |
| Audit / access              | Server checks tenant/branch scope and role; meaningful state transitions audited                                       |

Interaction walk-through: The user navigates to client record, reviews the current context and required information, enters or selects contact, preferences, photos permissions, projects, invoices, activates an allowed action (edit, tag, export authorized data), receives immediate field-specific feedback on failures, and sees the confirmed resulting state. A second submission must not duplicate the action.

## 2.14 STU-05: Invoice builder

| Property                    | Details                                                                                                                |
|-----------------------------|------------------------------------------------------------------------------------------------------------------------|
| Primary actor               | Finance/Owner                                                                                                          |
| Inputs and displayed fields | Customer, line items, quantity, rate, tax profiles, discounts, due date                                                |
| User actions                | Save draft, preview, issue, send                                                                                       |
| Validation and rejection    | Currency precision, no negative quantity, valid tax profile                                                            |
| Successful outcome          | Snapshot taxes at issue; due balance recalculated after verified payments                                              |
| Standard UX states          | Skeleton/loading; empty; inline field error; permission denied; retry; success toast; save-and-return where applicable |
| Audit / access              | Server checks tenant/branch scope and role; meaningful state transitions audited                                       |

Interaction walk-through: The user navigates to invoice builder, reviews the current context and required information, enters or selects customer, line items, quantity, rate, tax profiles, discounts, due date, activates an allowed action (save draft, preview, issue, send), receives immediate field-specific feedback on failures, and sees the confirmed resulting state. A second submission must not duplicate the action.

## 2.15 STU-06: Take payment

| Property                    | Details                                                                                                                |
|-----------------------------|------------------------------------------------------------------------------------------------------------------------|
| Primary actor               | Cashier/Finance                                                                                                        |
| Inputs and displayed fields | Invoice, amount, tender type, reference, cash received, bank evidence                                                  |
| User actions                | Record cash, mark bank pending, Stripe checkout                                                                        |
| Validation and rejection    | Amount \<= remaining unless credit handling, permissions                                                               |
| Successful outcome          | Cash receipt immediate; bank pending until verified; card via provider                                                 |
| Standard UX states          | Skeleton/loading; empty; inline field error; permission denied; retry; success toast; save-and-return where applicable |
| Audit / access              | Server checks tenant/branch scope and role; meaningful state transitions audited                                       |

Interaction walk-through: The user navigates to take payment, reviews the current context and required information, enters or selects invoice, amount, tender type, reference, cash received, bank evidence, activates an allowed action (record cash, mark bank pending, stripe checkout), receives immediate field-specific feedback on failures, and sees the confirmed resulting state. A second submission must not duplicate the action.

## 2.16 STU-07: Tax settings

| Property                    | Details                                                                                                                |
|-----------------------------|------------------------------------------------------------------------------------------------------------------------|
| Primary actor               | Owner/Finance admin                                                                                                    |
| Inputs and displayed fields | Name, state/jurisdiction, rate, inclusive flag, effective dates, exemption                                             |
| User actions                | Add tax, publish version, archive                                                                                      |
| Validation and rejection    | No overlapping conflicting rates, effective date logic                                                                 |
| Successful outcome          | Display explicit admin responsibility; stored invoice snapshots immutable                                              |
| Standard UX states          | Skeleton/loading; empty; inline field error; permission denied; retry; success toast; save-and-return where applicable |
| Audit / access              | Server checks tenant/branch scope and role; meaningful state transitions audited                                       |

Interaction walk-through: The user navigates to tax settings, reviews the current context and required information, enters or selects name, state/jurisdiction, rate, inclusive flag, effective dates, exemption, activates an allowed action (add tax, publish version, archive), receives immediate field-specific feedback on failures, and sees the confirmed resulting state. A second submission must not duplicate the action.

## 2.17 STU-08: Inventory

| Property                    | Details                                                                                                                |
|-----------------------------|------------------------------------------------------------------------------------------------------------------------|
| Primary actor               | Inventory manager                                                                                                      |
| Inputs and displayed fields | SKU, lot, expiry, units, reorder limit, branch                                                                         |
| User actions                | Receive, consume, transfer, adjust                                                                                     |
| Validation and rejection    | No negative stock without controlled exception                                                                         |
| Successful outcome          | Transaction history records actor, branch, reason                                                                      |
| Standard UX states          | Skeleton/loading; empty; inline field error; permission denied; retry; success toast; save-and-return where applicable |
| Audit / access              | Server checks tenant/branch scope and role; meaningful state transitions audited                                       |

Interaction walk-through: The user navigates to inventory, reviews the current context and required information, enters or selects sku, lot, expiry, units, reorder limit, branch, activates an allowed action (receive, consume, transfer, adjust), receives immediate field-specific feedback on failures, and sees the confirmed resulting state. A second submission must not duplicate the action.

## 2.18 STU-09: Email domain settings

| Property                    | Details                                                                                                                |
|-----------------------------|------------------------------------------------------------------------------------------------------------------------|
| Primary actor               | Owner/Admin                                                                                                            |
| Inputs and displayed fields | Domain, From address, Reply-to, DNS TXT/CNAME values                                                                   |
| User actions                | Verify, test email, fallback                                                                                           |
| Validation and rejection    | Proof of domain control, verified status                                                                               |
| Successful outcome          | Fallback sender used if custom domain not verified                                                                     |
| Standard UX states          | Skeleton/loading; empty; inline field error; permission denied; retry; success toast; save-and-return where applicable |
| Audit / access              | Server checks tenant/branch scope and role; meaningful state transitions audited                                       |

Interaction walk-through: The user navigates to email domain settings, reviews the current context and required information, enters or selects domain, from address, reply-to, dns txt/cname values, activates an allowed action (verify, test email, fallback), receives immediate field-specific feedback on failures, and sees the confirmed resulting state. A second submission must not duplicate the action.

## 2.19 STU-10: Automation builder

| Property                    | Details                                                                                                                |
|-----------------------------|------------------------------------------------------------------------------------------------------------------------|
| Primary actor               | Owner/Admin                                                                                                            |
| Inputs and displayed fields | Event, conditions, delay, template, channel, stop condition                                                            |
| User actions                | Save draft, test, enable, pause                                                                                        |
| Validation and rejection    | Consent and event schema validation                                                                                    |
| Successful outcome          | Booking cancellations suppress future reminders                                                                        |
| Standard UX states          | Skeleton/loading; empty; inline field error; permission denied; retry; success toast; save-and-return where applicable |
| Audit / access              | Server checks tenant/branch scope and role; meaningful state transitions audited                                       |

Interaction walk-through: The user navigates to automation builder, reviews the current context and required information, enters or selects event, conditions, delay, template, channel, stop condition, activates an allowed action (save draft, test, enable, pause), receives immediate field-specific feedback on failures, and sees the confirmed resulting state. A second submission must not duplicate the action.

## 2.20 STU-11: Portfolio editor

| Property                    | Details                                                                                                                |
|-----------------------------|------------------------------------------------------------------------------------------------------------------------|
| Primary actor               | Owner/Artist                                                                                                           |
| Inputs and displayed fields | Title, gallery, cover, consent, categories, bio, social links                                                          |
| User actions                | Publish/unpublish, preview, embed code                                                                                 |
| Validation and rejection    | Only approved public media and links                                                                                   |
| Successful outcome          | Client sees branded studio page from Instagram or website                                                              |
| Standard UX states          | Skeleton/loading; empty; inline field error; permission denied; retry; success toast; save-and-return where applicable |
| Audit / access              | Server checks tenant/branch scope and role; meaningful state transitions audited                                       |

Interaction walk-through: The user navigates to portfolio editor, reviews the current context and required information, enters or selects title, gallery, cover, consent, categories, bio, social links, activates an allowed action (publish/unpublish, preview, embed code), receives immediate field-specific feedback on failures, and sees the confirmed resulting state. A second submission must not duplicate the action.

## 2.21 STU-12: Connect Stripe

| Property                    | Details                                                                                                                |
|-----------------------------|------------------------------------------------------------------------------------------------------------------------|
| Primary actor               | Owner                                                                                                                  |
| Inputs and displayed fields | Business identity summary, onboarding status, capabilities                                                             |
| User actions                | Request connection, start Stripe onboarding, refresh status                                                            |
| Validation and rejection    | Stripe returns status; platform cannot override KYC                                                                    |
| Successful outcome          | Admin sees minimal integration status not raw bank credentials                                                         |
| Standard UX states          | Skeleton/loading; empty; inline field error; permission denied; retry; success toast; save-and-return where applicable |
| Audit / access              | Server checks tenant/branch scope and role; meaningful state transitions audited                                       |

Interaction walk-through: The user navigates to connect stripe, reviews the current context and required information, enters or selects business identity summary, onboarding status, capabilities, activates an allowed action (request connection, start stripe onboarding, refresh status), receives immediate field-specific feedback on failures, and sees the confirmed resulting state. A second submission must not duplicate the action.

## 2.22 STU-13: Forms and consent

| Property                    | Details                                                                                                                |
|-----------------------------|------------------------------------------------------------------------------------------------------------------------|
| Primary actor               | Owner/Staff                                                                                                            |
| Inputs and displayed fields | Template fields, consent text, signer, version, timestamp                                                              |
| User actions                | Publish form, send link, capture signature                                                                             |
| Validation and rejection    | Mandatory responses, version history                                                                                   |
| Successful outcome          | Signed copy immutable, downloadable by authorized users                                                                |
| Standard UX states          | Skeleton/loading; empty; inline field error; permission denied; retry; success toast; save-and-return where applicable |
| Audit / access              | Server checks tenant/branch scope and role; meaningful state transitions audited                                       |

Interaction walk-through: The user navigates to forms and consent, reviews the current context and required information, enters or selects template fields, consent text, signer, version, timestamp, activates an allowed action (publish form, send link, capture signature), receives immediate field-specific feedback on failures, and sees the confirmed resulting state. A second submission must not duplicate the action.

## 2.23 STU-14: Project workspace

| Property                    | Details                                                                                                                |
|-----------------------------|------------------------------------------------------------------------------------------------------------------------|
| Primary actor               | Artist/Owner                                                                                                           |
| Inputs and displayed fields | Client, style, size, milestones, artwork, sessions, estimate                                                           |
| User actions                | Add session, version design, request approval                                                                          |
| Validation and rejection    | Client access only to designated shared materials                                                                      |
| Successful outcome          | Progress history survives reschedules and staff changes                                                                |
| Standard UX states          | Skeleton/loading; empty; inline field error; permission denied; retry; success toast; save-and-return where applicable |
| Audit / access              | Server checks tenant/branch scope and role; meaningful state transitions audited                                       |

Interaction walk-through: The user navigates to project workspace, reviews the current context and required information, enters or selects client, style, size, milestones, artwork, sessions, estimate, activates an allowed action (add session, version design, request approval), receives immediate field-specific feedback on failures, and sees the confirmed resulting state. A second submission must not duplicate the action.

## 2.24 STU-15: Reports

| Property                    | Details                                                                                                                |
|-----------------------------|------------------------------------------------------------------------------------------------------------------------|
| Primary actor               | Owner/Finance                                                                                                          |
| Inputs and displayed fields | Date range, branch, service, staff, status                                                                             |
| User actions                | Filter, compare, export                                                                                                |
| Validation and rejection    | Role-scoped financial visibility                                                                                       |
| Successful outcome          | Reconciled vs pending clearly differentiated                                                                           |
| Standard UX states          | Skeleton/loading; empty; inline field error; permission denied; retry; success toast; save-and-return where applicable |
| Audit / access              | Server checks tenant/branch scope and role; meaningful state transitions audited                                       |

Interaction walk-through: The user navigates to reports, reviews the current context and required information, enters or selects date range, branch, service, staff, status, activates an allowed action (filter, compare, export), receives immediate field-specific feedback on failures, and sees the confirmed resulting state. A second submission must not duplicate the action.

## 2.25 STU-16: Settings hub

| Property                    | Details                                                                                                                |
|-----------------------------|------------------------------------------------------------------------------------------------------------------------|
| Primary actor               | Owner/Admin                                                                                                            |
| Inputs and displayed fields | Branding, hours, payments, taxes, policies, languages                                                                  |
| User actions                | Save, test settings, revert unsaved                                                                                    |
| Validation and rejection    | Permissions, validation, audit trail                                                                                   |
| Successful outcome          | Every configurable business policy has owner and effective scope                                                       |
| Standard UX states          | Skeleton/loading; empty; inline field error; permission denied; retry; success toast; save-and-return where applicable |
| Audit / access              | Server checks tenant/branch scope and role; meaningful state transitions audited                                       |

Interaction walk-through: The user navigates to settings hub, reviews the current context and required information, enters or selects branding, hours, payments, taxes, policies, languages, activates an allowed action (save, test settings, revert unsaved), receives immediate field-specific feedback on failures, and sees the confirmed resulting state. A second submission must not duplicate the action.

## 2.26 PUB-01: Public profile

| Property                    | Details                                                                                                                |
|-----------------------------|------------------------------------------------------------------------------------------------------------------------|
| Primary actor               | Guest                                                                                                                  |
| Inputs and displayed fields | Studio identity, gallery, artists, location, services                                                                  |
| User actions                | Book now, inquire, view artist                                                                                         |
| Validation and rejection    | Private information excluded                                                                                           |
| Successful outcome          | Works on mobile and social link-in-bio                                                                                 |
| Standard UX states          | Skeleton/loading; empty; inline field error; permission denied; retry; success toast; save-and-return where applicable |
| Audit / access              | Server checks tenant/branch scope and role; meaningful state transitions audited                                       |

Interaction walk-through: The user navigates to public profile, reviews the current context and required information, enters or selects studio identity, gallery, artists, location, services, activates an allowed action (book now, inquire, view artist), receives immediate field-specific feedback on failures, and sees the confirmed resulting state. A second submission must not duplicate the action.

## 2.27 PUB-02: Booking flow

| Property                    | Details                                                                                                                |
|-----------------------------|------------------------------------------------------------------------------------------------------------------------|
| Primary actor               | Guest/Client                                                                                                           |
| Inputs and displayed fields | Artist, service, branch, date/time, contact, notes                                                                     |
| User actions                | Hold slot, continue, deposit, confirm                                                                                  |
| Validation and rejection    | Age/consent prerequisites, current availability                                                                        |
| Successful outcome          | Confirmation after payment or permitted deposit-free rule                                                              |
| Standard UX states          | Skeleton/loading; empty; inline field error; permission denied; retry; success toast; save-and-return where applicable |
| Audit / access              | Server checks tenant/branch scope and role; meaningful state transitions audited                                       |

Interaction walk-through: The user navigates to booking flow, reviews the current context and required information, enters or selects artist, service, branch, date/time, contact, notes, activates an allowed action (hold slot, continue, deposit, confirm), receives immediate field-specific feedback on failures, and sees the confirmed resulting state. A second submission must not duplicate the action.

## 2.28 CLI-01: Client portal

| Property                    | Details                                                                                                                |
|-----------------------------|------------------------------------------------------------------------------------------------------------------------|
| Primary actor               | Client                                                                                                                 |
| Inputs and displayed fields | Upcoming visits, project, invoices, forms, aftercare                                                                   |
| User actions                | Reschedule if allowed, pay, sign, message                                                                              |
| Validation and rejection    | Verified ownership of record                                                                                           |
| Successful outcome          | Customer can track every stage and download own receipts                                                               |
| Standard UX states          | Skeleton/loading; empty; inline field error; permission denied; retry; success toast; save-and-return where applicable |
| Audit / access              | Server checks tenant/branch scope and role; meaningful state transitions audited                                       |

Interaction walk-through: The user navigates to client portal, reviews the current context and required information, enters or selects upcoming visits, project, invoices, forms, aftercare, activates an allowed action (reschedule if allowed, pay, sign, message), receives immediate field-specific feedback on failures, and sees the confirmed resulting state. A second submission must not duplicate the action.

## 2.29 KIO-01: Check-in kiosk

| Property                    | Details                                                                                                                |
|-----------------------------|------------------------------------------------------------------------------------------------------------------------|
| Primary actor               | Walk-in/Client                                                                                                         |
| Inputs and displayed fields | Booking reference/QR, contact, forms                                                                                   |
| User actions                | Find visit, sign consent, check in                                                                                     |
| Validation and rejection    | Short session TTL, kiosk data cleared                                                                                  |
| Successful outcome          | Client cannot access another client’s details                                                                          |
| Standard UX states          | Skeleton/loading; empty; inline field error; permission denied; retry; success toast; save-and-return where applicable |
| Audit / access              | Server checks tenant/branch scope and role; meaningful state transitions audited                                       |

Interaction walk-through: The user navigates to check-in kiosk, reviews the current context and required information, enters or selects booking reference/qr, contact, forms, activates an allowed action (find visit, sign consent, check in), receives immediate field-specific feedback on failures, and sees the confirmed resulting state. A second submission must not duplicate the action.

## 2.30 ADM-01: Platform admin

| Property                    | Details                                                                                                                |
|-----------------------------|------------------------------------------------------------------------------------------------------------------------|
| Primary actor               | Platform admin                                                                                                         |
| Inputs and displayed fields | Tenant, plan, subscription, support flags                                                                              |
| User actions                | Review, restrict, adjust entitlements                                                                                  |
| Validation and rejection    | Every privileged action reason + audit                                                                                 |
| Successful outcome          | Studio confidential data hidden by default                                                                             |
| Standard UX states          | Skeleton/loading; empty; inline field error; permission denied; retry; success toast; save-and-return where applicable |
| Audit / access              | Server checks tenant/branch scope and role; meaningful state transitions audited                                       |

Interaction walk-through: The user navigates to platform admin, reviews the current context and required information, enters or selects tenant, plan, subscription, support flags, activates an allowed action (review, restrict, adjust entitlements), receives immediate field-specific feedback on failures, and sees the confirmed resulting state. A second submission must not duplicate the action.

## 2.31 ADM-02: Stripe account queue

| Property                    | Details                                                                                                                |
|-----------------------------|------------------------------------------------------------------------------------------------------------------------|
| Primary actor               | Platform finance admin                                                                                                 |
| Inputs and displayed fields | Studio request, provider capability, status                                                                            |
| User actions                | Approve workflow, send remediation, review history                                                                     |
| Validation and rejection    | No secret capture, provider status authoritative                                                                       |
| Successful outcome          | Studio onboarding status visible to owner                                                                              |
| Standard UX states          | Skeleton/loading; empty; inline field error; permission denied; retry; success toast; save-and-return where applicable |
| Audit / access              | Server checks tenant/branch scope and role; meaningful state transitions audited                                       |

Interaction walk-through: The user navigates to stripe account queue, reviews the current context and required information, enters or selects studio request, provider capability, status, activates an allowed action (approve workflow, send remediation, review history), receives immediate field-specific feedback on failures, and sees the confirmed resulting state. A second submission must not duplicate the action.

# 3. Functional requirements catalogue

## IAM: Identity, Login & Access

Goal: Login, signup, email verification, password reset, 2FA, member invites and permission-scoped access.

| Req ID    | Detailed behavior                                                                                                                                                                                                                                                                   | Verification                                                                                                                                                                      |
|-----------|-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| FR-IAM-01 | The platform shall provide the identity, login & access workflow described as: Login, signup, email verification, password reset, 2FA, member invites and permission-scoped access. Every create action validates required inputs and prevents unauthorized or cross-tenant access. | A role permitted for identity, login & access can complete the primary workflow; a forbidden role receives 403; the resulting record is visible only to the correct organization. |
| FR-IAM-02 | The interface shall expose the following user-facing surfaces: Login / Create account / Verify email / Reset password / Sessions / Role editor. Each screen includes loading, empty, validation, success and recoverable error states.                                              | Each screen offers clearly labeled actions and a way back; invalid input identifies the field; submitting twice cannot duplicate a financial or booking record.                   |
| FR-IAM-03 | The service shall implement rule-driven validation for these high-risk scenarios: Email or password incorrect; expired link; locked user; wrong organization; MFA recovery. Transitions write actor, tenant, timestamp and reason when material.                                    | QA reproduces each listed exception and observes a safe, explainable response with no data leakage or invalid transaction state.                                                  |

Screen responsibility: Login / Create account / Verify email / Reset password / Sessions / Role editor.

Negative / edge-case coverage: Email or password incorrect; expired link; locked user; wrong organization; MFA recovery.

## ORG: Organizations & Branches

Goal: Solo owner or LLC tenant, default branch, multiple branches, business metadata, hours, staff and billing identity.

| Req ID    | Detailed behavior                                                                                                                                                                                                                                                                                 | Verification                                                                                                                                                                      |
|-----------|---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| FR-ORG-01 | The platform shall provide the organizations & branches workflow described as: Solo owner or LLC tenant, default branch, multiple branches, business metadata, hours, staff and billing identity. Every create action validates required inputs and prevents unauthorized or cross-tenant access. | A role permitted for organizations & branches can complete the primary workflow; a forbidden role receives 403; the resulting record is visible only to the correct organization. |
| FR-ORG-02 | The interface shall expose the following user-facing surfaces: Onboarding wizard / Organization profile / Branch list / Branch editor. Each screen includes loading, empty, validation, success and recoverable error states.                                                                     | Each screen offers clearly labeled actions and a way back; invalid input identifies the field; submitting twice cannot duplicate a financial or booking record.                   |
| FR-ORG-03 | The service shall implement rule-driven validation for these high-risk scenarios: Duplicate slug; timezone changes; inactive branch; insufficient role. Transitions write actor, tenant, timestamp and reason when material.                                                                      | QA reproduces each listed exception and observes a safe, explainable response with no data leakage or invalid transaction state.                                                  |

Screen responsibility: Onboarding wizard / Organization profile / Branch list / Branch editor.

Negative / edge-case coverage: Duplicate slug; timezone changes; inactive branch; insufficient role.

## SET: Studio Settings & Branding

Goal: Logo, brand colors, invoice sequence, policies, public page settings, tax defaults, timezone, sender profile.

| Req ID    | Detailed behavior                                                                                                                                                                                                                                                                              | Verification                                                                                                                                                                        |
|-----------|------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| FR-SET-01 | The platform shall provide the studio settings & branding workflow described as: Logo, brand colors, invoice sequence, policies, public page settings, tax defaults, timezone, sender profile. Every create action validates required inputs and prevents unauthorized or cross-tenant access. | A role permitted for studio settings & branding can complete the primary workflow; a forbidden role receives 403; the resulting record is visible only to the correct organization. |
| FR-SET-02 | The interface shall expose the following user-facing surfaces: Settings hub / Branding / Policies / Taxes / Emails / Preferences. Each screen includes loading, empty, validation, success and recoverable error states.                                                                       | Each screen offers clearly labeled actions and a way back; invalid input identifies the field; submitting twice cannot duplicate a financial or booking record.                     |
| FR-SET-03 | The service shall implement rule-driven validation for these high-risk scenarios: Invalid DNS; oversized assets; tax conflict; unsaved draft. Transitions write actor, tenant, timestamp and reason when material.                                                                             | QA reproduces each listed exception and observes a safe, explainable response with no data leakage or invalid transaction state.                                                    |

Screen responsibility: Settings hub / Branding / Policies / Taxes / Emails / Preferences.

Negative / edge-case coverage: Invalid DNS; oversized assets; tax conflict; unsaved draft.

## STA: Artists & Staff

Goal: Staff invitations, artist portfolio, availability, leave, multiple branch assignments, commissions and guest access.

| Req ID    | Detailed behavior                                                                                                                                                                                                                                                                          | Verification                                                                                                                                                             |
|-----------|--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|--------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| FR-STA-01 | The platform shall provide the artists & staff workflow described as: Staff invitations, artist portfolio, availability, leave, multiple branch assignments, commissions and guest access. Every create action validates required inputs and prevents unauthorized or cross-tenant access. | A role permitted for artists & staff can complete the primary workflow; a forbidden role receives 403; the resulting record is visible only to the correct organization. |
| FR-STA-02 | The interface shall expose the following user-facing surfaces: Team list / Invite staff / Artist profile / Shifts / Leave / Commissions. Each screen includes loading, empty, validation, success and recoverable error states.                                                            | Each screen offers clearly labeled actions and a way back; invalid input identifies the field; submitting twice cannot duplicate a financial or booking record.          |
| FR-STA-03 | The service shall implement rule-driven validation for these high-risk scenarios: Expired invite; user in multiple tenants; artist unavailable. Transitions write actor, tenant, timestamp and reason when material.                                                                       | QA reproduces each listed exception and observes a safe, explainable response with no data leakage or invalid transaction state.                                         |

Screen responsibility: Team list / Invite staff / Artist profile / Shifts / Leave / Commissions.

Negative / edge-case coverage: Expired invite; user in multiple tenants; artist unavailable.

## CAT: Services, Estimates & Pricing

Goal: Fixed/hourly/session-based tattoo services, service durations, deposits, quotes, amendments and price history.

| Req ID    | Detailed behavior                                                                                                                                                                                                                                                                                  | Verification                                                                                                                                                                           |
|-----------|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| FR-CAT-01 | The platform shall provide the services, estimates & pricing workflow described as: Fixed/hourly/session-based tattoo services, service durations, deposits, quotes, amendments and price history. Every create action validates required inputs and prevents unauthorized or cross-tenant access. | A role permitted for services, estimates & pricing can complete the primary workflow; a forbidden role receives 403; the resulting record is visible only to the correct organization. |
| FR-CAT-02 | The interface shall expose the following user-facing surfaces: Catalog / Service editor / Quote builder / Price rule editor. Each screen includes loading, empty, validation, success and recoverable error states.                                                                                | Each screen offers clearly labeled actions and a way back; invalid input identifies the field; submitting twice cannot duplicate a financial or booking record.                        |
| FR-CAT-03 | The service shall implement rule-driven validation for these high-risk scenarios: Negative price; expired quote; quote changed after acceptance. Transitions write actor, tenant, timestamp and reason when material.                                                                              | QA reproduces each listed exception and observes a safe, explainable response with no data leakage or invalid transaction state.                                                       |

Screen responsibility: Catalog / Service editor / Quote builder / Price rule editor.

Negative / edge-case coverage: Negative price; expired quote; quote changed after acceptance.

## WEB: Public Portfolio & Booking Embeds

Goal: Public studio URL, galleries, artist profiles, SEO, Instagram deep links, secure embed widget.

| Req ID    | Detailed behavior                                                                                                                                                                                                                                                                      | Verification                                                                                                                                                                               |
|-----------|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| FR-WEB-01 | The platform shall provide the public portfolio & booking embeds workflow described as: Public studio URL, galleries, artist profiles, SEO, Instagram deep links, secure embed widget. Every create action validates required inputs and prevents unauthorized or cross-tenant access. | A role permitted for public portfolio & booking embeds can complete the primary workflow; a forbidden role receives 403; the resulting record is visible only to the correct organization. |
| FR-WEB-02 | The interface shall expose the following user-facing surfaces: Public studio page / Portfolio editor / Widget generator / Custom URL. Each screen includes loading, empty, validation, success and recoverable error states.                                                           | Each screen offers clearly labeled actions and a way back; invalid input identifies the field; submitting twice cannot duplicate a financial or booking record.                            |
| FR-WEB-03 | The service shall implement rule-driven validation for these high-risk scenarios: Unpublished portfolio; private photo; third-party iframe restriction. Transitions write actor, tenant, timestamp and reason when material.                                                           | QA reproduces each listed exception and observes a safe, explainable response with no data leakage or invalid transaction state.                                                           |

Screen responsibility: Public studio page / Portfolio editor / Widget generator / Custom URL.

Negative / edge-case coverage: Unpublished portfolio; private photo; third-party iframe restriction.

## LEAD: Inquiries & Consultations

Goal: Reference images, tattoo style/size/placement, estimated budget, consultation slots, pipeline stages.

| Req ID     | Detailed behavior                                                                                                                                                                                                                                                                     | Verification                                                                                                                                                                       |
|------------|---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| FR-LEAD-01 | The platform shall provide the inquiries & consultations workflow described as: Reference images, tattoo style/size/placement, estimated budget, consultation slots, pipeline stages. Every create action validates required inputs and prevents unauthorized or cross-tenant access. | A role permitted for inquiries & consultations can complete the primary workflow; a forbidden role receives 403; the resulting record is visible only to the correct organization. |
| FR-LEAD-02 | The interface shall expose the following user-facing surfaces: Inquiry form / Leads board / Consultation detail / Quote proposal. Each screen includes loading, empty, validation, success and recoverable error states.                                                              | Each screen offers clearly labeled actions and a way back; invalid input identifies the field; submitting twice cannot duplicate a financial or booking record.                    |
| FR-LEAD-03 | The service shall implement rule-driven validation for these high-risk scenarios: Spam, incomplete inquiry, duplicate leads, unanswered inquiry. Transitions write actor, tenant, timestamp and reason when material.                                                                 | QA reproduces each listed exception and observes a safe, explainable response with no data leakage or invalid transaction state.                                                   |

Screen responsibility: Inquiry form / Leads board / Consultation detail / Quote proposal.

Negative / edge-case coverage: Spam, incomplete inquiry, duplicate leads, unanswered inquiry.

## BKG: Scheduling & Booking

Goal: Real-time availability, branch/artist/resource collision checks, slot holds, deposits, waitlist, cancellations.

| Req ID    | Detailed behavior                                                                                                                                                                                                                                                                          | Verification                                                                                                                                                                  |
|-----------|--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| FR-BKG-01 | The platform shall provide the scheduling & booking workflow described as: Real-time availability, branch/artist/resource collision checks, slot holds, deposits, waitlist, cancellations. Every create action validates required inputs and prevents unauthorized or cross-tenant access. | A role permitted for scheduling & booking can complete the primary workflow; a forbidden role receives 403; the resulting record is visible only to the correct organization. |
| FR-BKG-02 | The interface shall expose the following user-facing surfaces: Booking calendar / Booking editor / Availability rules / Waitlist / Client booking. Each screen includes loading, empty, validation, success and recoverable error states.                                                  | Each screen offers clearly labeled actions and a way back; invalid input identifies the field; submitting twice cannot duplicate a financial or booking record.               |
| FR-BKG-03 | The service shall implement rule-driven validation for these high-risk scenarios: Double booking; stale hold; time zone/DST; cancellation fee. Transitions write actor, tenant, timestamp and reason when material.                                                                        | QA reproduces each listed exception and observes a safe, explainable response with no data leakage or invalid transaction state.                                              |

Screen responsibility: Booking calendar / Booking editor / Availability rules / Waitlist / Client booking.

Negative / edge-case coverage: Double booking; stale hold; time zone/DST; cancellation fee.

## CRM: Client CRM

Goal: Tenant-isolated clients, tags, communication consents, history, duplicate detection and notes.

| Req ID    | Detailed behavior                                                                                                                                                                                                                                               | Verification                                                                                                                                                        |
|-----------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|---------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| FR-CRM-01 | The platform shall provide the client crm workflow described as: Tenant-isolated clients, tags, communication consents, history, duplicate detection and notes. Every create action validates required inputs and prevents unauthorized or cross-tenant access. | A role permitted for client crm can complete the primary workflow; a forbidden role receives 403; the resulting record is visible only to the correct organization. |
| FR-CRM-02 | The interface shall expose the following user-facing surfaces: Client list / Client detail / Visit timeline / Preferences. Each screen includes loading, empty, validation, success and recoverable error states.                                               | Each screen offers clearly labeled actions and a way back; invalid input identifies the field; submitting twice cannot duplicate a financial or booking record.     |
| FR-CRM-03 | The service shall implement rule-driven validation for these high-risk scenarios: Similar names; revoked marketing consent; export request. Transitions write actor, tenant, timestamp and reason when material.                                                | QA reproduces each listed exception and observes a safe, explainable response with no data leakage or invalid transaction state.                                    |

Screen responsibility: Client list / Client detail / Visit timeline / Preferences.

Negative / edge-case coverage: Similar names; revoked marketing consent; export request.

## PRJ: Tattoo Project & Session Planner

Goal: Multi-session sleeve projects, design brief, estimated hours, milestones, budgets and linked bookings.

| Req ID    | Detailed behavior                                                                                                                                                                                                                                                                             | Verification                                                                                                                                                                              |
|-----------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| FR-PRJ-01 | The platform shall provide the tattoo project & session planner workflow described as: Multi-session sleeve projects, design brief, estimated hours, milestones, budgets and linked bookings. Every create action validates required inputs and prevents unauthorized or cross-tenant access. | A role permitted for tattoo project & session planner can complete the primary workflow; a forbidden role receives 403; the resulting record is visible only to the correct organization. |
| FR-PRJ-02 | The interface shall expose the following user-facing surfaces: Project list / Project workspace / Timeline / Progress gallery. Each screen includes loading, empty, validation, success and recoverable error states.                                                                         | Each screen offers clearly labeled actions and a way back; invalid input identifies the field; submitting twice cannot duplicate a financial or booking record.                           |
| FR-PRJ-03 | The service shall implement rule-driven validation for these high-risk scenarios: Session moved branches; budget overrun; transferred artist. Transitions write actor, tenant, timestamp and reason when material.                                                                            | QA reproduces each listed exception and observes a safe, explainable response with no data leakage or invalid transaction state.                                                          |

Screen responsibility: Project list / Project workspace / Timeline / Progress gallery.

Negative / edge-case coverage: Session moved branches; budget overrun; transferred artist.

## DSN: Design Review & Approval

Goal: Artwork versions, comments, watermarks, approval timestamp and revision history.

| Req ID    | Detailed behavior                                                                                                                                                                                                                                               | Verification                                                                                                                                                                      |
|-----------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| FR-DSN-01 | The platform shall provide the design review & approval workflow described as: Artwork versions, comments, watermarks, approval timestamp and revision history. Every create action validates required inputs and prevents unauthorized or cross-tenant access. | A role permitted for design review & approval can complete the primary workflow; a forbidden role receives 403; the resulting record is visible only to the correct organization. |
| FR-DSN-02 | The interface shall expose the following user-facing surfaces: Design room / Version viewer / Approval dialogue. Each screen includes loading, empty, validation, success and recoverable error states.                                                         | Each screen offers clearly labeled actions and a way back; invalid input identifies the field; submitting twice cannot duplicate a financial or booking record.                   |
| FR-DSN-03 | The service shall implement rule-driven validation for these high-risk scenarios: Outdated version approved; download restricted; rejected revision. Transitions write actor, tenant, timestamp and reason when material.                                       | QA reproduces each listed exception and observes a safe, explainable response with no data leakage or invalid transaction state.                                                  |

Screen responsibility: Design room / Version viewer / Approval dialogue.

Negative / edge-case coverage: Outdated version approved; download restricted; rejected revision.

## FRM: Forms, Consent & Verification

Goal: Form builder, conditional questions, consent versioning, signature, minor/guardian gating.

| Req ID    | Detailed behavior                                                                                                                                                                                                                                                              | Verification                                                                                                                                                                           |
|-----------|--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| FR-FRM-01 | The platform shall provide the forms, consent & verification workflow described as: Form builder, conditional questions, consent versioning, signature, minor/guardian gating. Every create action validates required inputs and prevents unauthorized or cross-tenant access. | A role permitted for forms, consent & verification can complete the primary workflow; a forbidden role receives 403; the resulting record is visible only to the correct organization. |
| FR-FRM-02 | The interface shall expose the following user-facing surfaces: Form template editor / Client form / Signature screen / Consent viewer. Each screen includes loading, empty, validation, success and recoverable error states.                                                  | Each screen offers clearly labeled actions and a way back; invalid input identifies the field; submitting twice cannot duplicate a financial or booking record.                        |
| FR-FRM-03 | The service shall implement rule-driven validation for these high-risk scenarios: Consent revoked; missing signature; minor policy; expired form. Transitions write actor, tenant, timestamp and reason when material.                                                         | QA reproduces each listed exception and observes a safe, explainable response with no data leakage or invalid transaction state.                                                       |

Screen responsibility: Form template editor / Client form / Signature screen / Consent viewer.

Negative / edge-case coverage: Consent revoked; missing signature; minor policy; expired form.

## OPS: Reception, Kiosk & Sessions

Goal: Walk-in intake, QR check-in, queue, workstation, session start/stop, checkout handoff.

| Req ID    | Detailed behavior                                                                                                                                                                                                                                                        | Verification                                                                                                                                                                         |
|-----------|--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| FR-OPS-01 | The platform shall provide the reception, kiosk & sessions workflow described as: Walk-in intake, QR check-in, queue, workstation, session start/stop, checkout handoff. Every create action validates required inputs and prevents unauthorized or cross-tenant access. | A role permitted for reception, kiosk & sessions can complete the primary workflow; a forbidden role receives 403; the resulting record is visible only to the correct organization. |
| FR-OPS-02 | The interface shall expose the following user-facing surfaces: Front desk board / Kiosk / Session detail / Station board. Each screen includes loading, empty, validation, success and recoverable error states.                                                         | Each screen offers clearly labeled actions and a way back; invalid input identifies the field; submitting twice cannot duplicate a financial or booking record.                      |
| FR-OPS-03 | The service shall implement rule-driven validation for these high-risk scenarios: Offline kiosk; missed check-in; session overlap; kiosk privacy. Transitions write actor, tenant, timestamp and reason when material.                                                   | QA reproduces each listed exception and observes a safe, explainable response with no data leakage or invalid transaction state.                                                     |

Screen responsibility: Front desk board / Kiosk / Session detail / Station board.

Negative / edge-case coverage: Offline kiosk; missed check-in; session overlap; kiosk privacy.

## INV: Invoices & Quotes

Goal: Draft/issue invoices, service items, custom taxes, discounts, deposit application, credit notes, PDF/email.

| Req ID    | Detailed behavior                                                                                                                                                                                                                                                                   | Verification                                                                                                                                                               |
|-----------|-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| FR-INV-01 | The platform shall provide the invoices & quotes workflow described as: Draft/issue invoices, service items, custom taxes, discounts, deposit application, credit notes, PDF/email. Every create action validates required inputs and prevents unauthorized or cross-tenant access. | A role permitted for invoices & quotes can complete the primary workflow; a forbidden role receives 403; the resulting record is visible only to the correct organization. |
| FR-INV-02 | The interface shall expose the following user-facing surfaces: Invoice list / Invoice builder / Invoice preview / Credit note / Tax profile. Each screen includes loading, empty, validation, success and recoverable error states.                                                 | Each screen offers clearly labeled actions and a way back; invalid input identifies the field; submitting twice cannot duplicate a financial or booking record.            |
| FR-INV-03 | The service shall implement rule-driven validation for these high-risk scenarios: Issued invoice immutability; tax exemption; duplicate reference. Transitions write actor, tenant, timestamp and reason when material.                                                             | QA reproduces each listed exception and observes a safe, explainable response with no data leakage or invalid transaction state.                                           |

Screen responsibility: Invoice list / Invoice builder / Invoice preview / Credit note / Tax profile.

Negative / edge-case coverage: Issued invoice immutability; tax exemption; duplicate reference.

## PAY: Studio Payments & Ledger

Goal: Cash/card/bank/manual tender, Stripe Connect, partial/split pay, refunds, allocations, reconciliation.

| Req ID    | Detailed behavior                                                                                                                                                                                                                                                                     | Verification                                                                                                                                                                      |
|-----------|---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| FR-PAY-01 | The platform shall provide the studio payments & ledger workflow described as: Cash/card/bank/manual tender, Stripe Connect, partial/split pay, refunds, allocations, reconciliation. Every create action validates required inputs and prevents unauthorized or cross-tenant access. | A role permitted for studio payments & ledger can complete the primary workflow; a forbidden role receives 403; the resulting record is visible only to the correct organization. |
| FR-PAY-02 | The interface shall expose the following user-facing surfaces: Checkout / Payment entry / Payment detail / Bank reconciliation. Each screen includes loading, empty, validation, success and recoverable error states.                                                                | Each screen offers clearly labeled actions and a way back; invalid input identifies the field; submitting twice cannot duplicate a financial or booking record.                   |
| FR-PAY-03 | The service shall implement rule-driven validation for these high-risk scenarios: Unconfirmed bank payment; duplicate webhook; overpayment. Transitions write actor, tenant, timestamp and reason when material.                                                                      | QA reproduces each listed exception and observes a safe, explainable response with no data leakage or invalid transaction state.                                                  |

Screen responsibility: Checkout / Payment entry / Payment detail / Bank reconciliation.

Negative / edge-case coverage: Unconfirmed bank payment; duplicate webhook; overpayment.

## CON: Studio Stripe Connect

Goal: Studio onboarding request, Stripe-hosted onboarding, account status, payouts, remediation and disconnect.

| Req ID    | Detailed behavior                                                                                                                                                                                                                                                                     | Verification                                                                                                                                                                   |
|-----------|---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| FR-CON-01 | The platform shall provide the studio stripe connect workflow described as: Studio onboarding request, Stripe-hosted onboarding, account status, payouts, remediation and disconnect. Every create action validates required inputs and prevents unauthorized or cross-tenant access. | A role permitted for studio stripe connect can complete the primary workflow; a forbidden role receives 403; the resulting record is visible only to the correct organization. |
| FR-CON-02 | The interface shall expose the following user-facing surfaces: Payment settings / Connect wizard / Super admin approval queue. Each screen includes loading, empty, validation, success and recoverable error states.                                                                 | Each screen offers clearly labeled actions and a way back; invalid input identifies the field; submitting twice cannot duplicate a financial or booking record.                |
| FR-CON-03 | The service shall implement rule-driven validation for these high-risk scenarios: Verification not completed; disabled charges/payouts; disconnected account. Transitions write actor, tenant, timestamp and reason when material.                                                    | QA reproduces each listed exception and observes a safe, explainable response with no data leakage or invalid transaction state.                                               |

Screen responsibility: Payment settings / Connect wizard / Super admin approval queue.

Negative / edge-case coverage: Verification not completed; disabled charges/payouts; disconnected account.

## SUB: InkBase Subscriptions

Goal: Plans, trial, plan changes, billing portal, platform Stripe Billing, invoices, dunning, entitlements.

| Req ID    | Detailed behavior                                                                                                                                                                                                                                                                 | Verification                                                                                                                                                                   |
|-----------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| FR-SUB-01 | The platform shall provide the inkbase subscriptions workflow described as: Plans, trial, plan changes, billing portal, platform Stripe Billing, invoices, dunning, entitlements. Every create action validates required inputs and prevents unauthorized or cross-tenant access. | A role permitted for inkbase subscriptions can complete the primary workflow; a forbidden role receives 403; the resulting record is visible only to the correct organization. |
| FR-SUB-02 | The interface shall expose the following user-facing surfaces: Pricing / Subscription detail / Billing history / Admin plan catalog. Each screen includes loading, empty, validation, success and recoverable error states.                                                       | Each screen offers clearly labeled actions and a way back; invalid input identifies the field; submitting twice cannot duplicate a financial or booking record.                |
| FR-SUB-03 | The service shall implement rule-driven validation for these high-risk scenarios: Failed charge; expired trial; downgrade beyond branch quota. Transitions write actor, tenant, timestamp and reason when material.                                                               | QA reproduces each listed exception and observes a safe, explainable response with no data leakage or invalid transaction state.                                               |

Screen responsibility: Pricing / Subscription detail / Billing history / Admin plan catalog.

Negative / edge-case coverage: Failed charge; expired trial; downgrade beyond branch quota.

## FIN: Expenses & Financial Reports

Goal: Expense categories, cash closure, payouts, commissions, reports, exports, accounting-ready summaries.

| Req ID    | Detailed behavior                                                                                                                                                                                                                                                                        | Verification                                                                                                                                                                          |
|-----------|------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| FR-FIN-01 | The platform shall provide the expenses & financial reports workflow described as: Expense categories, cash closure, payouts, commissions, reports, exports, accounting-ready summaries. Every create action validates required inputs and prevents unauthorized or cross-tenant access. | A role permitted for expenses & financial reports can complete the primary workflow; a forbidden role receives 403; the resulting record is visible only to the correct organization. |
| FR-FIN-02 | The interface shall expose the following user-facing surfaces: Expenses / Day close / Revenue report / Commission statements. Each screen includes loading, empty, validation, success and recoverable error states.                                                                     | Each screen offers clearly labeled actions and a way back; invalid input identifies the field; submitting twice cannot duplicate a financial or booking record.                       |
| FR-FIN-03 | The service shall implement rule-driven validation for these high-risk scenarios: Cash drawer variance; reversed payment; pending bank payment. Transitions write actor, tenant, timestamp and reason when material.                                                                     | QA reproduces each listed exception and observes a safe, explainable response with no data leakage or invalid transaction state.                                                      |

Screen responsibility: Expenses / Day close / Revenue report / Commission statements.

Negative / edge-case coverage: Cash drawer variance; reversed payment; pending bank payment.

## STK: Inventory, Purchasing & Hygiene

Goal: Product master, supplier POs, goods received, lots/expiration, stock transfers, hygiene checklist.

| Req ID    | Detailed behavior                                                                                                                                                                                                                                                                        | Verification                                                                                                                                                                             |
|-----------|------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| FR-STK-01 | The platform shall provide the inventory, purchasing & hygiene workflow described as: Product master, supplier POs, goods received, lots/expiration, stock transfers, hygiene checklist. Every create action validates required inputs and prevents unauthorized or cross-tenant access. | A role permitted for inventory, purchasing & hygiene can complete the primary workflow; a forbidden role receives 403; the resulting record is visible only to the correct organization. |
| FR-STK-02 | The interface shall expose the following user-facing surfaces: Stock list / Item editor / Purchase order / Supplier / Hygiene logs. Each screen includes loading, empty, validation, success and recoverable error states.                                                               | Each screen offers clearly labeled actions and a way back; invalid input identifies the field; submitting twice cannot duplicate a financial or booking record.                          |
| FR-STK-03 | The service shall implement rule-driven validation for these high-risk scenarios: Expired ink; negative stock; unreceived transfer; recall. Transitions write actor, tenant, timestamp and reason when material.                                                                         | QA reproduces each listed exception and observes a safe, explainable response with no data leakage or invalid transaction state.                                                         |

Screen responsibility: Stock list / Item editor / Purchase order / Supplier / Hygiene logs.

Negative / edge-case coverage: Expired ink; negative stock; unreceived transfer; recall.

## INS: Insurance & Documents

Goal: Policy details, expiry reminders, supporting evidence, claim-support repository.

| Req ID    | Detailed behavior                                                                                                                                                                                                                                            | Verification                                                                                                                                                                   |
|-----------|--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| FR-INS-01 | The platform shall provide the insurance & documents workflow described as: Policy details, expiry reminders, supporting evidence, claim-support repository. Every create action validates required inputs and prevents unauthorized or cross-tenant access. | A role permitted for insurance & documents can complete the primary workflow; a forbidden role receives 403; the resulting record is visible only to the correct organization. |
| FR-INS-02 | The interface shall expose the following user-facing surfaces: Policies / Coverage editor / Renewal reminders / Claim record. Each screen includes loading, empty, validation, success and recoverable error states.                                         | Each screen offers clearly labeled actions and a way back; invalid input identifies the field; submitting twice cannot duplicate a financial or booking record.                |
| FR-INS-03 | The service shall implement rule-driven validation for these high-risk scenarios: Policy lapsed; incomplete evidence; access restrictions. Transitions write actor, tenant, timestamp and reason when material.                                              | QA reproduces each listed exception and observes a safe, explainable response with no data leakage or invalid transaction state.                                               |

Screen responsibility: Policies / Coverage editor / Renewal reminders / Claim record.

Negative / edge-case coverage: Policy lapsed; incomplete evidence; access restrictions.

## LOY: Loyalty, Gift Cards & Referrals

Goal: Earn/redeem points, gift-card liability, referrals, discount eligibility and fraud controls.

| Req ID    | Detailed behavior                                                                                                                                                                                                                                                                  | Verification                                                                                                                                                                             |
|-----------|------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| FR-LOY-01 | The platform shall provide the loyalty, gift cards & referrals workflow described as: Earn/redeem points, gift-card liability, referrals, discount eligibility and fraud controls. Every create action validates required inputs and prevents unauthorized or cross-tenant access. | A role permitted for loyalty, gift cards & referrals can complete the primary workflow; a forbidden role receives 403; the resulting record is visible only to the correct organization. |
| FR-LOY-02 | The interface shall expose the following user-facing surfaces: Loyalty rules / Wallet / Gift card / Promotions. Each screen includes loading, empty, validation, success and recoverable error states.                                                                             | Each screen offers clearly labeled actions and a way back; invalid input identifies the field; submitting twice cannot duplicate a financial or booking record.                          |
| FR-LOY-03 | The service shall implement rule-driven validation for these high-risk scenarios: Double redemption; negative wallet; refund adjustment. Transitions write actor, tenant, timestamp and reason when material.                                                                      | QA reproduces each listed exception and observes a safe, explainable response with no data leakage or invalid transaction state.                                                         |

Screen responsibility: Loyalty rules / Wallet / Gift card / Promotions.

Negative / edge-case coverage: Double redemption; negative wallet; refund adjustment.

## AFT: Aftercare & Healing

Goal: Approved aftercare guidance, opt-in photo check-ins, touch-up requests, repeat-booking prompts.

| Req ID    | Detailed behavior                                                                                                                                                                                                                                                         | Verification                                                                                                                                                                 |
|-----------|---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| FR-AFT-01 | The platform shall provide the aftercare & healing workflow described as: Approved aftercare guidance, opt-in photo check-ins, touch-up requests, repeat-booking prompts. Every create action validates required inputs and prevents unauthorized or cross-tenant access. | A role permitted for aftercare & healing can complete the primary workflow; a forbidden role receives 403; the resulting record is visible only to the correct organization. |
| FR-AFT-02 | The interface shall expose the following user-facing surfaces: Aftercare plans / Client care view / Healing journal / Touch-up request. Each screen includes loading, empty, validation, success and recoverable error states.                                            | Each screen offers clearly labeled actions and a way back; invalid input identifies the field; submitting twice cannot duplicate a financial or booking record.              |
| FR-AFT-03 | The service shall implement rule-driven validation for these high-risk scenarios: Medical concern escalation; withdrawn image consent; missed check-in. Transitions write actor, tenant, timestamp and reason when material.                                              | QA reproduces each listed exception and observes a safe, explainable response with no data leakage or invalid transaction state.                                             |

Screen responsibility: Aftercare plans / Client care view / Healing journal / Touch-up request.

Negative / edge-case coverage: Medical concern escalation; withdrawn image consent; missed check-in.

## NOT: Notifications & Templates

Goal: Event templates, channel permissions, delivery attempts, suppression, retries and preview.

| Req ID    | Detailed behavior                                                                                                                                                                                                                                                          | Verification                                                                                                                                                                       |
|-----------|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| FR-NOT-01 | The platform shall provide the notifications & templates workflow described as: Event templates, channel permissions, delivery attempts, suppression, retries and preview. Every create action validates required inputs and prevents unauthorized or cross-tenant access. | A role permitted for notifications & templates can complete the primary workflow; a forbidden role receives 403; the resulting record is visible only to the correct organization. |
| FR-NOT-02 | The interface shall expose the following user-facing surfaces: Notification center / Template editor / Delivery logs. Each screen includes loading, empty, validation, success and recoverable error states.                                                               | Each screen offers clearly labeled actions and a way back; invalid input identifies the field; submitting twice cannot duplicate a financial or booking record.                    |
| FR-NOT-03 | The service shall implement rule-driven validation for these high-risk scenarios: Unverified sender; opt-out; provider outage; bounce. Transitions write actor, tenant, timestamp and reason when material.                                                                | QA reproduces each listed exception and observes a safe, explainable response with no data leakage or invalid transaction state.                                                   |

Screen responsibility: Notification center / Template editor / Delivery logs.

Negative / edge-case coverage: Unverified sender; opt-out; provider outage; bounce.

## MAIL: Custom Email & Domain

Goal: Verified custom sending domain, DNS verification, from/reply-to, fallback platform sender.

| Req ID     | Detailed behavior                                                                                                                                                                                                                                                      | Verification                                                                                                                                                                   |
|------------|------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| FR-MAIL-01 | The platform shall provide the custom email & domain workflow described as: Verified custom sending domain, DNS verification, from/reply-to, fallback platform sender. Every create action validates required inputs and prevents unauthorized or cross-tenant access. | A role permitted for custom email & domain can complete the primary workflow; a forbidden role receives 403; the resulting record is visible only to the correct organization. |
| FR-MAIL-02 | The interface shall expose the following user-facing surfaces: Email settings / DNS setup / Sender verification / Test email. Each screen includes loading, empty, validation, success and recoverable error states.                                                   | Each screen offers clearly labeled actions and a way back; invalid input identifies the field; submitting twice cannot duplicate a financial or booking record.                |
| FR-MAIL-03 | The service shall implement rule-driven validation for these high-risk scenarios: SPF/DKIM failure; spoofed domain; soft/hard bounce. Transitions write actor, tenant, timestamp and reason when material.                                                             | QA reproduces each listed exception and observes a safe, explainable response with no data leakage or invalid transaction state.                                               |

Screen responsibility: Email settings / DNS setup / Sender verification / Test email.

Negative / edge-case coverage: SPF/DKIM failure; spoofed domain; soft/hard bounce.

## AUT: Automation Rules

Goal: Event triggers, conditions, delay, cancellation guard, rate limits, audit log and workflow editor.

| Req ID    | Detailed behavior                                                                                                                                                                                                                                                         | Verification                                                                                                                                                              |
|-----------|---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|---------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| FR-AUT-01 | The platform shall provide the automation rules workflow described as: Event triggers, conditions, delay, cancellation guard, rate limits, audit log and workflow editor. Every create action validates required inputs and prevents unauthorized or cross-tenant access. | A role permitted for automation rules can complete the primary workflow; a forbidden role receives 403; the resulting record is visible only to the correct organization. |
| FR-AUT-02 | The interface shall expose the following user-facing surfaces: Automation list / Rule builder / Execution history. Each screen includes loading, empty, validation, success and recoverable error states.                                                                 | Each screen offers clearly labeled actions and a way back; invalid input identifies the field; submitting twice cannot duplicate a financial or booking record.           |
| FR-AUT-03 | The service shall implement rule-driven validation for these high-risk scenarios: Duplicate event; stale booking reminder; missing consent. Transitions write actor, tenant, timestamp and reason when material.                                                          | QA reproduces each listed exception and observes a safe, explainable response with no data leakage or invalid transaction state.                                          |

Screen responsibility: Automation list / Rule builder / Execution history.

Negative / edge-case coverage: Duplicate event; stale booking reminder; missing consent.

## MKT: Campaigns & Reviews

Goal: Permitted marketing campaigns, segments, review prompts, referral outreach and attribution.

| Req ID    | Detailed behavior                                                                                                                                                                                                                                                     | Verification                                                                                                                                                                 |
|-----------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| FR-MKT-01 | The platform shall provide the campaigns & reviews workflow described as: Permitted marketing campaigns, segments, review prompts, referral outreach and attribution. Every create action validates required inputs and prevents unauthorized or cross-tenant access. | A role permitted for campaigns & reviews can complete the primary workflow; a forbidden role receives 403; the resulting record is visible only to the correct organization. |
| FR-MKT-02 | The interface shall expose the following user-facing surfaces: Campaigns / Segment builder / Review requests. Each screen includes loading, empty, validation, success and recoverable error states.                                                                  | Each screen offers clearly labeled actions and a way back; invalid input identifies the field; submitting twice cannot duplicate a financial or booking record.              |
| FR-MKT-03 | The service shall implement rule-driven validation for these high-risk scenarios: Unsubscribed client; duplicate send; channel limitations. Transitions write actor, tenant, timestamp and reason when material.                                                      | QA reproduces each listed exception and observes a safe, explainable response with no data leakage or invalid transaction state.                                             |

Screen responsibility: Campaigns / Segment builder / Review requests.

Negative / edge-case coverage: Unsubscribed client; duplicate send; channel limitations.

## ANL: Analytics & Dashboards

Goal: Utilization, revenue, cancellations, retention, cash flow, branch comparison, platform MRR.

| Req ID    | Detailed behavior                                                                                                                                                                                                                                                        | Verification                                                                                                                                                                    |
|-----------|--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| FR-ANL-01 | The platform shall provide the analytics & dashboards workflow described as: Utilization, revenue, cancellations, retention, cash flow, branch comparison, platform MRR. Every create action validates required inputs and prevents unauthorized or cross-tenant access. | A role permitted for analytics & dashboards can complete the primary workflow; a forbidden role receives 403; the resulting record is visible only to the correct organization. |
| FR-ANL-02 | The interface shall expose the following user-facing surfaces: Studio dashboard / Reports / SaaS metrics. Each screen includes loading, empty, validation, success and recoverable error states.                                                                         | Each screen offers clearly labeled actions and a way back; invalid input identifies the field; submitting twice cannot duplicate a financial or booking record.                 |
| FR-ANL-03 | The service shall implement rule-driven validation for these high-risk scenarios: Incomplete data; late payouts; timezone cutoff. Transitions write actor, tenant, timestamp and reason when material.                                                                   | QA reproduces each listed exception and observes a safe, explainable response with no data leakage or invalid transaction state.                                                |

Screen responsibility: Studio dashboard / Reports / SaaS metrics.

Negative / edge-case coverage: Incomplete data; late payouts; timezone cutoff.

## INT: Integrations & Webhooks

Goal: API tokens, provider adapters, calendar sync, incoming signed webhooks and outbound subscriptions.

| Req ID    | Detailed behavior                                                                                                                                                                                                                                                                | Verification                                                                                                                                                                     |
|-----------|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| FR-INT-01 | The platform shall provide the integrations & webhooks workflow described as: API tokens, provider adapters, calendar sync, incoming signed webhooks and outbound subscriptions. Every create action validates required inputs and prevents unauthorized or cross-tenant access. | A role permitted for integrations & webhooks can complete the primary workflow; a forbidden role receives 403; the resulting record is visible only to the correct organization. |
| FR-INT-02 | The interface shall expose the following user-facing surfaces: Integrations hub / API key settings / Webhook deliveries. Each screen includes loading, empty, validation, success and recoverable error states.                                                                  | Each screen offers clearly labeled actions and a way back; invalid input identifies the field; submitting twice cannot duplicate a financial or booking record.                  |
| FR-INT-03 | The service shall implement rule-driven validation for these high-risk scenarios: Webhook replay; expiring token; provider outage. Transitions write actor, tenant, timestamp and reason when material.                                                                          | QA reproduces each listed exception and observes a safe, explainable response with no data leakage or invalid transaction state.                                                 |

Screen responsibility: Integrations hub / API key settings / Webhook deliveries.

Negative / edge-case coverage: Webhook replay; expiring token; provider outage.

## ADM: SaaS Super Admin

Goal: Tenant search, plan entitlements, provider health, support and feature flags with strict access.

| Req ID    | Detailed behavior                                                                                                                                                                                                                                                       | Verification                                                                                                                                                              |
|-----------|-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|---------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| FR-ADM-01 | The platform shall provide the saas super admin workflow described as: Tenant search, plan entitlements, provider health, support and feature flags with strict access. Every create action validates required inputs and prevents unauthorized or cross-tenant access. | A role permitted for saas super admin can complete the primary workflow; a forbidden role receives 403; the resulting record is visible only to the correct organization. |
| FR-ADM-02 | The interface shall expose the following user-facing surfaces: Super Admin dashboard / Tenants / Billing / Support / Flags. Each screen includes loading, empty, validation, success and recoverable error states.                                                      | Each screen offers clearly labeled actions and a way back; invalid input identifies the field; submitting twice cannot duplicate a financial or booking record.           |
| FR-ADM-03 | The service shall implement rule-driven validation for these high-risk scenarios: Sensitive support access; tenant suspension; failed downgrade. Transitions write actor, tenant, timestamp and reason when material.                                                   | QA reproduces each listed exception and observes a safe, explainable response with no data leakage or invalid transaction state.                                          |

Screen responsibility: Super Admin dashboard / Tenants / Billing / Support / Flags.

Negative / edge-case coverage: Sensitive support access; tenant suspension; failed downgrade.

## GOV: Audit, Privacy & Governance

Goal: Audit history, retention, data export/delete, consent evidence, access reviews, encryption.

| Req ID    | Detailed behavior                                                                                                                                                                                                                                                             | Verification                                                                                                                                                                         |
|-----------|-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| FR-GOV-01 | The platform shall provide the audit, privacy & governance workflow described as: Audit history, retention, data export/delete, consent evidence, access reviews, encryption. Every create action validates required inputs and prevents unauthorized or cross-tenant access. | A role permitted for audit, privacy & governance can complete the primary workflow; a forbidden role receives 403; the resulting record is visible only to the correct organization. |
| FR-GOV-02 | The interface shall expose the following user-facing surfaces: Audit explorer / Data request queue / Retention settings. Each screen includes loading, empty, validation, success and recoverable error states.                                                               | Each screen offers clearly labeled actions and a way back; invalid input identifies the field; submitting twice cannot duplicate a financial or booking record.                      |
| FR-GOV-03 | The service shall implement rule-driven validation for these high-risk scenarios: Legal hold; delete conflicts; unauthorized export. Transitions write actor, tenant, timestamp and reason when material.                                                                     | QA reproduces each listed exception and observes a safe, explainable response with no data leakage or invalid transaction state.                                                     |

Screen responsibility: Audit explorer / Data request queue / Retention settings.

Negative / edge-case coverage: Legal hold; delete conflicts; unauthorized export.

## LOC: Localization & Industry Config

Goal: English-first translations, currency/tz, date formats, configurable tattoo vs future industry packs.

| Req ID    | Detailed behavior                                                                                                                                                                                                                                                                         | Verification                                                                                                                                                                            |
|-----------|-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| FR-LOC-01 | The platform shall provide the localization & industry config workflow described as: English-first translations, currency/tz, date formats, configurable tattoo vs future industry packs. Every create action validates required inputs and prevents unauthorized or cross-tenant access. | A role permitted for localization & industry config can complete the primary workflow; a forbidden role receives 403; the resulting record is visible only to the correct organization. |
| FR-LOC-02 | The interface shall expose the following user-facing surfaces: Language preferences / Industry pack configuration. Each screen includes loading, empty, validation, success and recoverable error states.                                                                                 | Each screen offers clearly labeled actions and a way back; invalid input identifies the field; submitting twice cannot duplicate a financial or booking record.                         |
| FR-LOC-03 | The service shall implement rule-driven validation for these high-risk scenarios: Missing translation; incompatible workflow config. Transitions write actor, tenant, timestamp and reason when material.                                                                                 | QA reproduces each listed exception and observes a safe, explainable response with no data leakage or invalid transaction state.                                                        |

Screen responsibility: Language preferences / Industry pack configuration.

Negative / edge-case coverage: Missing translation; incompatible workflow config.

## SUP: Support & Operations

Goal: Ticketing, observability, incident response, uptime, backups, SLA policies.

| Req ID    | Detailed behavior                                                                                                                                                                                                                                      | Verification                                                                                                                                                                  |
|-----------|--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| FR-SUP-01 | The platform shall provide the support & operations workflow described as: Ticketing, observability, incident response, uptime, backups, SLA policies. Every create action validates required inputs and prevents unauthorized or cross-tenant access. | A role permitted for support & operations can complete the primary workflow; a forbidden role receives 403; the resulting record is visible only to the correct organization. |
| FR-SUP-02 | The interface shall expose the following user-facing surfaces: Support center / Incident dashboard / Recovery checklist. Each screen includes loading, empty, validation, success and recoverable error states.                                        | Each screen offers clearly labeled actions and a way back; invalid input identifies the field; submitting twice cannot duplicate a financial or booking record.               |
| FR-SUP-03 | The service shall implement rule-driven validation for these high-risk scenarios: Failed backups; elevated errors; cross-tenant incident. Transitions write actor, tenant, timestamp and reason when material.                                         | QA reproduces each listed exception and observes a safe, explainable response with no data leakage or invalid transaction state.                                              |

Screen responsibility: Support center / Incident dashboard / Recovery checklist.

Negative / edge-case coverage: Failed backups; elevated errors; cross-tenant incident.

# 4. Finance-specific functional contracts

# Detailed cross-cutting user journeys

## Signup, verification and owner onboarding (screen-by-screen)

<img src="media/06-FRD/media/image1.png" style="width:1.84399in;height:5.95in" />

*Diagram: studio owner signup and first-run onboarding*

1.  Landing page presents clear Sign in and Create studio choices. Registration includes full name, work email, password, confirm password and links to terms/privacy. No payment details are needed before viewing trial terms.

2.  After signup, email verification must succeed before an organization is activated. Expired verification links provide a safe resend flow with cooldown.

3.  The owner chooses Individual tattoo artist or Registered business / LLC. This changes labels and optional verification prompts, not the underlying tenant architecture.

4.  Owner supplies studio display name, legal billing name (if different), email, US state, timezone, business contact and optional public website; drafts are saved safely.

5.  Create one default branch even for a solo artist; choose services, prices, duration, hours, booking policy, appointment deposit requirements and artist assignments.

6.  Optional team invites and portfolio upload are offered as skip-able steps; setup progress remains resumable.

7.  Owner chooses a paid plan or transparent trial, accepts pricing/tax information, uses Stripe-hosted checkout if required; entitlements activate only after verified provider events.

8.  Owner lands on a guided studio dashboard with a visible checklist: publish profile, add service, configure calendar, set taxes, connect payments, test booking and enable notifications.

## Login page contract

| Element            | Expected behavior                                                | Validation / security                                         |
|--------------------|------------------------------------------------------------------|---------------------------------------------------------------|
| Brand + welcome    | InkBase identity, sign-in heading, optional studio context       | No private studio information before authentication           |
| Email              | Editable text/email field, autofill compatible, accessible label | Format check; trim spaces; generic invalid credential message |
| Password           | Masked by default, show/hide toggle; caps lock warning optional  | Never reveal whether a particular email exists                |
| Sign in            | Submits once; loader and disabled duplicate click                | Rate limits; MFA challenge; auditable sign-in attempts        |
| Forgot password    | Opens reset request with generic confirmation                    | One-use expiring token; cooldown; no enumeration              |
| Create account     | Links to individual/business studio signup                       | No separate incompatible user models                          |
| Keep me signed in  | Optional, bounded session, device-aware                          | HttpOnly Secure SameSite cookie design; policy-based expiry   |
| Social login       | Optional future provider; not necessary at launch                | Account linking requires verified identity and safe recovery  |
| Legal links        | Terms, privacy and support available                             | Accessible; versioned acceptance on registration              |
| Post-login routing | One membership -\> selected workspace; multiple -\> chooser      | Never trust client-supplied orgId without server permission   |

## Invoice, tax and tender calculation example

Illustrative example, NOT a statement that tattoo services are taxable in any particular state: tattoo service \$250.00 + design service \$50.00 - eligible discount \$20.00 = taxable base \$280.00. With an owner-configured hypothetical 8.00% tax, tax = \$22.40, invoice total = \$302.40. Prior deposit allocated \$80.00; remaining due \$222.40. Customer pays \$100 cash and \$122.40 by Stripe; balance becomes \$0 only when the card event is verified.

- Taxes must support branch-based effective dates, line-level eligibility, exempt customers, included/excluded calculation, rounding policy and immutable invoice snapshots.

- Owner or authorized finance admin can add a named custom tax rate; the UI warns that rate entry does not guarantee US state/local legal correctness.

- Issued invoices cannot be silently rewritten. Refunds or corrections produce credit/reversal records and updated receivables.

- Cash entry shows cash received and change due; bank entry requires reference and optional evidence, with explicit Pending Verification status.

- Platform subscription invoice and studio customer invoice are different entities, Stripe flows and account ownership contexts.

<img src="media/06-FRD/media/image2.png" style="width:3.84433in;height:5.95in" />

*Diagram: invoice-to-payment flowchart*

## Notifications and sender-domain rules

<img src="media/06-FRD/media/image3.png" style="width:6.15in;height:0.30203in" />

*Diagram: event-driven, tenant-branded notification processing*

| Trigger                         | Audience         | Default channel                | Guard / stop condition                                   |
|---------------------------------|------------------|--------------------------------|----------------------------------------------------------|
| account.verify_requested        | New user         | Email                          | Token expiry and resend limits                           |
| booking.created                 | Client + studio  | Email/in-app                   | Pending vs confirmed clearly distinguished               |
| booking.confirmed               | Client           | Email/SMS opt-in as configured | Provider payment or approved no-deposit policy confirmed |
| booking.reminder_24h            | Client           | Email/SMS                      | Cancel/reschedule suppresses old reminder                |
| invoice.issued                  | Client           | Email                          | Correct issued version, authorized address               |
| payment.received                | Client + finance | Email/in-app                   | Verified payment and exactly-once receipt                |
| design.approval_requested       | Client           | Email/in-app                   | Only explicitly shared artwork                           |
| aftercare.due                   | Client           | Email/push                     | Consent, opt-out rules, appropriate timing               |
| subscription.payment_failed     | Tenant owner     | Email/in-app                   | Dunning policy and no private card details               |
| stripe.account.requirements_due | Owner            | Email/in-app                   | Use hosted provider remediation link                     |

# 5. Mandatory permission behavior

| Action                        | Allowed role(s)                                                      | Denied behavior                                                 |
|-------------------------------|----------------------------------------------------------------------|-----------------------------------------------------------------|
| Create organizations          | Verified new user; platform admin under audited workflow             | Anonymous unauthenticated                                       |
| Add/remove branches           | Owner, organization admin                                            | Artists and clients get 403                                     |
| Configure taxes               | Owner, authorized finance admin                                      | Receptionist can view applicable tax but cannot override        |
| Record cash                   | Cashier, finance, owner with assignment                              | Every receipt has actor, invoice and branch                     |
| Verify bank                   | Finance role separate from submitting user where segregation enabled | Submitting cashier cannot self-verify under dual-control policy |
| Connect Stripe                | Owner/authorized payment admin                                       | Stripe-hosted verification required                             |
| Edit consent template         | Authorized admin                                                     | Previously signed forms retain old version                      |
| Approve artwork               | Client assigned to project                                           | Unshared artwork not visible                                    |
| Configure SaaS plans          | Platform finance admin                                               | Studio owners cannot edit platform catalog                      |
| Export private client records | Privacy officer/authorized tenant admin                              | Full export audited, limited, expiring                          |

# 6. Validation and error conventions

| Case                       | Display                                           | HTTP / business code     |
|----------------------------|---------------------------------------------------|--------------------------|
| Missing required field     | Inline error; focus first invalid field           | 422 VALIDATION_ERROR     |
| Wrong credentials          | Invalid email or password (generic)               | 401 AUTH_INVALID         |
| No permission              | You do not have access to this action             | 403 FORBIDDEN            |
| Slot collision             | That time is no longer available. Choose another. | 409 SLOT_CONFLICT        |
| Stale version              | This record changed; refresh before saving.       | 409 VERSION_CONFLICT     |
| Provider payment pending   | We have not confirmed your payment yet.           | 202 PAYMENT_PENDING      |
| Rate limited               | Too many attempts; try later.                     | 429 RATE_LIMITED         |
| Temporary provider failure | Action could not complete; safely retry.          | 503 PROVIDER_UNAVAILABLE |

# 7. Notification and event matrix

<img src="media/06-FRD/media/image3.png" style="width:6.25in;height:0.30694in" />

*Event-to-message rule execution*

Templates expose safe variables only: studio.name, branch.timezone, booking.local_start, client.first_name, service.name, invoice.total_formatted and secure action links. Unknown variables block publishing. Marketing and transactional templates have independent unsubscribe policies and audit logs.

# 8. Acceptance checklist

- The solo-owner signup can finish with one default branch and no staff invite.

- A business owner can add a second branch and restrict artist access to one branch.

- An unauthorized user cannot switch organization IDs and read unrelated clients.

- A public booking only confirms after an approved no-deposit rule or verified payment.

- Invoice tax snapshots do not retroactively change when a rate is edited.

- Cash, pending bank and verified Stripe payments show distinct states.

- Stripe hosted onboarding can show pending, action required, enabled and restricted.

- Branded email falls back safely when DNS verification is incomplete.

- Canceled appointments suppress scheduled reminders.

- Clients can sign the exact version of the consent form used for their session.

# v4.0 Consolidation and Final Gap-Closure Addendum

Date: 06 November 2026. These sections supersede conflicting shorthand elsewhere in this document. The original detailed baseline remains included for traceability. "Final" means comprehensive design baseline, not legal approval, production readiness, or confirmed supplier fees.

## A. End-to-end authentication and setup screens

| **Screen ID** | **Title**              | **Required fields and content**                               | **Actions**                                              | **Errors, states and results**                                                       |
|---------------|------------------------|---------------------------------------------------------------|----------------------------------------------------------|--------------------------------------------------------------------------------------|
| AUTH-01       | Login                  | Email, password, SSO buttons, remember session                | Sign in; continue with Google/Microsoft; forgot password | Empty, invalid, unverified, locked, SSO timeout, MFA required, success -\> workspace |
| AUTH-02       | Signup                 | Name, email, password, confirm, T&C, privacy acknowledgement  | Create account; SSO signup                               | Duplicate email generic guidance, weak password, mismatch, verified, invite route    |
| AUTH-03       | Email verification     | Masked address, token status, resend control                  | Verify, resend, edit email                               | Expired/used link, throttled resend, success next route                              |
| AUTH-04       | Reset password         | Email, new password, confirmation, link token                 | Request reset, reset password                            | Invalid/expired link, safe confirmation, terminate old sessions                      |
| AUTH-05       | 2FA                    | TOTP input, recovery code route, trust device optional        | Verify, recover                                          | Wrong code, exhaustion throttling, clock skew, lock escalation                       |
| AUTH-06       | Organization selector  | Accessible organization memberships, roles                    | Select workspace, logout                                 | No access, suspended organization, expired invitation                                |
| SETUP-01      | Owner type             | Individual / business toggle, explanation, ownership          | Continue                                                 | Both can add multiple branches; legal details only when necessary                    |
| SETUP-02      | Business profile       | Public name, legal name optional, address, phone, email, logo | Save next, back, skip optional                           | Name invalid, address optional until payout, resume draft                            |
| SETUP-03      | Default branch         | Branch name, address, timezone, open hours, workstations      | Save branch                                              | Timezone/DST validation, no available hours, branch quota                            |
| SETUP-04      | Starter service        | Custom or template; all SV fields, draft and pricing mode     | Create, duplicate, publish later                         | No artists available, negative price, deposit contradictions                         |
| SETUP-05      | Team setup             | Invitee email, staff role, branches, expiration               | Invite / skip                                            | Invalid email, invite already pending, seat limit                                    |
| SETUP-06      | Plan and checkout      | Available plans, billing cycle, tax disclosure                | Start trial / subscribe                                  | Payment rejected, return URL retry, webhook pending                                  |
| SETUP-07      | Public profile preview | Bio, avatar/logo, address, images, slug, CTA                  | Preview desktop/mobile, publish                          | Slug conflict, missing required service/availability                                 |
| SETUP-08      | Setup completion       | Checklist, next steps, publish status                         | Go dashboard / resume later                              | Incomplete gated features transparent                                                |

## B. Custom service catalog screens (design specification)

| **Screen ID** | **Title**                 | **UI content**                                                                                                                           | **Actions**                               | **States / validation**                                                          |
|---------------|---------------------------|------------------------------------------------------------------------------------------------------------------------------------------|-------------------------------------------|----------------------------------------------------------------------------------|
| CAT-01        | Service list              | Search, category/status/branch filters, cards/table with name, pricing, duration, branches, visibility, edit permissions                 | Create, duplicate, edit, archive, reorder | Zero services onboarding CTA; pagination, bulk actions controlled                |
| CAT-02        | Service create/edit       | See SRS SV-01–SV-24: category, name, slug, description, image, model, price, duration, deposits, tax, branch/artist eligibility, add-ons | Save draft, preview, publish, cancel      | Autosave draft or prevent lost changes; field error inline; changes audit logged |
| CAT-03        | Pricing and add-ons       | Pricing mode, exceptions, optional add-ons, price adjustments, promotions                                                                | Add add-on, edit, test price              | No negative rate, no invalid price stacking; historical version preserved        |
| CAT-04        | Schedule eligibility      | Branches, artists, room/station, hours, buffers, waitlist, notice period                                                                 | Set eligibility, test slots               | No booking without valid intersection; timezone error explained                  |
| CAT-05        | Public service preview    | Public name, description, rate disclosure, duration, eligible artist, booking CTA                                                        | Publish, copy link                        | Missing requirements shown as warnings with repair links                         |
| CAT-06        | Service archive / history | Impacted future bookings, version history, linked revenue                                                                                | Archive, restore when allowed             | Existing bookings remain; new bookings prevented                                 |

## C. Core Studio and Client screen contracts

| **ID**  | **Screen**              | **Elements to design**                                                           | **Actions**                                       | **Must handle**                                                   |
|---------|-------------------------|----------------------------------------------------------------------------------|---------------------------------------------------|-------------------------------------------------------------------|
| BKG-01  | Calendar                | Day/week views, staff resource lanes, hold/no-show status, drag and drop         | Create / reschedule / bulk filter                 | Optimistic changes must rollback on conflicts                     |
| BKG-02  | Booking editor          | Client, service, branch, artist, slot, source, notes, deposit, project           | Quote / hold / confirm / cancel                   | Collision, cutoff, expired hold, deposit required                 |
| BKG-03  | Walk-in intake          | Client details, quick service, availability, forms                               | Create same-day session                           | Safe client dedupe, no overlapping station                        |
| CRM-01  | Client profile          | Timeline, visits, projects, consents, invoices, preferences, contact permissions | Edit, merge with approval, export                 | Sensitive fields role-scoped                                      |
| FIN-01  | Invoice builder         | Line items, tax policy, discount, deposit, tipping, issue date, due date         | Preview, issue PDF, void, send                    | Monetary snapshots immutable when issued                          |
| FIN-02  | Take payment            | Tender method, amount, reference, proof, operator, remaining balance             | Record cash, verify bank, send Stripe link, split | Pending bank transfer not settled; overpayment handling           |
| FIN-03  | Tax settings            | Organization default, branch overrides, effective dates, rate, exemptions        | Save, test invoice, deactivate                    | Admin-only; prior issued invoices unchanged                       |
| FIN-04  | Stripe Connect          | Connected-account state, requirement checklist, payouts status                   | Start/restart hosted onboarding                   | No raw API key requests, disabled pending verification            |
| FIN-05  | Subscription billing    | Plan, usage limits, invoices, payment method, renewal, cancellation              | Upgrade, downgrade, portal, cancel                | Dunning and billing webhooks reflected                            |
| WEB-01  | Public studio page      | Brand, portfolio, artists, services, maps/link, reviews where allowed            | Share, book, send inquiry                         | Unpublished studio has safe 404 or private preview                |
| WEB-02  | Booking embed generator | Theme, size, branch scope, copy code, domain origin allowlist                    | Generate code, preview, copy                      | Cross-origin restrictions, sandboxed script/iframe, accessibility |
| CARE-01 | Aftercare portal        | Approved care instructions, consent status, follow-up scheduler, optional photo  | Acknowledge, book follow-up                       | Medical warning with human escalation                             |
| SET-01  | Branding and email      | Logo, typography/token, public name, sender status, SPF/DKIM guidance            | Save, test, verify domain                         | No unverified From domains; verified sender preferred             |
| NOT-01  | Notification automation | Event, template, channel, offset, recipients, suppression and quiet hours        | Enable, test send, pause, inspect logs            | Consent honored; retries and bounce logs                          |
| INV-01  | Inventory register      | Suppliers, stock by branch, lot, expiry, reorder, movement history               | Receive, adjust, consume, transfer                | No inventory negative without explicit override                   |

## D. One worked user story: owner creates a new service

- Precondition: Owner has permission catalog.manage and at least one branch.

- 1\. Open Studio \> Services \> New Service. Choose "Create from scratch" or "Use starter template".

- 2\. Add name "Small Custom Tattoo", category "Tattoo", description, images, estimated duration 90 min, 15-min buffer.

- 3\. Select Fixed price = \$150, optional \$50 deposit, applicable tax category, public booking enabled.

- 4\. Assign Branch A and Artist 1, define 24-hour lead time and cancellation conditions.

- 5\. Save draft, preview the client display, confirm missing fields if any and publish.

- 6\. Public booking page shows the service. Customer books available slot; the calendar reserves buffer and verifies payment where required.

- 7\. Owner later changes price to \$165. Existing issued invoices keep their \$150 service-price snapshot.

- Alternative: no eligible staff/time -\> Save draft allowed, Publish blocked or shows public "inquiry only" according to mode.

- Expected audit: record who created, published, modified or archived the service.

## E. Functional acceptance references

- AT-SVC-01 — A new owner can create a custom category and fixed-price service and save an unpublished draft.

- AT-SVC-02 — A published service appears in the correct public portfolio and booking widget only for its eligible branches.

- AT-SVC-03 — Hourly and quote-required services display correct non-misleading price messaging and staff approval requirements.

- AT-SVC-04 — Service and artist calendars prevent double bookings and include preparation and cleanup time.

- AT-SVC-05 — Changing a service rate does not silently modify an accepted quote or previously issued invoice.

- AT-SVC-06 — An unauthorized receptionist cannot edit tax settings or change controlled service rates.

- AT-SVC-07 — Free consultation can be booked with \$0 deposit; paid services apply configured deposit requirements.

- AT-SVC-08 — Archiving a service blocks new bookings but retains all historical sessions and invoices.

- AT-SVC-09 — Invalid negative rates, duration zero, and deposit \> service total are rejected with field-level errors.

- AT-SVC-10 — Add-ons update price, resource usage and duration before confirmation; taxes use a server-side snapshot.

- AT-SVC-11 — Service with no eligible artist/time is shown as unavailable with alternative actions, never false availability.

- AT-SVC-12 — An owner can create custom service labels without accessing another organization’s service records.

Design handoff: Every screen requires default/loading/empty/success/validation/server-error/permission-denied/mobile states. See 07_UIUX_Screen_Blueprint_v4.
