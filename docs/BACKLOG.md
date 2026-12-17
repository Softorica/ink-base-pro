# Backlog

Deferred work that is outside the current frontend phase.

| Item | Phase |
|---|---|
| Missed check-in reminders | Notifications |
| Testimonials. The docs do not define Reviews. | Needs a client decision |
| Audit entries | Backend phase |
| HTTP 404 for an unknown public slug | Backend phase |
| Older files over 200 lines: `src/schemas/onboarding.ts`, `src/mocks/auth/state.ts` | Final cleanup |

## Assumptions

- Needs client decision: Campaigns, Segment builder, Review requests, and testimonials have no Blueprint screen, so they are not built.
- A new service uses the studio default deposit percent from payment settings when the service does not set its own deposit.
- A new branch with no artist and service selected is kept off public booking by ineligible cells in the existing eligibility matrix.
- The owner role always keeps dashboard, settings, identity, branch management, and subscription. Approved commission statements keep the rate they were approved with; open statements read the artist’s current rate.
- Client directory pages show 10 people at a time.
- A segment is a saved search and tag filter for one organization.
- Preferences are one text field. Photo permission and outreach stay off unless the matching consent checkbox is checked.
- Archived clients stay in the organization and are hidden from the directory and the booking client list until the archived filter is on.
- Artists with `studio.clients` see every client in the organization. The docs do not limit that list to the artist’s own bookings.
- Similar-name detection is not implemented. The docs do not define how similar a name must be. An email already used in the organization is rejected.
- The client Finance tab lists that client's invoices. Payments stay in the next finance step.
- Export downloads the client JSON in the browser. It is not an expiring server file. Audit entries stay in the backend backlog.
- Lead stages are New, Contacted, Consultation offered, Quoted, Booked, and Lost. The docs do not enumerate them.
- An inquiry accepts at most 5 reference files, 10 MB each. The browser stores the file name and size only.
- Spam is a hidden Company field, or more than 3 inquiries from the same email in one hour.
- Consent on an inquiry is permission to be contacted about that request. It does not turn on marketing outreach.
- A second inquiry with the same email stays a separate lead. Convert to client reuses the matching email.
- The quote on a lead is a proposal. Open quote builder starts a quote from that proposal.
- 8.00% is the documented example rate. It is not a claim of the legal Texas or Washington rate.
- An exemption does not conflict with a sales-tax rate on the same jurisdiction. Overlap is checked when a version is published. Drafts may overlap. Archive stops a published rate. Profiles are organization-wide.
- Session-based pricing is a price-rule kind. It does not replace estimate, free, or quote-only catalog modes.
- Later Finance navigation items are added when those screens exist.
- Invoice preview is an HTML print view. A PDF file is later work. An issued invoice is corrected only by an issued credit note.
- Tax is rounded once for each tax profile on the combined taxable base. The difference from rounding each line is shown as Rounding.
- A verified booking deposit credits the snapshotted depositAmountCents. Pending, initiated, and failed payments do not reduce the amount due. Only Verified/Paid does.
- Overpayment is rejected. This phase does not store a customer credit.
- Posted ledger lines are append-only. A refund appends a reversing line and splits the amount across the original tenders in proportion to what each tender still has left. The tax portion of that refund is the same proportion of the invoice tax.
- Dual control for bank verification is the organization flag dualControlBankVerification. Harbor and Co. is on. Northline Ink is off, and it has no Finance user, so the owner may verify their own transfer. The Settings screen will edit the flag later.
- A missing reconciliation role is denied. A provider event that arrives again is stale. Card checkout is confirmed only by the mock verified-payment event. Stripe Connect setup is a later screen. Harbor is enabled and Northline is not connected.
- Invoice numbers are sequential per studio, INV-1001 and up. Draft and void stay as stored. Issued, partially paid, paid, and overdue follow the due date and verified payments.
- Unanswered-inquiry reminders are not implemented.
- The studio is closed when every branch is outside its hours. The inquiry is still stored, and the form shows the hours.
- The public form loads services, artists, and hours with GET /public/studios/{slug}/inquiries.
- Project statuses are Planning, In progress, Awaiting client approval, and Approved. The docs do not enumerate them.
- The person who creates a project is the assigned artist.
- A reference image is at most 10 MB. The browser keeps a preview for the current visit and stores the file name and size.
- Client approval is simulated by staff while the client portal is not built. The stored approver is the project client.
- Budget overrun and moving a session to another branch are not checked. Reschedule stays on the same branch, and the docs do not define an overrun limit.
- Owner and Manager can reassign a project artist. The history line stores the actor, the time, the previous artist, and the new artist. An artist sees a project only while it is assigned to them.
- Form fields are short text, long text, yes/no, date, multiple choice, and signature. Publish stores an immutable numbered version.
- A date-of-birth answer under 18 requires guardian name and relationship. That is the only conditional question in this phase.
- An issued form is Outdated when a newer template version is published. The booking then shows Consent outdated, re-sign required.
- Artist has no Forms permission in navigation, so those screens stay closed. Receptionist can issue and capture. Owner and Manager publish templates.
- A signed consent expires 365 days after it is signed, or sooner when expiresAt is set. Revoke stores revokedAt and blocks session start. A signed copy is printed in the browser by authorized staff.
- Reception queue statuses are Expected, Checked-in, In session, Completed, and No-show. `studio.reception` is Owner, Manager, and Receptionist because the docs do not name that permission.
- Starting a session without a station shows No assigned workstation. Missing or outdated consent blocks start. Session materials keep a free-text note, and a tracked lot can be consumed from the same screen. Finishing a session does not require a hygiene checklist.
- Walk-in cash collection opens Collect payment for the new booking. Missed-check-in reminders stay in Notifications.
- The kiosk shell shows "The kiosk is offline." while the browser is offline and clears that alert when the network returns. A precached `/offline.html` is the document fallback. Kiosk lookup uses the booking reference plus the last 4 phone digits. A QR code was not added; the reference is shown on the booking confirmation and in the client portal. Three wrong attempts wait 60 seconds and return one generic message. The kiosk session lasts 5 minutes, resets 15 seconds after Done and after 60 seconds idle, and does not store personal data. An artist cannot start a second session while one of theirs is running or paused, and a station cannot host two of those sessions at once.
- Expense categories are Supplies, Rent, Utilities, Marketing, and Other. A receipt is stored as a file name and size. Expenses and day close are Owner and Finance. Insurance records are Owner and Manager. The revenue report stays with Reports.
- A commission period is the UTC month of the completed booking. The base is verified and partially refunded payments on those bookings, minus the refunded amount. The rate is commissionRateBps on the staff membership. An artist sees only their own statements. Owner and Finance approve and can mark a payout date. Approving locks the stored base and commission.
- Renewal reminders list policies that expire within 60 days. A day close compares counted cash with verified cash payments and cash refunds for that branch and day. A non-zero difference needs a reason, and closing locks the day.
- Inventory is Owner and Manager. Units are whole numbers on lots. Receive, consume, and transfer cannot take stock below zero. Adjust may, and only when a reason is entered. A transfer needs a real destination branch. A purchase order without a supplier is rejected. Reorder shows when on-hand units are at or under the limit. A recalled lot cannot be consumed. Hygiene is a checklist attached to a session id.
- Loyalty is Owner and Manager. Earn is points per dollar on a verified payment when the client already has a wallet. Redeem is cents per point. Gift-card liability is the sum of outstanding card balances. One code is redeemed at a time, so a gift card and a promotion are not stacked on the same payment. A second redemption fails when the balance is too low or the version changed. Expired promotional credit is rejected. A gift-card refund restores that balance. Referral rewards are promotions.
- Connect status changes only when a mock provider event runs. Normal enables charges and payouts, slow returns pending, and error returns requirements pending. Request connection only queues a review record for the later super-admin queue. The stored fields are the connected account id and status. Disconnect is a provider event. A remediation link shows for requirements pending, rejected, suspended, and disconnected.
- Payment settings are Owner only. Cash, bank transfer, and card can each be turned off. Card checkout also requires Connect enabled. Bank transfer shows the studio's instructions. The dual-control flag stays on the organization.
- Aftercare reminder delivery channels arrive in the Settings phase. Reminders are skipped when the client has opted out of outreach.
- A subscription stores the plan price in cents and the currency at creation and again when that subscription's plan changes. Editing the catalog changes the price for new subscriptions and later plan changes. Existing subscribers and their billing history keep the stored snapshot.
- Feature flags gate two studio features: Loyalty hides the Loyalty screen, and Reports export hides the Export action on Reports.
- Request support access records a reason, a duration, and an audit entry. It does not open studio data screens. Open incidents on the platform overview are past-due subscriptions plus Connect accounts that need provider attention. A published plan edit updates that catalog record in place and leaves existing subscription plan ids unchanged. Lightweight tenants carry summary counts only. Provider status changes only through the mock provider event.
- Cancellation window, fee and deposit-retention rules are sample values; the client must approve the real policy. The sample is 48 hours and a USD 25.00 fee, stored once on the organization and used by the client portal and public booking. A visit that has started, finished, or was already cancelled cannot be changed. Inside the window the client sees the fee and any verified deposit that will be kept. The Settings phase edits this later.
- The InkBase subscription is a separate record from studio invoices. A plan change stays inactive until the verified billing event. Slow checkout stays pending. The card challenge is a simulated 3DS step on Manage plan. A downgrade is blocked when branches or seats in use exceed the plan. Platform invoices use PINV numbers and never enter the studio ledger.
- Language preferences offer English (United States) only. More locales need translated messages before they can be selected.
- Reports: Owner sees Business reporting, Artist performance, and Client funnel. Finance sees Business reporting. A Manager can open /reports and sees Artist performance without business totals, because Blueprint RPT-02 names the Manager and FRD 2.24 names Owner/Finance for the business report. Receptionist sees no money. An artist sees only their own row.
- Automation: the artist has no Marketing nav item and cannot create, edit, enable, or pause rules. Owner and Manager keep Marketing. Manager is treated as admin for FRD 2.19.
- Service buffer minutes apply before and after the visit. Minimum notice is stored in hours on the service. Both remove public slots and reject a calendar booking. The same local time is stored through the branch timezone, including across a DST change. The service list moves with the keyboard and pages at 8 rows.
- The cancellation fee on the public confirmation and in the client portal already reads the organization policy (sample USD 25.00).
- A solo studio (individual owner) keeps the business metrics and adds the lightweight links: Today, Requests, Calendar, Clients, Services, and Payments. The setup checklist stays until every item is true in the stores, and each item links to its screen.
- Save, publish, reorder, and consent revoke use one sonner helper. Several older settings and finance actions still show only inline text.
- Dashboard utilization and revenue omit the cancellation-policy sample visits (station Policy) so the clock offset does not change the day totals. Those visits start about 20 hours and 120 hours ahead, then shift in 15-minute steps until they miss the artist's other bookings, and the 20-hour visit stays inside 48 hours. Northline reception arrivals sit on the anchor open day, the same day the dashboard opens, so a closed Sunday still shows them with the scheduled sessions. Harbor arrivals stay on the current Seattle day.
