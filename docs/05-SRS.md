**INKBASE / PRO**

Software Requirements Specification

Complete product system and screen-level requirements \| Technical and functional baseline

| Document | Version             | Target market       | Status                                |
|----------|---------------------|---------------------|---------------------------------------|
| SRS-04   | v4.0 \| 06 Nov 2026 | United States first | Design baseline; approval gates noted |

Purpose: provide readable, testable requirements for designers, engineers, QA, product stakeholders and future studio customers. This is a product specification, not legal, tax or accounting advice.

# How to read this document

Intended reader: Business stakeholders, product, UI/UX, development and QA. Requirements use unique IDs to connect to FRD, use cases and API contracts.

Terminology: “platform” refers to InkBase Pro; “organization” is a studio-owner tenant (individual or LLC/business); “branch” is a location; “client” is a person receiving a tattoo service; “studio payment” is money payable to the studio; “subscription payment” is money payable to InkBase Pro.

Document hierarchy: BRD explains WHY, PRD explains the user and release experience, SRS states WHAT is required, FRD states HOW each functional workflow behaves, Use Cases show end-to-end scenarios, and Architecture/API defines the technical contract.

## Baseline decisions

- One identity may belong to many organizations; a solo artist and an LLC both use the same Organization tenant model.

- Organization is the isolation boundary. Branch is an operating scope, not a separate tenant.

- Platform subscription funds and individual studio customer payments must never share ledger or provider account assumptions.

- Cash and bank transfers are first-class tender types; bank transfers remain pending until verified by authorized staff.

- Stripe Billing is the primary platform subscription gateway. Stripe Connect supports eligible US studios with provider-managed onboarding.

- Tax is owner-configurable for invoice purposes, but legal applicability must be reviewed; user-entered rates are not tax advice.

- Issued invoices and financial postings are immutable; corrections use credit notes, reversals and append-only journals.

- Marketing messages respect opt-in and opt-out. Transactional messages and legally required communications have separate categories.

- Customer photos, identity data and questionnaire responses are private by default and stored using least-privilege access.

- Public booking pages and embedded widgets operate on the same backend booking rules, rather than different duplicated logic.

- All state-changing payment APIs use idempotency and verified webhooks; browser redirects are not proof of payment.

- Features not necessary for the first usable studio workflow may be phased, without changing the shared architecture.

## Requirement statuses

| Term     | Meaning                                                           |
|----------|-------------------------------------------------------------------|
| P0       | Foundational / minimum commercial pilot                           |
| P1       | Launch extension or near-term differentiated release              |
| P2       | Advanced / subsequent delivery                                    |
| Draft    | Proposed for validation with pilot studios                        |
| Approved | Requires owner/product approval; no approval claimed in this pack |

# 1. Purpose, system context and scope

InkBase Pro is a US-first, tattoo-focused software-as-a-service operating system for independent owners and registered studio organizations, each with one or more branches. The product covers discovery, inquiry, consultation, booking, deposits, design collaboration, tattoo sessions, check-in, invoicing, inventory, aftercare and repeat business. The platform earns independent SaaS subscription revenue.

<img src="media/05-SRS/media/image1.png" style="width:6.25in;height:3.76344in" />

*Figure 1. Context diagram: customer, tenant studio, platform and third-party services*

## Actors, trust boundaries and release constraints

| Actor              | Primary responsibilities                  |
|--------------------|-------------------------------------------|
| Guest              | Public profile, inquiry, booking          |
| Client             | Bookings, payments, forms and aftercare   |
| Solo owner         | Role-scoped studio actions                |
| Organization owner | Role-scoped studio actions                |
| Organization admin | Role-scoped studio actions                |
| Branch manager     | Role-scoped studio actions                |
| Artist             | Role-scoped studio actions                |
| Guest artist       | Role-scoped studio actions                |
| Receptionist       | Role-scoped studio actions                |
| Cashier            | Role-scoped studio actions                |
| Finance admin      | Role-scoped studio actions                |
| Inventory manager  | Role-scoped studio actions                |
| Platform admin     | Tenant, billing and operational oversight |
| Platform support   | Role-scoped studio actions                |

USA launch assumes the InkBase operating entity will be a US LLC, subject to actual incorporation, Stripe approval and agreements. Studio clients may themselves be individuals or businesses. Future geographic expansion must be configuration-driven, not hard-coded.

# 2. Product structure and functional decomposition

| Module | Name                              | Domain                | Primary screens                                                                    |
|--------|-----------------------------------|-----------------------|------------------------------------------------------------------------------------|
| IAM    | Identity, Login & Access          | Authentication        | Login / Create account / Verify email / Reset password / Sessions / Role editor    |
| ORG    | Organizations & Branches          | Tenant administration | Onboarding wizard / Organization profile / Branch list / Branch editor             |
| SET    | Studio Settings & Branding        | Configuration         | Settings hub / Branding / Policies / Taxes / Emails / Preferences                  |
| STA    | Artists & Staff                   | Workforce             | Team list / Invite staff / Artist profile / Shifts / Leave / Commissions           |
| CAT    | Services, Estimates & Pricing     | Catalog               | Catalog / Service editor / Quote builder / Price rule editor                       |
| WEB    | Public Portfolio & Booking Embeds | Customer acquisition  | Public studio page / Portfolio editor / Widget generator / Custom URL              |
| LEAD   | Inquiries & Consultations         | Sales pipeline        | Inquiry form / Leads board / Consultation detail / Quote proposal                  |
| BKG    | Scheduling & Booking              | Operations            | Booking calendar / Booking editor / Availability rules / Waitlist / Client booking |
| CRM    | Client CRM                        | Customer records      | Client list / Client detail / Visit timeline / Preferences                         |
| PRJ    | Tattoo Project & Session Planner  | Tattoo delivery       | Project list / Project workspace / Timeline / Progress gallery                     |
| DSN    | Design Review & Approval          | Collaboration         | Design room / Version viewer / Approval dialogue                                   |
| FRM    | Forms, Consent & Verification     | Compliance workflow   | Form template editor / Client form / Signature screen / Consent viewer             |
| OPS    | Reception, Kiosk & Sessions       | Studio floor          | Front desk board / Kiosk / Session detail / Station board                          |
| INV    | Invoices & Quotes                 | Studio finance        | Invoice list / Invoice builder / Invoice preview / Credit note / Tax profile       |
| PAY    | Studio Payments & Ledger          | Studio finance        | Checkout / Payment entry / Payment detail / Bank reconciliation                    |
| CON    | Studio Stripe Connect             | Studio finance        | Payment settings / Connect wizard / Super admin approval queue                     |
| SUB    | InkBase Subscriptions             | Platform finance      | Pricing / Subscription detail / Billing history / Admin plan catalog               |
| FIN    | Expenses & Financial Reports      | Studio finance        | Expenses / Day close / Revenue report / Commission statements                      |
| STK    | Inventory, Purchasing & Hygiene   | Operations            | Stock list / Item editor / Purchase order / Supplier / Hygiene logs                |
| INS    | Insurance & Documents             | Risk management       | Policies / Coverage editor / Renewal reminders / Claim record                      |
| LOY    | Loyalty, Gift Cards & Referrals   | Retention             | Loyalty rules / Wallet / Gift card / Promotions                                    |
| AFT    | Aftercare & Healing               | Customer care         | Aftercare plans / Client care view / Healing journal / Touch-up request            |
| NOT    | Notifications & Templates         | Communications        | Notification center / Template editor / Delivery logs                              |
| MAIL   | Custom Email & Domain             | Communications        | Email settings / DNS setup / Sender verification / Test email                      |
| AUT    | Automation Rules                  | Communications        | Automation list / Rule builder / Execution history                                 |
| MKT    | Campaigns & Reviews               | Growth                | Campaigns / Segment builder / Review requests                                      |
| ANL    | Analytics & Dashboards            | Insights              | Studio dashboard / Reports / SaaS metrics                                          |
| INT    | Integrations & Webhooks           | Platform              | Integrations hub / API key settings / Webhook deliveries                           |
| ADM    | SaaS Super Admin                  | Platform              | Super Admin dashboard / Tenants / Billing / Support / Flags                        |
| GOV    | Audit, Privacy & Governance       | Trust                 | Audit explorer / Data request queue / Retention settings                           |
| LOC    | Localization & Industry Config    | Platform              | Language preferences / Industry pack configuration                                 |
| SUP    | Support & Operations              | Platform operations   | Support center / Incident dashboard / Recovery checklist                           |

# 3. Functional requirements by module

Each requirement below includes testable acceptance conditions. The FRD adds detailed screen states and interactions; the Use Case document adds actor-driven scenarios.

## 3.1 Identity, Login & Access (IAM)

Business purpose: Login, signup, email verification, password reset, 2FA, member invites and permission-scoped access.

Primary users / surfaces: Login / Create account / Verify email / Reset password / Sessions / Role editor.

### FR-IAM-01 — Identity, Login & Access: create/read/update lifecycle

Requirement. The platform shall provide the identity, login & access workflow described as: Login, signup, email verification, password reset, 2FA, member invites and permission-scoped access. Every create action validates required inputs and prevents unauthorized or cross-tenant access.

Acceptance. A role permitted for identity, login & access can complete the primary workflow; a forbidden role receives 403; the resulting record is visible only to the correct organization.

### FR-IAM-02 — Identity, Login & Access: screen behavior and feedback

Requirement. The interface shall expose the following user-facing surfaces: Login / Create account / Verify email / Reset password / Sessions / Role editor. Each screen includes loading, empty, validation, success and recoverable error states.

Acceptance. Each screen offers clearly labeled actions and a way back; invalid input identifies the field; submitting twice cannot duplicate a financial or booking record.

### FR-IAM-03 — Identity, Login & Access: business rules and exceptions

Requirement. The service shall implement rule-driven validation for these high-risk scenarios: Email or password incorrect; expired link; locked user; wrong organization; MFA recovery. Transitions write actor, tenant, timestamp and reason when material.

Acceptance. QA reproduces each listed exception and observes a safe, explainable response with no data leakage or invalid transaction state.

Dependencies and data. Organization membership and branch-scope authorization; audit timestamps; related notifications; applicable plan entitlement; shared API error responses.

## 3.2 Organizations & Branches (ORG)

Business purpose: Solo owner or LLC tenant, default branch, multiple branches, business metadata, hours, staff and billing identity.

Primary users / surfaces: Onboarding wizard / Organization profile / Branch list / Branch editor.

### FR-ORG-01 — Organizations & Branches: create/read/update lifecycle

Requirement. The platform shall provide the organizations & branches workflow described as: Solo owner or LLC tenant, default branch, multiple branches, business metadata, hours, staff and billing identity. Every create action validates required inputs and prevents unauthorized or cross-tenant access.

Acceptance. A role permitted for organizations & branches can complete the primary workflow; a forbidden role receives 403; the resulting record is visible only to the correct organization.

### FR-ORG-02 — Organizations & Branches: screen behavior and feedback

Requirement. The interface shall expose the following user-facing surfaces: Onboarding wizard / Organization profile / Branch list / Branch editor. Each screen includes loading, empty, validation, success and recoverable error states.

Acceptance. Each screen offers clearly labeled actions and a way back; invalid input identifies the field; submitting twice cannot duplicate a financial or booking record.

### FR-ORG-03 — Organizations & Branches: business rules and exceptions

Requirement. The service shall implement rule-driven validation for these high-risk scenarios: Duplicate slug; timezone changes; inactive branch; insufficient role. Transitions write actor, tenant, timestamp and reason when material.

Acceptance. QA reproduces each listed exception and observes a safe, explainable response with no data leakage or invalid transaction state.

Dependencies and data. Organization membership and branch-scope authorization; audit timestamps; related notifications; applicable plan entitlement; shared API error responses.

## 3.3 Studio Settings & Branding (SET)

Business purpose: Logo, brand colors, invoice sequence, policies, public page settings, tax defaults, timezone, sender profile.

Primary users / surfaces: Settings hub / Branding / Policies / Taxes / Emails / Preferences.

### FR-SET-01 — Studio Settings & Branding: create/read/update lifecycle

Requirement. The platform shall provide the studio settings & branding workflow described as: Logo, brand colors, invoice sequence, policies, public page settings, tax defaults, timezone, sender profile. Every create action validates required inputs and prevents unauthorized or cross-tenant access.

Acceptance. A role permitted for studio settings & branding can complete the primary workflow; a forbidden role receives 403; the resulting record is visible only to the correct organization.

### FR-SET-02 — Studio Settings & Branding: screen behavior and feedback

