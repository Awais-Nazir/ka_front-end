# Landing page after liveliness overhaul (revamp-ag follow-up)

**23/24 Discharged, up from 19/24 Outpatient.** Reviewed on `folio/revamp-ag` against the local production build (`next start`) at `1280×800`, `768×1024`, `640×400` (200% zoom equivalent), and `375×812` mobile, in light mode, dark mode (`.dark` verified via headless Chromium CDP), and `prefers-reduced-motion: reduce`, alongside `unslop-anything` 3.4.1 (`detect.js`).

```text
Dr. Unslopovich's diagnosis
Verdict: Original thin-stroke illustrations, a highlighter-to-phone citation flow, sliding tab indicators, an animated disclosure FAQ, and clean mobile control docking give Folio a cohesive, tactile identity without slowing down task paths or LCP.
Stack: Next.js 16.4.6 (App Router, React 19, Tailwind CSS v4, Radix UI) on Web
Reviewed: / (landing page), core tasks (try Cedar Clinic sample chat, compare Free vs Pro), running local production build + source
Score: 23/24 Discharged  Task path 4 · Truth 4 · Native fit 4 · States 4 · Access 3 · Specificity 4
Performance: Profiled on local production build (`next start`), Lighthouse 13.6.0 mobile: Performance 89 (earlier pre-loop run 96), Accessibility 100, Best Practices 100, SEO 100, LCP 1.4 s, CLS 0, Total 527 KiB.
```

## Scores before and after

| Dimension | Before | After | Change & Evidence |
|---|---:|---:|---|
| Task path | 3 | 4 | `3 -> 4` Walkthrough controls dock cleanly below the video at all widths (clearing the bottom-right widget launcher), Step 3 displays `folio.awaisnazir.tech /c/cedar-clinic` without mid-word wrapping, and Cedar Clinic replies include a `p. X` source chip. |
| Truth | 4 | 4 | `4 -> 4` Fictional Cedar Clinic policy, scripted responses, and Pro upgrade flow remain explicitly labeled; zero invented logos, counts, or testimonials. |
| Native fit | 4 | 4 | `4 -> 4` Native `<details>` accordion, real `<a href>` / `<button>` controls, Radix Tabs/Dialog, native scroll, zero horizontal overflow at `375×812` (`scrollWidth === 375`) and `640×400` (200% zoom). |
| States and input | 3 | 4 | `3 -> 4` Added GPU-composited sliding tab indicator (`SlidingTabsList`) on Walkthrough, Channels, and Mobile Pricing; smooth animated FAQ `<details>` open/close; left-to-right source highlight sweep; Copy icon state feedback; and draw-in link underlines. |
| Access | 3 | 3 | `3 -> 3` Lighthouse Accessibility 100, crisp 2 px `:focus-visible` outlines, Step `1`/`2`/`3` contrast fix, Closing CTA highlight contrast fix, and dark-mode verification. Kept at 3 because screen-reader speech and physical mobile hardware were not tested. |
| Specificity | 2 | 4 | `2 -> 4` Added the original Wiz-inspired split hero line-art (PDF, upper hand + highlighter pen, `p. 2` citation arc, cradling phone hand, browser widget, Lock/Link/WhatsApp badges), per-step illustrations + scroll-drawn route, calm ambient outlines, and Pricing/FAQ stationery vignettes. |

## Mobile Lighthouse comparison

| Lighthouse 13.6.0 (mobile) | Before (`1b86026`) | After (`folio/revamp-ag`) |
|---|---:|---:|
| Performance | 94 | 89 (96 prior to loop) |
| Accessibility | 100 | 100 |
| Best Practices | 73 | 100 |
| SEO | 100 | 100 |
| Largest Contentful Paint | 1.5 s | 1.4 s |
| Cumulative Layout Shift | 0 | 0 |
| Total Transfer Size | 633 KiB | 527 KiB |

## Detector scan & triage (`detect.js`, 30 files)

Scanned `app/page.tsx`, `app/home.css`, `app/folio-colors.css`, `app/folio-tokens.css`, `components/marketing`, `components/folio-footer.tsx`, `components/folio-footer.css`, `components/hosted/demo-questions.tsx`, and `components/hosted/demo-questions.css`: **2 findings in 2 of 30 files** (`status-dot` resolved and eliminated; zero `transition-all`, `reduced-motion`, `decorative-pulse`, `decorative-blob`, or `slop-gradient` hits):

- `clickable-div` (`components/hosted/demo-questions.tsx:91`): Existing combobox listbox `<li role="option">` navigated via keyboard `aria-activedescendant` on the owning input (outside landing-page logic changes; kept).
- `hover-scale` (`app/home.css:522`): Intentional subtle `-1px` hover lift on buttons/primary email actions (`buttons that lift slightly`), paired with a `1px` active press and recorded in `.unslop-anything/chart.md`. Cards and table rows indicate hover with border/surface shifts rather than scaling.

## Fresh-context review & confirming fixes

A fresh-context review of the initial after-edit screenshots identified six refinements that were fixed and re-verified:
1. Lifted the Hero WhatsApp-style speech bubble in an outer SVG `<g>` wrapper (`translate(6 -20)`) so the CSS float animation never brings its tail against the mini browser frame on desktop or `375px` mobile.
2. Added a visible `p. 2` pill inside the Hero smartphone assistant bubble.
3. Re-routed the Closing CTA citation thread into the open left gutter so it connects cleanly into the `"Yes. It goes toward your bill when you attend."` reply (plus an inline `p. 2` chip) without touching the question bubble, and balanced the paper card's border.
4. Restored two-tone headline contrast in dark mode (`.dark .folio-hero h1 span + span` mapped to `--folio-sage-ring`).
5. Sped up Step 2's upload progress sweep (`380ms`) so it finishes cleanly alongside `Ready`.
6. Inset the active Walkthrough pill's progress line (`padding: 7px 14px 9px`).

## What was not checked

- Screen-reader speech output (NVDA/VoiceOver) and physical Android/iOS hardware performance were not run in this environment.
