import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const requestSchema = z.object({
  youtubeUrl: z
    .string()
    .regex(
      /^(https?:\/\/)?(www\.)?(youtube\.com\/watch\?v=|youtu\.be\/)[\w-]{11}/,
      "Must be a valid YouTube video URL"
    ),
});

export async function POST(req: NextRequest) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const parsed = requestSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid request" },
      { status: 400 }
    );
  }

  const { youtubeUrl } = parsed.data;

  // Create a job record. The actual download + clip generation happens
  // out-of-band (TODO: worker picks up "pending" jobs, runs yt-dlp, then
  // the AI clipping pipeline, and updates status as it progresses).
  const { data: job, error } = await supabase
    .from("processing_jobs")
    .insert({
      user_id: user.id,
      source_type: "youtube",
      source_url: youtubeUrl,
      status: "pending",
    })
    .select("id, status")
    .single();

  if (error) {
    console.error("Failed to create processing job:", error);
    return NextResponse.json({ error: "Failed to start processing" }, { status: 500 });
  }

  return NextResponse.json({ jobId: job.id, status: job.status }, { status: 201 });
}