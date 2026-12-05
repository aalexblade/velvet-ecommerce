import "server-only";

import { createClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";

export const createSupabasePublicServerClient = () => {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    console.error(
      "❌ CRITICAL ERROR: Supabase environment variables are missing!",
      {
        hasUrl: Boolean(supabaseUrl),
        hasKey: Boolean(supabaseAnonKey),
      },
    );
    throw new Error("Missing Supabase environment variables");
  }

  return createClient<Database>(supabaseUrl, supabaseAnonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
};
