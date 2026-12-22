# InkBase Pro — Existing Codebase Audit

**Audit date:** 22 December 2026  
**Auditor role:** Senior Software Architect / Technical Lead  
**Scope:** Complete inspection of the local workspace and the public GitHub repository, cross-referenced against InkBase Pro v4 product documentation.  
**Execution gate:** This document is an audit deliverable only. No application code, dependencies, or framework versions were changed.

---

## 1. Audit sources inspected

### 1.1 Local workspace

| Path | Finding |
| --- | --- |
| `D:\Ink-Base_pro` | Not a git repository. Contains only the ThemeForest pack and `__MACOSX` metadata. |
| `D:\Ink-Base_pro\next_jampack_themeforest_pack\` | Hencework **Jampack Next.js SaaS App Template** v1.2.2, three layout variants. |
| `...\next-jampack\classic\` | **Primary candidate application.** Matches GitHub `main`. |
| `...\next-jampack\horizontal\` | Alternate horizontal-menu layout of the same template. |
| `...\next-jampack\compact\` | Alternate compact-menu layout of the same template. |
| `...\documentation\Documentation.txt` | Points to https://jampack.hencework.com/documentation/introduction |
| `...\Installation.txt` | Template install instructions. |

`node_modules` is **not installed** in the classic app. `package-lock.json` is present, so npm is the lockfile package manager.

### 1.2 GitHub repository

- URL: https://github.com/Softorica/ink-base-pro
- Default branch: `main`
- HEAD: `7073d627428fd9863215062b726959545917048a`
- Latest commit message: *Replace the recreated InkBase frontend with the original Jampack Classic template.*
- Current tree: flattened Jampack Classic (`package.json`, `src/`, `next.config.mjs`, `netlify.toml`).
- Product documentation files are **not** present on current `main`.
- Earlier commits on `main` previously added InkBase product docs and a custom InkBase frontend. Those screens are **not** in the current tree and must not be treated as existing implementation.

### 1.3 Product documentation

The v4 pack was **not** in the local workspace or on current GitHub `main`. It was located at:

- `C:\Users\Ahmad\Downloads\Documentations\`
- Duplicate copy: `C:\Users\Ahmad\Downloads\Documentations (1)\`

Documents read:

1. `README_START_HERE.md`
2. InkBase Pro BRD v4
3. InkBase Pro PRD v4
4. InkBase Pro UIUX Blueprint v4
5. InkBase Pro Use Cases v4
6. InkBase Pro SRS v4
7. InkBase Pro FRD v4
8. InkBase Pro Architecture API v4
9. InkBase Pro Free API Integration Matrix v4
10. InkBase Pro Gap Audit Document Checklist v4
11. InkBase Pro Diagram Atlas v4

**Gap:** product documentation is not versioned inside the current repository.

---

## 2. Confirmed existing technology stack

The existing application is the **Jampack Classic** Next.js admin template. Full detail is in `INKBASE_TEMPLATE_TECH_STACK.md`.

| Concern | Confirmed value |
| --- | --- |
| Framework | Next.js **15.5.7** (App Router) |
| UI library | React **19** / React DOM **19** |
| Language | **JavaScript / JSX** (`jsconfig.json`, no TypeScript app sources) |
| Package manager | **npm** (`package-lock.json`) |
| UI kit | **Bootstrap 5.3.8** + **react-bootstrap 2.10.10** |
| Styling | Sass (`sass` 1.91.0) + compiled Bootstrap CSS + Jampack SCSS |
| Routing | Next.js App Router route groups |
| State | React Context + `useReducer` (`GolobalStateProvider.js`) |
| Auth | Template forms only. No session, JWT, cookie, or identity provider. |
| API | **None.** No `fetch`, Axios, or `/api` routes in `src`. |
| Database | **None.** |
| Backend | **None.** |
| Tests | No application test suite. Only vendored gantt `date_utils.test.js`. |
| Deploy (GitHub) | `netlify.toml` with `@netlify/plugin-nextjs`, Node 22 |

**Stack preservation rule:** transform this template in place. Do not migrate to Tailwind, shadcn/ui, TypeScript-only, Next.js 16, or a newly generated dashboard.

---

## 3. Existing application structure

Classic app root (local):

```
next_jampack_themeforest_pack/next-jampack/classic/
  package.json
  package-lock.json
  next.config.mjs
  jsconfig.json
  .eslintrc.json
  src/
    app/
      layout.js
      not-found.jsx
      (apps layout)/
      (auth layout)/
    assets/
    components/
    context/
    data/
    layout/
    styles/
