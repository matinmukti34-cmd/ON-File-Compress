import JSZip from "jszip";
import { deduplicateFileName } from "./filename";

export interface ZipEntryInput {
  fileName: string;
  blob: Blob;
}

export async function createZipArchive(entries: ZipEntryInput[]): Promise<Blob> {
  const zip = new JSZip();
  const usedNames = new Set<string>();

  for (const entry of entries) {
    const safeName = deduplicateFileName(entry.fileName, usedNames);
    zip.file(safeName, entry.blob);
  }

  return zip.generateAsync({ type: "blob" });
}

export function triggerBlobDownload(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = fileName;
  anchor.rel = "noopener";
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  // Delay revocation slightly so browser download manager captures the stream.
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}
