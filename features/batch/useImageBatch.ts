"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { FILE_POLICY, FORMAT_CATALOG, type SupportedImageMime } from "@/lib/config/file-policy";
import {
  inspectImageMetadata,
  processImageLocally,
} from "@/lib/image-processing/engine";
import { validateBatchCount, validateImageFile } from "@/lib/image-processing/validation";
import { createZipArchive, triggerBlobDownload } from "@/lib/image-processing/zip";
import { appendLocalHistory } from "@/lib/image-processing/local-history";
import type {
  EnhancementParams,
  LocalProcessResult,
  ProcessingOperation,
  QueueItemStatus,
} from "@/lib/image-processing/types";

export interface BatchQueueItem {
  id: string;
  file: File;
  status: QueueItemStatus;
  detectedMime: SupportedImageMime | null;
  width: number;
  height: number;
  hasAlpha: boolean;
  originalUrl: string | null;
  resultUrl: string | null;
  result: LocalProcessResult | null;
  error?: string;
}

export interface BatchRunOptions {
  operation: ProcessingOperation;
  resolveOutputMime: (item: BatchQueueItem) => SupportedImageMime;
  quality: number;
  resolveTargetSize?: (item: BatchQueueItem) => { width: number; height: number } | undefined;
  flattenBackgroundColor?: string;
  enhancement?: EnhancementParams;
}

