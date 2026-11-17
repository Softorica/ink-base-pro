**INKBASE / PRO**

Product Requirements Document

Personas, navigation, experience principles, feature priorities and release design handoff

| Document | Version             | Target market       | Status                                |
|----------|---------------------|---------------------|---------------------------------------|
| PRD-04   | v4.0 \| 06 Nov 2026 | United States first | Design baseline; approval gates noted |

Purpose: provide readable, testable requirements for designers, engineers, QA, product stakeholders and future studio customers. This is a product specification, not legal, tax or accounting advice.

# How to read this document

Intended reader: Founder, UX/UI design, product management and engineering. This document tells the design team exactly what experience must be discoverable.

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

# 1. Product mission and value proposition

InkBase Pro is the operating system behind a tattoo studio, from the customer’s first Instagram click to their healed artwork and next appointment. It should be approachable for a single artist and capable for multi-branch businesses; the interface gradually reveals advanced controls rather than making solo owners learn a complex ERP.

# 2. Personas and user jobs

| Persona           | What success looks like                                 | Product design emphasis                   |
|-------------------|---------------------------------------------------------|-------------------------------------------|
| Solo studio owner | First booking setup in one session, no admin overload   | Guided dashboard, sensible defaults       |
| Studio manager    | Clear daily schedule and staff readiness                | Calendar, queue and quick operations      |
| Receptionist      | Fast walk-in, cash and receipt in few steps             | Keyboard-friendly checkout, client search |
| Tattoo artist     | Reference designs, session context and consents         | Project-centric workspace                 |
| Finance owner     | End-of-day control, tax snapshots, accurate receivables | Separate verified and pending entries     |
| Client            | Easy mobile booking and transparent deposits            | Short booking flow, accessible payments   |
| Platform operator | Healthy paying studio base and rapid support            | Super admin status and privacy controls   |

# 3. Jobs-to-be-done and end-to-end experience

<img src="media/02-PRD/media/image1.png" style="width:1.75884in;height:5.95in" />

*Customer journey from lead to retention*

### Discover & inquire

User should see a clear next step, status, business identity, saved progress and the ability to contact the studio. Provide reminders and explicit policies while minimizing unnecessary account creation for initial public inquiries.

### Consultation & design

User should see a clear next step, status, business identity, saved progress and the ability to contact the studio. Provide reminders and explicit policies while minimizing unnecessary account creation for initial public inquiries.

### Appointment & deposit

User should see a clear next step, status, business identity, saved progress and the ability to contact the studio. Provide reminders and explicit policies while minimizing unnecessary account creation for initial public inquiries.

### Consent & arrival

User should see a clear next step, status, business identity, saved progress and the ability to contact the studio. Provide reminders and explicit policies while minimizing unnecessary account creation for initial public inquiries.

### Tattoo service & checkout

User should see a clear next step, status, business identity, saved progress and the ability to contact the studio. Provide reminders and explicit policies while minimizing unnecessary account creation for initial public inquiries.

### Aftercare & return

User should see a clear next step, status, business identity, saved progress and the ability to contact the studio. Provide reminders and explicit policies while minimizing unnecessary account creation for initial public inquiries.

# 4. App navigation and hierarchy

| Surface           | Global navigation                                                                        | First screen                              |
|-------------------|------------------------------------------------------------------------------------------|-------------------------------------------|
| Studio management | Dashboard, Booking, Clients, Projects, Payments, Inventory, Marketing, Reports, Settings | Today overview and setup checklist        |
| Super admin       | Overview, Tenants, Plans, Billing, Connect, Support, Platform config                     | Tenant and payment health overview        |
| Client portal     | Appointments, Projects, Forms, Payments, Aftercare, Profile                              | Upcoming booking or next suggested action |
| Kiosk             | Search/check-in, forms/signature, finish                                                 | Simple fullscreen check-in                |

# 5. Screen inventory for design