```

GitHub `main` uses the same tree with `classic/` contents at repository root.

### 3.1 Entry points

| File | Role |
| --- | --- |
| `src/app/layout.js` | Root layout. Loads DM Sans, Bootstrap CSS, Jampack SCSS, `ThemeProvider`, `GlobalStateProvider`. Metadata still says “Jampack”. |
| `src/app/(apps layout)/layout.jsx` | Authenticated-looking shell: sidebar + top nav + footer. **No auth guard.** |
| `src/app/(auth layout)/layout.jsx` | Auth page wrapper. |
| `next.config.mjs` | Permanent redirect `/` → `/dashboard`. Sass quietDeps. |

### 3.2 Layout, navigation, header

| Component | Path | Behavior |
| --- | --- | --- |
| App shell | `src/layout/apps-layout/index.jsx` | Vertical layout, sidebar collapse on `/apps/*` at ≥1200px. |
| Sidebar | `src/layout/Sidebar/Sidebar.jsx` | Renders `SidebarMenu`. Not permission-aware. |
| Menu data | `src/layout/Sidebar/SidebarMenu.jsx` | Template apps: Chat, Calendar, Email, Scrumboard, Contact, File Manager, Gallery, Todo, Blog, Invoices, Integrations, Auth, Profile. |
| Alternate menu | `src/layout/Sidebar/VerticalNav2/MenuList.js` | Unused alternate nav dataset. |
| Top nav | `src/layout/Header/TopNav.jsx` | Search, notifications, theme switcher, demo avatars. |
| Footer | `src/layout/Footer/PageFooter.jsx` | “Jampack © …” |
| Theme | `src/layout/theme-provider/*` | Light/dark via `data-bs-theme` and `localStorage`. Root `<html>` starts as `data-bs-theme="dark"`. |

### 3.3 State management

`src/context/GolobalStateProvider.js` (filename typo is original) holds:

- `layoutState` — sidebar/topnav
- `chatState`, `chatPopupState`, `emailState`, `todoState` — template demo apps

There is no tenant, user, role, branch, or API cache state.

### 3.4 Data layer

All lists are static demo modules under `src/data/`:

- `dashboard/`, `contact/`, `invoices/`, `chat/`, `blog/`, `todo/`, `file-manager/`

These are **template mock data**, not InkBase production data.

---

## 4. Existing screens and routes

All routes below render. None call a backend. Status for InkBase product use is **PLACEHOLDER** unless noted.

### 4.1 App shell routes

| Route | File | Template purpose | InkBase reuse potential |
| --- | --- | --- | --- |
| `/dashboard` | `src/app/(apps layout)/dashboard/page.jsx` | Generic analytics dashboard with Apex/amCharts cards and “New Customers” table | Modify into STU-01 |
| `/apps/calendar` | `.../apps/calendar/page.jsx` | FullCalendar demo with local events | Modify into STU-02 |
| `/apps/contact/contact-list` | `.../contact/contact-list/page.jsx` | Contact directory demo | Modify into STU-04 |
| `/apps/contact/contact-cards` | `.../contact/contact-cards/page.jsx` | Card directory demo | Optional STU-04 alternate view |
| `/apps/contact/edit-contact` | `.../contact/edit-contact/page.jsx` | Contact form demo | Modify toward STU-05 |
| `/apps/chat/chats` | `.../chat/chats/page.jsx` | Chat demo | Partial pattern for STU-06 |
| `/apps/chat/groups` | `.../chat/groups/page.jsx` | Group chat demo | Low |
| `/apps/chat/contact` | `.../chat/contact/page.jsx` | Chat contacts demo | Low |
| `/apps/email` | `.../email/page.jsx` | Mailbox demo | Partial pattern for inbox, not STU-06 as specified |
| `/apps/invoices/invoice-list` | `.../invoices/invoice-list/page.jsx` | Invoice table demo | Modify into FIN-01 |
| `/apps/invoices/create-invoice` | `.../invoices/create-invoice/page.jsx` | Invoice editor demo | Modify into FIN-02 |
| `/apps/invoices/invoice-preview` | `.../invoices/invoice-preview/page.jsx` | Invoice preview demo | Modify into FIN-02 preview |
| `/apps/invoices/invoice-templates` | `.../invoices/invoice-templates/page.jsx` | Template picker demo | Low / later |
| `/apps/gallery` | `.../gallery/page.jsx` | Image gallery demo | Partial pattern for WEB-03 / portfolio |
| `/apps/file-manager/list-view` | `.../file-manager/list-view/page.jsx` | File list demo | Partial pattern for private files |
| `/apps/file-manager/grid-view` | `.../file-manager/grid-view/page.jsx` | File grid demo | Partial pattern for private files |
| `/apps/integrations/all-apps` | `.../integrations/all-apps/page.jsx` | Integrations catalog demo | Modify into SET-08 |
| `/apps/integrations/app-detail` | `.../integrations/app-detail/page.jsx` | Integration detail demo | Modify into SET-08 |
| `/apps/integrations/integration` | `.../integrations/integration/page.jsx` | Integration settings demo | Modify into SET-08 |
| `/apps/scrumboard/*` | kanban/pipeline/project-board | Kanban demos | Partial pattern for STU-06 pipeline only |
| `/apps/todo/*` | task-list / gantt | Todo demos | Low |
| `/apps/blog/*` | posts / add / detail | Blog CMS demo | Low; not the public portfolio |
| `/apps/chat-popup/*` | DM / chatbot | Popup demos | Low |
| `/profile` | `.../profile/page.jsx` | User profile demo | Modify later for staff profile |
| `/profile/edit-profile` | `.../profile/edit-profile/page.jsx` | Edit profile demo | Modify later |
| `/profile/account` | `.../profile/account/page.jsx` | Account/billing demo UI | Partial pattern for SET-09 / FIN-12, not real billing |
| `/error-404` | `.../error-404/page.jsx` | 404 page | Reuse |
| `/error-503` | auth layout 503 | 503 page | Reuse |

### 4.2 Auth routes

| Route | File | Verified behavior |
| --- | --- | --- |
| `/auth/login` | `.../auth/login/page.jsx` | Form submit does `router.push("/")`. No credential check. Branding is Jampack. Forgot-password link is `#`. |
| `/auth/login/simple` | `.../login/simple/page.jsx` | Alternate visual only. |
| `/auth/login/classic` | `.../login/classic/page.jsx` | Alternate visual only. |
| `/auth/signup` | `.../auth/signup/page.jsx` | “Create account” is a Link to `/auth/login`. Google/Facebook buttons have no OAuth. |
| `/auth/signup/simple` | `.../signup/simple/page.jsx` | Alternate visual only. |
| `/auth/signup/classic` | `.../signup/classic/page.jsx` | Alternate visual only. |
| `/auth/reset-password` | `.../auth/reset-password/page.jsx` | Email field + “Send Code”. No submit handler, no API. |
| `/auth/lock-screen` | `.../auth/lock-screen/page.jsx` | Unlock redirects to `/`. Not MFA. |

### 4.3 Missing route classes

There is **no** public marketing layout, no `/pricing`, no onboarding wizard routes, no client portal, no kiosk, no super-admin, no public studio slug routes, and no Next.js `middleware` for session protection.

---

## 5. Authentication, API, and backend findings

Verified by source inspection:

1. Login success is a client-side redirect. Any username/password proceeds.
2. Signup does not create an account.
3. Reset password does not send mail or accept a token.
4. No MFA challenge screen exists.
5. No workspace switcher exists.
6. App routes are reachable without login because `/` redirects to `/dashboard` and there is no middleware.
7. No environment-based API base URL exists.
8. No Django, DRF, PostgreSQL, Redis, Celery, MinIO, or Stripe code exists.
9. Invoice, calendar, contact, and dashboard screens operate on in-memory/static demo data.

**Conclusion:** the repository is a UI template foundation. It is not an InkBase Pro product implementation.

---

## 6. Reusable template components

These should be reused, not replaced:

| Component | Path | Intended InkBase use |
| --- | --- | --- |
| `HkDataTable` | `src/components/@hk-data-table/` | Directories, invoices, services, tenants |
| `HkFormWizard` | `src/components/@hk-form-wizard/` | Onboarding SETUP-01–08 (needs resume/draft behavior added) |
| `HkDropZone` / uploaders | `@hk-drop-zone`, `@hk-avatar-uploader`, `@hk-imag-uploader` | Logos, portfolio, consent attachments |
| `HkAlert`, `HkBadge`, `HkLoader` | matching `@hk-*` folders | Status, empty/error, loading |
| `HkTags`, `HkChips` | matching folders | Client tags, service tags |
| Date pickers | `react-datepicker`, `react-bootstrap-daterangepicker` | Hours, invoices, reports |
| `react-select` | dependency | Artist/branch/service selectors |
| FullCalendar | `@fullcalendar/*` | STU-02 calendar |
| ApexCharts / amCharts | dashboard charts | STU-01 / RPT-* after real data exists |
| SweetAlert2 / Toastify | dependencies | Confirmations and toasts |
| TinyMCE | `@tinymce/tinymce-react` | Service descriptions, consent text, email templates |
| Drag and drop | `@hello-pangea/dnd` | Optional calendar/pipeline interactions |
| Form wizard / Bootstrap forms | react-bootstrap `Form` | All CRUD forms |

---

## 7. Responsive behavior and assets

- Bootstrap breakpoints are the template foundation: typically 576 / 768 / 992 / 1200 / 1400.
- UIUX Blueprint requires verification at **360px**, tablet, and desktop. 360px is below Bootstrap `sm` and must be tested explicitly.
- Font: **DM Sans** via `next/font/google`.
- Icons: Tabler, React Feather, Bootstrap Icons, Remix Icon, Font Awesome, plus several bundled icon fonts.
- Theme tokens live in `src/styles/scss/variables.scss` (teal primary `#007D88`).
- Brand assets are Jampack logos (`logo-light.svg`, `logo-dark.svg`).

---

## 8. Tests, build, and deployment

| Item | Status |
| --- | --- |
| `npm run dev` / `build` / `start` / `lint` | Present in `package.json` |
| ESLint | `next/core-web-vitals` |
| Application unit tests | Missing |
| E2E tests | Missing |
| CI | Missing in local pack; GitHub has Netlify build config |
| Production build executed in this audit | **Not run** — `node_modules` absent; audit gate forbids dependency changes. Build verification belongs to Phase 1 after approval. |

---

## 9. What already exists vs what is missing

### Exists (template capability)

- Runnable Next.js admin shell
- Auth page layouts
- Dashboard, calendar, contacts, invoices, gallery, files, integrations, profile
- Reusable tables, forms, modals/drawers, charts, uploaders
- Light/dark theme
- Responsive admin chrome

### Missing (InkBase product)

- Product identity, marketing site, pricing
- Real authentication, email verification, MFA, SSO, workspace switcher
- Multi-tenant organization/branch model
- Onboarding SETUP-01–08
- Custom service catalog CAT-01–06
- Public booking, checkout, client portal, kiosk
- Consent, projects, design approval, reception, sessions
- Real finance: tax snapshots, cash/bank/Stripe, refunds, Connect, SaaS billing
- Settings, reporting, super admin
- Django modular monolith and all persistence
- Permission-aware navigation and six required screen states

---

## 10. Conflicts between current implementation and product requirements

1. **Product vs template purpose.** Current UI is a generic SaaS demo branded Jampack. Requirements are tattoo-studio operations.
2. **Root redirect.** `/` → `/dashboard` conflicts with MKT-01 marketing landing and guest public routes.
3. **Unauthenticated app access.** Conflicts with IAM, tenant isolation, and NFR-01/NFR-02.
4. **Screen ID drift in docs.** UI/UX Blueprint IDs (authoritative for mapping per directive) differ from older PRD/SRS IDs (`ORG-01` vs `SETUP-01`, `STU-05` invoice vs `FIN-02`). Mapping uses UI/UX Blueprint IDs and records the crosswalk.
5. **Architecture frontend stack vs existing template.** Architecture/SRS specify Next.js 16, TypeScript, Tailwind, shadcn/ui, TanStack Query, Zustand, React Hook Form, Zod. The existing template is Next.js 15.5.7, JavaScript, Bootstrap, Sass, Context. **This audit follows the preservation directive:** keep the template stack. Backend remains Django/DRF/PostgreSQL/Redis as specified.
6. **Social login.** Signup shows Google and Facebook buttons with no providers. Integration Matrix: Google + Microsoft are P0; Facebook and Apple are conditional P1.
7. **Payments.** Account page shows card UI. Requirements forbid storing raw card data and require Stripe-hosted flows plus webhook verification.
8. **Documentation location.** Specs are outside the repo.
9. **Workspace vs GitHub layout.** Local workspace is the ThemeForest pack; GitHub `main` is flattened Classic. Implementation must pick one working root.
10. **Previous InkBase frontend.** GitHub history shows a replaced custom frontend. Current `main` is the original template. Do not assume those earlier screens still exist.

---

## 11. Backend and database gaps

The target architecture is a Django modular monolith with DRF, PostgreSQL, and Redis. None of that exists. See `INKBASE_ARCHITECTURE_GAP_REPORT.md`.

Until the backend exists, frontend work must be labeled as prototype UI. Mock template data must not be presented as production studio data.

---

## 12. Recommended implementation sequence

See `INKBASE_MODULE_IMPLEMENTATION_ROADMAP.md`.

High level:

1. **Phase 0 (this audit)** — complete; wait for approval.
2. **Phase 1** — repository alignment, product docs in-repo, InkBase shell/IA, marketing + auth UI on the existing template, no fake provider credentials.
3. **Phase 2** — Django foundation: identity, tenancy, `/api/v1`, sessions.
4. **Phase 3** — onboarding + custom services + public profile.
5. **Phase 4** — booking, clients, consent, checkout (pilot MVP).
6. **Phase 5** — finance, Connect, subscriptions.
7. **Phase 6** — projects, aftercare, inventory, kiosk, admin, reports.

---

## 13. Phase 1 exact files (proposed; not modified)

Phase 1 starts only after approval. Proposed modifications, all on the Classic app:

**Repository / docs**

- Add product docs under `docs/` (copied from the v4 pack).
- Keep the six audit files at repo root.

**Shell and identity**

- `src/app/layout.js`
- `src/layout/Sidebar/SidebarMenu.jsx`
- `src/layout/Sidebar/Sidebar.jsx`
- `src/layout/Header/TopNav.jsx`
- `src/layout/Footer/PageFooter.jsx`
- `src/layout/apps-layout/index.jsx`
- `next.config.mjs` (stop sending `/` to `/dashboard` once MKT-01 exists)

**Auth UI (template pages adapted, still no fake backend success)**

- `src/app/(auth layout)/auth/login/page.jsx`
- `src/app/(auth layout)/auth/signup/page.jsx`
- `src/app/(auth layout)/auth/reset-password/page.jsx`
- New: verify-email, MFA, workspace-switcher pages using the existing auth layout

**Marketing**

- New public route group using existing Bootstrap/Jampack styles: landing + pricing

**Unchanged in Phase 1**

- `package.json` / lockfile / dependency versions
- Compact and Horizontal variants
- Backend (documented only)

---

## 14. Testing strategy

Until Django exists:

1. `npm install` only if `node_modules` is missing, using the existing lockfile. No upgrades.
2. `npm run lint`
3. `npm run build`
4. Manual route smoke of every existing template route
5. After Phase 1 UI: keyboard navigation, 360 / tablet / desktop, empty/loading/error states on new shells
6. Label prototype screens clearly

After backend exists:

1. pytest for tenant isolation (AT-01, UC-26)
2. Booking collision tests (AT-02)
3. Stripe webhook replay/idempotency (AT-03)
4. Playwright smoke of AUTH → SETUP → first service → public booking
5. Permission tests: receptionist cannot open owner tax settings

---

## 15. Audit conclusion

The existing codebase is a complete Jampack Classic Next.js 15 / React 19 / Bootstrap 5 admin template with demo apps and **zero** InkBase domain functionality, backend, or persistence. It is a valid visual and component foundation. Transforming it requires incremental replacement of information architecture and screens, plus a new Django backend. Implementation must not start until this audit is approved.
