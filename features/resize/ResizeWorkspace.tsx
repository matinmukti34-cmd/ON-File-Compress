"use client";

import { useEffect, useState } from "react";
import { Archive, Download, Lock, Trash2, Unlock } from "lucide-react";
import {
  FORMAT_CATALOG,
  formatBytes,
  type SupportedImageMime,
} from "@/lib/config/file-policy";
import {
  computeAspectHeight,
  computeAspectWidth,
  computePercentageDimensions,
  validateResizeTarget,
} from "@/lib/image-processing/resize-math";
import {
  detectBrowserEncodeCapabilities,
  listSupportedOutputMimes,
} from "@/lib/image-processing/capabilities";
import { useImageBatch } from "@/features/batch/useImageBatch";
import { useTransferFiles } from "@/components/workspace/TransferFileContext";
import { ImageDropzone } from "@/components/workspace/ImageDropzone";
import { BeforeAfterCompare } from "@/components/workspace/BeforeAfterCompare";
import { Button, StatusBanner, Surface, TextInput } from "@/components/ui/Primitives";
import { cn } from "@/lib/utils";

type ResizeMode = "pixels" | "percentage";

const PRESETS = [
  { label: "HD 1280x720", width: 1280, height: 720 },
  { label: "Full HD 1920x1080", width: 1920, height: 1080 },
  { label: "Square 1080x1080", width: 1080, height: 1080 },
  { label: "Web Thumbnail 640x360", width: 640, height: 360 },
];

