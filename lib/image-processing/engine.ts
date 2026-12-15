import { FORMAT_CATALOG, type SupportedImageMime } from "@/lib/config/file-policy";
import { buildOutputFileName } from "./filename";
import { applyPixelEnhancements } from "./filters";
import type { DecodedImageMeta, LocalProcessRequest, LocalProcessResult } from "./types";

function checkAborted(signal?: AbortSignal): void {
  if (signal?.aborted) {
    throw new DOMException("Processing cancelled by user.", "AbortError");
  }
}

/**
 * Decodes an image with EXIF orientation respected when createImageBitmap
 * supports imageOrientation: "from-image", and samples alpha pixels.
 */
export async function inspectImageMetadata(
  file: File,
  detectedMime: SupportedImageMime
): Promise<DecodedImageMeta> {
  const bitmap = await createImageBitmap(file, {
    imageOrientation: "from-image",
  });

  try {
    const width = bitmap.width;
    const height = bitmap.height;
    let hasAlpha = false;

    if (FORMAT_CATALOG[detectedMime].supportsAlpha) {
      const sampleW = Math.min(width, 256);
      const sampleH = Math.min(height, 256);
      const canvas = document.createElement("canvas");
      canvas.width = sampleW;
      canvas.height = sampleH;
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      if (ctx) {
        ctx.drawImage(bitmap, 0, 0, sampleW, sampleH);
        const data = ctx.getImageData(0, 0, sampleW, sampleH).data;
        for (let i = 3; i < data.length; i += 4) {
          if (data[i] < 255) {
            hasAlpha = true;
            break;
          }
        }
      }
      canvas.width = 0;
      canvas.height = 0;
    }

    return { width, height, hasAlpha };
  } finally {
    bitmap.close();
  }
}

export function computeSavingsMetrics(originalSizeBytes: number, outputSizeBytes: number) {
  const bytesDelta = originalSizeBytes - outputSizeBytes;
  const percentSaved =
    originalSizeBytes > 0 ? Math.round((bytesDelta / originalSizeBytes) * 1000) / 10 : 0;
  return {
    bytesDelta,
    percentSaved,
    isLargerThanInput: outputSizeBytes > originalSizeBytes,
  };
}

export async function processImageLocally(
  req: LocalProcessRequest
): Promise<LocalProcessResult> {
  checkAborted(req.signal);
  req.onProgress?.(null);

  const bitmap = await createImageBitmap(req.file, {
    imageOrientation: "from-image",
  });

  try {
    checkAborted(req.signal);

    const originalWidth = bitmap.width;
    const originalHeight = bitmap.height;
    const outputWidth = req.targetWidth ?? originalWidth;
    const outputHeight = req.targetHeight ?? originalHeight;

    const canvas = document.createElement("canvas");
    canvas.width = outputWidth;
    canvas.height = outputHeight;
    const ctx = canvas.getContext("2d", { willReadFrequently: Boolean(req.enhancement) });
    if (!ctx) {
      throw new Error("Could not initialize 2D canvas context in this browser.");
    }

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";

    const sourceSupportsAlpha = FORMAT_CATALOG[req.detectedMime].supportsAlpha;
    const targetSupportsAlpha = FORMAT_CATALOG[req.outputMime].supportsAlpha;

    let hasAlphaSource = false;
    if (sourceSupportsAlpha) {
      const probeCanvas = document.createElement("canvas");
      const pw = Math.min(originalWidth, 256);
      const ph = Math.min(originalHeight, 256);
      probeCanvas.width = pw;
      probeCanvas.height = ph;
      const pctx = probeCanvas.getContext("2d", { willReadFrequently: true });
      if (pctx) {
        pctx.drawImage(bitmap, 0, 0, pw, ph);
        const pixels = pctx.getImageData(0, 0, pw, ph).data;
        for (let i = 3; i < pixels.length; i += 4) {
          if (pixels[i] < 255) {
            hasAlphaSource = true;
            break;
          }
        }
      }
      probeCanvas.width = 0;
      probeCanvas.height = 0;
    }

    const flattenedTransparency = hasAlphaSource && !targetSupportsAlpha;

    if (!targetSupportsAlpha) {
      ctx.fillStyle = req.flattenBackgroundColor || "#FFFFFF";
      ctx.fillRect(0, 0, outputWidth, outputHeight);
    }

    ctx.drawImage(bitmap, 0, 0, outputWidth, outputHeight);
    checkAborted(req.signal);

    if (req.enhancement) {
      const { brightness, contrast, saturation, sharpness, denoise } = req.enhancement;
      if (
        brightness !== 0 ||
        contrast !== 0 ||
        saturation !== 0 ||
        sharpness !== 0 ||
        denoise !== 0
      ) {
        const imageData = ctx.getImageData(0, 0, outputWidth, outputHeight);
        const adjusted = applyPixelEnhancements(
          imageData.data,
          outputWidth,
          outputHeight,
          req.enhancement
        );
        imageData.data.set(adjusted);
        ctx.putImageData(imageData, 0, 0);
      }
    }

    checkAborted(req.signal);

    const qualityParam = FORMAT_CATALOG[req.outputMime].lossy
      ? Math.min(1, Math.max(0.1, req.quality))
      : undefined;

    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (result) => {
          if (!result || result.size === 0) {
            reject(
              new Error(
                `Your browser could not encode ${FORMAT_CATALOG[req.outputMime].label}. Try WebP, JPEG, or PNG.`
              )
            );
            return;
          }
          resolve(result);
        },
        req.outputMime,
        qualityParam
      );
    });

    canvas.width = 0;
    canvas.height = 0;

    checkAborted(req.signal);

    // Ensure the browser did not silently fall back to PNG when another format was requested.
    const actualMime = (
      blob.type === "image/jpeg" ||
      blob.type === "image/png" ||
      blob.type === "image/webp" ||
      blob.type === "image/avif"
        ? blob.type
        : req.outputMime
    ) as SupportedImageMime;

    if (actualMime !== req.outputMime) {
      throw new Error(
        `Browser encoder fell back to ${FORMAT_CATALOG[actualMime].label} instead of ${FORMAT_CATALOG[req.outputMime].label}.`
      );
    }

    const metrics = computeSavingsMetrics(req.file.size, blob.size);

    return {
      blob,
      outputMime: actualMime,
      outputFileName: buildOutputFileName(req.file.name, actualMime),
      originalSizeBytes: req.file.size,
      outputSizeBytes: blob.size,
      originalWidth,
      originalHeight,
      outputWidth,
      outputHeight,
      hasAlphaSource,
      flattenedTransparency,
      ...metrics,
    };
  } finally {
    bitmap.close();
  }
}
