**INKBASE / PRO**

Use Case Specification

Actor-based, step-by-step scenarios with alternative flows and expected outcomes

| Document | Version             | Target market       | Status                                |
|----------|---------------------|---------------------|---------------------------------------|
| UCS-04   | v4.0 \| 06 Nov 2026 | United States first | Design baseline; approval gates noted |

Purpose: provide readable, testable requirements for designers, engineers, QA, product stakeholders and future studio customers. This is a product specification, not legal, tax or accounting advice.

# How to read this document

Intended reader: Business analysts, UX designers, QA and developers. Use this for sequence design, screen flow and test scenario planning.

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

# 1. Actor map and system boundaries

<img src="media/04-Use-Cases/media/image1.png" style="width:1.80059in;height:5.95in" />

*UML-style use case overview*

| Actor              | Identity level | Example capability            |
|--------------------|----------------|-------------------------------|
| Guest              | Public         | Browse and request booking    |
| Client             | Role scoped    | Perform permissioned workflow |
| Solo owner         | Role scoped    | Perform permissioned workflow |
| Organization owner | Role scoped    | Perform permissioned workflow |
| Organization admin | Role scoped    | Perform permissioned workflow |
| Branch manager     | Role scoped    | Perform permissioned workflow |
| Artist             | Role scoped    | Perform permissioned workflow |
| Guest artist       | Role scoped    | Perform permissioned workflow |
| Receptionist       | Role scoped    | Perform permissioned workflow |
| Cashier            | Role scoped    | Perform permissioned workflow |
| Finance admin      | Role scoped    | Perform permissioned workflow |
| Inventory manager  | Role scoped    | Perform permissioned workflow |
| Platform admin     | Role scoped    | Perform permissioned workflow |
| Platform support   | Role scoped    | Perform permissioned workflow |

# 2. Detailed use cases

## UC-01 — Create account and onboard studio

| Property               | Definition                                                                          |
|------------------------|-------------------------------------------------------------------------------------|
| Primary actor(s)       | Guest → Owner                                                                       |
| Goal                   | Create a studio with one default branch and appropriate entitlement                 |
| Preconditions          | Guest has valid email; email not in use                                             |
| Success postconditions | User, organization, membership, branch, onboarding checklist created; audit written |

### Main success scenario

1.  Select signup

2.  enter name/email/password

3.  accept terms

4.  verify email

5.  choose individual/business

6.  complete business identity

7.  create branch

8.  select trial or plan

9.  enter dashboard

### Alternate / exception paths

- Duplicate email -\> login/reset

- expired token -\> resend

- payment fails -\> billing pending, not active

### Acceptance assertions

- Actor Guest → Owner can complete the intended workflow only with the required permissions.

- System reliably handles: Duplicate email -\> login/reset; expired token -\> resend; payment fails -\> billing pending, not active.

- Confirmed completion yields: User, organization, membership, branch, onboarding checklist created; audit written.

- All externally triggered state transitions are server-verified and logged with idempotency where appropriate.

## UC-02 — Secure login and workspace selection

| Property               | Definition                                                  |
|------------------------|-------------------------------------------------------------|
| Primary actor(s)       | Owner / staff                                               |
| Goal                   | Enter only permitted workspace                              |
| Preconditions          | Account active and email verified                           |
| Success postconditions | Server session issued; identity and tenant context recorded |

### Main success scenario

10. Enter credentials

11. enforce rate limits

12. perform MFA when enabled

13. list memberships

14. select tenant/branch

15. load scoped dashboard

### Alternate / exception paths

- Wrong password -\> generic error

- locked -\> recovery

- invited but unaccepted -\> invitation flow

### Acceptance assertions

- Actor Owner / staff can complete the intended workflow only with the required permissions.

- System reliably handles: Wrong password -\> generic error; locked -\> recovery; invited but unaccepted -\> invitation flow.

- Confirmed completion yields: Server session issued; identity and tenant context recorded.

- All externally triggered state transitions are server-verified and logged with idempotency where appropriate.

## UC-03 — Invite an artist

| Property               | Definition                                                 |
|------------------------|------------------------------------------------------------|
| Primary actor(s)       | Owner / manager                                            |
| Goal                   | Invite artist to one or more branches with least privilege |
| Preconditions          | Owner permitted to manage staff and seats                  |
| Success postconditions | Membership and assignments created with audit              |

### Main success scenario

16. Open team

17. choose email, role, branch

