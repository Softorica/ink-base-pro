# InkBase Pro — Requirement Traceability

**Audit date:** 22 December 2026  
**Primary screen IDs:** UI/UX Blueprint v4 (per master directive)  
**Crosswalk:** PRD/SRS sometimes use older IDs (`ORG-*`, `STU-05` invoice, `KIO-01`). Those aliases are listed where they differ.  
**Code root:** Jampack Classic. Local prefix `next_jampack_themeforest_pack/next-jampack/classic/`. GitHub uses the same paths from repo root.

Status meanings:

- **EXISTING** — implemented and verified
- **PARTIAL** — exists but incomplete
- **MISSING** — not implemented
- **PLACEHOLDER** — UI exists without working functionality
- **NEEDS VALIDATION** — cannot establish implementation status

No InkBase product screen is EXISTING. Template analogues are PLACEHOLDER or PARTIAL only as UI patterns.

Documentation sources abbreviated: UX = UI/UX Blueprint, PRD, SRS, FRD, UC = Use Cases, ARC = Architecture API, INT = Integration Matrix, BRD.

---

## Screen ID crosswalk

| UI/UX ID | Older PRD/SRS alias | Notes |
| --- | --- | --- |
| SETUP-01 | ORG-01 | Ownership type |
| SETUP-02 | ORG-02 | Business identity |
| SETUP-03 | ORG-03 | Default branch |
| SETUP-06 | ORG-04 | Plan |
| STU-01 | STU-01 | Dashboard; same ID |
| STU-04 / STU-05 | STU-04 client record | PRD combines directory/profile |
| FIN-02 | STU-05 | Invoice builder |
| FIN-03 | STU-06 | Take payment |
| FIN-04 | STU-07 | Tax settings |
| FIN-08 | STU-08 | Inventory |
| SET-05 | STU-09 | Email domain |
| WEB-01 | STU-11 / PUB-01 | Portfolio vs public profile naming differs by doc |
| FIN-11 | STU-12 | Connect |
| STU-10 | STU-13 | Forms |
| STU-07 | STU-14 | Project workspace |
| RPT-01 | STU-15 | Reports |
| SET-* | STU-16 | Settings hub |
| WEB-03 | PUB-01 | Public profile |
| PUB-01 | PUB-02 | Booking flow |
| KSK-01 | KIO-01 | Kiosk |
| ADM-01 | ADM-01 | Platform admin |
| ADM-02 | (tenant detail) | PRD ADM-02 is Stripe account queue |

Mapping below uses **UI/UX Blueprint IDs**.

---

## A. Marketing and Authentication

### MKT-01 Marketing landing
1. **ID:** MKT-01  
2. **Source:** UX, PRD addendum B  
3. **Required:** Hero, value, CTA, screenshots; guest Sign up / Pricing  
4. **Existing:** None. `/` redirects to `/dashboard`.  
5. **Paths:** `next.config.mjs`  
6. **Missing:** Entire public marketing page  
7. **Reuse:** Bootstrap layout, buttons, cards, theme  
8. **Modify:** `next.config.mjs`, root metadata  
9. **New:** `(marketing layout)` + landing page  
10. **Priority:** P0. Depends on brand copy.

**Status: MISSING**

### MKT-02 Pricing / comparison
1. **ID:** MKT-02  
2. **Source:** UX, BRD §5, Gap A17  
3. **Required:** Plans, seats/branches, FAQ, fee disclosures  
4. **Existing:** None  
5. **Paths:** —  
6. **Missing:** Pricing page. Final prices are an open commercial decision.  
7. **Reuse:** Cards, tables, accordion  
8. **Modify:** none  
9. **New:** pricing page  
10. **Priority:** P0 UI; prices NEEDS VALIDATION until founders approve.

**Status: MISSING**

### AUTH-01 Sign in
1. **ID:** AUTH-01  
2. **Source:** UX, FRD 2.1, SRS AUTH-01, UC-02, INT  
3. **Required:** Email/password, SSO options, MFA branch, workspace routing  
4. **Existing:** Template login; submit redirects home; Jampack branding  
5. **Paths:** `src/app/(auth layout)/auth/login/page.jsx`  
6. **Missing:** Real auth, generic errors, rate limit, MFA, Google/Microsoft  
7. **Reuse:** Auth split layout, password show/hide, keep-me-signed-in checkbox  
8. **Modify:** login page  
9. **New:** API client later  
10. **Priority:** P0

