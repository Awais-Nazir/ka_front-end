# Landing page before liveliness overhaul (revamp-ag baseline)

Reviewed `http://127.0.0.1:3160` at commit `1b86026` in headless Chromium (`1280×800` desktop and `375×812` mobile), plus source scan via `unslop-anything` 3.4.1 (`detect.js`).

```text
Dr. Unslopovich's diagnosis
Verdict: The interactive Cedar Clinic demo is distinctive and honest, but flat monochrome bands, static corner sketches, abrupt tab swaps, and crowded mobile walkthrough dots leave the page feeling static.
Stack: Next.js 16.4.6 (App Router, React 19, Tailwind CSS v4, Radix UI) on Web
Reviewed: / (landing page), core tasks (try Cedar Clinic sample chat, compare Free vs Pro), running local production build + source
Score: 19/24 Outpatient  Task path 3 · Truth 4 · Native fit 4 · States 3 · Access 3 · Specificity 2
Performance: Profiled on local production build (`next start`), Lighthouse 13.6.0 mobile: Performance 94, Accessibility 100, Best Practices 73, SEO 100, LCP 1.5 s, FCP 1.5 s, CLS 0, TBT 280 ms, Total 633 KiB.
```

## Scores by dimension

| Review dimension | /4 | Reason |
|---|---:|---|
| Task path | 3 | Direct CTA, demo, and column tracing, but at `375px` the walkthrough dots collide with the play/fullscreen bar over the video preview and Step 3 wraps `folio.awaisnazir.tech` mid-word (`awaisnaz / ir.tech`). |
| Truth | 4 | Fictional Cedar Clinic policy and scripted demo labels are transparent; zero invented stats or logo walls. |
| Native fit | 4 | Real `<a href>`, `<button>`, `<details>`, Radix dialogs/tabs, zero horizontal scroll (`361px <= 375px`). |
| States and input | 3 | Crisp `:focus-visible` outlines exist, but tab switches snap without a sliding indicator, FAQ accordions snap with no transition, and cards/rows lack gentle tactile hover/focus polish. |
| Access | 3 | Lighthouse Accessibility 100 and clear focus rings, though mobile walkthrough controls crowd the bottom overlay and screen-reader speech was not tested. |
| Specificity | 2 | Hero, steps, pricing, FAQ, and closing sections read as plain text on flat solid blocks with minimal product storytelling outside the Cedar Clinic exhibit. |

## Baseline detector scan (`detect.js`, 25 landing-page files)

3 findings in 2 of 25 files (`0` critical, `1` noticeable, `2` minor):
1. `clickable-div` (`components/hosted/demo-questions.tsx:91`): `<li role="option" onClick>` inside the combobox listbox, keyboard-driven via `aria-activedescendant` on the input.
2. `status-dot` (`app/home.css:271`): 8 px `.folio-recording-dot` used as the walkthrough video tab selector.
3. `hover-scale` (`app/home.css:352`): `:hover { transform: translateY(-1px) }` on buttons/email links.
