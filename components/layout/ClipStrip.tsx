const TIMESTAMPS = ["00:41", "04:12", "09:37", "14:02", "21:55"];

/**
 * The hero's signature element: a horizontal source timeline with
 * timecodes marking AI-selected moments, resolving into a single
 * vertical 9:16 frame — literally the product's job, drawn.
 */
export function ClipStrip() {
  return (
    <div className="flex flex-col items-center gap-6 lg:flex-row lg:items-center lg:gap-10">
      {/* Source timeline */}
      <div className="w-full max-w-md">
        <div className="mb-2 flex items-center justify-between font-mono text-xs text-paper-400">
          <span>SOURCE.MP4</span>
          <span>32:18</span>
        </div>
        <div className="relative h-14 overflow-hidden rounded-card border border-base-700 bg-base-800">
          <div className="absolute inset-0 flex items-center gap-[2px] px-2 opacity-70">
            {Array.from({ length: 60 }).map((_, i) => (
              <span
                key={i}
                aria-hidden="true"
                className="w-full rounded-full bg-base-600"
                style={{ height: `${20 + Math.abs(Math.sin(i * 0.7)) * 60}%` }}
              />
            ))}
          </div>
          {TIMESTAMPS.map((t, i) => (
            <div
              key={t}
              className="absolute top-0 h-full w-[3px] bg-signal"
              style={{ left: `${8 + i * 20}%` }}
              title={`AI-selected moment at ${t}`}
            />
          ))}
        </div>
        <div className="mt-2 flex justify-between font-mono text-[10px] text-signal">
          {TIMESTAMPS.map((t) => (
            <span key={t}>{t}</span>
          ))}
        </div>
      </div>

      <div aria-hidden="true" className="hidden font-mono text-2xl text-paper-400 lg:block">
        →
      </div>

      {/* Resulting vertical clip */}
      <div className="relative aspect-[9/16] w-40 shrink-0 overflow-hidden rounded-card border border-base-600 bg-base-800 shadow-[0_0_0_1px_theme(colors.base.700)]">
        <div className="absolute left-3 top-3 flex items-center gap-1.5 font-mono text-[10px] text-signal">
          <span className="h-1.5 w-1.5 rounded-full bg-signal" />
          00:42
        </div>
        <div className="absolute inset-x-3 bottom-3 rounded bg-base-950/80 px-2 py-1.5 text-center font-display text-[11px] leading-tight">
          &ldquo;The biggest study mistake&rdquo;
        </div>
      </div>
    </div>
  );
}
