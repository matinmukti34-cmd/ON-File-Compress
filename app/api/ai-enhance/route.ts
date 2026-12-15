import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { FILE_POLICY } from "@/lib/config/file-policy";
import { getServerProviderStatus } from "@/lib/config/providers";
import { detectMimeFromBytes } from "@/lib/image-processing/validation";
import { checkRateLimit } from "@/lib/server/rate-limit";

const fieldsSchema = z.object({
  consent: z.literal("true"),
  mode: z.enum(["upscale_restore", "denoise"]).default("upscale_restore"),
});

export async function POST(request: NextRequest) {
  const status = getServerProviderStatus();
  if (!status.aiEnhanceConfigured) {
    return NextResponse.json(
      {
        error:
          "External AI enhancement is not configured. Set AI_ENHANCE_PROVIDER=custom_http, AI_ENHANCE_API_URL, and AI_ENHANCE_API_KEY on the server.",
      },
      { status: 503 }
    );
  }

  const clientIp =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const rate = checkRateLimit(`ai-enhance:${clientIp}`, 10, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: `Rate limit exceeded. Try again in ${rate.retryAfterSec}s.` },
      { status: 429 }
    );
  }

  const formData = await request.formData().catch(() => null);
  if (!formData) {
    return NextResponse.json({ error: "Invalid multipart form payload." }, { status: 400 });
  }

  const parsed = fieldsSchema.safeParse({
    consent: String(formData.get("consent") ?? ""),
    mode: String(formData.get("mode") ?? "upscale_restore"),
  });
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Explicit user consent is required before sending an image to an external AI API." },
      { status: 400 }
    );
  }

  const file = formData.get("image");
  if (!(file instanceof File) || file.size === 0) {
    return NextResponse.json({ error: "Missing or empty image file." }, { status: 400 });
  }
  if (file.size > FILE_POLICY.maxApiFileSizeBytes) {
    return NextResponse.json(
      { error: "Image exceeds the 12 MB external API size limit." },
      { status: 413 }
    );
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  const detectedMime = detectMimeFromBytes(bytes.subarray(0, 16));
  if (!detectedMime) {
    return NextResponse.json(
      { error: "Unsupported or corrupted image signature." },
      { status: 400 }
    );
  }

  const upstreamForm = new FormData();
  upstreamForm.append("image", new Blob([bytes], { type: detectedMime }), "input.png");
  upstreamForm.append("mode", parsed.data.mode);

  const upstreamResponse = await fetch(process.env.AI_ENHANCE_API_URL!.trim(), {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.AI_ENHANCE_API_KEY!.trim()}`,
    },
    body: upstreamForm,
  });

  if (!upstreamResponse.ok) {
    return NextResponse.json(
      { error: `External AI endpoint returned HTTP ${upstreamResponse.status}.` },
      { status: 502 }
    );
  }

  const contentType = upstreamResponse.headers.get("content-type") || "image/png";
  const resultBuffer = await upstreamResponse.arrayBuffer();
  return new NextResponse(resultBuffer, {
    status: 200,
    headers: {
      "Content-Type": contentType,
      "Cache-Control": "no-store",
    },
  });
}
