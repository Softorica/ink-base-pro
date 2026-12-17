# Test results

Full suite on 17 December 2026. Production build, desktop project and the 360px project, 4 workers.

Total: 259 passed, 0 failed, 0 skipped, 0 flaky. Duration 17.9 minutes.

## a11y.spec.ts

- Keyboard (NFR): skip link and Escape return focus (desktop): passed
- Accessibility (NFR): public routes have no serious or critical issues (desktop): passed
- Accessibility (NFR): studio routes 1 have no serious or critical issues (desktop): passed
- Accessibility (NFR): studio routes 2 have no serious or critical issues (desktop): passed
- Accessibility (NFR): studio routes 3 have no serious or critical issues (desktop): passed
- Accessibility (NFR): studio routes 4 have no serious or critical issues (desktop): passed
- Accessibility (NFR): studio routes 5 have no serious or critical issues (desktop): passed
- Accessibility (NFR): studio routes 6 have no serious or critical issues (desktop): passed
- Accessibility (NFR): studio routes 7 have no serious or critical issues (desktop): passed
- Accessibility (NFR): studio routes 8 have no serious or critical issues (desktop): passed
- Accessibility (NFR): studio routes 9 have no serious or critical issues (desktop): passed
- Accessibility (NFR): studio routes 10 have no serious or critical issues (desktop): passed
- Accessibility (NFR): studio routes 11 have no serious or critical issues (desktop): passed
- Accessibility (NFR): portal routes have no serious or critical issues (desktop): passed
- Accessibility (NFR): kiosk routes have no serious or critical issues (desktop): passed
- Accessibility (NFR): admin routes have no serious or critical issues (desktop): passed

## admin-ops.spec.ts

- Feature flags (ADM-03): a flag change needs a reason and hides Loyalty (desktop): passed
- Provider health (ADM-04): a failed webhook can be investigated (desktop): passed
- Support center (SUP): a ticket reply and status change are saved (desktop): passed
- Audit explorer (GOV): a studio refund appears in the audit explorer (desktop): passed
- Audit explorer (GOV): a cross-studio URL is denied and audited (desktop): passed
- Audit explorer (GOV): a data request can be approved and completed (desktop): passed
- Audit explorer (GOV): a studio owner opening audit is denied (desktop): passed

## admin.spec.ts

- SaaS overview (ADM-01): platform admin sees tenants and no client names (desktop): passed
- Tenant detail (ADM-02): suspending needs a reason, writes an audit entry, and the owner sees the banner (desktop): passed
- Tenant detail (ADM-02): an entitlement change needs a reason (desktop): passed
- SaaS overview (ADM-01): a plan edit in admin plans shows on pricing (desktop): passed
- Stripe account queue (FRD ADM-02): approving a request does not enable the studio (desktop): passed
- Stripe account queue (FRD ADM-02): a remediation message reaches the studio owner (desktop): passed
- SaaS overview (ADM-01): a studio owner opening admin is denied (desktop): passed

## auth.spec.ts

- TC-IAM-002/020: empty login shows only required errors (desktop): passed
- TC-IAM-014: a wrong password shows one generic error (desktop): passed
- TC-IAM-001/021: maya signs in to the solo dashboard (desktop): passed
- TC-IAM-035/036/037: jordan completes the authenticator (desktop): passed
- TC-IAM-018: a recovery code works once (desktop): passed
- TC-IAM-036: five wrong authenticator codes are throttled (desktop): passed
- TC-IAM-003: locked and blocked accounts get distinct safe messages (desktop): passed
- TC-IAM-024: signup validation stays on the field and hides duplicate emails (desktop): passed
- TC-IAM-025: tester1 signup opens verify email (desktop): passed
- TC-IAM-028: resend waits 60 seconds and stops after three messages (desktop): passed
- TC-IAM-027/029: the mailbox verification link succeeds (desktop): passed
- TC-IAM-015/034: expired and used verify and reset tokens stay distinct (desktop): passed
- TC-IAM-031/032/033: forgot password confirms either address and a valid reset can sign in (desktop): passed
- TC-IAM-013: double submit on login and signup sends one request (desktop): passed
- TC-IAM-012: every auth page has a way back (desktop): passed
- TC-IAM-006..009, 022, 026, 030, 034, 038: slow shows loading and error shows retry (desktop): passed

