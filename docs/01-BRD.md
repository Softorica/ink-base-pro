**INKBASE / PRO**

Business Requirements Document

Business problem, objectives, revenue model, operating boundaries and success measures

| Document | Version             | Target market       | Status                                |
|----------|---------------------|---------------------|---------------------------------------|
| BRD-04   | v4.0 \| 06 Nov 2026 | United States first | Design baseline; approval gates noted |

Purpose: provide readable, testable requirements for designers, engineers, QA, product stakeholders and future studio customers. This is a product specification, not legal, tax or accounting advice.

# How to read this document

Intended reader: Founders, management, commercial partners and stakeholders. Answers why InkBase Pro should exist and how the business benefits.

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

# 1. Business opportunity

Tattoo studios operate across social media inquiries, personal chat, disconnected calendars, manual deposits, consent paperwork and fragmented bookkeeping. InkBase Pro aims to consolidate the full customer and studio lifecycle, especially multi-session tattoo projects. The business will initially serve US-based studios through a US LLC structure that is planned, not yet assumed verified.

# 2. Business objectives

| ID    | Objective                                   | Leading success measure                                       |
|-------|---------------------------------------------|---------------------------------------------------------------|
| BO-01 | Reduce repetitive reception effort          | Average administrative minutes per confirmed booking          |
| BO-02 | Improve inquiry-to-booking conversion       | Qualified inquiry conversion rate                             |
| BO-03 | Reduce unprotected no-shows                 | No-show rate by deposit/reminder cohort                       |
| BO-04 | Help studio owners understand profitability | Reconciled revenue and cost per branch/artist                 |
| BO-05 | Create repeat client value                  | Repeat visit rate and 90-day retained clients                 |
| BO-06 | Build recurring SaaS revenue                | Trial-to-paid conversion and net MRR retention                |
| BO-07 | Reduce onboarding friction                  | Time to publish first studio and confirm first booking        |
| BO-08 | Maintain customer trust                     | Critical incidents, support resolution and privacy complaints |

These are measures, not promised numerical targets. Baselines should be measured during pilot interviews and controlled rollout.

# 3. Target segments and buying context

| Segment               | Jobs to be done                                                 | Commercial reason to buy         |
|-----------------------|-----------------------------------------------------------------|----------------------------------|
| Solo artist           | Bookings, deposits, simple taxes, client notes, aftercare       | Time savings and professionalism |
| Small studio          | Staff calendars, cash desk, forms, portfolio and commission     | Reduce coordination mistakes     |
| Multi-branch business | Permissions, branch comparison, inventories, financial controls | Operational visibility           |
| Guest artist network  | Temporary multi-studio schedule and scoped collaboration        | Fewer handoff errors             |
| Client                | Quick booking, design approval, clear payments and instructions | Trust and convenience            |

# 4. Business operating models

<img src="media/01-BRD/media/image1.png" style="width:6.25in;height:3.76344in" />

*Studio ecosystem and SaaS platform context*

- Solo owner with one branch and no employees is valid.

- Individual owners may grow to multiple branches without migrating accounts.

- An LLC or other US business can own one or many studio branches.

- A staff identity may access several tenants with independent role memberships.

- InkBase subscriptions fund InkBase; studio client payments are studio funds, via appropriate connected account architecture.

# 5. Monetization and pricing assumptions

| Stream                        | Business rule                                                                                 | Status                     |
|-------------------------------|-----------------------------------------------------------------------------------------------|----------------------------|
| Studio SaaS plans             | Stripe Billing for recurring subscriptions; plan limits and entitlements controlled centrally | Primary design             |
| Studio payment enablement     | Stripe Connect provider onboarding for eligible tenants                                       | Provider approval required |
| Optional usage-based services | SMS, WhatsApp and high storage usage measured and billed transparently                        | Product decision           |
| Future add-ons                | Advanced marketing, analytics, industry packs and enterprise support                          | Future                     |

A US LLC alone does not guarantee Stripe approval. Platform and connected accounts remain subject to identity, business model and financial services review.

# 6. In-scope and out-of-scope business capabilities

| In scope                                      | Deferred / limited                                         |
|-----------------------------------------------|------------------------------------------------------------|
| Booking-to-aftercare lifecycle                | Native iOS/Android apps at first launch                    |
| Owner-configured custom tax rates on invoices | Automatic guarantee of legal tax compliance                |
| Invoices, deposits, cash, verified bank, card | Holding customer funds outside approved payment model      |
| Stripe subscriptions and Connect              | Creation of accounts using fabricated identity information |
| Studio portfolios and booking embeds          | Full consumer tattoo discovery marketplace at MVP          |
| Branding, domain email, notifications         | Unrestricted bulk unsolicited messaging                    |
| Inventory and hygiene workflows               | Clinical diagnosis or automated medical advice             |

# 7. Stakeholders and approvals

| Stakeholder               | Decision rights                                                |
|---------------------------|----------------------------------------------------------------|
| Founder / product owner   | Scope, commercial strategy, release gates                      |
| Engineering lead          | Architecture, secure implementation feasibility                |
| Product designer          | Usability and flows validated with owners                      |
| Finance/accounting        | Ledger, invoicing, reconciliation and tax configuration review |
| Legal/compliance advisors | US legal structure, privacy, tax and medical/consent rules     |
| Pilot studio owners       | Practical workflow feedback and usability validation           |
| QA lead                   | Acceptance traceability and negative cases                     |

# 8. Business rules

