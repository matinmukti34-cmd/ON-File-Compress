import { FORMAT_CATALOG, type SupportedImageMime } from "@/lib/config/file-policy";

export function sanitizeBaseName(originalName: string): string {
  // Strip any directory segments to prevent path traversal in ZIP exports.
  const leaf = originalName.replace(/^.*[\\/]/, "");
  const withoutExt = leaf.replace(/\.[^.]+$/, "");
  const cleaned = withoutExt
    .replace(/[^a-zA-Z0-9._-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);

  return cleaned || "image";
}

export function buildOutputFileName(
  originalName: string,
  outputMime: SupportedImageMime,
  suffix?: string
): string {
  const base = sanitizeBaseName(originalName);
  const ext = FORMAT_CATALOG[outputMime].extension;
  const tag = suffix ? `-${suffix.replace(/[^a-zA-Z0-9_-]+/g, "")}` : "";
  return `${base}${tag}.${ext}`;
}

export function deduplicateFileName(name: string, usedNames: Set<string>): string {
  if (!usedNames.has(name)) {
    usedNames.add(name);
    return name;
  }
  const dotIdx = name.lastIndexOf(".");
  const stem = dotIdx > 0 ? name.slice(0, dotIdx) : name;
  const ext = dotIdx > 0 ? name.slice(dotIdx) : "";
  let counter = 2;
  let candidate = `${stem}-${counter}${ext}`;
  while (usedNames.has(candidate)) {
    counter += 1;
    candidate = `${stem}-${counter}${ext}`;
  }
  usedNames.add(candidate);
  return candidate;
}
