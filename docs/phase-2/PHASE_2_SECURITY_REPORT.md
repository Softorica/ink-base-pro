# InkBase Pro — Phase 2 Security Report

**Date:** 23 December 2026  
**Scope:** Identity, cookie sessions, CSRF, MFA foundation, tenant isolation.

## Controls implemented

- Custom email user model. Passwords hashed with Argon2id. Plaintext passwords are never stored.
- Email verification and password-reset tokens are stored as HMAC-SHA256 hashes. Raw tokens exist only in outbound email links.
- Session cookie is HttpOnly, SameSite=Lax, and Secure when `SESSION_COOKIE_SECURE=true`.
- Unsafe API requests require CSRF. Session authentication enforces CSRF even for anonymous login/register posts.
- Login and password-reset responses are generic where enumeration is a risk.
- django-axes lockout after repeated failures.
- MFA uses django-otp TOTP. Recovery codes are hashed and one-use. A privileged session is issued only after MFA succeeds when MFA is enabled.
- Password reset invalidates existing sessions.
- Organization is the tenant boundary. Membership is required for organization and branch reads. Branch-restricted members cannot list unassigned branches.
- Cross-tenant denials are audited.
- PostgreSQL RLS is enabled and forced on organization, membership, branch, and branch-membership tables. Policies use `app.user_id` and `app.organization_id`.
- Google/Microsoft OAuth remains disabled.

## RLS operating note

The local Docker database owner `inkbase` is a PostgreSQL superuser and therefore bypasses RLS. Runtime enforcement requires the non-superuser role `inkbase_app`, created by `python manage.py prepare_rls_role`. The automated RLS test switches to `inkbase_app` with `SET ROLE` and proves another tenant's branch rows are hidden.

RLS is implemented for Phase 2 tenancy tables only. Future private tables must receive the same treatment before those modules ship.

## Residual risks

- Production SMTP, TLS certificates, and secret rotation are not configured in this repository.
- Netlify currently hosts only the Next.js frontend. Cookie auth on the public site requires a reachable Django origin and HTTPS.
- Refresh-token rotation is not used because Phase 2 uses server sessions, matching the cookie requirement. Architecture still lists JWT/cookie refresh as an open sign-off item.
- Password minimum length 12 is an implementation control. v4 requires password strength but does not specify a number.
- Rate limits use DRF throttling plus django-axes. Edge/WAF limits are a deployment concern.
- No penetration test has been performed (Gap Audit A23).
