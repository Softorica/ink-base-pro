# InkBase Pro — Template Reuse Matrix

**Audit date:** 22 December 2026  
**Foundation:** Jampack Classic  
**Local path prefix:** `next_jampack_themeforest_pack/next-jampack/classic/`  
**GitHub path prefix:** repository root  

Reuse policy: keep the template component. Adapt labels, data, and routes. Create a new screen only when no template pattern exists.

Legend:

- **Reuse directly** — keep with branding/copy changes only
- **Modify** — same component/page, new domain behavior
- **Pattern only** — borrow layout, do not keep the demo domain
- **New** — no adequate template screen
- **Retire from nav** — leave files until replacement exists; remove from InkBase IA

---

## 1. Shell and infrastructure

| Template asset | Path | Decision | Notes |
| --- | --- | --- | --- |
| Root layout | `src/app/layout.js` | Modify | InkBase metadata, keep providers and fonts |
| Apps layout | `src/layout/apps-layout/index.jsx` | Modify | Add org/branch context later; keep chrome |
| Auth layout | `src/app/(auth layout)/layout.jsx` | Reuse directly | Restyle copy/brand |
| Sidebar | `src/layout/Sidebar/*` | Modify | Replace `SidebarMenu` IA; add permission filtering |
| Top nav | `src/layout/Header/TopNav.jsx` | Modify | Workspace/branch switcher, real user menu |
| Footer | `src/layout/Footer/PageFooter.jsx` | Modify | InkBase legal links |
| Theme provider | `src/layout/theme-provider/*` | Reuse directly | Keep light/dark |
| Global context | `src/context/*` | Modify | Keep layout reducer; do not overload demo reducers |
| SCSS tokens | `src/styles/scss/variables.scss` | Modify later | After brand approval |
| 404 / 503 | `not-found.jsx`, error pages | Reuse directly | Product copy |
| Next config redirect | `next.config.mjs` | Modify | `/` must become marketing, not dashboard |

---

## 2. Reusable widgets

| Component | Decision | InkBase use |
| --- | --- | --- |
| `@hk-data-table` | Reuse directly | Clients, invoices, services, tenants, inventory |
| `@hk-form-wizard` | Modify | Onboarding; add draft/resume/unsaved warning |
| `@hk-drop-zone` | Modify | Private uploads with type/size rules |
| `@hk-avatar-uploader` | Reuse directly | Staff/client/studio avatar |
| `@hk-imag-uploader` | Modify | Portfolio with public/private flag |
| `@hk-alert` | Reuse directly | Server/validation banners |
| `@hk-badge` | Reuse directly | Booking/payment statuses |
| `@hk-loader` | Reuse directly | Loading states |
| `@hk-tags` / `@hk-chips` | Reuse directly | Client tags, service tags |
| `@hk-tooltip` | Reuse directly | Field help |
| `@hk-accordion` / collapse | Reuse directly | Settings, FAQs |
| `@hk-progressbar` | Reuse directly | SETUP-08 checklist |
| `@hk-input-spinner` | Reuse directly | Durations, quantities |
| TinyMCE editor | Modify | Service description, consent, email templates |
| FullCalendar page | Modify | STU-02 |
| Apex/amCharts | Pattern only | Reports after real aggregates exist |
| SweetAlert2 / Toastify | Reuse directly | Confirm/cancel, save success |
| react-select | Reuse directly | Artist, branch, service pickers |
| Date pickers | Reuse directly | Hours, invoices, reports |
| Kanban / DnD | Pattern only | STU-06 lead pipeline if needed |
| Gantt | Retire from nav | Not a documented studio screen |

Every reused widget still needs the six UIUX states: loading, empty, success, validation failure, server failure, permission denied. Most template widgets only cover the populated demo state.

---

## 3. Template screens → InkBase screens

