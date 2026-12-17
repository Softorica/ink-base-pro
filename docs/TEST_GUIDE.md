# Test guide

The app runs on mock data. The password for every account below is `Studio1234`. The authenticator code, where 2FA is on, is `123456`.

## Accounts

| Email | Role | Organization | 2FA |
|---|---|---|---|
| maya@northline.example | Owner | Northline Ink (solo) | Off |
| jordan@harborandco.example | Owner | Harbor and Co. | On. Recovery codes `RECOVER-JORDAN-1` and `RECOVER-JORDAN-2` |
| sam@harborandco.example | Manager | Harbor and Co. | Off |
| riley@harborandco.example | Receptionist, Capitol Hill | Harbor and Co. | Off |
| avery@harborandco.example | Artist, Ballard | Harbor and Co. | Off |
| rowan@harborandco.example | Artist, Ballard | Harbor and Co. | Off |
| quinn@harborandco.example | Finance | Harbor and Co. | On. Recovery codes `RECOVER-QUINN-1` and `RECOVER-QUINN-2` |
| casey@northline.example | Owner of Northline Ink and artist at Harbor Capitol Hill | Both | Off |
| alex.rivera@example.com | Client | Northline Ink | Off |
| juniper.cole@example.com | Client | Northline Ink | Off |
| noah.bennett@example.com | Client | Harbor and Co. | Off |
| kai.nguyen@example.com | Client | Harbor and Co. | Off |
| platform@inkbase.example | Platform admin, home `/admin` | None | On |
| locked@inkbase.example | Locked account | — | Sign-in is rejected |
| blocked@inkbase.example | Sign-in blocked | — | Sign-in is rejected |
| nova@pending.example | Unverified owner | Pending studio | Verify before the studio opens |

Invitations: `lane.artist@example.com` at `/invite/inv_hb_lane`, `desk.guest@example.com` at `/invite/inv_hb_desk`, and the expired invite `old.guest@example.com` at `/invite/inv_hb_old`.

## Routes and who can open them

Public routes need no account: `/`, `/pricing`, `/terms`, `/privacy`, `/login`, `/signup`, `/verify-email`, `/forgot-password`, `/reset-password`, `/two-factor`, `/invite/[token]`, `/forms/sign/[token]`, `/public/studios/[slug]`, `/public/studios/[slug]/book`, and `/public/studios/[slug]/inquire`. The booking embed generator is `/embed` for Owner and Manager.