18. send expiring invitation

19. recipient signs in/signs up

20. accepts

21. views assigned schedule

### Alternate / exception paths

- Seat limit reached

- expired invite

- target already member -\> update invitation safely

### Acceptance assertions

- Actor Owner / manager can complete the intended workflow only with the required permissions.

- System reliably handles: Seat limit reached; expired invite; target already member -\> update invitation safely.

- Confirmed completion yields: Membership and assignments created with audit.

- All externally triggered state transitions are server-verified and logged with idempotency where appropriate.

## UC-04 — Convert public inquiry into consultation

| Property               | Definition                                                     |
|------------------------|----------------------------------------------------------------|
| Primary actor(s)       | Guest / receptionist                                           |
| Goal                   | Capture interest and provide response                          |
| Preconditions          | Studio portfolio published, inquiry enabled                    |
| Success postconditions | Inquiry has tenant, source, timestamps, consent and lead stage |

### Main success scenario

22. Guest opens Instagram profile link

23. views portfolio

24. fills tattoo style/placement/budget

25. attaches references

26. consents to contact

27. submit

28. staff reviews

29. offers consultation

### Alternate / exception paths

- Spam/oversize media

- missing consent

- studio closed

### Acceptance assertions

- Actor Guest / receptionist can complete the intended workflow only with the required permissions.

- System reliably handles: Spam/oversize media; missing consent; studio closed.

- Confirmed completion yields: Inquiry has tenant, source, timestamps, consent and lead stage.

- All externally triggered state transitions are server-verified and logged with idempotency where appropriate.

## UC-05 — Book and confirm appointment

| Property               | Definition                                                         |
|------------------------|--------------------------------------------------------------------|
| Primary actor(s)       | Client / receptionist                                              |
| Goal                   | Reserve valid availability and receive confirmation                |
| Preconditions          | Service, branch, artist and availability configured                |
| Success postconditions | Confirmed booking and payment allocation; no duplicate reservation |

### Main success scenario

30. Choose service/artist/time

31. validate slot

32. create short hold

33. show deposit/cancellation terms

34. create payment session when required

35. verify provider webhook

36. confirm booking

37. send template notification

### Alternate / exception paths

- Hold expires

- slot taken

- declined card

- canceled checkout

- DST change

### Acceptance assertions

- Actor Client / receptionist can complete the intended workflow only with the required permissions.

- System reliably handles: Hold expires; slot taken; declined card; canceled checkout; DST change.

- Confirmed completion yields: Confirmed booking and payment allocation; no duplicate reservation.

- All externally triggered state transitions are server-verified and logged with idempotency where appropriate.

## UC-06 — Walk-in booking and cash collection

| Property               | Definition                               |
|------------------------|------------------------------------------|
| Primary actor(s)       | Receptionist / cashier                   |
| Goal                   | Record in-person appointment and receipt |
| Preconditions          | Staff has booking and payment permission |
| Success postconditions | Cash entry + receipt + day close trail   |

### Main success scenario

38. Search/create client

39. allocate available slot/artist

40. complete required consent

41. create invoice

42. choose cash

43. record amount received/change

44. confirm

45. issue receipt

### Alternate / exception paths

- Cash below due

- duplicate invoice

- cashier cannot override tax

### Acceptance assertions

- Actor Receptionist / cashier can complete the intended workflow only with the required permissions.

- System reliably handles: Cash below due; duplicate invoice; cashier cannot override tax.

- Confirmed completion yields: Cash entry + receipt + day close trail.

- All externally triggered state transitions are server-verified and logged with idempotency where appropriate.

## UC-07 — Take bank transfer and reconcile

| Property               | Definition                                                                 |
|------------------------|----------------------------------------------------------------------------|
| Primary actor(s)       | Cashier / finance                                                          |
| Goal                   | Keep unverified transfers out of paid balance                              |
| Preconditions          | Invoice issued and bank transfer enabled                                   |
| Success postconditions | Audit of submitter and verifier; payment confirmed only after verification |

### Main success scenario

46. Choose bank transfer

47. capture bank/ref/date and evidence

48. mark pending

49. authorized finance verifies statement

50. allocate payment

51. issue receipt

### Alternate / exception paths

- Duplicate ref

- disputed transfer

- no matching bank entry

### Acceptance assertions

- Actor Cashier / finance can complete the intended workflow only with the required permissions.

- System reliably handles: Duplicate ref; disputed transfer; no matching bank entry.

