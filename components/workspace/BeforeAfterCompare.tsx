"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

interface BeforeAfterCompareProps {
  originalUrl: string;
  resultUrl: string;
  width: number;
  height: number;
  originalLabel?: string;
  resultLabel?: string;
  showCheckerboard?: boolean;
  altBase: string;
}

/**
 * Accessible before/after image comparison with pointer slider, keyboard range
 * input, and single-click view presets inside a single controlled OS-style
 * translucent glass overlay bar (with solid fallback).
 */
export function BeforeAfterCompare({
  originalUrl,
  resultUrl,
  width,
  height,
  originalLabel = "Original",
  resultLabel = "Result",
  showCheckerboard = false,
  altBase,
}: BeforeAfterCompareProps) {
  const [splitPercent, setSplitPercent] = useState(50);

  const safeRatio = width > 0 && height > 0 ? `${width} / ${height}` : "16 / 10";

  return (
    <div className="space-y-3">
      <div
        className={cn(
          "relative w-full overflow-hidden rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface-2)] max-h-[520px]",
          showCheckerboard && "transparency-checker"
        )}
        style={{ aspectRatio: safeRatio }}
      >
        {/* Local blob: object URL preview uses native img with explicit dimensions. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={resultUrl}
          alt={`${altBase} processed result`}
          width={width}
          height={height}
          className="absolute inset-0 w-full h-full object-contain select-none"
        />

        <div
          className="absolute inset-0 overflow-hidden"
          style={{ clipPath: `inset(0 ${100 - splitPercent}% 0 0)` }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={originalUrl}
            alt={`${altBase} original`}
            width={width}
            height={height}
            className="w-full h-full object-contain select-none"
          />
        </div>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 bottom-0 w-0.5 bg-[var(--color-brand)]"
          style={{ left: `${splitPercent}%` }}
        />

        <div className="pointer-events-none absolute top-3 left-3 px-2.5 py-1 rounded-[var(--radius-sm)] bg-[var(--color-surface-1)]/90 border border-[var(--color-border)] text-xs font-semibold text-[var(--color-text-primary)]">
          {originalLabel}
        </div>
        <div className="pointer-events-none absolute top-3 right-3 px-2.5 py-1 rounded-[var(--radius-sm)] bg-[var(--color-surface-1)]/90 border border-[var(--color-border)] text-xs font-semibold text-[var(--color-text-primary)]">
          {resultLabel}
        </div>

        {/* Single controlled image-overlay glass control bar */}
        <div className="image-overlay-glass absolute bottom-3 left-1/2 -translate-x-1/2 rounded-[var(--radius-md)] px-2 py-1.5 flex items-center gap-1.5">
          {[
            { label: "Original", value: 100 },
            { label: "50 / 50", value: 50 },
            { label: "Result", value: 0 },
          ].map((preset) => {
            const active = splitPercent === preset.value;
            return (
              <button
                key={preset.label}
                type="button"
                onClick={() => setSplitPercent(preset.value)}
                aria-pressed={active}
                className={cn(
                  "min-h-[34px] px-2.5 rounded-[var(--radius-sm)] text-xs font-medium transition-colors duration-[var(--duration-fast)]",
                  active
                    ? "bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)]"
                    : "text-[var(--color-text-primary)] hover:bg-[var(--color-surface-2)]"
                )}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex items-center gap-3">
        <label
          htmlFor="compare-split-range"
          className="text-xs font-medium text-[var(--color-text-secondary)] shrink-0"
        >
          Compare split
        </label>
        <input
          id="compare-split-range"
          type="range"
          min={0}
          max={100}
          step={1}
          value={splitPercent}
          onChange={(e) => setSplitPercent(Number(e.target.value))}
          aria-label="Original vs Result comparison position"
          aria-valuetext={`${splitPercent}% original, ${100 - splitPercent}% result`}
          className="flex-1 accent-[var(--color-brand)] h-2 cursor-pointer"
        />
        <span className="text-xs font-medium tabular-nums text-[var(--color-text-secondary)] w-12 text-right">
          {splitPercent}%
        </span>
      </div>
    </div>
  );
}
