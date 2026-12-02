# Liveliness research and design notes

Reviewed `wiz.io`, `craft.do`, and `heidihealth.com` in desktop browser sessions alongside Folio's current `1b86026` landing page (desktop `1280×800` and mobile `375×812`).

## What I learned

- **`wiz.io`**: Pairs a direct left-aligned headline and primary action with a large right-hand thin-stroke (`1.5–2px`) line-art focal scene. Soft tinted fills keep illustrations airy, while hands interacting with objects (holding a wand above, cradling the central form below) anchor the composition. Continuous thin loops carry small circular icon badges with gentle idle motion on only a couple of accents so the page never feels frantic.
- **`craft.do`**: Uses warm paper surfaces and faint architectural drafting rules so the page reads like stationery rather than sterile white web cards.
- **`heidihealth.com`**: Uses editorial serif headings paired with a clean segmented pill tab switcher whose active indicator slides smoothly across modes without jumping layout.
- **Current Folio baseline (`1b86026`)**: Functional and readable, with strong Cedar Clinic source-highlighting mechanics, but visually flat across the hero, three-step band, pricing, FAQ, and closing sections. On mobile (`375px`), the walkthrough dot pills collide with the playback bar over the bottom of the video, and Step 3's phone preview wraps `folio.awaisnazir.tech` mid-word.

## What I decided for Folio

1. **Original Wiz-inspired inline SVG artwork in Folio's own palette**:
   - Use thin forest-green/slate strokes (`1.6–1.75px`) with soft tinted slate-sage (`--info-bg` / `--info-edge` mixes), warm paper (`--surface-1`), and signature clay (`--source-fill` / `--source-ink`) fills—zero purple/indigo, zero external image requests, and native dark-mode token support.
   - **Hero**: Move to a balanced split layout on desktop (`>= 960px`) with the existing copy on the left and a large custom inline SVG scene on the right: a ruled business PDF page with price lines and a `p. 2` chip, an upper hand guiding a highlighter pen across the target line, a lower hand cradling a phone chat bubble, floating round Lock, Link, and WhatsApp-style badges, and a mini browser widget. Runs a calm 7.6 s continuous Wiz-inspired loop (pen sweep + clay highlight fill, traveling citation dot down through `p. 2` into the phone reply, animated dashed track streams + sharing signal toward the browser widget, and gentle float on the badges and phone cradle) with zero motion under `prefers-reduced-motion: reduce`.
   - **Live in three steps**: Add original mini line-art illustrations for each step (hand-signed account card with tick badge, PDF gliding into a private folder tray with Lock badge, and phone/WhatsApp + browser widget card fixing the URL wrap) connected by a scroll-drawn SVG route path.
   - **Quiet line-art anchors in Pricing, FAQ, and Closing CTA**: Small stationery/ledger vignettes with calm continuous loops (`6.8 s` highlight sweep + traveling clay signal to floating seal badge in Pricing; `7.2 s` envelope note peek + highlight sweep + traveling green signal to floating chat badge in FAQ) and a connected citation thread in the closing example so no long scroll band sits as bare text on flat color.
2. **Calm living background and section rhythm**:
   - Add a featherweight inline-SVG paper-stipple texture and faint architectural folio margin rules/drifting page outlines (pure `transform` GPU drift, zero `backdrop-filter` or `feTurbulence` paint lag) so sections flow with subtle depth while keeping `CLS = 0` and fast mobile LCP.
3. **Consistent, tactile interaction and motion grammar**:
   - Centralize shared motion curves and durations in `app/folio-tokens.css` (`--folio-motion-ease`, `--folio-motion-duration`, `--folio-motion-detail-duration`, `--folio-motion-draw-duration`).
   - Add a reusable GPU-composited **sliding tab indicator** (`ResizeObserver` + `transform: translate3d` + `scaleX`) for Channels (`Link` / `On your website` / `Both`), Mobile Pricing (`Free` / `Pro`), and Walkthrough tabs (replacing bare dots with labeled controls that clear the mobile preview).
   - Animate the FAQ `<details>` accordion cleanly (smooth chevron rotation, left accent indicator, and content arrival; progressive `interpolate-size` block-size transition where supported, zero layout jank), upgrade the Cedar Clinic PDF marker to a left-to-right sweep (`scaleX`), and refine hover, 1 px press, draw-in underlines, and `:focus-visible` outlines everywhere.
   - Honor `@media (prefers-reduced-motion: reduce)` strictly: all line-art renders fully drawn and static immediately with zero drifting or sweeps.