- Confirmed completion yields: Audit of submitter and verifier; payment confirmed only after verification.

- All externally triggered state transitions are server-verified and logged with idempotency where appropriate.

## UC-08 — Create taxed invoice and split payment

| Property               | Definition                                                                |
|------------------------|---------------------------------------------------------------------------|
| Primary actor(s)       | Owner / finance / cashier                                                 |
| Goal                   | Issue accurate invoice with tax snapshots and multiple tender payments    |
| Preconditions          | Service catalog and valid tax rules configured                            |
| Success postconditions | Remaining due and receivables correct; irreversible posted ledger entries |

### Main success scenario

52. Add line items

53. apply eligible discounts

54. snapshot tax rates and jurisdiction

55. issue invoice

56. apply deposit

57. collect portion cash and portion Stripe

58. reconcile

59. send PDF

### Alternate / exception paths

- Tax exemption

- refund

- charged-back portion

- rounding difference

### Acceptance assertions

- Actor Owner / finance / cashier can complete the intended workflow only with the required permissions.

- System reliably handles: Tax exemption; refund; charged-back portion; rounding difference.

- Confirmed completion yields: Remaining due and receivables correct; irreversible posted ledger entries.

- All externally triggered state transitions are server-verified and logged with idempotency where appropriate.

## UC-09 — Connect studio Stripe account

| Property               | Definition                                                                   |
|------------------------|------------------------------------------------------------------------------|
| Primary actor(s)       | Owner / platform admin / Stripe                                              |
| Goal                   | Allow supported studio to receive client card payments                       |
| Preconditions          | Platform Connect capability active; studio has eligible business information |
| Success postconditions | Store connected account ID/status only and provide safe remediation links    |

### Main success scenario

60. Owner requests

61. system checks eligibility

62. initiate Stripe-hosted onboarding

63. receive provider statuses

64. owner completes verification at Stripe

65. platform activates on charges_enabled/payouts_enabled as applicable

### Alternate / exception paths

- Requirements pending

- account rejected

- capabilities suspended

- disconnected

### Acceptance assertions

- Actor Owner / platform admin / Stripe can complete the intended workflow only with the required permissions.

- System reliably handles: Requirements pending; account rejected; capabilities suspended; disconnected.

- Confirmed completion yields: Store connected account ID/status only and provide safe remediation links.

- All externally triggered state transitions are server-verified and logged with idempotency where appropriate.

## UC-10 — Start/renew InkBase subscription

| Property               | Definition                                                  |
|------------------------|-------------------------------------------------------------|
| Primary actor(s)       | Owner / Stripe Billing                                      |
| Goal                   | Collect platform revenue without mixing studio client funds |
| Preconditions          | Pricing plan exists; billing entity and Stripe configured   |
| Success postconditions | Subscription status/entitlements updated idempotently       |

### Main success scenario

66. Choose plan

67. create Stripe Checkout

68. owner pays

69. verify webhook

70. activate entitlement

71. issue platform invoice

72. renew or handle dunning

### Alternate / exception paths

- 3DS

- failed payment

- refund

- downgrade below current usage

### Acceptance assertions

- Actor Owner / Stripe Billing can complete the intended workflow only with the required permissions.

- System reliably handles: 3DS; failed payment; refund; downgrade below current usage.

- Confirmed completion yields: Subscription status/entitlements updated idempotently.

- All externally triggered state transitions are server-verified and logged with idempotency where appropriate.

## UC-11 — Publish and embed booking widget

| Property               | Definition                                                |
|------------------------|-----------------------------------------------------------|
| Primary actor(s)       | Owner / web visitor                                       |
| Goal                   | Make hosted studio booking accessible on external sites   |
| Preconditions          | Public profile enabled                                    |
| Success postconditions | Widget runs same slot and payment checks as hosted portal |

### Main success scenario

73. Owner configures branding

74. generates URL/embed code

75. pastes website code

76. visitor chooses booking

77. application validates signed tenant context

### Alternate / exception paths

- Unsupported site CSP

- third-party cookie restrictions

- unpublished service

### Acceptance assertions

- Actor Owner / web visitor can complete the intended workflow only with the required permissions.

- System reliably handles: Unsupported site CSP; third-party cookie restrictions; unpublished service.

- Confirmed completion yields: Widget runs same slot and payment checks as hosted portal.

- All externally triggered state transitions are server-verified and logged with idempotency where appropriate.

