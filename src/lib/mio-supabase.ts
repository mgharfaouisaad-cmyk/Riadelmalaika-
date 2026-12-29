import { createClient } from "@supabase/supabase-js";

let browserClient: any = null;

/**
 * Browser client for Mio's dedicated schema.
 * Only the publishable key belongs here; never expose service_role.
 */
export function getMioSupabaseClient(): any {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !publishableKey) {
    throw new Error("La connexion cloud Mio n'est pas configurée pour cet environnement.");
  }

  if (!browserClient) {
    browserClient = createClient(url, publishableKey, {
      db: { schema: "mio" },
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    });
  }

  return browserClient;
}
