import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { createClient } from "@/lib/supabase/server";
import { YouTubeUrlForm } from "@/components/dashboard/YouTubeUrlForm";

// TODO(Phase 4+): replace the static numbers below with real usage data
// fetched from the `processing_jobs` / usage tables for the current user.
const STATS = [
  { label: "Videos processed", value: "0" },
  { label: "Clips generated", value: "0" },
  { label: "Processing minutes", value: "0" },
  { label: "Credits remaining", value: "—" },
];

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: profile } = user
    ? await supabase.from("profiles").select("display_name").eq("user_id", user.id).single()
    : { data: null };

  const greetingName = profile?.display_name || user?.email?.split("@")[0] || "there";

  return (
    <div className="flex flex-col gap-10">
      <div>
        <h1 className="font-display text-2xl font-semibold">Welcome back, {greetingName}</h1>
        <p className="mt-1 text-sm text-paper-400">
          Projects and clips will appear here once uploads and processing are
          wired up in a later phase.
        </p>
      </div>

      <div className="rounded-card border border-dashed border-base-600 bg-base-900 p-8 text-center">
        <p className="font-display text-lg font-semibold">Create a new video</p>
        <p className="mt-1 text-sm text-paper-400">
          Paste a YouTube link you own or have permission to process.
        </p>
        <YouTubeUrlForm />
        <p className="mt-3 text-xs text-paper-400">
          Or{" "}
          <Link href="/create" className="underline hover:text-signal">
            upload a video file instead
          </Link>
          .
        </p>
      </div>

      <section aria-labelledby="usage-heading">
        <h2 id="usage-heading" className="font-display text-lg font-semibold">
          Usage
        </h2>
        <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {STATS.map((stat) => (
            <div key={stat.label} className="rounded-card border border-base-800 bg-base-900 p-4">
              <p className="font-mono text-2xl">{stat.value}</p>
              <p className="mt-1 text-xs text-paper-400">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="recent-projects-heading">
        <h2 id="recent-projects-heading" className="font-display text-lg font-semibold">
          Recent projects
        </h2>
        <div className="mt-4 rounded-card border border-base-800 bg-base-900 p-8 text-center">
          <p className="text-sm text-paper-400">No videos yet</p>
          <p className="mt-1 text-sm text-paper-400">
            Upload your first video and let AI find the best moments.
          </p>
        </div>
      </section>
    </div>
  );
}