## calendar.spec.ts

- STU-02: create a booking on an open slot (desktop): passed
- STU-02: a double booking is rejected (desktop): passed
- STU-02: a conflicting reschedule rolls back (desktop): passed
- STU-03: confirm and cancel a booking (desktop): passed
- STU-03: a role without calendar access is denied (desktop): passed
- STU-02: day view shows a lane for each Harbor artist (desktop): passed
- STU-02: a closed day cannot be booked from the grid (desktop): passed
- STU-02: status and station filters narrow the events (desktop): passed
- STU-03: a no-show is recorded in history (desktop): passed
- STU-02: filters persist after leaving the calendar (desktop): passed
- STU-02: a waitlist offer prefills the booking form (desktop): passed
- STU-02: a waitlist entry can become a booking (desktop): passed

## clients.spec.ts

- Client directory (STU-04): search and tag filter (desktop): passed
- Client directory (STU-04): another organization client is never listed (desktop): passed
- Client record (STU-05 / FRD STU-04): create client validation (desktop): passed
- Client record (STU-05 / FRD STU-04): profile edit persists after reload (desktop): passed
- Client record (STU-05 / FRD STU-04): outreach needs consent (desktop): passed
- Client record (STU-05 / FRD STU-04): Export is visible to the owner and hidden from the manager (desktop): passed

## connect-subscription.spec.ts

- Stripe Connect (FIN-11 / FRD STU-12): owner completes the wizard and card tender is enabled (desktop): passed
- Stripe Connect (FIN-11 / FRD STU-12): pending and requirements pending states render (desktop): passed
- Stripe Connect (FIN-11 / FRD STU-12): a manager cannot open Connect (desktop): passed
- Stripe Connect (FIN-11 / FRD STU-12): disabling a tender hides it in Collect payment (desktop): passed
- SaaS subscription (FIN-12): a downgrade below usage is blocked (desktop): passed
- SaaS subscription (FIN-12): a plan activates only after the verified event (desktop): passed
- SaaS subscription (FIN-12): billing history lists platform invoices separate from studio invoices (desktop): passed

## dashboard.spec.ts

- STU-01: Monday shows metrics, open tasks, and the timeline (desktop): passed
- STU-01: a date with no appointments is empty (desktop): passed
- STU-01: an artist sees only their own schedule (desktop): passed
- STU-01: a business owner sees branch comparison (desktop): passed
- STU-01: a failed load offers a retry (desktop): passed

## finance-ops.spec.ts

- Expenses (FIN-06): validation, totals, and CSV export (desktop): passed
- Commissions (FIN-07): a statement equals the seeded completed bookings and payments (desktop): passed
- Commissions (FIN-07): approving a statement locks it (desktop): passed
- Commissions (FIN-07): an artist sees only their own statement (desktop): passed
- Insurance records (FIN-09): a policy near expiry shows in reminders (desktop): passed
- Day close (SRS FIN): a closed day cannot be edited and a cash difference needs a reason (desktop): passed

## forms.spec.ts

- Forms and consent (STU-10 / FRD STU-13): publish creates version 1 and an edit creates version 2 (desktop): passed
- Forms and consent (STU-10 / FRD STU-13): issue form puts a link in the mock mailbox (desktop): passed
- Forms and consent (STU-10 / FRD STU-13): signing without mandatory fields or signature is rejected (desktop): passed
- Forms and consent (STU-10 / FRD STU-13): a signed form shows its template version and has no edit action (desktop): passed
- Forms and consent (STU-10 / FRD STU-13): a republished template marks the old form Outdated (desktop): passed
- Forms and consent (STU-10 / FRD STU-13): under-18 requires guardian fields (desktop): passed

