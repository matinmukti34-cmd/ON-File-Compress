"use client";

import { useEffect, useState } from "react";
import { Archive, Download, Trash2, XCircle } from "lucide-react";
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

export function ConvertWorkspace() {
  const batch = useImageBatch();
  const { consumePendingFiles } = useTransferFiles();

  const [supportedOutputs, setSupportedOutputs] = useState<SupportedImageMime[]>([
    "image/jpeg",
    "image/png",
    "image/webp",
  ]);
  const [targetMime, setTargetMime] = useState<SupportedImageMime>("image/webp");
  const [quality, setQuality] = useState(86);
  const [flattenColor, setFlattenColor] = useState("#FFFFFF");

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

  const hasTransparentSource = batch.items.some((it) => it.hasAlpha);
  const hasJpegSource = batch.items.some((it) => it.detectedMime === "image/jpeg");
  const willFlattenAlpha = hasTransparentSource && targetMime === "image/jpeg";
  const jpegToPngNote = hasJpegSource && targetMime === "image/png";
  const targetDef = FORMAT_CATALOG[targetMime];

  const completedItems = batch.items.filter((it) => it.status === "completed" && it.result);
  const readyCount = batch.items.filter(
    (it) => it.status === "ready" || it.status === "completed" || it.status === "cancelled"
  ).length;

  const handleConvert = () => {
    batch.runBatch({
      operation: "convert",
      resolveOutputMime: () => targetMime,
      quality: quality / 100,
      flattenBackgroundColor: flattenColor,
    });
  };

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-8 space-y-6">
      <div className="space-y-1.5">
        <h1 className="text-3xl font-bold">Image Converter</h1>
        <p className="text-base text-[var(--color-text-secondary)]">
          Convert between verified browser formats while preserving pixel dimensions and detecting
          source types from file headers.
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
          title="Drop images to convert"
          ctaLabel="Choose images to convert"
        />
      ) : (
        <div className="grid lg:grid-cols-12 gap-6 items-start">
          <Surface className="lg:col-span-4 p-5 space-y-5">
            <div className="space-y-2">
              <label
                htmlFor="convert-target"
                className="block text-sm font-medium text-[var(--color-text-primary)]"
              >
                Target format
              </label>
              <select
                id="convert-target"
                value={targetMime}
                onChange={(e) => setTargetMime(e.target.value as SupportedImageMime)}
                className="w-full min-h-[44px] rounded-[var(--radius-sm)] bg-[var(--input-bg)] border border-[var(--input-border)] px-3 text-sm text-[var(--color-text-primary)]"
              >
                {supportedOutputs.map((mime) => (
                  <option key={mime} value={mime}>
                    {FORMAT_CATALOG[mime].label} (.{FORMAT_CATALOG[mime].extension})
                  </option>
                ))}
              </select>
            </div>

            {targetDef.lossy && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="convert-quality"
                    className="text-sm font-medium text-[var(--color-text-primary)]"
                  >
                    Output quality
                  </label>
                  <span className="text-sm font-semibold tabular-nums text-[var(--color-brand-text)]">
                    {quality}%
                  </span>
                </div>
                <input
                  id="convert-quality"
                  type="range"
                  min={10}
                  max={100}
                  value={quality}
                  onChange={(e) => setQuality(Number(e.target.value))}
                  className="w-full accent-[var(--color-brand)] h-2 cursor-pointer"
                />
              </div>
            )}

            {willFlattenAlpha && (
              <StatusBanner tone="warning" title="Transparent pixels will be flattened">
                <p className="mb-2">
                  One or more selected files contain transparency. JPEG cannot store alpha channels,
                  so transparent regions will be filled with this background color.
                </p>
                <label className="inline-flex items-center gap-2 text-xs font-medium">
                  <span>Background fill color</span>
                  <input
                    type="color"
                    aria-label="JPEG flattening background color"
                    value={flattenColor}
                    onChange={(e) => setFlattenColor(e.target.value)}
                    className="h-8 w-10 rounded border border-[var(--color-border-strong)] bg-transparent"
                  />
                  <span className="tabular-nums">{flattenColor}</span>
                </label>
              </StatusBanner>
            )}

            {jpegToPngNote && (
              <StatusBanner tone="info" title="About JPEG to PNG conversion">
                <p>
                  Converting JPEG to PNG wraps the existing pixels in a lossless container, which
                  often increases file size and does not restore lost JPEG detail or add
                  transparency.
                </p>
              </StatusBanner>
            )}

            <div className="space-y-2.5">
              <Button
                className="w-full"
                disabled={batch.isProcessing || readyCount === 0}
                onClick={handleConvert}
              >
                {batch.isProcessing
                  ? "Converting..."
                  : `Convert ${readyCount} ${readyCount === 1 ? "file" : "files"} to ${targetDef.label}`}
              </Button>

              {batch.isProcessing && (
                <Button variant="danger" className="w-full" onClick={batch.cancelProcessing}>
                  <XCircle className="w-4 h-4" aria-hidden="true" />
                  Cancel
                </Button>
              )}

              {completedItems.length > 1 && (
                <Button
                  variant="secondary"
                  className="w-full"
                  disabled={batch.isZipping}
                  onClick={() => batch.downloadAllAsZip("on-file-compress-converted.zip")}
                >
                  <Archive className="w-4 h-4" aria-hidden="true" />
                  {batch.isZipping ? "Building ZIP..." : `Download all (${completedItems.length}) as ZIP`}
                </Button>
              )}

              <Button variant="ghost" size="sm" className="w-full" onClick={batch.clearAll}>
                Reset workspace
              </Button>
            </div>
          </Surface>

          <div className="lg:col-span-8 space-y-6">
            {batch.selectedItem?.result && batch.selectedItem.originalUrl && batch.selectedItem.resultUrl && (
              <Surface className="p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-bold">{batch.selectedItem.result.outputFileName}</h2>
                    <p className="text-xs text-[var(--color-text-secondary)] tabular-nums">
                      {FORMAT_CATALOG[batch.selectedItem.detectedMime!].label} to{" "}
                      {FORMAT_CATALOG[batch.selectedItem.result.outputMime].label}
                      {" | "}
                      {batch.selectedItem.result.outputWidth} x {batch.selectedItem.result.outputHeight}px
                      {" | "}
                      {formatBytes(batch.selectedItem.result.outputSizeBytes)}
                    </p>
                  </div>
                  <Button size="sm" onClick={() => batch.downloadSingle(batch.selectedItem!)}>
                    <Download className="w-4 h-4" aria-hidden="true" />
                    Download {FORMAT_CATALOG[batch.selectedItem.result.outputMime].label}
                  </Button>
                </div>

                <BeforeAfterCompare
                  originalUrl={batch.selectedItem.originalUrl}
                  resultUrl={batch.selectedItem.resultUrl}
                  width={batch.selectedItem.result.outputWidth}
                  height={batch.selectedItem.result.outputHeight}
                  showCheckerboard={
                    batch.selectedItem.hasAlpha ||
                    FORMAT_CATALOG[batch.selectedItem.result.outputMime].supportsAlpha
                  }
                  altBase={batch.selectedItem.file.name}
                />
              </Surface>
            )}

            <Surface className="p-5 space-y-4">
              <h2 className="text-base font-bold">Files ({batch.items.length})</h2>
              <ul className="divide-y divide-[var(--color-border)]">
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
                          Detected: {item.detectedMime ? FORMAT_CATALOG[item.detectedMime].label : "Unknown"}
                          {item.hasAlpha ? " (alpha channel)" : ""}
                          {" | "}
                          {formatBytes(item.file.size)}
                          {item.result &&
                            ` -> ${FORMAT_CATALOG[item.result.outputMime].label} (${formatBytes(
                              item.result.outputSizeBytes
                            )})`}
                        </p>
                        {item.error && (
                          <p role="alert" className="text-xs text-[var(--color-danger-text)]">
                            {item.error}
                          </p>
                        )}
                      </button>

                      <div className="flex items-center gap-2 shrink-0">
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
