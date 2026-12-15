# Brand Guidelines: ON File Compress

## 1. Identity
- **Wordmark**: `ON File Compress` (exact casing and spacing).
- **Tagline**: "Your images, ready for anything."
- **Description**: "Compress, convert, resize, and refine images in one workspace."
- **Voice**: Direct, honest, technical when helpful, never hype-driven. State real byte sizes, real format support, and clear limits. Never use buzzwords ("revolutionary", "seamless", "AI-powered" for non-AI tools) or em dashes.

## 2. Logo Mark and Clear Space
The custom SVG symbol (`components/brand/BrandLogo.tsx`) represents a cropped file frame with an inward compression chevron and corner fold, recognizable at 16px favicon scale and 32px header scale.
- Minimum mark size: 20px in UI, 16px in favicon.
- Clear space: at least 25% of the mark height on all four sides.
- Do not place the mark inside a generic rounded-square letter monogram.
- Color usage: orange accent chevron on dark/light neutral frame, or monochrome ink when required.

## 3. Color Palette
Canonical tokens live in `design-system/tokens.css`. Components must consume semantic CSS variables (`--color-bg`, `--color-surface-1`, `--color-brand`, etc.) rather than raw hex values.

| Role | Dark Default | Light Mode | Verified Contrast Target |
| :--- | :--- | :--- | :--- |
| Canvas | `#0B0D0F` | `#F5F6F7` | Base layer |
| Surface 1 | `#121619` | `#FFFFFF` | Cards, navbar, sidebar |
| Surface 2 | `#1B2227` | `#EEF0F2` | Inputs, secondary panels |
| Surface 3 | `#242B31` | `#E4E8EB` | Active/hover surface |
| Text Primary | `#F3F4F6` | `#16191D` | > 14:1 on Canvas/Surface 1 |
| Text Secondary | `#B8C0C8` | `#515B65` | > 6:1 on Surface 1 |
| Brand Primary | `#F97316` (text `#111111`) | `#C2410C` (text `#FFFFFF`) | > 5.8:1 (WCAG AA) |
| Brand Strong | `#EA580C` (text `#111111`) | `#9A3412` (text `#FFFFFF`) | > 4.5:1 (WCAG AA) |
| Brand Text | `#FB923C` | `#C2410C` | > 5.4:1 on Canvas |

## 4. Typography
- **Display / Headings**: Bricolage Grotesque (weights 500, 700).
- **Body / UI**: Inter (weights 400, 500, 700).
- **Body size**: 16px default; 13px to 14px reserved for metadata badges, dimensions, and byte readouts.
- **Tabular numbers**: Always apply `tabular-nums` to file sizes, dimensions, percentages, and progress counters.

## 5. Gradient and Glass Policy
- Maximum one static orange-to-black gradient region per page. Never apply gradients to text.
- Maximum one OS-inspired translucent glass control bar per page, strictly over an image preview, with a solid fallback when `backdrop-filter` is unsupported.
- Navigation bars, sidebars, forms, tables, and ordinary cards must remain solid with crisp 1px borders.

## 6. Iconography
- Single consistent icon set (`lucide-react`, 1.75px stroke) for UI actions, chosen strictly for functional relevance.
- No emoji used as functional icons.
- Decorative icons carry `aria-hidden="true"`. Icon-only buttons carry explicit `aria-label`.
