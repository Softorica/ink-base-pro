INKBASE / PRO

UI/UX Screen Blueprint

Navigation architecture • Screen inventory • States • Handoff and design acceptance

| **Document** | **Version**        | **Market**                      | **Audience**                        |
|--------------|--------------------|---------------------------------|-------------------------------------|
| UX-04        | v4.0 • 06 Nov 2026 | USA first, future multi-country | Product / Design / Engineering / QA |

Status: DESIGN-READY SPECIFICATION BASELINE — external commercial, legal and provider approvals remain open.

# 01 • Experience design rules

- One identity supports multiple tenants and roles; the active organization/branch is always visible.

- Public routes do not assume login; guest checkout/booking must remain possible.

- First-run onboarding is progressive, resumable and avoids requesting unnecessary legal/banking information before needed.

- Desktop and mobile are first class; kiosk is purpose-built and resets sensitive state between users.

- Every screen provides six states: loading, empty, success, validation failure, server failure and permission denied.

- All transactional financial screens separate pending, verified, refunded and failed statuses.

- Studio service catalog is user-defined and dynamically reflected in booking links and website embeds.

- Design WCAG 2.2 AA where feasible and test with keyboard/screen reader and realistic mobile browsers.

# 02 • Screen register (unique IDs)

## Marketing and access

| **Screen** | **Name**             | **Main content**                               | **Audience** | **Primary action** |
|------------|----------------------|------------------------------------------------|--------------|--------------------|
| MKT-01     | Marketing landing    | Hero, value, CTA, product screenshots          | Guest        | Sign up / Pricing  |
| MKT-02     | Pricing / comparison | Plans, seats/branches, FAQ and fee disclosures | Guest        | Choose plan        |
| AUTH-01    | Sign in              | Email/password and provider options            | Guest        | Sign in / SSO      |
| AUTH-02    | Create account       | Name, email, password and terms                | Guest        | Register           |
| AUTH-03    | Verify email         | Verification status and resend                 | User         | Verify             |
| AUTH-04    | Reset password       | Email and password update                      | User         | Reset              |
| AUTH-05    | MFA challenge        | TOTP and recovery                              | User         | Verify             |
| AUTH-06    | Workspace switcher   | Membership list, role and tenant               | Member       | Switch             |

## Onboarding

| **Screen** | **Name**               | **Main content**                            | **Audience** | **Primary action** |
|------------|------------------------|---------------------------------------------|--------------|--------------------|
| SETUP-01   | Ownership type         | Individual / business with branch explainer | Owner        | Continue           |
| SETUP-02   | Business details       | Name, logo, email, address, timezone        | Owner        | Save               |
| SETUP-03   | Branch creator         | Hours, address, timezone, resources         | Owner        | Add branch         |
| SETUP-04   | Custom service setup   | First service and pricing configuration     | Owner        | Save draft         |
| SETUP-05   | Invite team            | Emails, roles, branches                     | Owner        | Invite             |
| SETUP-06   | Choose plan            | Plan selection, trial, Stripe checkout      | Owner        | Subscribe          |
| SETUP-07   | Public profile preview | Studio website preview and booking CTA      | Owner        | Publish            |
| SETUP-08   | Finish checklist       | Completion percentage and missing steps     | Owner        | Go to dashboard    |

## Studio operations

| **Screen** | **Name**            | **Main content**                           | **Audience**     | **Primary action** |
|------------|---------------------|--------------------------------------------|------------------|--------------------|
| STU-01     | Overview            | Cards, tasks, today timeline               | All staff        | Open tasks         |
| STU-02     | Calendar            | Branch lanes, artist, filters, slot status | Reception/staff  | Book/edit          |
| STU-03     | Booking detail      | Service, resources, notes, deposit         | Reception/staff  | Confirm/cancel     |
| STU-04     | Client directory    | Search, tags, segments                     | Authorized staff | Open client        |
| STU-05     | Client profile      | Timeline, forms, finance, projects         | Authorized staff | Edit/add           |
| STU-06     | Inbox/consultations | Lead pipeline, messages, requests          | Reception/artist | Assign/quote       |
| STU-07     | Project workspace   | Design references, sessions, progress      | Artist/manager   | Plan session       |
| STU-08     | Design approval     | Version comments and approval              | Artist/client    | Approve            |
| STU-09     | Reception queue     | Arrivals, pending forms, rooms             | Reception        | Check in           |
| STU-10     | Forms and consent   | Templates, versions, capture               | Authorized staff | Issue form         |
| STU-11     | Session tracking    | Start, pause, notes, materials             | Artist           | Finish session     |

