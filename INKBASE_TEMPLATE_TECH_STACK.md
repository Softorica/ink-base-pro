# InkBase Pro — Template Tech Stack

**Audit date:** 22 December 2026  
**Template:** Hencework Jampack Next.js SaaS App Template  
**Template package version:** 1.2.2  
**Active variant for InkBase Pro:** Classic  
**Rule:** Preserve this stack. Do not migrate frameworks, UI kits, or package managers.

---

## 1. Confirmed stack

| Layer | Technology | Version / evidence |
| --- | --- | --- |
| Runtime UI framework | Next.js App Router | `next`: **15.5.7** in `package.json` |
| View library | React | `react` / `react-dom`: **^19** |
| Language | JavaScript + JSX | `jsconfig.json`; sources are `.js` / `.jsx` |
| Package manager | npm | `package-lock.json` present; no `yarn.lock` / `pnpm-lock.yaml` in Classic |
| Component kit | Bootstrap + React-Bootstrap | `bootstrap` **^5.3.8**, `react-bootstrap` **^2.10.10** |
| CSS architecture | Sass + Bootstrap CSS | `sass` **^1.91.0**; `src/styles/scss/style.scss`; `bootstrap/dist/css/bootstrap.min.css` |
| Design tokens | Jampack SCSS variables | `src/styles/scss/variables.scss` (teal primary `#007D88`) |
| Typography | DM Sans | `next/font/google` in `src/app/layout.js` |
| Icons | Tabler, Feather, Bootstrap Icons, Remix Icon, Font Awesome | declared in `package.json` and used in layout/pages |
| Client state | React Context + reducers | `src/context/GolobalStateProvider.js` |
| Routing | Next.js file-system App Router | route groups `(apps layout)` and `(auth layout)` |
| Path alias | `@/*` → `./src/*` | `jsconfig.json` |
| Linting | ESLint + `eslint-config-next` | `eslint` ^9, `eslint-config-next` 15.5.2 |
| Image optimization | `next/image` + `sharp` | `sharp` ^0.34.3 |
| Charts | ApexCharts, amCharts 5 | dashboard demo cards |
| Calendar | FullCalendar 6 | daygrid, timegrid, list, interaction |
| Forms extras | react-select, react-datepicker, daterangepicker | template forms |
| Editors | TinyMCE React | blog/demo rich text |
| Motion | Framer Motion, animate.css | header/search animations |
| Notifications | react-toastify, SweetAlert2 | available, not product-wired |
| DnD | `@hello-pangea/dnd` | scrumboard/todo demos |
| Maps/geo charts | `@amcharts/amcharts5-geodata` | dashboard demo |
| Deployment (GitHub) | Netlify Next.js plugin | `netlify.toml`, Node 22 |

---

## 2. What this stack is not

The Architecture/API v4 and SRS v4 documents propose a **future** frontend baseline of Next.js 16, TypeScript, Tailwind CSS, shadcn/ui, TanStack Query, Zustand, React Hook Form, and Zod.

That proposal **does not match the existing repository**. The master directive requires preservation of the existing template stack. This audit therefore records:

- **Frontend implementation stack:** Jampack Classic as installed.
- **Backend target stack:** Django 5.2 LTS, DRF, PostgreSQL, Redis, as specified. No backend is present today.
- **Decision needed before any stack migration:** owner approval. Default recommendation is **do not migrate**.

Bootstrap is already the template UI framework. The directive “do not introduce Bootstrap” means do not add a second UI framework; it does not authorize removing the template’s Bootstrap foundation.

---

## 3. Package manager and scripts

```json
"scripts": {
  "dev": "next dev",
  "build": "next build",
  "start": "next start",
  "lint": "next lint"
}
```

Install with `npm install` from the Classic app root, using the committed lockfile. Do not upgrade packages as part of the InkBase transformation unless a security or compatibility defect is documented and approved.

---

## 4. Application variants in the local pack

