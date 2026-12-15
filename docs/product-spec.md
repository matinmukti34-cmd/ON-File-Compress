# Product Specification: ON File Compress

## 1. Overview
ON File Compress is a privacy-first image utility web application that lets users compress, convert, resize, manually enhance, and (when configured) remove backgrounds from images in one workspace.

## 2. Access Model
- **Guests**: Full access to local browser processing (Compress, Convert, Resize, Manual Enhance, Batch ZIP export) without creating an account. Theme preference persists in `localStorage`.
- **Signed-in Users** (when Supabase is configured): Unlocks synced theme/default preferences and metadata-only processing history across sessions. Image bytes are never stored in the database.

## 3. Route Map
### Public Routes
- `/` : Landing page with working quick-start file picker, capability overview, workflow, format matrix, and privacy breakdown.
- `/tools` : Directory of all image utilities with honest local vs. external-API availability badges.
- `/compress` : Local batch image compressor (JPEG, PNG, WebP, plus AVIF only when browser encoding is verified).
- `/convert` : Local batch format converter with magic-byte detection, alpha preservation, and JPEG flattening color picker.
- `/resize` : Local batch image resizer with pixel dimensions, percentage mode, aspect-ratio lock, presets, and upscale warning.
- `/enhance` : Local pixel-level manual adjustments (brightness, contrast, saturation, real 3x3 unsharp-mask sharpness, real 3x3 median/box denoise) plus clearly separated External AI Enhancement panel.
- `/remove-background` : External provider background removal with explicit consent gate, checkerboard transparency preview, and honest unconfigured state when no server API key is set.
- `/login`, `/signup`, `/forgot-password`, `/reset-password` : Supabase Auth flows with honest setup notice when credentials are absent.

### Authenticated Routes
- `/dashboard` : Account workspace overview and recent metadata summary.
- `/history` : Metadata-only processing log with filter and clear/delete actions.
- `/settings/profile` : Display name and profile metadata.
- `/settings/preferences` : Theme (Dark, Light, System) and default quality/format preferences.
- `/settings/account` : Session info, sign-out, and account security actions.

## 4. Functional Contracts & Limitations
- **Honest Output Reporting**: If compression produces a larger file than the input, the UI explicitly reports the size increase and offers the original file or an alternative setting.
- **Transparency**: Converting a transparent image to JPEG warns the user and applies a user-selectable background fill color instead of silently flattening to black.
- **AI & Background Removal**: Never simulated. Requires server-side environment variables (`BACKGROUND_REMOVAL_API_KEY` or `AI_ENHANCE_API_KEY`). Images leave the browser only after explicit user consent.
- **No Fabricated Proof**: No invented statistics, testimonials, ratings, or pricing tiers.
