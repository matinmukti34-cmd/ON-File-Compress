# Architecture: ON File Compress

## 1. Tech Stack
- **Framework**: Next.js 15 (App Router) with React 19 and strict TypeScript.
- **Styling**: Tailwind CSS v4 + canonical CSS custom properties in `design-system/tokens.css`.
- **Accessible Primitives**: Radix UI (`dialog`, `select`, `slider`, `switch`, `tabs`) wrapped in `components/ui/`.
- **Icons**: `lucide-react` + custom SVG brand mark (`components/brand/BrandLogo.tsx`).
- **Local Processing**: Browser `createImageBitmap`, HTML5 Canvas / `OffscreenCanvas`, custom pixel-convolution kernels (unsharp mask, noise reduction), and `jszip` for client-side ZIP archives.
- **Validation**: `zod` for API route validation and magic-byte header inspection in `lib/image-processing/validation.ts`.
- **Auth & Persistence**: Supabase SSR (`@supabase/ssr` + `@supabase/supabase-js`) with Row Level Security (RLS) in `supabase/schema.sql`.
- **Testing**: Vitest (unit tests) and Playwright (end-to-end browser and viewport QA).

## 2. Directory Boundaries
- `app/` : Next.js App Router pages, layouts, and server API route handlers (`app/api/remove-background`, `app/api/ai-enhance`, `app/api/history`).
- `components/brand/` : Custom SVG brand logo and wordmark.
- `components/layout/` : Solid top navigation bar, collapsible app sidebar, mobile navigation drawer, and footer.
- `components/ui/` : Shared accessible primitives (Button, Card, Input, Select, Slider, Switch, Dialog, Tabs, StatusBanner).
- `components/workspace/` : Reusable Dropzone, BatchQueue, BeforeAfterCompare, FileMetadataBar, and DownloadCenter.
- `features/` : Tool-specific client workspaces (`compress`, `convert`, `resize`, `enhance`, `background-removal`, `auth`, `account`).
- `lib/config/` : Central `FILE_POLICY`, supported formats, and server/client capability flags.
- `lib/image-processing/` : Pure processing engine, magic-byte validator, format encoder capability probe, pixel filters, safe filename sanitizer, ZIP builder, and object-URL lifecycle tracker.
- `lib/supabase/` : Browser and server Supabase helpers that degrade gracefully when env vars are unconfigured.

## 3. Privacy & Security Boundaries
- Local tools never transmit file bytes over the network.
- Server API routes validate payloads with Zod, enforce file-size limits from `FILE_POLICY`, apply an in-memory per-IP rate limiter, and read API keys exclusively from server-only environment variables.
- User IDs for database writes are always derived from the verified Supabase server session, never from client request bodies.
- Uploaded files are never rendered as raw HTML/SVG markup. Filenames are sanitized before download or ZIP packaging to prevent path traversal.
- Temporary `blob:` URLs and `ImageBitmap` instances are explicitly revoked/closed on item removal and component unmount.
