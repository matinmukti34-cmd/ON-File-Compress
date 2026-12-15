import { describe, expect, it } from "vitest";
import { detectMimeFromBytes, validateBatchCount, validateImageFile } from "../validation";
import { buildOutputFileName, deduplicateFileName, sanitizeBaseName } from "../filename";
import {
  computeAspectHeight,
  computeAspectWidth,
  computePercentageDimensions,
  validateResizeTarget,
} from "../resize-math";
import { applyPixelEnhancements } from "../filters";
import { computeSavingsMetrics } from "../engine";
import { DEFAULT_ENHANCEMENT_PARAMS } from "../types";

describe("magic-byte image validation", () => {
  it("detects JPEG, PNG, WebP, and AVIF headers", () => {
    expect(detectMimeFromBytes(new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0, 0, 0, 0, 0]))).toBe("image/jpeg");
    expect(
      detectMimeFromBytes(new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]))
    ).toBe("image/png");
    expect(
      detectMimeFromBytes(new Uint8Array([0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x45, 0x42, 0x50]))
    ).toBe("image/webp");
    expect(
      detectMimeFromBytes(new Uint8Array([0, 0, 0, 0x1c, 0x66, 0x74, 0x79, 0x70, 0x61, 0x76, 0x69, 0x66]))
    ).toBe("image/avif");
  });

  it("rejects zero-byte, corrupt, oversized, and SVG files", async () => {
    const emptyFile = new File([], "empty.jpg", { type: "image/jpeg" });
    expect((await validateImageFile(emptyFile)).valid).toBe(false);

    const svgFile = new File(["<svg><script>alert(1)</script></svg>"], "vector.svg", {
      type: "image/svg+xml",
    });
    const svgResult = await validateImageFile(svgFile);
    expect(svgResult.valid).toBe(false);
    expect(svgResult.error).toContain("SVG");

    const spoofedFile = new File(["not an image at all"], "fake.png", { type: "image/png" });
    expect((await validateImageFile(spoofedFile)).valid).toBe(false);

    const pngHeader = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0, 0, 0, 0, 0]);
    const validPng = new File([pngHeader], "photo.png", { type: "image/png" });
    const ok = await validateImageFile(validPng, 1024);
    expect(ok.valid).toBe(true);
    expect(ok.detectedMime).toBe("image/png");

    const tooBig = await validateImageFile(validPng, 4);
    expect(tooBig.valid).toBe(false);
  });

  it("enforces batch count limits", () => {
    expect(validateBatchCount(5, 5)).toBeNull();
    expect(validateBatchCount(18, 5)).not.toBeNull();
  });
});

describe("safe filenames", () => {
  it("strips path traversal and matches output MIME extension", () => {
    expect(sanitizeBaseName("../../etc/passwd.png")).toBe("passwd");
    expect(buildOutputFileName("Hero Shot (Final).PNG", "image/webp")).toBe("Hero-Shot-Final.webp");
    expect(buildOutputFileName("photo.png", "image/jpeg", "resized")).toBe("photo-resized.jpg");
  });

  it("deduplicates colliding ZIP filenames", () => {
    const used = new Set<string>();
    expect(deduplicateFileName("img.webp", used)).toBe("img.webp");
    expect(deduplicateFileName("img.webp", used)).toBe("img-2.webp");
    expect(deduplicateFileName("img.webp", used)).toBe("img-3.webp");
  });
});

describe("resize math", () => {
  it("maintains aspect ratio and flags upscaling", () => {
    expect(computeAspectHeight(800, 1600, 900)).toBe(450);
    expect(computeAspectWidth(450, 1600, 900)).toBe(800);
    expect(computePercentageDimensions(50, 1000, 500)).toEqual({ width: 500, height: 250 });

    const upscale = validateResizeTarget(2400, 1200, 1200, 600);
    expect(upscale.valid).toBe(true);
    expect(upscale.isUpscaling).toBe(true);

    const invalidZero = validateResizeTarget(0, 400, 1000, 1000);
    expect(invalidZero.valid).toBe(false);

    const invalidHuge = validateResizeTarget(50000, 500, 1000, 1000);
    expect(invalidHuge.valid).toBe(false);
  });
});

describe("pixel enhancements and honest savings", () => {
  it("modifies pixel brightness, contrast, sharpness, and denoise deterministically", () => {
    const pixels = new Uint8ClampedArray(3 * 3 * 4);
    for (let i = 0; i < pixels.length; i += 4) {
      pixels[i] = 100;
      pixels[i + 1] = 100;
      pixels[i + 2] = 100;
      pixels[i + 3] = 255;
    }
    // Brighter center pixel for convolution test
    const center = (1 * 3 + 1) * 4;
    pixels[center] = 180;

    const brightened = applyPixelEnhancements(pixels, 3, 3, {
      ...DEFAULT_ENHANCEMENT_PARAMS,
      brightness: 50,
    });
    expect(brightened[0]).toBeGreaterThan(100);
    expect(brightened[3]).toBe(255);

    const sharpened = applyPixelEnhancements(pixels, 3, 3, {
      ...DEFAULT_ENHANCEMENT_PARAMS,
      sharpness: 80,
    });
    expect(sharpened[center]).toBeGreaterThan(180);

    const denoised = applyPixelEnhancements(pixels, 3, 3, {
      ...DEFAULT_ENHANCEMENT_PARAMS,
      denoise: 100,
    });
    expect(denoised[center]).toBeLessThan(180);
  });

  it("reports larger outputs honestly without claiming fake savings", () => {
    const saved = computeSavingsMetrics(1000, 600);
    expect(saved.isLargerThanInput).toBe(false);
    expect(saved.percentSaved).toBe(40);

    const larger = computeSavingsMetrics(1000, 1250);
    expect(larger.isLargerThanInput).toBe(true);
    expect(larger.bytesDelta).toBe(-250);
    expect(larger.percentSaved).toBe(-25);
  });
});
