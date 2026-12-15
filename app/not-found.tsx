import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-2xl px-4 sm:px-6 py-20 space-y-4">
      <h1 className="text-3xl font-bold">Page not found</h1>
      <p className="text-base text-[var(--color-text-secondary)]">
        The route you requested does not exist in ON File Compress.
      </p>
      <div className="flex flex-wrap gap-3 pt-2">
        <Link
          href="/"
          className="min-h-[44px] px-4 inline-flex items-center rounded-[var(--radius-md)] bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] text-sm font-semibold"
        >
          Back to home
        </Link>
        <Link
          href="/tools"
          className="min-h-[44px] px-4 inline-flex items-center rounded-[var(--radius-md)] bg-[var(--color-surface-2)] border border-[var(--color-border-strong)] text-sm font-medium text-[var(--color-text-primary)]"
        >
          Open tools directory
        </Link>
      </div>
    </div>
  );
}
