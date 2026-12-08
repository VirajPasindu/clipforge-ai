import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import type { CookieOptions } from "@supabase/ssr";
import { serverEnv } from "@/lib/env";
import type { Database } from "@/types/database";

/**
 * Supabase client bound to the current request's cookies, so it acts as the
 * signed-in user (RLS applies normally). Use this — never the admin client —
 * for anything triggered directly by a user.
 *
 * Cookie writes are wrapped in try/catch: Server Components can't set
 * cookies, and that's fine here because `middleware.ts` already refreshes
 * the session cookie on every request.
 */
export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient<Database>(
    serverEnv.NEXT_PUBLIC_SUPABASE_URL,
    serverEnv.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet: { name: string; value: string; options: CookieOptions; }[]) {
          try {
            cookiesToSet.forEach(({ name, value, options }: { name: string; value: string; options: CookieOptions }) => {
              cookieStore.set(name, value, options);
            });
          } catch {
            // Called from a Server Component — safe to ignore, see comment above.
          }
        },
      },
    }
  );
}
