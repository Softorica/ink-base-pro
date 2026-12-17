# InkBase Pro

US-first tattoo studio software. This phase is the frontend only. Public marketing and authentication screens are in place. Studio data still comes from the mock API in `src/mocks`.

Phase D adds clients, inquiries, projects and design approval, forms and consent, the reception queue, and session tracking. Phase E adds studio finance: tax, quotes, invoices, payments, refunds, expenses, commissions, insurance, day close, inventory, loyalty, Stripe Connect, payment settings, and the InkBase subscription. Studio client payments and the InkBase subscription use separate records. Phase F adds the client portal, aftercare, and the check-in kiosk. Phase G adds the platform admin: overview, tenants, plans, subscriptions, the Stripe account queue, feature flags, provider health, support, and audit. The platform admin is `platform@inkbase.example`. The accounts in the table below cover those screens: Maya and Jordan own a studio, Sam manages Harbor, Riley works reception, Avery and Rowan are artists, and Quinn is finance. Four client logins open the client portal and never the studio screens. Owner, Manager, and Receptionist open the kiosk from reception.

The app uses tokens derived from Jampack Classic: DM Sans, teal `#007D88`, a 270px sidebar, and a 65px header. See `docs/DESIGN_TOKENS.md`.

## Run

```bash
npm install
npm run dev
```

Open http://localhost:3000 for the public marketing site. Sign in at `/login`.

## Test accounts

Passwords and codes live only in `src/mocks/auth/credentials.ts`. Every account below uses the password `Studio1234`. The mock authenticator code is `123456`. In development, the Dev toolbar has a Mock emails tab with the verification and reset links.

| Email | State | MFA |
|---|---|---|
| maya@northline.example | Verified owner | — |
| jordan@harborandco.example | Verified owner | `123456`, recovery `RECOVER-JORDAN-1`, `RECOVER-JORDAN-2` |
| sam@harborandco.example | Verified manager | — |
| riley@harborandco.example | Verified receptionist | — |
| avery@harborandco.example | Verified artist, Ballard | — |
| rowan@harborandco.example | Verified artist, Ballard | — |
| quinn@harborandco.example | Verified finance | `123456`, recovery `RECOVER-QUINN-1`, `RECOVER-QUINN-2` |
| casey@northline.example | Owner of Northline Ink and artist at Harbor & Co. (Capitol Hill) | — |
| alex.rivera@example.com | Client at Northline Ink | — |
| juniper.cole@example.com | Client at Northline Ink | — |
| noah.bennett@example.com | Client at Harbor & Co. | — |
| kai.nguyen@example.com | Client at Harbor & Co. | — |
| nova@pending.example | Unverified, no studio yet | — |
| locked@inkbase.example | Locked | — |
| blocked@inkbase.example | Blocked | — |
| platform@inkbase.example | Platform admin, lands on /admin | `123456` |

Harbor invitations (not accounts): `lane.artist@example.com` and `desk.guest@example.com` are pending, and `old.guest@example.com` is expired. Accepting an invitation creates the account.

Seed links in the mock mailbox: `ver_nova_valid`, `ver_nova_expired`, `ver_nova_used`, `rst_maya_valid`, `rst_maya_expired`, `rst_maya_used`. A reset link works once. Forgot-password shows the same confirmation for an unknown email.

An individual artist and a registered business use the same tenant. Both start with one default branch and can add more. Checkout still rejects a plan that includes fewer branches than the studio created. The branch picker appears when the signed-in user can access more than one branch. Solo navigation still hides Artists, Inventory, and Reports.

Settings covers business identity, branches and hours, staff and roles, notifications, a custom email domain, policies and consent, a payment and tax summary, integrations, and plan usage. Reports covers business totals, artist performance, and the client funnel. A manager opens reports for artist performance only. Marketing stays with the owner and the manager. An individual studio dashboard adds Today, Requests, Calendar, Clients, Services, and Payments, plus a setup checklist that hides when the studio data already satisfies every step.

In development, the toolbar at the bottom of the screen lists Quick sign-in accounts, switches the organization and role for the signed-in user, expires the session, switches the mock scenario (`normal`, `slow`, `error`), lists mock emails, and can reset mock data. Organizations, branches, services, memberships, and accounts created in the browser are stored in `localStorage` under `inkbase-mock-db-v1` and merged over the seed after a reload. Reset mock data clears that store and reloads. The session stays in session storage for that browser tab. One membership opens that studio directly. Two memberships stop on `/workspaces`.

```bash
npm run lint
npm run typecheck
npm run build
```

## How to run e2e tests

```bash
npx playwright install chromium
npm run test:e2e
```

`npm run test:e2e` runs the full suite: the desktop project (1280×800, every spec except the responsive one) and the 360px project (`e2e/specs/responsive.spec.ts` only), with 4 workers. Playwright builds the app and serves that build on port 3100. It does not reuse a server that is already running, including `npm run dev` on port 3000. One spec on desktop:

```bash
npm run test:e2e:quick -- e2e/specs/dashboard.spec.ts
```

Each test clears the mock `localStorage` and session before it runs. The JSON report is written to `e2e/.results/results.json`. The latest pass and fail list is `docs/TEST_RESULTS.md`.

## Handover docs

Start here, then open the doc you need.

- `docs/PROJECT_STRUCTURE.md` — where code goes
- `docs/TEST_GUIDE.md` — accounts, routes, toolbar, mock mailbox, and how to trigger outcomes
- `docs/TEST_RESULTS.md` — the last full end-to-end run
- `docs/GAP_REPORT.md` — every screen against the Blueprint and FRD
- `docs/CLIENT_DECISIONS.md` — sample values waiting on the client
- `docs/STATES_MATRIX.md` — loading, empty, error, and permission states
- `docs/BACKLOG.md` — open items and assumptions
- `docs/DESIGN_TOKENS.md` — color, type, and layout

`npm run build` uses webpack so Serwist can emit the service worker. `npm run dev` uses Turbopack, and the service worker stays off outside production.

`NEXT_PUBLIC_MOCK_SCENARIO` can also set the starting scenario before the dev server starts.

## Folder tree

```
src/app/                  route groups and thin pages
src/components/ui/        shadcn primitives
src/components/layout/    studio, admin, client, and kiosk shells
src/components/dev/       development-only role and scenario toolbar
src/components/shared/    loading, empty, error, permission, and placeholder states
src/hooks/                shared hooks
src/i18n/                 next-intl request config and messages
src/lib/                  API client, permissions, navigation, constants
src/mocks/                the only fake data
src/schemas/              shared Zod schemas and inferred types
src/stores/               Zustand UI state
src/types/                type barrel
docs/                     requirements, gap report, test guide, and handover
public/                   static files
```

Feature folders are created under `src/features/<module>` when that module is built.
