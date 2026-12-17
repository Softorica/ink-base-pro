# Project structure

## Where things go

| Path | Put it here when |
|---|---|
| `src/app/(group)/` | The file is a route, a route layout, or page metadata. Pages stay thin and call feature or shared components. |
| `src/features/<module>/` | The code belongs to one product module: components, hooks, API calls, and schemas. Create the folder when the module is built. Phase D modules: `clients`, `inquiries`, `projects`, `designs`, `forms`, `reception`, `sessions`. Phase E modules: `tax`, `quotes`, `invoices`, `payments`, `reconciliation`, `expenses`, `commissions`, `insurance`, `day-close`, `inventory`, `loyalty`, `connect`, `subscription`. Phase F adds `portal`, `aftercare`, and `kiosk`. Phase G adds `admin` for the platform admin: tenants, plans, subscriptions, Connect review, feature flags, provider health, support, and audit. Governance data lives in `src/mocks/governance-*.ts` and `src/schemas/governance.ts`. Phase H adds `settings` (identity, branches, team, notifications, email domain, policies, payment summary, integrations, plan), `account` security, `reports`, and `automation`. Report totals read bookings, payments, invoices, and commission statements. Automation rules and execution history live in `src/schemas/automation.ts`. Phase I adds booking buffers and notice on the service, session overlap checks, the solo dashboard links, and the setup checklist. Shared save feedback lives in `src/lib/feedback.ts`. |
| `src/components/ui/` | The file is a shadcn primitive. Add one only when a screen needs it. |
| `src/components/layout/` | Chrome shared by route groups: sidebar, header, studio/admin/client/kiosk shells. |
| `src/components/dev/` | Controls that render only when `NODE_ENV` is development. |
| `src/components/shared/` | Two or more features need the same piece. One implementation. |
| `src/lib/` | Cross-cutting code: API client, permissions, navigation, constants, helpers. |
| `src/mocks/` | Any fake record or mock handler. Nowhere else. |
| `src/schemas/` | A Zod schema used by more than one feature, plus its inferred type. |
| `src/stores/` | UI state only. Server data stays in TanStack Query. |
| `src/hooks/` | A hook used by more than one feature. |
| `src/i18n/` | Locale messages and the next-intl request config. |
| `src/types/` | Re-exports of shared types. Do not define a second copy of a schema type. |
| `docs/DESIGN_TOKENS.md` | Color, type, and layout tokens derived from Jampack Classic. |
| `docs/GAP_REPORT.md` | Screen-by-screen status against the Blueprint, FRD, and SRS. |
| `docs/CLIENT_DECISIONS.md` | Sample values the client still needs to approve. |
| `docs/TEST_GUIDE.md` | Accounts, routes, toolbar, and mock triggers. |
| `docs/TEST_RESULTS.md` | Latest full end-to-end result. |
| `docs/STATES_MATRIX.md` | Loading, empty, error, and permission coverage. |
| `docs/BACKLOG.md` | Open items and assumptions. |
| `e2e/helpers/` | Shared Playwright helpers. Specs must not copy them. |
| `e2e/routes.ts` | Every route the 360px overflow check visits. Append new screens here. |
| `e2e/specs/` | End-to-end specs. A test title starts with its screen or case id. `npm run test:e2e` runs desktop and the 360px project. `npm run test:e2e:quick -- <spec>` runs one spec on desktop. |

## Naming

- Files are kebab-case. One component per file.
- Keep a file under about 200 lines. Split by responsibility, not by an arbitrary folder.
- Roles live in `src/lib/constants/roles.ts`. Pricing modes live in `src/lib/constants/pricing.ts`. Navigation lives in `src/lib/navigation.ts`. Do not copy those lists.
- Search for an existing component, hook, util, type, or constant before adding one.

## Add a feature

1. Read the screen ID in `docs/03-UIUX-Blueprint.md` and the fields in `docs/06-FRD.md`.
2. Create `src/features/<module>/` with only the files that module needs.
3. Add a thin page under the matching route group: `(marketing)`, `(auth)`, `(onboarding)`, `(studio)`, `(client)`, `(kiosk)`, `(admin)`, or `(public)`.
4. Call the mock API through a feature hook that uses TanStack Query and `apiRequest`. Do not import `src/mocks` from a component.
5. Reuse `LoadingState`, `EmptyState`, `ErrorState`, `PermissionDenied`, and `PlaceholderPage`.
6. Gate navigation with `can()` and add the item only in `src/lib/navigation.ts`.

## Add a mock endpoint

1. Add or extend the Zod schema in `src/schemas/`.
2. Add the seed in `src/mocks/<entity>.ts` and register it in `src/mocks/db.ts`.
3. Money is an integer minor-unit amount plus a currency code. Datetimes are ISO 8601 UTC.
4. `apiRequest("/collection")` returns the list and `apiRequest("/collection/id")` returns one record, both as `{ data, requestId }`.
5. Unknown paths and the `error` scenario throw `ApiError` with `{ error: { code, message, fields }, requestId }`.
6. Switch latency and failures with `NEXT_PUBLIC_MOCK_SCENARIO` (`normal`, `slow`, `error`) or `useMockScenarioStore`.
