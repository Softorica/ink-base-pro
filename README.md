# InkBase Pro

US-first tattoo studio software. This phase is the frontend only. Screens are not built yet. Data comes from the mock API in `src/mocks`.

The Jampack template is a visual reference in `_reference/jampack`. Only the Classic variant and its documentation remain. Do not import it. The app uses the Classic layout's tokens: DM Sans, teal `#007D88`, a 270px sidebar, and a 65px header. See `docs/DESIGN_TOKENS.md`.

## Run

```bash
npm install
npm run dev
```

Open http://localhost:3000. The root path redirects to `/dashboard`.

In development, the toolbar at the bottom of the screen switches the seeded organization, role, and mock scenario (`normal`, `slow`, `error`). The organization and role stay in session storage for that browser tab.

```bash
npm run lint
npm run typecheck
npm run build
```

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
docs/                     product requirements and design tokens
_reference/jampack/       Jampack source, excluded from TypeScript, ESLint, and the app build
public/                   static files
```

Feature folders are created under `src/features/<module>` when that module is built.