| Screen ID | Screen                  | Key UI elements                                                            | Primary action                                              |
|-----------|-------------------------|----------------------------------------------------------------------------|-------------------------------------------------------------|
| AUTH-01   | Login                   | Email, password, remember device toggle                                    | Sign in, show/hide password, forgot password, sign up       |
| AUTH-02   | Sign up                 | Full name, work email, password, confirm password, terms acceptance        | Create account, Google login (future optional)              |
| AUTH-03   | Verify email            | Email and signed verification token                                        | Resend, change email                                        |
| AUTH-04   | Forgot/reset password   | Email, token, new password, confirmation                                   | Send reset, set password                                    |
| AUTH-05   | 2FA challenge           | Authenticator TOTP or recovery code                                        | Verify, choose recovery                                     |
| ORG-01    | Account / business type | Individual artist or registered business, desired studio name              | Continue, back                                              |
| ORG-02    | Business identity       | Legal name, display name, contact, website, state, address                 | Save and continue                                           |
| ORG-03    | Default branch setup    | Branch name, address, timezone, hours, appointment policy                  | Create branch                                               |
| ORG-04    | Choose plan             | Trial/plan, seats/branches, billing email                                  | Start trial, go to secure checkout                          |
| STU-01    | Studio dashboard        | Branch selector, date filter, key metrics                                  | New booking, new client, view queue                         |
| STU-02    | Booking calendar        | Date, artist, branch, room/station, booking status                         | Create, move, cancel, waitlist                              |
| STU-03    | Booking details         | Client, service, project, duration, artist, quote, deposit, notes          | Confirm, check-in, reschedule, cancel, send reminder        |
| STU-04    | Client record           | Contact, preferences, photos permissions, projects, invoices               | Edit, tag, export authorized data                           |
| STU-05    | Invoice builder         | Customer, line items, quantity, rate, tax profiles, discounts, due date    | Save draft, preview, issue, send                            |
| STU-06    | Take payment            | Invoice, amount, tender type, reference, cash received, bank evidence      | Record cash, mark bank pending, Stripe checkout             |
| STU-07    | Tax settings            | Name, state/jurisdiction, rate, inclusive flag, effective dates, exemption | Add tax, publish version, archive                           |
| STU-08    | Inventory               | SKU, lot, expiry, units, reorder limit, branch                             | Receive, consume, transfer, adjust                          |
| STU-09    | Email domain settings   | Domain, From address, Reply-to, DNS TXT/CNAME values                       | Verify, test email, fallback                                |
| STU-10    | Automation builder      | Event, conditions, delay, template, channel, stop condition                | Save draft, test, enable, pause                             |
| STU-11    | Portfolio editor        | Title, gallery, cover, consent, categories, bio, social links              | Publish/unpublish, preview, embed code                      |
| STU-12    | Connect Stripe          | Business identity summary, onboarding status, capabilities                 | Request connection, start Stripe onboarding, refresh status |
| STU-13    | Forms and consent       | Template fields, consent text, signer, version, timestamp                  | Publish form, send link, capture signature                  |
| STU-14    | Project workspace       | Client, style, size, milestones, artwork, sessions, estimate               | Add session, version design, request approval               |
| STU-15    | Reports                 | Date range, branch, service, staff, status                                 | Filter, compare, export                                     |
| STU-16    | Settings hub            | Branding, hours, payments, taxes, policies, languages                      | Save, test settings, revert unsaved                         |
| PUB-01    | Public profile          | Studio identity, gallery, artists, location, services                      | Book now, inquire, view artist                              |
| PUB-02    | Booking flow            | Artist, service, branch, date/time, contact, notes                         | Hold slot, continue, deposit, confirm                       |
| CLI-01    | Client portal           | Upcoming visits, project, invoices, forms, aftercare                       | Reschedule if allowed, pay, sign, message                   |
| KIO-01    | Check-in kiosk          | Booking reference/QR, contact, forms                                       | Find visit, sign consent, check in                          |
| ADM-01    | Platform admin          | Tenant, plan, subscription, support flags                                  | Review, restrict, adjust entitlements                       |
| ADM-02    | Stripe account queue    | Studio request, provider capability, status                                | Approve workflow, send remediation, review history          |

