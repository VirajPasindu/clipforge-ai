import Link from "next/link";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { createClient } from "@/lib/supabase/server";
import { signInAction } from "./actions";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: { error?: string; redirectedFrom?: string };
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (user) {
    redirect("/dashboard");
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-6">
      <div className="w-full max-w-sm rounded-card border border-base-800 bg-base-900 p-8">
        <h1 className="font-display text-xl font-semibold">Log in to ClipForge AI</h1>
        <p className="mt-1 text-sm text-paper-400">Welcome back.</p>

        {searchParams.error ? (
          <p
            role="alert"
            className="mt-4 rounded-card border border-signal/40 bg-signal/10 px-3 py-2 text-sm text-signal"
          >
            {searchParams.error}
          </p>
        ) : null}

        <form action={signInAction} className="mt-6 flex flex-col gap-4">
          {searchParams.redirectedFrom ? (
            <input type="hidden" name="redirectedFrom" value={searchParams.redirectedFrom} />
          ) : null}

          <label className="flex flex-col gap-1.5 text-sm">
            Email
            <input
              type="email"
              name="email"
              required
              autoComplete="email"
              className="rounded-card border border-base-600 bg-base-800 px-3 py-2 text-sm"
              placeholder="you@example.com"
            />
          </label>
          <label className="flex flex-col gap-1.5 text-sm">
            Password
            <input
              type="password"
              name="password"
              required
              autoComplete="current-password"
              className="rounded-card border border-base-600 bg-base-800 px-3 py-2 text-sm"
              placeholder="••••••••"
            />
          </label>
          <Button type="submit">Log in</Button>
        </form>

        <p className="mt-6 text-sm text-paper-400">
          No account?{" "}
          <Link href="/signup" className="text-paper-100 underline">
            Sign up
          </Link>
        </p>
      </div>
    </main>
  );
}
