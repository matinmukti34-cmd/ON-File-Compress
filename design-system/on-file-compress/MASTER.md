# ON File Compress Master Design System

## Design Read
Reading this as: image-processing utility web application for everyday and web creators, in a restrained orange-on-dark studio utility style with controlled OS-inspired image-overlay glass, dial ENERGY 2 / RHYTHM 3 / MOTION 1.

## Explicit Overrides
- `OVERRIDE: generic/default product hue -> orange #F97316 (dark) and #C2410C (light) [brand: user brief]`
- `OVERRIDE: generator Glassmorphism + Flat Design -> one restrained image-overlay glass surface per page; solid surfaces elsewhere [catalog K4]`
- `OVERRIDE: multiple decorative gradients -> one static orange-to-black gradient region per page; no gradient text [catalog C2]`
- `OVERRIDE: generator light-first/dark-mode caution -> dark default with fully designed light and system modes [brand: user brief]`
- `NO-PROOF: user supplied none (social proof, user counts, testimonials, and benchmark claims omitted)`
- `SKILL-NOTE: ui-ux-pro-max and ui-skills are catalog-only entries in this environment; design system is derived directly from the Master Prompt and filtered through antislop + antislop-ui`

## Decision Reasons (R-31)
- **Color**: Dark charcoal base (`#0B0D0F`) keeps photographic previews color-accurate; orange (`#F97316` dark / `#C2410C` light) marks primary processing actions and active states without competing with image hues.
- **Typography**: Bricolage Grotesque gives headings a crisp, geometric tool personality; Inter keeps dense dimensions, file sizes, and form labels legible at 13px to 16px.
- **Layout**: Asymmetric split hero pairs the value proposition directly with an interactive dropzone so users can start processing immediately; subsequent landing sections alternate rhythm (feature workbench strip, capability matrix, privacy split) instead of repeating card grids.
- **Glass overlay**: At most one translucent floating control bar over an image preview per page (with solid fallback) separates overlay controls from the photo beneath without flattening navigation or cards.
- **Motion**: MOTION 1 (hover/focus transitions 120ms to 200ms, zero infinite loops, full `prefers-reduced-motion` support) keeps the workspace calm and predictable during file work.

## Page Overrides
- **Landing (`/`)**: Uses the single static orange-to-black backdrop region behind the split hero and interactive dropzone.
- **Tool Workspaces (`/compress`, `/convert`, `/resize`, `/enhance`, `/remove-background`)**: Solid two-pane workbench (controls + preview/queue) with optional single floating glass toolbar over the active image preview.
- **Authenticated Shell (`/dashboard`, `/history`, `/settings/*`)**: Solid collapsible desktop sidebar + compact mobile drawer; no stat-card template row unless backed by real stored history.
- **Auth Pages (`/login`, `/signup`, `/forgot-password`, `/reset-password`)**: Focused single-column solid card over quiet neutral canvas with clear inline validation and password-manager autocomplete support.
