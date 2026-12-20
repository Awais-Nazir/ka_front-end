> Superseded for new owner UI: use the independent system in [docs/DESIGN.md](../../docs/DESIGN.md). Historical palettes, component rules and compatibility foundations below are not the approved new design system.

# Design System

This workspace uses a unified light-mode visual token system built around clinical authority: clean alabaster and cool ice-slate light surfaces, deep admiralty navy showcase bands, clinical cobalt primary actions, and archival amber source citation highlights. The product renders exclusively in light mode (`color-scheme: light`).

## Color Architecture

| Surface / Role | Token | Hex | Purpose |
|---|---|---|---|
| **Page base** | `--surface-page` (`--bg`) | `#F9FBFD` | Primary cool-alabaster light canvas for landing sections, docs, and dashboard shell |
| **Alternate band** | `--surface-alt` (`--surface-2`) | `#EEF3F8` | Cool slate band for multi-step rails, pricing comparison ledger, footer, and panels |
| **Soft tint well** | `--surface-tint` (`--surface-3`) | `#F3F6FA` | Controls, chat reply bubbles, guide cards, and input wells |
| **Raised surface** | `--surface-raised` (`--surface-1`) | `#FFFFFF` | Elevated cards, highlighted pricing column, modal dialogs, active tabs |
| **Document viewer desk** | `--surface-canvas` (`--home-pdf-viewer-background`) | `#E2E9F1` | Neutral matte slate viewer canvas framing crisp white PDF paper sheets |
| **Deep showcase band** | `--surface-deep` | `#0A223B` | Deep admiralty navy for interactive live demo band and final CTA section |
| **Elevated deep surface** | `--surface-deep-raised` | `#112D4B` | Walkthrough video player chrome and elevated containers on deep bands |
| **Chat bar** | `--chat-header-bg` | `#0B3A53` | Clinic header strip inside visitor chat frames |
| **Strong ink** | `--ink-strong` (`--text`) | `#0A192F` | H1–H3 headings, wordmark, primary metric numerals |
| **Body ink** | `--ink-body` (`--text-body`) | `#1E2D3D` | Sustained reading copy (`16.97:1` strong / `13.52:1` body on page) |
| **Muted ink** | `--ink-muted` (`--text-muted`) | `#4A5B6E` | Supporting captions, subtitles, helper copy (`>= 6.24:1` across all light surfaces) |
| **On-deep ink** | `--ink-on-deep` / `--ink-on-deep-muted` | `#FFFFFF` / `#CBD8E6` | Primary and secondary copy on `#0A223B` deep navy sections (`>= 11.12:1`) |
| **Primary action / link** | `--action` / `--action-hover` / `--action-pressed` | `#0F52B5` / `#0B3F8F` / `#082F6B` | Primary CTAs, interactive links, active focus rings (`7.26:1`–`12.89:1` with white label) |
| **Source highlight** | `--source-fill` / `--source-ink` / `--source-edge` | `#FEF0C3` / `#7C3608` / `#B45309` | Signature PDF passage highlight, left marker, and inline source citation pills (`7.73:1`) |
| **Hairline / rule** | `--border` / `--border-control` | `#D4DFEB` / `#687D94` | Table/card hairlines (`#D4DFEB`) and >= `3:1` input/button boundaries (`#687D94`) |
| **Success** | `--success-bg` / `--success-edge` / `--success-ink` | `#E6F4EC` / `#1D7A4C` / `#115232` | Ready documents, positive confirmations (`8.13:1`) |
| **Warning** | `--warning-bg` / `--warning-edge` / `--warning-ink` | `#FEF4D6` / `#9A6304` / `#6E4400` | Daily limits and cautions (`7.68:1`) |
| **Error / danger** | `--error-bg` / `--error-edge` / `--error-ink` / `--danger` | `#FDECEC` / `#B4232E` / `#8E1721` / `#B4232E` | Validation errors and destructive controls (`>= 6.52:1`) |

All colors keep the owner-customizable visitor chat button contrast contract in `lib/widget.ts` (`>= 3:1` surface separation, `>= 4.5:1` label contrast against chosen action fill).

## Elevation Model

- **L0 — Canvas (`--surface-page`, `#F9FBFD` / `--surface-alt`, `#EEF3F8`):** Background sections and shell ground.
- **L1 — Recessed & viewer well (`--surface-canvas`, `#E2E9F1` / `--surface-tint`, `#F3F6FA`):** PDF document desk and interactive input controls.
- **L2 — Raised panels (`--surface-raised`, `#FFFFFF`):** Step cards, chat workspace panel, pricing tier highlight column, PDF paper sheet (`0 1px 3px rgba(10, 25, 47, 0.08)` + border).
- **L3 — Interactive controls (`--surface-tint`, `--control`):** Buttons, inputs, tabs, composer fields (`44px` minimum stand-alone target, `48px` composer height).
- **L4 — Dialogs & popovers (`#FFFFFF` + hairline border + subtle scrim):** Citation popovers, PDF preview dialog, dropdown menus (`0 10px 30px rgba(10, 25, 47, 0.14)`).

## Typography & Scale

- **Families (2 families, 2 subsetted WOFF2 files total, `font-display: swap`):**
  - `--folio-display` & `--folio-body`: **Geist** (`public/fonts/geist-variable.woff2`, weights `100–900`, SIL OFL 1.1) — single neo-grotesque family across headings (`600`–`700`, tight negative tracking) and UI reading copy (`400`–`500`).
  - `--folio-code`: **IBM Plex Mono** (`public/fonts/ibm-plex-mono.woff2`, weight `400`, SIL OFL 1.1) — citation page pills (`p. 2`), file sizes, timestamps, and embed snippets.
- **Scale & Usage:**
  - `display`: `clamp(2.25rem, 6.4vw, 4.75rem)` · weight `700` · leading `1.06` · tracking `-0.03em`
  - `h1`: `clamp(1.875rem, 4vw, 2.75rem)` · weight `700` · leading `1.1` · tracking `-0.028em`
  - `section` / `h2`: `clamp(1.75rem, 3.8vw, 3rem)` · weight `700` · leading `1.12` · tracking `-0.025em`
  - `h3`: `1.25rem` (`20px`) · weight `650` · leading `1.25` · tracking `-0.015em`
  - `body`: `1rem` (`16px`) · weight `400` · leading `1.6`
  - `small`: `0.875rem` (`14px`) · weight `400`/`500` · leading `1.5`
  - `caption` / `code`: `0.75rem` (`12px`) / `0.8125rem` (`13px`) · leading `1.4`
- **Tabular Figures:** Enabled (`font-variant-numeric: tabular-nums`) on pricing tables, page indicators, limits, and chat timestamps.
- **Spacing & Radii:** Base rhythm `4, 8, 12, 16, 24, 32, 48, 64, 96 px`; radii `4px` tight, `8px` control, `12px` panel, `16px` overlay, `9999px` pill.

## Interaction States & Reduced Motion

- Hover, active press (`1px` nudge), disabled, error, loading, and `2px` high-contrast `focus-visible` states are styled consistently in light mode across controls.
- Full support for `prefers-reduced-motion: reduce`: illustrations and transitions resolve to clear static states with zero background drift or parallax motion.
