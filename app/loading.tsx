export default function GlobalLoading() {
  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-12" role="status" aria-live="polite">
      <p className="text-sm text-[var(--color-text-secondary)]">Loading workspace...</p>
    </div>
  );
}
