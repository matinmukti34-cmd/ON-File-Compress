import Link from "next/link";
import { BrandLogo } from "@/components/brand/BrandLogo";

export function SiteFooter() {
  return (
    <footer className="border-t border-[var(--color-border)] bg-[var(--color-surface-1)] mt-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-10 flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
        <div className="max-w-sm space-y-2.5">
          <BrandLogo size="sm" />
          <p className="text-sm text-[var(--color-text-secondary)]">
            Compress, convert, resize, and refine images in one workspace. Local tools run directly
            in your browser without uploading image files.
          </p>
        </div>

        <div className="flex flex-wrap gap-x-10 gap-y-6 text-sm">
          <div className="space-y-2">
            <p className="font-semibold text-[var(--color-text-primary)]">Image tools</p>
            <ul className="space-y-1.5 text-[var(--color-text-secondary)]">
              <li>
                <Link href="/compress" className="hover:text-[var(--color-text-primary)] py-1 inline-block">
                  Compress
                </Link>
              </li>
              <li>
                <Link href="/convert" className="hover:text-[var(--color-text-primary)] py-1 inline-block">
                  Convert
                </Link>
              </li>
              <li>
                <Link href="/resize" className="hover:text-[var(--color-text-primary)] py-1 inline-block">
                  Resize
                </Link>
              </li>
              <li>
                <Link href="/enhance" className="hover:text-[var(--color-text-primary)] py-1 inline-block">
                  Enhance
                </Link>
              </li>
              <li>
                <Link href="/remove-background" className="hover:text-[var(--color-text-primary)] py-1 inline-block">
                  Remove background
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-2">
            <p className="font-semibold text-[var(--color-text-primary)]">Workspace</p>
            <ul className="space-y-1.5 text-[var(--color-text-secondary)]">
              <li>
                <Link href="/dashboard" className="hover:text-[var(--color-text-primary)] py-1 inline-block">
                  Overview
                </Link>
              </li>
              <li>
                <Link href="/history" className="hover:text-[var(--color-text-primary)] py-1 inline-block">
                  Processing history
                </Link>
              </li>
              <li>
                <Link href="/settings/preferences" className="hover:text-[var(--color-text-primary)] py-1 inline-block">
                  Preferences
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-[var(--color-text-primary)] py-1 inline-block">
                  Sign in
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </footer>
  );
}
