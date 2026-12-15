"use client";

import { useId, useRef, useState } from "react";
import { Upload } from "lucide-react";
import { FILE_POLICY, formatBytes } from "@/lib/config/file-policy";
import { Button } from "@/components/ui/Primitives";
import { cn } from "@/lib/utils";

interface ImageDropzoneProps {
  onFilesSelected: (files: File[]) => void;
  multiple?: boolean;
  disabled?: boolean;
  maxBytes?: number;
  title?: string;
  description?: string;
  ctaLabel?: string;
  compact?: boolean;
}

export function ImageDropzone({
  onFilesSelected,
  multiple = true,
  disabled = false,
  maxBytes = FILE_POLICY.maxFileSizeBytes,
  title = "Drop images here or choose files",
  description,
  ctaLabel = "Choose images",
  compact = false,
}: ImageDropzoneProps) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFiles = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const files = Array.from(fileList);
    onFilesSelected(multiple ? files : files.slice(0, 1));
    if (inputRef.current) {
      inputRef.current.value = "";
    }
  };

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        if (!disabled) setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setIsDragging(false);
        if (!disabled) {
          handleFiles(e.dataTransfer.files);
        }
      }}
      className={cn(
        "rounded-[var(--radius-lg)] border-2 border-dashed bg-[var(--color-surface-1)] transition-colors duration-[var(--duration-fast)]",
        compact ? "p-5" : "p-7 sm:p-9",
        isDragging
          ? "border-[var(--color-brand)] bg-[var(--color-surface-2)]"
          : "border-[var(--color-border-strong)]"
      )}
    >
      <input
        ref={inputRef}
        id={inputId}
        type="file"
        accept={FILE_POLICY.acceptAttribute}
        multiple={multiple}
        disabled={disabled}
        onChange={(e) => handleFiles(e.target.files)}
        className="sr-only"
      />
      <div className="flex flex-col items-center text-center gap-3">
        <div className="w-11 h-11 rounded-[var(--radius-md)] bg-[var(--color-surface-2)] border border-[var(--color-border)] flex items-center justify-center text-[var(--color-brand-text)]">
          <Upload className="w-5 h-5" aria-hidden="true" />
        </div>
        <div className="space-y-1 max-w-md">
          <p className="text-base font-semibold text-[var(--color-text-primary)]">{title}</p>
          <p className="text-sm text-[var(--color-text-secondary)]">
            {description ||
              `JPEG, PNG, WebP, or AVIF up to ${formatBytes(maxBytes)} per file${
                multiple ? ` (up to ${FILE_POLICY.maxBatchCount} files per batch)` : ""
              }.`}
          </p>
        </div>
        <Button
          variant="primary"
          disabled={disabled}
          onClick={() => inputRef.current?.click()}
        >
          {ctaLabel}
        </Button>
      </div>
    </div>
  );
}