Requirement. The interface shall expose the following user-facing surfaces: Settings hub / Branding / Policies / Taxes / Emails / Preferences. Each screen includes loading, empty, validation, success and recoverable error states.

Acceptance. Each screen offers clearly labeled actions and a way back; invalid input identifies the field; submitting twice cannot duplicate a financial or booking record.

### FR-SET-03 — Studio Settings & Branding: business rules and exceptions

Requirement. The service shall implement rule-driven validation for these high-risk scenarios: Invalid DNS; oversized assets; tax conflict; unsaved draft. Transitions write actor, tenant, timestamp and reason when material.

Acceptance. QA reproduces each listed exception and observes a safe, explainable response with no data leakage or invalid transaction state.

Dependencies and data. Organization membership and branch-scope authorization; audit timestamps; related notifications; applicable plan entitlement; shared API error responses.

## 3.4 Artists & Staff (STA)

Business purpose: Staff invitations, artist portfolio, availability, leave, multiple branch assignments, commissions and guest access.

Primary users / surfaces: Team list / Invite staff / Artist profile / Shifts / Leave / Commissions.

### FR-STA-01 — Artists & Staff: create/read/update lifecycle

Requirement. The platform shall provide the artists & staff workflow described as: Staff invitations, artist portfolio, availability, leave, multiple branch assignments, commissions and guest access. Every create action validates required inputs and prevents unauthorized or cross-tenant access.

Acceptance. A role permitted for artists & staff can complete the primary workflow; a forbidden role receives 403; the resulting record is visible only to the correct organization.

### FR-STA-02 — Artists & Staff: screen behavior and feedback

Requirement. The interface shall expose the following user-facing surfaces: Team list / Invite staff / Artist profile / Shifts / Leave / Commissions. Each screen includes loading, empty, validation, success and recoverable error states.

Acceptance. Each screen offers clearly labeled actions and a way back; invalid input identifies the field; submitting twice cannot duplicate a financial or booking record.

### FR-STA-03 — Artists & Staff: business rules and exceptions

Requirement. The service shall implement rule-driven validation for these high-risk scenarios: Expired invite; user in multiple tenants; artist unavailable. Transitions write actor, tenant, timestamp and reason when material.

Acceptance. QA reproduces each listed exception and observes a safe, explainable response with no data leakage or invalid transaction state.

Dependencies and data. Organization membership and branch-scope authorization; audit timestamps; related notifications; applicable plan entitlement; shared API error responses.

## 3.5 Services, Estimates & Pricing (CAT)

Business purpose: Fixed/hourly/session-based tattoo services, service durations, deposits, quotes, amendments and price history.

Primary users / surfaces: Catalog / Service editor / Quote builder / Price rule editor.

### FR-CAT-01 — Services, Estimates & Pricing: create/read/update lifecycle

Requirement. The platform shall provide the services, estimates & pricing workflow described as: Fixed/hourly/session-based tattoo services, service durations, deposits, quotes, amendments and price history. Every create action validates required inputs and prevents unauthorized or cross-tenant access.

Acceptance. A role permitted for services, estimates & pricing can complete the primary workflow; a forbidden role receives 403; the resulting record is visible only to the correct organization.

### FR-CAT-02 — Services, Estimates & Pricing: screen behavior and feedback

Requirement. The interface shall expose the following user-facing surfaces: Catalog / Service editor / Quote builder / Price rule editor. Each screen includes loading, empty, validation, success and recoverable error states.

Acceptance. Each screen offers clearly labeled actions and a way back; invalid input identifies the field; submitting twice cannot duplicate a financial or booking record.

### FR-CAT-03 — Services, Estimates & Pricing: business rules and exceptions

Requirement. The service shall implement rule-driven validation for these high-risk scenarios: Negative price; expired quote; quote changed after acceptance. Transitions write actor, tenant, timestamp and reason when material.

Acceptance. QA reproduces each listed exception and observes a safe, explainable response with no data leakage or invalid transaction state.

Dependencies and data. Organization membership and branch-scope authorization; audit timestamps; related notifications; applicable plan entitlement; shared API error responses.

## 3.6 Public Portfolio & Booking Embeds (WEB)

Business purpose: Public studio URL, galleries, artist profiles, SEO, Instagram deep links, secure embed widget.

Primary users / surfaces: Public studio page / Portfolio editor / Widget generator / Custom URL.

### FR-WEB-01 — Public Portfolio & Booking Embeds: create/read/update lifecycle

Requirement. The platform shall provide the public portfolio & booking embeds workflow described as: Public studio URL, galleries, artist profiles, SEO, Instagram deep links, secure embed widget. Every create action validates required inputs and prevents unauthorized or cross-tenant access.

Acceptance. A role permitted for public portfolio & booking embeds can complete the primary workflow; a forbidden role receives 403; the resulting record is visible only to the correct organization.

### FR-WEB-02 — Public Portfolio & Booking Embeds: screen behavior and feedback

Requirement. The interface shall expose the following user-facing surfaces: Public studio page / Portfolio editor / Widget generator / Custom URL. Each screen includes loading, empty, validation, success and recoverable error states.

Acceptance. Each screen offers clearly labeled actions and a way back; invalid input identifies the field; submitting twice cannot duplicate a financial or booking record.

### FR-WEB-03 — Public Portfolio & Booking Embeds: business rules and exceptions

Requirement. The service shall implement rule-driven validation for these high-risk scenarios: Unpublished portfolio; private photo; third-party iframe restriction. Transitions write actor, tenant, timestamp and reason when material.

Acceptance. QA reproduces each listed exception and observes a safe, explainable response with no data leakage or invalid transaction state.

Dependencies and data. Organization membership and branch-scope authorization; audit timestamps; related notifications; applicable plan entitlement; shared API error responses.

## 3.7 Inquiries & Consultations (LEAD)

Business purpose: Reference images, tattoo style/size/placement, estimated budget, consultation slots, pipeline stages.

Primary users / surfaces: Inquiry form / Leads board / Consultation detail / Quote proposal.

### FR-LEAD-01 — Inquiries & Consultations: create/read/update lifecycle

Requirement. The platform shall provide the inquiries & consultations workflow described as: Reference images, tattoo style/size/placement, estimated budget, consultation slots, pipeline stages. Every create action validates required inputs and prevents unauthorized or cross-tenant access.

Acceptance. A role permitted for inquiries & consultations can complete the primary workflow; a forbidden role receives 403; the resulting record is visible only to the correct organization.

### FR-LEAD-02 — Inquiries & Consultations: screen behavior and feedback

Requirement. The interface shall expose the following user-facing surfaces: Inquiry form / Leads board / Consultation detail / Quote proposal. Each screen includes loading, empty, validation, success and recoverable error states.

Acceptance. Each screen offers clearly labeled actions and a way back; invalid input identifies the field; submitting twice cannot duplicate a financial or booking record.

### FR-LEAD-03 — Inquiries & Consultations: business rules and exceptions

Requirement. The service shall implement rule-driven validation for these high-risk scenarios: Spam, incomplete inquiry, duplicate leads, unanswered inquiry. Transitions write actor, tenant, timestamp and reason when material.

Acceptance. QA reproduces each listed exception and observes a safe, explainable response with no data leakage or invalid transaction state.

Dependencies and data. Organization membership and branch-scope authorization; audit timestamps; related notifications; applicable plan entitlement; shared API error responses.

## 3.8 Scheduling & Booking (BKG)

Business purpose: Real-time availability, branch/artist/resource collision checks, slot holds, deposits, waitlist, cancellations.

Primary users / surfaces: Booking calendar / Booking editor / Availability rules / Waitlist / Client booking.

### FR-BKG-01 — Scheduling & Booking: create/read/update lifecycle

Requirement. The platform shall provide the scheduling & booking workflow described as: Real-time availability, branch/artist/resource collision checks, slot holds, deposits, waitlist, cancellations. Every create action validates required inputs and prevents unauthorized or cross-tenant access.

Acceptance. A role permitted for scheduling & booking can complete the primary workflow; a forbidden role receives 403; the resulting record is visible only to the correct organization.

### FR-BKG-02 — Scheduling & Booking: screen behavior and feedback

Requirement. The interface shall expose the following user-facing surfaces: Booking calendar / Booking editor / Availability rules / Waitlist / Client booking. Each screen includes loading, empty, validation, success and recoverable error states.

Acceptance. Each screen offers clearly labeled actions and a way back; invalid input identifies the field; submitting twice cannot duplicate a financial or booking record.

### FR-BKG-03 — Scheduling & Booking: business rules and exceptions

Requirement. The service shall implement rule-driven validation for these high-risk scenarios: Double booking; stale hold; time zone/DST; cancellation fee. Transitions write actor, tenant, timestamp and reason when material.

Acceptance. QA reproduces each listed exception and observes a safe, explainable response with no data leakage or invalid transaction state.

Dependencies and data. Organization membership and branch-scope authorization; audit timestamps; related notifications; applicable plan entitlement; shared API error responses.

## 3.9 Client CRM (CRM)

Business purpose: Tenant-isolated clients, tags, communication consents, history, duplicate detection and notes.

Primary users / surfaces: Client list / Client detail / Visit timeline / Preferences.

### FR-CRM-01 — Client CRM: create/read/update lifecycle

Requirement. The platform shall provide the client crm workflow described as: Tenant-isolated clients, tags, communication consents, history, duplicate detection and notes. Every create action validates required inputs and prevents unauthorized or cross-tenant access.

Acceptance. A role permitted for client crm can complete the primary workflow; a forbidden role receives 403; the resulting record is visible only to the correct organization.

### FR-CRM-02 — Client CRM: screen behavior and feedback

Requirement. The interface shall expose the following user-facing surfaces: Client list / Client detail / Visit timeline / Preferences. Each screen includes loading, empty, validation, success and recoverable error states.

Acceptance. Each screen offers clearly labeled actions and a way back; invalid input identifies the field; submitting twice cannot duplicate a financial or booking record.

### FR-CRM-03 — Client CRM: business rules and exceptions

Requirement. The service shall implement rule-driven validation for these high-risk scenarios: Similar names; revoked marketing consent; export request. Transitions write actor, tenant, timestamp and reason when material.

Acceptance. QA reproduces each listed exception and observes a safe, explainable response with no data leakage or invalid transaction state.

Dependencies and data. Organization membership and branch-scope authorization; audit timestamps; related notifications; applicable plan entitlement; shared API error responses.

## 3.10 Tattoo Project & Session Planner (PRJ)

Business purpose: Multi-session sleeve projects, design brief, estimated hours, milestones, budgets and linked bookings.

Primary users / surfaces: Project list / Project workspace / Timeline / Progress gallery.

### FR-PRJ-01 — Tattoo Project & Session Planner: create/read/update lifecycle

Requirement. The platform shall provide the tattoo project & session planner workflow described as: Multi-session sleeve projects, design brief, estimated hours, milestones, budgets and linked bookings. Every create action validates required inputs and prevents unauthorized or cross-tenant access.

Acceptance. A role permitted for tattoo project & session planner can complete the primary workflow; a forbidden role receives 403; the resulting record is visible only to the correct organization.

### FR-PRJ-02 — Tattoo Project & Session Planner: screen behavior and feedback

Requirement. The interface shall expose the following user-facing surfaces: Project list / Project workspace / Timeline / Progress gallery. Each screen includes loading, empty, validation, success and recoverable error states.

Acceptance. Each screen offers clearly labeled actions and a way back; invalid input identifies the field; submitting twice cannot duplicate a financial or booking record.

### FR-PRJ-03 — Tattoo Project & Session Planner: business rules and exceptions

Requirement. The service shall implement rule-driven validation for these high-risk scenarios: Session moved branches; budget overrun; transferred artist. Transitions write actor, tenant, timestamp and reason when material.

Acceptance. QA reproduces each listed exception and observes a safe, explainable response with no data leakage or invalid transaction state.

Dependencies and data. Organization membership and branch-scope authorization; audit timestamps; related notifications; applicable plan entitlement; shared API error responses.

## 3.11 Design Review & Approval (DSN)

Business purpose: Artwork versions, comments, watermarks, approval timestamp and revision history.

Primary users / surfaces: Design room / Version viewer / Approval dialogue.

### FR-DSN-01 — Design Review & Approval: create/read/update lifecycle

Requirement. The platform shall provide the design review & approval workflow described as: Artwork versions, comments, watermarks, approval timestamp and revision history. Every create action validates required inputs and prevents unauthorized or cross-tenant access.

