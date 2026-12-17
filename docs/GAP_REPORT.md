# Gap report

Checked against the code on 17 December 2026. Blueprint IDs and FRD IDs are not the same series. Each row uses the ID printed in that document. Status is the frontend mock only.

Counts for the Blueprint register (71 screens): Done 46, Partial 25, Missing 0.

## Blueprint screen register

| Screen | Route | Status | What differs | Reason |
|---|---|---|---|---|
| Marketing landing (MKT-01) | `/` | Partial | No product screenshots | The landing page has copy and CTAs. No screenshot assets were supplied. |
| Pricing / comparison (MKT-02) | `/pricing` | Done | Sample plan prices and a 14-day trial | Prices are flagged `sample: true` in `src/mocks/plans.ts`. |
| Sign in (AUTH-01) | `/login` | Partial | No Google or Microsoft sign-in | FRD 2.1 does not require SSO. Blueprint and appendix A do. SSO is an open decision. |
| Create account (AUTH-02) | `/signup` | Partial | No SSO signup | FRD 2.2 marks Google login as future optional. |
| Verify email (AUTH-03) | `/verify-email` | Partial | No change-email action | Resend and token states exist. Changing the address does not. |
| Reset password (AUTH-04) | `/forgot-password`, `/reset-password` | Done | — | Generic acknowledgement, one-use link, password rules. |
| MFA challenge (AUTH-05) | `/two-factor` | Partial | No trust-device option and no clock-skew message | TOTP and recovery codes work. |
| Workspace switcher (AUTH-06) | `/workspaces` | Done | — | Memberships, role, and sign-out. |
| Ownership type (SETUP-01) | `/onboarding/ownership` | Done | — | Individual and business. |
| Business details (SETUP-02) | `/onboarding/identity` | Done | — | Name, contact, address, timezone, logo file name. |
| Branch creator (SETUP-03) | `/onboarding/branch` | Done | — | Hours, address, timezone, stations. |
| Custom service setup (SETUP-04) | `/onboarding/service` | Done | — | First service draft. |
| Invite team (SETUP-05) | `/onboarding/team` | Done | — | Email, role, branch. Skip is allowed. |
| Choose plan (SETUP-06) | `/onboarding/plan` | Partial | Checkout is a mock, not a live Stripe webhook | Trial and pending states are simulated. |
| Public profile preview (SETUP-07) | `/onboarding/profile` | Partial | No separate desktop and mobile preview | Publish and slug checks exist. |
| Finish checklist (SETUP-08) | `/onboarding/finish` | Done | — | Checklist and dashboard link. |
| Overview (STU-01) | `/dashboard` | Done | Solo studios also show the lightweight links | Metrics, tasks, timeline, and checklist. |
| Calendar (STU-02) | `/calendar` | Done | Views are day, week, and agenda | Drag and drop rolls back on conflict. |
| Booking detail (STU-03) | `/calendar/[id]` | Done | — | Confirm, cancel, no-show, deposit. |
| Client directory (STU-04) | `/clients` | Partial | No similar-name detection | Search, tags, segments, archive filter, 10 per page. |
| Client profile (STU-05) | `/clients/[id]` | Partial | No merge. Finance tab lists invoices | Timeline, forms, projects, and export of JSON in the browser. |
| Inbox/consultations (STU-06) | `/inquiries` | Partial | Artist cannot open it | Owner, Manager, and Receptionist can. Blueprint names Reception/artist. |
| Project workspace (STU-07) | `/projects`, `/projects/[id]` | Done | — | References, sessions, reassignment for Owner and Manager. |
| Design approval (STU-08) | `/projects/[id]` | Partial | No crop or watermark | Client portal can approve shared work. Staff can also record approval. |
| Reception queue (STU-09) | `/reception` | Done | — | Arrivals, forms, stations, walk-in. |
| Forms and consent (STU-10) | `/forms` | Done | Artist has no Forms nav | Owner and Manager publish. Receptionist issues and captures. |
| Session tracking (STU-11) | `/sessions/[id]` | Done | — | Start, pause, notes, materials, overlap block. |
| Services list (CAT-01) | `/services` | Partial | No bulk actions | Search, status, reorder, pages of 8. |
| Service editor (CAT-02) | `/services/[id]` | Partial | Not every catalog image-crop control. Audit is local | Draft, publish, price, deposit, buffer, notice. |
| Add-on editor (CAT-03) | `/services/[id]` | Done | — | Price and time delta on the service. |
| Artist + branch eligibility (CAT-04) | `/services/[id]` | Done | — | Matrix of artist, branch, and station. |
| Public service preview (CAT-05) | `/profile` | Partial | Preview is the profile builder, not its own route | Public page is `/public/studios/[slug]`. |
| Archive / history (CAT-06) | `/services` | Partial | No revenue-impact history | Archive stops new bookings. Existing bookings stay. |
| Studio profile builder (WEB-01) | `/profile` | Done | — | Logo, photos, slug, publish. |
| Embed generator (WEB-02) | `/embed` | Done | — | Theme, origin allowlist, copy. |
| Public portfolio (WEB-03) | `/public/studios/[slug]` | Partial | No testimonials. Unknown slug is an in-app not-found, not HTTP 404 | Book and inquire when published. |
| Invoices (FIN-01) | `/invoices` | Done | Manager can open invoices as well as Finance and Owner | Search, status, amounts. |
| Invoice editor (FIN-02) | `/invoices/[id]` | Partial | Preview is HTML print, not a PDF file | Issued invoices are corrected by credit note. |
| Collect payment (FIN-03) | `/payments/new` | Done | — | Cash, bank, card, split, receipt. Bank stays Pending until verified. |
| Tax settings (FIN-04) | `/tax` | Done | — | Rates, dates, exemptions. Owner and Finance. |
| Refunds / reconciliation (FIN-05) | `/reconciliation`, `/day-close` | Done | — | Ledger, provider events, disputes, day close. |
| Expenses (FIN-06) | `/expenses` | Done | Categories are a sample list | Owner and Finance. |
| Commissions (FIN-07) | `/commissions` | Done | — | Artist sees only their own row. |
| Inventory (FIN-08) | `/inventory` | Partial | Blueprint says Staff. Code is Owner and Manager | Lots, movements, purchase orders, hygiene checklist. |
| Insurance records (FIN-09) | `/insurance` | Done | Reminder window is 60 days | Owner and Manager. |
| Loyalty / gift cards (FIN-10) | `/loyalty` | Done | Hidden when the loyalty flag is off | Owner and Manager. |
| Stripe Connect setup (FIN-11) | `/connect` | Done | Status changes only from the mock provider event | Owner. |
| SaaS subscription (FIN-12) | `/subscription` | Done | Billing events are mocked | Owner. Separate from studio invoices. |
| Public booking flow (PUB-01) | `/public/studios/[slug]/book` | Done | Hold lasts 10 minutes | Service, artist, branch, slot, contact. |
| Client checkout (PUB-02) | `/public/studios/[slug]/book/[holdId]` | Done | Card result is the mock verified-payment event | Deposit and policy. Pending is not shown as paid. |
| Client portal (CLI-01) | `/portal/appointments` | Done | — | Bookings, projects, forms, payments, profile. |
| Client consent (CLI-02) | `/forms/sign/[token]`, `/portal/forms` | Done | — | Typed name and drawn signature. |
| Aftercare timeline (CLI-03) | `/portal/aftercare` | Partial | Reminder delivery channels are not configurable. Studio plans sit on the Forms screen for the owner | Instructions, photos, and opt-out live on the portal. Client care also appears on the client profile. |
| Kiosk check-in (KSK-01) | `/kiosk` | Done | Opened by Owner, Manager, and Receptionist, not the client login | Reference plus last 4 phone digits. Offline alert. |
| Kiosk forms (KSK-02) | `/kiosk/forms` | Done | No QR code | Sign, then reset. |
| SaaS overview (ADM-01) | `/admin` | Done | Incidents are past-due subscriptions and Connect accounts that need attention | Platform admin. |
| Tenant detail (ADM-02) | `/admin/tenants/[id]` | Done | — | Plan, support access request, suspend. |
| Feature flags (ADM-03) | `/admin/flags` | Done | Flags hide Loyalty and Reports export | Platform admin. |
| Provider health (ADM-04) | `/admin/monitoring` | Done | — | Webhooks, notifications, costs. |
| Business identity (SET-01) | `/settings/identity` | Done | — | Owner. |
| Branches and hours (SET-02) | `/settings/branches` | Done | — | Owner and Manager. |
| Staff / roles (SET-03) | `/settings/team` | Partial | No shifts or leave screens | Invite, revoke, role overrides. |
| Notifications (SET-04) | `/settings/notifications` | Done | — | Templates, events, test send. |
| Custom email domain (SET-05) | `/settings/domain` | Partial | DNS check is mocked | Instructions and a verify action. |
| Policies and consent (SET-06) | `/settings/policies` | Done | Fee and window are sample values | Owner. |
| Payment and tax (SET-07) | `/settings/payments`, `/tax` | Partial | Dual-control flag is not edited here | It is stored on the organization. Harbor is on, Northline is off. |
| Integrations (SET-08) | `/settings/integrations` | Partial | No live provider | Connect and disconnect update the mock record. |
| Plan / usage (SET-09) | `/settings/plan` | Done | — | Quotas and the subscription link. Owner. |
| Business reporting (RPT-01) | `/reports` | Partial | Manager can open `/reports` but not this tab | FRD 2.24 names Owner and Finance. Owner and Finance see the business totals. |
| Artist performance (RPT-02) | `/reports` | Partial | Finance does not see this tab. Manager does, without money | Blueprint names Manager. FRD 2.24 names Owner and Finance for the business report. |
| Client funnel (RPT-03) | `/reports` | Done | — | Owner only. |