export function ResizeWorkspace() {
  const batch = useImageBatch();
  const { consumePendingFiles } = useTransferFiles();

  const [supportedOutputs, setSupportedOutputs] = useState<SupportedImageMime[]>([
    "image/jpeg",
    "image/png",
    "image/webp",
  ]);
  const [mode, setMode] = useState<ResizeMode>("pixels");
  const [lockAspect, setLockAspect] = useState(true);
  const [widthInput, setWidthInput] = useState("1200");
  const [heightInput, setHeightInput] = useState("800");
  const [percentInput, setPercentInput] = useState("50");
  const [outputMode, setOutputMode] = useState<"keep" | SupportedImageMime>("keep");
  const [quality, setQuality] = useState(85);

  useEffect(() => {
    detectBrowserEncodeCapabilities().then((caps) => {
      const list = listSupportedOutputMimes(caps);
      if (list.length > 0) setSupportedOutputs(list);
    });
  }, []);

  useEffect(() => {
    const incoming = consumePendingFiles();
    if (incoming.length > 0) batch.addFiles(incoming);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const activeItem = batch.selectedItem;
  const activeId = activeItem?.id;
  const activeWidth = activeItem?.width ?? 0;
  const activeHeight = activeItem?.height ?? 0;

  useEffect(() => {
    if (activeId && activeWidth > 0 && activeHeight > 0) {
      setWidthInput(String(activeWidth));
      setHeightInput(String(activeHeight));
    }
  }, [activeId, activeWidth, activeHeight]);

  const origW = activeItem?.width || 1200;
  const origH = activeItem?.height || 800;

  const computedTarget =
    mode === "percentage"
      ? computePercentageDimensions(Number(percentInput) || 0, origW, origH)
      : { width: Number(widthInput), height: Number(heightInput) };

  const validation = validateResizeTarget(computedTarget.width, computedTarget.height, origW, origH);

  const handleWidthChange = (val: string) => {
    setWidthInput(val);
    const num = Number(val);
    if (lockAspect && Number.isFinite(num) && num > 0 && origW > 0) {
      setHeightInput(String(computeAspectHeight(num, origW, origH)));
    }
  };

  const handleHeightChange = (val: string) => {
    setHeightInput(val);
    const num = Number(val);
    if (lockAspect && Number.isFinite(num) && num > 0 && origH > 0) {
      setWidthInput(String(computeAspectWidth(num, origW, origH)));
    }
  };

  const applyPreset = (w: number, h: number) => {
    setMode("pixels");
    if (lockAspect && origW > 0 && origH > 0) {
      setWidthInput(String(w));
      setHeightInput(String(computeAspectHeight(w, origW, origH)));
    } else {
      setWidthInput(String(w));
      setHeightInput(String(h));
    }
  };

  const completedItems = batch.items.filter((it) => it.status === "completed" && it.result);
  const readyCount = batch.items.filter(
    (it) => it.status === "ready" || it.status === "completed" || it.status === "cancelled"
  ).length;

  const handleResize = () => {
    if (!validation.valid) return;
    batch.runBatch({
      operation: "resize",
      resolveOutputMime: (item) => {
        if (outputMode !== "keep") return outputMode;
        const src = item.detectedMime || "image/jpeg";
        return supportedOutputs.includes(src) ? src : "image/webp";
      },
      quality: quality / 100,
      resolveTargetSize: (item) => {
        if (mode === "percentage") {
          return computePercentageDimensions(Number(percentInput) || 100, item.width, item.height);
        }
        if (lockAspect && item.width > 0 && item.height > 0) {
          return {
            width: validation.width,
            height: computeAspectHeight(validation.width, item.width, item.height),
          };
        }
        return { width: validation.width, height: validation.height };
      },
    });
  };

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-8 space-y-6">
      <div className="space-y-1.5">
        <h1 className="text-3xl font-bold">Image Resizer</h1>
        <p className="text-base text-[var(--color-text-secondary)]">
          Resize images to exact pixel dimensions or percentages with aspect-ratio lock and upscale
          warnings.
        </p>
      </div>

      {batch.items.length === 0 ? (
        <ImageDropzone
          onFilesSelected={batch.addFiles}
          title="Drop images to resize"
          ctaLabel="Choose images to resize"
        />
      ) : (
        <div className="grid lg:grid-cols-12 gap-6 items-start">
          <Surface className="lg:col-span-4 p-5 space-y-5">
            <div role="group" aria-label="Resize mode" className="grid grid-cols-2 gap-2">
              {(["pixels", "percentage"] as ResizeMode[]).map((m) => (
                <button
                  key={m}
                  type="button"
                  aria-pressed={mode === m}
                  onClick={() => setMode(m)}
                  className={cn(
                    "min-h-[42px] rounded-[var(--radius-sm)] text-sm font-medium border capitalize",
                    mode === m
                      ? "bg-[var(--color-surface-3)] border-[var(--color-brand)] text-[var(--color-text-primary)]"
                      : "bg-[var(--color-surface-2)] border-[var(--color-border)] text-[var(--color-text-secondary)]"
                  )}
                >
                  {m}
                </button>
              ))}
            </div>

            {mode === "pixels" ? (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <TextInput
                    label="Width (px)"
                    type="number"
                    min={1}
                    max={12000}
                    value={widthInput}
                    onChange={(e) => handleWidthChange(e.target.value)}
                  />
                  <TextInput
                    label="Height (px)"
                    type="number"
                    min={1}
                    max={12000}
                    value={heightInput}
                    onChange={(e) => handleHeightChange(e.target.value)}
                  />
                </div>

                <button
                  type="button"
                  aria-pressed={lockAspect}
                  onClick={() => setLockAspect((prev) => !prev)}
                  className="w-full min-h-[44px] px-3 rounded-[var(--radius-sm)] bg-[var(--color-surface-2)] border border-[var(--color-border-strong)] flex items-center justify-between text-sm font-medium text-[var(--color-text-primary)]"
                >
                  <span>Maintain aspect ratio</span>
                  <span className="inline-flex items-center gap-1.5 text-xs text-[var(--color-brand-text)]">
                    {lockAspect ? (
                      <>
                        <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                        Locked
                      </>
                    ) : (
                      <>
                        <Unlock className="w-3.5 h-3.5" aria-hidden="true" />
                        Unlocked
                      </>
                    )}
                  </span>
                </button>

                <div className="space-y-2">
                  <p className="text-xs font-medium text-[var(--color-text-secondary)]">
                    Common presets
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {PRESETS.map((p) => (
                      <button
                        key={p.label}
                        type="button"
                        onClick={() => applyPreset(p.width, p.height)}
                        className="min-h-[34px] px-2.5 rounded-[var(--radius-sm)] text-xs font-medium bg-[var(--color-surface-2)] border border-[var(--color-border)] text-[var(--color-text-primary)] hover:border-[var(--color-brand)]"
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <TextInput
                  label="Scale percentage (%)"
                  type="number"
                  min={1}
                  max={400}
                  value={percentInput}
                  onChange={(e) => setPercentInput(e.target.value)}
                  helperText={`Target for active file: ${computedTarget.width} x ${computedTarget.height}px`}
                />
                <div className="flex flex-wrap gap-1.5">
                  {[25, 50, 75, 100].map((pct) => (
                    <button
                      key={pct}
                      type="button"
                      onClick={() => setPercentInput(String(pct))}
                      className="min-h-[34px] px-3 rounded-[var(--radius-sm)] text-xs font-medium bg-[var(--color-surface-2)] border border-[var(--color-border)] text-[var(--color-text-primary)]"
                    >
                      {pct}%
                    </button>
                  ))}
                </div>
              </div>
            )}

            {!validation.valid && validation.error && (
              <StatusBanner tone="danger" title="Invalid dimensions">
                <p>{validation.error}</p>
              </StatusBanner>
            )}

            {validation.valid && validation.isUpscaling && (
              <StatusBanner tone="warning" title="Upscaling notice">
                <p>
                  Target dimensions ({validation.width} x {validation.height}px) are larger than the
                  original ({origW} x {origH}px). Enlarging raster pixels may look softer.
                </p>
              </StatusBanner>
            )}

            <div className="space-y-2 border-t border-[var(--color-border)] pt-4">
              <label
                htmlFor="resize-format"
                className="block text-sm font-medium text-[var(--color-text-primary)]"
              >
                Output format
              </label>
              <select
                id="resize-format"
                value={outputMode}
                onChange={(e) => setOutputMode(e.target.value as "keep" | SupportedImageMime)}
                className="w-full min-h-[44px] rounded-[var(--radius-sm)] bg-[var(--input-bg)] border border-[var(--input-border)] px-3 text-sm text-[var(--color-text-primary)]"
              >
                <option value="keep">Keep original format</option>
                {supportedOutputs.map((mime) => (
                  <option key={mime} value={mime}>
                    {FORMAT_CATALOG[mime].label}
                  </option>
                ))}
              </select>

              <div className="flex items-center justify-between pt-2">
                <label htmlFor="resize-quality" className="text-xs font-medium text-[var(--color-text-secondary)]">
                  Lossy quality
                </label>
                <span className="text-xs font-semibold tabular-nums">{quality}%</span>
              </div>
              <input
                id="resize-quality"
                type="range"
                min={10}
                max={100}
                value={quality}
                onChange={(e) => setQuality(Number(e.target.value))}
                className="w-full accent-[var(--color-brand)] h-2 cursor-pointer"
              />
            </div>

            <div className="space-y-2.5">
              <Button
                className="w-full"
                disabled={batch.isProcessing || !validation.valid || readyCount === 0}
                onClick={handleResize}
              >
                {batch.isProcessing ? "Resizing..." : `Resize ${readyCount} ${readyCount === 1 ? "image" : "images"}`}
              </Button>

              {completedItems.length > 1 && (
                <Button
                  variant="secondary"
                  className="w-full"
                  disabled={batch.isZipping}
                  onClick={() => batch.downloadAllAsZip("on-file-compress-resized.zip")}
                >
                  <Archive className="w-4 h-4" aria-hidden="true" />
                  Download all ({completedItems.length}) as ZIP
                </Button>
              )}

              <Button variant="ghost" size="sm" className="w-full" onClick={batch.clearAll}>
                Reset workspace
              </Button>
            </div>
          </Surface>

          <div className="lg:col-span-8 space-y-6">
            {activeItem?.result && activeItem.originalUrl && activeItem.resultUrl && (
              <Surface className="p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-bold">{activeItem.result.outputFileName}</h2>
                    <p className="text-xs text-[var(--color-text-secondary)] tabular-nums">
                      {activeItem.result.originalWidth} x {activeItem.result.originalHeight}px to{" "}
                      <span className="font-semibold text-[var(--color-text-primary)]">
                        {activeItem.result.outputWidth} x {activeItem.result.outputHeight}px
                      </span>
                      {" | "}
                      {formatBytes(activeItem.result.outputSizeBytes)}
                    </p>
                  </div>
                  <Button size="sm" onClick={() => batch.downloadSingle(activeItem)}>
                    <Download className="w-4 h-4" aria-hidden="true" />
                    Download resized
                  </Button>
                </div>

                <BeforeAfterCompare
                  originalUrl={activeItem.originalUrl}
                  resultUrl={activeItem.resultUrl}
                  width={activeItem.result.outputWidth}
                  height={activeItem.result.outputHeight}
                  showCheckerboard={activeItem.hasAlpha}
                  altBase={activeItem.file.name}
                />
              </Surface>
            )}

            <Surface className="p-5 space-y-3">
              <h2 className="text-base font-bold">Loaded images ({batch.items.length})</h2>
              <ul className="divide-y divide-[var(--color-border)]">
                {batch.items.map((item) => (
                  <li key={item.id} className="py-3 flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => batch.setSelectedId(item.id)}
                      className="text-left flex-1 min-w-0"
                    >
                      <p className="text-sm font-semibold truncate">{item.file.name}</p>
                      <p className="text-xs text-[var(--color-text-secondary)] tabular-nums">
                        Original: {item.width} x {item.height}px
                        {item.result &&
                          ` -> Output: ${item.result.outputWidth} x ${item.result.outputHeight}px (${formatBytes(
                            item.result.outputSizeBytes
                          )})`}
                      </p>
                    </button>
                    <div className="flex items-center gap-2">
                      {item.result && (
                        <Button
                          variant="secondary"
                          size="sm"
                          aria-label={`Download ${item.result.outputFileName}`}
                          onClick={() => batch.downloadSingle(item)}
                        >
                          <Download className="w-4 h-4" aria-hidden="true" />
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        size="sm"
                        aria-label={`Remove ${item.file.name}`}
                        onClick={() => batch.removeItem(item.id)}
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            </Surface>
          </div>
        </div>
      )}
    </div>
  );
}