## inquiries.spec.ts

- Inquiry form (UC-04): missing consent is rejected (desktop): passed
- Inquiry form (UC-04): honeypot spam is rejected (desktop): passed
- Inquiry form (UC-04): valid inquiry appears in the pipeline with its source (desktop): passed
- Inbox (STU-06): moving a lead between stages (desktop): passed
- Inbox (STU-06): Convert to client creates one client (desktop): passed
- Inbox (STU-06): Offer consultation prefills a booking (desktop): passed
- Inbox (STU-06): Artist is denied (desktop): passed

## inventory-loyalty.spec.ts

- Inventory (FIN-08 / FRD STU-08): receive then consume updates stock and writes a movement (desktop): passed
- Inventory (FIN-08 / FRD STU-08): negative stock is blocked (desktop): passed
- Inventory (FIN-08 / FRD STU-08): an expired lot cannot be used in a session (desktop): passed
- Inventory (FIN-08 / FRD STU-08): the reorder alert appears (desktop): passed
- Loyalty / gift cards (FIN-10): gift card redeem reduces the balance and a second redeem over the balance is rejected (desktop): passed
- Loyalty / gift cards (FIN-10): expired promotional credit is rejected (desktop): passed
- Loyalty / gift cards (FIN-10): gift card used as a tender in Collect payment (desktop): passed

## invoices.spec.ts

- Invoices (FIN-01): search and status filter the list (desktop): passed
- Invoice editor (FIN-02 / FRD STU-05): create from a booking snapshots tax and totals (desktop): passed
- Invoice editor (FIN-02 / FRD STU-05): negative quantity is rejected (desktop): passed
- Invoice editor (FIN-02 / FRD STU-05): issued invoice has no edit action and a sequential number (desktop): passed
- Invoice editor (FIN-02 / FRD STU-05): convert accepted quote to invoice (desktop): passed
- Invoices (FIN-01): Receptionist cannot open Invoices (desktop): passed

## kiosk.spec.ts

- Kiosk check-in (KSK-01): correct reference plus last 4 digits finds only that visit (desktop): passed
- Kiosk check-in (KSK-01): a wrong code is throttled with a generic message (desktop): passed
- Kiosk check-in (KSK-01): another client's details are never shown (desktop): passed
- Kiosk forms (KSK-02): signing an outdated form lets the check-in complete and the visit appears in reception (desktop): passed
- Kiosk forms (KSK-02): data is cleared after Done and after idle (desktop): passed

## marketing.spec.ts

- M1: home shows the hero and lifecycle without fake proof (desktop): passed
- M2: home calls to action open signup and sign in (desktop): passed
- M3: pricing shows plans, comparison, FAQ, and fees without payment fields (desktop): passed
- M4: choose plan opens signup with that plan (desktop): passed
- M5: terms and privacy say legal text is pending approval (desktop): passed
- M6: landing and pricing work in dark and light (desktop): passed

## onboarding.spec.ts

- TC-ORG-016/017: a blank studio name is blocked (desktop): passed
- TC-ORG-018: an individual owner continues without LLC proof (desktop): passed
- TC-ORG-021: identity rejects a bad email, website, state, and ZIP (desktop): passed
- TC-ORG-020/022: valid business details continue (desktop): passed
- TC-ORG-025 and TC-ORG-012: hours and duplicate branch names are rejected (desktop): passed
- TC-ORG-026: an individual owner can add East Side (desktop): passed
- SETUP-04: a priced service is accepted and bad deposits are rejected (desktop): passed
- SETUP-05: a duplicate invite is rejected and skip continues (desktop): passed
- TC-SUB-016: Solo rejects two branches (desktop): passed
- TC-SUB-015: a normal Multi-branch trial stays inactive until the webhook (desktop): passed
- TC-SUB-018: slow checkout is pending and error checkout fails (desktop): passed
- SETUP-07: the profile preview names the studio and says booking is not live (desktop): passed
- TC-ORG-001/006: finish opens Lane Ink, reload keeps it, and a finished user leaves onboarding (desktop): passed
- TC-ORG-001: reload mid-wizard keeps the draft (desktop): passed
- TC-ORG-003/015: a finished user who opens onboarding returns to the dashboard (desktop): passed
- TC-ORG-006: an error scenario makes save fail with a retry (desktop): passed
- TC-ORG-001: reset mock data signs out and removes Lane Ink (desktop): passed