## FRD section 2

FRD IDs do not match the Blueprint. The route is the one in the app.

| Screen | Route | Status | What differs | Reason |
|---|---|---|---|---|
| Login (AUTH-01) | `/login` | Done | Remember device stores the email in the tab | Matches FRD 2.1. SSO is not in this section. |
| Sign up (AUTH-02) | `/signup` | Partial | Google login is not built | FRD marks it future optional. |
| Verify email (AUTH-03) | `/verify-email` | Partial | No change-email | Resend and expiry exist. |
| Forgot/reset password (AUTH-04) | `/forgot-password`, `/reset-password` | Done | — | — |
| 2FA challenge (AUTH-05) | `/two-factor` | Partial | No trust-device control | TOTP and recovery codes. |
| Account / business type (ORG-01) | `/onboarding/ownership` | Done | — | — |
| Business identity (ORG-02) | `/onboarding/identity` | Done | — | — |
| Default branch setup (ORG-03) | `/onboarding/branch` | Done | — | — |
| Choose plan (ORG-04) | `/onboarding/plan` | Partial | Mock checkout | — |
| Studio dashboard (STU-01) | `/dashboard` | Done | — | — |
| Booking calendar (STU-02) | `/calendar` | Done | — | — |
| Booking details (STU-03) | `/calendar/[id]` | Done | — | — |
| Client record (STU-04) | `/clients/[id]` | Partial | No merge | — |
| Invoice builder (STU-05) | `/invoices/[id]` | Partial | HTML preview, not PDF | FRD STU-05 is the invoice builder. Blueprint STU-05 is the client profile. |
| Take payment (STU-06) | `/payments/new` | Done | — | FRD STU-06 is payment. Blueprint STU-06 is the inbox. |
| Tax settings (STU-07) | `/tax` | Done | — | — |
| Inventory (STU-08) | `/inventory` | Done | Owner and Manager | FRD actor is Owner/Staff. |
| Email domain settings (STU-09) | `/settings/domain` | Partial | Mock DNS | — |
| Automation builder (STU-10) | `/marketing` | Done | Manager is treated as admin | FRD actor is Owner/Admin. |
| Portfolio editor (STU-11) | `/portfolio` | Partial | No crop or watermark | Owner and Artist. Blueprint STU-11 is session tracking. |
| Connect Stripe (STU-12) | `/connect` | Done | Mock provider events | — |
| Forms and consent (STU-13) | `/forms` | Done | — | — |
| Project workspace (STU-14) | `/projects/[id]` | Done | — | — |
| Reports (STU-15) | `/reports` | Partial | Manager sees artist performance only | FRD actor is Owner/Finance. |
| Settings hub (STU-16) | `/settings` | Partial | Language is English (United States) only. No revert-unsaved control | — |
| Public profile (PUB-01) | `/public/studios/[slug]` | Partial | In-app not-found, not HTTP 404 | — |
| Booking flow (PUB-02) | `/public/studios/[slug]/book` | Done | — | — |
| Client portal (CLI-01) | `/portal/appointments` | Done | — | — |
| Check-in kiosk (KIO-01) | `/kiosk` | Done | Staff roles, not the client account | — |
| Platform admin (ADM-01) | `/admin` | Done | One platform admin role | — |
| Stripe account queue (ADM-02) | `/admin/connect` | Done | Same platform admin. No separate platform finance role | FRD actor is platform finance admin. |

