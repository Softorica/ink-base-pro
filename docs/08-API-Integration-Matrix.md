INKBASE / PRO

API & Integration Cost Register

Free-vs-paid architecture strategy • Social login • Provider review

| **Document** | **Version**        | **Market**                      | **Audience**                        |
|--------------|--------------------|---------------------------------|-------------------------------------|
| INT-04       | v4.0 • 06 Nov 2026 | USA first, future multi-country | Product / Design / Engineering / QA |

Status: DESIGN-READY SPECIFICATION BASELINE — external commercial, legal and provider approvals remain open.

# 01 • The hard rule: free login does NOT mean every provider capability is free

Most basic OpenID Connect social sign-in integrations do not charge per authentication through the identity provider itself, but provider approval, developer enrollment, operational infrastructure, account verification and non-login scopes can have different costs. No current supplier is promised to remain free indefinitely.

| **Provider / capability**   | **Pricing position**                                          | **Integration caveat**                                                                       | **Roadmap**      |
|-----------------------------|---------------------------------------------------------------|----------------------------------------------------------------------------------------------|------------------|
| Email + password (Django)   | Self-hosted/no per-login vendor fee                           | Build Argon2id, password reset, TOTP, mail delivery costs separate                           | Core P0          |
| Google Identity Services    | Core sign-in generally no per-login fee                       | OAuth client, consent brand and server ID token validation; extras/scopes separate           | P0               |
| Microsoft identity platform | Core app registration/sign-in often no per-login fee          | External ID MAU and premium add-on pricing if chosen as managed CIAM                         | P0               |
| Facebook Login              | Basic login may be no per-login charge                        | Meta app configuration/review and policy/permission checks; availability subject to provider | P1 / conditional |
| Sign in with Apple          | Paid developer membership likely needed for web configuration | Apple Developer Program \$99/year currently; Services ID and App ID pairing required         | P1 / conditional |
| TOTP 2FA                    | Self-hosted, no per-code charge                               | Recovery, rate limiting, security review                                                     | P0               |
| Email delivery              | Self-hosted possible; provider limits/fees vary               | Postal/SMTP or provider; reputation, DNS, bounce, backups and server operating costs         | P0               |
| Web Push                    | Standard browser push no per-message external fee             | Application server operation and browser permissions; Firebase optional tier rules           | P1               |
| Stripe Payments             | Paid transaction processing                                   | Per-transaction card/ACH fees, disputes and regional differences                             | P0               |
| Stripe Billing              | Paid billing service                                          | Subscription billing fee + underlying payment processing                                     | P0               |
| Stripe Connect              | Fees depend on pricing/charge model                           | Hosted onboarding supported; platform-vs-merchant fee models differ                          | P1               |
| WhatsApp Cloud API          | Usage charges by message category/market                      | Provider approval, templates, opt-in and data policy                                         | P2 optional      |
| SMS provider                | Paid per send/verification                                    | Phone verification, reminders, fraud safeguards and sender registration                      | P2 optional      |
| Google Calendar             | Standard API use within quota currently no additional charge  | May have per-day thresholds and future over-quota billing; narrow scopes and 429 retries     | P1               |
| iCal feeds                  | No per-call provider fee if self-hosted                       | Read-only public/private feed generation, expiring links                                     | P1               |
| Google Maps                 | Free tiers subject to platform terms; can charge              | Use address input/open maps link first; do not depend on Maps for core booking               | P2 optional      |
| MinIO storage               | Open source self-hosted                                       | Actual disk, bandwidth, backup and maintenance are not free                                  | P0               |
| PostgreSQL / Redis / Django | Open source self-hosted                                       | Hosting, patching, backups and staff operations still have cost                              | P0               |
| Cloudflare features         | Mix of free and paid tiers                                    | WAF/rate limit/traffic offerings depend on plan; verify before production                    | P0 / evaluated   |
| Search / analytics          | Self-hosted (PostgreSQL/Prometheus/Grafana)                   | Capacity, logs and retention consume infrastructure resources                                | P1               |

# 02 • Social login design and verification

- Offer username/email+password (baseline), Google and Microsoft buttons. Facebook and Apple appear only when setup, approval and membership are satisfied.

- Use OAuth 2.0 Authorization Code + PKCE and OIDC for supported providers; validate state, nonce, iss, aud and token signature server-side.

- Never automatically merge a new social identity into an existing account based only on an unverified/missing email address.

- Allow linking/unlinking providers after a recent verified login; prevent last-login-method removal without fallback.

- Collect marketing consent separately from privacy/terms agreement. Keep account deletion and social unlinking flows.

- Disable providers with policy/approval problems without disabling local login. Provide helpful error message and event audit.

- Public clients can book as guests; do not require social login to view a studio profile or request a basic consultation.

# 03 • Budget and reliability design controls

- Every optional integration has an owner, monthly usage estimate, spending cap where available and monitored quota.

- No hard-coded vendor coupling in business rules. Provide adapters with capability state: unavailable, configured, pending approval, live, degraded, disabled.

- Add low-cost default behavior: platform domain email; external calendar sync optional; open maps link instead of geocoding; Web Push before SMS.

- Distinguish merchant-paid, platform-paid and studio-paid external fees in plan economics.

- Review supplier pricing and eligibility before launch and then at least quarterly.

# 04 • Current official reference URLs (verified 06 Nov 2026)

| **Source**                    | **Official URL**                                                                               |
|-------------------------------|------------------------------------------------------------------------------------------------|
| Google sign in                | https://developers.google.com/identity/gsi/web/guides/overview                                 |
| Google OAuth setup            | https://developers.google.com/identity/gsi/web/guides/get-google-api-clientid                  |
| Microsoft registration        | https://learn.microsoft.com/en-us/entra/identity-platform/quickstart-register-app              |
| Microsoft External ID pricing | https://azure.microsoft.com/en-us/pricing/details/microsoft-entra-external-id/                 |
| Apple membership              | https://developer.apple.com/programs/                                                          |
| Apple web sign-in             | https://developer.apple.com/help/account/capabilities/configure-sign-in-with-apple-for-the-web |
| Stripe Billing pricing        | https://stripe.com/billing/pricing                                                             |
| Stripe Connect pricing        | https://stripe.com/connect/pricing                                                             |
| Google Calendar limits        | https://developers.google.com/workspace/calendar/api/guides/quota                              |
| Meta developer portal         | https://developers.facebook.com/                                                               |
