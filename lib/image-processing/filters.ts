import type { EnhancementParams } from "./types";

function clampByte(value: number): number {
  if (value <= 0) return 0;
  if (value >= 255) return 255;
  return Math.round(value);
}

/**
 * Applies real pixel-level brightness, contrast, saturation, 3x3 denoise,
 * and 3x3 unsharp-mask sharpness directly to an RGBA buffer.
 */
export function applyPixelEnhancements(
  source: Uint8ClampedArray,
  width: number,
  height: number,
  params: EnhancementParams
): Uint8ClampedArray {
  const out = new Uint8ClampedArray(source);
  const pixelCount = width * height;

  const hasColorShift =
    params.brightness !== 0 || params.contrast !== 0 || params.saturation !== 0;

  if (hasColorShift) {
    const brightnessOffset = (params.brightness / 100) * 128;
    const contrastFactor =
      params.contrast >= 0
        ? 1 + (params.contrast / 100) * 1.5
        : 1 + (params.contrast / 100) * 0.85;
    const satFactor = 1 + params.saturation / 100;

    for (let i = 0; i < pixelCount * 4; i += 4) {
      let r = out[i];
      let g = out[i + 1];
      let b = out[i + 2];

      r = (r - 128) * contrastFactor + 128 + brightnessOffset;
      g = (g - 128) * contrastFactor + 128 + brightnessOffset;
      b = (b - 128) * contrastFactor + 128 + brightnessOffset;

      if (params.saturation !== 0) {
        const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
        r = lum + (r - lum) * satFactor;
        g = lum + (g - lum) * satFactor;
        b = lum + (b - lum) * satFactor;
      }

      out[i] = clampByte(r);
      out[i + 1] = clampByte(g);
      out[i + 2] = clampByte(b);
    }
  }

  // Real 3x3 edge-preserving neighborhood denoise (weighted box blend).
  if (params.denoise > 0 && width >= 3 && height >= 3) {
    const blend = Math.min(1, params.denoise / 100) * 0.75;
    const snap = new Uint8ClampedArray(out);
    for (let y = 1; y < height - 1; y += 1) {
      for (let x = 1; x < width - 1; x += 1) {
        const idx = (y * width + x) * 4;
        for (let c = 0; c < 3; c += 1) {
          const sum =
            snap[((y - 1) * width + (x - 1)) * 4 + c] +
            snap[((y - 1) * width + x) * 4 + c] +
            snap[((y - 1) * width + (x + 1)) * 4 + c] +
            snap[(y * width + (x - 1)) * 4 + c] +
            snap[idx + c] * 2 +
            snap[(y * width + (x + 1)) * 4 + c] +
            snap[((y + 1) * width + (x - 1)) * 4 + c] +
            snap[((y + 1) * width + x) * 4 + c] +
            snap[((y + 1) * width + (x + 1)) * 4 + c];
          const avg = sum / 10;
          out[idx + c] = clampByte(snap[idx + c] * (1 - blend) + avg * blend);
        }
      }
    }
  }

  // Real 3x3 unsharp-mask convolution kernel.
  if (params.sharpness > 0 && width >= 3 && height >= 3) {
    const amount = (params.sharpness / 100) * 1.4;
    const snap = new Uint8ClampedArray(out);
    for (let y = 1; y < height - 1; y += 1) {
      for (let x = 1; x < width - 1; x += 1) {
        const idx = (y * width + x) * 4;
        for (let c = 0; c < 3; c += 1) {
          const center = snap[idx + c];
          const blur =
            (snap[((y - 1) * width + x) * 4 + c] +
              snap[((y + 1) * width + x) * 4 + c] +
              snap[(y * width + (x - 1)) * 4 + c] +
              snap[(y * width + (x + 1)) * 4 + c]) /
            4;
          const sharpened = center + (center - blur) * amount;
          out[idx + c] = clampByte(sharpened);
        }
      }
    }
  }

  return out;
}
