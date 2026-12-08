import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ClipStrip } from "@/components/layout/ClipStrip";
import { Button } from "@/components/ui/Button";

const HOW_IT_WORKS = [
  {
    label: "Upload",
    title: "Bring your own footage",
    body: "Drop in a video you own or have permission to use. Podcasts, talks, streams, interviews — anything with a good moment in it.",
  },
  {
    label: "Analyze",
    title: "AI reads the transcript",
    body: "We transcribe the audio with timestamps, then look for hooks, stories, and self-contained ideas — not arbitrary 30-second slices.",
  },
  {
    label: "Render",
    title: "Vertical clips, captioned",
    body: "Each moment is cropped to 9:16, captioned in sync, and encoded to a clean 1080×1920 MP4 ready to post.",
  },
];

const FEATURES = [
  {
    title: "AI clip detection",
    body: "Finds strong hooks, emotional beats, and useful advice buried in long recordings — and skips the intros and dead air.",
  },
  {
    title: "Synchronized captions",
    body: "Three caption styles out of the box, timed to the frame, with the clip's own start time as zero.",
  },
  {
    title: "Vertical conversion",
    body: "Every clip is reframed to 9:16 for Shorts, Reels, and TikTok — with the architecture in place for smarter framing later.",
  },
  {
    title: "1080×1920 export",
    body: "H.264 video, AAC audio, web-ready MP4s you can post straight from your phone.",
  },
];

const FAQ = [
  {
    q: "Can I upload videos I don't own?",
    a: "No. ClipForge AI only processes videos you upload and have the rights to use. We don't scrape or download video from YouTube or any other platform.",
  },
  {
    q: "What file types are supported?",
    a: "MP4, MOV, and WebM to start. Maximum file size is configurable per account.",
  },
  {
    q: "Does the AI score guarantee a clip will go viral?",
    a: "No. The AI quality score reflects hook strength, clarity, and self-contained context — a signal, not a guarantee.",
  },
];

export default function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <main className="flex-1">
        {/* Hero */}
        <section className="mx-auto flex max-w-6xl flex-col items-start gap-10 px-6 pb-20 pt-16 lg:pt-24">
          <div className="max-w-2xl">
            <p className="mb-4 font-mono text-xs uppercase tracking-widest text-signal">
              AI-selected moments, not fixed-length slices
            </p>
            <h1 className="font-display text-4xl font-semibold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
              Turn Long Videos Into Scroll-Stopping Shorts
            </h1>
            <p className="mt-6 max-w-xl text-lg text-paper-400">
              Upload your video and let AI find the best moments, generate
              captions, and create ready-to-post vertical clips.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link href="/signup">
                <Button variant="primary">Create Your First Clip</Button>
              </Link>
              <a href="#how-it-works">
                <Button variant="secondary">See How It Works</Button>
              </a>
            </div>
          </div>

          <div className="w-full rounded-card border border-base-800 bg-base-900 p-8">
            <ClipStrip />
          </div>
        </section>

        {/* How it works */}
        <section id="how-it-works" className="border-t border-base-800 bg-base-900/40">
          <div className="mx-auto max-w-6xl px-6 py-20">
            <h2 className="font-display text-2xl font-semibold sm:text-3xl">How it works</h2>
            <div className="mt-10 grid gap-8 sm:grid-cols-3">
              {HOW_IT_WORKS.map((step) => (
                <div key={step.label}>
                  <p className="font-mono text-xs uppercase tracking-widest text-signal">
                    {step.label}
                  </p>
                  <h3 className="mt-3 font-display text-lg font-semibold">{step.title}</h3>
                  <p className="mt-2 text-sm text-paper-400">{step.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Features */}
        <section id="features" className="mx-auto max-w-6xl px-6 py-20">
          <h2 className="font-display text-2xl font-semibold sm:text-3xl">
            Built for the whole clip pipeline
          </h2>
          <div className="mt-10 grid gap-6 sm:grid-cols-2">
            {FEATURES.map((f) => (
              <div key={f.title} className="rounded-card border border-base-800 bg-base-900 p-6">
                <h3 className="font-display text-base font-semibold">{f.title}</h3>
                <p className="mt-2 text-sm text-paper-400">{f.body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Pricing placeholder */}
        <section id="pricing" className="border-t border-base-800 bg-base-900/40">
          <div className="mx-auto max-w-6xl px-6 py-20 text-center">
            <h2 className="font-display text-2xl font-semibold sm:text-3xl">Pricing</h2>
            <p className="mx-auto mt-3 max-w-md text-sm text-paper-400">
              Plans are still being finalized. Sign up and we&apos;ll let you know
              as soon as they&apos;re live.
            </p>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="mx-auto max-w-3xl px-6 py-20">
          <h2 className="font-display text-2xl font-semibold sm:text-3xl">FAQ</h2>
          <dl className="mt-8 divide-y divide-base-800">
            {FAQ.map((item) => (
              <div key={item.q} className="py-6">
                <dt className="font-display font-semibold">{item.q}</dt>
                <dd className="mt-2 text-sm text-paper-400">{item.a}</dd>
              </div>
            ))}
          </dl>
        </section>
      </main>

      <Footer />
    </div>
  );
}
