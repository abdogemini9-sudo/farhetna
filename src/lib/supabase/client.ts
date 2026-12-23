import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { getPublicEnv } from '@/config/env';
import type { Database } from './database.types';

export type TypedSupabaseClient = SupabaseClient<Database>;

export interface SupabaseConnectionState {
  configured: boolean;
  urlHost: string | null;
  warnings: string[];
}

let cachedClient: TypedSupabaseClient | null = null;

/**
 * Returns the typed Supabase client using ONLY public anon credentials.
 * Returns `null` when Supabase credentials are not configured so the app
 * remains buildable and honest without fabricating backend connections.
 */
export function getSupabaseClient(): TypedSupabaseClient | null {
  const { env, isSupabaseConfigured } = getPublicEnv();
  if (!isSupabaseConfigured || !env.VITE_SUPABASE_URL || !env.VITE_SUPABASE_ANON_KEY) {
    return null;
  }

  if (!cachedClient) {
    cachedClient = createClient<Database>(env.VITE_SUPABASE_URL, env.VITE_SUPABASE_ANON_KEY, {
      auth: {
        persistSession: typeof window !== 'undefined',
        autoRefreshToken: typeof window !== 'undefined',
        detectSessionInUrl: typeof window !== 'undefined',
      },
    });
  }

  return cachedClient;
}

/**
 * Safe inspection helper for UI diagnostics and readiness views.
 * Never returns API keys or secrets.
 */
export function getSupabaseConnectionState(): SupabaseConnectionState {
  const { env, isSupabaseConfigured, warnings } = getPublicEnv();
  let urlHost: string | null = null;

  if (env.VITE_SUPABASE_URL) {
    try {
      urlHost = new URL(env.VITE_SUPABASE_URL).host;
    } catch {
      urlHost = null;
    }
  }

  return {
    configured: isSupabaseConfigured,
    urlHost,
    warnings,
  };
}
