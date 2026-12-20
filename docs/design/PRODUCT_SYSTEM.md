> Superseded for new owner UI: use the independent system in [docs/DESIGN.md](../../../../docs/DESIGN.md). Historical palettes, component rules and compatibility foundations below are not the approved new design system.

# Folio product design foundations

Status: first implemented foundation, 9 December 2026. Review at /design-system in local development. The route returns not found in production and is excluded from indexing. This is a working component guide, not another marketing page.

## Direction

Extend the existing researched light interface in research.md. Folio is for Pakistani businesses across industries, initially admissions. Keep the application task-focused: readable information, reliable source attribution and a clear next action. Do not carry clinic-only language into business primitives.

Reuse Next.js/React, Tailwind and the existing Radix-based components. Do not add another UI framework, font service or icon library. Shared controls live in components/ui; semantic colors live in app/folio-colors.css and type/space/radius/motion tokens in app/folio-tokens.css.

## Foundations

| Area | Rule |
| --- | --- |
| Surfaces | --bg canvas, --surface-1 primary panels, --surface-2 supporting areas. Use --divider for structural separators and --border for controls. |
| Reading | --text primary, --text-body body, --text-muted supporting copy. Geist is the existing local Latin font. |
| Actions | --action and its hover/pressed states. One solid primary action per task region. Secondary actions use outline; destructive actions are explicit. |
| Evidence | --source-fill, --source-ink and --source-edge for matched source passages. Amber has an evidence role rather than general decoration. |
| Status | Existing success/warning/error tokens, always paired with a word or icon. Never rely on red/green alone. |
| Type | Product body 16px; labels/support generally 14px; metadata can be 12px. App titles are compact, distinct from marketing display headings. Avoid tiny text to compensate for crowded layouts. |
| Spacing | Existing 4px rhythm: 4/8/12/16/24/32px. Use the space tokens when building shared product surfaces. |
| Shape | 6px button corners, existing 8px fields and 12px panels. Shadows clarify overlays, not every card. |
| Targets | At least 44px for standalone actions. Keep visible keyboard focus. Inputs need labels and associated help/errors. |
| Motion | Existing short interaction durations. Respect reduced motion; no decorative continuous motion in work screens. |

## Control contract

Use the existing Button, Input, Label, Switch and Dialog components. The workbench demonstrates normal, disabled, loading and error states, a labeled toggle and an accessible dialog. Loading actions explain progress and avoid duplicate submission. A disabled state must have a reason in adjacent context.

Errors identify a recoverable action. Empty states explain why the area is empty and what to do next. Keep action language concrete: Add a source, Test an answer, Publish link, Pause link. Do not claim future features are already available.

## Knowledge patterns

A source row needs its name, processing status and visibility/publication state. A ready source is not automatically public. Failure rows explain recovery, such as providing a text-based PDF. Evidence should show the file and page alongside the matched passage.

The review page uses fictional admissions content. Its switches, forms and dialogs are local specimens and do not modify any real business or trigger AI requests.

## Proposed navigation

1. Overview — readiness and next useful action.
2. Knowledge — approved sources and, later, FAQs/corrections/imports.
3. Test & publish — preview, source choices, hosted link and website installation.
4. Inquiries — current Questions inbox, later escalation/lead/follow-up workflows.
5. Usage & plan — usage, reset/expiry and future PKR subscriptions.
6. Settings — business profile, language, contact and account controls.

This is the destination structure for upcoming screens. Do not introduce empty routes or rewrite existing navigation before the corresponding screen is ready. Preserve current URLs or add deliberate redirects during migration.

## Responsive and language rules

Use a persistent navigation area on larger screens and an accessible drawer on phones; preserve ordering and labels. Let tables become readable stacked rows when columns no longer fit. Keep key actions reachable without horizontal scrolling.

Business content may be English, Urdu or Roman Urdu. Set lang and dir appropriately on content blocks; use CSS logical properties for placement. Preserve LTR direction for email addresses, URLs and relevant identifiers. The workbench includes an Urdu rendering specimen using system Arabic-capable fallbacks; it does not implement global translation or guarantee a bundled Urdu font. Verify the chosen Urdu font on target devices before shipping translated screens.

Show unambiguous local dates and Rs. pricing where applicable; keep server timestamps/time-zone semantics intact.

## Verified evidence and limits

- Production Next.js build passed.
- Browser review at 1280x900 and 390x844: no horizontal overflow observed.
- Checked invalid-email feedback, switch state, dialog opening/closing and narrow source-row wrapping.
- Shared colors and controls are reused. Review screenshots are in the current chat.
- The browser's Grammarly extension added body attributes and caused a development hydration warning; no application exception was observed in the review.
- This establishes a first reviewable foundation. Full dashboard adoption and user agreement remain checkpoint 2 work; future business screens are not implemented by the component guide.

## Button refinement

Founder rejected the original heavy button treatment. Use medium-weight labels, 6px corners, solid primary, white outline secondary, borderless ghost actions and a solid quiet disabled fill. Preserve 44px targets and keyboard focus. Remove ornamental arrows from actions that do not navigate. These changes are under local review before deployment.
