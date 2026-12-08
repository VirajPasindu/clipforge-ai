import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { CreateVideoClient } from "@/components/create/CreateVideoClient";

interface CreatePageProps {
  searchParams: Promise<{ youtubeUrl?: string }>;
}

export default async function CreatePage({ searchParams }: CreatePageProps) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { youtubeUrl } = await searchParams;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-2xl font-semibold">Create a new video</h1>
        <p className="mt-1 text-sm text-paper-400">
          Confirm the source and start processing to generate clips.
        </p>
      </div>

      <CreateVideoClient initialYoutubeUrl={youtubeUrl ?? ""} />
    </div>
  );
}