## FRD appendix screens

| Screen | Route | Status | What differs | Reason |
|---|---|---|---|---|
| Login (AUTH-01 appendix) | `/login` | Partial | No SSO buttons | Appendix A adds Google and Microsoft. |
| Signup (AUTH-02 appendix) | `/signup` | Partial | No SSO signup | — |
| Email verification (AUTH-03 appendix) | `/verify-email` | Partial | No edit-email | — |
| Reset password (AUTH-04 appendix) | `/reset-password` | Done | — | — |
| 2FA (AUTH-05 appendix) | `/two-factor` | Partial | No trust-device option | — |
| Organization selector (AUTH-06 appendix) | `/workspaces` | Done | — | — |
| Owner type through setup completion (SETUP-01–08) | `/onboarding/*` | Partial | SETUP-06 and SETUP-07 as in the Blueprint table | The other setup steps are Done. |
| Service list (CAT-01 appendix) | `/services` | Partial | No bulk actions | — |
| Service create/edit (CAT-02 appendix) | `/services/[id]` | Partial | Local audit only | — |
| Pricing and add-ons (CAT-03 appendix) | `/services/[id]` | Done | — | — |
| Schedule eligibility (CAT-04 appendix) | `/services/[id]` | Done | — | — |
| Public service preview (CAT-05 appendix) | `/profile` | Partial | No standalone preview | — |
| Service archive / history (CAT-06 appendix) | `/services` | Partial | No linked-revenue history | — |
| Calendar (BKG-01) | `/calendar` | Done | — | — |
| Booking editor (BKG-02) | `/calendar` | Done | — | The booking form is the editor. |
| Walk-in intake (BKG-03) | `/reception` | Done | — | — |
| Client profile (CRM-01) | `/clients/[id]` | Partial | No merge | Export is a browser JSON download. |
| Invoice builder (FIN-01 appendix) | `/invoices/[id]` | Partial | No PDF, no tipping field | — |
| Take payment (FIN-02 appendix) | `/payments/new` | Done | — | — |
| Tax settings (FIN-03 appendix) | `/tax` | Done | — | — |
| Stripe Connect (FIN-04 appendix) | `/connect` | Done | Mock | — |
| Subscription billing (FIN-05 appendix) | `/subscription` | Done | Mock dunning | — |
| Public studio page (WEB-01 appendix) | `/public/studios/[slug]` | Partial | No reviews | — |
| Booking embed generator (WEB-02 appendix) | `/embed` | Done | — | — |
| Aftercare portal (CARE-01) | `/portal/aftercare` | Partial | No follow-up scheduler beyond the existing booking link | — |
| Branding and email (SET-01 appendix) | `/settings/identity`, `/settings/domain` | Partial | Domain verify is mocked | — |
| Notification automation (NOT-01) | `/marketing`, `/settings/notifications` | Partial | No quiet hours or bounce log | Consent stops a marketing rule. |
| Inventory register (INV-01) | `/inventory` | Done | — | — |

