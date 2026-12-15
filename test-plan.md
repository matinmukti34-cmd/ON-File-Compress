# Test Plan: ON File Compress

## 1. Automated Unit Tests (`npm test`)
- Magic-byte file signature validation (JPEG, PNG, WebP, AVIF, corrupt, zero-byte, spoofed extension, unsupported SVG/HTML).
- File policy enforcement (max size, max batch count).
- Safe filename sanitization (path traversal stripping, extension matching actual output MIME).
- Aspect-ratio and percentage resize calculations (locked, unlocked, upscale detection, invalid bounds).
- Pixel enhancement kernel functions (brightness, contrast, saturation, 3x3 sharpness, 3x3 denoise).
- Compression honesty logic (larger-than-source detection, exact byte delta calculation).

## 2. End-to-End Browser & Viewport QA (`npm run test:e2e`)
- Viewports verified: `375x812` (mobile), `768x1024` (tablet), `1024x768` (desktop/landscape), `1440x900` (wide desktop), `844x390` (mobile landscape).
- Zero horizontal overflow (`scrollWidth <= clientWidth`) on all tested routes and viewports.
- Core user flows:
  1. Guest compresses a valid JPEG, inspects before/after comparison via keyboard and slider, downloads output.
  2. Guest converts a transparent PNG to JPEG, sees transparency warning, picks flattening background color, downloads valid JPEG.
  3. Guest resizes an image with locked aspect ratio and verifies exact output pixel dimensions.
  4. Guest applies local manual enhancement adjustments and resets cleanly.
  5. Background removal shows honest "Not configured" state without server credentials and never fakes output.
  6. Batch processing handles mixed valid + invalid files, reports per-file status, and downloads valid outputs as ZIP.
  7. Theme toggle switches Dark / Light / System and persists across reloads.
  8. Keyboard navigation (`Tab`, `Enter`, `Escape`) works on navbar, dialogs, tabs, and comparison controls.
  9. Auth pages render accessible forms, allow password paste, and explain Supabase setup cleanly when unconfigured.

## 3. Static & Build Gates
- `npm run lint`
- `npm run typecheck`
- `npm run build`