function makeId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export function useImageBatch() {
  const [items, setItems] = useState<BatchQueueItem[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [batchWarning, setBatchWarning] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isZipping, setIsZipping] = useState(false);

  const itemsRef = useRef<BatchQueueItem[]>([]);
  itemsRef.current = items;

  const abortControllerRef = useRef<AbortController | null>(null);

  const revokeItemUrls = useCallback((item: BatchQueueItem) => {
    if (item.originalUrl) URL.revokeObjectURL(item.originalUrl);
    if (item.resultUrl) URL.revokeObjectURL(item.resultUrl);
  }, []);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
      itemsRef.current.forEach((item) => {
        if (item.originalUrl) URL.revokeObjectURL(item.originalUrl);
        if (item.resultUrl) URL.revokeObjectURL(item.resultUrl);
      });
    };
  }, []);

  const addFiles = useCallback(async (incoming: File[]) => {
    setBatchWarning(null);
    if (incoming.length === 0) return;

    const countError = validateBatchCount(itemsRef.current.length, incoming.length);
    if (countError) {
      setBatchWarning(countError);
      return;
    }

    const placeholders: BatchQueueItem[] = incoming.map((file) => ({
      id: makeId(),
      file,
      status: "validating",
      detectedMime: null,
      width: 0,
      height: 0,
      hasAlpha: false,
      originalUrl: null,
      resultUrl: null,
      result: null,
    }));

    setItems((prev) => [...prev, ...placeholders]);
    if (!selectedId && placeholders[0]) {
      setSelectedId(placeholders[0].id);
    }

    for (const placeholder of placeholders) {
      const validation = await validateImageFile(placeholder.file);
      if (!validation.valid || !validation.detectedMime) {
        setItems((prev) =>
          prev.map((it) =>
            it.id === placeholder.id
              ? { ...it, status: "error", error: validation.error || "Invalid image file." }
              : it
          )
        );
        continue;
      }

      try {
        const meta = await inspectImageMetadata(placeholder.file, validation.detectedMime);
        const originalUrl = URL.createObjectURL(placeholder.file);
        setItems((prev) =>
          prev.map((it) =>
            it.id === placeholder.id
              ? {
                  ...it,
                  status: "ready",
                  detectedMime: validation.detectedMime,
                  width: meta.width,
                  height: meta.height,
                  hasAlpha: meta.hasAlpha,
                  originalUrl,
                }
              : it
          )
        );
      } catch {
        setItems((prev) =>
          prev.map((it) =>
            it.id === placeholder.id
              ? {
                  ...it,
                  status: "error",
                  error: "This image could not be decoded. The file may be corrupted or unsupported.",
                }
              : it
          )
        );
      }
    }
  }, [selectedId]);

  const removeItem = useCallback(
    (id: string) => {
      setItems((prev) => {
        const target = prev.find((it) => it.id === id);
        if (target) revokeItemUrls(target);
        const next = prev.filter((it) => it.id !== id);
        if (selectedId === id) {
          setSelectedId(next[0]?.id ?? null);
        }
        return next;
      });
    },
    [revokeItemUrls, selectedId]
  );

  const clearAll = useCallback(() => {
    abortControllerRef.current?.abort();
    itemsRef.current.forEach(revokeItemUrls);
    setItems([]);
    setSelectedId(null);
    setBatchWarning(null);
    setIsProcessing(false);
  }, [revokeItemUrls]);

  const cancelProcessing = useCallback(() => {
    abortControllerRef.current?.abort();
  }, []);

  const runBatch = useCallback(async (options: BatchRunOptions) => {
    const eligible = itemsRef.current.filter(
      (it) =>
        it.detectedMime &&
        (it.status === "ready" || it.status === "completed" || it.status === "cancelled")
    );
    if (eligible.length === 0) return;

    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;
    setIsProcessing(true);
    setBatchWarning(null);

    let cursor = 0;

    const worker = async () => {
      while (cursor < eligible.length) {
        if (controller.signal.aborted) break;
        const item = eligible[cursor];
        cursor += 1;
        if (!item || !item.detectedMime) continue;

        setItems((prev) =>
          prev.map((it) =>
            it.id === item.id ? { ...it, status: "processing", error: undefined } : it
          )
        );

        try {
          const targetSize = options.resolveTargetSize?.(item);
          const outputMime = options.resolveOutputMime(item);
          const result = await processImageLocally({
            file: item.file,
            detectedMime: item.detectedMime,
            outputMime,
            quality: options.quality,
            targetWidth: targetSize?.width,
            targetHeight: targetSize?.height,
            flattenBackgroundColor: options.flattenBackgroundColor,
            enhancement: options.enhancement,
            signal: controller.signal,
          });

          const resultUrl = URL.createObjectURL(result.blob);
          setItems((prev) =>
            prev.map((it) => {
              if (it.id !== item.id) return it;
              if (it.resultUrl) URL.revokeObjectURL(it.resultUrl);
              return {
                ...it,
                status: "completed",
                result,
                resultUrl,
                error: undefined,
              };
            })
          );

          appendLocalHistory({
            operation: options.operation,
            fileName: result.outputFileName,
            inputFormat: FORMAT_CATALOG[item.detectedMime].label,
            outputFormat: FORMAT_CATALOG[result.outputMime].label,
            inputSizeBytes: result.originalSizeBytes,
            outputSizeBytes: result.outputSizeBytes,
            inputWidth: result.originalWidth,
            inputHeight: result.originalHeight,
            outputWidth: result.outputWidth,
            outputHeight: result.outputHeight,
            status: result.isLargerThanInput ? "larger_output" : "completed",
          });
        } catch (err) {
          const isAbort = err instanceof DOMException && err.name === "AbortError";
          setItems((prev) =>
            prev.map((it) =>
              it.id === item.id
                ? {
                    ...it,
                    status: isAbort ? "cancelled" : "error",
                    error: isAbort
                      ? "Processing cancelled."
                      : err instanceof Error
                        ? err.message
                        : "Processing failed.",
                  }
                : it
            )
          );
        }
      }
    };

    const poolSize = Math.min(FILE_POLICY.batchConcurrency, eligible.length);
    await Promise.all(Array.from({ length: poolSize }, () => worker()));
    setIsProcessing(false);
  }, []);

  const downloadSingle = useCallback((item: BatchQueueItem) => {
    if (!item.result) return;
    triggerBlobDownload(item.result.blob, item.result.outputFileName);
  }, []);

  const downloadAllAsZip = useCallback(async (archiveName = "on-file-compress-batch.zip") => {
    const completed = itemsRef.current.filter((it) => it.status === "completed" && it.result);
    if (completed.length === 0) return;

    setIsZipping(true);
    try {
      const zipBlob = await createZipArchive(
        completed.map((it) => ({
          fileName: it.result!.outputFileName,
          blob: it.result!.blob,
        }))
      );
      triggerBlobDownload(zipBlob, archiveName);
    } finally {
      setIsZipping(false);
    }
  }, []);

  const selectedItem = items.find((it) => it.id === selectedId) ?? items[0] ?? null;

  return {
    items,
    selectedItem,
    setSelectedId,
    batchWarning,
    isProcessing,
    isZipping,
    addFiles,
    removeItem,
    clearAll,
    cancelProcessing,
    runBatch,
    downloadSingle,
    downloadAllAsZip,
  };
}