## Custom services and website

| **Screen** | **Name**                    | **Main content**                         | **Audience**  | **Primary action** |
|------------|-----------------------------|------------------------------------------|---------------|--------------------|
| CAT-01     | Services list               | Custom categories, price, filter, status | Owner/manager | Create service     |
| CAT-02     | Service editor              | 24 fields, price mode, deposit, duration | Owner/manager | Draft/publish      |
| CAT-03     | Add-on editor               | Price/time delta and eligibility         | Owner/manager | Save add-on        |
| CAT-04     | Artist + branch eligibility | Staff, hours, resource matrix            | Owner/manager | Assign             |
| CAT-05     | Public service preview      | Client-facing details and CTA            | Owner/manager | Publish            |
| CAT-06     | Archive / history           | Audit, impacts, versions                 | Owner/manager | Archive            |
| WEB-01     | Studio profile builder      | Logo, photos, services, artists, slug    | Owner/manager | Publish            |
| WEB-02     | Embed generator             | Theme, allowlisted origin, copy code     | Owner/manager | Copy/preview       |
| WEB-03     | Public portfolio            | Services, testimonials, booking CTA      | Guest         | Book/inquire       |

## Finance and business

| **Screen** | **Name**                 | **Main content**                   | **Audience**        | **Primary action** |
|------------|--------------------------|------------------------------------|---------------------|--------------------|
| FIN-01     | Invoices                 | Search, create, status, amounts    | Finance             | Issue              |
| FIN-02     | Invoice editor           | Lines, tax, discount, PDF preview  | Finance             | Save/issue         |
| FIN-03     | Collect payment          | Cash/bank/Stripe/split and receipt | Cashier             | Collect            |
| FIN-04     | Tax settings             | Rules, effective dates, exemptions | Owner/finance admin | Save               |
| FIN-05     | Refunds / reconciliation | Ledger, provider events, disputes  | Finance             | Refund/reconcile   |
| FIN-06     | Expenses                 | Vendors, receipts and categories   | Finance             | Add expense        |
| FIN-07     | Commissions              | Artist revenue and payouts         | Finance             | Approve            |
| FIN-08     | Inventory                | Lots, units, locations, movements  | Staff               | Receive/adjust     |
| FIN-09     | Insurance records        | Policy dates, documents, reminders | Manager             | Update             |
| FIN-10     | Loyalty / gift cards     | Rules, balances, issuance          | Manager             | Issue/redeem       |
| FIN-11     | Stripe Connect setup     | Capabilities and hosted onboarding | Owner               | Connect            |
| FIN-12     | SaaS subscription        | Plan, renewal, billing history     | Owner               | Manage plan        |

## Client, kiosk and super admin

| **Screen** | **Name**            | **Main content**                        | **Audience**   | **Primary action** |
|------------|---------------------|-----------------------------------------|----------------|--------------------|
| PUB-01     | Public booking flow | Service, artist, branch, slot, contact  | Guest          | Confirm            |
| PUB-02     | Client checkout     | Deposit, policy, payment status         | Guest          | Pay                |
| CLI-01     | Client portal       | Bookings, invoices, projects, aftercare | Client         | Manage booking     |
| CLI-02     | Client consent      | Questionnaires, signature, version      | Client         | Submit             |
| CLI-03     | Aftercare timeline  | Follow-up, progress photos, advice      | Client         | Update             |
| KSK-01     | Kiosk check-in      | Locate booking securely                 | Client         | Check in           |
| KSK-02     | Kiosk forms         | Consent capture and reset               | Client         | Sign               |
| ADM-01     | SaaS overview       | Tenants, plans, incidents               | Platform admin | Manage             |
| ADM-02     | Tenant detail       | Plan, support, suspended/active         | Platform admin | Review             |
| ADM-03     | Feature flags       | Capabilities and rollout                | Platform admin | Update             |
| ADM-04     | Provider health     | Webhooks, notifications, costs          | Platform admin | Investigate        |