## payments.spec.ts

- Collect payment (FIN-03 / FRD STU-06): cash gives an immediate receipt (desktop): passed
- Collect payment (FIN-03 / FRD STU-06): bank transfer stays Pending under Harbor dual control until a different Finance user verifies (desktop): passed
- Collect payment (FIN-03 / FRD STU-06): Northline can self-verify a bank transfer when dual control is off (desktop): passed
- Collect payment (FIN-03 / FRD STU-06): duplicate bank reference is rejected (desktop): passed
- Collect payment (FIN-03 / FRD STU-06): split cash plus card updates the balance (desktop): passed
- Collect payment (FIN-03 / FRD STU-06): overpayment is rejected (desktop): passed
- Collect payment (FIN-03 / FRD STU-06): card is disabled for Northline (desktop): passed
- Collect payment (FIN-03 / FRD STU-06): slow scenario shows pending and error shows failed (desktop): passed

## polish.spec.ts

- Booking rules (SRS BKG): buffers and notice remove slots from public booking (desktop): passed
- Booking rules (SRS BKG): a DST-crossing booking keeps its local time (desktop): passed
- Booking rules (SRS BKG): overlapping sessions are blocked (desktop): passed
- Solo dashboard (PRD): the solo dashboard shows the lightweight layout (desktop): passed
- Setup checklist (PRD): the checklist item turns done after the real action (desktop): passed

## portal-care.spec.ts

- Client consent (CLI-02): the client signs a pending form and it shows the version (desktop): passed
- Client consent (CLI-02): a signed form has no edit action (desktop): passed
- Client consent (CLI-02): an outdated form needs re-sign (desktop): passed
- Aftercare timeline (CLI-03): finishing a session assigns the aftercare plan (desktop): passed
- Aftercare timeline (CLI-03): journal entry saved (desktop): passed
- Aftercare timeline (CLI-03): photo upload hidden when not opted in (desktop): passed
- Aftercare timeline (CLI-03): touch-up request creates an inquiry visible to staff (desktop): passed
- Aftercare timeline (CLI-03): a client cannot see another client's care data (desktop): passed

## portal.spec.ts

- Client portal (CLI-01): the client sees only their own bookings and invoices (desktop): passed
- Client portal (CLI-01): another client's booking URL is denied (desktop): passed
- Client portal (CLI-01): a studio screen is denied (desktop): passed
- Client portal (CLI-01): cancel inside the policy window shows the fee and works (desktop): passed
- Client portal (CLI-01): approving a stale design version is rejected (desktop): passed
- Client portal (CLI-01): a private design is not visible (desktop): passed
- Client portal (CLI-01): paying a deposit follows the pending, success, and failed scenarios (desktop): passed
- Client portal (CLI-01): receipt download opens (desktop): passed

## projects.spec.ts

- Project workspace (STU-07 / FRD STU-14): create project (desktop): passed
- Project workspace (STU-07 / FRD STU-14): add a session (desktop): passed
- Project workspace (STU-07 / FRD STU-14): reschedule the booking keeps the project history (desktop): passed
- Design approval (STU-08): new version then stale approval rejected (desktop): passed
- Design approval (STU-08): latest approval recorded with hash and timestamp (desktop): passed
- Design approval (STU-08): private design not in the shared list (desktop): passed
- Project workspace (STU-07 / FRD STU-14): client profile Projects tab shows the project (desktop): passed