**Status: PLACEHOLDER**

### AUTH-02 Create account
1. **ID:** AUTH-02  
2. **Source:** UX, FRD 2.2, UC-01  
3. **Required:** Name, email, password, terms; verification email; no tenant until verified  
4. **Existing:** Signup form; Create account links to login; Google/Facebook buttons inert  
5. **Paths:** `src/app/(auth layout)/auth/signup/page.jsx`  
6. **Missing:** Registration, validation, terms versioning, working SSO  
7. **Reuse:** Signup layout  
8. **Modify:** signup page  
9. **New:** none for UI shell  
10. **Priority:** P0

**Status: PLACEHOLDER**

### AUTH-03 Verify email
**Status: MISSING** — no route. Source: UX, FRD, SRS. New page on auth layout. P0.

### AUTH-04 Reset password
1. **ID:** AUTH-04  
2. **Source:** UX, FRD, SRS  
3. **Required:** Request + token completion, generic confirmation  
4. **Existing:** Email + “Send Code” UI, no handler  
5. **Paths:** `src/app/(auth layout)/auth/reset-password/page.jsx`  
6. **Missing:** Token flow, password confirmation, session invalidation  
7. **Reuse:** Reset card layout  
8. **Modify:** reset page  
9. **New:** token completion view  
10. **Priority:** P0

**Status: PLACEHOLDER**

### AUTH-05 MFA challenge
**Status: MISSING** — lock-screen is not MFA. Source: UX, INT (TOTP P0). New page. P0.

### AUTH-06 Workspace switcher
**Status: MISSING** — no membership model or chooser. Source: UX, UC-02. New page + later API. P0.

### Google / Microsoft / Facebook / Apple
**Status: MISSING** as integrations. Signup shows non-functional Google/Facebook buttons (**PLACEHOLDER** controls). INT: Google/Microsoft P0; Facebook/Apple conditional P1. No credentials in repo.

---

## B. Onboarding

All SETUP screens: **MISSING**. No wizard routes. `HkFormWizard` is reusable.

| ID | Name | Source | Required | Reuse | New | Priority | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| SETUP-01 | Ownership type | UX, FRD addendum A, UC-01 | Individual/business | Form wizard, radios | Onboarding route group | P0 | MISSING |
| SETUP-02 | Business details | UX, FRD | Name, logo, email, address, timezone | Forms, avatar uploader | Step page | P0 | MISSING |
| SETUP-03 | Branch creator | UX, UC-21 | Hours, address, timezone, resources | Forms, date/time | Step page | P0 | MISSING |
| SETUP-04 | Custom service setup | UX, UC-19 | First service + pricing | Forms, select | Step page; depends CAT-02 | P0 | MISSING |
| SETUP-05 | Invite team | UX, UC-03 | Emails, roles, branches | Forms, table | Step page | P0 | MISSING |
| SETUP-06 | Choose plan | UX, UC-10 | Plan, trial, Stripe checkout | Cards | Step page; Stripe later | P0 | MISSING |
| SETUP-07 | Public profile preview | UX | Website preview + booking CTA | Gallery/cards | Preview page | P0 | MISSING |
| SETUP-08 | Finish checklist | UX | Completion % and missing steps | Progressbar, list | Checklist page | P0 | MISSING |

Wizard must support resume, draft save, and unsaved warning (UX component states). Template wizard does not.

---

## C. Studio Operations

### STU-01 Overview / Dashboard
1. **ID:** STU-01  
2. **Source:** UX, PRD, SRS  
3. **Required:** Cards, tasks, today timeline; role/branch scoped  
4. **Existing:** Generic Jampack analytics dashboard with mock customers/charts  
5. **Paths:** `src/app/(apps layout)/dashboard/page.jsx` and dashboard cards  
6. **Missing:** Studio metrics, setup checklist, queue, real data  
7. **Reuse:** Page header, cards, charts, data table  
8. **Modify:** dashboard page and cards  
9. **New:** today timeline, checklist widgets  
10. **Priority:** P0 after auth/onboarding

**Status: PLACEHOLDER**

