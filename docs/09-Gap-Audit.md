INKBASE / PRO

Final Product Audit & Documentation Register

What is covered • What remains open • Design gate • SaaS deliverable checklist

| **Document** | **Version**        | **Market**                      | **Audience**                        |
|--------------|--------------------|---------------------------------|-------------------------------------|
| AUD-04       | v4.0 • 06 Nov 2026 | USA first, future multi-country | Product / Design / Engineering / QA |

Status: DESIGN-READY SPECIFICATION BASELINE — external commercial, legal and provider approvals remain open.

# 01 • Audited earlier versions

Reviewed six existing v3 Word documents (SRS, FRD, BRD, use cases, PRD, architecture/API) and the v2 SRS. This v4 pack preserves them and adds specific, cross-linked requirements. Existing claims of a completely finished product should be interpreted as documentation baseline, not software implementation.

# 02 • Gap audit matrix

| **ID** | **Coverage topic**                        | **Audit status**                          | **Evidence / open action**                                     |
|--------|-------------------------------------------|-------------------------------------------|----------------------------------------------------------------|
| A01    | Customizable studio services / categories | Closed in v4 spec                         | SV-01–24, CAT-01–06, AT-SVC-01–12; open UX prototypes          |
| A02    | Email/password + SSO login variants       | Closed in v4 spec                         | AUTH-01–06 plus provider policy                                |
| A03    | Social identity account-link security     | Closed in v4 spec                         | SRS auth contract, Architecture invariants                     |
| A04    | Solo and business multiple branches       | Covered, design validation pending        | Tenancy, onboarding and branch roles                           |
| A05    | Signup/onboarding field-by-field          | Closed in v4 spec                         | SETUP-01–08 and owner journey                                  |
| A06    | Public portfolio / Instagram / embeds     | Covered, browser testing pending          | WEB-01–03 + client booking                                     |
| A07    | Booking collisions / timezone / walk-ins  | Covered, transaction tests pending        | BKG and database exclusion rules                               |
| A08    | Studio tax rates / snapshots              | Covered, tax/legal review pending         | TAX-001, FIN-03, invoice snapshot rules                        |
| A09    | Stripe SaaS billing vs studio payments    | Covered, merchant verification pending    | Separate Billing and Connect integrations                      |
| A10    | Cash / bank / split tender                | Covered, reconciliation tests pending     | FIN-02, payment status model                                   |
| A11    | Custom domain sender / notifications      | Covered, DNS and provider testing pending | SET-05 and NOT-001 / MAIL-001                                  |
| A12    | Consent, minors and state rules           | Jurisdiction-specific open                | US state/county legal review for supported launch regions      |
| A13    | Inventory / hygiene / insurance           | Baseline covered                          | Operational workflow expansion during module design            |
| A14    | Loyalty / gift cards / referrals          | Baseline covered                          | Gift card liability/expiry and jurisdiction review pending     |
| A15    | Aftercare / return customer               | Baseline covered                          | Artist-approved templates and safety escalation required       |
| A16    | Guest artist / branch switching           | Baseline covered                          | Role permissions and UX trial needed                           |
| A17    | Pricing and subscription packaging        | Open commercial decision                  | Founders must approve offers, trials, overages                 |
| A18    | OAuth provider app review / quota         | Open external approval                    | Google/Microsoft configured; Meta/Apple optional               |
| A19    | Free vs paid API budget                   | Documented                                | Cost register; quarterly reassessment needed                   |
| A20    | Competitor product gaps                   | Research hypothesis, not validated        | Hands-on competitor demos and US studio interviews needed      |
| A21    | Design system, prototypes, high-fi        | Not built                                 | Next design phase deliverables                                 |
| A22    | Executable OpenAPI and DB migrations      | Not built                                 | Engineering implementation deliverables                        |
| A23    | Accessibility and penetration testing     | Not performed                             | Must be completed pre-launch                                   |
| A24    | US LLC / Stripe identity verification     | External open                             | No assumption of completed incorporation or automatic approval |

# 03 • Documents a SaaS product needs

