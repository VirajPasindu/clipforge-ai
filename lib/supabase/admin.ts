import "server-only";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { serverEnv } from "@/lib/env";
import type { Database } from "@/types/database";

/**
 * Admin client using the service role key. Bypasses Row Level Security —
 * only ever use this for system-initiated writes (webhooks, the worker,
 * trusted background jobs), never on behalf of a request from a specific
 * user's browser. The `server-only` import makes accidentally bundling this
 * into client code a build error rather than a leaked secret.
 */
export function createAdminClient() {
  return createSupabaseClient<Database>(
    serverEnv.NEXT_PUBLIC_SUPABASE_URL,
    serverEnv.SUPABASE_SERVICE_ROLE_KEY,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    }
  );
}
