import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSupabaseServerClient } from "@/lib/supabase/server";

const createHistorySchema = z.object({
  operation: z.enum(["compress", "convert", "resize", "enhance", "remove-background"]),
  fileName: z.string().min(1).max(200),
  inputFormat: z.string().min(1).max(32),
  outputFormat: z.string().min(1).max(32),
  inputSizeBytes: z.number().int().nonnegative(),
  outputSizeBytes: z.number().int().nonnegative(),
  inputWidth: z.number().int().positive(),
  inputHeight: z.number().int().positive(),
  outputWidth: z.number().int().positive(),
  outputHeight: z.number().int().positive(),
  status: z.enum(["completed", "larger_output", "failed"]),
});

export async function GET() {
  const supabase = await getSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ configured: false, records: [] }, { status: 200 });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const { data, error } = await supabase
    .from("processing_history")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(50);

  if (error) {
    return NextResponse.json({ error: "Failed to load processing history." }, { status: 500 });
  }

  return NextResponse.json({ configured: true, records: data ?? [] });
}

export async function POST(request: NextRequest) {
  const supabase = await getSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Supabase is not configured on this server." },
      { status: 503 }
    );
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const json = await request.json().catch(() => null);
  const parsed = createHistorySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid history metadata payload." }, { status: 400 });
  }

  const payload = parsed.data;
  const { error } = await supabase.from("processing_history").insert({
    user_id: user.id,
    operation: payload.operation,
    file_name: payload.fileName,
    input_format: payload.inputFormat,
    output_format: payload.outputFormat,
    input_size_bytes: payload.inputSizeBytes,
    output_size_bytes: payload.outputSizeBytes,
    input_width: payload.inputWidth,
    input_height: payload.inputHeight,
    output_width: payload.outputWidth,
    output_height: payload.outputHeight,
    status: payload.status,
  });

  if (error) {
    return NextResponse.json({ error: "Could not save history record." }, { status: 500 });
  }

  return NextResponse.json({ ok: true }, { status: 201 });
}