## UC-12 — Manage tattoo design approval

| Property               | Definition                                    |
|------------------------|-----------------------------------------------|
| Primary actor(s)       | Artist / client                               |
| Goal                   | Capture approval of exact artwork version     |
| Preconditions          | Client project exists                         |
| Success postconditions | Version hash, approver and timestamp recorded |

### Main success scenario

78. Artist uploads private design

79. selectively shares preview

80. client comments/revision requests

81. artist uploads new version

82. client approves exact version

83. event logged

### Alternate / exception paths

- Approval from stale version

- client lacks permission

- files too large

### Acceptance assertions

- Actor Artist / client can complete the intended workflow only with the required permissions.

- System reliably handles: Approval from stale version; client lacks permission; files too large.

- Confirmed completion yields: Version hash, approver and timestamp recorded.

- All externally triggered state transitions are server-verified and logged with idempotency where appropriate.

## UC-13 — Complete consent and session

| Property               | Definition                                                      |
|------------------------|-----------------------------------------------------------------|
| Primary actor(s)       | Client / receptionist / artist                                  |
| Goal                   | Permit safe documented session start                            |
| Preconditions          | Booking confirmed, forms configured                             |
| Success postconditions | Session links consent version, artist, time and inventory usage |

### Main success scenario

84. Pre-send forms

85. client answers and signs

86. staff checks status

87. client QR check-in

88. artist begins

89. records work and stock used

90. end session

91. trigger checkout

### Alternate / exception paths

- Consent outdated

- minor policy

- expired lot

- no assigned workstation

### Acceptance assertions

- Actor Client / receptionist / artist can complete the intended workflow only with the required permissions.

- System reliably handles: Consent outdated; minor policy; expired lot; no assigned workstation.

- Confirmed completion yields: Session links consent version, artist, time and inventory usage.

- All externally triggered state transitions are server-verified and logged with idempotency where appropriate.

## UC-14 — Send branded event notification

| Property               | Definition                                         |
|------------------------|----------------------------------------------------|
| Primary actor(s)       | Rules engine / provider                            |
| Goal                   | Send studio-branded transactional communication    |
| Preconditions          | Template published; sender configured              |
| Success postconditions | Delivery attempts and suppression reasons retained |

### Main success scenario

92. booking.confirmed enters outbox

93. resolve tenant/branch and template

94. honor transactional/marketing preferences

95. render localized content

96. send via verified domain or platform fallback

97. log provider result

### Alternate / exception paths

- Provider outage -\> retry

- hard bounce -\> suppress

- canceled booking -\> stop reminder

### Acceptance assertions

- Actor Rules engine / provider can complete the intended workflow only with the required permissions.

- System reliably handles: Provider outage -\> retry; hard bounce -\> suppress; canceled booking -\> stop reminder.

- Confirmed completion yields: Delivery attempts and suppression reasons retained.

- All externally triggered state transitions are server-verified and logged with idempotency where appropriate.

## UC-15 — Aftercare and repeat booking

| Property               | Definition                                          |
|------------------------|-----------------------------------------------------|
| Primary actor(s)       | Client / artist                                     |
| Goal                   | Track post-session guidance and encourage retention |
| Preconditions          | Completed session; consent to photos as needed      |
| Success postconditions | Aftercare history and repeat visit attribution kept |

### Main success scenario

98. Deliver artist-approved plan

99. schedule opt-in check-ins

100. client uploads progress

101. staff triages concerns

102. offer touch-up or new project

### Alternate / exception paths

- Concerning symptoms -\> seek qualified professional

- image permission revoked

### Acceptance assertions

- Actor Client / artist can complete the intended workflow only with the required permissions.

- System reliably handles: Concerning symptoms -\> seek qualified professional; image permission revoked.

- Confirmed completion yields: Aftercare history and repeat visit attribution kept.

- All externally triggered state transitions are server-verified and logged with idempotency where appropriate.

## UC-16 — Use loyalty or gift card

| Property               | Definition                                     |
|------------------------|------------------------------------------------|
| Primary actor(s)       | Cashier / client                               |
| Goal                   | Apply controlled benefit to invoice            |
| Preconditions          | Valid balance or eligible promotion            |
| Success postconditions | Double-spend prevented via transaction locking |

### Main success scenario

103. Fetch wallet

104. validate restrictions

105. calculate eligible redemption

106. reserve credit

107. confirm invoice

108. post debit

109. send updated receipt