| Route | Screen | Who can open it |
|---|---|---|
| `/workspaces` | Workspace switcher (AUTH-06) | Any signed-in membership |
| `/onboarding/ownership` through `/onboarding/finish` | SETUP-01 to SETUP-08 | A new owner finishing setup |
| `/dashboard` | Overview (STU-01) | Owner, Manager, Receptionist, Artist, Finance |
| `/calendar`, `/calendar/[id]` | Calendar and booking (STU-02, STU-03) | Owner, Manager, Receptionist, Artist |
| `/reception` | Reception (STU-09) | Owner, Manager, Receptionist |
| `/inquiries`, `/inquiries/[id]` | Inbox (STU-06) | Owner, Manager, Receptionist |
| `/clients`, `/clients/[id]` | Clients (STU-04, STU-05) | Owner, Manager, Receptionist, Artist |
| `/projects`, `/projects/[id]` | Projects (STU-07) | Owner, Manager, Artist |
| `/sessions/[id]` | Session tracking (Blueprint STU-11) | Any signed-in studio role. The page is not a nav item, so the route guard does not apply a permission |
| `/artists`, `/artists/[id]` | Team profiles (SET-03) | Owner, Manager |
| `/forms`, `/forms/[id]` | Forms (STU-10) | Owner, Manager, Receptionist |
| `/invoices`, `/invoices/[id]`, `/quotes/[id]` | Invoices (FIN-01, FIN-02) | Owner, Manager, Finance. Quotes are Owner and Finance |
| `/payments`, `/payments/new` | Payments (FIN-03) | Owner, Manager, Receptionist, Finance |
| `/reconciliation`, `/day-close` | Reconciliation (FIN-05) | Owner and Finance. Day close is the same |
| `/expenses` | Expenses (FIN-06) | Owner, Finance |
| `/commissions` | Commissions (FIN-07) | Owner, Finance, Artist (own row) |
| `/inventory` | Inventory (FIN-08) | Owner, Manager |
| `/insurance` | Insurance (FIN-09) | Owner, Manager |
| `/loyalty` | Loyalty (FIN-10) | Owner, Manager, and only when the loyalty flag is on |
| `/connect` | Connect (FIN-11) | Owner |
| `/subscription` | Subscription (FIN-12) | Owner |
| `/reports` | Reports (RPT-01, RPT-02, RPT-03) | Owner and Finance see the business tab. Manager and Artist open artist performance. Receptionist can open the URL and sees no money. The nav hides Reports from Receptionist and from a solo owner. Export needs the flag |
| `/marketing` | Automation (FRD STU-10) | Owner, Manager |
| `/services`, `/services/[id]` | Catalog (CAT) | Owner, Manager |
| `/profile`, `/embed` | Profile and embed (WEB-01, WEB-02) | Owner, Manager |
| `/portfolio`, `/portfolio/[id]` | Portfolio (FRD STU-11) | Owner, Artist |
| `/forms` (Plans tab) | Aftercare plans (CLI-03) | Owner, because only the owner can edit consent templates |
| `/tax` | Tax (FIN-04) | Owner, Finance |
| `/settings` | Settings hub (SET) | Owner, Manager, Finance |
| `/settings/identity` | Identity (SET-01) | Owner |
| `/settings/branches` | Branches (SET-02) | Owner, Manager |
| `/settings/team` | Team (SET-03) | Owner, Manager |
| `/settings/team/roles` | Role overrides (SET-03) | Owner |
| `/settings/notifications` | Notifications (SET-04) | Owner, Manager |
| `/settings/domain` | Email domain (SET-05) | Owner |
| `/settings/policies` | Policies (SET-06) | Owner |
| `/settings/payments` | Payment summary (SET-07) | Owner |
| `/settings/integrations` | Integrations (SET-08) | Owner |
| `/settings/plan` | Plan (SET-09) | Owner |
| `/admin/audit` | Audit explorer | Platform admin |
| `/kiosk`, `/kiosk/forms`, `/kiosk/done` | Kiosk (KSK-01, KSK-02) | Owner, Manager, Receptionist |
| `/portal/appointments` and the other `/portal/*` pages | Client portal (CLI-01) | Client |
| `/admin` and `/admin/*` | Platform admin (ADM) | Platform admin |

Solo owners do not see Artists, Inventory, or Reports in the nav.

## Dev toolbar

The toolbar is on in local development and in the e2e server (`NEXT_PUBLIC_MOCK_TOOLS=1`). It can switch organization, role, and scenario, expire the session, and reset data.

- `normal` waits about 280 ms and returns the usual payload.
- `slow` waits about 1400 ms.
- `error` returns `MOCK_ERROR` for the next API calls.
- Reset data clears `inkbase-mock-db-v1` and reloads the seed. The session stays until you sign out.

## Published studios

- Harbor and Co. is published at `/public/studios/harbor-and-co`.
- Northline Ink is not published. `/public/studios/northline-ink` shows "Studio not found".

## Mock mailbox

The toolbar lists messages written by verify, reset, invite, invoice, and form actions. Open the link in the message. Seeded tokens include `ver_nova_valid` and `rst_maya_valid`.

## Triggers

- Automation: open `/marketing`, use Test on a rule, then Run due. A cancelled booking suppresses its reminder.
- Domain: open `/settings/domain` and choose Verify. The mock marks the domain verified. It does not talk to a DNS provider.
- Connect and card payments: the dev toolbar provider event moves a Connect account or a card payment to the next status. Bank transfer stays Pending until Finance verifies it.
- Reports export: the button appears only when the platform admin enables the reports export flag on `/admin/flags`.
