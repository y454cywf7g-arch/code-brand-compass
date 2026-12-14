import 'server-only';
import { adminDb } from './db';

export interface DiagnosticState { open: boolean; closedAt: string | null; message: string | null }

/** Estado del diagnóstico. Si la tabla no existe o falla la lectura, se considera abierto. */
export async function diagnosticState(): Promise<DiagnosticState> {
  const db = adminDb();
  if (!db) return { open: true, closedAt: null, message: null };
  const { data, error } = await db.from('app_settings').select('value').eq('key', 'diagnostic').maybeSingle();
  if (error || !data) return { open: true, closedAt: null, message: null };
  const v = data.value as { open?: boolean; closedAt?: string; message?: string };
  return { open: v.open !== false, closedAt: v.closedAt ?? null, message: v.message ?? null };
}

/** Margen después del cierre para que se terminen de guardar los diagnósticos ya completados en el celular. */
export const CLOSE_GRACE_MS = 24 * 3600_000;