Acceptance. A role permitted for design review & approval can complete the primary workflow; a forbidden role receives 403; the resulting record is visible only to the correct organization.

### FR-DSN-02 — Design Review & Approval: screen behavior and feedback

Requirement. The interface shall expose the following user-facing surfaces: Design room / Version viewer / Approval dialogue. Each screen includes loading, empty, validation, success and recoverable error states.

Acceptance. Each screen offers clearly labeled actions and a way back; invalid input identifies the field; submitting twice cannot duplicate a financial or booking record.

### FR-DSN-03 — Design Review & Approval: business rules and exceptions

Requirement. The service shall implement rule-driven validation for these high-risk scenarios: Outdated version approved; download restricted; rejected revision. Transitions write actor, tenant, timestamp and reason when material.

Acceptance. QA reproduces each listed exception and observes a safe, explainable response with no data leakage or invalid transaction state.

Dependencies and data. Organization membership and branch-scope authorization; audit timestamps; related notifications; applicable plan entitlement; shared API error responses.

## 3.12 Forms, Consent & Verification (FRM)

Business purpose: Form builder, conditional questions, consent versioning, signature, minor/guardian gating.

Primary users / surfaces: Form template editor / Client form / Signature screen / Consent viewer.

### FR-FRM-01 — Forms, Consent & Verification: create/read/update lifecycle

Requirement. The platform shall provide the forms, consent & verification workflow described as: Form builder, conditional questions, consent versioning, signature, minor/guardian gating. Every create action validates required inputs and prevents unauthorized or cross-tenant access.

Acceptance. A role permitted for forms, consent & verification can complete the primary workflow; a forbidden role receives 403; the resulting record is visible only to the correct organization.

### FR-FRM-02 — Forms, Consent & Verification: screen behavior and feedback

Requirement. The interface shall expose the following user-facing surfaces: Form template editor / Client form / Signature screen / Consent viewer. Each screen includes loading, empty, validation, success and recoverable error states.

Acceptance. Each screen offers clearly labeled actions and a way back; invalid input identifies the field; submitting twice cannot duplicate a financial or booking record.

### FR-FRM-03 — Forms, Consent & Verification: business rules and exceptions

Requirement. The service shall implement rule-driven validation for these high-risk scenarios: Consent revoked; missing signature; minor policy; expired form. Transitions write actor, tenant, timestamp and reason when material.

Acceptance. QA reproduces each listed exception and observes a safe, explainable response with no data leakage or invalid transaction state.

Dependencies and data. Organization membership and branch-scope authorization; audit timestamps; related notifications; applicable plan entitlement; shared API error responses.

## 3.13 Reception, Kiosk & Sessions (OPS)

Business purpose: Walk-in intake, QR check-in, queue, workstation, session start/stop, checkout handoff.

Primary users / surfaces: Front desk board / Kiosk / Session detail / Station board.

### FR-OPS-01 — Reception, Kiosk & Sessions: create/read/update lifecycle

Requirement. The platform shall provide the reception, kiosk & sessions workflow described as: Walk-in intake, QR check-in, queue, workstation, session start/stop, checkout handoff. Every create action validates required inputs and prevents unauthorized or cross-tenant access.

Acceptance. A role permitted for reception, kiosk & sessions can complete the primary workflow; a forbidden role receives 403; the resulting record is visible only to the correct organization.

### FR-OPS-02 — Reception, Kiosk & Sessions: screen behavior and feedback

Requirement. The interface shall expose the following user-facing surfaces: Front desk board / Kiosk / Session detail / Station board. Each screen includes loading, empty, validation, success and recoverable error states.

Acceptance. Each screen offers clearly labeled actions and a way back; invalid input identifies the field; submitting twice cannot duplicate a financial or booking record.

### FR-OPS-03 — Reception, Kiosk & Sessions: business rules and exceptions

Requirement. The service shall implement rule-driven validation for these high-risk scenarios: Offline kiosk; missed check-in; session overlap; kiosk privacy. Transitions write actor, tenant, timestamp and reason when material.

Acceptance. QA reproduces each listed exception and observes a safe, explainable response with no data leakage or invalid transaction state.

Dependencies and data. Organization membership and branch-scope authorization; audit timestamps; related notifications; applicable plan entitlement; shared API error responses.

## 3.14 Invoices & Quotes (INV)

Business purpose: Draft/issue invoices, service items, custom taxes, discounts, deposit application, credit notes, PDF/email.

Primary users / surfaces: Invoice list / Invoice builder / Invoice preview / Credit note / Tax profile.

### FR-INV-01 — Invoices & Quotes: create/read/update lifecycle

Requirement. The platform shall provide the invoices & quotes workflow described as: Draft/issue invoices, service items, custom taxes, discounts, deposit application, credit notes, PDF/email. Every create action validates required inputs and prevents unauthorized or cross-tenant access.

Acceptance. A role permitted for invoices & quotes can complete the primary workflow; a forbidden role receives 403; the resulting record is visible only to the correct organization.

### FR-INV-02 — Invoices & Quotes: screen behavior and feedback

Requirement. The interface shall expose the following user-facing surfaces: Invoice list / Invoice builder / Invoice preview / Credit note / Tax profile. Each screen includes loading, empty, validation, success and recoverable error states.

Acceptance. Each screen offers clearly labeled actions and a way back; invalid input identifies the field; submitting twice cannot duplicate a financial or booking record.

### FR-INV-03 — Invoices & Quotes: business rules and exceptions

Requirement. The service shall implement rule-driven validation for these high-risk scenarios: Issued invoice immutability; tax exemption; duplicate reference. Transitions write actor, tenant, timestamp and reason when material.

Acceptance. QA reproduces each listed exception and observes a safe, explainable response with no data leakage or invalid transaction state.

Dependencies and data. Organization membership and branch-scope authorization; audit timestamps; related notifications; applicable plan entitlement; shared API error responses.

## 3.15 Studio Payments & Ledger (PAY)

Business purpose: Cash/card/bank/manual tender, Stripe Connect, partial/split pay, refunds, allocations, reconciliation.

Primary users / surfaces: Checkout / Payment entry / Payment detail / Bank reconciliation.

### FR-PAY-01 — Studio Payments & Ledger: create/read/update lifecycle

Requirement. The platform shall provide the studio payments & ledger workflow described as: Cash/card/bank/manual tender, Stripe Connect, partial/split pay, refunds, allocations, reconciliation. Every create action validates required inputs and prevents unauthorized or cross-tenant access.

Acceptance. A role permitted for studio payments & ledger can complete the primary workflow; a forbidden role receives 403; the resulting record is visible only to the correct organization.

### FR-PAY-02 — Studio Payments & Ledger: screen behavior and feedback

Requirement. The interface shall expose the following user-facing surfaces: Checkout / Payment entry / Payment detail / Bank reconciliation. Each screen includes loading, empty, validation, success and recoverable error states.

Acceptance. Each screen offers clearly labeled actions and a way back; invalid input identifies the field; submitting twice cannot duplicate a financial or booking record.

### FR-PAY-03 — Studio Payments & Ledger: business rules and exceptions

Requirement. The service shall implement rule-driven validation for these high-risk scenarios: Unconfirmed bank payment; duplicate webhook; overpayment. Transitions write actor, tenant, timestamp and reason when material.

Acceptance. QA reproduces each listed exception and observes a safe, explainable response with no data leakage or invalid transaction state.

Dependencies and data. Organization membership and branch-scope authorization; audit timestamps; related notifications; applicable plan entitlement; shared API error responses.

## 3.16 Studio Stripe Connect (CON)

Business purpose: Studio onboarding request, Stripe-hosted onboarding, account status, payouts, remediation and disconnect.

Primary users / surfaces: Payment settings / Connect wizard / Super admin approval queue.

### FR-CON-01 — Studio Stripe Connect: create/read/update lifecycle

Requirement. The platform shall provide the studio stripe connect workflow described as: Studio onboarding request, Stripe-hosted onboarding, account status, payouts, remediation and disconnect. Every create action validates required inputs and prevents unauthorized or cross-tenant access.

Acceptance. A role permitted for studio stripe connect can complete the primary workflow; a forbidden role receives 403; the resulting record is visible only to the correct organization.

### FR-CON-02 — Studio Stripe Connect: screen behavior and feedback

Requirement. The interface shall expose the following user-facing surfaces: Payment settings / Connect wizard / Super admin approval queue. Each screen includes loading, empty, validation, success and recoverable error states.

Acceptance. Each screen offers clearly labeled actions and a way back; invalid input identifies the field; submitting twice cannot duplicate a financial or booking record.

### FR-CON-03 — Studio Stripe Connect: business rules and exceptions

Requirement. The service shall implement rule-driven validation for these high-risk scenarios: Verification not completed; disabled charges/payouts; disconnected account. Transitions write actor, tenant, timestamp and reason when material.

Acceptance. QA reproduces each listed exception and observes a safe, explainable response with no data leakage or invalid transaction state.

Dependencies and data. Organization membership and branch-scope authorization; audit timestamps; related notifications; applicable plan entitlement; shared API error responses.

## 3.17 InkBase Subscriptions (SUB)

Business purpose: Plans, trial, plan changes, billing portal, platform Stripe Billing, invoices, dunning, entitlements.

Primary users / surfaces: Pricing / Subscription detail / Billing history / Admin plan catalog.

### FR-SUB-01 — InkBase Subscriptions: create/read/update lifecycle

Requirement. The platform shall provide the inkbase subscriptions workflow described as: Plans, trial, plan changes, billing portal, platform Stripe Billing, invoices, dunning, entitlements. Every create action validates required inputs and prevents unauthorized or cross-tenant access.

Acceptance. A role permitted for inkbase subscriptions can complete the primary workflow; a forbidden role receives 403; the resulting record is visible only to the correct organization.

### FR-SUB-02 — InkBase Subscriptions: screen behavior and feedback

Requirement. The interface shall expose the following user-facing surfaces: Pricing / Subscription detail / Billing history / Admin plan catalog. Each screen includes loading, empty, validation, success and recoverable error states.

Acceptance. Each screen offers clearly labeled actions and a way back; invalid input identifies the field; submitting twice cannot duplicate a financial or booking record.

### FR-SUB-03 — InkBase Subscriptions: business rules and exceptions

Requirement. The service shall implement rule-driven validation for these high-risk scenarios: Failed charge; expired trial; downgrade beyond branch quota. Transitions write actor, tenant, timestamp and reason when material.

Acceptance. QA reproduces each listed exception and observes a safe, explainable response with no data leakage or invalid transaction state.

Dependencies and data. Organization membership and branch-scope authorization; audit timestamps; related notifications; applicable plan entitlement; shared API error responses.

## 3.18 Expenses & Financial Reports (FIN)

Business purpose: Expense categories, cash closure, payouts, commissions, reports, exports, accounting-ready summaries.

Primary users / surfaces: Expenses / Day close / Revenue report / Commission statements.

### FR-FIN-01 — Expenses & Financial Reports: create/read/update lifecycle

Requirement. The platform shall provide the expenses & financial reports workflow described as: Expense categories, cash closure, payouts, commissions, reports, exports, accounting-ready summaries. Every create action validates required inputs and prevents unauthorized or cross-tenant access.

Acceptance. A role permitted for expenses & financial reports can complete the primary workflow; a forbidden role receives 403; the resulting record is visible only to the correct organization.

### FR-FIN-02 — Expenses & Financial Reports: screen behavior and feedback

Requirement. The interface shall expose the following user-facing surfaces: Expenses / Day close / Revenue report / Commission statements. Each screen includes loading, empty, validation, success and recoverable error states.

Acceptance. Each screen offers clearly labeled actions and a way back; invalid input identifies the field; submitting twice cannot duplicate a financial or booking record.

### FR-FIN-03 — Expenses & Financial Reports: business rules and exceptions

Requirement. The service shall implement rule-driven validation for these high-risk scenarios: Cash drawer variance; reversed payment; pending bank payment. Transitions write actor, tenant, timestamp and reason when material.

Acceptance. QA reproduces each listed exception and observes a safe, explainable response with no data leakage or invalid transaction state.

Dependencies and data. Organization membership and branch-scope authorization; audit timestamps; related notifications; applicable plan entitlement; shared API error responses.

## 3.19 Inventory, Purchasing & Hygiene (STK)

Business purpose: Product master, supplier POs, goods received, lots/expiration, stock transfers, hygiene checklist.

Primary users / surfaces: Stock list / Item editor / Purchase order / Supplier / Hygiene logs.

### FR-STK-01 — Inventory, Purchasing & Hygiene: create/read/update lifecycle