## public-booking.spec.ts

- PUB-01: a guest holds a slot and an expired hold is rejected (desktop): passed
- PUB-02: card payment is pending, confirmed, or failed with the mock scenario (desktop): passed
- PUB-02: a bank transfer stays pending (desktop): passed
- PUB-02: a confirmed booking appears on the studio calendar (desktop): passed
- PUB-02: cancelling a confirmed booking frees the slot (desktop): passed

## public-site.spec.ts

- WEB-02: an invalid origin is rejected and valid code is copied (desktop): passed
- WEB-02: the live preview uses the public studio (desktop): passed
- WEB-02: an artist cannot open the embed generator (desktop): passed
- WEB-03: a published studio renders without login (desktop): passed
- WEB-03: an unpublished or unknown slug is not found (desktop): passed

## pwa.spec.ts

- PWA (Architecture): the manifest and service worker are registered (desktop): passed
- PWA (Architecture): the kiosk shows offline and recovers (desktop): passed

## reception.spec.ts

- Reception queue (STU-09): check in moves the arrival to Checked-in (desktop): passed
- Session tracking (STU-11 Blueprint): starting without a station or without valid consent is blocked (desktop): passed
- Session tracking (STU-11 Blueprint): a full start-pause-finish completes the booking and advances project progress (desktop): passed
- Reception queue (STU-09): walk-in creates a booking and client (desktop): passed

## reconciliation.spec.ts

- Refunds and reconciliation (FIN-05): partial refund of a split-tender invoice allocates correctly and sets Partially refunded (desktop): passed
- Refunds and reconciliation (FIN-05): a refund cannot exceed what was paid (desktop): passed
- Refunds and reconciliation (FIN-05): a credit note is linked and immutable (desktop): passed
- Refunds and reconciliation (FIN-05): matching a statement line verifies a pending bank payment (desktop): passed
- Refunds and reconciliation (FIN-05): Receptionist denied (desktop): passed

## reports-automation.spec.ts

- Business reporting (RPT-01): the report totals match the seeded payments and bookings (desktop): passed
- Business reporting (RPT-01): pending bank transfers stay separate and export hides when the flag is off (desktop): passed
- Artist performance (RPT-02): an artist sees only their own numbers and a receptionist sees no financial report (desktop): passed
- Client funnel (RPT-03): inquiry to booking conversion is shown for the owner (desktop): passed
- Automation builder (FRD STU-10): a test lands in the mailbox and a marketing rule needs consent (desktop): passed
- Automation builder (FRD STU-10): cancelling a booking suppresses its reminder and pause stops executions (desktop): passed

## responsive.spec.ts

- NFR-W01: public pages 1 do not scroll sideways (mobile): passed
- NFR-W01: public pages 2 do not scroll sideways (mobile): passed
- NFR-W01: signed-in pages 1 do not scroll sideways (mobile): passed
- NFR-W01: signed-in pages 2 do not scroll sideways (mobile): passed
- NFR-W01: signed-in pages 3 do not scroll sideways (mobile): passed
- NFR-W01: signed-in pages 4 do not scroll sideways (mobile): passed
- NFR-W01: signed-in pages 5 do not scroll sideways (mobile): passed
- NFR-W01: signed-in pages 6 do not scroll sideways (mobile): passed
- NFR-W01: signed-in pages 7 do not scroll sideways (mobile): passed
- NFR-W01: signed-in pages 8 do not scroll sideways (mobile): passed
- NFR-W01: signed-in pages 9 do not scroll sideways (mobile): passed

## services.spec.ts

- CAT-01: create and publish a custom service (desktop): passed
- CAT-02: a deposit above the price is rejected (desktop): passed
- CAT-03: an add-on is saved with price, time, and eligibility (desktop): passed
- CAT-06: archive warns about future bookings (desktop): passed
- CAT-03: an add-on can be edited and removed (desktop): passed
- CAT-06: a restored service returns as a draft (desktop): passed
- CAT-01: duplicate copies the service as a draft (desktop): passed
- CAT-01: a role without catalog access is denied (desktop): passed

