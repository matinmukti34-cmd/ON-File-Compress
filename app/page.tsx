import Link from "next/link";
import { HeroQuickStart } from "@/features/landing/HeroQuickStart";
import { CapabilityMatrix } from "@/features/landing/CapabilityMatrix";
import { getServerProviderStatus } from "@/lib/config/providers";

export default function HomePage() {
  const providers = getServerProviderStatus();

  return (
    <div>
      {/* Single static orange-to-black gradient region on the landing page */}
      <section className="brand-hero-region border-b border-[var(--color-border)] py-14 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <HeroQuickStart />
        </div>
      </section>

      {/* Asymmetric tool architecture breakdown (varied composition, not a 3-column card clone) */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 py-16 space-y-8">
        <div className="max-w-2xl space-y-2">
          <h2 className="text-2xl sm:text-3xl font-bold">Five focused image workflows</h2>
          <p className="text-base text-[var(--color-text-secondary)]">
            Each tool keeps essential controls visible up front and reports exact byte counts and
            pixel dimensions after processing.
          </p>
        </div>

        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 rounded-[var(--radius-lg)] bg-[var(--color-surface-1)] border border-[var(--color-border)] p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <p className="text-xs font-semibold text-[var(--color-brand-text)]">
                Browser-local batch engine
              </p>
              <h3 className="text-2xl font-bold">Compress, convert, and resize in batches</h3>
              <p className="text-sm sm:text-base text-[var(--color-text-secondary)]">
                Process up to 20 files per batch with concurrency limits, per-file cancellation,
                before/after visual inspection, and single-file or ZIP export. If an output ends up
                larger than the input, the workspace tells you directly instead of hiding it.
              </p>
              <ul className="space-y-2 text-sm text-[var(--color-text-primary)] pt-2">
                <li>Magic-byte file validation protects against spoofed extensions and corrupt inputs.</li>
                <li>PNG-to-JPEG conversion warns about transparency and lets you choose a fill color.</li>
                <li>Aspect-ratio locking and upscale warnings prevent accidental distortion.</li>
              </ul>
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/compress"
                className="min-h-[44px] px-4 inline-flex items-center rounded-[var(--radius-md)] bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] text-sm font-semibold hover:bg-[var(--btn-primary-hover)]"
              >
                Open Compressor
              </Link>
              <Link
                href="/convert"
                className="min-h-[44px] px-4 inline-flex items-center rounded-[var(--radius-md)] bg-[var(--color-surface-2)] border border-[var(--color-border-strong)] text-sm font-medium text-[var(--color-text-primary)] hover:bg-[var(--color-surface-3)]"
              >
                Open Converter
              </Link>
              <Link
                href="/resize"
                className="min-h-[44px] px-4 inline-flex items-center rounded-[var(--radius-md)] bg-[var(--color-surface-2)] border border-[var(--color-border-strong)] text-sm font-medium text-[var(--color-text-primary)] hover:bg-[var(--color-surface-3)]"
              >
                Open Resizer
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col gap-6">
            <div className="flex-1 rounded-[var(--radius-lg)] bg-[var(--color-surface-1)] border border-[var(--color-border)] p-6 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xl font-bold">Photo Enhancer</h3>
                <span className="text-xs font-medium px-2 py-1 rounded-[var(--radius-sm)] bg-[var(--color-surface-2)] text-[var(--color-text-secondary)]">
                  Local + Optional AI
                </span>
              </div>
              <p className="text-sm text-[var(--color-text-secondary)]">
                Adjust brightness, contrast, saturation, 3x3 unsharp-mask sharpness, and local
                neighborhood denoising in your browser. External AI enhancement stays clearly
                separated and requires server configuration.
              </p>
              <Link
                href="/enhance"
                className="min-h-[44px] inline-flex items-center text-sm font-semibold text-[var(--color-brand-text)] underline underline-offset-4"
              >
                Open Photo Enhancer
              </Link>
            </div>

            <div className="flex-1 rounded-[var(--radius-lg)] bg-[var(--color-surface-1)] border border-[var(--color-border)] p-6 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xl font-bold">Background Remover</h3>
                <span className="text-xs font-medium px-2 py-1 rounded-[var(--radius-sm)] bg-[var(--color-surface-2)] text-[var(--color-text-secondary)]">
                  {providers.backgroundRemovalConfigured ? "API configured" : "Requires API key"}
                </span>
              </div>
              <p className="text-sm text-[var(--color-text-secondary)]">
                Connects to a configured server-side segmentation API with explicit upload consent
                and a transparency checkerboard preview. Never simulates removal when unconfigured.
              </p>
              <Link
                href="/remove-background"
                className="min-h-[44px] inline-flex items-center text-sm font-semibold text-[var(--color-brand-text)] underline underline-offset-4"
              >
                Open Background Remover
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Compact 2-stage workflow strip */}
      <section className="border-y border-[var(--color-border)] bg-[var(--color-surface-1)] py-12">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 grid md:grid-cols-12 gap-6 items-start">
          <div className="md:col-span-4 space-y-1">
            <h2 className="text-xl sm:text-2xl font-bold">How the workspace runs</h2>
            <p className="text-sm text-[var(--color-text-secondary)]">
              Direct local execution with clear verification before download.
            </p>
          </div>
          <div className="md:col-span-4 space-y-1.5">
            <p className="text-xs font-semibold text-[var(--color-brand-text)]">Stage 01</p>
            <h3 className="text-base font-semibold">Validate and configure locally</h3>
            <p className="text-sm text-[var(--color-text-secondary)]">
              Selected images are checked by file signature and decoded locally. Pick target format,
              quality, dimensions, or pixel adjustments.
            </p>
          </div>
          <div className="md:col-span-4 space-y-1.5">
            <p className="text-xs font-semibold text-[var(--color-brand-text)]">Stage 02</p>
            <h3 className="text-base font-semibold">Inspect exact results and download</h3>
            <p className="text-sm text-[var(--color-text-secondary)]">
              Compare Original vs. Result side by side, check actual output bytes, and download a
              single file or a clean ZIP archive.
            </p>
          </div>
        </div>
      </section>

      {/* Live browser format capability matrix */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 py-16 space-y-6">
        <div className="space-y-2 max-w-2xl">
          <h2 className="text-2xl sm:text-3xl font-bold">Live format support in your browser</h2>
          <p className="text-sm sm:text-base text-[var(--color-text-secondary)]">
            Output menus adapt to what your current browser can actually encode instead of listing
            unsupported formats.
          </p>
        </div>
        <CapabilityMatrix />
      </section>

      {/* Honest privacy & processing boundary */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 pb-8">
        <div className="rounded-[var(--radius-xl)] bg-[var(--color-surface-1)] border border-[var(--color-border)] p-6 sm:p-8 grid md:grid-cols-2 gap-8">
          <div className="space-y-3">
            <h2 className="text-xl sm:text-2xl font-bold">Local processing by default</h2>
            <p className="text-sm sm:text-base text-[var(--color-text-secondary)]">
              Compression, conversion, resizing, and manual pixel adjustments run inside your
              browser memory. Previewing or exporting files in these tools never uploads your image
              bytes to our server.
            </p>
          </div>
          <div className="space-y-3 md:border-l md:border-[var(--color-border)] md:pl-8">
            <h2 className="text-xl sm:text-2xl font-bold">Explicit consent for external APIs</h2>
            <p className="text-sm sm:text-base text-[var(--color-text-secondary)]">
              Background removal and external AI enhancement only send an image to a configured
              third-party provider after you check the consent box. Optional account history stores
              file metadata only, never image bytes.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