Requirement. The platform shall provide the inventory, purchasing & hygiene workflow described as: Product master, supplier POs, goods received, lots/expiration, stock transfers, hygiene checklist. Every create action validates required inputs and prevents unauthorized or cross-tenant access.

Acceptance. A role permitted for inventory, purchasing & hygiene can complete the primary workflow; a forbidden role receives 403; the resulting record is visible only to the correct organization.

### FR-STK-02 — Inventory, Purchasing & Hygiene: screen behavior and feedback

Requirement. The interface shall expose the following user-facing surfaces: Stock list / Item editor / Purchase order / Supplier / Hygiene logs. Each screen includes loading, empty, validation, success and recoverable error states.

Acceptance. Each screen offers clearly labeled actions and a way back; invalid input identifies the field; submitting twice cannot duplicate a financial or booking record.

### FR-STK-03 — Inventory, Purchasing & Hygiene: business rules and exceptions

Requirement. The service shall implement rule-driven validation for these high-risk scenarios: Expired ink; negative stock; unreceived transfer; recall. Transitions write actor, tenant, timestamp and reason when material.

Acceptance. QA reproduces each listed exception and observes a safe, explainable response with no data leakage or invalid transaction state.

Dependencies and data. Organization membership and branch-scope authorization; audit timestamps; related notifications; applicable plan entitlement; shared API error responses.

## 3.20 Insurance & Documents (INS)

Business purpose: Policy details, expiry reminders, supporting evidence, claim-support repository.

Primary users / surfaces: Policies / Coverage editor / Renewal reminders / Claim record.

### FR-INS-01 — Insurance & Documents: create/read/update lifecycle

Requirement. The platform shall provide the insurance & documents workflow described as: Policy details, expiry reminders, supporting evidence, claim-support repository. Every create action validates required inputs and prevents unauthorized or cross-tenant access.

Acceptance. A role permitted for insurance & documents can complete the primary workflow; a forbidden role receives 403; the resulting record is visible only to the correct organization.

### FR-INS-02 — Insurance & Documents: screen behavior and feedback

Requirement. The interface shall expose the following user-facing surfaces: Policies / Coverage editor / Renewal reminders / Claim record. Each screen includes loading, empty, validation, success and recoverable error states.

Acceptance. Each screen offers clearly labeled actions and a way back; invalid input identifies the field; submitting twice cannot duplicate a financial or booking record.

### FR-INS-03 — Insurance & Documents: business rules and exceptions

Requirement. The service shall implement rule-driven validation for these high-risk scenarios: Policy lapsed; incomplete evidence; access restrictions. Transitions write actor, tenant, timestamp and reason when material.

Acceptance. QA reproduces each listed exception and observes a safe, explainable response with no data leakage or invalid transaction state.

Dependencies and data. Organization membership and branch-scope authorization; audit timestamps; related notifications; applicable plan entitlement; shared API error responses.

## 3.21 Loyalty, Gift Cards & Referrals (LOY)

Business purpose: Earn/redeem points, gift-card liability, referrals, discount eligibility and fraud controls.

Primary users / surfaces: Loyalty rules / Wallet / Gift card / Promotions.

### FR-LOY-01 — Loyalty, Gift Cards & Referrals: create/read/update lifecycle

Requirement. The platform shall provide the loyalty, gift cards & referrals workflow described as: Earn/redeem points, gift-card liability, referrals, discount eligibility and fraud controls. Every create action validates required inputs and prevents unauthorized or cross-tenant access.

Acceptance. A role permitted for loyalty, gift cards & referrals can complete the primary workflow; a forbidden role receives 403; the resulting record is visible only to the correct organization.

### FR-LOY-02 — Loyalty, Gift Cards & Referrals: screen behavior and feedback

Requirement. The interface shall expose the following user-facing surfaces: Loyalty rules / Wallet / Gift card / Promotions. Each screen includes loading, empty, validation, success and recoverable error states.

Acceptance. Each screen offers clearly labeled actions and a way back; invalid input identifies the field; submitting twice cannot duplicate a financial or booking record.

### FR-LOY-03 — Loyalty, Gift Cards & Referrals: business rules and exceptions

Requirement. The service shall implement rule-driven validation for these high-risk scenarios: Double redemption; negative wallet; refund adjustment. Transitions write actor, tenant, timestamp and reason when material.

Acceptance. QA reproduces each listed exception and observes a safe, explainable response with no data leakage or invalid transaction state.

Dependencies and data. Organization membership and branch-scope authorization; audit timestamps; related notifications; applicable plan entitlement; shared API error responses.

## 3.22 Aftercare & Healing (AFT)

Business purpose: Approved aftercare guidance, opt-in photo check-ins, touch-up requests, repeat-booking prompts.

Primary users / surfaces: Aftercare plans / Client care view / Healing journal / Touch-up request.

### FR-AFT-01 — Aftercare & Healing: create/read/update lifecycle

Requirement. The platform shall provide the aftercare & healing workflow described as: Approved aftercare guidance, opt-in photo check-ins, touch-up requests, repeat-booking prompts. Every create action validates required inputs and prevents unauthorized or cross-tenant access.

Acceptance. A role permitted for aftercare & healing can complete the primary workflow; a forbidden role receives 403; the resulting record is visible only to the correct organization.

### FR-AFT-02 — Aftercare & Healing: screen behavior and feedback

Requirement. The interface shall expose the following user-facing surfaces: Aftercare plans / Client care view / Healing journal / Touch-up request. Each screen includes loading, empty, validation, success and recoverable error states.

Acceptance. Each screen offers clearly labeled actions and a way back; invalid input identifies the field; submitting twice cannot duplicate a financial or booking record.

### FR-AFT-03 — Aftercare & Healing: business rules and exceptions

Requirement. The service shall implement rule-driven validation for these high-risk scenarios: Medical concern escalation; withdrawn image consent; missed check-in. Transitions write actor, tenant, timestamp and reason when material.

Acceptance. QA reproduces each listed exception and observes a safe, explainable response with no data leakage or invalid transaction state.

Dependencies and data. Organization membership and branch-scope authorization; audit timestamps; related notifications; applicable plan entitlement; shared API error responses.

## 3.23 Notifications & Templates (NOT)

Business purpose: Event templates, channel permissions, delivery attempts, suppression, retries and preview.

Primary users / surfaces: Notification center / Template editor / Delivery logs.

### FR-NOT-01 — Notifications & Templates: create/read/update lifecycle

Requirement. The platform shall provide the notifications & templates workflow described as: Event templates, channel permissions, delivery attempts, suppression, retries and preview. Every create action validates required inputs and prevents unauthorized or cross-tenant access.

Acceptance. A role permitted for notifications & templates can complete the primary workflow; a forbidden role receives 403; the resulting record is visible only to the correct organization.

### FR-NOT-02 — Notifications & Templates: screen behavior and feedback

Requirement. The interface shall expose the following user-facing surfaces: Notification center / Template editor / Delivery logs. Each screen includes loading, empty, validation, success and recoverable error states.

Acceptance. Each screen offers clearly labeled actions and a way back; invalid input identifies the field; submitting twice cannot duplicate a financial or booking record.

### FR-NOT-03 — Notifications & Templates: business rules and exceptions

Requirement. The service shall implement rule-driven validation for these high-risk scenarios: Unverified sender; opt-out; provider outage; bounce. Transitions write actor, tenant, timestamp and reason when material.

Acceptance. QA reproduces each listed exception and observes a safe, explainable response with no data leakage or invalid transaction state.

Dependencies and data. Organization membership and branch-scope authorization; audit timestamps; related notifications; applicable plan entitlement; shared API error responses.

## 3.24 Custom Email & Domain (MAIL)

Business purpose: Verified custom sending domain, DNS verification, from/reply-to, fallback platform sender.

Primary users / surfaces: Email settings / DNS setup / Sender verification / Test email.

### FR-MAIL-01 — Custom Email & Domain: create/read/update lifecycle

Requirement. The platform shall provide the custom email & domain workflow described as: Verified custom sending domain, DNS verification, from/reply-to, fallback platform sender. Every create action validates required inputs and prevents unauthorized or cross-tenant access.

Acceptance. A role permitted for custom email & domain can complete the primary workflow; a forbidden role receives 403; the resulting record is visible only to the correct organization.

### FR-MAIL-02 — Custom Email & Domain: screen behavior and feedback

Requirement. The interface shall expose the following user-facing surfaces: Email settings / DNS setup / Sender verification / Test email. Each screen includes loading, empty, validation, success and recoverable error states.

Acceptance. Each screen offers clearly labeled actions and a way back; invalid input identifies the field; submitting twice cannot duplicate a financial or booking record.

### FR-MAIL-03 — Custom Email & Domain: business rules and exceptions

Requirement. The service shall implement rule-driven validation for these high-risk scenarios: SPF/DKIM failure; spoofed domain; soft/hard bounce. Transitions write actor, tenant, timestamp and reason when material.

Acceptance. QA reproduces each listed exception and observes a safe, explainable response with no data leakage or invalid transaction state.

Dependencies and data. Organization membership and branch-scope authorization; audit timestamps; related notifications; applicable plan entitlement; shared API error responses.

## 3.25 Automation Rules (AUT)

Business purpose: Event triggers, conditions, delay, cancellation guard, rate limits, audit log and workflow editor.

Primary users / surfaces: Automation list / Rule builder / Execution history.

### FR-AUT-01 — Automation Rules: create/read/update lifecycle

Requirement. The platform shall provide the automation rules workflow described as: Event triggers, conditions, delay, cancellation guard, rate limits, audit log and workflow editor. Every create action validates required inputs and prevents unauthorized or cross-tenant access.

Acceptance. A role permitted for automation rules can complete the primary workflow; a forbidden role receives 403; the resulting record is visible only to the correct organization.

### FR-AUT-02 — Automation Rules: screen behavior and feedback

Requirement. The interface shall expose the following user-facing surfaces: Automation list / Rule builder / Execution history. Each screen includes loading, empty, validation, success and recoverable error states.

Acceptance. Each screen offers clearly labeled actions and a way back; invalid input identifies the field; submitting twice cannot duplicate a financial or booking record.

### FR-AUT-03 — Automation Rules: business rules and exceptions

Requirement. The service shall implement rule-driven validation for these high-risk scenarios: Duplicate event; stale booking reminder; missing consent. Transitions write actor, tenant, timestamp and reason when material.

Acceptance. QA reproduces each listed exception and observes a safe, explainable response with no data leakage or invalid transaction state.

Dependencies and data. Organization membership and branch-scope authorization; audit timestamps; related notifications; applicable plan entitlement; shared API error responses.

## 3.26 Campaigns & Reviews (MKT)

Business purpose: Permitted marketing campaigns, segments, review prompts, referral outreach and attribution.

Primary users / surfaces: Campaigns / Segment builder / Review requests.

### FR-MKT-01 — Campaigns & Reviews: create/read/update lifecycle

Requirement. The platform shall provide the campaigns & reviews workflow described as: Permitted marketing campaigns, segments, review prompts, referral outreach and attribution. Every create action validates required inputs and prevents unauthorized or cross-tenant access.

Acceptance. A role permitted for campaigns & reviews can complete the primary workflow; a forbidden role receives 403; the resulting record is visible only to the correct organization.

### FR-MKT-02 — Campaigns & Reviews: screen behavior and feedback

Requirement. The interface shall expose the following user-facing surfaces: Campaigns / Segment builder / Review requests. Each screen includes loading, empty, validation, success and recoverable error states.

Acceptance. Each screen offers clearly labeled actions and a way back; invalid input identifies the field; submitting twice cannot duplicate a financial or booking record.

### FR-MKT-03 — Campaigns & Reviews: business rules and exceptions

Requirement. The service shall implement rule-driven validation for these high-risk scenarios: Unsubscribed client; duplicate send; channel limitations. Transitions write actor, tenant, timestamp and reason when material.

Acceptance. QA reproduces each listed exception and observes a safe, explainable response with no data leakage or invalid transaction state.

Dependencies and data. Organization membership and branch-scope authorization; audit timestamps; related notifications; applicable plan entitlement; shared API error responses.

## 3.27 Analytics & Dashboards (ANL)

Business purpose: Utilization, revenue, cancellations, retention, cash flow, branch comparison, platform MRR.

Primary users / surfaces: Studio dashboard / Reports / SaaS metrics.

### FR-ANL-01 — Analytics & Dashboards: create/read/update lifecycle

