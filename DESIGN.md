# Design Reference — Figurku.id

Source of truth: `figure-order-flow.html` (working prototype, already built and validated). This file exists so the visual system can be implemented in Tailwind/React without re-deriving it from scratch.

## Concept

Kraft shipping-paper / ink-stamp docket aesthetic — grounded in Indonesian e-commerce packaging and courier culture (Shopee/Tokopedia packages, courier stamps), not a generic dark-mode SaaS template. The signature interaction is a rubber-stamp press animation on design approval ("DISETUJUI"), which doubles as the visible proof-of-approval backing the no-refund-after-print policy.

## Color Tokens

```css
--paper:      #EDE6D6   /* primary background */
--paper-2:    #E4DBC6   /* panel background */
--paper-3:    #F6F2E7   /* card/input background */
--ink:        #2B2620   /* primary text, borders */
--ink-soft:   #6B6255   /* secondary text */
--line:       #C9BFA6   /* dividers, inactive borders */
--stamp:      #B23A2E   /* approval stamp, price highlight, primary CTA accent */
--stamp-dim:  #E9C9C2
--carbon:     #31485A   /* secondary accent (scan line, one style swatch) */
--carbon-dim: #D6DEE2
--ok:         #4B6B4F   /* success states, completed steps */
--ok-dim:     #D7E0D3
```

## Typography

| Role | Font | Usage |
|---|---|---|
| Display | Courier Prime (700) | Headlines, step titles, stamp text, brand mark |
| Body | Inter (400/500/600) | Body copy, buttons, descriptions |
| Data | IBM Plex Mono (400/500/600) | Order IDs, prices, ticket-strip labels, timestamps |

## Key Components (already implemented in prototype)

- **Ticket strip header**: 5-segment step tracker (FOTO · GAYA · BAYAR · CEK · KIRIM), dashed perforation styling, completed steps get a ✓ in `--ok` color.
- **Upload zone**: dashed border, solid + `--ok` border once a file is selected.
- **Style/size cards**: bordered cards, selected state = solid `--ink` border + `--paper-2` background.
- **Approval stamp**: circular ring, `--stamp` color, `mix-blend-mode: multiply`, press-in keyframe animation (scale 2.4→0.92→1, rotate -14°→-9°). Text reads "SIAP CETAK" for physical orders, "SIAP UNDUH" for digital.
- **Preview stage**: graph-paper background pattern (subtle grid, evokes CAD/slicer software), quiet scan-line animation during generation, grayscale-to-color "develop" reveal.
- **Buttons**: `btn-primary` (solid ink), `btn-stamp` (solid stamp-red, used for the approval CTA specifically), `btn-ghost` (outline only).

## Implementation Note

When porting to React/Tailwind, extract these as Tailwind theme extensions (`tailwind.config.ts` → `theme.extend.colors`) rather than hardcoding hex values in components, so the palette stays centrally editable.
