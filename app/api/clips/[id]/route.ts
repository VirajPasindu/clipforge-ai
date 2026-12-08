import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  try {
    const supabase = await createClient();

    // Get logged-in user
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      return NextResponse.json(
        { error: "You must be logged in." },
        { status: 401 }
      );
    }

    // Get user's clips
    const { data: clips, error: clipsError } = await supabase
      .from("clips")
      .select(
        "id, job_id, storage_path, chunk_index, duration_seconds, created_at"
      )
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (clipsError) {
      console.error("Failed to fetch clips:", clipsError);

      return NextResponse.json(
        { error: "Failed to fetch clips." },
        { status: 500 }
      );
    }

    // Generate signed URLs for private files
    const clipsWithUrls = await Promise.all(
      (clips ?? []).map(async (clip) => {
        const { data, error } = await supabase.storage
          .from("clips")
          .createSignedUrl(clip.storage_path, 60 * 60);

        if (error) {
          console.error(
            `Failed to create signed URL for ${clip.storage_path}:`,
            error
          );

          return {
            ...clip,
            url: null,
          };
        }

        return {
          ...clip,
          url: data.signedUrl,
        };
      })
    );

    return NextResponse.json({
      clips: clipsWithUrls,
    });
  } catch (error) {
    console.error("Clips API error:", error);

    return NextResponse.json(
      { error: "Internal server error." },
      { status: 500 }
    );
  }
}