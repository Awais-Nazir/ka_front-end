# Landing page before treatment

Reviewed the homepage at eb8aefc, the live page and local production Chromium at 375, 768, 1280 and 1920 px. The two tasks were trying a Cedar Clinic question and comparing Free with Pro. Local captures are in the workstation temp folder as folio-polish-before-<width>.png. The installed Codex skill was unslop-anything 3.4.1. Chart decisions are recorded in .unslop-anything/chart.md.

| Review dimension | /4 | Reason |
|---|---:|---|
| Task path | 3 | Direct demo anchor and working answers. Wide comparisons have no pointer guide from an amount to its plan. |
| Truth | 4 | The clinic, replies and example policy are explicitly identified. |
| Native fit | 4 | Native links, details, form, tablist and disclosure controls. |
| States and input | 3 | Buttons have focus and press states. Question chips and plain links use inconsistent feedback. |
| Access | 3 | Named controls and reduced-motion support. No assistive-technology session. |
| Specificity | 3 | The actual policy gives the page character. Several independent decorative entrances compete with it. |

**20/24.** These are reviewer ratings. Lighthouse is a separate measurement. A local cold production Lighthouse mobile run scored 86 performance and 100 accessibility, with LCP 3.9 s, CLS 0 and 691 KiB transferred. The LCP element was the hero description.

## Findings

- app/home.css:134 animates the stack, two sheets and a reply at load. Use one peripheral paper detail.
- components/marketing/pricing-section.tsx:32 gives the full comparison proper headers but no hover association. Preserve the table semantics.
- components/marketing/folio-faq.css:77 interpolates the answer grid height. Use the native disclosure and animate only the chevron.
- app/home.css:324 interpolates a playback indicator's width. Keep its meaning and remove the layout transition.

## Detector output and triage

The requested command printed `Cannot read src/`. This repo uses app and components at the root. Scanning app/page.tsx, app/home.css, components/marketing, components/folio-footer.tsx and components/hosted/demo-questions.tsx produced **2 findings in 2 of 21 files (1 noticeable, 1 minor)**.

- **status-dot**, app/home.css:318. The recording selector doubles as playback progress inside a named 44 px tab. Keep this functional indicator.
- **clickable-div**, components/hosted/demo-questions.tsx:91. This is a listbox option. The owning combobox handles arrows, Enter, Escape and aria-activedescendant. Preserve this single-tab-stop interaction.

The production light override, palette, fonts and authored copy are part of the baseline. Hardware Android and screen-reader speech were not measured.
