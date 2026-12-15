import { FILE_POLICY, formatBytes, type SupportedImageMime } from "@/lib/config/file-policy";
import type { ImageValidationResult } from "./types";

/**
 * Inspects file magic bytes to verify actual image format rather than trusting
 * the filename extension or browser-provided MIME type alone.
 */
export function detectMimeFromBytes(bytes: Uint8Array): SupportedImageMime | null {
  if (bytes.length < 12) return null;

  // JPEG: FF D8 FF
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return "image/jpeg";
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return "image/png";
  }

  // WebP: RIFF....WEBP
  if (
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return "image/webp";
  }

  // AVIF: ....ftypavif or ....ftypavis
  if (
    bytes[4] === 0x66 &&
    bytes[5] === 0x74 &&
    bytes[6] === 0x79 &&
    bytes[7] === 0x70 &&
    bytes[8] === 0x61 &&
    bytes[9] === 0x76 &&
    bytes[10] === 0x69 &&
    (bytes[11] === 0x66 || bytes[11] === 0x73)
  ) {
    return "image/avif";
  }

  return null;
}

async function readHeaderBytes(file: File, length: number): Promise<Uint8Array> {
  const slice = file.slice(0, length);
  if (typeof slice.arrayBuffer === "function") {
    return new Uint8Array(await slice.arrayBuffer());
  }
  const buffer = await new Promise<ArrayBuffer>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as ArrayBuffer);
    reader.onerror = () => reject(reader.error || new Error("Could not read file header."));
    reader.readAsArrayBuffer(slice);
  });
  return new Uint8Array(buffer);
}

export async function validateImageFile(
  file: File,
  maxBytes: number = FILE_POLICY.maxFileSizeBytes
): Promise<ImageValidationResult> {
  if (!file || file.size === 0) {
    return {
      valid: false,
      detectedMime: null,
      error: "This file is empty (0 bytes). Select a valid JPEG, PNG, or WebP image.",
    };
  }

  if (file.size > maxBytes) {
    return {
      valid: false,
      detectedMime: null,
      error: `File size (${formatBytes(file.size)}) exceeds the ${formatBytes(maxBytes)} limit.`,
    };
  }

  const lowerName = file.name.toLowerCase();
  if (lowerName.endsWith(".svg") || file.type === "image/svg+xml" || file.type === "text/html") {
    return {
      valid: false,
      detectedMime: null,
      error: "SVG and HTML files are blocked for security. Upload a raster image (JPEG, PNG, WebP, or AVIF).",
    };
  }

  const headerBytes = await readHeaderBytes(file, 16);
  const detectedMime = detectMimeFromBytes(headerBytes);

  if (!detectedMime) {
    return {
      valid: false,
      detectedMime: null,
      error: "Unsupported or corrupted image file. File signature does not match JPEG, PNG, WebP, or AVIF.",
    };
  }

  return {
    valid: true,
    detectedMime,
  };
}

export function validateBatchCount(existingCount: number, incomingCount: number): string | null {
  if (existingCount + incomingCount > FILE_POLICY.maxBatchCount) {
    return `Batch limit is ${FILE_POLICY.maxBatchCount} files at once. Remove some items or process in smaller groups.`;
  }
  return null;
}
