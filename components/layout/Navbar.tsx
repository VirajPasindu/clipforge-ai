import Link from "next/link";
import { Button } from "@/components/ui/Button";

export function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-base-800 bg-base-950/90 backdrop-blur">
      <nav
        aria-label="Primary"
        className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4"
      >
        <Link href="/" className="flex items-center gap-2 font-display text-lg font-semibold">
          <span
            aria-hidden="true"
            className="inline-block h-2.5 w-2.5 rounded-full bg-signal"
          />
          ClipForge <span className="text-paper-400">AI</span>
        </Link>

        <div className="hidden items-center gap-8 text-sm text-paper-400 md:flex">
          <a href="#how-it-works" className="hover:text-paper-100">How it works</a>
          <a href="#features" className="hover:text-paper-100">Features</a>
          <a href="#pricing" className="hover:text-paper-100">Pricing</a>
          <a href="#faq" className="hover:text-paper-100">FAQ</a>
        </div>

        <div className="flex items-center gap-3">
          <Link href="/login" className="text-sm text-paper-400 hover:text-paper-100">
            Log in
          </Link>
          <Link href="/signup">
            <Button variant="primary">Create Your First Clip</Button>
          </Link>
        </div>
      </nav>
    </header>
  );
}
