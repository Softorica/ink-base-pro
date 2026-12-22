# InkBase Pro — Phase 2 Implementation Plan

**Date:** 23 December 2026  
**Branch:** `cursor/phase-2-django-auth-tenancy`  
**Preserved Phase 1 commit:** `60e775976235b151b3d7ce68e57fb0475abd4423`  
**Scope:** Django identity, cookie sessions, organization/branch tenancy, `/api/v1` contracts, and Classic auth UI integration.

This plan follows Architecture API v4, SRS v4, FRD v4, PRD v4, BRD v4, Use Cases v4, UI/UX Blueprint v4, Integration Matrix v4, and Gap Audit v4. Phase 3 onboarding, bookings, finance, inventory, and projects are out of scope.

## 1. Documented decisions used

| Topic | Source | Implementation |
| --- | --- | --- |
| Backend | Architecture §2 | Python 3.13, Django 5.2 LTS, DRF, drf-spectacular |
| Data | Architecture §2, SRS NFR-01 | PostgreSQL, tenant querysets, PostgreSQL RLS |
| Cache/jobs | Architecture §2 | Redis, Celery |
| Auth | Architecture §2, NFR-02, FRD AUTH-01–06 | Argon2id, django-otp TOTP, django-axes, email verification |
| Sessions | Architecture §6, FRD login contract | HttpOnly Secure SameSite cookies, CSRF on unsafe methods |
| Tenant | BRD/PRD/Architecture | Organization is the isolation boundary; branch is an operating scope |
| OAuth | Integration Matrix, Phase 2 directive | Google/Microsoft remain disabled until real app credentials exist |
| Frontend | Existing repo + Phase 1 | Preserve Jampack Classic, Next.js 15.5.7, JS/JSX, Bootstrap |

Architecture lists Next.js 16 / TypeScript / Tailwind as a future web baseline. The existing repository frontend is the permanent foundation and is not migrated.

JWT versus cookie refresh remains an Architecture sign-off item. Phase 2 uses server sessions in HttpOnly cookies because Architecture §6 and the Phase 2 directive both require cookie sessions and CSRF.

## 2. Path mapping

Phase 2 requires `/api/v1/` plus the endpoint list in the Phase 2 directive. Architecture §7 uses shorter catalogue paths. Both are implemented:

| Phase 2 path | Architecture catalogue |
| --- | --- |
| `POST /api/v1/auth/register/` | `POST /auth/register` |
| `POST /api/v1/auth/verify-email/` | `POST /auth/verify-email` |
| `POST /api/v1/auth/login/` | `POST /auth/login` |
| `POST /api/v1/auth/mfa/verify/` | `POST /auth/mfa/verify` |
| `POST /api/v1/auth/password-reset/` | `POST /auth/password/forgot` |
| `POST /api/v1/auth/password-reset/confirm/` | `POST /auth/password/reset` |
| `GET /api/v1/organizations/` | `GET /me/memberships` (also exposed) |
| `POST /api/v1/organizations/` | `POST /organizations` |
| `GET /api/v1/organizations/{id}/` | `GET /organizations/{orgId}` |
| `POST /api/v1/organizations/{id}/branches/` | `POST /organizations/{orgId}/branches` |

Success envelope: `{"data": ..., "requestId": "..."}`.  
Error envelope: `{"error": {"code", "message", "fields"}, "requestId": "..."}`.

## 3. Implementation checklist

### Backend foundation

- [ ] Create `backend/` modular monolith: `config`, `apps.identity`, `apps.tenancy`, `apps.audit`, `apps.common`
- [ ] Isolate Python dependencies from frontend `package.json`
- [ ] Custom email user model, Argon2id, UUID keys, UTC timestamps
- [ ] Registration without auto-creating a tenant (FRD AUTH-02)
- [ ] Hashed one-use email verification and password-reset tokens
- [ ] Login, logout, `/me`, session list and revocation
- [ ] MFA TOTP setup/verify and hashed recovery codes
- [ ] django-axes lockout and generic auth errors
- [ ] Organization, membership, role, branch, branch membership
- [ ] Active organization context and workspace switch
- [ ] Queryset/service tenant isolation plus PostgreSQL RLS policies and tests
- [ ] Audit events for auth and membership changes
- [ ] OpenAPI via drf-spectacular
- [ ] Docker Compose for PostgreSQL 18, Redis, Mailpit
- [ ] pytest coverage listed in Phase 2 §9

### Frontend integration

- [ ] API client with CSRF, credentials, correlation IDs
- [ ] Next.js rewrite so session cookies stay first-party
- [ ] Connect signup, login, logout, verify email, password reset, MFA, workspaces
- [ ] Loading, validation, server error, session-expired, permission-denied states
- [ ] Protect studio shell routes
- [ ] Keep Google/Microsoft buttons disabled
- [ ] Preserve Classic layouts and Phase 1 screens

### Out of scope

- SETUP-01–08 onboarding wizard
- Invitations, bookings, clients, finance, inventory, projects
- Live Google/Microsoft OAuth
- Stripe Billing / Connect
- Production SMTP credentials

## 4. Local runtime

1. Start `backend/docker-compose.yml`
2. Copy `backend/.env.example` to `backend/.env`
3. Create a Python 3.13 virtualenv and install `backend/requirements/local.txt`
4. `python manage.py migrate`
5. Run Django on `127.0.0.1:8000` and Next.js on `localhost:3000`

Email verification and password reset use the configured SMTP backend. Local Compose provides Mailpit. Production delivery requires real SMTP settings and is not claimed until those settings exist.

## 5. Honest deployment note

GitHub `main` currently deploys the Next.js app to Netlify. Django, PostgreSQL, Redis, and Celery need a separate host. Pushing Phase 2 to `main` updates the frontend deploy; live production authentication works only after the Django API is reachable from that frontend.