Requirement. The platform shall provide the analytics & dashboards workflow described as: Utilization, revenue, cancellations, retention, cash flow, branch comparison, platform MRR. Every create action validates required inputs and prevents unauthorized or cross-tenant access.

Acceptance. A role permitted for analytics & dashboards can complete the primary workflow; a forbidden role receives 403; the resulting record is visible only to the correct organization.

### FR-ANL-02 — Analytics & Dashboards: screen behavior and feedback

Requirement. The interface shall expose the following user-facing surfaces: Studio dashboard / Reports / SaaS metrics. Each screen includes loading, empty, validation, success and recoverable error states.

Acceptance. Each screen offers clearly labeled actions and a way back; invalid input identifies the field; submitting twice cannot duplicate a financial or booking record.

### FR-ANL-03 — Analytics & Dashboards: business rules and exceptions

Requirement. The service shall implement rule-driven validation for these high-risk scenarios: Incomplete data; late payouts; timezone cutoff. Transitions write actor, tenant, timestamp and reason when material.

Acceptance. QA reproduces each listed exception and observes a safe, explainable response with no data leakage or invalid transaction state.

Dependencies and data. Organization membership and branch-scope authorization; audit timestamps; related notifications; applicable plan entitlement; shared API error responses.

## 3.28 Integrations & Webhooks (INT)

Business purpose: API tokens, provider adapters, calendar sync, incoming signed webhooks and outbound subscriptions.

Primary users / surfaces: Integrations hub / API key settings / Webhook deliveries.

### FR-INT-01 — Integrations & Webhooks: create/read/update lifecycle

Requirement. The platform shall provide the integrations & webhooks workflow described as: API tokens, provider adapters, calendar sync, incoming signed webhooks and outbound subscriptions. Every create action validates required inputs and prevents unauthorized or cross-tenant access.

Acceptance. A role permitted for integrations & webhooks can complete the primary workflow; a forbidden role receives 403; the resulting record is visible only to the correct organization.

### FR-INT-02 — Integrations & Webhooks: screen behavior and feedback

Requirement. The interface shall expose the following user-facing surfaces: Integrations hub / API key settings / Webhook deliveries. Each screen includes loading, empty, validation, success and recoverable error states.

Acceptance. Each screen offers clearly labeled actions and a way back; invalid input identifies the field; submitting twice cannot duplicate a financial or booking record.

### FR-INT-03 — Integrations & Webhooks: business rules and exceptions

Requirement. The service shall implement rule-driven validation for these high-risk scenarios: Webhook replay; expiring token; provider outage. Transitions write actor, tenant, timestamp and reason when material.

Acceptance. QA reproduces each listed exception and observes a safe, explainable response with no data leakage or invalid transaction state.

Dependencies and data. Organization membership and branch-scope authorization; audit timestamps; related notifications; applicable plan entitlement; shared API error responses.

## 3.29 SaaS Super Admin (ADM)

Business purpose: Tenant search, plan entitlements, provider health, support and feature flags with strict access.

Primary users / surfaces: Super Admin dashboard / Tenants / Billing / Support / Flags.

### FR-ADM-01 — SaaS Super Admin: create/read/update lifecycle

Requirement. The platform shall provide the saas super admin workflow described as: Tenant search, plan entitlements, provider health, support and feature flags with strict access. Every create action validates required inputs and prevents unauthorized or cross-tenant access.

Acceptance. A role permitted for saas super admin can complete the primary workflow; a forbidden role receives 403; the resulting record is visible only to the correct organization.

### FR-ADM-02 — SaaS Super Admin: screen behavior and feedback

Requirement. The interface shall expose the following user-facing surfaces: Super Admin dashboard / Tenants / Billing / Support / Flags. Each screen includes loading, empty, validation, success and recoverable error states.

Acceptance. Each screen offers clearly labeled actions and a way back; invalid input identifies the field; submitting twice cannot duplicate a financial or booking record.

### FR-ADM-03 — SaaS Super Admin: business rules and exceptions

Requirement. The service shall implement rule-driven validation for these high-risk scenarios: Sensitive support access; tenant suspension; failed downgrade. Transitions write actor, tenant, timestamp and reason when material.

Acceptance. QA reproduces each listed exception and observes a safe, explainable response with no data leakage or invalid transaction state.

Dependencies and data. Organization membership and branch-scope authorization; audit timestamps; related notifications; applicable plan entitlement; shared API error responses.

## 3.30 Audit, Privacy & Governance (GOV)

Business purpose: Audit history, retention, data export/delete, consent evidence, access reviews, encryption.

Primary users / surfaces: Audit explorer / Data request queue / Retention settings.

### FR-GOV-01 — Audit, Privacy & Governance: create/read/update lifecycle

Requirement. The platform shall provide the audit, privacy & governance workflow described as: Audit history, retention, data export/delete, consent evidence, access reviews, encryption. Every create action validates required inputs and prevents unauthorized or cross-tenant access.

Acceptance. A role permitted for audit, privacy & governance can complete the primary workflow; a forbidden role receives 403; the resulting record is visible only to the correct organization.

### FR-GOV-02 — Audit, Privacy & Governance: screen behavior and feedback

Requirement. The interface shall expose the following user-facing surfaces: Audit explorer / Data request queue / Retention settings. Each screen includes loading, empty, validation, success and recoverable error states.

Acceptance. Each screen offers clearly labeled actions and a way back; invalid input identifies the field; submitting twice cannot duplicate a financial or booking record.

### FR-GOV-03 — Audit, Privacy & Governance: business rules and exceptions

Requirement. The service shall implement rule-driven validation for these high-risk scenarios: Legal hold; delete conflicts; unauthorized export. Transitions write actor, tenant, timestamp and reason when material.

Acceptance. QA reproduces each listed exception and observes a safe, explainable response with no data leakage or invalid transaction state.

Dependencies and data. Organization membership and branch-scope authorization; audit timestamps; related notifications; applicable plan entitlement; shared API error responses.

## 3.31 Localization & Industry Config (LOC)

Business purpose: English-first translations, currency/tz, date formats, configurable tattoo vs future industry packs.

Primary users / surfaces: Language preferences / Industry pack configuration.

### FR-LOC-01 — Localization & Industry Config: create/read/update lifecycle

Requirement. The platform shall provide the localization & industry config workflow described as: English-first translations, currency/tz, date formats, configurable tattoo vs future industry packs. Every create action validates required inputs and prevents unauthorized or cross-tenant access.

Acceptance. A role permitted for localization & industry config can complete the primary workflow; a forbidden role receives 403; the resulting record is visible only to the correct organization.

### FR-LOC-02 — Localization & Industry Config: screen behavior and feedback

Requirement. The interface shall expose the following user-facing surfaces: Language preferences / Industry pack configuration. Each screen includes loading, empty, validation, success and recoverable error states.

Acceptance. Each screen offers clearly labeled actions and a way back; invalid input identifies the field; submitting twice cannot duplicate a financial or booking record.

### FR-LOC-03 — Localization & Industry Config: business rules and exceptions

Requirement. The service shall implement rule-driven validation for these high-risk scenarios: Missing translation; incompatible workflow config. Transitions write actor, tenant, timestamp and reason when material.

Acceptance. QA reproduces each listed exception and observes a safe, explainable response with no data leakage or invalid transaction state.

Dependencies and data. Organization membership and branch-scope authorization; audit timestamps; related notifications; applicable plan entitlement; shared API error responses.

## 3.32 Support & Operations (SUP)

Business purpose: Ticketing, observability, incident response, uptime, backups, SLA policies.

Primary users / surfaces: Support center / Incident dashboard / Recovery checklist.

### FR-SUP-01 — Support & Operations: create/read/update lifecycle

Requirement. The platform shall provide the support & operations workflow described as: Ticketing, observability, incident response, uptime, backups, SLA policies. Every create action validates required inputs and prevents unauthorized or cross-tenant access.

Acceptance. A role permitted for support & operations can complete the primary workflow; a forbidden role receives 403; the resulting record is visible only to the correct organization.

### FR-SUP-02 — Support & Operations: screen behavior and feedback

Requirement. The interface shall expose the following user-facing surfaces: Support center / Incident dashboard / Recovery checklist. Each screen includes loading, empty, validation, success and recoverable error states.

Acceptance. Each screen offers clearly labeled actions and a way back; invalid input identifies the field; submitting twice cannot duplicate a financial or booking record.

### FR-SUP-03 — Support & Operations: business rules and exceptions

Requirement. The service shall implement rule-driven validation for these high-risk scenarios: Failed backups; elevated errors; cross-tenant incident. Transitions write actor, tenant, timestamp and reason when material.

Acceptance. QA reproduces each listed exception and observes a safe, explainable response with no data leakage or invalid transaction state.

Dependencies and data. Organization membership and branch-scope authorization; audit timestamps; related notifications; applicable plan entitlement; shared API error responses.

# 4. User interface requirements and screen contracts

The following registry is the minimum explicit design inventory. Every listed screen must support responsive layouts, keyboard navigation, inline validation, loading/empty/success/error states, permission-based action visibility and consistent confirmation dialogues.

### AUTH-01 — Login

User and purpose: Guest.

| Design element         | Functional contract                                         |
|------------------------|-------------------------------------------------------------|
| Required data / inputs | Email, password, remember device toggle                     |
| Controls and actions   | Sign in, show/hide password, forgot password, sign up       |
| Validation / errors    | Required, email format, nonempty password; generic error    |
| Success / next state   | If MFA enabled -\> challenge; if multi-org -\> org selector |

### AUTH-02 — Sign up

User and purpose: Guest.

| Design element         | Functional contract                                                            |
|------------------------|--------------------------------------------------------------------------------|
| Required data / inputs | Full name, work email, password, confirm password, terms acceptance            |
| Controls and actions   | Create account, Google login (future optional)                                 |
| Validation / errors    | Email unique, verified terms, password strength, privacy link                  |
| Success / next state   | Verification email and pending account; no auto tenant creation until verified |

### AUTH-03 — Verify email

User and purpose: Pending user.

| Design element         | Functional contract                                       |
|------------------------|-----------------------------------------------------------|
| Required data / inputs | Email and signed verification token                       |
| Controls and actions   | Resend, change email                                      |
| Validation / errors    | Token expiry, resend cooldown, abuse limit                |
| Success / next state   | Verified -\> organization wizard; expired -\> request new |

### AUTH-04 — Forgot/reset password

User and purpose: User.

| Design element         | Functional contract                                           |
|------------------------|---------------------------------------------------------------|
| Required data / inputs | Email, token, new password, confirmation                      |
| Controls and actions   | Send reset, set password                                      |
| Validation / errors    | Generic acknowledgement, one-use token, password policy       |
| Success / next state   | Invalidate older active sessions according to security policy |

### AUTH-05 — 2FA challenge

User and purpose: User.

| Design element         | Functional contract                        |
|------------------------|--------------------------------------------|
| Required data / inputs | Authenticator TOTP or recovery code        |
| Controls and actions   | Verify, choose recovery                    |
| Validation / errors    | Attempt limits, one-use recovery code      |
| Success / next state   | Issue authenticated session only after MFA |

### ORG-01 — Account / business type

User and purpose: Verified user.

| Design element         | Functional contract                                            |
|------------------------|----------------------------------------------------------------|
| Required data / inputs | Individual artist or registered business, desired studio name  |
| Controls and actions   | Continue, back                                                 |
| Validation / errors    | One required selection; type editable by owner with guardrails |
| Success / next state   | Same tenant structure regardless of selection                  |

### ORG-02 — Business identity

User and purpose: Owner.

| Design element         | Functional contract                                        |
|------------------------|------------------------------------------------------------|
| Required data / inputs | Legal name, display name, contact, website, state, address |
| Controls and actions   | Save and continue                                          |
| Validation / errors    | Legal name separate from DBA; state and ZIP validation     |
| Success / next state   | Draft preserved; no LLC proof required to begin a trial    |

### ORG-03 — Default branch setup

User and purpose: Owner.

| Design element         | Functional contract                                       |
|------------------------|-----------------------------------------------------------|
| Required data / inputs | Branch name, address, timezone, hours, appointment policy |
| Controls and actions   | Create branch                                             |
| Validation / errors    | Unique branch within tenant, valid hours                  |
| Success / next state   | One default branch even for solo artist                   |

### ORG-04 — Choose plan

User and purpose: Owner.

| Design element         | Functional contract                                               |
|------------------------|-------------------------------------------------------------------|
| Required data / inputs | Trial/plan, seats/branches, billing email                         |
| Controls and actions   | Start trial, go to secure checkout                                |
| Validation / errors    | Plan entitlement, eligibility, confirmed Stripe response          |
| Success / next state   | Activate entitlements from verified webhook, not success redirect |

