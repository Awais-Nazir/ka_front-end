# Visual Authority Research & Direction Selection

Design research conducted on live sites across healthcare, financial infrastructure, software, and public institutions to establish Folio's authoritative light-mode color and typography system.

---

## 1. Benchmark Sites Analyzed (9 Sites Across 4 Categories)

### Health & Clinics

#### 1. Mayo Clinic (`mayoclinic.org`)
- **Backgrounds:** Pure white `#ffffff` primary layer (`--mc-color-layer-primary-default`), cool light neutral bands `#f1f2f2` / `#ebebeb`, pale clinical blue washes (`#d7fafe` / `#c3e6fe` fading into white), and `#080808` dark hero / `#002443` deep navy institutional footer.
- **Text colors:** `#080808` primary ink, `#686868` secondary copy, `#595959` captions; `#ffffff` on dark navy bands.
- **Accents:** `#0057b8` (Mayo clinical royal blue) strictly reserved for primary actions and interactive wayfinding; `#009998` teal and `#009cde` sky as calm supporting markers.
- **Fonts:** `mayo-display` / Georgia serif display headings (`40px`–`76px`) paired with `mayo-sans` (`16px`, `1.5` leading) body copy.
- **Tinted & deep sections:** Anchors high-credibility dark top/bottom bookends (`#080808` / `#002443`) around ultra-high-contrast `#ffffff` + `#f1f2f2` patient utility bands.
- **Why it feels authoritative:** Uncompromising ink-on-white contrast paired with disciplined royal-blue interaction cues communicates clinical certainty with zero decorative noise.

#### 2. One Medical (`onemedical.com`)
- **Backgrounds:** `#ffffff` clean content canvas, `#f5f3ef` warm parchment editorial strips, `#eef6f4` calm mint-sage feature surfaces, and `#004d49` deep forest-teal CTA banners and footer.
- **Text colors:** `#2a2927` warm charcoal ink on light, `#004d49` deep forest-teal section headers, `#ffffff` on `#004d49`.
- **Accents:** `#004d49` forest-teal primary buttons on light surfaces, `#ffc776` warm golden-amber CTA pills exclusively on deep banners, `#0578ff` display highlights.
- **Fonts:** `GT Super Display` serif headings paired with `Ginto` geometric sans body (`16px`).
- **Tinted & deep sections:** Alternates white, subtle mint-sage card strips, and grounding `#004d49` dark forest bands so health administration reads approachable yet solid.
- **Why it feels authoritative:** Careful restraint—each section uses at most one muted tint plus deep dark-green anchor blocks that prevent clinical sterility while keeping text razor legible.

### Finance & Payments

#### 3. Stripe (`stripe.com`)
- **Backgrounds:** Crisp `#ffffff` primary canvas divided by architectural `1px` vertical grid hairlines, alternating with `#f6f9fc` cool ice-slate bands, and dropping into `#0a2540` deep midnight navy for API/enterprise infrastructure blocks.
- **Text colors:** `#0a2540` midnight navy headings, `#425466` cool slate body copy, muted `#ffffff` / slate on `#0a2540`.
- **Accents:** `#635bff` / `#533afd` focused primary action buttons and inline links; `#0a2540` secondary utility buttons.
- **Fonts:** Single cohesive neo-grotesque family (`Sohne`, weights `400`, `500`, `600`, tight display tracking) plus monospace for code snippets.
- **Tinted & deep sections:** Alternates `#ffffff` and `#f6f9fc` across adjacent sections before isolating complex interactive previews inside deep `#0a2540` navy containers.
- **Why it feels authoritative:** Architectural `#0a2540` + `#f6f9fc` slate contrast with single-family precision typography looks like audited financial infrastructure rather than marketing fluff.

#### 4. Wise (`wise.com`)
- **Backgrounds:** `#ffffff` primary background (`--color-background-screen`), `#ecefe9` warm stone bands, subtle cool slate card fills, and `#163300` deep olive-forest inverted blocks.
- **Text colors:** `#0e0f0c` primary ink, `#454745` / `#5d7079` secondary/muted slate.
- **Accents:** `#163300` dark ink on `#9fe870` lime pills, `#0097c7` utility links, `#008026` live metric positives.
- **Fonts:** Condensed display headlines paired with `Inter` (`16px`, `1.5` leading, `tabular-nums`) for all fee calculators and tables.
- **Tinted & deep sections:** Light `#ffffff` and `#ecefe9` sections hold transparent rate/fee tables, while deep `#163300` blocks punctuate major milestones cleanly.
- **Why it feels authoritative:** Neutral bright calculation surfaces paired with tabular `Inter` figures signal radical fee transparency and banking accuracy.

