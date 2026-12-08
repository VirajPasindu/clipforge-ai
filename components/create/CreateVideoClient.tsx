"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";

const YOUTUBE_URL_PATTERN =
  /^(https?:\/\/)?(www\.)?(youtube\.com\/watch\?v=|youtu\.be\/)[\w-]{11}/;

interface CreateVideoClientProps {
  initialYoutubeUrl: string;
}

type Status = "idle" | "submitting" | "error" | "success";

export function CreateVideoClient({ initialYoutubeUrl }: CreateVideoClientProps) {
  const [url, setUrl] = useState(initialYoutubeUrl);
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = url.trim();

    if (!YOUTUBE_URL_PATTERN.test(trimmed)) {
      setError("Enter a valid YouTube video URL.");
      return;
    }

    setError(null);
    setStatus("submitting");

    try {
      // TODO(Phase 4+): point this at your real processing endpoint.
      const res = await fetch("/api/process", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ youtubeUrl: trimmed }),
      });

      if (!res.ok) {
        throw new Error("Failed to start processing.");
      }

      setStatus("success");
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Something went wrong.");
    }
  }

  return (
    <div className="rounded-card border border-base-800 bg-base-900 p-6">
      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <label htmlFor="youtube-url" className="text-sm font-medium text-paper-200">
          YouTube video URL
        </label>
        <input
          id="youtube-url"
          type="url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://www.youtube.com/watch?v=..."
          className="rounded-card border border-base-700 bg-base-950 px-3 py-2 text-sm text-paper-100 placeholder:text-paper-500 focus:border-signal focus:outline-none"
        />

        {error && <p className="text-xs text-red-400">{error}</p>}
        {status === "success" && (
          <p className="text-xs text-green-400">
            Processing started. We&apos;ll notify you when your clips are ready.
          </p>
        )}

        <Button type="submit" disabled={status === "submitting"} className="self-start">
          {status === "submitting" ? "Starting…" : "Start Processing"}
        </Button>
      </form>
    </div>
  );
}