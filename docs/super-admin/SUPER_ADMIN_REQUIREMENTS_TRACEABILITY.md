# Super Admin Requirements Traceability

**Audit date:** 28 December 2026  
**Branch:** `cursor/super-admin-platform`  
**Release-audit baseline:** `03a6cc89a511dd2cdef06f9a46d296fa736be83a`  
**Completion-pass baseline:** `22241d64b2b9991f22f26f20d8d7db3e1e7d8e5e`  
**Sources:** BRD v4, PRD v4, UI/UX Blueprint v4, Use Cases v4, SRS v4, FRD v4, Architecture/API v4, Free API Integration Matrix v4, Gap Audit v4, Diagram Atlas v4, `docs/product/README_START_HERE.md`, Phase 2 notes.

Status meanings:

- **COMPLETE** — implemented and verified against the documented behavior that can be delivered without an external blocker
- **PARTIAL** — some documented behavior exists; remaining work is listed
- **MISSING** — documented and implementable, not yet delivered
- **BLOCKED** — documented, but an external decision, credential, or provider account prevents completion

This register includes only Super Admin requirements found in the approved documents. Studio Owner, Artist, Staff, Receptionist, and Customer product modules are out of scope except where Super Admin support access must enter an existing studio session.

---

## Screen and role register

| Requirement ID | Document/source | Expected behavior | Existing implementation | Missing implementation | Dependencies | Test evidence | Final status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| SA-AUTH-01 | Architecture § privilege; SRS IAM; Phase 2 | Dedicated Super Admin sign-in. Platform role is `User.platform_role=super_admin`, not Django `is_staff`/`is_superuser`. | `/auth/super-admin`, `POST /platform/auth/login/`, `IsSuperAdmin` requires platform role and enrolled MFA | None for dedicated Super Admin sign-in | Identity, sessions, CSRF, MFA | `test_platform.py` login, 401/403, Django superuser denied; `test_platform_mfa.py` | COMPLETE |
| SA-AUTH-02 | SRS MFA: mandatory for platform admin | Super Admin must complete TOTP MFA before a privileged session | Password login issues only a limited enrollment session until TOTP is confirmed. Enrolled Super Admin must pass the existing MFA challenge. `IsSuperAdmin` rejects unenrolled sessions. `/auth/super-admin/mfa` shows QR, manual key, and recovery codes | None for mandatory Super Admin MFA | django-otp, qrcode | `test_platform_mfa.py`: unenrolled APIs 403, invalid TOTP rejected, enrollment inactive before verify, enrolled challenge required, recovery codes one-use, studio/staff/superuser denied, CSRF required. Browser: demo first login enrolled MFA, later login required TOTP | COMPLETE |
| ADM-01 | UI/UX Blueprint; SRS/FRD ADM-01; PRD | SaaS overview: tenants, plans, incidents, recent activity. Loading/empty/error/denied states. | `/platform` dashboard with live studio/user/branch counts, subscription counts, open incident counts, support flags, and activity | Payment health remains unavailable until Stripe records exist | Tenancy, billing, incidents, audit | Dashboard API and browser checks | PARTIAL |
| ADM-02-UX | UI/UX Blueprint ADM-02 | Tenant detail: plan, support, suspended/active | Studio detail shows plan, live support flags, and activate/suspend/reactivate with audit | None for the documented tenant-detail contract | Tenancy, billing, support, audit | Studio management tests, support tests, browser studio detail | COMPLETE |
| ADM-02-PRD | PRD/FRD ADM-02 Stripe account queue | Review studio Connect requests, provider capability, status; approve workflow, send remediation, review history | `/platform/connect` shows an empty queue and refuses approval while Stripe Connect is unconfigured | Live Stripe Connect accounts cannot be created or approved without Stripe | Stripe Connect credentials and studio Connect records | `test_platform_connect.py` | BLOCKED |
| ADM-03 | UI/UX Blueprint ADM-03; FR-ADM | Feature flags: capabilities and rollout; Super Admin can review and update | `/platform/flags` lists documented optional integrations and updates enabled state with reason and audit. Enabling a flag does not configure providers | Percentage rollout is not specified in the approved documents | Platform settings | `test_platform_flags.py`, browser flag enable/disable | COMPLETE |
| ADM-04 | UI/UX Blueprint ADM-04; FR-ADM provider health | Provider health: webhooks, notifications, costs; investigate | `/platform/monitoring` probes PostgreSQL, Redis, and SMTP, and reports Stripe, OAuth, webhooks, and costs as unconfigured or unavailable | Live Stripe/OAuth health after provider accounts exist | Redis, Postgres, SMTP, Stripe env | `test_platform_health.py`, browser monitoring page | PARTIAL |
| FR-ADM-01 | SRS/FRD | Tenant search, plan entitlements, provider health, support and feature flags with strict access | Tenant search, local plans, trial branch-limit checks, support tickets/flags, feature flags, and local provider probes exist. Studio and Django staff/superuser sessions receive 403 | Paid Stripe entitlement activation and live provider health remain unavailable | Billing, Connect, flags | Tenant, billing, support, flags, and health tests; browser studios, flags, and monitoring | PARTIAL |
| FR-ADM-02 | SRS/FRD | Surfaces: Super Admin dashboard / Tenants / Billing / Support / Flags with loading, empty, validation, success, error | Dashboard, tenants, billing, Support, and Feature flags screens exist | None for these documented surfaces | ADM-03, SUP | Support and flags browser verification | COMPLETE |
| FR-ADM-03 | SRS/FRD | Sensitive support access; tenant suspension; failed downgrade. Actor, tenant, timestamp, reason | Tenant suspension, trial downgrade quota, and confirmed support impersonation are audited | None for these three documented exceptions | Support module | Suspension, quota, and impersonation tests | COMPLETE |
| FRD-NAV | FRD SaaS super admin nav | Overview / Tenants / Plans / Subscriptions / Connect requests / Support / Feature flags / Audit / Monitoring. No direct clinical/client detail by default | Overview, tenants, subscriptions, connect, support, flags, monitoring, audit, incidents | None for the documented navigation items | Remaining modules | Browser nav | COMPLETE |
| PRD-SA | PRD Super Admin | Tenants, subscriptions, support requests, flags, integrations, incident metrics, controlled audit access | Tenants, local subscriptions, support requests, feature flags, incident records, and the audit explorer exist. Optional integrations stay disabled until real provider accounts exist | Live Stripe, OAuth, and studio privacy workflows | Remaining provider accounts | Support, flags, incidents, and audit tests; browser verification of those screens | PARTIAL |
| ARC-TENANTS | Architecture `GET /platform/admin/tenants` | Platform admin tenant search with filters and pagination | `GET /api/v1/platform/studios/` | Path alias only; behavior exists | Tenancy | Studio listing tests | COMPLETE |
| ARC-IMPERSONATION | Architecture; SRS tenant privacy | Emergency impersonation is time-bounded, reasoned, audited. Studio support access explicitly authorized | 30-minute confirmed support session, banner, audit, restore Super Admin | None for the documented support-session flow | Identity sessions | `test_platform_support.py` | COMPLETE |
| FR-SUP-01 | SRS/FRD SUP | Ticketing, observability, incident response, uptime, backups, SLA policies | Support tickets, flags, incident records, recovery checklist, and local service probes | Uptime percentage and SLA targets are not documented as numeric values; backup restore is recorded only when a Super Admin marks it | SUP screens, monitoring | Support, incident, and health tests | PARTIAL |
| FR-SUP-02 | SRS/FRD | Support center / Incident dashboard / Recovery checklist with standard states | `/platform/support` and `/platform/incidents` with recovery checklist | None for these documented surfaces | FR-SUP-01 | Browser support and incident verification | COMPLETE |
| FR-SUP-03 | SRS/FRD | Failed backups; elevated errors; cross-tenant incident. Actor, tenant, timestamp, reason | Incident categories and recovery checklist write actor, tenant, timestamp, and reason. Cross-tenant incidents require a studio | Automated backup execution is not part of this backend | Postgres/Redis | `test_platform_incidents.py` | COMPLETE |
| FR-GOV-01 | SRS/FRD GOV; PRD controlled audit access | Audit history, retention, data export/delete, consent evidence, access reviews | Audit explorer lists recorded events. Audit history is available to enrolled Super Admins. Retention, privacy export/delete, and consent evidence depend on studio client records that do not exist | Privacy export/delete/retention after studio client records exist. Approved docs do not authorize a Super Admin download of the platform audit log | Audit store; later studio records | `test_platform_audit.py`, `test_audit_rls.py` | PARTIAL |
| FR-GOV-02 | SRS/FRD | Audit explorer / Data request queue / Retention settings | `/platform/audit` explorer. Data request queue and retention settings show unavailable because client privacy records are not stored | Data request and retention processing after studio privacy records exist | GOV data stores | Browser audit explorer | PARTIAL |
| FR-GOV-03 | SRS/FRD | Legal hold; delete conflicts; unauthorized export | `GET/POST /platform/audit/export/` returns 403. Unauthorized export remains denied | Legal hold and delete conflicts blocked until privacy records exist. A platform audit-log download is not specified as an authorized Super Admin action | GOV | `test_platform_audit.py`, `test_audit_rls.py` | PARTIAL |
| FR-SUB Super Admin | SRS/FRD SUB; Module 3 | Admin plan catalog, studio subscription overview, lifecycle, invoices where real records exist | Local plans, trials, cancel/expire, invoice list, Stripe unavailable | Stripe checkout, webhooks, paid activation, dunning, billing portal | Stripe Billing credentials and integration | `test_platform_billing.py` | PARTIAL |
| FR-CON queue | FRD FR-CON-02 Super admin approval queue | Super Admin reviews Connect onboarding | Honest empty queue and 409 on approval attempts | Live review, remediation, and approval | Stripe Connect | `test_platform_connect.py` | BLOCKED |
| SA-SETTINGS | PRD Platform config | Super Admin platform configuration | Read-only security lifetimes and a live feature-flag count. Optional integrations are edited on Feature flags | The approved documents do not list additional editable commercial settings | Settings store | Settings API test | COMPLETE |
| SA-REPORTS | PRD incident metrics; existing reports | Platform reports from live records | Studio/user/branch/subscription, support, incident, and feature-flag counts plus recent admin actions | Stripe payment health remains unavailable | Remaining modules | Reports API test | PARTIAL |
| SA-PRIVACY | FRD; ADM-01 success state | Studio confidential/clinical/client detail hidden by default | Studio detail shows account, branches, members, status; no client/clinical records exist | Keep hidden when those records exist later | Studio modules | Studio detail tests | COMPLETE |
| SA-ISOLATION | Architecture BR-02/BR-03; RLS | Super Admin APIs require platform role. Tenant isolation remains intact. No payment secrets | `IsSuperAdmin` requires enrolled MFA. Billing, support, flags, incidents, tenancy, and audit tables use forced RLS. Audit inserts remain allowed for authentication, tenant, and support writes. Audit reads require platform-admin context, the actor, the current organization, or the in-flight insert id. Audit rows are append-only except actor `SET NULL`. Impersonation rows are readable by the target user only for session end. Platform billing is separate from studio customer payments | The local `inkbase` database role is a superuser and bypasses RLS at runtime. Production must connect as a non-bypass role such as `inkbase_app` | Postgres RLS | `test_audit_rls.py` with `SET ROLE inkbase_app`, permission tests, support 401/403 | COMPLETE |
| INT-MATRIX | Integration Matrix | Stripe Billing/Connect are paid P0 providers; OAuth optional | OAuth disabled; Stripe unconfigured and reported honestly | Live provider health after credentials exist | Provider accounts | Billing tests | BLOCKED |
| GAP-A17 | Gap Audit A17 | Pricing and subscription packaging is an open commercial decision | Local catalog labeled unapproved | Founder-approved prices | Founders | Catalog note in billing UI | BLOCKED |
| GAP-A24 | Gap Audit A24 | US LLC / Stripe identity verification external open | Not claimed complete | Provider verification | Stripe/US LLC | None | BLOCKED |

