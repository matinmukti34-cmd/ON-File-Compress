"use client";

import { useEffect, useState } from "react";
import {
  detectBrowserEncodeCapabilities,
  type BrowserFormatCapabilities,
} from "@/lib/image-processing/capabilities";

export function CapabilityMatrix() {
  const [caps, setCaps] = useState<BrowserFormatCapabilities | null>(null);

  useEffect(() => {
    let active = true;
    detectBrowserEncodeCapabilities().then((result) => {
      if (active) setCaps(result);
    });
    return () => {
      active = false;
    };
  }, []);

  const rows = [
    {
      format: "JPEG / JPG",
      alpha: "No (flattens with chosen background color)",
      encode: caps ? (caps.jpegEncode ? "Supported in this browser" : "Unavailable") : "Checking...",
      notes: "Adjustable quality for photographs and web assets.",
    },
    {
      format: "PNG",
      alpha: "Yes (preserves alpha channel)",
      encode: caps ? (caps.pngEncode ? "Supported in this browser" : "Unavailable") : "Checking...",
      notes: "Lossless output for graphics, screenshots, and transparent assets.",
    },
    {
      format: "WebP",
      alpha: "Yes (preserves alpha channel)",
      encode: caps ? (caps.webpEncode ? "Supported in this browser" : "Unavailable") : "Checking...",
      notes: "Modern web format supporting both transparency and quality control.",
    },
    {
      format: "AVIF",
      alpha: "Yes",
      encode: caps
        ? caps.avifEncode
          ? "Supported in this browser"
          : "Not supported by this browser encoder"
        : "Checking...",
      notes: "Exposed in output menus only when live browser encoding succeeds.",
    },
  ];

  return (
    <div className="overflow-x-auto rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface-1)]">
      <table className="w-full text-left border-collapse text-sm">
        <thead>
          <tr className="border-b border-[var(--color-border)] bg-[var(--color-surface-2)] text-[var(--color-text-secondary)]">
            <th scope="col" className="py-3 px-4 font-semibold">Format</th>
            <th scope="col" className="py-3 px-4 font-semibold">Transparency</th>
            <th scope="col" className="py-3 px-4 font-semibold">Output status</th>
            <th scope="col" className="py-3 px-4 font-semibold">Best suited for</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[var(--color-border)]">
          {rows.map((row) => (
            <tr key={row.format}>
              <th scope="row" className="py-3.5 px-4 font-semibold text-[var(--color-text-primary)] whitespace-nowrap">
                {row.format}
              </th>
              <td className="py-3.5 px-4 text-[var(--color-text-secondary)]">{row.alpha}</td>
              <td className="py-3.5 px-4 text-[var(--color-text-primary)] font-medium">
                {row.encode}
              </td>
              <td className="py-3.5 px-4 text-[var(--color-text-secondary)]">{row.notes}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
