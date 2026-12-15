import type { SupportedImageMime } from "@/lib/config/file-policy";

export interface BrowserFormatCapabilities {
  jpegEncode: boolean;
  pngEncode: boolean;
  webpEncode: boolean;
  avifEncode: boolean;
}

let cachedCapabilities: BrowserFormatCapabilities | null = null;

async function probeCanvasEncode(mime: SupportedImageMime): Promise<boolean> {
  if (typeof document === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    canvas.width = 2;
    canvas.height = 2;
    const ctx = canvas.getContext("2d");
    if (!ctx) return false;
    ctx.fillStyle = "#f97316";
    ctx.fillRect(0, 0, 2, 2);

    const blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob((result) => resolve(result), mime, 0.8);
    });
    return Boolean(blob && blob.type === mime && blob.size > 0);
  } catch {
    return false;
  }
}

export async function detectBrowserEncodeCapabilities(): Promise<BrowserFormatCapabilities> {
  if (cachedCapabilities) return cachedCapabilities;

  const [jpegEncode, pngEncode, webpEncode, avifEncode] = await Promise.all([
    probeCanvasEncode("image/jpeg"),
    probeCanvasEncode("image/png"),
    probeCanvasEncode("image/webp"),
    probeCanvasEncode("image/avif"),
  ]);

  cachedCapabilities = {
    jpegEncode,
    pngEncode,
    webpEncode,
    avifEncode,
  };
  return cachedCapabilities;
}

export function listSupportedOutputMimes(
  caps: BrowserFormatCapabilities
): SupportedImageMime[] {
  const mimes: SupportedImageMime[] = [];
  if (caps.jpegEncode) mimes.push("image/jpeg");
  if (caps.pngEncode) mimes.push("image/png");
  if (caps.webpEncode) mimes.push("image/webp");
  if (caps.avifEncode) mimes.push("image/avif");
  return mimes;
}
