export type SupportedImageMime = "image/jpeg" | "image/png" | "image/webp" | "image/avif";

export interface FormatDefinition {
  mime: SupportedImageMime;
  label: string;
  extension: string;
  supportsAlpha: boolean;
  lossy: boolean;
  requiresCapabilityCheck?: boolean;
}

export const FORMAT_CATALOG: Record<SupportedImageMime, FormatDefinition> = {
  "image/jpeg": {
    mime: "image/jpeg",
    label: "JPEG",
    extension: "jpg",
    supportsAlpha: false,
    lossy: true,
  },
  "image/png": {
    mime: "image/png",
    label: "PNG",
    extension: "png",
    supportsAlpha: true,
    lossy: false,
  },
  "image/webp": {
    mime: "image/webp",
    label: "WebP",
    extension: "webp",
    supportsAlpha: true,
    lossy: true,
  },
  "image/avif": {
    mime: "image/avif",
    label: "AVIF",
    extension: "avif",
    supportsAlpha: true,
    lossy: true,
    requiresCapabilityCheck: true,
  },
};

export const BASE_SUPPORTED_INPUT_MIMES: SupportedImageMime[] = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
];

export const FILE_POLICY = {
  maxFileSizeBytes: 25 * 1024 * 1024, // 25 MB per file for safe browser memory
  maxApiFileSizeBytes: 12 * 1024 * 1024, // 12 MB for external API routes
  maxBatchCount: 20,
  maxDimensionPx: 12000,
  minDimensionPx: 1,
  batchConcurrency: 2,
  acceptAttribute: ".jpg,.jpeg,.png,.webp,.avif,image/jpeg,image/png,image/webp,image/avif",
} as const;

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return "0 B";
  if (bytes < 1024) return `${Math.round(bytes)} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(kb >= 100 ? 0 : 1)} KB`;
  const mb = kb / 1024;
  return `${mb.toFixed(2)} MB`;
}
