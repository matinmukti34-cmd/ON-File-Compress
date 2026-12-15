"use client";

import { useEffect, useState } from "react";
import { Download } from "lucide-react";
import { FILE_POLICY, formatBytes } from "@/lib/config/file-policy";
import { validateImageFile } from "@/lib/image-processing/validation";
import { inspectImageMetadata } from "@/lib/image-processing/engine";
import { buildOutputFileName } from "@/lib/image-processing/filename";
import { triggerBlobDownload } from "@/lib/image-processing/zip";
import { appendLocalHistory } from "@/lib/image-processing/local-history";
import { ImageDropzone } from "@/components/workspace/ImageDropzone";
import { BeforeAfterCompare } from "@/components/workspace/BeforeAfterCompare";
import { Button, StatusBanner, Surface } from "@/components/ui/Primitives";

interface RemoveBackgroundWorkspaceProps {
  configured: boolean;
  providerLabel: string | null;
}

export function RemoveBackgroundWorkspace({
  configured,
  providerLabel,
}: RemoveBackgroundWorkspaceProps) {
  const [file, setFile] = useState<File | null>(null);
  const [meta, setMeta] = useState<{ width: number; height: number } | null>(null);
  const [originalUrl, setOriginalUrl] = useState<string | null>(null);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const [consent, setConsent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (originalUrl) URL.revokeObjectURL(originalUrl);
      if (resultUrl) URL.revokeObjectURL(resultUrl);
    };
  }, [originalUrl, resultUrl]);

  const handleSelect = async (files: File[]) => {
    const picked = files[0];
    if (!picked) return;
    setError(null);

    const validation = await validateImageFile(picked, FILE_POLICY.maxApiFileSizeBytes);
    if (!validation.valid || !validation.detectedMime) {
      setError(validation.error || "Invalid image file.");
      return;
    }

    try {
      const decoded = await inspectImageMetadata(picked, validation.detectedMime);
      if (originalUrl) URL.revokeObjectURL(originalUrl);
      if (resultUrl) URL.revokeObjectURL(resultUrl);
      setFile(picked);
      setMeta({ width: decoded.width, height: decoded.height });
      setOriginalUrl(URL.createObjectURL(picked));
      setResultUrl(null);
      setResultBlob(null);
    } catch {
      setError("Could not decode the selected image.");
    }
  };

  const handleRemoveBackground = async () => {
    if (!file || !configured || !consent) return;
    setLoading(true);
    setError(null);
    try {
      const formData = new FormData();
      formData.append("image", file);
      formData.append("consent", "true");

      const response = await fetch("/api/remove-background", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const body = await response
          .json()
          .catch(() => ({ error: "Background removal request failed." }));
        throw new Error(body.error || "Background removal request failed.");
      }

      const blob = await response.blob();
      if (resultUrl) URL.revokeObjectURL(resultUrl);
      setResultBlob(blob);
      setResultUrl(URL.createObjectURL(blob));

      if (meta) {
        appendLocalHistory({
          operation: "remove-background",
          fileName: buildOutputFileName(file.name, "image/png", "nobg"),
          inputFormat: file.type || "Image",
          outputFormat: "PNG",
          inputSizeBytes: file.size,
          outputSizeBytes: blob.size,
          inputWidth: meta.width,
          inputHeight: meta.height,
          outputWidth: meta.width,
          outputHeight: meta.height,
          status: "completed",
        });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Background removal failed.");
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    if (originalUrl) URL.revokeObjectURL(originalUrl);
    if (resultUrl) URL.revokeObjectURL(resultUrl);
    setFile(null);
    setMeta(null);
    setOriginalUrl(null);
    setResultUrl(null);
    setResultBlob(null);
    setError(null);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-8 space-y-6">
      <div className="space-y-1.5">
        <h1 className="text-3xl font-bold">Background Remover</h1>
        <p className="text-base text-[var(--color-text-secondary)]">
          Extract foreground subjects to transparent PNG using a configured server-side segmentation
          API.
        </p>
      </div>

      {!configured && (
        <StatusBanner tone="warning" title="External segmentation provider not configured">
          <p>
            Background removal is currently unavailable because no server API key is configured.
            To enable it, set <code>BACKGROUND_REMOVAL_PROVIDER=removebg</code> and{" "}
            <code>BACKGROUND_REMOVAL_API_KEY</code> in your server environment and restart the app.
            ON File Compress never fakes background removal or returns the original image as a
            processed cutout.
          </p>
        </StatusBanner>
      )}

      {error && (
        <StatusBanner tone="danger" title="Background removal error">
          <p>{error}</p>
        </StatusBanner>
      )}

      {!file ? (
        <ImageDropzone
          multiple={false}
          maxBytes={FILE_POLICY.maxApiFileSizeBytes}
          onFilesSelected={handleSelect}
          title="Select an image for background removal"
          ctaLabel="Choose an image"
        />
      ) : (
        <div className="grid lg:grid-cols-12 gap-6 items-start">
          <Surface className="lg:col-span-4 p-5 space-y-4">
            <div>
              <h2 className="text-base font-bold">{file.name}</h2>
              <p className="text-xs text-[var(--color-text-secondary)] tabular-nums">
                {meta ? `${meta.width} x ${meta.height}px | ` : ""}
                {formatBytes(file.size)}
              </p>
            </div>

            <div className="rounded-[var(--radius-md)] bg-[var(--color-surface-2)] border border-[var(--color-border)] p-3.5 text-xs text-[var(--color-text-secondary)] space-y-1.5">
              <p className="font-semibold text-[var(--color-text-primary)]">
                External upload disclosure
              </p>
              <p>
                Provider: {providerLabel || "Not configured"}. Unlike local compression and
                resizing, background removal uploads this image through the server route to the
                segmentation provider.
              </p>
            </div>

            <label className="flex items-start gap-2.5 text-xs text-[var(--color-text-primary)]">
              <input
                type="checkbox"
                checked={consent}
                disabled={!configured}
                onChange={(e) => setConsent(e.target.checked)}
                className="mt-0.5 h-4 w-4 accent-[var(--color-brand)]"
              />
              <span>
                I consent to sending this image to {providerLabel || "the configured provider"} for
                background removal.
              </span>
            </label>

            <Button
              className="w-full"
              disabled={!configured || !consent || loading}
              onClick={handleRemoveBackground}
            >
              {!configured
                ? "Requires server API key"
                : loading
                  ? "Removing background..."
                  : "Remove background"}
            </Button>

            {resultBlob && (
              <Button
                variant="secondary"
                className="w-full"
                onClick={() =>
                  triggerBlobDownload(
                    resultBlob,
                    buildOutputFileName(file.name, "image/png", "nobg")
                  )
                }
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                Download transparent PNG
              </Button>
            )}

            <Button variant="ghost" size="sm" className="w-full" onClick={reset}>
              Choose another image
            </Button>
          </Surface>

          <Surface className="lg:col-span-8 p-5 space-y-4">
            <h2 className="text-base font-bold">Preview (transparency checkerboard)</h2>
            {originalUrl && resultUrl && meta ? (
              <BeforeAfterCompare
                originalUrl={originalUrl}
                resultUrl={resultUrl}
                width={meta.width}
                height={meta.height}
                showCheckerboard
                altBase={file.name}
              />
            ) : originalUrl && meta ? (
              <div
                className="transparency-checker relative w-full overflow-hidden rounded-[var(--radius-lg)] border border-[var(--color-border)] max-h-[480px]"
                style={{ aspectRatio: `${meta.width} / ${meta.height}` }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={originalUrl}
                  alt={`${file.name} preview`}
                  width={meta.width}
                  height={meta.height}
                  className="w-full h-full object-contain"
                />
              </div>
            ) : null}
          </Surface>
        </div>
      )}
    </div>
  );
}
