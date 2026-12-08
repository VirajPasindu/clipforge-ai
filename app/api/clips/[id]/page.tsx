"use client";

import { useCallback, useEffect, useState } from "react";

interface Clip {
  id: string;
  job_id: string;
  storage_path: string;
  chunk_index: number;
  duration_seconds: number;
  created_at: string;
  url: string | null;
}

export default function ClipsPage() {
  const [clips, setClips] = useState<Clip[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadClips = useCallback(async () => {
    try {
      setError("");

      const response = await fetch("/api/clips", {
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to load clips.");
      }

      setClips(data.clips ?? []);
    } catch (err) {
      console.error(err);

      setError(
        err instanceof Error ? err.message : "Failed to load clips."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadClips();

    // Check for newly generated clips every 5 seconds
    const interval = setInterval(loadClips, 5000);

    return () => clearInterval(interval);
  }, [loadClips]);

  return (
    <main className="min-h-screen bg-[#09090b] px-6 py-10 text-white">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold">Your Generated Clips</h1>

          <p className="mt-2 text-gray-400">
            Your processed video clips will appear here.
          </p>
        </div>

        {/* Loading */}
        {loading && (
          <div className="rounded-xl border border-gray-800 bg-[#111318] p-8 text-center">
            <p className="text-gray-400">Loading your clips...</p>
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="rounded-xl border border-red-800 bg-red-950/30 p-6">
            <p className="text-red-400">{error}</p>

            <button
              onClick={loadClips}
              className="mt-4 rounded-lg bg-red-500 px-5 py-2 font-semibold text-black hover:bg-red-400"
            >
              Try Again
            </button>
          </div>
        )}

        {/* No clips */}
        {!loading && !error && clips.length === 0 && (
          <div className="rounded-xl border border-gray-800 bg-[#111318] p-10 text-center">
            <div className="mb-4 text-5xl">🎬</div>

            <h2 className="text-xl font-semibold">
              No clips yet
            </h2>

            <p className="mt-2 text-gray-400">
              Start processing a YouTube video and your generated clips
              will appear here.
            </p>
          </div>
        )}

        {/* Clips */}
        {!loading && !error && clips.length > 0 && (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {clips.map((clip) => (
              <div
                key={clip.id}
                className="overflow-hidden rounded-xl border border-gray-800 bg-[#111318]"
              >
                {/* Video */}
                <div className="aspect-video bg-black">
                  {clip.url ? (
                    <video
                      className="h-full w-full object-contain"
                      controls
                      preload="metadata"
                    >
                      <source src={clip.url} type="video/mp4" />
                      Your browser does not support video playback.
                    </video>
                  ) : (
                    <div className="flex h-full items-center justify-center text-gray-500">
                      Video unavailable
                    </div>
                  )}
                </div>

                {/* Details */}
                <div className="p-5">
                  <h2 className="text-lg font-semibold">
                    Clip {clip.chunk_index + 1}
                  </h2>

                  <p className="mt-1 text-sm text-gray-400">
                    {clip.duration_seconds} seconds
                  </p>

                  <p className="mt-1 text-xs text-gray-500">
                    Created{" "}
                    {new Date(clip.created_at).toLocaleString()}
                  </p>

                  {/* Buttons */}
                  <div className="mt-5 flex gap-3">
                    {clip.url && (
                      <>
                        <a
                          href={clip.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex-1 rounded-lg bg-red-500 px-4 py-2 text-center font-semibold text-black transition hover:bg-red-400"
                        >
                          ▶ Play
                        </a>

                        <a
                          href={clip.url}
                          download={`clip-${clip.chunk_index + 1}.mp4`}
                          className="flex-1 rounded-lg border border-gray-700 px-4 py-2 text-center font-semibold text-white transition hover:bg-gray-800"
                        >
                          ↓ Download
                        </a>
                      </>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}