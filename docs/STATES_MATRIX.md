# UX states

Every screen uses the six states from the PRD. Shared pieces:

- Loading: `LoadingState` via `AdminQuery`, a screen query, or the route `loading.tsx` (`RouteLoading`).
- Empty: `EmptyState` on collections. A form with no list uses its blank fields.
- Success: the screen body after the query resolves.
- Validation: the screen's React Hook Form / Zod field errors, or an `role="alert"` on the form.
- Server error: `ErrorState` via `AdminQuery` or the route `error.tsx` (`RouteError`). Public and onboarding now have both files.
- Permission: `PermissionDenied` from `RouteGuard` or the screen. Guest routes have no role. An unknown studio uses the public not-found state.

| Screen | ID | Route | Loading | Empty | Success | Validation | Server error | Permission |
|---|---|---|---|---|---|---|---|---|
| Marketing landing | MKT-01 | `/` | `(marketing)/loading.tsx` | blank hero | `pricing-page` / home | none (no form) | `(marketing)/error.tsx` | guest |
| Pricing | MKT-02 | `/pricing` | route loading | blank plans | `pricing-page` | none | route error | guest |
| Sign in | AUTH-01 | `/login` | `(auth)/loading.tsx` | blank form | `login-form` | `login-form` | route error | guest |
| Create account | AUTH-02 | `/signup` | route loading | blank form | `signup-form` | `signup-form` | route error | guest |
| Verify email | AUTH-03 | `/verify-email` | route loading | mailbox empty | `verify-email-form` | `verify-email-form` | route error | session |
| Reset password | AUTH-04 | `/reset-password` | route loading | blank form | `reset-password-form` | `reset-password-form` | route error | guest |
| MFA challenge | AUTH-05 | `/two-factor` | route loading | blank code | `two-factor-form` | `two-factor-form` | route error | session |
| Workspace switcher | AUTH-06 | `/workspaces` | route loading | `workspace-picker` | `workspace-picker` | none | route error | session |
| Ownership type | SETUP-01 | `/onboarding` | `(onboarding)/loading.tsx` | blank choice | `step-status` | `step-status` | route error | `SessionGuard` |
| Business details | SETUP-02 | `/onboarding/business` | route loading | blank form | onboarding step | step form | route error | `SessionGuard` |
| Branch creator | SETUP-03 | `/onboarding/branch` | route loading | blank form | onboarding step | step form | route error | `SessionGuard` |
| Custom service setup | SETUP-04 | `/onboarding/service` | route loading | blank form | onboarding step | step form | route error | `SessionGuard` |
| Invite team | SETUP-05 | `/onboarding/team` | route loading | `team-step` | `team-step` | `team-step` | route error | `SessionGuard` |
| Choose plan | SETUP-06 | `/onboarding/plan` | route loading | blank plans | onboarding step | step form | route error | `SessionGuard` |
| Public profile preview | SETUP-07 | `/onboarding/profile` | route loading | blank preview | onboarding step | step form | route error | `SessionGuard` |
| Finish checklist | SETUP-08 | `/onboarding/finish` | route loading | missing steps | `resume` | none | route error | `SessionGuard` |
| Overview | STU-01 | `/dashboard` | `dashboard-screen` | `open-tasks` / checklist | `dashboard-screen` | filter fields | `ErrorState` | `RouteGuard` |
| Calendar | STU-02 | `/calendar` | `calendar-screen` | empty grid | `calendar-screen` | `booking-form` | `AdminQuery` | `RouteGuard` |
| Booking detail | STU-03 | `/calendar/[id]` | `booking-detail` | missing booking | `booking-detail` | action form | `ErrorState` | `RouteGuard` |
| Client directory | STU-04 | `/clients` | `client-directory` | `EmptyState` | `client-directory` | search form | `AdminQuery` | `RouteGuard` |
| Client profile | STU-05 | `/clients/[id]` | `client-profile` | tab empty states | `client-profile` | edit form | `ErrorState` | `RouteGuard` |
| Inbox | STU-06 | `/inquiries` | `inquiry-pipeline` | `EmptyState` | `inquiry-pipeline` | filters | `AdminQuery` | `RouteGuard` |
| Inquiry detail | STU-06 | `/inquiries/[id]` | `inquiry-detail` | missing lead | `inquiry-detail` | convert form | `ErrorState` | `RouteGuard` |
| Project workspace | STU-07 | `/projects` | `project-list` | `EmptyState` | `project-list` | filters | `AdminQuery` | `RouteGuard` |
| Project detail | STU-07 | `/projects/[id]` | `project-workspace` | no references | `project-workspace` | `project-create` | `ErrorState` | `RouteGuard` |
| Design approval | STU-08 | `/projects/[id]` | same as STU-07 | no versions | approval panel | comment form | `ErrorState` | `RouteGuard` |
| Reception queue | STU-09 | `/reception` | `reception-board` | `EmptyState` | `reception-board` | walk-in form | `AdminQuery` | `RouteGuard` |
| Forms and consent | STU-10 | `/forms` | `form-list` | `EmptyState` | `form-list` | `form-editor` | `AdminQuery` | `RouteGuard` |
| Session tracking | STU-11 | `/sessions/[id]` | `session-screen` | no materials | `session-screen` | start alerts | `ErrorState` | `RouteGuard` |
| Services list | CAT-01 | `/services` | `service-list` | `EmptyState` | `service-list` | none | `AdminQuery` | `RouteGuard` |
| Service editor | CAT-02 | `/services/[id]` | `service-editor` | blank draft | `service-editor` | Zod fields | `ErrorState` | `RouteGuard` |
| Add-on editor | CAT-03 | `/services/[id]` | same editor | no add-ons | add-on fields | Zod fields | `ErrorState` | `RouteGuard` |
| Eligibility | CAT-04 | `/services/[id]` | `eligibility-matrix` | empty matrix | matrix | cell form | `ErrorState` | `RouteGuard` |
| Public service preview | CAT-05 | `/profile` | `profile-screen` | unpublished | `profile-screen` | profile form | `AdminQuery` | `RouteGuard` |
| Archive / history | CAT-06 | `/services` | `service-list` | no archived | archived filter | none | `AdminQuery` | `RouteGuard` |
| Studio profile | WEB-01 | `/profile` | `profile-screen` | empty gallery | `profile-screen` | profile form | `AdminQuery` | `RouteGuard` |
| Embed generator | WEB-02 | `/embed` | `embed-screen` | no origins | `embed-screen` | origin field | `AdminQuery` | `RouteGuard` |
| Public portfolio | WEB-03 | `/public/studios/[slug]` | `(public)/loading.tsx` | `studio-missing` | `public-page` | none | `(public)/error.tsx` | guest |
| Public inquiry | WEB-03 | `/public/studios/[slug]/inquire` | route loading | studio missing | `inquiry-form` | `inquiry-form` | route error | guest |
| Invoices | FIN-01 | `/invoices` | `invoice-list` | `EmptyState` | `invoice-list` | filters | `AdminQuery` | `RouteGuard` |
| Invoice editor | FIN-02 | `/invoices/[id]` | `invoice-screen` | no lines | `invoice-screen` | line form | `ErrorState` | `RouteGuard` |
| Invoice preview | FIN-02 | `/invoices/[id]/preview` | `invoice-preview` | missing invoice | `invoice-preview` | none | `ErrorState` | `RouteGuard` |
| Collect payment | FIN-03 | `/payments/new` | `payment-form` | no methods | `payment-form` | `payment-form` | `ErrorState` | `RouteGuard` |
| Payment detail | FIN-03 | `/payments/[id]` | `payment-detail` | missing payment | `payment-detail` | none | `ErrorState` | `RouteGuard` |
| Receipt | FIN-03 | `/payments/[id]/receipt` | `payment-receipt` | missing receipt | `payment-receipt` | none | `ErrorState` | `RouteGuard` |
| Tax settings | FIN-04 | `/tax` | `tax-settings` | `EmptyState` | `tax-settings` | rate form | `AdminQuery` | `RouteGuard` |
| Tax detail | FIN-04 | `/tax/[id]` | `tax-detail` | missing rate | `tax-detail` | rate form | `ErrorState` | `RouteGuard` |
| Reconciliation | FIN-05 | `/reconciliation` | `reconciliation-screen` | empty ledger | `reconciliation-screen` | reason field | `AdminQuery` | `RouteGuard` |
| Day close | FIN-05 | `/day-close` | `day-close-screen` | no payments | `day-close-screen` | difference reason | `AdminQuery` | `RouteGuard` |
| Expenses | FIN-06 | `/expenses` | `expense-list` | `EmptyState` | `expense-list` | `expense-form` | `AdminQuery` | `RouteGuard` |
| Commissions | FIN-07 | `/commissions` | `commission-list` | `EmptyState` | `commission-list` | none | `AdminQuery` | `RouteGuard` |
| Inventory | FIN-08 | `/inventory` | `stock-list` | `EmptyState` | `stock-list` | `item-editor` | `AdminQuery` | `RouteGuard` |
| Insurance | FIN-09 | `/insurance` | `insurance-screen` | `EmptyState` | `insurance-screen` | policy form | `AdminQuery` | `RouteGuard` |
| Loyalty | FIN-10 | `/loyalty` | `loyalty-screen` | `EmptyState` | `loyalty-screen` | issue form | `AdminQuery` | `RouteGuard` + flag |
| Connect | FIN-11 | `/connect` | `connect-screen` | not connected | `connect-screen` | none | `AdminQuery` | `RouteGuard` |
| Hosted Connect | FIN-11 | `/connect/hosted` | `hosted-screen` | none | `hosted-screen` | none | route error | `RouteGuard` |
| Payment settings | FIN-11 | `/settings/payments` | `payment-settings-screen` | no methods | settings form | toggles | `AdminQuery` | `RouteGuard` |
| Subscription | FIN-12 | `/subscription` | `subscription-screen` | no plan | `subscription-screen` | plan form | `AdminQuery` | `RouteGuard` |
| Public booking | PUB-01 | `/public/studios/[slug]/book` | route loading | no slots | `booking-flow` | `booking-flow` | route error | guest |
| Checkout | PUB-02 | `/public/studios/[slug]/book/[holdId]` | route loading | missing hold | `checkout-screen` | payment fields | route error | guest |
| Client portal | CLI-01 | `/portal` | `(client)/loading.tsx` | `appointments-screen` | portal screens | booking form | `(client)/error.tsx` | client session |
| Portal bookings | CLI-01 | `/portal/bookings` | `appointments-screen` | `EmptyState` | `appointments-screen` | cancel form | `AdminQuery` | client session |
| Portal projects | CLI-01 | `/portal/projects` | `projects-screen` | `EmptyState` | `projects-screen` | none | `AdminQuery` | client session |
| Portal payments | CLI-01 | `/portal/payments` | `payments-screen` | `EmptyState` | `payments-screen` | none | `AdminQuery` | client session |
| Client consent | CLI-02 | `/forms/sign/[token]` | route loading | missing token | `public-sign` | typed name | route error | token |
| Portal forms | CLI-02 | `/portal/forms` | `forms-screen` | `EmptyState` | `forms-screen` | signature | `AdminQuery` | client session |
| Aftercare | CLI-03 | `/portal/aftercare` | `aftercare-screen` | `EmptyState` | `aftercare-screen` | update form | `AdminQuery` | client session |
| Kiosk check-in | KSK-01 | `/kiosk` | `(kiosk)/loading.tsx` | no match | `kiosk-shell` | lookup form | `(kiosk)/error.tsx` | `RouteGuard` |
| Kiosk forms | KSK-02 | `/kiosk/forms` | route loading | `forms-screen` | `forms-screen` | signature | route error | `RouteGuard` |
| Kiosk done | KSK-02 | `/kiosk/done` | route loading | none | done panel | none | route error | `RouteGuard` |
| SaaS overview | ADM-01 | `/admin` | `(admin)/loading.tsx` | empty tenants | `overview-screen` | none | `(admin)/error.tsx` | platform |
| Tenants | ADM-02 | `/admin/tenants` | `tenant-list` | `EmptyState` | `tenant-list` | none | `AdminQuery` | platform |
| Tenant detail | ADM-02 | `/admin/tenants/[id]` | `tenant-detail` | missing tenant | `tenant-detail` | support form | `AdminQuery` | platform |
| Feature flags | ADM-03 | `/admin/flags` | `flags-screen` | no flags | `flags-screen` | none | `AdminQuery` | platform |
| Provider health | ADM-04 | `/admin/monitoring` | `monitoring-screen` | no events | `monitoring-screen` | none | `AdminQuery` | platform |
| Plans | ADM-02 | `/admin/plans` | `plans-screen` | no plans | `plans-screen` | plan form | `AdminQuery` | platform |
| Connect queue | ADM-04 | `/admin/connect` | `connect-queue` | empty queue | `connect-queue` | none | `AdminQuery` | platform |
| Subscriptions | ADM-01 | `/admin/subscriptions` | `subscriptions-screen` | empty list | `subscriptions-screen` | none | `AdminQuery` | platform |
| Support | ADM-04 | `/admin/support` | `support-screen` | no incidents | `support-screen` | request form | `AdminQuery` | platform |
| Audit | ADM-04 | `/admin/audit` | `audit-screen` | empty log | `audit-screen` | filters | `AdminQuery` | platform |
| Business identity | SET-01 | `/settings/identity` | `identity-screen` | blank fields | `identity-screen` | Zod fields | `AdminQuery` | `RouteGuard` |
| Branches | SET-02 | `/settings/branches` | `branch-list` | `EmptyState` | `branch-list` | `branch-editor` | `AdminQuery` | `RouteGuard` |
| Staff | SET-03 | `/settings/team` | `team-list` | `EmptyState` | `team-list` | `invite-form` | `AdminQuery` | `RouteGuard` |
| Roles | SET-03 | `/settings/team/roles` | `role-editor` | no overrides | `role-editor` | checkbox form | `AdminQuery` | `RouteGuard` |
| Notifications | SET-04 | `/settings/notifications` | `notifications-screen` | no templates | `notifications-screen` | template form | `AdminQuery` | `RouteGuard` |
| Email domain | SET-05 | `/settings/domain` | `domain-screen` | not configured | `domain-screen` | domain field | `AdminQuery` | `RouteGuard` |
| Policies | SET-06 | `/settings/policies` | `policies-screen` | blank policy | `policies-screen` | policy form | `AdminQuery` | `RouteGuard` |
| Integrations | SET-08 | `/settings/integrations` | `integrations-screen` | none connected | `integrations-screen` | none | `AdminQuery` | `RouteGuard` |
| Plan / usage | SET-09 | `/settings/plan` | `plan-screen` | no subscription | `plan-screen` | none | `AdminQuery` | `RouteGuard` |
| Account security | SET-03 | `/account/security` | `security-screen` | MFA off | `security-screen` | password form | route error | session |
| Invite accept | SET-03 | `/invite/[token]` | route loading | invalid token | `invite-accept` | none | route error | token |
| Reports | RPT-01 | `/reports` | `reports-screen` | no rows | `reports-screen` | date filters | `AdminQuery` | `RouteGuard` |
| Artist performance | RPT-02 | `/reports` | same screen | no artists | artists tab | date filters | `AdminQuery` | scoped roles |
| Client funnel | RPT-03 | `/reports` | same screen | zero inquiries | funnel tab | date filters | `AdminQuery` | owner |
| Automation | — | `/automation` | `automation-screen` | no rules | `automation-screen` | rule fields | `AdminQuery` | `studio.marketing` |
| Quotes | FIN-02 | `/quotes` | `quote-list` | `EmptyState` | `quote-list` | `quote-screen` | `AdminQuery` | `RouteGuard` |
| Portfolio | WEB-01 | `/portfolio` | `portfolio-screen` | `EmptyState` | `portfolio-screen` | upload form | `AdminQuery` | `RouteGuard` |
| Aftercare plans | CLI-03 | `/aftercare` | `plans-panel` | `EmptyState` | `plans-panel` | plan form | `AdminQuery` | `RouteGuard` |