### STU-02 Calendar
1. **ID:** STU-02  
2. **Source:** UX, FRD BKG-01, UC-05  
3. **Required:** Branch lanes, artist filters, slot status, book/edit  
4. **Existing:** FullCalendar demo with local events  
5. **Paths:** `src/app/(apps layout)/apps/calendar/`  
6. **Missing:** Booking domain, collisions, timezone, resources  
7. **Reuse:** FullCalendar, drawer, create-event modal  
8. **Modify:** calendar app  
9. **New:** booking API integration  
10. **Priority:** P0

**Status: PLACEHOLDER**

### STU-03 Booking detail
**Status: MISSING**. Calendar drawer is a demo event editor, not booking detail. New page/drawer. P0.

### STU-04 Client directory
1. **ID:** STU-04  
2. **Source:** UX, SRS CRM  
3. **Required:** Search, tags, segments  
4. **Existing:** Contact list/cards demos with static data  
5. **Paths:** `src/app/(apps layout)/apps/contact/*`, `src/data/contact/*`  
6. **Missing:** Tenant clients, tags, permissions  
7. **Reuse:** Contact app chrome, `HkDataTable`  
8. **Modify:** contact list  
9. **New:** client API  
10. **Priority:** P0

**Status: PLACEHOLDER**

### STU-05 Client profile
**Status: PLACEHOLDER** only as `edit-contact` form demo. Timeline, forms, finance, projects missing. Modify contact edit + new profile sections. P0.

### STU-06 Inbox and consultations
**Status: MISSING** as product. Chat/email/pipeline are **PLACEHOLDER** patterns only. New inbox. P0.

### STU-07 Tattoo project workspace
**Status: MISSING**. P1.

### STU-08 Design approval
**Status: MISSING**. UC-12. P1.

### STU-09 Reception queue
**Status: MISSING**. P0/P1 for floor operations.

### STU-10 Consent forms
**Status: MISSING**. UC-13. P0 for pilot visit completion.

### STU-11 Session tracking
**Status: MISSING**. P1.

---

## D. Custom Services and Website

All CAT and WEB screens: **MISSING**. Blog/gallery are not substitutes.

| ID | Name | Source | Reuse | Priority | Status |
| --- | --- | --- | --- | --- | --- |
| CAT-01 | Services list | UX, FRD CAT-01, SV-01–24 | Data table, filters | P0 | MISSING |
| CAT-02 | Service editor | UX, FRD CAT-02 | Forms, TinyMCE, dropzone | P0 | MISSING |
| CAT-03 | Add-on editor | UX, FRD CAT-03 | Forms | P0 | MISSING |
| CAT-04 | Artist + branch eligibility | UX, FRD CAT-04 | Selects, tables | P0 | MISSING |
| CAT-05 | Public service preview | UX, FRD CAT-05 | Cards | P0 | MISSING |
| CAT-06 | Archive / history | UX, FRD CAT-06 | Table, badges | P0 | MISSING |
| WEB-01 | Studio profile builder | UX, FRD WEB-01 | Forms, gallery | P0 | MISSING |
| WEB-02 | Embed generator | UX, UC-11 | Cards, copy field | P1 | MISSING |
| WEB-03 | Public portfolio | UX | Gallery, public layout | P0 | MISSING |

---

## E. Finance and Business

### FIN-01 Invoices
**Status: PLACEHOLDER**. Invoice list demo, static data.  
Paths: `src/app/(apps layout)/apps/invoices/invoice-list/*`, `src/data/invoices/invoice-table.js`.  
Modify into real invoice register. P0.

### FIN-02 Invoice editor
**Status: PLACEHOLDER**. Create/preview demos. No tax snapshot, issue, or immutability. P0.

### FIN-03 Payment collection
**Status: MISSING**. Account page card UI is not a tender workflow and must not store cards. P0 for cash/bank; Stripe after Connect.

### FIN-04 Tax settings
**Status: MISSING**. TAX-001. P0.

### FIN-05 Refunds and reconciliation
**Status: MISSING**. P1.

### FIN-06 Expenses
**Status: MISSING**. P1.

### FIN-07 Artist commissions
**Status: MISSING**. P1.

### FIN-08 Inventory
**Status: MISSING**. INV-001. P1.

### FIN-09 Insurance records
**Status: MISSING**. Document vault only at MVP per BRD. P1/P2.

### FIN-10 Loyalty and gift cards
**Status: MISSING**. UC-16. P2.