### STU-01 — Studio dashboard

User and purpose: Member.

| Design element         | Functional contract                                               |
|------------------------|-------------------------------------------------------------------|
| Required data / inputs | Branch selector, date filter, key metrics                         |
| Controls and actions   | New booking, new client, view queue                               |
| Validation / errors    | Respect role and branch scope                                     |
| Success / next state   | Empty state gives setup checklist; errors do not leak tenant data |

### STU-02 — Booking calendar

User and purpose: Receptionist/Artist.

| Design element         | Functional contract                                   |
|------------------------|-------------------------------------------------------|
| Required data / inputs | Date, artist, branch, room/station, booking status    |
| Controls and actions   | Create, move, cancel, waitlist                        |
| Validation / errors    | Conflict protection, DST/timezone, cancellation rules |
| Success / next state   | Collision shown clearly before confirmation           |

### STU-03 — Booking details

User and purpose: Authorized staff.

| Design element         | Functional contract                                               |
|------------------------|-------------------------------------------------------------------|
| Required data / inputs | Client, service, project, duration, artist, quote, deposit, notes |
| Controls and actions   | Confirm, check-in, reschedule, cancel, send reminder              |
| Validation / errors    | State-based actions; audit actions                                |
| Success / next state   | Full timeline, payments and notifications connected               |

### STU-04 — Client record

User and purpose: Staff.

| Design element         | Functional contract                                          |
|------------------------|--------------------------------------------------------------|
| Required data / inputs | Contact, preferences, photos permissions, projects, invoices |
| Controls and actions   | Edit, tag, export authorized data                            |
| Validation / errors    | Consent for sensitive media and outreach                     |
| Success / next state   | Client history scoped to organization                        |

### STU-05 — Invoice builder

User and purpose: Finance/Owner.

| Design element         | Functional contract                                                       |
|------------------------|---------------------------------------------------------------------------|
| Required data / inputs | Customer, line items, quantity, rate, tax profiles, discounts, due date   |
| Controls and actions   | Save draft, preview, issue, send                                          |
| Validation / errors    | Currency precision, no negative quantity, valid tax profile               |
| Success / next state   | Snapshot taxes at issue; due balance recalculated after verified payments |

### STU-06 — Take payment

User and purpose: Cashier/Finance.

| Design element         | Functional contract                                                    |
|------------------------|------------------------------------------------------------------------|
| Required data / inputs | Invoice, amount, tender type, reference, cash received, bank evidence  |
| Controls and actions   | Record cash, mark bank pending, Stripe checkout                        |
| Validation / errors    | Amount \<= remaining unless credit handling, permissions               |
| Success / next state   | Cash receipt immediate; bank pending until verified; card via provider |

### STU-07 — Tax settings

User and purpose: Owner/Finance admin.

| Design element         | Functional contract                                                        |
|------------------------|----------------------------------------------------------------------------|
| Required data / inputs | Name, state/jurisdiction, rate, inclusive flag, effective dates, exemption |
| Controls and actions   | Add tax, publish version, archive                                          |
| Validation / errors    | No overlapping conflicting rates, effective date logic                     |
| Success / next state   | Display explicit admin responsibility; stored invoice snapshots immutable  |

### STU-08 — Inventory

User and purpose: Inventory manager.

| Design element         | Functional contract                               |
|------------------------|---------------------------------------------------|
| Required data / inputs | SKU, lot, expiry, units, reorder limit, branch    |
| Controls and actions   | Receive, consume, transfer, adjust                |
| Validation / errors    | No negative stock without controlled exception    |
| Success / next state   | Transaction history records actor, branch, reason |

### STU-09 — Email domain settings

User and purpose: Owner/Admin.

| Design element         | Functional contract                                  |
|------------------------|------------------------------------------------------|
| Required data / inputs | Domain, From address, Reply-to, DNS TXT/CNAME values |
| Controls and actions   | Verify, test email, fallback                         |
| Validation / errors    | Proof of domain control, verified status             |
| Success / next state   | Fallback sender used if custom domain not verified   |

### STU-10 — Automation builder

User and purpose: Owner/Admin.

| Design element         | Functional contract                                         |
|------------------------|-------------------------------------------------------------|
| Required data / inputs | Event, conditions, delay, template, channel, stop condition |
| Controls and actions   | Save draft, test, enable, pause                             |
| Validation / errors    | Consent and event schema validation                         |
| Success / next state   | Booking cancellations suppress future reminders             |

### STU-11 — Portfolio editor

User and purpose: Owner/Artist.

| Design element         | Functional contract                                           |
|------------------------|---------------------------------------------------------------|
| Required data / inputs | Title, gallery, cover, consent, categories, bio, social links |
| Controls and actions   | Publish/unpublish, preview, embed code                        |
| Validation / errors    | Only approved public media and links                          |
| Success / next state   | Client sees branded studio page from Instagram or website     |

### STU-12 — Connect Stripe

User and purpose: Owner.

| Design element         | Functional contract                                            |
|------------------------|----------------------------------------------------------------|
| Required data / inputs | Business identity summary, onboarding status, capabilities     |
| Controls and actions   | Request connection, start Stripe onboarding, refresh status    |
| Validation / errors    | Stripe returns status; platform cannot override KYC            |
| Success / next state   | Admin sees minimal integration status not raw bank credentials |

### STU-13 — Forms and consent

User and purpose: Owner/Staff.

| Design element         | Functional contract                                       |
|------------------------|-----------------------------------------------------------|
| Required data / inputs | Template fields, consent text, signer, version, timestamp |
| Controls and actions   | Publish form, send link, capture signature                |
| Validation / errors    | Mandatory responses, version history                      |
| Success / next state   | Signed copy immutable, downloadable by authorized users   |

### STU-14 — Project workspace

User and purpose: Artist/Owner.

| Design element         | Functional contract                                          |
|------------------------|--------------------------------------------------------------|
| Required data / inputs | Client, style, size, milestones, artwork, sessions, estimate |
| Controls and actions   | Add session, version design, request approval                |
| Validation / errors    | Client access only to designated shared materials            |
| Success / next state   | Progress history survives reschedules and staff changes      |

### STU-15 — Reports

User and purpose: Owner/Finance.

| Design element         | Functional contract                          |
|------------------------|----------------------------------------------|
| Required data / inputs | Date range, branch, service, staff, status   |
| Controls and actions   | Filter, compare, export                      |
| Validation / errors    | Role-scoped financial visibility             |
| Success / next state   | Reconciled vs pending clearly differentiated |

### STU-16 — Settings hub

User and purpose: Owner/Admin.

| Design element         | Functional contract                                              |
|------------------------|------------------------------------------------------------------|
| Required data / inputs | Branding, hours, payments, taxes, policies, languages            |
| Controls and actions   | Save, test settings, revert unsaved                              |
| Validation / errors    | Permissions, validation, audit trail                             |
| Success / next state   | Every configurable business policy has owner and effective scope |

### PUB-01 — Public profile

User and purpose: Guest.

| Design element         | Functional contract                                   |
|------------------------|-------------------------------------------------------|
| Required data / inputs | Studio identity, gallery, artists, location, services |
| Controls and actions   | Book now, inquire, view artist                        |
| Validation / errors    | Private information excluded                          |
| Success / next state   | Works on mobile and social link-in-bio                |

### PUB-02 — Booking flow

User and purpose: Guest/Client.

| Design element         | Functional contract                                       |
|------------------------|-----------------------------------------------------------|
| Required data / inputs | Artist, service, branch, date/time, contact, notes        |
| Controls and actions   | Hold slot, continue, deposit, confirm                     |
| Validation / errors    | Age/consent prerequisites, current availability           |
| Success / next state   | Confirmation after payment or permitted deposit-free rule |

### CLI-01 — Client portal

User and purpose: Client.

| Design element         | Functional contract                                      |
|------------------------|----------------------------------------------------------|
| Required data / inputs | Upcoming visits, project, invoices, forms, aftercare     |
| Controls and actions   | Reschedule if allowed, pay, sign, message                |
| Validation / errors    | Verified ownership of record                             |
| Success / next state   | Customer can track every stage and download own receipts |

### KIO-01 — Check-in kiosk

User and purpose: Walk-in/Client.

| Design element         | Functional contract                           |
|------------------------|-----------------------------------------------|
| Required data / inputs | Booking reference/QR, contact, forms          |
| Controls and actions   | Find visit, sign consent, check in            |
| Validation / errors    | Short session TTL, kiosk data cleared         |
| Success / next state   | Client cannot access another client’s details |

### ADM-01 — Platform admin

User and purpose: Platform admin.

| Design element         | Functional contract                        |
|------------------------|--------------------------------------------|
| Required data / inputs | Tenant, plan, subscription, support flags  |
| Controls and actions   | Review, restrict, adjust entitlements      |
| Validation / errors    | Every privileged action reason + audit     |
| Success / next state   | Studio confidential data hidden by default |

### ADM-02 — Stripe account queue

User and purpose: Platform finance admin.

| Design element         | Functional contract                                |
|------------------------|----------------------------------------------------|
| Required data / inputs | Studio request, provider capability, status        |
| Controls and actions   | Approve workflow, send remediation, review history |
| Validation / errors    | No secret capture, provider status authoritative   |
| Success / next state   | Studio onboarding status visible to owner          |

# 5. End-to-end process and detailed operating rules

# Detailed cross-cutting user journeys

## Signup, verification and owner onboarding (screen-by-screen)

<img src="media/05-SRS/media/image2.png" style="width:1.84399in;height:5.95in" />

*Diagram: studio owner signup and first-run onboarding*

1.  Landing page presents clear Sign in and Create studio choices. Registration includes full name, work email, password, confirm password and links to terms/privacy. No payment details are needed before viewing trial terms.

2.  After signup, email verification must succeed before an organization is activated. Expired verification links provide a safe resend flow with cooldown.

3.  The owner chooses Individual tattoo artist or Registered business / LLC. This changes labels and optional verification prompts, not the underlying tenant architecture.

4.  Owner supplies studio display name, legal billing name (if different), email, US state, timezone, business contact and optional public website; drafts are saved safely.

5.  Create one default branch even for a solo artist; choose services, prices, duration, hours, booking policy, appointment deposit requirements and artist assignments.

6.  Optional team invites and portfolio upload are offered as skip-able steps; setup progress remains resumable.

7.  Owner chooses a paid plan or transparent trial, accepts pricing/tax information, uses Stripe-hosted checkout if required; entitlements activate only after verified provider events.

8.  Owner lands on a guided studio dashboard with a visible checklist: publish profile, add service, configure calendar, set taxes, connect payments, test booking and enable notifications.

## Login page contract

| Element            | Expected behavior                                                | Validation / security                                         |
|--------------------|------------------------------------------------------------------|---------------------------------------------------------------|
| Brand + welcome    | InkBase identity, sign-in heading, optional studio context       | No private studio information before authentication           |
| Email              | Editable text/email field, autofill compatible, accessible label | Format check; trim spaces; generic invalid credential message |
| Password           | Masked by default, show/hide toggle; caps lock warning optional  | Never reveal whether a particular email exists                |
| Sign in            | Submits once; loader and disabled duplicate click                | Rate limits; MFA challenge; auditable sign-in attempts        |
| Forgot password    | Opens reset request with generic confirmation                    | One-use expiring token; cooldown; no enumeration              |
| Create account     | Links to individual/business studio signup                       | No separate incompatible user models                          |
| Keep me signed in  | Optional, bounded session, device-aware                          | HttpOnly Secure SameSite cookie design; policy-based expiry   |
| Social login       | Optional future provider; not necessary at launch                | Account linking requires verified identity and safe recovery  |
| Legal links        | Terms, privacy and support available                             | Accessible; versioned acceptance on registration              |
| Post-login routing | One membership -\> selected workspace; multiple -\> chooser      | Never trust client-supplied orgId without server permission   |

## Invoice, tax and tender calculation example

Illustrative example, NOT a statement that tattoo services are taxable in any particular state: tattoo service \$250.00 + design service \$50.00 - eligible discount \$20.00 = taxable base \$280.00. With an owner-configured hypothetical 8.00% tax, tax = \$22.40, invoice total = \$302.40. Prior deposit allocated \$80.00; remaining due \$222.40. Customer pays \$100 cash and \$122.40 by Stripe; balance becomes \$0 only when the card event is verified.