## settings-core.spec.ts

- Settings hub (FRD STU-16): the owner sees every area and a receptionist is denied (desktop): passed
- Settings hub (FRD STU-16): a manager sees branches and notifications, and finance sees payment and tax (desktop): passed
- Business identity (SET-01): a save survives reload and writes an audit entry (desktop): passed
- Business identity (SET-01): unsaved changes warn before leaving (desktop): passed
- Branches and hours (SET-02): adding a branch beyond the plan quota shows an Upgrade link (desktop): passed
- Branches and hours (SET-02): an invalid timezone is rejected (desktop): passed
- Branches and hours (SET-02): a closure removes those slots from public booking (desktop): passed
- Branches and hours (SET-02): chosen staff and services become bookable at the new branch (desktop): passed
- Branches and hours (SET-02): a closure shades the calendar and marks the day Closed (desktop): passed
- Branches and hours (SET-02): a disabled branch disappears from the calendar lanes (desktop): passed

## settings-policies.spec.ts

- Notifications (SET-04): a published template changes the next mock email (desktop): passed
- Notifications (SET-04): a transactional message ignores the marketing opt-out (desktop): passed
- Custom email domain (SET-05 / FRD STU-09): an unverified domain uses the fallback sender and a verified one uses the custom From (desktop): passed
- Custom email domain (SET-05 / FRD STU-09): a bounced test falls back and a manager cannot edit the domain (desktop): passed
- Policies and consent (SET-06): editing the cancellation window changes the client portal (desktop): passed
- Policies and consent (SET-06): the dual-control flag edit is audited and a delete keeps financial records (desktop): passed
- Integrations (SET-08): an API key is shown only once (desktop): passed

## studio-profile.spec.ts

- CAT-04: an ineligible artist is not offered (desktop): passed
- CAT-05: preview and publish a service (desktop): passed
- WEB-01: a duplicate slug is rejected and a valid slug publishes (desktop): passed
- STU-11: an artist edits the portfolio and cannot open services or profile (desktop): passed
- STU-11: add and reorder a portfolio item (desktop): passed

## tax-quotes.spec.ts

- Tax settings (FIN-04 / FRD STU-07): overlapping rate is rejected (desktop): passed
- Tax settings (FIN-04 / FRD STU-07): published version is immutable (desktop): passed
- Quote builder (CAT surface): a quote total uses the tax profile and discount correctly (desktop): passed
- Quote builder (CAT surface): a quote from an inquiry is prefilled (desktop): passed
- Tax settings (FIN-04 / FRD STU-07): Receptionist cannot open Tax settings (desktop): passed

## team-security.spec.ts

- Staff and roles (SET-03): the owner invites an artist who accepts from the mailbox and sees only the artist nav (desktop): passed
- Staff and roles (SET-03): an invite beyond the seat quota is blocked (desktop): passed
- Staff and roles (SET-03): a role edit changes the signed-in artist nav and the last owner cannot be demoted (desktop): passed
- Staff and roles (SET-03): approved leave removes that artist's public slots and a manager cannot open roles (desktop): passed
- Account security (IAM): enrollment makes the next login ask for the code and other sessions can be signed out (desktop): passed

## workspace.spec.ts

- W1: a signed-out visit returns to the requested page after sign-in (desktop): passed
- W2: casey sees exactly two memberships (desktop): passed
- W3/TC-IAM-003,017: Harbor Artist cannot open invoices (desktop): passed
- W4: switch workspace opens the Northline owner navigation (desktop): passed
- W5: riley opens the dashboard on Capitol Hill (desktop): passed
- W6: a signed-in visit to login goes home (desktop): passed
- W7: sign out stays signed out when the browser goes back (desktop): passed
- W8: an expired session returns to login and keeps the next page (desktop): passed
- W9: quinn reaches the finance navigation after the authenticator (desktop): passed
