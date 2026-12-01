# Folio design system

Folio uses Paper and Sage. Newsreader gives display and page titles their voice. Hanken Grotesk covers the interface, reading text and chat. Clay identifies sources and PDF passages. Success, warning, error and info each have a label, a shape cue and a dedicated set of color roles.

## Surfaces and themes

| Level | Token | Use |
| --- | --- | --- |
| L0 | `--bg` | Page or full-width section |
| L1 | `--surface-1` | Cards, panels and chat transcript |
| L2 | `--surface-2` | Subdivisions. The chat header, assistant bubble and composer have their own roles |
| L3 | `--surface-3` | Fields, chips, outline actions and interactive rows |
| L4 | `--surface-4` | Menus, dialogs and toasts. Use the overlay edge and the 1 px shadow |

A surface differs from its parent by at least 1.15:1 in luminance or a 1 px edge measuring at least 3:1 against both fills. Use the stronger edge where it identifies a control. Body text targets 4.5:1. Focus rings are 2 px with a 2 px offset and a theme-appropriate color. Decorative dividers use `--divider`.

Use `data-theme="paper"` for the hero, walkthrough, FAQ and workspace. Use sage for the steps, pricing and mobile top bar, sand for sharing and the sidebar, forest for the demo exhibit and footer, and deep green for the closing section. The visitor scope keeps the embedded and hosted chat readable in both owner appearance settings. Current owner accent values remain stored as chosen. The widget derives a contrasting rendered fill, chooses its text color and adds a two-tone edge against unknown host backgrounds.

## Type and spacing

| Role | Face | Size and weight |
| --- | --- | --- |
| Display, section, H1, H2 | Newsreader | 36–86, 32–56, 30–44 and 24–36 px respectively, weight 500 |
| H3, H4 | Hanken Grotesk | 20 and 18 px, weight 700 |
| Body, small, caption | Hanken Grotesk | 16, 14 and 12 px, weight 400 |
| Label, button | Hanken Grotesk | 14–16 px, weights 600 and 700 |
| Code | IBM Plex Mono | 13 px, weight 400 |

Use tabular figures for usage and pricing. Use sentence case for new labels and headings. Noto Naskh Arabic loads on demand for Arabic-script text. The scale uses 4, 8, 12, 16, 24, 32, 48, 64 and 96 px spacing. Controls use 8 px radii, panels 12 px and larger overlays 16 px. Use 44 px targets for stand-alone actions and 48 px for chat entry.

## Adding a component

1. Choose its level and existing theme in `app/folio-colors.css`. Use the semantic role variables and Tailwind mappings from `app/globals.css`.
2. Use the shared button, field and overlay components. Keep layout fixed through default, hover, focus, pressed, selected, disabled and pending states.
3. Pair feedback colors with a readable label or shape. Keep the disabled label at full opacity. Test contrast on each surface it actually touches.
4. Verify inside light and dark themes, with keyboard focus, reduced motion and the smallest supported viewport. Add one browser check if the existing coverage misses a new state.

## Component states

| Component | States |
| --- | --- |
| Buttons, icon actions and links | Change fill, edge or underline on hover. Give pressed its own tint. Keep the icon or label visible in disabled and pending states. |
| Inputs, selects and composer | Use an opaque field and an explicit edge. Preserve existing form help and errors. Use a dashed edge for disabled actions such as Send. |
| Tabs, navigation, cards and rows | Combine a selected fill with an underline, leading edge or icon. Keep the focus outline independent of selection. |
| Badges, upload and overlays | Pair success, warning and error with readable status text. Draw a distinct edge around dialogs and menus. |
| Chat replies, chips and sources | Use wheat for assistant replies, the rendered visitor accent for questions, opaque suggestion chips and a clay accent plus an underline for sources. |

`lib/folio-brand.ts` holds sRGB values needed by browser-independent assets and the widget handshake. The backend has corresponding inline-email and default-accent values in `app/core/brand_tokens.py`. Keep these boundaries aligned with the CSS palette.

## Motion

Use `--folio-motion-duration` for control feedback, `--folio-motion-detail-duration` for an illustrated action, and `--folio-motion-reveal-duration` for a decorative entrance. Give pressing its own feedback through a fill, underline or the one-pixel press token. Keep keyboard focus visible independently of motion. Decorative icon nudges run on devices with a fine hover pointer.

The public landing page observes illustrated details marked with `data-motion-on-view`. Keep their resting styles visible in the original markup. Place the attribute on the detail that needs to be seen, so a tall mobile section can reveal each illustration separately. The observer runs each reveal once and respects reduced motion. Under reduced motion, controls still change state, the illustration is already complete and anchor navigation is immediate.