#### 5. Mercury (`mercury.com`)
- **Backgrounds:** `#fbfcfd` alabaster and `#ffffff` raised cards, `#f4f5f9` / `#ededf3` cool neutral bands, and `#1e1e2a` / `#171721` deep obsidian-navy interactive showcase and footer bands.
- **Text colors:** `#1e1e2a` emphasized headings, `#272735` body copy, `#535461` subdued text; `#ffffff` and `#c3c3cc` on inverted sections.
- **Accents:** `#5266eb` muted sapphire-periwinkle CTAs with subtle `#5266eb1a` badges and `IBM Plex Mono` metadata tags.
- **Fonts:** `Arcadia` sans across headlines and body alongside `IBM Plex Mono` for account numbers, limits, and micro-labels.
- **Tinted & deep sections:** Calm alabaster UI cards sit on soft `#f4f5f9` layers, punctuated by dark `#1e1e2a` bands for high-focus capability proofs.
- **Why it feels authoritative:** Low-saturation slate neutrals and monospace financial details convey disciplined fiduciary custody.

### Software & Messaging

#### 6. Intercom (`intercom.com`)
- **Backgrounds:** Disciplined alternation between `#ffffff` white and `#faf9f6` off-white across all full-width sections, with layered internal surfaces (`#f4f3ec`, `#e7e3db`) and `#dedbd6` registration hairlines.
- **Text colors:** `#000000` / `#111111` strong ink (`#000000cc` secondary, `#6a7282` muted captions).
- **Accents:** Sharp `#111111` black pill CTAs paired with sparse `#0007cb` blueprint registration markers.
- **Fonts:** Crisp geometric sans headings (`MediumLL` / `Saans`, tight tracking) paired cleanly with light editorial serif body and monospace technical labels.
- **Tinted & deep sections:** Light mode throughout, relying on tone changes and structural hairline borders rather than heavy color blocks.
- **Why it feels authoritative:** Strict geometric layout discipline and whisper-quiet neutrals make product UI captures stand out immediately.

#### 7. Vercel (`vercel.com`)
- **Backgrounds:** Deep obsidian contrast with `1px` architectural translucent hairlines (`--ds-gray-alpha-400`) and single-step lifted surface cards (`bg-background-100`).
- **Text colors:** Stark `#ededed` primary ink paired with `#a1a1a1` secondary lead-in phrases.
- **Accents:** Monochromatic inverted pill CTAs plus crisp `#0071f6` blue strictly inside architectural diagrams.
- **Fonts:** Unified `Geist Sans` across display (`64px`, `600`, `-0.06em` tight tracking) and UI copy (`14px`–`18px`), paired with `Geist Mono`.
- **Tinted & deep sections:** Architectural hairline grids partition capabilities cleanly without decorative shadows or gradients.
- **Why it feels authoritative:** `Geist`'s razor-sharp geometry and tight negative heading tracking communicate engineering rigor immediately above the fold.

### Publishing & Public Institutions

#### 8. GOV.UK (`gov.uk`)
- **Backgrounds:** `#ffffff` primary body canvas, `#f4f8fb` pale icy blue-slate bands for utility cookie bars and footer, and `#1d70b8` deep institutional blue top hero banner.
- **Text colors:** `#0b0c0c` near-black text across light sections, `#484949` / `#505a5f` secondary captions, `#ffffff` on hero banner.
- **Accents:** `#00703c` civic emerald action buttons, `#1a65a6` underlined links, `#ffdd00` unmistakable high-contrast focus indicator, `#ca3535` errors.
- **Fonts:** Unified institutional grotesque (`GDS Transport`, `400` and `700` bold, `19px` desktop reading scale).
- **Tinted & deep sections:** Single full-bleed `#1d70b8` institutional header anchors navigation, followed by stark white rules with `4px` blue and `1px` `#cecece` structural dividers.
- **Why it feels authoritative:** Zero ambiguity—near-black ink on white/ice-slate, consistent focus halos, and structured rules prioritize civic reliability over style trends.

#### 9. Financial Times (`ft.com`)
- **Backgrounds:** Signature `#fff1e5` print stock punctuated by `#f2dfce` / `#f2e5da` tonal card strips and `#262a33` dark slate financial bookends (ticker strip + dark promo/footer bands).
- **Text colors:** `#33302e` warm charcoal primary text, `#4d4845` secondary, `#807973` timestamps; `#ffffff` on `#262a33` dark slate.
- **Accents:** `#0d7680` FT teal links/controls, `#990f3d` claret editorial eyebrows, `#0f5499` institutional blue references.
- **Fonts:** High-contrast display serif (`Financier Display`) paired with functional sans UI (`Metric 2`) and tabular numerals across financial figures.
- **Tinted & deep sections:** Tinted `#f2dfce` slices and `#262a33` dark slate bands separate distinct content modes on a dense page.
- **Why it feels authoritative:** Clear typographic hierarchy and dark slate bookends frame complex density without visual fatigue.

---

## 2. Three Complete Design Directions Considered

