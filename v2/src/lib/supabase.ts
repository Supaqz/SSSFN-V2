import { createClient, type SupabaseClient } from '@supabase/supabase-js';

let client: SupabaseClient | null = null;

export function isDemoMode(): boolean {
  return import.meta.env.VITE_DEMO_MODE !== 'false'
    || !import.meta.env.VITE_SUPABASE_URL
    || !import.meta.env.VITE_SUPABASE_ANON_KEY;
}

export function getSupabaseClient(): SupabaseClient | null {
  if (isDemoMode()) return null;
  if (!client) {
    client = createClient(
      import.meta.env.VITE_SUPABASE_URL!,
      import.meta.env.VITE_SUPABASE_ANON_KEY!,
      {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true
        }
      }
    );
  }
  return client;
}