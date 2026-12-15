"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Trash2 } from "lucide-react";
import {
  clearLocalHistory,
  deleteLocalHistoryItem,
  readLocalHistory,
} from "@/lib/image-processing/local-history";
import { formatBytes } from "@/lib/config/file-policy";
import type { HistoryRecord, ProcessingOperation } from "@/lib/image-processing/types";
import { Button, Surface } from "@/components/ui/Primitives";

export function HistoryView() {
  const [records, setRecords] = useState<HistoryRecord[]>([]);
  const [filter, setFilter] = useState<"all" | ProcessingOperation>("all");

  useEffect(() => {
    setRecords(readLocalHistory());
  }, []);

  const visible =
    filter === "all" ? records : records.filter((item) => item.operation === filter);

  const handleDelete = (id: string) => {
    setRecords(deleteLocalHistoryItem(id));
  };

  const handleClear = () => {
    clearLocalHistory();
    setRecords([]);
  };

  return (
    <Surface className="p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <label htmlFor="history-filter" className="text-xs font-medium text-[var(--color-text-secondary)]">
            Operation
          </label>
          <select
            id="history-filter"
            value={filter}
            onChange={(e) => setFilter(e.target.value as "all" | ProcessingOperation)}
            className="min-h-[40px] rounded-[var(--radius-sm)] bg-[var(--input-bg)] border border-[var(--input-border)] px-3 text-sm text-[var(--color-text-primary)]"
          >
            <option value="all">All operations</option>
            <option value="compress">Compress</option>
            <option value="convert">Convert</option>
            <option value="resize">Resize</option>
            <option value="enhance">Enhance</option>
            <option value="remove-background">Remove background</option>
          </select>
        </div>

        {records.length > 0 && (
          <Button variant="danger" size="sm" onClick={handleClear}>
            Clear local history
          </Button>
        )}
      </div>

      {visible.length === 0 ? (
        <div className="rounded-[var(--radius-md)] border border-dashed border-[var(--color-border-strong)] p-8 text-center space-y-2">
          <p className="text-sm font-semibold text-[var(--color-text-primary)]">
            {records.length === 0
              ? "No processing metadata saved yet"
              : "No entries match this filter"}
          </p>
          <p className="text-xs text-[var(--color-text-secondary)]">
            Only file metadata (name, formats, dimensions, byte sizes) is recorded. Image bytes are
            never persisted.
          </p>
          <Link
            href="/compress"
            className="mt-2 min-h-[40px] px-4 inline-flex items-center rounded-[var(--radius-md)] bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] text-xs font-semibold"
          >
            Open Image Compressor
          </Link>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-[var(--color-border)] text-xs text-[var(--color-text-secondary)]">
                <th scope="col" className="py-2.5 pr-4 font-semibold">Output file</th>
                <th scope="col" className="py-2.5 px-3 font-semibold">Operation</th>
                <th scope="col" className="py-2.5 px-3 font-semibold">Formats</th>
                <th scope="col" className="py-2.5 px-3 font-semibold">Size</th>
                <th scope="col" className="py-2.5 px-3 font-semibold">Dimensions</th>
                <th scope="col" className="py-2.5 pl-3 font-semibold text-right">Remove</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)]">
              {visible.map((rec) => (
                <tr key={rec.id}>
                  <td className="py-3 pr-4 font-medium max-w-[200px] truncate">{rec.fileName}</td>
                  <td className="py-3 px-3 capitalize text-[var(--color-text-secondary)]">
                    {rec.operation}
                  </td>
                  <td className="py-3 px-3 text-xs text-[var(--color-text-secondary)]">
                    {rec.inputFormat} to {rec.outputFormat}
                  </td>
                  <td className="py-3 px-3 tabular-nums text-xs">
                    {formatBytes(rec.inputSizeBytes)} to {formatBytes(rec.outputSizeBytes)}
                  </td>
                  <td className="py-3 px-3 tabular-nums text-xs text-[var(--color-text-secondary)]">
                    {rec.outputWidth}x{rec.outputHeight}
                  </td>
                  <td className="py-3 pl-3 text-right">
                    <Button
                      variant="ghost"
                      size="sm"
                      aria-label={`Delete history record ${rec.fileName}`}
                      onClick={() => handleDelete(rec.id)}
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Surface>
  );
}