### Direction A — "Clinical & Clean" (CHOSEN)
- **One-line character:** Clinical white and cool ice-slate surfaces anchored by deep admiralty navy sections, clinical cobalt CTAs, and archival amber highlighter citations.
- **Palette:**
  - Page `#F9FBFD` · Alternate Slate `#EEF3F8` · Tint Well `#F3F6FA` · Raised Surface `#FFFFFF` · Document Viewer Canvas `#E2E9F1` · Deep Section `#0A223B` (Elevated Deep `#112D4B`)
  - Text: Strong `#0A192F` · Body `#1E2D3D` · Muted `#4A5B6E` · On-Deep `#FFFFFF` / `#CBD8E6` · Link `#0E4FA8`
  - Primary Action `#0F52B5` (hover `#0B3F8F`, pressed `#082F6B`) · Soft Tint `#E6EFFA`
  - Source Highlight: Fill `#FEF0C3` · Ink `#7C3608` · Rule `#B45309` (On-Deep Highlight `#FDE68A`)
  - Borders: Hairline `#D4DFEB` · Strong `#94A6B8` · Interactive Control `#687D94`
  - States: Success (`#E6F4EC` / `#1D7A4C` / `#115232`) · Warning (`#FEF4D6` / `#9A6304` / `#6E4400`) · Error (`#FDECEC` / `#B4232E` / `#8E1721`) · Info (`#E8F1FC` / `#1D63B8` / `#0E4185`)
- **Fonts (2 families, 2 WOFF2 files):**
  - Display & UI: **Geist** (`geist-variable.woff2`, weights `400`, `500`, `600`, `700`; SIL OFL 1.1; tight `-0.03em` display tracking, `tnum` enabled on tables/badges)
  - Monospace / Citations / Code: **IBM Plex Mono** (`ibm-plex-mono.woff2`, weight `400`; SIL OFL 1.1)
- **Example section treatment:** Clean layered `#F9FBFD`->`#FFFFFF` architectural ledger hero with `#0A192F` single-ink `Geist 700` headline, transitioning into `#EEF3F8` cool slate 3-step cards and dropping into `#0A223B` deep admiralty navy for the live Cedar Clinic sample workspace.

### Direction B — "Editorial & Confident"
- **One-line character:** Neutral stone-white broadsheet with dark charcoal ink, deep claret accents, and serif headlines inspired by Financial Times and Intercom.
- **Palette:**
  - Page `#FAFAFB` · Alternate Stone `#EFEFF2` · Raised `#FFFFFF` · Viewer Canvas `#E3E5EA` · Deep `#1A2029`
  - Text: `#111317` · `#2B303A` · `#565E6B` · Accent `#8E1B3A` (hover `#6E132C`, pressed `#510C1F`) · Source Highlight `#FEF0C3` / `#7C3608`
- **Fonts (2 families, 4 WOFF2 files):** **Source Serif 4** (`600`, `700`) headlines + **Public Sans** (`400`, `600`) UI.
- **Example section treatment:** Neutral light stone hero topped with crisp `1px` broadsheet rules, paired with `#1A2029` charcoal editorial preview band.
- **Why not chosen:** Feels slightly geared toward media/publishing institutions rather than day-to-day clinics, advisors, and service front desks buying SaaS tooling.

### Direction C — "Deep & Institutional"
- **One-line character:** Stark white civic utility sheet with royal blue headers and civic emerald primary controls modeled on GOV.UK and Cleveland Clinic portals.
- **Palette:**
  - Page `#FFFFFF` · Alternate Ice `#F2F6FA` · Raised `#FFFFFF` · Viewer Canvas `#E5ECF4` · Deep `#113B66`
  - Text: `#0B0C0C` · `#1D2939` · `#475467` · Primary Action `#006B47` (civic emerald) · Links `#1152A4` · Source Highlight `#FFF0B3` / `#7A4100`
- **Fonts (2 families, 4 WOFF2 files):** **Public Sans** (`400`, `600`, `700`) + **IBM Plex Mono** (`400`).
- **Example section treatment:** High-contrast `#113B66` institutional banner followed by boxed `#FFFFFF` utility grids separated by `4px` rule bars.
- **Why not chosen:** Civic-government green + heavy royal framing reads slightly bureaucratic for small-business clinic/office owners setting up a friendly customer front desk.

---

## 3. Decision Rationale: Why Direction A ("Clinical & Clean") Fits Folio Best

1. **Moves decisively past "soft stationery":** Eliminates warm cream (`#f6f1e7`), terracotta clay (`#8c3f2b`), pastel sage (`#d3e1d4`), and literary Newsreader serif—replacing them with cool alabaster/ice-slate structure (`#F9FBFD` / `#EEF3F8`) and `#0A223B` admiralty navy proven across Stripe, Mayo Clinic, and Mercury.
2. **Sharp visual contrast for the signature citation moment:** Switching the source highlighter mark to warm archival amber-gold (`#FEF0C3` background with `#B45309` left marker and `#7C3608` text) ensures every source snippet stands apart immediately against cool blue/slate interfaces—without resembling terracotta or decoration.
3. **Single-family typographic authority at half the byte weight:** Consolidating headlines and body onto variable **Geist** (`69 KB`, `font-display: swap`) paired only with **IBM Plex Mono** (`14 KB`) drops unused font files cleanly within the 2-family / 4-file ceiling while giving headlines tighter `-0.03em` neo-grotesque weight (`600`–`700`) and crisp `tabular-nums` alignment in pricing and usage metrics.