| Template route | Decision | Target screen ID | Why |
| --- | --- | --- | --- |
| `/dashboard` | Modify | STU-01 | Same shell; replace analytics demo with studio overview |
| `/apps/calendar` | Modify | STU-02 | FullCalendar already present |
| `/apps/contact/contact-list` | Modify | STU-04 | Directory table/search pattern |
| `/apps/contact/contact-cards` | Pattern only | STU-04 | Optional card view |
| `/apps/contact/edit-contact` | Modify | STU-05 | Profile form pattern |
| `/apps/chat/chats` | Pattern only | STU-06 | Conversation layout; domain is consultations, not generic chat |
| `/apps/email` | Pattern only | STU-06 / SET-04 | Mail chrome only |
| `/apps/scrumboard/pipeline` | Pattern only | STU-06 | Lead stages |
| `/apps/invoices/invoice-list` | Modify | FIN-01 | Table + status badges |
| `/apps/invoices/create-invoice` | Modify | FIN-02 | Editor layout |
| `/apps/invoices/invoice-preview` | Modify | FIN-02 | Preview/PDF pattern |
| `/apps/invoices/invoice-templates` | Retire from nav | — | Not a documented MVP screen |
| `/apps/gallery` | Pattern only | WEB-01 / WEB-03 | Media grid |
| `/apps/file-manager/*` | Pattern only | private files | Must become private storage UI |
| `/apps/integrations/*` | Modify | SET-08 | Connection cards |
| `/profile` | Modify | staff profile | Not a client profile |
| `/profile/edit-profile` | Modify | staff profile | |
| `/profile/account` | Pattern only | SET-09 / FIN-12 | Billing UI only; no card storage |
| `/auth/login` | Modify | AUTH-01 | Keep split layout; add real auth later |
| `/auth/signup` | Modify | AUTH-02 | Remove non-working social buttons until providers exist |
| `/auth/reset-password` | Modify | AUTH-04 | Split request vs token completion |
| `/auth/lock-screen` | Retire from nav | — | Not MFA |
| `/auth/login/simple` `/classic` | Retire from nav | — | Duplicate template variants |
| `/auth/signup/simple` `/classic` | Retire from nav | — | Duplicate template variants |
| `/apps/todo/*` | Retire from nav | — | Unrelated |
| `/apps/blog/*` | Retire from nav | — | Not WEB-03 |
| `/apps/chat-popup/*` | Retire from nav | — | Unrelated |
| Horizontal / Compact apps | Do not transform | — | Out of scope |

---

## 4. Screens that must be newly implemented

These have no adequate template page.

### Marketing and access
- MKT-01 Marketing landing
- MKT-02 Pricing
- AUTH-03 Verify email
- AUTH-05 MFA challenge
- AUTH-06 Workspace switcher

### Onboarding
- SETUP-01 through SETUP-08 (wizard can reuse `HkFormWizard` + auth/app chrome)

### Studio operations
- STU-03 Booking detail
- STU-07 Project workspace
- STU-08 Design approval
- STU-09 Reception queue
- STU-10 Forms and consent
- STU-11 Session tracking

### Catalog and website
- CAT-01 through CAT-06
- WEB-01, WEB-02, WEB-03

### Finance
- FIN-03 Collect payment
- FIN-04 Tax settings
- FIN-05 Refunds / reconciliation
- FIN-06 Expenses
- FIN-07 Commissions
- FIN-08 Inventory
- FIN-09 Insurance
- FIN-10 Loyalty / gift cards
- FIN-11 Stripe Connect
- FIN-12 SaaS subscription

### Client / kiosk / admin
- PUB-01, PUB-02
- CLI-01, CLI-02, CLI-03
- KSK-01, KSK-02
- ADM-01 through ADM-04

### Settings and reporting
- SET-01 through SET-07, SET-09
- SET-08 can start from integrations demos
- RPT-01, RPT-02, RPT-03

---

## 5. Demo data policy

| Dataset | Path | Policy |
| --- | --- | --- |
| Dashboard tables/charts | `src/data/dashboard/*` | Template mock. Do not present as studio KPIs. |
| Contacts | `src/data/contact/*` | Template mock. Replace with API clients. |
| Invoices | `src/data/invoices/*` | Template mock. Replace with API invoices. |
| Chat / email / todo / blog / files | `src/data/*` | Remain only while those demo routes exist. |

Prototype screens may use clearly labeled fixtures during UI work. Fixtures are not production data.

---

## 6. Navigation reuse

Current groups: Dashboard, Apps, Pages, Documentation.

Target studio nav (PRD addendum, permission-filtered):

- Overview, Inbox, Calendar, Clients, Tattoo Projects, Services, Portfolio, Sales/Invoices, Finance, Staff, Inventory, Aftercare, Reports, Settings

Solo-artist reduced nav:

- Today, Requests, Calendar, Clients, Services, Payments

Implementation: keep `Sidebar.jsx` rendering engine; replace menu model; hide items by role/plan. Do not build a second sidebar.

---

## 7. What must not be reused as product behavior

- Login redirect without authentication
- Signup link that skips account creation
- Invoice totals from static JS objects
- Calendar events from `Events.jsx` demo list
- Account page card numbers
- Public gallery images as client medical/progress photos
- “Keep me logged in” checkbox with no session policy
- Root redirect that bypasses marketing and auth