---

## Release-audit result

Implemented and verified in the current Super Admin scope:

1. Dedicated Super Admin authentication and mandatory TOTP MFA
2. All Studios listing and studio management
3. Local subscription and billing foundation, with Stripe Billing left unavailable
4. Support, support flags, and time-limited support access
5. Feature flags
6. Provider health and monitoring, with external providers reported as unconfigured
7. Incidents and the recovery checklist
8. Controlled audit explorer, with export and privacy workflows refused
9. Connect request queue in an honest unavailable state
10. Platform settings and live reports

These items stay blocked until their external dependency exists: Stripe Billing checkout, webhooks, portal, and paid invoices; Stripe Connect approval and live connected accounts; founder-approved prices; US LLC and Stripe identity; live OAuth credentials; production SMTP and provider cost records; and studio client privacy data-request, retention, legal-hold, and deletion workflows.

## Demo Super Admin first login

`seed_demo_users` does not enroll MFA and does not reset an existing MFA secret. If `superadmin@inkbasepro.com` is not enrolled, password sign-in opens `/auth/super-admin/mfa`. Platform APIs stay forbidden until a valid TOTP confirms enrollment. After enrollment, later sign-in uses the existing `/auth/mfa` challenge. A recovery code can be used once at that challenge. Recovery codes are shown once after enrollment and are not stored in git. There is no self-service reset: losing both the authenticator and every unused recovery code requires an operator to rotate the secret outside the application without committing it.

The 28 December 2026 release audit checked the backend, frontend, authorization, tenant isolation, audit logging, and browser behavior against the approved v4 documents. Diagram Atlas diagrams are concept models for studio, booking, and deployment boundaries; they do not add a separate executable Super Admin screen. No BLOCKED row was changed to COMPLETE.

The later 28 December 2026 completion pass added forced RLS on `audit_auditevent` and verified it with the non-superuser `inkbase_app` role. Remaining PARTIAL rows stay partial because they still depend on Stripe, Connect, OAuth, SMTP cost records, founder pricing, numeric SLO values that the approved documents do not define, or studio client privacy records. Super Admin audit export stays 403 because FR-GOV-03 requires unauthorized export to be denied, and the approved documents do not authorize a Super Admin download of the platform audit log or of studio-client privacy data.

External blockers that must stay honest: Stripe Billing, Stripe Connect, founder-approved pricing, US LLC and Stripe identity, production SMTP, provider cost records, live OAuth apps, and privacy export/delete for studio client records that are not in the current backend.
