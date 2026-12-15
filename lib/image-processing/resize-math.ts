import { FILE_POLICY } from "@/lib/config/file-policy";

export interface ResizeValidation {
  valid: boolean;
  width: number;
  height: number;
  isUpscaling: boolean;
  error?: string;
}

export function computeAspectHeight(
  targetWidth: number,
  origWidth: number,
  origHeight: number
): number {
  if (!Number.isFinite(targetWidth) || targetWidth <= 0 || origWidth <= 0) return 1;
  return Math.max(1, Math.round((targetWidth / origWidth) * origHeight));
}

export function computeAspectWidth(
  targetHeight: number,
  origWidth: number,
  origHeight: number
): number {
  if (!Number.isFinite(targetHeight) || targetHeight <= 0 || origHeight <= 0) return 1;
  return Math.max(1, Math.round((targetHeight / origHeight) * origWidth));
}

export function computePercentageDimensions(
  percent: number,
  origWidth: number,
  origHeight: number
): { width: number; height: number } {
  const factor = Math.max(1, percent) / 100;
  return {
    width: Math.max(1, Math.round(origWidth * factor)),
    height: Math.max(1, Math.round(origHeight * factor)),
  };
}

export function validateResizeTarget(
  width: number,
  height: number,
  origWidth: number,
  origHeight: number
): ResizeValidation {
  if (!Number.isFinite(width) || !Number.isFinite(height)) {
    return {
      valid: false,
      width: origWidth,
      height: origHeight,
      isUpscaling: false,
      error: "Enter valid whole numbers for width and height.",
    };
  }

  const roundedW = Math.round(width);
  const roundedH = Math.round(height);

  if (roundedW < FILE_POLICY.minDimensionPx || roundedH < FILE_POLICY.minDimensionPx) {
    return {
      valid: false,
      width: roundedW,
      height: roundedH,
      isUpscaling: false,
      error: `Dimensions must be at least ${FILE_POLICY.minDimensionPx}px.`,
    };
  }

  if (roundedW > FILE_POLICY.maxDimensionPx || roundedH > FILE_POLICY.maxDimensionPx) {
    return {
      valid: false,
      width: roundedW,
      height: roundedH,
      isUpscaling: roundedW > origWidth || roundedH > origHeight,
      error: `Maximum supported dimension is ${FILE_POLICY.maxDimensionPx}px per side.`,
    };
  }

  return {
    valid: true,
    width: roundedW,
    height: roundedH,
    isUpscaling: roundedW > origWidth || roundedH > origHeight,
  };
}
