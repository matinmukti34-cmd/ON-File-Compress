"use client";

import { useEffect, useState } from "react";
import { Download, RotateCcw } from "lucide-react";
import {
  DEFAULT_ENHANCEMENT_PARAMS,
  type EnhancementParams,
} from "@/lib/image-processing/types";
import { formatBytes } from "@/lib/config/file-policy";
import { useImageBatch } from "@/features/batch/useImageBatch";
import { useTransferFiles } from "@/components/workspace/TransferFileContext";
import { ImageDropzone } from "@/components/workspace/ImageDropzone";
import { BeforeAfterCompare } from "@/components/workspace/BeforeAfterCompare";
import { Button, StatusBanner, Surface } from "@/components/ui/Primitives";
import { triggerBlobDownload } from "@/lib/image-processing/zip";

interface EnhanceWorkspaceProps {
  aiConfigured: boolean;
  aiProviderLabel: string | null;
}

const SLIDERS: {
  key: keyof EnhancementParams;
  label: string;
  min: number;
  max: number;
  note: string;
}[] = [
  { key: "brightness", label: "Brightness", min: -100, max: 100, note: "Linear luminance shift." },
  { key: "contrast", label: "Contrast", min: -100, max: 100, note: "Midpoint RGB contrast scaling." },
  { key: "saturation", label: "Saturation", min: -100, max: 100, note: "Rec.709 chroma adjustment." },
  {
    key: "sharpness",
    label: "Sharpness (Unsharp mask)",
    min: 0,
    max: 100,
    note: "Real 3x3 pixel unsharp-mask convolution kernel.",
  },
  {
    key: "denoise",
    label: "Noise reduction (3x3 smooth)",
    min: 0,
    max: 100,
    note: "Local 3x3 weighted neighborhood blend. Softens fine grain; not an AI denoiser.",
  },
];

