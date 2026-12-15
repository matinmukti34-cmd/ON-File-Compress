# Environment Setup: ON File Compress

## 1. Local Development
```bash
npm install
cp .env.example .env.local
npm run dev
```
Open `http://localhost:3000`. All local browser image tools (Compress, Convert, Resize, Manual Enhance, Batch ZIP) work immediately without any environment variables.

## 2. Environment Variables
Copy `.env.example` to `.env.local` and supply only the integrations you want to enable. Never commit `.env.local`.

| Variable | Scope | Purpose |
| :--- | :--- | :--- |
| `NEXT_PUBLIC_SUPABASE_URL` | Public | Supabase project URL for Auth and PostgreSQL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public | Supabase anonymous key (protected by RLS) |
| `NEXT_PUBLIC_APP_URL` | Public | Base URL for password-reset redirect links (default `http://localhost:3000`) |
| `BACKGROUND_REMOVAL_PROVIDER` | Server-only | Set to `removebg` to enable server-side background removal |
| `BACKGROUND_REMOVAL_API_KEY` | Server-only | API key for the configured background removal provider |
| `AI_ENHANCE_PROVIDER` | Server-only | Set to `custom_http` to enable external AI enhancement |
| `AI_ENHANCE_API_URL` | Server-only | Endpoint URL accepting multipart `image` + `mode` and returning an image |
| `AI_ENHANCE_API_KEY` | Server-only | Bearer token for the external AI enhancement endpoint |

## 3. Supabase Database Setup
Run `supabase/schema.sql` in the Supabase SQL Editor to create `profiles`, `user_preferences`, and `processing_history` tables with Row Level Security policies.