# 6. Detailed first-time user experience

# Detailed cross-cutting user journeys

## Signup, verification and owner onboarding (screen-by-screen)

<img src="media/02-PRD/media/image2.png" style="width:1.84399in;height:5.95in" />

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

<img src="media/02-PRD/media/image3.png" style="width:3.84433in;height:5.95in" />

*Diagram: invoice-to-payment flowchart*

## Notifications and sender-domain rules

<img src="media/02-PRD/media/image4.png" style="width:6.15in;height:0.30203in" />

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

# 7. UX standards and interaction patterns

- Use a clean tattoo-industry aesthetic without compromising legibility: typography, artwork and strong functional contrast matter more than decoration.

- Navigation must be responsive on 360px-wide mobile screens through desktop. Critical save actions remain visible without horizontal overflow.

- Every list includes empty, loading, search/filter, pagination, and permission-denied states.

- Do not hide failed payment state behind a generic success toast; show Paid, Pending, Failed, Refunded and Partially Paid distinctly.

- Onboarding uses a step indicator, autosaved drafts, optional skip where safe and a final published checklist.

- The studio/public website must distinguish artists, services, policies, images and booking CTA clearly.

- Provide client-side form hints but enforce all rules server-side; keep validation human and direct.

- Accessibility target WCAG 2.2 AA; keyboard and screen-reader support are required for forms and payment workflows.

# 8. Prioritization by release

| Release                | Main deliverables                                                                      | Exit criterion                                       |
|------------------------|----------------------------------------------------------------------------------------|------------------------------------------------------|
| Foundation             | Authentication, tenancy, roles, org/branch, settings, SaaS plan entitlement            | Owner creates and configures tenant securely         |
| Pilot MVP              | Public profile, inquiries, booking, deposit/cash/bank, consent, invoice, notifications | Complete book-to-checkout transaction                |
| Tattoo differentiation | Project planner, designs, aftercare, commissions, inventory                            | Multi-session projects without external spreadsheets |
| Business scale         | Advanced branch operations, analytics, loyalty, campaigns, webhooks                    | Multi-branch owner runs from central dashboard       |
| Expansion              | Native apps, AI suggestions, additional industry packs                                 | Validated by adoption/market feedback                |

# 9. Product success metrics

| Metric             | Definition                                            | Source                        |
|--------------------|-------------------------------------------------------|-------------------------------|
| Activation         | Owner published service and confirmed first booking   | Onboarding and booking events |
| Booking conversion | Confirmed appointments / eligible qualified inquiries | Lead and booking records      |
| Deposit conversion | Verified deposits / initiated checkouts               | Provider webhook ledger       |
| No-show rate       | No-shows / confirmed appointments                     | Booking transitions           |
| Revenue accuracy   | Reconciled amounts vs expected movements              | Ledger and bank/cash closing  |
| Retention          | Studios paid and active next period                   | Subscription events           |
| Client repeat rate | Clients with return booking over eligible period      | Client/booking timeline       |

# 10. Analytics events

| Event                  | Properties           | Why track          |
|------------------------|----------------------|--------------------|
| signup.started         | source,locale        | Funnel             |
| signup.verified        | verification_channel | Funnel             |
| organization.created   | owner_type           | Tenant activation  |
| branch.created         | branch_count         | Expansion          |
| service.published      | service_type         | Readiness          |
| inquiry.received       | source,branch        | Acquisition        |
| booking.confirmed      | deposit_rule,source  | Activation         |
| invoice.issued         | currency,total       | Revenue flow       |
| payment.verified       | tender,amount        | Revenue conversion |
| subscription.activated | plan                 | MRR                |

# 11. Open design decisions

- Choose initial visual identity and design tokens; no final branding has been supplied beyond product name.

- Approve whether social login is pilot priority; email/password with MFA and recovery is baseline.

- Approve no-deposit booking conditions and default cancellation policies.

- Agree on price packages and thresholds before checkout UI labels are finalized.

- Validate US studio onboarding user interviews, especially state-based regulations and tax preferences.

# v4.0 Consolidation and Final Gap-Closure Addendum

