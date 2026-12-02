# Landing page follow-up

**23/24, up from 20/24.** This is the unslop-anything rubric applied by review. The detector reports source patterns separately.

| Dimension | Before | After | Evidence |
|---|---:|---:|---|
| Task path | 3 | 4 | Pointing at a plan value identifies its row and header. Keyboard users can focus either plan heading to follow the column. |
| Truth | 4 | 4 | The clinic policy and replies retain their explicit demo labels. |
| Native fit | 4 | 4 | Native scrolling, anchors, details and form controls still work. The PDF pane can scroll to its source while the outer page stays in place. |
| States and input | 3 | 4 | The sampled public page and both dialogs have visible keyboard focus. Question chips, primary actions and links respond to input. |
| Access | 3 | 3 | The 12 browser configurations passed. Screen-reader speech and physical Android hardware remain unverified. |
| Specificity | 3 | 4 | A clause bracket on a policy sheet echoes the reply outline. The walkthrough shows Folio's own product before playback. |

## Mobile performance

| Lighthouse 13.0.1, local production build | Before | After |
|---|---:|---:|
| Performance | 86 | 84 |
| Accessibility | 100 | 100 |
| Largest Contentful Paint | 3.92 s | 3.96 s |
| Cumulative Layout Shift | 0 | 0 |
| Transferred | 691 KiB | 633 KiB |

One cold simulated mobile run per build. The hero description was the LCP element in both. Initial transfer meets the 1 MB limit. The simulated Lighthouse result exceeds the 2.5 s LCP target.

In a separate Chromium test with applied throttling (375 px, 150 ms latency, 1.6 Mbps down, 0.75 Mbps up and 4× CPU slowdown), three fresh contexts measured LCP at 1.864, 1.608 and 1.900 s. The median was 1.864 s. This is a controlled browser measurement on the development machine.

## Browser and source checks

- At 375, 768 and 1280 px, tested light and dark styling with reduced motion on and off. The production light override was checked first. Dark styling was enabled only inside the test browser.
- Hero text and controls measured at least 6.25:1. The two drawings stayed clear of text. At 320 px and 200% desktop zoom, the settled page fit its viewport.
- The sample question highlighted its source. The zoomed PDF scrolled internally, the matching question list responded to arrows and Enter, and the mobile comparison tabs responded to the keyboard. Focus checks covered 63 homepage targets, five in the source dialog and seven in the pricing dialog.
- An independent screenshot review caught a blank walkthrough player before scrolling. Smaller WebP posters now show Folio's actual interface there. The reviewer confirmed the fix and the tighter mobile artwork placement.
- The production build, ESLint, TypeScript and all eight existing frontend tests passed.
- The requested detector path, src/, does not exist. Scanning the actual 21 landing sources returned three matches. The recording dot is a progress indicator. The combobox option is operated through the input with arrows and Enter. The hover-scale match points to a two-pixel translation near an underline scale rule. The card does not grow. These were retained after checking their behavior.

## Design constraints

The hero uses original, static inline SVG and existing colours. It needs no ambient timer, external art, gradients, shadows or extra font. Section headings rise 10 px over 380 ms once. The three-step line draws once. Reduced motion leaves all content visible. FAQ expansion and the recording selector no longer animate layout dimensions. The mobile walkthrough starts with a light poster and reserves its space before the full-size image loads.

The sage comparison, ruled table, source marker, page order, copy, actual font pairing, Cedar Clinic script and forced light mode are preserved. The share snippet uses the existing body face to keep the English homepage within two font families. Auth, dashboard, backend, navigation structure and routes were outside this pass.

