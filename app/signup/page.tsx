import Link from "next/link";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { createClient } from "@/lib/supabase/server";
import { signUpAction } from "./actions";

export default async function SignupPage({
  searchParams,
}: {
  searchParams: { error?: string; success?: string };
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  // Only redirect if there's no pending "check your email" message —
  // otherwise a just-signed-up-but-unconfirmed user would never see it.
  if (user && !searchParams.success) {
    redirect("/dashboard");
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-6">
      <div className="w-full max-w-sm rounded-card border border-base-800 bg-base-900 p-8">
        <h1 className="font-display text-xl font-semibold">Create your account</h1>
        <p className="mt-1 text-sm text-paper-400">
          Only upload and process videos you own or have permission to use.
        </p>

        {searchParams.error ? (
          <p
            role="alert"
            className="mt-4 rounded-card border border-signal/40 bg-signal/10 px-3 py-2 text-sm text-signal"
          >
            {searchParams.error}
          </p>
        ) : null}
        {searchParams.success ? (
          <p
            role="status"
            className="mt-4 rounded-card border border-accent/40 bg-accent/10 px-3 py-2 text-sm text-accent"
          >
            {searchParams.success}
          </p>
        ) : null}

        <form action={signUpAction} className="mt-6 flex flex-col gap-4">
          <label className="flex flex-col gap-1.5 text-sm">
            Name
            <input
              type="text"
              name="displayName"
              required
              autoComplete="name"
              className="rounded-card border border-base-600 bg-base-800 px-3 py-2 text-sm"
              placeholder="Ada Lovelace"
            />
          </label>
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
              minLength={8}
              autoComplete="new-password"
              className="rounded-card border border-base-600 bg-base-800 px-3 py-2 text-sm"
              placeholder="At least 8 characters"
            />
          </label>
          <Button type="submit">Sign up</Button>
        </form>

        <p className="mt-6 text-sm text-paper-400">
          Already have an account?{" "}
          <Link href="/login" className="text-paper-100 underline">
            Log in
          </Link>
        </p>
      </div>
    </main>
  );
}
