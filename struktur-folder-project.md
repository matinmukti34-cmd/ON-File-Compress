# Struktur Folder Project: ON File Compress

```text
on-file-compress/
├── app/
│   ├── api/
│   │   ├── ai-enhance/route.ts
│   │   ├── history/route.ts
│   │   └── remove-background/route.ts
│   ├── compress/page.tsx
│   ├── convert/page.tsx
│   ├── dashboard/page.tsx
│   ├── enhance/page.tsx
│   ├── forgot-password/page.tsx
│   ├── history/page.tsx
│   ├── login/page.tsx
│   ├── remove-background/page.tsx
│   ├── reset-password/page.tsx
│   ├── resize/page.tsx
│   ├── settings/
│   │   ├── account/page.tsx
│   │   ├── preferences/page.tsx
│   │   └── profile/page.tsx
│   ├── signup/page.tsx
│   ├── tools/page.tsx
│   ├── error.tsx
│   ├── globals.css
│   ├── icon.svg
│   ├── layout.tsx
│   ├── loading.tsx
│   ├── not-found.tsx
│   └── page.tsx
├── components/
│   ├── brand/BrandLogo.tsx
│   ├── layout/
│   │   ├── AppShell.tsx
│   │   ├── SiteFooter.tsx
│   │   └── SiteHeader.tsx
│   ├── theme/
│   │   ├── ThemeProvider.tsx
│   │   └── ThemeToggle.tsx
│   ├── ui/Primitives.tsx
│   └── workspace/
│       ├── BeforeAfterCompare.tsx
│       ├── ImageDropzone.tsx
│       └── TransferFileContext.tsx
├── design-system/
│   ├── on-file-compress/MASTER.md
│   └── tokens.css
├── docs/
│   ├── architecture.md
│   ├── brand-guidelines.md
│   ├── environment-setup.md
│   ├── product-spec.md
│   └── test-plan.md
├── e2e/
│   └── app.spec.ts
├── features/
│   ├── account/
│   │   ├── DashboardView.tsx
│   │   ├── HistoryView.tsx
│   │   └── SettingsNav.tsx
│   ├── auth/AuthForm.tsx
│   ├── background-removal/RemoveBackgroundWorkspace.tsx
│   ├── batch/useImageBatch.ts
│   ├── compress/CompressWorkspace.tsx
│   ├── convert/ConvertWorkspace.tsx
│   ├── enhance/EnhanceWorkspace.tsx
│   ├── landing/
│   │   ├── CapabilityMatrix.tsx
│   │   └── HeroQuickStart.tsx
│   └── resize/ResizeWorkspace.tsx
├── lib/
│   ├── config/
│   │   ├── file-policy.ts
│   │   └── providers.ts
│   ├── image-processing/
│   │   ├── __tests__/pipeline.test.ts
│   │   ├── capabilities.ts
│   │   ├── engine.ts
│   │   ├── filename.ts
│   │   ├── filters.ts
│   │   ├── local-history.ts
│   │   ├── resize-math.ts
│   │   ├── types.ts
│   │   ├── validation.ts
│   │   └── zip.ts
│   ├── server/rate-limit.ts
│   ├── supabase/
│   │   ├── client.ts
│   │   ├── config.ts
│   │   └── server.ts
│   └── utils.ts
├── supabase/
│   └── schema.sql
├── .env.example
├── .gitignore
├── eslint.config.mjs
├── next.config.ts
├── package.json
├── package-lock.json
├── playwright.config.ts
├── postcss.config.mjs
├── tsconfig.json
└── vitest.config.ts
```

## Cara Menjalankan dari Arsip Source Code

```bash
npm install
cp .env.example .env.local
npm run dev
```
