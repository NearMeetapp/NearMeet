import "server-only";

import { createAdminClient } from "@supabase/server/core";

import type { SupabaseClient } from "@supabase/supabase-js";

/**
 * Admin Supabase client (bypasses RLS). Requires SUPABASE_URL + SUPABASE_SECRET_KEY.
 * Use only in trusted server code — never expose the secret key to the client.
 */
export function createSupabaseAdminClient(): SupabaseClient {
  return createAdminClient();
}