| **\#** | **Document**                                      | **Purpose**                                                             | **Status**                           |
|--------|---------------------------------------------------|-------------------------------------------------------------------------|--------------------------------------|
| 01     | BRD                                               | Why this product exists; market, objectives and revenue strategy        | Included v4                          |
| 02     | PRD                                               | Personas, journeys, scope and release priorities                        | Included v4                          |
| 03     | SRS                                               | Functional + nonfunctional system requirements and constraints          | Included v4                          |
| 04     | FRD / functional specs                            | Detailed features, forms, rules and acceptance criteria                 | Included v4                          |
| 05     | Use cases + UML                                   | User flows, alternate/error paths and system diagrams                   | Included v4                          |
| 06     | Architecture / API blueprint                      | Components, service contracts and security                              | Included v4                          |
| 07     | UI/UX screen inventory                            | All screens, fields, states and navigation                              | Included v4                          |
| 08     | Vendor/API cost register                          | Integration policies, costs, limits and fallbacks                       | Included v4                          |
| 09     | Gap audit + traceability plan                     | Coverage and pending decisions                                          | Included v4                          |
| 10     | Diagram atlas + editable sources                  | Ten requested UML / data / infrastructure diagrams                      | Included v4                          |
| 11     | Competitive research / discovery report           | Pricing and workflow differentiation validated with customer interviews | Next — research sign-off             |
| 12     | Data dictionary and full physical ERD             | Actual columns, constraints, indexes and migrations                     | Next — architecture design           |
| 13     | Executable OpenAPI 3 YAML/JSON                    | Exact endpoints, payloads, errors, security schemas                     | Next — API-first implementation      |
| 14     | Design system + Figma components                  | Tokens, typography, accessibility and responsive components             | Next — design phase                  |
| 15     | Clickable prototypes + user test results          | Validated user flows and corrections                                    | Next — design phase                  |
| 16     | Requirement traceability matrix                   | Requirement -\> screen -\> API -\> test -\> release owner               | Next — backlog setup                 |
| 17     | Test plan and test case suite                     | Positive, negative, API, security, regression and E2E                   | Next — QA                            |
| 18     | Security threat model + privacy impact assessment | Threats, sensitive data and mitigations                                 | Before production                    |
| 19     | Stripe integration runbook                        | Onboarding, payment flows, refunds, webhook reconciliation              | Before payment launch                |
| 20     | US regulatory / tax jurisdiction matrix           | State/city tattoo rules, consent, tax, fees, retention                  | Expert review before regional launch |
| 21     | DevOps runbooks / SLO / DRP                       | Deploy, incident, backup restore and recovery                           | Before beta                          |
| 22     | Legal/public policies                             | Terms, Privacy, DPA, cookie policy, refund and subscription disclosures | Legal review before production       |
| 23     | Admin/operator manuals + knowledge base           | Onboarding support, roles, accounting reconciliation                    | Before beta                          |
| 24     | Release notes + change log + ADRs                 | Change impact, history and architecture rationale                       | Maintain continuously                |

# 04 • Design phase decision

Decision: START UI/UX DESIGN using the v4 pack as a controlled baseline. Do not start a full production build solely from narrative DOCX. Before design freeze, approve the open commercial decisions, validate customer workflows with representative US studios, review legal/tax by served jurisdiction and ensure all screen states are prototyped. Engineering can prototype tenant architecture and authentication in parallel, under change control.

# 05 • Recommended next actions

- 1\. Founders review v4 scope and confirm product name, target customer segments, release split and feature trade-offs.

- 2\. UX designer builds sitemap, auth/onboarding wireframes, service catalog editor, booking and checkout prototype.

- 3\. Recruit 10–20 US tattoo operators and validate service types, cancellation policies, consent data and office workflows.

- 4\. Technical lead validates auth provider feasibility and creates detailed OpenAPI + ERD for core vertical slice.

- 5\. Finance/legal reviewers finalize SaaS subscription disclosure, tax rules, Stripe responsibilities and compliance regions.

- 6\. QA prepares traceability and accessibility/security test matrix from requirement IDs.
