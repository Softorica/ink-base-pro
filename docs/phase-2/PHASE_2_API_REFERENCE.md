# InkBase Pro — Phase 2 API Reference

Base prefix: `/api/v1/`  
Auth: HttpOnly session cookie `inkbase_session` plus CSRF cookie/header `inkbase_csrf` / `X-CSRFToken`.  
Envelope: success `{ "data", "requestId" }`; error `{ "error": { "code", "message", "fields" }, "requestId" }`.

OpenAPI: `GET /api/v1/schema/` and `GET /api/v1/docs/`.

## Authentication

| Method | Path | Auth | Notes |
| --- | --- | --- | --- |
| GET | `/auth/csrf/` | Public | Sets CSRF cookie |
| POST | `/auth/register/` | Public | `name`, `email`, `password`, `termsVersion`. Does not create a tenant. Duplicate email returns the same generic message. |
| POST | `/auth/verify-email/` | Public | One-use hashed token |
| POST | `/auth/resend-verification/` | Public | Cooldown + generic response |
| POST | `/auth/login/` | Public | Returns session or `{ mfaRequired, challengeId }` |
| POST | `/auth/logout/` | Session optional | Revokes current session |
| GET | `/auth/me/` | Session | User, memberships, active organization |
| POST | `/auth/password-reset/` | Public | Architecture alias: `/auth/password/forgot/` |
| POST | `/auth/password-reset/confirm/` | Public | Architecture alias: `/auth/password/reset/` |
| POST | `/auth/password/change/` | Session | Revokes other sessions |
| GET | `/auth/sessions/` | Session | Lists active tracked sessions |
| POST | `/auth/sessions/{id}/revoke/` | Session | Revokes one session |
| POST | `/auth/mfa/setup/` | Session | Empty body starts TOTP; `{ code }` confirms and returns recovery codes |
| POST | `/auth/mfa/verify/` | MFA challenge | `{ challengeId, code }` TOTP or recovery code |

## Tenancy

| Method | Path | Auth | Notes |
| --- | --- | --- | --- |
| GET | `/organizations/` | Verified session | Organizations for the current identity |
| POST | `/organizations/` | Verified session | `type`, `legalName`, `displayName` |
| GET | `/organizations/{id}/` | Member | 403 if no membership |
| POST | `/organizations/switch/` | Member | Re-authorizes membership, stores active org in session |
| GET | `/organizations/{id}/branches/` | Member | Branch-scoped memberships see only assigned branches |
| POST | `/organizations/{id}/branches/` | Owner/Admin | `name`, `timezone`, optional `address`, `hours` |
| GET | `/me/memberships/` | Verified session | Architecture catalogue alias |

## Error codes

| Code | HTTP | Meaning |
| --- | --- | --- |
| `VALIDATION_ERROR` | 422 | Field errors |
| `AUTH_INVALID` | 401 | Generic credential failure |
| `AUTH_REQUIRED` | 401 | No session |
| `EMAIL_UNVERIFIED` | 403 | Email not verified |
| `FORBIDDEN` | 403 | No membership or role |
| `RATE_LIMITED` | 429 | Throttle or resend cooldown |
| `TOKEN_INVALID` | 400 | Expired or reused token |
| `MFA_INVALID` | 400 | Wrong TOTP or recovery code |
| `AUTH_LOCKED` | 423 | Inactive/locked account |

Google and Microsoft OAuth endpoints are not enabled in Phase 2.