### FIN-11 Stripe Connect
**Status: MISSING**. UC-09. No fake onboarding. P1.

### FIN-12 SaaS subscription management
**Status: MISSING**. Profile account page is a **PLACEHOLDER** billing mock. UC-10. P1.

---

## F. Client Experience

| ID | Name | Status | Notes | Priority |
| --- | --- | --- | --- | --- |
| PUB-01 | Public booking | MISSING | Guest flow; same backend rules as embeds | P0 |
| PUB-02 | Client checkout | MISSING | Deposit, policy, verified payment status | P0 |
| CLI-01 | Client portal | MISSING | New portal layout | P1 |
| CLI-02 | Client consent | MISSING | Signature, version | P0 |
| CLI-03 | Aftercare timeline | MISSING | UC-15; no automated medical advice | P1 |
| KSK-01 | Kiosk check-in | MISSING | Purpose-built, session reset | P1 |
| KSK-02 | Kiosk forms | MISSING | Consent + reset | P1 |

---

## G. Platform Administration

| ID | Name | Status | Priority |
| --- | --- | --- | --- |
| ADM-01 | SaaS overview | MISSING | P1 |
| ADM-02 | Tenant details | MISSING | P1 |
| ADM-03 | Feature flags | MISSING | P1 |
| ADM-04 | Provider health | MISSING | P1 |

PRD also lists a Stripe account queue. Treat as part of ADM tenant/Connect oversight; do not invent extra screens beyond documented IDs without approval.

Template integrations pages are unrelated demos.

---

## H. Settings and Reporting

| ID | Name | Closest template | Status | Priority |
| --- | --- | --- | --- | --- |
| SET-01 | Business identity | profile edit | MISSING (profile is PLACEHOLDER) | P0 |
| SET-02 | Branches and hours | none | MISSING | P0 |
| SET-03 | Staff and roles | none | MISSING | P0 |
| SET-04 | Notifications | email demo | MISSING | P0/P1 |
| SET-05 | Custom email domain | none | MISSING | P1 |
| SET-06 | Policies and consent | none | MISSING | P0 |
| SET-07 | Payment and tax | account demo | MISSING | P0/P1 |
| SET-08 | Integrations | `/apps/integrations/*` | PLACEHOLDER | P1 |
| SET-09 | Plan and usage | `/profile/account` | PLACEHOLDER | P1 |
| RPT-01 | Business reporting | dashboard charts | MISSING | P1 |
| RPT-02 | Artist performance | none | MISSING | P1 |
| RPT-03 | Client funnel | none | MISSING | P1 |

---

## Functional requirement families (SRS/FRD)

Every `FR-*-01/02/03` family is **MISSING** as working software. UI placeholders exist only where noted above.

| Family | Name | Screen links | Status |
| --- | --- | --- | --- |
| FR-IAM | Identity, Login & Access | AUTH-01–06 | PLACEHOLDER / MISSING |
| FR-ORG | Organizations & Branches | SETUP-*, SET-02 | MISSING |
| FR-SET | Studio Settings & Branding | SET-* | MISSING |
| FR-STA | Artists & Staff | SET-03, SETUP-05 | MISSING |
| FR-CAT | Services, Estimates & Pricing | CAT-01–06 | MISSING |
| FR-WEB | Public Portfolio & Embeds | WEB-01–03 | MISSING |
| FR-LEAD | Inquiries & Consultations | STU-06, WEB-03 | MISSING |
| FR-BKG | Scheduling & Booking | STU-02, STU-03, PUB-01 | PLACEHOLDER calendar only |
| FR-CRM | Client CRM | STU-04, STU-05 | PLACEHOLDER contacts only |
| FR-PRJ | Tattoo Project Planner | STU-07 | MISSING |
| FR-DSN | Design Review | STU-08 | MISSING |
| FR-FRM | Forms & Consent | STU-10, CLI-02 | MISSING |
| FR-OPS | Reception, Kiosk & Sessions | STU-09, STU-11, KSK-* | MISSING |
| FR-INV | Invoices & Quotes | FIN-01, FIN-02 | PLACEHOLDER |
| FR-PAY | Studio Payments & Ledger | FIN-03, FIN-05 | MISSING |
| FR-CON | Stripe Connect | FIN-11 | MISSING |
| FR-SUB | InkBase Subscriptions | FIN-12, MKT-02 | MISSING |
| FR-FIN | Expenses & Reports | FIN-06, RPT-* | MISSING |
| FR-STK | Inventory | FIN-08 | MISSING |
| FR-INS | Insurance | FIN-09 | MISSING |
| FR-LOY | Loyalty / Gift Cards | FIN-10 | MISSING |
| FR-AFT | Aftercare | CLI-03 | MISSING |
| FR-NOT | Notifications | SET-04 | MISSING |
| FR-MAIL | Custom Email Domain | SET-05 | MISSING |
| FR-AUT | Automation Rules | PRD STU-10 automation | MISSING |
| FR-MKT | Campaigns & Reviews | PRD marketing module | MISSING |
| FR-ANL | Analytics | STU-01, RPT-* | PLACEHOLDER charts |
| FR-INT | Integrations | SET-08 | PLACEHOLDER |
| FR-ADM | Super Admin | ADM-* | MISSING |
| FR-GOV | Audit & Privacy | UC-18 | MISSING |
| FR-LOC | Localization | NFR-09 | MISSING |
| FR-SUP | Support & Operations | ADM | MISSING |

