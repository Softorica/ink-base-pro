# Design tokens

Extracted from Jampack Classic (`_reference/jampack/next-jampack/classic`). The product name is InkBase Pro. The palette is not redesigned.

Sources:

- `src/styles/scss/variables.scss` — colors, type, radius, shadow, dark theme
- `src/app/layout.js` — DM Sans 400 / 500 / 700, default `data-bs-theme="dark"`
- `src/styles/scss/vertical-classic-menu.scss` — sidebar width `270px`
- `src/styles/scss/header.scss` — header height `65px`

Sass `mix()` weights were resolved to hex. `mix(black, $color, 20%)` means 20% black and 80% `$color`.

## Color

| Token | Value | Source |
|---|---|---|
| Primary / teal | `#007D88` | `$primary: $teal` |
| Info / cyan | `#18DDEF` | `$info: $cyan` |
| Success / green | `#00D67F` | `$success: $green` |
| Warning / yellow | `#FFC400` | `$warning: $yellow` |
| Danger / red | `#FF0000` | `$danger: $red` |
| Secondary | `#6F6F6F` | `$gray_dark_3` |
| Body text | `#262A2E` | `$black_2` |
| Muted text | `#6F6F6F` | `$gray` darkened 30% |
| Canvas | `#F7F7F7` | `$gray_light_5` / `--hk-bg-secondary` |
| Surface / card / sidebar | `#FFFFFF` | `--hk-bg-primary` |
| Border | `#EAEAEA` | `$gray_light_4` / `--hk-border-primary` |
| Active nav background | `rgb(0 125 136 / 15%)` | `--hk-menu-item-active-bg` |
| Active nav text | `#007D88` | `--hk-menu-item-active-text` |
| Primary soft | `#EBF5F5` | `$primary_light_5` |

Named palette kept as CSS variables `--jampack-*` and chart series: teal, green, cyan, yellow, red.

## Dark theme

Classic boots in dark mode, so the app does too. `.dark` maps `[data-bs-theme=dark]`.

| Token | Value | Source |
|---|---|---|
| Canvas / sidebar | `#212529` | `--bs-body-bg`, `--hk-menu-bg` |
| Card / popover | `#343A40` | `--hk-bg-secondary` |
| Text | `#B5B5B5` | `$gray_light_1` |
| Muted text | `#D8D8D8` | `$gray_light_3` |
| Primary | `#00646D` | `$primary_dark_2` |
| Active nav text | `#3D9CA5` | `$primary_light_1` |
| Border | `#35393F` | `--bs-border-color` |
| Danger | `#E60000` | `$danger_dark_1` |

## Typography

- Family: DM Sans, then sans-serif (`--font-jampack` in Classic)
- Weights: 400, 500, 700
- Body size: `1rem`
- Body weight: 400
- Line height: 1.5

## Radius

| Name | Value |
|---|---|
| sm | `0.25rem` |
| md (default `--bs-border-radius`) | `0.375rem` |
| lg | `0.5rem` |
| xl | `1rem` |
| 2xl | `2rem` |

Cards use `0.375rem` and the small shadow.

## Shadow

| Name | Value |
|---|---|
| sm | `0 0.125rem 0.25rem rgb(0 0 0 / 7.5%)` |
| md | `0 0.5rem 1rem rgb(0 0 0 / 15%)` |
| lg | `0 1rem 3rem rgb(0 0 0 / 17.5%)` |

## Space and chrome

Bootstrap's spacer and Tailwind's default spacing both step by `0.25rem`, so the spacing scale is unchanged.

| Chrome | Value |
|---|---|
| Sidebar width | `270px` |
| Header height | `65px` |
| Nav item radius | `0.5rem` |
| Page padding | `1rem` mobile, `1.5rem` desktop |

## Tables

Classic tables use the body font, a `1px` border in `#EAEAEA` (dark `#35393F`), and the default radius. No separate table component exists yet.