- Taxes must support branch-based effective dates, line-level eligibility, exempt customers, included/excluded calculation, rounding policy and immutable invoice snapshots.

- Owner or authorized finance admin can add a named custom tax rate; the UI warns that rate entry does not guarantee US state/local legal correctness.

- Issued invoices cannot be silently rewritten. Refunds or corrections produce credit/reversal records and updated receivables.

- Cash entry shows cash received and change due; bank entry requires reference and optional evidence, with explicit Pending Verification status.

- Platform subscription invoice and studio customer invoice are different entities, Stripe flows and account ownership contexts.

<img src="media/05-SRS/media/image3.png" style="width:3.84433in;height:5.95in" />

*Diagram: invoice-to-payment flowchart*

## Notifications and sender-domain rules

<img src="media/05-SRS/media/image4.png" style="width:6.15in;height:0.30203in" />

*Diagram: event-driven, tenant-branded notification processing*

| Trigger                         | Audience         | Default channel                | Guard / stop condition                                   |
|---------------------------------|------------------|--------------------------------|----------------------------------------------------------|
| account.verify_requested        | New user         | Email                          | Token expiry and resend limits                           |
| booking.created                 | Client + studio  | Email/in-app                   | Pending vs confirmed clearly distinguished               |
| booking.confirmed               | Client           | Email/SMS opt-in as configured | Provider payment or approved no-deposit policy confirmed |
| booking.reminder_24h            | Client           | Email/SMS                      | Cancel/reschedule suppresses old reminder                |
| invoice.issued                  | Client           | Email                          | Correct issued version, authorized address               |
| payment.received                | Client + finance | Email/in-app                   | Verified payment and exactly-once receipt                |
| design.approval_requested       | Client           | Email/in-app                   | Only explicitly shared artwork                           |
| aftercare.due                   | Client           | Email/push                     | Consent, opt-out rules, appropriate timing               |
| subscription.payment_failed     | Tenant owner     | Email/in-app                   | Dunning policy and no private card details               |
| stripe.account.requirements_due | Owner            | Email/in-app                   | Use hosted provider remediation link                     |

# 6. Data model and integrity constraints

<img src="media/05-SRS/media/image5.png" style="width:6.25in;height:3.39674in" />

*Figure 2. Conceptual ERD; full schema is refined in Architecture/API*

- Core financial values use decimal/currency-specific minor units; never binary floating point.

- Every tenant-owned record has organization foreign key; scoped branch relationships are explicit.

- At invoice issuance, persist tax rate, rule name, discount values, currency and line snapshots.

- Signed consent references exact template version, signature evidence and signer timestamps.

- Booking writes must use transaction-level conflict checks and protect against double booking.

- Sensitive file objects are private MinIO assets accessed via expiring signed access.

# 7. Behavior, events and state transitions

<img src="media/05-SRS/media/image6.png" style="width:6.25in;height:1.65567in" />

*Figure 3. Booking state machine (conceptual)*

<img src="media/05-SRS/media/image7.png" style="width:6.25in;height:1.51441in" />

*Figure 4. Subscription state machine*

| Event                   | Source                 | Required consumers                            |
|-------------------------|------------------------|-----------------------------------------------|
| booking.confirmed       | Booking service        | Notifications; analytics; client timeline     |
| booking.cancelled       | Booking service        | Reminder suppression; refund policy; waitlist |
| invoice.issued          | Invoice service        | Email dispatch; reporting                     |
| payment.received        | Payment service        | Ledger; allocations; receipt; automation      |
| project.design_approved | Design service         | Project timeline; artist alert                |
| session.completed       | Session service        | Aftercare schedule; checkout                  |
| subscription.updated    | Stripe billing webhook | Entitlements; owner alert                     |
| connect.account_updated | Stripe Connect webhook | Capabilities; admin alert                     |

# 8. External interfaces and constraints

REST API under /api/v1; versioned OpenAPI generated by drf-spectacular. WebSocket or SSE for queue/status updates. Signed Stripe webhooks for payment events; external API keys scoped to organization and function. Public embed uses an allowed-origin and anti-abuse strategy, not privileged session cookies.

# 9. Nonfunctional and security requirements

| ID     | Category             | Acceptance requirement                                                                                                                     |
|--------|----------------------|--------------------------------------------------------------------------------------------------------------------------------------------|
| NFR-01 | Access               | All tenant-owned records are scoped in authorization checks and PostgreSQL policies; cross-tenant access attempts denied and logged.       |
| NFR-02 | Authentication       | Secure password hashing, email verification, rate limiting, optional/required 2FA per role and short-lived sessions with refresh rotation. |
| NFR-03 | Sensitive data       | Encryption in transit and at rest; minimize retention of ID and consent/medical questionnaire data; role-limited media URLs.               |
| NFR-04 | Availability         | Define production SLO during pilot; deploy monitoring and documented recovery; no invented 99.99% guarantee.                               |
| NFR-05 | Performance          | Pilot target p95 API read \< 500ms and interactive booking p95 \< 2s under agreed load profile; measure before release.                    |
| NFR-06 | Consistency          | Database constraints and transactions prevent resource double booking, duplicate payment posting and loyalty double-spend.                 |
| NFR-07 | Payments             | All provider callbacks signature-verified; duplicate/out-of-order webhooks are idempotent and reconcilable.                                |
| NFR-08 | Accessibility        | Target WCAG 2.2 AA for primary workflows, including keyboard, focus visibility, forms and contrast.                                        |
| NFR-09 | Internationalization | English-first US defaults; locale, currency, timezone and date format must not be hard-coded in core entities.                             |
| NFR-10 | Backups              | Encrypted daily backups with tested restoration and offsite copies; RPO/RTO to be approved from recovery exercise.                         |
| NFR-11 | Audit                | Log permission changes, tax changes, financial transitions, staff access, data exports and platform support actions.                       |
| NFR-12 | Email                | SPF/DKIM/DMARC verification for custom sender domains; fallback to platform sender when verification absent.                               |
| NFR-13 | Usability            | Offer setup checklist, empty states, clear inline validation and help text on every critical onboarding and finance screen.                |
| NFR-14 | Privacy              | Allow data access/export/deletion request workflows with documented legal retention holds and jurisdiction review.                         |
| NFR-15 | Reliability          | Celery tasks retry with bounded backoff and dead-letter investigation; rule executions have stable deduplication keys.                     |

# 10. Architecture and operational topology

<img src="media/05-SRS/media/image8.png" style="width:5.74611in;height:5.95in" />

*Figure 5. Modular-monolith architecture*

<img src="media/05-SRS/media/image9.png" style="width:6.25in;height:3.70473in" />

*Figure 6. Self-hosted deployment topology*

Approved baseline: Next.js 16 / React 19 / TypeScript, Django 5.2 LTS / Python 3.13 / DRF, PostgreSQL 18 + RLS, Redis, Celery, Channels, MinIO, Docker, GitHub Actions and defined monitoring stack. Pin supported stable/LTS patch versions at repository initialization.

# 11. UML and process diagram catalogue

<img src="media/05-SRS/media/image10.png" style="width:1.80059in;height:5.95in" />

*Diagram: Use case*

<img src="media/05-SRS/media/image11.png" style="width:1.75884in;height:5.95in" />

*Diagram: Activity*

<img src="media/05-SRS/media/image12.png" style="width:6in;height:1.91189in" />

*Diagram: Payment and booking sequence*

<img src="media/05-SRS/media/image13.png" style="width:6in;height:2.4811in" />

*Diagram: Class and service relationships*

<img src="media/05-SRS/media/image14.png" style="width:6in;height:1.28087in" />

*Diagram: Data flow diagram*

<img src="media/05-SRS/media/image15.png" style="width:6in;height:2.93773in" />

*Diagram: Component*

<img src="media/05-SRS/media/image3.png" style="width:3.84433in;height:5.95in" />

*Diagram: Invoice flowchart*

<img src="media/05-SRS/media/image2.png" style="width:1.84399in;height:5.95in" />

*Diagram: Onboarding activity*

# 12. Requirements traceability and release acceptance

| Requirement group | FRD evidence     | Use cases         | API evidence            |
|-------------------|------------------|-------------------|-------------------------|
| IAM               | FR-IAM-01/02/03  | See relevant flow | API resources by domain |
| ORG               | FR-ORG-01/02/03  | See relevant flow | API resources by domain |
| SET               | FR-SET-01/02/03  | UC-01, UC-09      | API resources by domain |
| STA               | FR-STA-01/02/03  | See relevant flow | API resources by domain |
| CAT               | FR-CAT-01/02/03  | See relevant flow | API resources by domain |
| WEB               | FR-WEB-01/02/03  | UC-04             | API resources by domain |
| LEAD              | FR-LEAD-01/02/03 | See relevant flow | API resources by domain |
| BKG               | FR-BKG-01/02/03  | See relevant flow | API resources by domain |
| CRM               | FR-CRM-01/02/03  | UC-18             | API resources by domain |
| PRJ               | FR-PRJ-01/02/03  | UC-12             | API resources by domain |
| DSN               | FR-DSN-01/02/03  | UC-12             | API resources by domain |
| FRM               | FR-FRM-01/02/03  | See relevant flow | API resources by domain |
| OPS               | FR-OPS-01/02/03  | See relevant flow | API resources by domain |
| INV               | FR-INV-01/02/03  | See relevant flow | API resources by domain |
| PAY               | FR-PAY-01/02/03  | UC-01, UC-09      | API resources by domain |
| CON               | FR-CON-01/02/03  | UC-01, UC-09      | API resources by domain |
| SUB               | FR-SUB-01/02/03  | UC-10             | API resources by domain |
| FIN               | FR-FIN-01/02/03  | See relevant flow | API resources by domain |
| STK               | FR-STK-01/02/03  | See relevant flow | API resources by domain |
| INS               | FR-INS-01/02/03  | See relevant flow | API resources by domain |
| LOY               | FR-LOY-01/02/03  | See relevant flow | API resources by domain |
| AFT               | FR-AFT-01/02/03  | UC-15             | API resources by domain |
| NOT               | FR-NOT-01/02/03  | See relevant flow | API resources by domain |
| MAIL              | FR-MAIL-01/02/03 | See relevant flow | API resources by domain |
| AUT               | FR-AUT-01/02/03  | See relevant flow | API resources by domain |
| MKT               | FR-MKT-01/02/03  | See relevant flow | API resources by domain |
| ANL               | FR-ANL-01/02/03  | See relevant flow | API resources by domain |
| INT               | FR-INT-01/02/03  | See relevant flow | API resources by domain |
| ADM               | FR-ADM-01/02/03  | See relevant flow | API resources by domain |
| GOV               | FR-GOV-01/02/03  | See relevant flow | API resources by domain |
| LOC               | FR-LOC-01/02/03  | See relevant flow | API resources by domain |
| SUP               | FR-SUP-01/02/03  | See relevant flow | API resources by domain |

A requirement passes only when its named business rule, permission checks, error states and acceptance test have been verified in staging with representative individual and multi-branch organization tenants.

# 13. Decisions and explicit exclusions

- Pricing amounts, exact subscription package quotas and marketing claims await product approval.

- US state/local taxability and insurance obligations require jurisdiction-specific professional review; tax configuration must not assert legal compliance.

- AI estimates, native mobile apps, marketplace discovery, third-party accounting sync and clinic packs are phased rather than mandatory to first commercial pilot.

- Detailed endpoint authentication schemas, full table DDL and individual pixel-level UI specifications are separate design and engineering artifacts; this SRS references their contracts.

# 14. References

| Source                       | URL                                                           |
|------------------------------|---------------------------------------------------------------|
| Stripe Connect onboarding    | https://docs.stripe.com/connect/onboarding                    |
| Stripe Connect capabilities  | https://docs.stripe.com/connect/account-capabilities          |
| Stripe Billing subscriptions | https://docs.stripe.com/billing/subscriptions/overview        |
| Stripe webhook signatures    | https://docs.stripe.com/webhooks                              |
| Stripe Tax US                | https://docs.stripe.com/tax/supported-countries/united-states |
| Django 5.2 release notes     | https://docs.djangoproject.com/en/5.2/releases/5.2/           |
| Django REST framework        | https://www.django-rest-framework.org/                        |
| Next.js documentation        | https://nextjs.org/docs                                       |
| US sales tax applicability   | https://www.streamlinedsalestax.org/                          |

# v4.0 Consolidation and Final Gap-Closure Addendum

Date: 06 November 2026. These sections supersede conflicting shorthand elsewhere in this document. The original detailed baseline remains included for traceability. "Final" means comprehensive design baseline, not legal approval, production readiness, or confirmed supplier fees.

