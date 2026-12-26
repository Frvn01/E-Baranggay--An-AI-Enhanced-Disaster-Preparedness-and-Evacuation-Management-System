// Server-only Supabase client. Uses the secret key, which bypasses Row Level Security,
// so this module must never be imported from client-side code ($lib/server enforces that).
import { createClient } from '@supabase/supabase-js';
import { PUBLIC_SUPABASE_URL, SUPABASE_SECRET_KEY } from '$app/env/private';

/** @type {import('@supabase/supabase-js').SupabaseClient | null} */
let client = null;

/** @returns {import('@supabase/supabase-js').SupabaseClient} */
export function getSupabase() {
  if (client) return client;
  if (!PUBLIC_SUPABASE_URL || !SUPABASE_SECRET_KEY) {
    throw new Error(
      'Supabase is not configured: set PUBLIC_SUPABASE_URL and SUPABASE_SECRET_KEY in .env.local (local) or in the Vercel project settings (deployed).'
    );
  }
  client = createClient(PUBLIC_SUPABASE_URL, SUPABASE_SECRET_KEY, {
    auth: { persistSession: false, autoRefreshToken: false }
  });
  return client;
}