### Alternate / exception paths

- Simultaneous redemption

- refund

- expired promotional credit

### Acceptance assertions

- Actor Cashier / client can complete the intended workflow only with the required permissions.

- System reliably handles: Simultaneous redemption; refund; expired promotional credit.

- Confirmed completion yields: Double-spend prevented via transaction locking.

- All externally triggered state transitions are server-verified and logged with idempotency where appropriate.

## UC-17 — Manage inventory traceability

| Property               | Definition                                     |
|------------------------|------------------------------------------------|
| Primary actor(s)       | Inventory manager / artist                     |
| Goal                   | Reconcile stock and trace ink used             |
| Preconditions          | Stock item and branch exist                    |
| Success postconditions | Immutable movement log and session-to-lot link |

### Main success scenario

110. Receive items with lot/expiry

111. transfer

112. consume for session

113. alert at reorder level

114. attach hygiene checklist

### Alternate / exception paths

- Expired lot

- missing supplier

- insufficient stock

### Acceptance assertions

- Actor Inventory manager / artist can complete the intended workflow only with the required permissions.

- System reliably handles: Expired lot; missing supplier; insufficient stock.

- Confirmed completion yields: Immutable movement log and session-to-lot link.

- All externally triggered state transitions are server-verified and logged with idempotency where appropriate.

## UC-18 — Export/delete client data

| Property               | Definition                                                  |
|------------------------|-------------------------------------------------------------|
| Primary actor(s)       | Client / privacy officer                                    |
| Goal                   | Support privacy rights without corrupting financial records |
| Preconditions          | Authenticated request and legal review process              |
| Success postconditions | Documented resolution and limited-access audit record       |

### Main success scenario

115. Verify requestor

116. discover organization scope

117. assemble export

118. apply retention/legal hold

119. delete/anonymize permitted data

120. audit response

### Alternate / exception paths

- Identity not verified

- legal retention overrides deletion

- shared medical/consent records

### Acceptance assertions

- Actor Client / privacy officer can complete the intended workflow only with the required permissions.

- System reliably handles: Identity not verified; legal retention overrides deletion; shared medical/consent records.

- Confirmed completion yields: Documented resolution and limited-access audit record.

- All externally triggered state transitions are server-verified and logged with idempotency where appropriate.

# 3. Visual workflows and state models

<img src="media/04-Use-Cases/media/image2.png" style="width:1.84399in;height:5.95in" />

*Owner registration and onboarding activity*

<img src="media/04-Use-Cases/media/image3.png" style="width:1.75884in;height:5.95in" />

*Customer lifecycle activity*

<img src="media/04-Use-Cases/media/image4.png" style="width:6.05in;height:1.60269in" />

*Booking state machine*

<img src="media/04-Use-Cases/media/image5.png" style="width:6.05in;height:1.92783in" />

*Deposit verification interaction*

<img src="media/04-Use-Cases/media/image6.png" style="width:3.84433in;height:5.95in" />

*Invoice and payment collection flow*

<img src="media/04-Use-Cases/media/image7.png" style="width:6.05in;height:0.29712in" />

*Notifications rules and delivery*

# 4. Use-case-to-requirement mapping

| Use case | Related requirement families     |
|----------|----------------------------------|
| UC-01    | IAM, ORG, SUB                    |
| UC-02    | IAM, ORG, SUB                    |
| UC-03    | See FRD functional module groups |
| UC-04    | See FRD functional module groups |
| UC-05    | BKG, CRM, PAY, INV               |
| UC-06    | BKG, CRM, PAY, INV               |
| UC-07    | BKG, CRM, PAY, INV               |
| UC-08    | BKG, CRM, PAY, INV               |
| UC-09    | See FRD functional module groups |
| UC-10    | See FRD functional module groups |
| UC-11    | See FRD functional module groups |
| UC-12    | See FRD functional module groups |
| UC-13    | See FRD functional module groups |
| UC-14    | See FRD functional module groups |
| UC-15    | See FRD functional module groups |
| UC-16    | See FRD functional module groups |
| UC-17    | See FRD functional module groups |
| UC-18    | See FRD functional module groups |

# 5. Negative tests and review gate

- Try login with invalid password and confirm no account enumeration.

- Try choosing an organization in which the actor has no membership.

- Race two slot confirmations simultaneously: at most one should commit.

- Replay Stripe webhook and confirm the ledger still has one posting.

- Issue invoice then edit tax rule: issued totals do not change.

