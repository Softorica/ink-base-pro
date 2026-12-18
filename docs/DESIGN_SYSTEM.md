# Design system

InkBase Pro keeps the Jampack Classic identity. Brand colors do not change. New steps in the teal and neutral scales are mixed from those colors. Dark mode stays the default.

## Principles

- One shared component styles every screen. Do not restyle a single page.
- Color carries meaning through the existing status map. A label or icon repeats that meaning.
- Soft fills (`--info-soft`, `--success-soft`, `--warning-soft`, `--danger-soft`) are for backgrounds. The strong tokens are for text and icons.
- White text sits on `#007D88` or the darker `#00646D`. Do not lighten the primary.
- Motion uses `--duration-fast` (120ms), `--duration-base` (180ms), and `--ease-standard`. `prefers-reduced-motion` removes lift and shimmer.
- Money and counts use tabular numerals (`.nums`).

## Tokens

Defined in `src/app/globals.css`.

| Token | Light | Dark |
|---|---|---|
| Primary | `#007D88` | `#00646D` |
| Info | `#18DDEF` | same |
| Success | `#00D67F` | same |
| Warning | `#FFC400` | same |
| Danger | `#FF0000` | `#E60000` |
| Canvas | `#F7F7F7` | `#212529` |
| Card | `#FFFFFF` | `#343A40` |
| Sidebar | 270px | same |
| Header | 65px | same |
| Type | DM Sans | same |

Teal 50–900 runs from `#E7F5F6` to `#002428`, with 500 at the brand teal and 600 at `#00646D`. Neutrals run from the canvas `#F7F7F7` to `#212529`.

Elevation: flat (none), raised (small), floating (medium), overlay (large). Dark shadows are heavier so cards stay separate from `#212529`.

Radius stays 4 / 6 / 8 / 16px. Focus is a 2px ring in the teal, offset 2px.

## Components

| Piece | Use |
|---|---|
| Button primary | The one main action. Gradient from `#007D88` to `#00646D`, slight hover lift. |
| Button secondary / outline | A second action on the same row. |
| Button ghost | A low-emphasis action inside a card. |
| Button destructive | Archive or remove. |
| Button `loading` | Disables the control and shows a spinner. |
| Card | Default surface. `accent` adds a teal edge. Hover raises the shadow. |
| Badge / StatusBadge | StatusBadge is the product status. It uses the shared status colors and a leading dot. |
| Input, Select, Textarea | One field height, visible focus, `aria-invalid` for errors. |
| Checkbox / Switch | A single choice. Always pair with a label. |
| Tabs pill | Switching a short view in place. |
| Tabs underline | Switching a section that sits under a page title. |
| Table / RecordTable | Lists. Header sticks. Rows highlight on hover. |
| Dialog | A short decision. |
| Sheet | A side panel that keeps the page in view. |
| Dropdown | A few actions for one record. |
| Tooltip | A short hint. The control still has a visible name. |
| Skeleton | Loading. Shimmer stops when motion is reduced. |
| InitialAvatar | Initials on a soft fill chosen from the name. |
| Progress | A labeled completion bar. |
| Toast | A short confirmation. Do not use it as the only error. |
| PageHeader | Title, description, optional breadcrumbs, actions. |
| StatCard | One labeled value. The sparkline slot stays empty until a real series exists. |
| SectionCard | A titled block. |
| DataToolbar | Search plus filters and actions. |
| InfoBanner | info, success, warning, or danger. Soft fill, strong text. |
| EmptyState | No records. Pass an `art` name. |
| StudioArt | calendar, clients, inquiries, projects, forms, invoices, inventory, reports, search, success, offline, generic. |

## Review

`/design` renders the set when `NEXT_PUBLIC_MOCK_TOOLS=1`. `npm run design:shots` writes PNGs to `docs/design-review/` (gitignored) for `/`, `/pricing`, `/login`, `/dashboard`, and `/design` at 1440×900 dark, 1440×900 light, and 390×844 dark.