## Settings and reporting

| **Screen** | **Name**             | **Main content**                  | **Audience**     | **Primary action** |
|------------|----------------------|-----------------------------------|------------------|--------------------|
| SET-01     | Business identity    | Brand, legal display, contacts    | Owner            | Save               |
| SET-02     | Branches and hours   | Locations, schedules, closures    | Owner/manager    | Add/update         |
| SET-03     | Staff / roles        | Invitations, scoped permissions   | Owner            | Invite/revoke      |
| SET-04     | Notifications        | Templates, events, toggles, tests | Owner/manager    | Configure          |
| SET-05     | Custom email domain  | DNS instructions and verification | Owner            | Verify             |
| SET-06     | Policies and consent | Cancellation, forms, retention    | Owner            | Edit               |
| SET-07     | Payment and tax      | Tax, receipt, deposit policies    | Finance admin    | Save               |
| SET-08     | Integrations         | Provider connection and scopes    | Owner            | Connect/disconnect |
| SET-09     | Plan / usage         | Quotas and billing details        | Owner            | Upgrade            |
| RPT-01     | Business reporting   | Revenue and booking charts        | Authorized roles | Filter/export      |
| RPT-02     | Artist performance   | Utilization and commissions       | Manager          | Filter             |
| RPT-03     | Client funnel        | Inquiry-to-booking and retention  | Owner            | Filter             |

# 03 • Detailed reusable component states

| **Component**   | **Required states / behavior**                                                                      |
|-----------------|-----------------------------------------------------------------------------------------------------|
| Text field      | Label, help, required/optional, focus, valid, invalid, disabled, server errors, password visibility |
| Form wizard     | Progress, step summary, resume token, save draft, back/cancel with unsaved warning                  |
| Data table      | Empty, filter, sort, paging, bulk actions where allowed, selection, loading skeleton                |
| Calendar        | Drag/drop with safe rollback, keyboard/list alternative, conflict resolution                        |
| Payment status  | Draft/initiated/pending/verified/failed/refunded/partially refunded with audit stamps               |
| File upload     | Allowed extensions, progress, preview, scanning, re-upload, privacy warning                         |
| Portfolio       | Image crop, permissions, public/private, loading, watermark, alt text                               |
| Service price   | Fixed, hourly, estimate, free and quote-only display with clear deposit disclosure                  |
| Booking modal   | Collision-aware slots, branch timezone, deposit deadline, cancellation summary                      |
| Side navigation | Permission and plan visibility, mobile drawer, active labels, keyboard focus                        |

# 04 • Prototype acceptance checklist

- Link login, signup and every onboarding step from a fresh account to the first bookable service.

- Demonstrate one solo artist and one two-branch studio with different navigation scope.

- Create and publicly publish a custom service with artist, duration, deposit and tax.

- Complete a guest booking end-to-end and show mobile error/retry variants.

- Issue an invoice, record cash + bank split tender and show remaining balance.

- Verify permissions: receptionist cannot see owner-only tax settings or another studio.

- Show custom branded email setup with DNS unverified, pending and verified states.

- Prove responsive screens at 360px, tablet and desktop widths with accessible controls.

- Wire prototypes to precise acceptance IDs before handoff.

# 05 • Design outputs expected from Figma

Information architecture, sitemap, user flows, low-fi wireframes, approved high-fi screens, responsive variants, tokens + components, prototypes, clickable edge cases, spec annotations, redlines/assets, accessibility notes and developer handoff.