## SRS modules

Each module has three functional requirements. "Built" means the frontend mock covers the requirement. "Partial" means the screen exists and a named part does not. "Deferred" means backend-only or waiting on a client decision.

| Module | FR-01 | FR-02 | FR-03 |
|---|---|---|---|
| IAM | Partial. SSO is not built | Partial. Change-email and trust-device are not built | Built. Lock, generic login error, one-use reset |
| ORG | Built | Built | Built. Branch quota blocks a plan that is too small |
| SET | Built | Partial. English (United States) only | Built |
| STA | Partial. No shifts or leave | Partial. Those two screens are absent | Built. Seat limit and pending invite |
| CAT | Built | Partial. No bulk actions or image crop | Built. Buffer, notice, archive |
| WEB | Partial. No testimonials | Built | Partial. Unknown slug is not an HTTP 404 |
| LEAD | Built | Built | Partial. Unanswered-inquiry reminders are not sent |
| BKG | Built | Built | Built. Conflicts, notice, and the 10-minute hold |
| CRM | Partial. No merge or similar-name check | Built | Built. Export is local JSON |
| PRJ | Built | Built | Partial. No budget-overrun check |
| DSN | Built | Partial. No crop or watermark | Built. Client approve permission exists |
| FRM | Built | Built | Built. Revoke, 365-day expiry, guardian under 18 |
| OPS | Built | Built | Partial. Missed check-in reminders are deferred |
| INV | Built | Partial. No PDF | Built. Issued invoices stay immutable |
| PAY | Built | Built | Built. Pending bank is not settled. No customer credit |
| CON | Built as a mock | Built | Built. Requirements, reject, suspend, disconnect |
| SUB | Built as a mock | Built | Built. Downgrade blocked when seats or branches exceed the plan |
| FIN | Built | Built | Built |
| STK | Built | Built | Built. Recalled lots cannot be consumed |
| INS | Built | Built | Built. 60-day reminder list |
| LOY | Built | Built | Built. No stacking gift card and promotion |
| AFT | Partial. Reminder channels are not configurable | Built | Built. Opt-out skips reminders |
| NOT | Partial. Missed check-in reminders are absent | Built | Built |
| MAIL | Partial. DNS is mocked | Built | Built. Unverified domain is not used as From |
| AUT | Built | Built | Built. Cancel suppresses the reminder. Missing consent blocks a marketing rule |
| MKT | Deferred. Client decision | Deferred. No campaigns, segment builder, or review requests | Deferred |
| ANL | Partial. Role split differs between Blueprint and FRD | Built | Built. Pending stays separate from verified |
| INT | Partial. Webhooks are mock events | Built | Built |
| ADM | Built | Built | Built. Support access does not open studio screens |
| GOV | Partial. Audit rows stay in the browser | Built | Partial. Client export is not an expiring server file |
| LOC | Partial. One locale | Built | Built |
| SUP | Built as mock incidents | Built | Built |

