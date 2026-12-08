"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";

const YOUTUBE_URL_PATTERN =
  /^(https?:\/\/)?(www\.)?(youtube\.com\/watch\?v=|youtu\.be\/)[\w-]{11}/;

export function YouTubeUrlForm() {
  const router = useRouter();
  const [url, setUrl] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = url.trim();

    if (!YOUTUBE_URL_PATTERN.test(trimmed)) {
      setError("Enter a valid YouTube video URL.");
      return;
    }

    setError(null);
    setSubmitting(true);

    // Hand off to the /create flow, which owns kicking off processing.
    router.push(`/create?youtubeUrl=${encodeURIComponent(trimmed)}`);
  }

  return (
    <form onSubmit={handleSubmit} className="mt-4 flex flex-col items-center gap-2 sm:flex-row sm:justify-center">
      <input
        type="url"
        value={url}
        onChange={(e) => setUrl(e.target.value)}
        placeholder="https://www.youtube.com/watch?v=..."
        className="w-full max-w-sm rounded-card border border-base-700 bg-base-950 px-3 py-2 text-sm text-paper-100 placeholder:text-paper-500 focus:border-signal focus:outline-none sm:w-80"
        aria-label="YouTube video URL"
      />
      <Button type="submit" disabled={submitting}>
        {submitting ? "Loading…" : "Generate Video"}
      </Button>
      {error && <p className="text-xs text-red-400 sm:basis-full sm:text-center">{error}</p>}
    </form>
  );
}