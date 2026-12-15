import type { SupportedImageMime } from "@/lib/config/file-policy";

export type ProcessingOperation =
  | "compress"
  | "convert"
  | "resize"
  | "enhance"
  | "remove-background";

export type QueueItemStatus =
  | "idle"
  | "validating"
  | "ready"
  | "processing"
  | "completed"
  | "error"
  | "cancelled";

export interface ImageValidationResult {
  valid: boolean;
  detectedMime: SupportedImageMime | null;
  error?: string;
}

export interface DecodedImageMeta {
  width: number;
  height: number;
  hasAlpha: boolean;
}

export interface EnhancementParams {
  brightness: number; // -100 to 100
  contrast: number;   // -100 to 100
  saturation: number; // -100 to 100
  sharpness: number;  // 0 to 100 (real 3x3 unsharp mask)
  denoise: number;    // 0 to 100 (real 3x3 neighborhood average blend)
}

export const DEFAULT_ENHANCEMENT_PARAMS: EnhancementParams = {
  brightness: 0,
  contrast: 0,
  saturation: 0,
  sharpness: 0,
  denoise: 0,
};

export interface LocalProcessRequest {
  file: File;
  detectedMime: SupportedImageMime;
  outputMime: SupportedImageMime;
  quality: number; // 0.1 to 1.0
  targetWidth?: number;
  targetHeight?: number;
  flattenBackgroundColor?: string;
  enhancement?: EnhancementParams;
  signal?: AbortSignal;
  onProgress?: (progress: number | null) => void;
}

export interface LocalProcessResult {
  blob: Blob;
  outputMime: SupportedImageMime;
  outputFileName: string;
  originalSizeBytes: number;
  outputSizeBytes: number;
  originalWidth: number;
  originalHeight: number;
  outputWidth: number;
  outputHeight: number;
  hasAlphaSource: boolean;
  flattenedTransparency: boolean;
  bytesDelta: number; // positive = saved, negative = larger
  percentSaved: number; // negative when larger
  isLargerThanInput: boolean;
}

export interface HistoryRecord {
  id: string;
  operation: ProcessingOperation;
  fileName: string;
  inputFormat: string;
  outputFormat: string;
  inputSizeBytes: number;
  outputSizeBytes: number;
  inputWidth: number;
  inputHeight: number;
  outputWidth: number;
  outputHeight: number;
  status: "completed" | "larger_output" | "failed";
  createdAt: string;
}
