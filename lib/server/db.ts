import 'server-only';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { SUPABASE_URL, SUPABASE_SECRET } from '@/lib/env';

let cached: SupabaseClient | null = null;
/** Cliente con service_role. SOLO servidor: nunca importar desde componentes de cliente. */
export function adminDb(): SupabaseClient | null {
  const url = SUPABASE_URL;
  const key = SUPABASE_SECRET;
  if (!url || !key) return null;
  if (!cached) cached = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  return cached;
}