---

## Nonfunctional requirements

| ID | Status | Evidence |
| --- | --- | --- |
| NFR-01 Tenant isolation | MISSING | No tenant data |
| NFR-02 Authentication | MISSING | Placeholder forms |
| NFR-03 Sensitive data | MISSING | No private storage |
| NFR-04 Availability | NEEDS VALIDATION | No production topology |
| NFR-05 Performance | NEEDS VALIDATION | Template not measured for booking p95 |
| NFR-06 Consistency | MISSING | No DB constraints |
| NFR-07 Payments | MISSING | No webhooks |
| NFR-08 Accessibility | NEEDS VALIDATION | Template has mixed semantics; not audited to WCAG 2.2 AA |
| NFR-09 i18n | PARTIAL | English UI only; US defaults not productized |
| NFR-10 Backups | MISSING | No database |
| NFR-11 Audit | MISSING | No audit log |
| NFR-12 Email | MISSING | No mailer |
| NFR-13 Usability | PARTIAL | Template empty/error patterns incomplete vs six required states |
| NFR-14 Privacy | MISSING | No export/delete workflows |
| NFR-15 Reliability | MISSING | No workers |

---

## Use case coverage

| Use case | Status |
| --- | --- |
| UC-01 Create account and onboard | MISSING (placeholder signup) |
| UC-02 Secure login and workspace | MISSING (placeholder login) |
| UC-03 Invite artist | MISSING |
| UC-04 Inquiry to consultation | MISSING |
| UC-05 Book and confirm | MISSING |
| UC-06 Walk-in cash | MISSING |
| UC-07 Bank transfer reconcile | MISSING |
| UC-08 Taxed invoice split payment | MISSING |
| UC-09 Connect Stripe | MISSING |
| UC-10 SaaS subscription | MISSING |
| UC-11 Embed booking | MISSING |
| UC-12 Design approval | MISSING |
| UC-13 Consent and session | MISSING |
| UC-14 Branded notification | MISSING |
| UC-15 Aftercare | MISSING |
| UC-16 Loyalty / gift card | MISSING |
| UC-17 Inventory | MISSING |
| UC-18 Export/delete client data | MISSING |
| UC-19 Publish custom service | MISSING |
| UC-20 Google/Microsoft join | MISSING |
| UC-21 Second branch | MISSING |
| UC-22 Custom mail domain | MISSING |
| UC-23 Cancel and fill slot | MISSING |
| UC-24 Split tender refund | MISSING |
| UC-25 Multi-session check-in | MISSING |
| UC-26 Cross-tenant deny | MISSING |

---

## Architecture acceptance tests

AT-01 through AT-10 and AT-SVC-01 through AT-SVC-12 cannot be executed. No API, database, or booking engine exists. Status: **MISSING**.

---

## Open decisions that block “EXISTING” claims

From BRD/PRD/Gap Audit, still open:

- Final plan prices, trial length, quotas (A17)
- US LLC and Stripe verification (A24)
- Connect charge model
- Social login as pilot priority vs later
- State consent/minor rules (A12)
- Brand identity beyond product name

These do not change the current implementation status: the product is unimplemented on top of a reusable template.
