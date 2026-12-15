import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { FILE_POLICY } from "@/lib/config/file-policy";
import { getServerProviderStatus } from "@/lib/config/providers";
import { detectMimeFromBytes } from "@/lib/image-processing/validation";
import { checkRateLimit } from "@/lib/server/rate-limit";

const formFieldsSchema = z.object({
  consent: z.literal("true"),
});

export async function POST(request: NextRequest) {
  const status = getServerProviderStatus();
  if (!status.backgroundRemovalConfigured) {
    return NextResponse.json(
      {
        error:
          "Background removal is not configured on this server. Set BACKGROUND_REMOVAL_PROVIDER=removebg and BACKGROUND_REMOVAL_API_KEY in server environment variables.",
      },
      { status: 503 }
    );
  }

  const clientIp =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const rate = checkRateLimit(`remove-bg:${clientIp}`, 10, 60_000);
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

  const parsedFields = formFieldsSchema.safeParse({
    consent: String(formData.get("consent") ?? ""),
  });
  if (!parsedFields.success) {
    return NextResponse.json(
      { error: "Explicit user consent is required before sending an image to an external provider." },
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
  upstreamForm.append("image_file", new Blob([bytes], { type: detectedMime }), "input.png");
  upstreamForm.append("size", "auto");

  const upstreamResponse = await fetch("https://api.remove.bg/v1.0/removebg", {
    method: "POST",
    headers: {
      "X-Api-Key": process.env.BACKGROUND_REMOVAL_API_KEY!.trim(),
    },
    body: upstreamForm,
  });

  if (!upstreamResponse.ok) {
    return NextResponse.json(
      { error: `Upstream background removal provider returned HTTP ${upstreamResponse.status}.` },
      { status: 502 }
    );
  }

  const resultBuffer = await upstreamResponse.arrayBuffer();
  return new NextResponse(resultBuffer, {
    status: 200,
    headers: {
      "Content-Type": "image/png",
      "Cache-Control": "no-store",
    },
  });
}
