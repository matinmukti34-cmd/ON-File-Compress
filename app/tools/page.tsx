import type { Metadata } from "next";
import Link from "next/link";
import { getServerProviderStatus } from "@/lib/config/providers";

export const metadata: Metadata = {
  title: "Image Tools",
  description: "Choose a local or configured external image utility.",
};

export default function ToolsDirectoryPage() {
  const providers = getServerProviderStatus();

  const tools = [
    {
      href: "/compress",
      name: "Image Compressor",
      mode: "Local browser",
      summary:
        "Reduce file size for JPEG, PNG, WebP, and supported AVIF files with real output byte comparison and batch ZIP export.",
    },
    {
      href: "/convert",
      name: "Image Converter",
      mode: "Local browser",
      summary:
        "Convert between PNG, JPEG, WebP, and supported AVIF with magic-byte detection and explicit transparency flattening options.",
    },
    {
      href: "/resize",
      name: "Image Resizer",
      mode: "Local browser",
      summary:
        "Resize by exact pixel dimensions, percentage, or common presets with aspect-ratio lock and upscale warnings.",
    },
    {
      href: "/enhance",
      name: "Photo Enhancer",
      mode: providers.aiEnhanceConfigured ? "Local + External AI" : "Local manual (AI unconfigured)",
      summary:
        "Tune brightness, contrast, saturation, 3x3 unsharp-mask sharpness, and neighborhood noise reduction locally.",
    },
    {
      href: "/remove-background",
      name: "Background Remover",
      mode: providers.backgroundRemovalConfigured
        ? `External API (${providers.backgroundRemovalProvider})`
        : "Requires server API key",
      summary:
        "Segment foreground subjects to transparent PNG using a configured external API with explicit upload consent.",
    },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-10 space-y-8">
      <div className="max-w-2xl space-y-2">
        <h1 className="text-3xl sm:text-4xl font-bold">Image tools</h1>
        <p className="text-base text-[var(--color-text-secondary)]">
          All local tools work immediately for guests. External API tools clearly report whether
          server credentials are configured.
        </p>
      </div>

      <div className="divide-y divide-[var(--color-border)] rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface-1)]">
        {tools.map((tool) => (
          <div
            key={tool.href}
            className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
          >
            <div className="space-y-1.5 max-w-2xl">
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="text-lg font-bold text-[var(--color-text-primary)]">{tool.name}</h2>
                <span className="text-xs font-medium px-2 py-0.5 rounded-[var(--radius-sm)] bg-[var(--color-surface-2)] border border-[var(--color-border)] text-[var(--color-text-secondary)]">
                  {tool.mode}
                </span>
              </div>
              <p className="text-sm text-[var(--color-text-secondary)]">{tool.summary}</p>
            </div>
            <Link
              href={tool.href}
              className="min-h-[44px] px-4 shrink-0 inline-flex items-center justify-center rounded-[var(--radius-md)] bg-[var(--color-surface-2)] border border-[var(--color-border-strong)] text-sm font-semibold text-[var(--color-text-primary)] hover:border-[var(--color-brand)]"
            >
              Open tool
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
