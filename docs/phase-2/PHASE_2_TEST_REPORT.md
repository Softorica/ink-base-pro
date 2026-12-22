# InkBase Pro — Phase 2 Test Report

**Date:** 23 December 2026  
**Backend:** `pytest` against PostgreSQL 18  
**Frontend:** `npm run lint` and `npm run build`

## Backend automated tests

Command: `backend\.venv\Scripts\python.exe -m pytest backend\tests -q`

Result: **14 passed**

| Test | Result |
| --- | --- |
| Registration creates a pending user and sends email | Pass |
| Duplicate email does not create a second user | Pass |
| Login with correct credentials | Pass |
| Login with incorrect credentials is generic | Pass |
| Email verification marks the user verified | Pass |
| Password reset token expiration and reuse | Pass |
| Logout invalidates the session | Pass |
| MFA verification completes login | Pass |
| Unauthorized `/auth/me/` is rejected | Pass |
| CSRF is required for login | Pass |
| Organization membership and switch | Pass |
| Cross-tenant organization access is denied | Pass |
| Branch permission enforcement | Pass |
| RLS hides another tenant's branches under `inkbase_app` | Pass |

## Frontend checks

- `npm run lint`: passed with 2 pre-existing gantt warnings
- `npm run build`: succeeded after the trailing-slash rewrite fix

## Local browser and email flow

Against Django, PostgreSQL, Redis, and Mailpit:

- Signup created an unverified account and Mailpit received the verification message.
- The verification link marked the email verified.
- Login issued a cookie session and `/dashboard` redirected to workspaces until an organization existed.
- Organization creation succeeded and `/dashboard` then loaded behind the session gate.
- Logout returned to sign-in, and a later `/dashboard` visit redirected to `/auth/login?next=%2Fdashboard`.
- Password reset sent a Mailpit message, the Classic reset form accepted the token, and login succeeded with the new password.

## Migrations

`python manage.py migrate` applied identity, tenancy, audit, axes, otp, and RLS migrations on PostgreSQL.

## Incomplete / not claimed

- Production SMTP is not configured. Local verification uses Mailpit.
- Local Django sends mail inline (`CELERY_TASK_ALWAYS_EAGER`). A long-running Celery worker is still required for a non-eager deployment.
- Google/Microsoft OAuth is disabled.
- Netlify hosts the frontend only. Public production login requires a deployed Django API.
- Onboarding, bookings, finance, and invitations are Phase 3+.