export function EnhanceWorkspace({ aiConfigured, aiProviderLabel }: EnhanceWorkspaceProps) {
  const batch = useImageBatch();
  const { consumePendingFiles } = useTransferFiles();

  const [params, setParams] = useState<EnhancementParams>(DEFAULT_ENHANCEMENT_PARAMS);
  const [aiConsent, setAiConsent] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiResultUrl, setAiResultUrl] = useState<string | null>(null);
  const [aiResultBlob, setAiResultBlob] = useState<Blob | null>(null);

  useEffect(() => {
    const incoming = consumePendingFiles();
    if (incoming.length > 0) batch.addFiles(incoming.slice(0, 1));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    return () => {
      if (aiResultUrl) URL.revokeObjectURL(aiResultUrl);
    };
  }, [aiResultUrl]);

  const activeItem = batch.selectedItem;

  const handleApplyManual = () => {
    batch.runBatch({
      operation: "enhance",
      resolveOutputMime: (item) => item.detectedMime || "image/png",
      quality: 0.92,
      enhancement: params,
    });
  };

  const handleResetAdjustments = () => {
    setParams(DEFAULT_ENHANCEMENT_PARAMS);
  };

  const handleExternalAiEnhance = async () => {
    if (!activeItem || !aiConfigured || !aiConsent) return;
    setAiLoading(true);
    setAiError(null);
    try {
      const formData = new FormData();
      formData.append("image", activeItem.file);
      formData.append("consent", "true");
      formData.append("mode", "upscale_restore");

      const response = await fetch("/api/ai-enhance", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const data = await response.json().catch(() => ({ error: "External AI request failed." }));
        throw new Error(data.error || "External AI request failed.");
      }

      const blob = await response.blob();
      if (aiResultUrl) URL.revokeObjectURL(aiResultUrl);
      setAiResultBlob(blob);
      setAiResultUrl(URL.createObjectURL(blob));
    } catch (err) {
      setAiError(err instanceof Error ? err.message : "External AI request failed.");
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-8 space-y-6">
      <div className="space-y-1.5">
        <h1 className="text-3xl font-bold">Photo Enhancer</h1>
        <p className="text-base text-[var(--color-text-secondary)]">
          Apply real local pixel adjustments in your browser. External AI restoration is kept
          strictly separate and requires server API configuration.
        </p>
      </div>

      {!activeItem ? (
        <ImageDropzone
          multiple={false}
          onFilesSelected={batch.addFiles}
          title="Drop an image to enhance"
          ctaLabel="Choose an image"
        />
      ) : (
        <div className="grid lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 space-y-5">
            <Surface className="p-5 space-y-5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-bold">Local manual adjustments</h2>
                <Button variant="ghost" size="sm" onClick={handleResetAdjustments}>
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  Reset sliders
                </Button>
              </div>

              <div className="space-y-4">
                {SLIDERS.map((s) => (
                  <div key={s.key} className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label htmlFor={`enhance-${s.key}`} className="text-sm font-medium">
                        {s.label}
                      </label>
                      <span className="text-xs font-semibold tabular-nums text-[var(--color-brand-text)]">
                        {params[s.key]}
                      </span>
                    </div>
                    <input
                      id={`enhance-${s.key}`}
                      type="range"
                      min={s.min}
                      max={s.max}
                      step={1}
                      value={params[s.key]}
                      onChange={(e) =>
                        setParams((prev) => ({ ...prev, [s.key]: Number(e.target.value) }))
                      }
                      className="w-full accent-[var(--color-brand)] h-2 cursor-pointer"
                    />
                    <p className="text-xs text-[var(--color-text-secondary)]">{s.note}</p>
                  </div>
                ))}
              </div>

              <div className="space-y-2 pt-2">
                <Button
                  className="w-full"
                  disabled={batch.isProcessing}
                  onClick={handleApplyManual}
                >
                  {batch.isProcessing ? "Applying pixel filters..." : "Apply local adjustments"}
                </Button>
                <Button variant="ghost" size="sm" className="w-full" onClick={batch.clearAll}>
                  Choose a different image
                </Button>
              </div>
            </Surface>

            <Surface className="p-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-bold">External AI restoration</h2>
                <span className="text-xs font-medium px-2 py-0.5 rounded-[var(--radius-sm)] bg-[var(--color-surface-2)] border border-[var(--color-border)] text-[var(--color-text-secondary)]">
                  {aiConfigured ? "Configured" : "Not configured"}
                </span>
              </div>

              {!aiConfigured ? (
                <StatusBanner tone="info" title="External AI provider not configured">
                  <p>
                    AI upscaling and detail restoration require server-side environment variables (
                    <code>AI_ENHANCE_PROVIDER</code>, <code>AI_ENHANCE_API_URL</code>, and{" "}
                    <code>AI_ENHANCE_API_KEY</code>). Local manual adjustments above work without
                    any external API.
                  </p>
                </StatusBanner>
              ) : (
                <div className="space-y-3">
                  <p className="text-xs text-[var(--color-text-secondary)]">
                    Provider: {aiProviderLabel}. Submitting sends this image from your browser to
                    the configured external endpoint.
                  </p>
                  <label className="flex items-start gap-2.5 text-xs text-[var(--color-text-primary)]">
                    <input
                      type="checkbox"
                      checked={aiConsent}
                      onChange={(e) => setAiConsent(e.target.checked)}
                      className="mt-0.5 h-4 w-4 accent-[var(--color-brand)]"
                    />
                    <span>I consent to uploading this image to the configured AI enhancement API.</span>
                  </label>
                  {aiError && (
                    <StatusBanner tone="danger">
                      <p>{aiError}</p>
                    </StatusBanner>
                  )}
                  <Button
                    variant="secondary"
                    className="w-full"
                    disabled={!aiConsent || aiLoading}
                    onClick={handleExternalAiEnhance}
                  >
                    {aiLoading ? "Running external AI..." : "Run external AI restoration"}
                  </Button>
                </div>
              )}
            </Surface>
          </div>

          <div className="lg:col-span-7 space-y-5">
            {activeItem.error && (
              <StatusBanner tone="danger" title="Could not load image">
                <p>{activeItem.error}</p>
              </StatusBanner>
            )}

            {activeItem.originalUrl && (
              <Surface className="p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-bold">{activeItem.file.name}</h2>
                    <p className="text-xs text-[var(--color-text-secondary)] tabular-nums">
                      {activeItem.width} x {activeItem.height}px | Original:{" "}
                      {formatBytes(activeItem.file.size)}
                      {activeItem.result && ` | Adjusted: ${formatBytes(activeItem.result.outputSizeBytes)}`}
                    </p>
                  </div>
                  {activeItem.result && (
                    <Button size="sm" onClick={() => batch.downloadSingle(activeItem)}>
                      <Download className="w-4 h-4" aria-hidden="true" />
                      Download adjusted
                    </Button>
                  )}
                  {aiResultBlob && (
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => triggerBlobDownload(aiResultBlob, "ai-enhanced.png")}
                    >
                      <Download className="w-4 h-4" aria-hidden="true" />
                      Download AI result
                    </Button>
                  )}
                </div>

                {aiResultUrl || activeItem.resultUrl ? (
                  <BeforeAfterCompare
                    originalUrl={activeItem.originalUrl}
                    resultUrl={aiResultUrl || activeItem.resultUrl!}
                    width={activeItem.width || 800}
                    height={activeItem.height || 600}
                    showCheckerboard={activeItem.hasAlpha}
                    altBase={activeItem.file.name}
                  />
                ) : (
                  <div
                    className="relative w-full overflow-hidden rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface-2)] max-h-[480px]"
                    style={{
                      aspectRatio:
                        activeItem.width > 0 && activeItem.height > 0
                          ? `${activeItem.width} / ${activeItem.height}`
                          : "16 / 10",
                    }}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={activeItem.originalUrl}
                      alt={`${activeItem.file.name} original preview`}
                      width={activeItem.width || 800}
                      height={activeItem.height || 600}
                      className="w-full h-full object-contain"
                    />
                  </div>
                )}
              </Surface>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
