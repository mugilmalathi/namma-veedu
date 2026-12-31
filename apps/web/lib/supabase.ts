import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(
  url && anonKey && !url.includes('YOUR-PROJECT'),
);

let client: SupabaseClient | null = null;
export function supabase(): SupabaseClient {
  if (!isSupabaseConfigured) {
    throw new Error(
      'Supabase is not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY (see README).',
    );
  }
  client ??= createClient(url!, anonKey!);
  return client;
}

export const DEV_MODE = process.env.NEXT_PUBLIC_AUTH_DEV_MODE === 'true';