## Role mismatches

Checked against the Blueprint audience column and FRD section 5.

- Inquiries (Blueprint STU-06) names Reception/artist. The artist role has no `studio.inquiries` grant, so an artist cannot open `/inquiries`. Owner, Manager, and Receptionist can.
- Invoices (Blueprint FIN-01) names Finance. Owner and Manager also have `studio.invoices`.
- Inventory (Blueprint FIN-08) names Staff. Only Owner and Manager have `studio.inventory`.
- Kiosk (Blueprint KSK-01) names Client. The client role does not have `kiosk.use`. Owner, Manager, and Receptionist do. The kiosk is a staff station.
- Reports (Blueprint RPT-02) names Manager. FRD 2.24 names Owner/Finance. The app lets a Manager open `/reports` for artist performance without money, and Finance sees the business report only. A Receptionist has no Reports nav item, but the route guard still lets that role open `/reports` and hides the money.
- Session tracking (`/sessions/[id]`) is not a nav item, so the route guard does not check a permission. Any signed-in studio role that knows the URL can open it.
- Automation (FRD 2.19) names Owner/Admin. Manager has `studio.marketing` and can edit rules. That treats Manager as admin.
- Stripe account queue (FRD 2.31) and plan catalog (FRD section 5) name a platform finance admin. The app has one platform admin role for every admin screen.
- Export private client records (FRD section 5) asks for an audited, limited, expiring file. The app downloads JSON in the browser.
- Verify bank (FRD section 5) is enforced when dual control is on. The flag cannot be edited on the payment settings screen.
