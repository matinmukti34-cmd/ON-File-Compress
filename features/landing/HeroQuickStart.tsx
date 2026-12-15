"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Upload } from "lucide-react";
import { FILE_POLICY, formatBytes } from "@/lib/config/file-policy";
import { Button } from "@/components/ui/Primitives";
import { useTransferFiles } from "@/components/workspace/TransferFileContext";
import { cn } from "@/lib/utils";

type TargetRoute = "/compress" | "/convert" | "/resize" | "/enhance";

const TARGET_OPTIONS: { route: TargetRoute; label: string }[] = [
  { route: "/compress", label: "Compress" },
  { route: "/convert", label: "Convert" },
  { route: "/resize", label: "Resize" },
  { route: "/enhance", label: "Enhance" },
];

export function HeroQuickStart() {
  const router = useRouter();
  const { setPendingFiles } = useTransferFiles();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [targetRoute, setTargetRoute] = useState<TargetRoute>("/compress");
  const [dragging, setDragging] = useState(false);

  const launchWithFiles = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setPendingFiles(Array.from(fileList));
    router.push(targetRoute);
  };

  return (
    <div className="grid lg:grid-cols-12 gap-8 lg:gap-10 items-center">
      <div className="lg:col-span-6 space-y-6">
        <div className="space-y-4">
          <h1 className="text-4xl sm:text-5xl font-bold leading-[1.08] text-[var(--color-text-primary)]">
            Your images, ready for anything.
          </h1>
          <p className="text-base sm:text-lg text-[var(--color-text-secondary)] max-w-xl">
            Compress, convert, resize, and refine images in one workspace. Standard operations run
            locally in your browser so your files stay on your device.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <Button size="lg" onClick={() => inputRef.current?.click()}>
            Choose an image
          </Button>
          <Link
            href="/tools"
            className="min-h-[44px] px-2 inline-flex items-center text-base font-medium text-[var(--color-brand-text)] underline underline-offset-4 hover:opacity-85"
          >
            Explore tools
          </Link>
        </div>

        <p className="text-xs text-[var(--color-text-secondary)]">
          No account required for local tools. Up to {formatBytes(FILE_POLICY.maxFileSizeBytes)} per
          file and {FILE_POLICY.maxBatchCount} files per batch.
        </p>
      </div>

      <div className="lg:col-span-6">
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            launchWithFiles(e.dataTransfer.files);
          }}
          className={cn(
            "rounded-[var(--radius-xl)] bg-[var(--color-surface-1)] border p-6 sm:p-7 space-y-5 shadow-[var(--shadow-md)] transition-colors duration-[var(--duration-fast)]",
            dragging ? "border-[var(--color-brand)]" : "border-[var(--color-border-strong)]"
          )}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[var(--color-border)]">
            <span className="text-sm font-semibold text-[var(--color-text-primary)]">
              Quick start workspace
            </span>
            <div role="group" aria-label="Target tool" className="flex flex-wrap gap-1">
              {TARGET_OPTIONS.map((opt) => {
                const active = targetRoute === opt.route;
                return (
                  <button
                    key={opt.route}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setTargetRoute(opt.route)}
                    className={cn(
                      "min-h-[34px] px-2.5 rounded-[var(--radius-sm)] text-xs font-medium transition-colors duration-[var(--duration-fast)]",
                      active
                        ? "bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)]"
                        : "bg-[var(--color-surface-2)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]"
                    )}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <input
            ref={inputRef}
            type="file"
            accept={FILE_POLICY.acceptAttribute}
            multiple
            onChange={(e) => launchWithFiles(e.target.files)}
            className="sr-only"
            aria-label="Choose images to process"
          />

          <div className="rounded-[var(--radius-lg)] border-2 border-dashed border-[var(--color-border-strong)] bg-[var(--color-surface-2)] p-7 text-center space-y-3">
            <div className="mx-auto w-11 h-11 rounded-[var(--radius-md)] bg-[var(--color-surface-1)] border border-[var(--color-border)] flex items-center justify-center text-[var(--color-brand-text)]">
              <Upload className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="space-y-1">
              <p className="text-sm font-semibold text-[var(--color-text-primary)]">
                Drop JPEG, PNG, WebP, or AVIF files
              </p>
              <p className="text-xs text-[var(--color-text-secondary)]">
                Opens directly in{" "}
                <span className="font-semibold text-[var(--color-text-primary)]">
                  {TARGET_OPTIONS.find((t) => t.route === targetRoute)?.label}
                </span>{" "}
                with your selected files loaded.
              </p>
            </div>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => inputRef.current?.click()}
            >
              Browse files from device
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
