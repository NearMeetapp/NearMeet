"use client";

import { createBrowserClient } from "@supabase/ssr";

import { requireSupabaseConfig } from "@/lib/supabase/env";

import type { SupabaseClient } from "@supabase/supabase-js";

let browserClient: SupabaseClient | undefined;

/** Browser Supabase client (singleton). For Realtime, Storage, optional Supabase Auth. */
export function createSupabaseBrowserClient(): SupabaseClient {
  if (browserClient) return browserClient;

  const { url, publishableKey } = requireSupabaseConfig();
  browserClient = createBrowserClient(url, publishableKey);
  return browserClient;
}