| Variant | Package name | Role |
| --- | --- | --- |
| Classic | `next-jampack-classic` | **Selected foundation.** Matches GitHub `main`. Vertical sidebar. |
| Horizontal | `next-jampack-horizontal` | Same product template, horizontal menu. Do not maintain in parallel unless requested. |
| Compact | `next-jampack-compact` | Same product template, compact menu. Do not maintain in parallel unless requested. |

InkBase Pro should transform **Classic only**, then optionally restyle menu density later using existing Jampack layout attributes.

---

## 5. Folder responsibilities

| Folder | Responsibility |
| --- | --- |
| `src/app` | Routes and page composition |
| `src/layout` | Shell: sidebar, header, footer, theme, auth wrapper |
| `src/components` | Reusable `@hk-*` widgets and editors |
| `src/context` | Layout and demo-app client state |
| `src/data` | Static template datasets |
| `src/styles` | SCSS, CSS, icon fonts |
| `src/assets` | Images, logos, illustrations |

There is no `src/services`, `src/lib/api`, `src/hooks` product layer, or `app/api` backend-for-frontend.

---

## 6. Routing architecture to preserve

- App Router only. Do not introduce React Router.
- Keep route groups for layout separation.
- Add new groups rather than replacing the shell:
  - `(marketing layout)` for MKT-01 / MKT-02
  - `(public layout)` for WEB-03 / PUB-01 / PUB-02
  - `(portal layout)` for CLI-*
  - `(kiosk layout)` for KSK-*
  - `(admin layout)` for ADM-*
- Keep `(apps layout)` as the studio panel shell.
- Keep `(auth layout)` for AUTH-*.

Current `next.config.mjs` permanently redirects `/` to `/dashboard`. That redirect must be removed when the marketing landing is introduced. Until then it is template behavior.

---

## 7. State management to preserve

Keep Context + reducer for layout chrome. Add product state incrementally:

- Session/membership context after real auth exists
- Server data fetched from `/api/v1` rather than expanding demo reducers
- Do not add Zustand/TanStack unless later approved as an additive library that does not replace the template

Demo reducers (`chat`, `email`, `todo`) should remain until those template apps are retired from navigation. Do not reuse them as InkBase domain stores.

---

## 8. Styling rules

- Continue using Jampack SCSS, Bootstrap utility classes, and existing card/page header patterns (`hk-pg-header`, `hk-pg-body`, `hk-wrapper`).
- Adapt tokens in `variables.scss` for InkBase identity after brand approval. PRD notes that final visual identity beyond the product name is still open.
- Do not add Tailwind or a second CSS framework.
- Preserve light/dark theme switching.

---

## 9. Authentication and API configuration today

| Item | Current state |
| --- | --- |
| Session cookies | None |
| CSRF | None |
| Auth middleware | None |
| API client | None |
| Env files | None in repo |
| OAuth apps | None |
| Stripe keys | None |

No fabricated credentials should be added. Provider buttons stay disabled or hidden until real OAuth apps exist.

---

## 10. Browser and device targets

Template chrome already uses Bootstrap responsive utilities and a mobile sidebar toggle below `xl` (1200px). Product requirements additionally require:

- First-class mobile at 360px
- Tablet layouts
- Kiosk fullscreen flows
- Keyboard access

These are implementation requirements on top of the existing breakpoint system, not a reason to change CSS frameworks.

---

## 11. Quality tooling currently available

- ESLint via `next lint`
- Next.js production build
- No Jest/Vitest/Playwright in `package.json`

Adding a test runner later is allowed if it does not replace the framework. It is not present today.

---

## 12. Preservation checklist for every future change

1. Keep Next.js 15.5.7 unless an approved security patch is required.
2. Keep React 19, Bootstrap 5, React-Bootstrap, Sass, npm.
3. Keep App Router, Context layout state, and `@hk-*` components.
4. Extend pages; do not scaffold a second dashboard.
5. Do not convert the app to TypeScript as a prerequisite.
6. Do not replace Jampack with a generated UI.
7. Add Django as a separate backend service; do not substitute Express, Firebase, or Next.js Route Handlers as the system of record.
