# InkBase Pro — Module Implementation Roadmap

**Audit date:** 22 December 2026  
**Constraint:** Incremental delivery. No whole-platform rewrite. Preserve Jampack Classic stack.  
**Gate:** Implementation starts only after audit approval.

Priority labels follow product docs: **P0** pilot foundation, **P1** launch extension, **P2** later scale.

---

## 1. Working-root decision (before any code)

The local workspace is the ThemeForest pack. GitHub `main` is flattened Classic. Phase 1 must use **one** application root:

**Recommended:** treat Jampack Classic as the app root, matching GitHub `main`. Leave Horizontal/Compact untouched.

Also copy the v4 documentation pack into `docs/` so future work does not depend on Downloads.

---

## 2. Phase plan

### Phase 0 — Audit (this delivery)

- Complete codebase and documentation audit
- Write the six required reports
- Stop for approval

### Phase 1 — Foundation shell and access UI (P0, frontend only)

Goal: the template looks and navigates like InkBase Pro without pretending a backend exists.

1. Align repo root / docs
2. Rebrand metadata, logos, footer, auth copy
3. Replace sidebar IA with studio navigation (static, not yet permission-live)
4. Remove `/` → `/dashboard` redirect; add MKT-01 and MKT-02 using existing styles
5. Adapt AUTH-01, AUTH-02, AUTH-04 layouts
6. Add AUTH-03, AUTH-05, AUTH-06 **UI shells** with honest “backend not connected” handling
7. Add empty/loading/error state patterns
8. Hide unrelated template apps from navigation; do not delete their files yet
9. `npm run lint` and `npm run build`

Out of scope: Django, Stripe, real OAuth, fake login success.

### Phase 2 — Backend foundation (P0)

Goal: real identity and tenancy.

1. Create Django 5.2 + DRF modular monolith
2. PostgreSQL + Redis locally
3. User, Organization, Membership, Branch
4. `/api/v1/auth/*`, `/me/memberships`, organizations, branches
5. Cookie sessions, CSRF, Argon2id, email verification, password reset
6. MFA TOTP
7. Audit log for auth and membership events
8. Connect Next.js auth screens to the API
9. Route protection for studio shell
10. pytest for login, verification, cross-tenant denial

Google/Microsoft only after real OAuth apps exist.

### Phase 3 — Onboarding and catalog (P0)

SETUP-01–08, CAT-01–06, WEB-01 preview.

- Individual vs business uses the same Organization model
- Default branch even for solo artists
- Custom services SV-01–SV-24
- Draft/publish/archive
- Plan selection UI may exist, but entitlements activate only after Stripe Billing webhooks in a later finance phase. Until Stripe is configured, trial/plan state must be explicit and non-fake.

### Phase 4 — Pilot operations (P0)

STU-01–06, STU-09–11, PUB-01–02, CLI-02, FIN-01–04 cash/bank path.

Pilot MVP exit (PRD): public profile, inquiries, booking, deposit/cash/bank, consent, invoice, notifications.

Stripe card collection waits for Connect eligibility and credentials.

### Phase 5 — Money movement and platform billing (P1)

FIN-05, FIN-11, FIN-12, SET-07, SET-09, ADM billing oversight.

- Separate SaaS vs studio ledgers
- Webhook inbox + idempotency
- No raw cards
- Hosted Stripe onboarding only

### Phase 6 — Tattoo differentiation (P1)

STU-07, STU-08, CLI-01, CLI-03, FIN-07, FIN-08, aftercare.

### Phase 7 — Scale surfaces (P1/P2)

Kiosk, super admin, custom email domain, reports, loyalty, insurance, automations, campaigns.

P2 items from PRD: automations, advanced loyalty/BI, industry packs. Do not start these before the pilot slice works.

---

## 3. Module dependency order

```
Docs + repo alignment
  -> Shell / IA / marketing
    -> Auth UI
      -> Django identity + tenancy
        -> Onboarding
          -> Branches + staff
            -> Custom services
              -> Public profile
                -> Booking + clients + consent
                  -> Invoices + cash/bank
                    -> Notifications
                      -> Stripe Billing / Connect
                        -> Projects / aftercare / inventory
                          -> Admin / reports / kiosk
```

---

## 4. Phase 1 exact file list

These files are proposed for the first implementation pass after approval. They have **not** been modified.

### Modify

- `next.config.mjs`
- `src/app/layout.js`
- `src/layout/apps-layout/index.jsx`
- `src/layout/Sidebar/Sidebar.jsx`
- `src/layout/Sidebar/SidebarMenu.jsx`
- `src/layout/Header/TopNav.jsx`
- `src/layout/Footer/PageFooter.jsx`
- `src/app/(auth layout)/auth/login/page.jsx`
- `src/app/(auth layout)/auth/signup/page.jsx`
- `src/app/(auth layout)/auth/reset-password/page.jsx`
- `src/app/(apps layout)/dashboard/page.jsx` (copy/IA only; keep widgets)

If the working root is the local pack, prefix each path with `next_jampack_themeforest_pack/next-jampack/classic/`.

### Add

- `docs/` product documentation pack
- `src/app/(marketing layout)/layout.jsx`
- `src/app/(marketing layout)/page.jsx` (MKT-01)
- `src/app/(marketing layout)/pricing/page.jsx` (MKT-02)
- `src/app/(auth layout)/auth/verify-email/page.jsx` (AUTH-03)
- `src/app/(auth layout)/auth/mfa/page.jsx` (AUTH-05)
- `src/app/(auth layout)/auth/workspaces/page.jsx` (AUTH-06)
- Shared state components for empty/error/permission, built from existing `@hk-alert` / `@hk-loader`

### Do not change in Phase 1

- `package.json` dependency versions
- Compact / Horizontal variants
- Django backend
- Stripe / OAuth credentials
- Template demo app source files, except navigation visibility

---

## 5. Testing strategy by phase

| Phase | Tests |
| --- | --- |
| 1 | lint, production build, route smoke, 360/tablet/desktop, keyboard nav on new shells |
| 2 | pytest auth, verification, lockout, membership switch, AT-01 tenant isolation |
| 3 | service draft/publish validation AT-SVC-01–12 as far as catalog allows |
| 4 | booking collision AT-02, consent versioning, cash vs pending bank AT-04 |
| 5 | webhook replay AT-03, invoice tax snapshot AT-05 |
| 6–7 | permission matrix, kiosk session reset, admin isolation from client records |

Manual prototype checks from UIUX:

- Fresh account to first bookable service
- Solo vs two-branch navigation
- Guest booking mobile error/retry
- Receptionist cannot open owner tax settings

---

## 6. Risks

| Risk | Mitigation |
| --- | --- |
| Workspace/GitHub path mismatch | Decide root in Phase 1 kickoff |
| Docs propose a different frontend stack | Follow preservation rule unless owner overrides |
| Building UI before API | Label prototype; no fake success |
| Stripe/LLC not approved | Keep payments in pending/unconfigured states |
| Scope explosion | Vertical slice: auth → tenant → service → booking |
| Template demo data leaking into demos | Replace per screen; label fixtures |

---

## 7. Approval requested

Approve or amend:

1. Classic as the only transformed variant
2. Preserve Next.js 15 / JS / Bootstrap / Jampack
3. Django backend in a later phase, not a substitute stack
4. Phase 1 file list
5. Copy v4 docs into the repository

No implementation will proceed until that approval is given.
