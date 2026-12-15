"use client";

import { useEffect, useState } from "react";
import { Download, Archive, Trash2, XCircle } from "lucide-react";
import {
  FORMAT_CATALOG,
  formatBytes,
  type SupportedImageMime,
} from "@/lib/config/file-policy";
import {
  detectBrowserEncodeCapabilities,
  listSupportedOutputMimes,
} from "@/lib/image-processing/capabilities";
import { useImageBatch } from "@/features/batch/useImageBatch";
import { useTransferFiles } from "@/components/workspace/TransferFileContext";
import { ImageDropzone } from "@/components/workspace/ImageDropzone";
import { BeforeAfterCompare } from "@/components/workspace/BeforeAfterCompare";
import { Button, StatusBanner, Surface } from "@/components/ui/Primitives";
import { cn } from "@/lib/utils";

type OutputMode = "keep" | SupportedImageMime;

const QUALITY_PRESETS = [
  { label: "Smaller file (60%)", value: 60 },
  { label: "Recommended (80%)", value: 80 },
  { label: "Higher detail (92%)", value: 92 },
];

export function CompressWorkspace() {
  const batch = useImageBatch();
  const { consumePendingFiles } = useTransferFiles();

  const [supportedOutputs, setSupportedOutputs] = useState<SupportedImageMime[]>([
    "image/jpeg",
    "image/png",
    "image/webp",
  ]);
  const [outputMode, setOutputMode] = useState<OutputMode>("keep");
  const [quality, setQuality] = useState(80);
  const [flattenColor, setFlattenColor] = useState("#FFFFFF");
  const [showAdvanced, setShowAdvanced] = useState(false);

  useEffect(() => {
    detectBrowserEncodeCapabilities().then((caps) => {
      const list = listSupportedOutputMimes(caps);
      if (list.length > 0) setSupportedOutputs(list);
    });
  }, []);

  useEffect(() => {
    const incoming = consumePendingFiles();
    if (incoming.length > 0) {
      batch.addFiles(incoming);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const hasTransparentSource = batch.items.some((it) => it.hasAlpha);
  const willFlattenAlpha = hasTransparentSource && outputMode === "image/jpeg";
  const completedItems = batch.items.filter((it) => it.status === "completed" && it.result);
  const readyCount = batch.items.filter(
    (it) => it.status === "ready" || it.status === "completed" || it.status === "cancelled"
  ).length;
  const errorCount = batch.items.filter((it) => it.status === "error").length;

  const handleCompress = () => {
    batch.runBatch({
      operation: "compress",
      resolveOutputMime: (item) => {
        if (outputMode !== "keep") return outputMode;
        const src = item.detectedMime || "image/jpeg";
        return supportedOutputs.includes(src) ? src : "image/webp";
      },
      quality: quality / 100,
      flattenBackgroundColor: flattenColor,
    });
  };

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-8 space-y-6">
      <div className="space-y-1.5">
        <h1 className="text-3xl font-bold">Image Compressor</h1>
        <p className="text-base text-[var(--color-text-secondary)]">
          Reduce image file size locally in your browser while preserving pixel dimensions.
        </p>
      </div>

      {batch.batchWarning && (
        <StatusBanner tone="warning" title="Batch limit reached">
          <p>{batch.batchWarning}</p>
        </StatusBanner>
      )}

      {batch.items.length === 0 ? (
        <ImageDropzone
          onFilesSelected={batch.addFiles}
          title="Drop images to compress"
          ctaLabel="Choose images to compress"
        />
      ) : (
        <div className="grid lg:grid-cols-12 gap-6 items-start">
          {/* Controls column */}
          <Surface className="lg:col-span-4 p-5 space-y-5">
            <div className="space-y-2">
              <label
                htmlFor="compress-format"
                className="block text-sm font-medium text-[var(--color-text-primary)]"
              >
                Output format
              </label>
              <select
                id="compress-format"
                value={outputMode}
                onChange={(e) => setOutputMode(e.target.value as OutputMode)}
                className="w-full min-h-[44px] rounded-[var(--radius-sm)] bg-[var(--input-bg)] border border-[var(--input-border)] px-3 text-sm text-[var(--color-text-primary)]"
              >
                <option value="keep">Keep original format</option>
                {supportedOutputs.map((mime) => (
                  <option key={mime} value={mime}>
                    {FORMAT_CATALOG[mime].label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="compress-quality"
                  className="text-sm font-medium text-[var(--color-text-primary)]"
                >
                  Lossy quality
                </label>
                <span className="text-sm font-semibold tabular-nums text-[var(--color-brand-text)]">
                  {quality}%
                </span>
              </div>
              <input
                id="compress-quality"
                type="range"
                min={10}
                max={100}
                step={1}
                value={quality}
                onChange={(e) => setQuality(Number(e.target.value))}
                className="w-full accent-[var(--color-brand)] h-2 cursor-pointer"
              />
              <div className="flex flex-wrap gap-1.5">
                {QUALITY_PRESETS.map((preset) => (
                  <button
                    key={preset.value}
                    type="button"
                    onClick={() => setQuality(preset.value)}
                    aria-pressed={quality === preset.value}
                    className={cn(
                      "min-h-[34px] px-2.5 rounded-[var(--radius-sm)] text-xs font-medium border",
                      quality === preset.value
                        ? "bg-[var(--color-surface-3)] border-[var(--color-brand)] text-[var(--color-text-primary)]"
                        : "bg-[var(--color-surface-2)] border-[var(--color-border)] text-[var(--color-text-secondary)]"
                    )}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
              <p className="text-xs text-[var(--color-text-secondary)]">
                Applies to JPEG, WebP, and AVIF. PNG output is lossless and ignores quality slider
                changes.
              </p>
            </div>

            {willFlattenAlpha && (
              <StatusBanner tone="warning" title="Transparency will be flattened">
                <p className="mb-2">
                  JPEG does not support alpha transparency. Transparent pixels will be filled with
                  the color below.
                </p>
                <label className="inline-flex items-center gap-2 text-xs font-medium">
                  <span>Fill color</span>
                  <input
                    type="color"
                    value={flattenColor}
                    onChange={(e) => setFlattenColor(e.target.value)}
                    className="h-8 w-10 rounded border border-[var(--color-border-strong)] bg-transparent"
                  />
                  <span className="tabular-nums">{flattenColor}</span>
                </label>
              </StatusBanner>
            )}

            <div className="border-t border-[var(--color-border)] pt-4">
              <button
                type="button"
                aria-expanded={showAdvanced}
                onClick={() => setShowAdvanced((v) => !v)}
                className="text-xs font-semibold text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] py-1"
              >
                {showAdvanced ? "Hide technical notes" : "Show technical notes"}
              </button>
              {showAdvanced && (
                <p className="mt-2 text-xs text-[var(--color-text-secondary)] leading-relaxed">
                  Re-encoding via browser Canvas strips EXIF camera metadata and ICC profiles, while
                  honoring EXIF orientation during decode.
                </p>
              )}
            </div>

            <div className="space-y-2.5 pt-1">
              <Button
                className="w-full"
                disabled={batch.isProcessing || readyCount === 0}
                onClick={handleCompress}
              >
                {batch.isProcessing
                  ? "Compressing files..."
                  : `Compress ${readyCount} ${readyCount === 1 ? "image" : "images"}`}
              </Button>

              {batch.isProcessing && (
                <Button
                  variant="danger"
                  className="w-full"
                  onClick={batch.cancelProcessing}
                >
                  <XCircle className="w-4 h-4" aria-hidden="true" />
                  Cancel processing
                </Button>
              )}

              {completedItems.length > 1 && (
                <Button
                  variant="secondary"
                  className="w-full"
                  disabled={batch.isZipping}
                  onClick={() => batch.downloadAllAsZip("on-file-compress-compressed.zip")}
                >
                  <Archive className="w-4 h-4" aria-hidden="true" />
                  {batch.isZipping
                    ? "Building ZIP..."
                    : `Download all (${completedItems.length}) as ZIP`}
                </Button>
              )}

              <div className="flex gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  className="flex-1"
                  onClick={batch.clearAll}
                >
                  Reset workspace
                </Button>
              </div>
            </div>
          </Surface>

          {/* Preview + batch queue column */}
          <div className="lg:col-span-8 space-y-6">
            {completedItems.length > 0 && errorCount > 0 && (
              <StatusBanner tone="warning" title="Batch completed with partial errors">
                <p>
                  {completedItems.length} file(s) succeeded and remain ready for download.{" "}
                  {errorCount} file(s) failed validation or encoding.
                </p>
              </StatusBanner>
            )}

            {batch.selectedItem?.result && batch.selectedItem.originalUrl && batch.selectedItem.resultUrl && (
              <Surface className="p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-bold">{batch.selectedItem.result.outputFileName}</h2>
                    <p className="text-xs text-[var(--color-text-secondary)] tabular-nums">
                      {batch.selectedItem.result.outputWidth} x {batch.selectedItem.result.outputHeight}px
                      {" | "}
                      {formatBytes(batch.selectedItem.result.originalSizeBytes)} to{" "}
                      {formatBytes(batch.selectedItem.result.outputSizeBytes)}
                    </p>
                  </div>
                  <Button
                    size="sm"
                    onClick={() => batch.downloadSingle(batch.selectedItem!)}
                  >
                    <Download className="w-4 h-4" aria-hidden="true" />
                    Download result
                  </Button>
                </div>

                {batch.selectedItem.result.isLargerThanInput ? (
                  <StatusBanner tone="warning" title="Output file is larger than original">
                    <p>
                      Re-encoding increased size by{" "}
                      <span className="font-semibold tabular-nums">
                        {formatBytes(Math.abs(batch.selectedItem.result.bytesDelta))}
                      </span>{" "}
                      ({Math.abs(batch.selectedItem.result.percentSaved)}%). Try lowering quality,
                      switching output to WebP, or keeping your original file.
                    </p>
                  </StatusBanner>
                ) : (
                  <StatusBanner tone="success" title="Compression saved space">
                    <p className="tabular-nums">
                      Saved {formatBytes(batch.selectedItem.result.bytesDelta)} (
                      {batch.selectedItem.result.percentSaved}% smaller).
                    </p>
                  </StatusBanner>
                )}

                <BeforeAfterCompare
                  originalUrl={batch.selectedItem.originalUrl}
                  resultUrl={batch.selectedItem.resultUrl}
                  width={batch.selectedItem.result.outputWidth}
                  height={batch.selectedItem.result.outputHeight}
                  showCheckerboard={batch.selectedItem.hasAlpha}
                  altBase={batch.selectedItem.file.name}
                />
              </Surface>
            )}

            <Surface className="p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-bold">
                  Queue ({batch.items.length})
                </h2>
                <ImageDropzone
                  compact
                  onFilesSelected={batch.addFiles}
                  title="Add more images"
                  description="Append valid JPEG, PNG, WebP, or AVIF files to this batch."
                  ctaLabel="Add files"
                />
              </div>

              <ul className="divide-y divide-[var(--color-border)]" aria-label="Image batch queue">
                {batch.items.map((item) => {
                  const selected = batch.selectedItem?.id === item.id;
                  return (
                    <li
                      key={item.id}
                      className={cn(
                        "py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-2 rounded-[var(--radius-sm)]",
                        selected && "bg-[var(--color-surface-2)]"
                      )}
                    >
                      <button
                        type="button"
                        onClick={() => batch.setSelectedId(item.id)}
                        className="text-left flex-1 min-w-0 space-y-0.5"
                      >
                        <p className="text-sm font-semibold truncate text-[var(--color-text-primary)]">
                          {item.file.name}
                        </p>
                        <p className="text-xs text-[var(--color-text-secondary)] tabular-nums">
                          {item.detectedMime ? FORMAT_CATALOG[item.detectedMime].label : "Unknown"}
                          {item.width > 0 ? ` | ${item.width}x${item.height}` : ""}
                          {" | "}
                          {formatBytes(item.file.size)}
                          {item.result &&
                            ` -> ${formatBytes(item.result.outputSizeBytes)} (${
                              item.result.isLargerThanInput
                                ? `+${Math.abs(item.result.percentSaved)}% larger`
                                : `-${item.result.percentSaved}%`
                            })`}
                        </p>
                        {item.error && (
                          <p role="alert" className="text-xs text-[var(--color-danger-text)]">
                            {item.error}
                          </p>
                        )}
                      </button>

                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-xs font-medium px-2 py-1 rounded-[var(--radius-sm)] bg-[var(--color-surface-3)] text-[var(--color-text-primary)] capitalize">
                          {item.status}
                        </span>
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
                  );
                })}
              </ul>
            </Surface>
          </div>
        </div>
      )}
    </div>
  );
}