BR-01: One identity may belong to many organizations; a solo artist and an LLC both use the same Organization tenant model.

BR-02: Organization is the isolation boundary. Branch is an operating scope, not a separate tenant.

BR-03: Platform subscription funds and individual studio customer payments must never share ledger or provider account assumptions.

BR-04: Cash and bank transfers are first-class tender types; bank transfers remain pending until verified by authorized staff.

BR-05: Stripe Billing is the primary platform subscription gateway. Stripe Connect supports eligible US studios with provider-managed onboarding.

BR-06: Tax is owner-configurable for invoice purposes, but legal applicability must be reviewed; user-entered rates are not tax advice.

BR-07: Issued invoices and financial postings are immutable; corrections use credit notes, reversals and append-only journals.

BR-08: Marketing messages respect opt-in and opt-out. Transactional messages and legally required communications have separate categories.

BR-09: Customer photos, identity data and questionnaire responses are private by default and stored using least-privilege access.

BR-10: Public booking pages and embedded widgets operate on the same backend booking rules, rather than different duplicated logic.

BR-11: All state-changing payment APIs use idempotency and verified webhooks; browser redirects are not proof of payment.

BR-12: Features not necessary for the first usable studio workflow may be phased, without changing the shared architecture.

# 9. Risks and mitigation

| Risk                           | Potential impact              | Mitigation                                                             |
|--------------------------------|-------------------------------|------------------------------------------------------------------------|
| Stripe eligibility/policy      | Delayed payment acceptance    | Provider-hosted onboarding; adapters; documented account review        |
| State-specific tax treatment   | Incorrect taxes               | Custom rules, snapshots, admin warning, US tax professional validation |
| Slow studio migration          | Churn before first value      | CSV import, onboarding checklist, setup assistant                      |
| Overly complex UX              | Solo users abandon onboarding | Progressive disclosure by role and plan                                |
| Sensitive client data exposure | Regulatory/reputational loss  | Tenant RLS, permissions, encryption, incident response                 |
| Too many launch modules        | Missed commercial release     | Milestone-based vertical slice and gated enhancements                  |

# 10. Product delivery and benefit validation

1.  Interview US tattoo studio owners from at least solo, small team and multi-branch segments; validate current workflows and switching costs.

2.  Pilot complete onboarding, public booking, deposit, consent, checkout and reminders with two or more distinct tenant models.

3.  Instrument time-to-first-booking, payment verification, cancellation and support tickets.

4.  Compare trial cohorts before expanding into advanced inventory, design, loyalty and industry packs.

5.  Approve policy/pricing and payment provider capabilities before live commercial launch.

# 11. Assumptions and reference sources

| Reference                    | URL                                                           |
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

## A. Business model and launch posture

| **Decision**         | **Commercial rule**                                                                    | **Risk / confirmation**                                                                  |
|----------------------|----------------------------------------------------------------------------------------|------------------------------------------------------------------------------------------|
| US-first             | Market: solo artists, studio owners, small teams and branch-based organizations in USA | State-by-state tattoo regulatory requirements reviewed before serving that jurisdiction  |
| Platform entity      | US LLC formation is planned and not yet confirmed                                      | Stripe and bank verification pending; do not treat incorporation as automatic acceptance |
| Revenue              | Tiered studio subscriptions collected through Stripe Billing                           | Prices, trial duration, branch/seat quotas to be researched and approved                 |
| Studio payments      | Stripe Connect primary for approved studios; offline tender logging in product         | Processing fees, payouts, reserves, disputes and merchant obligations must be disclosed  |
| Free APIs preference | Prefer self-hosted infrastructure and no-cost identity integrations where reasonable   | Apple membership, messaging, email deliverability and payments can cost money            |
| Positioning          | Tattoo lifecycle platform from inquiry to healed tattoo and repeat visit               | Validate differentiation against established competitors via interviews and trials       |
| Custom services      | Flexible user-created services, pricing and branch rules                               | High priority; tested with solo and multi-branch owners                                  |
| Expansion            | Industry packs / countries later; country and industry policy isolated from core logic | Do not launch non-tattoo packs without separate requirements and compliance review       |

## B. Measurable MVP goals and operational KPIs

| **Metric**            | **Evidence required before scale**                                                             |
|-----------------------|------------------------------------------------------------------------------------------------|
| Activation            | % new studios completing setup and publishing first bookable service; segment by solo/business |
| Time to first booking | Median time between studio registration and first verified booking                             |
| Conversion            | Inquiry → consultation → confirmed booking rate                                                |
| No-show rate          | Baseline rate vs reminded/deposit-protected cohorts                                            |
| Operational effort    | Minutes spent weekly on inbox reconciliation, deposits, waivers and reporting                  |
| Revenue viability     | Gross margin after hosting, payment, messaging, support and support-time costs                 |
| Retention             | Subscription churn, repeat studio login and client repeat visits                               |
| Data correctness      | Zero known cross-tenant data leakage; reconciliation errors monitored and remediated           |

## C. Unapproved commercialization decisions

- Final plan prices and discounts; free trial length and cancellation terms.

- US LLC formation, Stripe merchant verification and legal entity/bank account naming.

- Studio usage limits, storage quotas, included notification volume and overages.

- US tax jurisdiction selection and whether service prices include taxes by default.

- Payment split economics: platform fee vs studio processor fees, refunds and chargebacks.

- Insurance feature boundaries: document vault only at MVP, not insurance underwriting or regulated claims handling.

- Customer interviews and actual competitor hands-on comparisons.