Date: 06 November 2026. These sections supersede conflicting shorthand elsewhere in this document. The original detailed baseline remains included for traceability. "Final" means comprehensive design baseline, not legal approval, production readiness, or confirmed supplier fees.

## A. UX strategy — show essentials first, depth as needed

A solo artist sees a lightweight dashboard: Today, Requests, Calendar, Clients, Services, Payments. A multi-branch administrator sees branch selector, staff, inventory, financial rollups and operations. Complexity must be progressively disclosed through permissions and plan entitlements, not duplicated products.

## B. The four primary app experiences and public marketing

| **Experience**          | **Core navigation and expected user outcome**                                                                                                     |
|-------------------------|---------------------------------------------------------------------------------------------------------------------------------------------------|
| Marketing               | Home, product benefits, pricing, FAQ, contact, policies, Studio Sign Up / Sign In                                                                 |
| Owner signup/onboarding | Create account, verify, ownership, studio, branch, custom services, staff, payments, subscription, public profile, publish                        |
| Studio Panel            | Overview, Inbox, Calendar, Clients, Tattoo Projects, Services, Portfolio, Sales/Invoices, Finance, Staff, Inventory, Aftercare, Reports, Settings |
| Client Portal           | Explore studio, booking, quote/approval, digital forms, payments, tattoo project, aftercare, profile and support                                  |
| Kiosk/Tablet            | Arrival, identify appointment, forms, signing, consent status and staff handoff; enforce safe kiosk session expiry                                |
| Super Admin             | Tenants, subscriptions, support requests, flags, integrations, incident metrics, controlled audit access                                          |

## C. UI/UX behaviors that may not be skipped

- Social login buttons use the provider’s approved styles; Google rendering should use Google Identity Services guidance. Provider availability is configurable.

- Sign-up and login have clear separation: returning users are never forced through create-account; new users can resume onboarding.

- Studio owner can create/edit/duplicate/publish/archive custom services and categories with public previews before advertising.

- Global branch switcher reflects permission scope; branch currency/timezone context always visible in financial and booking views.

- Every payment screen clearly distinguishes pay-now, recorded-cash, unverified-bank-transfer and refunded states.

- Notifications settings separate transactional message defaults from promotional opt-in and custom studio sender verification.

- Public booking works on small phones, Instagram in-app browsers and website embeds with errors/invalid slot explanations.

- Mobile calendar offers an accessible list alternative to drag-and-drop scheduling.

- All flows have progress, autosave/unsaved changes protection, understandable validation, success and retry states.

- International expansion requires translated labels and locale formatting; USA-first release uses US dollars and branch timezone.

## D. Priority decisions for design sprint

| **Priority** | **Design first**                                                     | **Why**                                                     |
|--------------|----------------------------------------------------------------------|-------------------------------------------------------------|
| P0           | Marketing + signup + login + MFA + owner onboarding                  | No studio can enter product without usable onboarding.      |
| P0           | Services editor + category manager + availability + staff assignment | Studio must advertise the exact services it offers.         |
| P0           | Public profile + booking + availability + deposit + confirmation     | First complete revenue-generating customer journey.         |
| P0           | Client profile + consent + session checkout + invoice + tax + tender | Studio must complete a visit safely and financially.        |
| P1           | Stripe Connect + subscription plans + admin oversight                | Enable scalable monetization and studio payment collection. |
| P1           | Tattoo projects + design approval + aftercare + inventory            | Differentiation and lifecycle completeness.                 |
| P2           | Automations, advanced loyalty and BI, industry packs                 | Scale based on validated customer demand.                   |

## E. User research questions before visual freeze

- How many services does a solo artist typically publish?

- Does tattoo quote pricing need client-visible ranges or private discussion?

- How do artists handle guest artists, shop minimums, hourly sessions and split payouts?

- What data can a receptionist safely see in health questionnaires?

- Which workflows should be mobile-first versus tablet-first?

- How do studio owners want cancellations, no-show deposits and rescheduling managed?

- Which integrations customers will actually authorize at onboarding?