- Cancel booking and ensure previously queued reminders are suppressed.

- Use an unverified custom mail domain: platform fallback sender is used.

- Attempt duplicate gift-card redemption concurrently: at most one wins.

# v4.0 Consolidation and Final Gap-Closure Addendum

Date: 06 November 2026. These sections supersede conflicting shorthand elsewhere in this document. The original detailed baseline remains included for traceability. "Final" means comprehensive design baseline, not legal approval, production readiness, or confirmed supplier fees.

## A. Additional use cases — formerly missing exception-heavy flows

### UC-19 — Owner creates and publishes a custom service

Primary actor: Studio owner \| Preconditions: Org exists; branch setup complete

Main success flow: Go to Services \> New; choose category; enter pricing/duration/deposit/tax; select artist+branch; preview; publish; public page displays correct bookable options

Alternates and errors: No artist available -\> save draft; invalid deposit -\> field error; price changed later -\> historic invoice unchanged

Traceability: FR-CAT / AT-SVC-01–12

### UC-20 — New user joins using Google or Microsoft

Primary actor: Prospective owner \| Preconditions: Configured OAuth app and policy

Main success flow: Choose approved provider; complete consent; verify OIDC issuer/audience/nonce; establish internal user; collect terms; verify email status; start onboarding

Alternates and errors: Provider denies; email missing; account collision; revoked subject -\> safe route to recovery

Traceability: FR-IAM / AUTH-01–06

### UC-21 — Owner adds a second studio branch

Primary actor: Owner / organization admin \| Preconditions: Subscription entitles additional branch

Main success flow: Choose Add Branch; enter location/timezone; set staff/services/working hours; preview; activate; branch visible in reporting

Alternates and errors: Plan quota reached; invalid timezone; no services; branch disabled

Traceability: FR-ORG / SETUP-03

### UC-22 — Owner verifies custom notification domain

Primary actor: Owner / admin \| Preconditions: Can edit organization settings

Main success flow: Enter sending domain; obtain SPF/DKIM records; verify; send test; enable; template uses new verified From address

Alternates and errors: DNS not yet propagated; failed SPF/DKIM; bounced test -\> use platform sender

Traceability: FR-MAIL / NOT-001

### UC-23 — Customer cancels and studio fills released slot

Primary actor: Client / receptionist \| Preconditions: Confirmed appointment, applicable policy

Main success flow: Request cancellation; show deposit/refund policy; confirm; release slot; notify eligible waitlist; audit

Alternates and errors: Outside cancellation cutoff; processor refund pending; stale waitlist availability

Traceability: FR-BKG / PAY-001

### UC-24 — Studio handles tax + split tender refund

Primary actor: Cashier / finance admin \| Preconditions: Invoice issued with correct historical snapshot

Main success flow: Record cash plus Stripe, verify settlement, send receipt; process partial refund against tender and ledger

Alternates and errors: Refund exceeds payment, stale webhook, negative balance, role missing -\> reject/queue review

Traceability: FR-INV / PAY-001 / TAX-001

### UC-25 — Client checks into a multi-session project

Primary actor: Artist / receptionist / client \| Preconditions: Approved design/session assigned

Main success flow: Check-in, confirm forms, validate consent, record station/materials, perform session, update project progress, checkout

Alternates and errors: Consent invalid, missing lot tracking, session interrupted, artist absent

Traceability: FR-PRJ / OPS / FRM / INV

### UC-26 — Unauthorized user tries to access another studio

Primary actor: Any user \| Preconditions: Authenticated into own tenant

Main success flow: Attempt cross-organization URL/API request; backend evaluates org membership + object scope + RLS; deny and audit

Alternates and errors: Stale token, concurrent membership removal, cached content -\> deny and invalidate

Traceability: FR-GOV / IAM

## B. Cross-use-case acceptance controls

- Idempotency: repeated calls/webhooks cannot create duplicate bookings, invoices, grants or payments.

- Privacy: test two separate organizations and denial of cross-tenant data in every protected use case.

- Accessibility: keyboard controls, predictable focus, text alternatives, accessible errors and mobile experience.

- Financial accuracy: checkout taxes, deposit application, refund and invoice math reproduce from transaction snapshots.

- Notification integrity: transactional messages depend on verified events and valid sender identity, not optimistic UI.

Primary screen IDs and design actions are in the FRD and UI/UX Blueprint; developer endpoints are in Architecture/API v4.
