# Artwork and asset credits

## Original artwork authored for Folio

All new landing-page illustrations and ambient motifs are original inline SVG paths authored specifically for Folio, styled with the existing CSS token palette (`app/folio-colors.css`) and requiring zero external asset downloads or third-party licences:

- **Hero composition** (`components/marketing/hero-illustration.tsx`): Ruled policy PDF sheet with `p. 2` source chip, upper hand guiding a highlighter pen across the target line, lower hand cradling a phone chat reply, mini browser widget, WhatsApp-style bubble, lock badge, and link badge.
- **Three-step vignettes & connector** (`components/marketing/section-art.tsx`, `components/marketing/how-it-works.tsx`): Step 1 intake card and signing pen, Step 2 PDF gliding into a private folder tray with lock badge, Step 3 phone/browser sharing paths, and the scroll-drawn step route.
- **Pricing, FAQ & Closing vignettes and ambient outlines** (`components/marketing/section-art.tsx`, `components/marketing/product-demo.tsx`, `components/marketing/closing-section.tsx`): Ledger seal vignette, stationery correspondence vignette, closing citation thread, and subtle ambient page contours.

## Third-party icons, fonts, and existing assets

| Asset / Library | Source URL | Licence | Attribution required |
|---|---|---|---|
| **Lucide Icons (`lucide-react`)** | https://lucide.dev/ | ISC License (portions derived from Feather under MIT; verified in `node_modules/lucide-react/LICENSE`) | No (licence notice stays with bundled source) |
| **Newsreader, Hanken Grotesk, IBM Plex Mono, Noto Naskh Arabic** | `public/fonts/*-OFL.txt` | SIL Open Font License 1.1 | No (OFL files included in `public/fonts/`) |
| **Demo videos, preview WebPs, Cedar Clinic PDF renders & builder portrait** | `public/demos/*`, `public/awais-nazir.webp` | First-party Folio project assets | N/A |