## A. Confirmed product, legal and market boundary

| **Area**          | **Final v4 design baseline**                                                                                                                               |
|-------------------|------------------------------------------------------------------------------------------------------------------------------------------------------------|
| Business          | US-first SaaS product. US LLC incorporation is planned, not claimed completed. Stripe is the primary subscription provider subject to onboarding approval. |
| Tenant model      | One organization model supports individual owners and registered companies. Either can operate multiple branches. Separate role/membership scopes.         |
| Product hierarchy | InkBase Platform \> Organization \> Branch \> Member/Artist/Client/Service \> Project \> Booking/Session \> Invoice/Payment \> Aftercare.                  |
| Payments          | Two flows: InkBase subscription revenue via Stripe Billing; studio customer collections via Stripe Connect or correctly recorded offline tenders.          |
| API policy        | Free self-hosted core by default; provider-specific OAuth may require review or membership; messaging/payment providers can charge usage fees.             |
| Tax & legal       | Authorized studio owner/finance admin controls tax policy; software does not give legal/tax advice or guarantee local compliance.                          |
| Product status    | Ready to proceed with UX concept design; architecture baseline and detailed requirements still require stakeholder/QA approval before development freeze.  |

## B. Customizable studio service catalog — full functional specification

Each studio MUST be able to create unlimited custom services (subject only to plan quotas), define categories, and publish selectively. The service catalog is not a fixed tattoo-service dropdown. A business can add consultation, walk-in minimum, fixed-price small tattoo, hourly large tattoo, cover-up consultation, multiple-session sleeve and touch-up services. Industry-specific services remain pack-controlled.

| **ID** | **Field / capability**       | **Requirement, validation and behavior**                                                                      |
|--------|------------------------------|---------------------------------------------------------------------------------------------------------------|
| SV-01  | Service category             | Required; tenant-defined category + sort order; examples: Consultation, Tattoo, Touch-up, Custom Project.     |
| SV-02  | Name / slug                  | Required 2–120 chars; unique public slug within organization; editable name with preserved booking snapshots. |
| SV-03  | Description / photos         | Rich safe description, reference images, accessibility text; moderate public uploads.                         |
| SV-04  | Visibility                   | Draft / Published / Hidden / Archived; private or consultation-only visibility supported.                     |
| SV-05  | Pricing model                | Free / fixed / hourly / per session / starting at / quotation required; never trust client totals.            |
| SV-06  | Base rate + currency         | Decimal monetary value; default USD; override by branch/artist only with permission.                          |
| SV-07  | Duration / buffers           | Minutes, min/max; setup/cleanup buffers block calendar availability.                                          |
| SV-08  | Deposit policy               | None / fixed / percentage; due date, non-refundable language subject to local review.                         |
| SV-09  | Tax category / rule          | Assign default tax class; snapshot actual applied rate and rationale on issued invoice.                       |
| SV-10  | Eligible artists             | One/many artist assignments; optional artist-specific service price/duration exceptions.                      |
| SV-11  | Branch availability          | Include/exclude branches, resources/stations, eligible business hours.                                        |
| SV-12  | Booking channel              | Public self-service / inquiry only / staff-only / walk-in / hidden.                                           |
| SV-13  | Scheduling controls          | Lead time, maximum future booking window, minimum notice, same-day policy, waitlist.                          |
| SV-14  | Cancellation controls        | Reschedule/cancel cutoffs, policy text, refund/deposit handling.                                              |
| SV-15  | Preparation and requirements | Minimum age rules/configurable location review, prep instructions, eligibility questionnaire.                 |
| SV-16  | Add-ons                      | Named add-ons with time and price effects, max quantities and dependency rules.                               |
| SV-17  | Materials cost               | Optional estimated material cost, consumables mapping, margin reporting; never exposed publicly.              |
| SV-18  | Forms and aftercare          | Attach required consent/questionnaire templates and aftercare template.                                       |
| SV-19  | Promotions and loyalty       | Eligibility, exclusion, cannot stack rules, gift card/payment compatibility.                                  |
| SV-20  | Version and audit trail      | Track author, timestamp, rate history; prior quotes/bookings retain original service snapshot.                |
| SV-21  | Time zone + DST              | Branch timezone authoritative; ambiguous/nonexistent local times rejected with clear correction.              |
| SV-22  | Limit rules                  | Maximum participants, linked resources, recurrence only where compatible.                                     |
| SV-23  | Client-facing labels         | Optional service display subtitle, searchable tags, portfolio images and display order.                       |
| SV-24  | Duplicate / archive behavior | Duplicate as draft; archived items disappear from new bookings, preserve historical records.                  |

## C. Examples to validate service flexibility

| **Service**                | **Configuration**                                                 | **Expected booking behavior**                                                           |
|----------------------------|-------------------------------------------------------------------|-----------------------------------------------------------------------------------------|
| Free consultation          | \$0, 20 minutes, no deposit, public, one artist                   | Customer chooses an available slot and receives confirmation without payment.           |
| Small tattoo               | \$150 fixed, 90 minutes + 15-minute buffer, \$50 deposit          | Public bookable with deposit; balance at checkout and configurable applicable taxes.    |
| Full sleeve session        | \$150/hour; 3–5 hours, quote/approval required, multiple sessions | Inquiry and consultation produce project estimate; linked sessions and project balance. |
| Touch-up                   | \$60 fixed; 30 minutes; optional loyalty discount                 | Existing client books using studio policy; previous tattoo project can be linked.       |
| Custom design consultation | Starting at \$0; private quote after submission                   | Collect reference images, preferred style, placement and budget before quote.           |

## D. Service publishing rules and acceptance criteria

- AT-SVC-01: A new owner can create a custom category and fixed-price service and save an unpublished draft.

- AT-SVC-02: A published service appears in the correct public portfolio and booking widget only for its eligible branches.

- AT-SVC-03: Hourly and quote-required services display correct non-misleading price messaging and staff approval requirements.

- AT-SVC-04: Service and artist calendars prevent double bookings and include preparation and cleanup time.

- AT-SVC-05: Changing a service rate does not silently modify an accepted quote or previously issued invoice.

- AT-SVC-06: An unauthorized receptionist cannot edit tax settings or change controlled service rates.

- AT-SVC-07: Free consultation can be booked with \$0 deposit; paid services apply configured deposit requirements.

- AT-SVC-08: Archiving a service blocks new bookings but retains all historical sessions and invoices.

- AT-SVC-09: Invalid negative rates, duration zero, and deposit \> service total are rejected with field-level errors.

- AT-SVC-10: Add-ons update price, resource usage and duration before confirmation; taxes use a server-side snapshot.

- AT-SVC-11: Service with no eligible artist/time is shown as unavailable with alternative actions, never false availability.

- AT-SVC-12: An owner can create custom service labels without accessing another organization’s service records.

## E. Authentication, signup and account recovery — exact baseline

| **Screen/Flow**            | **Required design behavior**                                                                                                                                                                                                                                     |
|----------------------------|------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| Login                      | Email + password; show/hide, remember session, forgot password, create account, loading, disabled/blocked, accessible field errors; Google and Microsoft options; Facebook optional after policy approval; Apple optional after membership and capability setup. |
| Registration               | Full name, business email, password/confirm, terms and privacy acknowledgments, marketing consent separated; verify email; prevent duplicate accounts with safe messaging.                                                                                       |
| Social account linking     | Verified provider subject identifier stored separately; existing user linking requires authenticated re-verification. Do not match solely by unverified email; handle withheld email and provider downtime.                                                      |
| MFA                        | TOTP with recovery codes; enrollment, backup, reset, secure challenge; mandatory for platform admin and finance-sensitive roles.                                                                                                                                 |
| Password recovery          | Single-use expiring token, generic response preventing account enumeration, invalidate other sessions when appropriate.                                                                                                                                          |
| Invite acceptance          | Invite scoped to org/branch, expiry, account exists/new user paths, revoke/resend, approval and audit.                                                                                                                                                           |
| Sessions and rate limiting | CSRF protection for cookie auth, rotated refresh sessions, device logout, lockout / risk controls, rate limits and audit events.                                                                                                                                 |
| Accessibility              | Keyboard access, proper form labels, readable errors, focus placement, input autocomplete and mobile layout.                                                                                                                                                     |

## F. Owner onboarding — exact progression

- 01 Create account or use approved single sign-on; verify email and accept applicable terms.

- 02 Select ownership type: individual/solo or registered business; both permit 1+ branches.

- 03 Capture legal display name, studio public name, contact, logo, address/time zone, default currency USD and operating region.

- 04 Create default branch (virtual branch allowed for mobile artists); assign hours, closures and station resources.

- 05 Configure first service (or choose a tattoo-specific starter template), duration, deposit, tax behavior and eligible staff.

- 06 Choose plan/trial, Stripe subscription checkout when required; show entitlement/usage limits.

- 07 Invite artists/receptionists or skip; create permission-bound memberships and availability.

- 08 Configure portfolio and public booking profile; preview on mobile and desktop; choose public URL.

- 09 Configure customer notification sender (platform default initially; verified studio custom domain optional), templates and reminders.

- 10 Configure deposits, payment collection methods and Stripe Connect onboarding if studio wants online customer card payments.

- 11 Review readiness checklist and publish; no public booking until core service/branch availability is valid.

- 12 Dashboard shows completion indicators, ability to resume onboarding and clear help on incomplete/failed steps.

## G. Cross-cutting finance, operations and notifications

- TAX-001: Store tax policy at organization + optional branch scope. Authorized owner/finance admin sets name, percentage, tax-inclusive/exclusive mode, item category, effective dates and exemption rules; generate versioned snapshots on invoices.

- TAX-002: Final invoice recomputation happens on the server using Decimal values, consistent rounding rules, discount allocation and payment adjustments. Owner-defined percentage is not automatically equivalent to legally required tax.

- PAY-001: Offline cash, terminal card, verified bank transfer, gateway card, gift card and split tenders are supported with immutable entries; pending bank transfers do not mark invoices paid until verified.

- SUB-001: Stripe Billing owns recurring SaaS invoices/renewals. Webhooks are signed, replay-safe and idempotent; account entitlements come from verified subscription state.

- CON-001: Stripe Connect provider-hosted/embedded onboarding is preferred. Do not collect business-owner passwords or raw secret API keys through ordinary forms. Payout capability depends on provider verification.

- NOT-001: Transactional booking/consent/deposit/reminder/aftercare templates support localization, per-channel opt-in rules, retry + delivery history. Users can configure timing, content and recipients subject to limits.

- MAIL-001: Platform email sender is default. Custom studio domain requires SPF/DKIM/DMARC verification, bounce/complaint monitoring and fallback only when policy allows; no unauthorized From spoofing.

- INV-001: Track consumables with unit conversion, supplier, cost, lot/batch, expiry, stock thresholds, purchasing and session usage; a stock adjustment requires reason, actor and audit.

- CARE-001: Aftercare messaging uses artist-approved templates; users can submit optional healing photos with consent; no medical diagnoses or automated definitive advice.

- CLIENT-001: Booking must work for guests; account linking is optional where not legally required; customers can control communication consent and data rights requests.

## H. Nonfunctional and design-review acceptance gate

| **Category**      | **Design acceptance expectation**                                                                                                                                                     |
|-------------------|---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| Performance       | Define measurable p95 API and page interaction targets in an approved NFR baseline; load-test representative booking concurrency.                                                     |
| Availability      | Set approved service objective, monitoring and incident response; do not claim 100% uptime.                                                                                           |
| Tenant privacy    | Object authorization plus RLS and automated cross-tenant attack tests; studio support access explicitly authorized and time-bounded.                                                  |
| Accessibility     | Target WCAG 2.2 AA for key public and authenticated user flows; review form, calendar and kiosk keyboard/screen-reader behavior.                                                      |
| US legal variance | State/municipal tattoo, minor consent, licensing, tax, gift-card, refund and insurance requirements maintained as jurisdiction-specific configuration and expert-reviewed checklists. |
| Data rights       | Consent logs, retention policy, audit, encrypted media, controlled deletion/export; no automatic HIPAA assumption.                                                                    |
| Readiness         | Design can start. Production launch needs market validation, finalized prices, merchant verification, legal review, vendor checks, and signed QA acceptance.                          |

Cross-document links: FRD Section v4 screen contracts; Use Cases UC-19 to UC-26; PRD v4 UX priorities; Architecture/API v4 contracts; API cost matrix; Design Readiness Register.
