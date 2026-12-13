import 'server-only';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { createServerClient } from '@supabase/ssr';
import { adminDb } from './db';

export function authConfigured() {
  return !!(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY && process.env.SUPABASE_SERVICE_ROLE_KEY);
}

/** Cliente de Supabase Auth ligado a las cookies de la sesión (clave anon: RLS bloquea los datos). */
export function sessionClient() {
  const store = cookies();
  return createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => { try { list.forEach(({ name, value, options }) => store.set(name, value, options)); } catch { /* en Server Components no se puede escribir; lo hace el middleware */ } },
    },
  });
}

export interface AdminUser { id: string; email: string; role: string }

/** Devuelve el administrador actual o null. Verifica la sesión con Supabase y la pertenencia a `administrators`. */
export async function currentAdmin(): Promise<AdminUser | null> {
  if (!authConfigured()) return null;
  const { data: { user } } = await sessionClient().auth.getUser();
  if (!user) return null;
  const db = adminDb()!;
  const { data } = await db.from('administrators').select('role, email').eq('user_id', user.id).maybeSingle();
  if (!data) return null;
  return { id: user.id, email: data.email ?? user.email ?? '', role: data.role };
}

export async function requireAdmin(): Promise<AdminUser> {
  const a = await currentAdmin();
  if (!a) redirect('/admin/login');
  return a;
}

export async function audit(actor: string, action: string, target?: string) {
  await adminDb()?.from('audit_logs').insert({ actor_email: actor, action, target: target ?? null });
}
