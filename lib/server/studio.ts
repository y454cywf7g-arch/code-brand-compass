import 'server-only';
import { adminDb } from './db';
import type { DimensionKey } from '@/lib/methodology';

export const CRM_STATUSES = [
  { value: 'nuevo', label: 'Nuevo participante' },
  { value: 'diagnostico_completado', label: 'Diagnóstico completado' },
  { value: 'interesado', label: 'Interesado' },
  { value: 'contactado', label: 'Contactado' },
  { value: 'reunion_agendada', label: 'Reunión agendada' },
  { value: 'propuesta_enviada', label: 'Propuesta enviada' },
  { value: 'cliente', label: 'Cliente' },
  { value: 'seguimiento_futuro', label: 'Seguimiento futuro' },
  { value: 'cerrado_sin_conversion', label: 'Cerrado sin conversión' },
] as const;
export const crmLabel = (v: string) => CRM_STATUSES.find((s) => s.value === v)?.label ?? v;

export interface Row {
  assessmentId: string;
  participantId: string;
  createdAt: string;
  name: string;
  email: string;
  whatsapp: string | null;
  profession: string;
  sector: string;
  goal: string;
  stage: string;
  crmStatus: string;
  nextAction: string | null;
  event: { slug: string; name: string } | null;
  index: number;
  scores: Record<DimensionKey, number>;
  level: string;
  profile: string | null;
  priority: DimensionKey;
  growthMode: string;
  complementary: Record<string, any>;
  consultRequestedAt: string | null;
  pdfDownloadedAt: string | null;
  marketingConsent: boolean;
  versionId: string;
  assessmentsCount: number; // diagnósticos repetidos de la misma persona
  opportunity: { level: 'alta' | 'media' | null; reasons: string[] };
  source: Record<string, any>;
}

/**
 * Oportunidad de asesoría: se basa en interés EXPLÍCITO y necesidades declaradas,
 * nunca en un puntaje bajo ni en inferencias de capacidad económica.
 */
export function opportunityFor(r: Pick<Row, 'consultRequestedAt' | 'marketingConsent' | 'complementary' | 'stage'>) {
  const reasons: string[] = [];
  if (r.consultRequestedAt) reasons.push('Pidió una sesión estratégica');
  const c = r.complementary ?? {};
  const needs: string[] = [];
  if (['clients', 'launch', 'prices', 'authority'].includes(c.goal6m)) needs.push('objetivo comercial o de autoridad a 6 meses');
  if (r.stage === 'monetize' || r.stage === 'active') needs.push('etapa: quiere posicionarse o monetizar su reputación');
  if (c.offer === 'partial' || c.offer === 'no') needs.push('oferta por definir');
  if (r.consultRequestedAt) return { level: 'alta' as const, reasons: [...reasons, ...needs] };
  if (r.marketingConsent && needs.length) return { level: 'media' as const, reasons: ['Autorizó comunicaciones comerciales', ...needs] };
  return { level: null, reasons: [] };
}

export interface Filters extends Record<string, string | undefined> { q?: string; event?: string; priority?: string; consent?: string; opp?: string; status?: string; from?: string; to?: string; sort?: string }

export async function loadRows(f: Filters = {}): Promise<Row[]> {
  const db = adminDb();
  if (!db) return [];
  let query = db.from('assessments').select(`
      id, created_at, code_index, score_c, score_o, score_d, score_e, level, profile, priority, growth_mode,
      complementary, consult_requested_at, pdf_downloaded_at, version_id, source,
      events ( slug, name ),
      participants!inner ( id, full_name, email, whatsapp, profession, sector, goal, stage, crm_status, next_action, anonymized_at )
    `).order('created_at', { ascending: false }).limit(2000);
  if (f.priority && ['C', 'O', 'D', 'E'].includes(f.priority)) query = query.eq('priority', f.priority);
  if (f.from) query = query.gte('created_at', f.from);
  if (f.to) query = query.lte('created_at', `${f.to}T23:59:59`);
  const { data, error } = await query;
  if (error) throw new Error(error.message);
  const list = (data ?? []) as any[];

  const pids = [...new Set(list.map((a) => a.participants.id))];
  const consent = new Map<string, boolean>();
  const counts = new Map<string, number>();
  if (pids.length) {
    const { data: cs } = await db.from('consent_records').select('participant_id, granted, created_at')
      .eq('purpose', 'marketing').in('participant_id', pids).order('created_at', { ascending: true });
    for (const c of cs ?? []) consent.set(c.participant_id, c.granted); // queda el último registro
    for (const a of list) counts.set(a.participants.id, (counts.get(a.participants.id) ?? 0) + 1);
  }

  let rows: Row[] = list.map((a) => {
    const p = a.participants;
    const base = {
      assessmentId: a.id, participantId: p.id, createdAt: a.created_at, name: p.full_name, email: p.email, whatsapp: p.whatsapp,
      profession: p.profession, sector: p.sector, goal: p.goal, stage: p.stage, crmStatus: p.crm_status, nextAction: p.next_action,
      event: a.events ?? null, index: Number(a.code_index),
      scores: { C: Number(a.score_c), O: Number(a.score_o), D: Number(a.score_d), E: Number(a.score_e) },
      level: a.level, profile: a.profile, priority: a.priority, growthMode: a.growth_mode, complementary: a.complementary ?? {},
      consultRequestedAt: a.consult_requested_at, pdfDownloadedAt: a.pdf_downloaded_at, marketingConsent: consent.get(p.id) ?? false,
      versionId: a.version_id, assessmentsCount: counts.get(p.id) ?? 1, source: a.source ?? {},
    };
    return { ...base, opportunity: opportunityFor(base) } as Row;
  });

  if (f.q) {
    const q = f.q.toLowerCase();
    rows = rows.filter((r) => [r.name, r.email, r.profession].some((v) => v?.toLowerCase().includes(q)));
  }
  if (f.event) rows = rows.filter((r) => (f.event === 'organico' ? !r.event : r.event?.slug === f.event));
  if (f.consent === 'si') rows = rows.filter((r) => r.marketingConsent);
  if (f.consent === 'no') rows = rows.filter((r) => !r.marketingConsent);
  if (f.opp === '1') rows = rows.filter((r) => r.opportunity.level);
  if (f.status) rows = rows.filter((r) => r.crmStatus === f.status);
  if (f.sort === 'index_desc') rows.sort((a, b) => b.index - a.index);
  if (f.sort === 'index_asc') rows.sort((a, b) => a.index - b.index);
  if (f.sort === 'name') rows.sort((a, b) => a.name.localeCompare(b.name, 'es'));
  return rows;
}

/** Último diagnóstico por participante (para la vista de personas y el CRM). */
export function latestPerParticipant(rows: Row[]) {
  const seen = new Set<string>();
  return rows.filter((r) => (seen.has(r.participantId) ? false : (seen.add(r.participantId), true)));
}

export function aggregates(rows: Row[]) {
  const n = rows.length;
  const avg = (fn: (r: Row) => number) => (n ? Math.round((rows.reduce((s, r) => s + fn(r), 0) / n) * 100) / 100 : 0);
  const count = <T extends string>(fn: (r: Row) => T | undefined | null) => {
    const m = new Map<string, number>();
    for (const r of rows) { const k = fn(r); if (k) m.set(k, (m.get(k) ?? 0) + 1); }
    return [...m.entries()].sort((a, b) => b[1] - a[1]);
  };
  const people = latestPerParticipant(rows);
  return {
    n,
    people: people.length,
    avgIndex: avg((r) => r.index),
    avgDims: { C: avg((r) => r.scores.C), O: avg((r) => r.scores.O), D: avg((r) => r.scores.D), E: avg((r) => r.scores.E) } as Record<DimensionKey, number>,
    priorities: count((r) => r.priority),
    levels: count((r) => r.level),
    professions: count((r) => r.profession.trim().toLowerCase()),
    sectors: count((r) => r.sector),
    stages: count((r) => r.stage),
    difficulties: count((r) => r.complementary.difficulty),
    barriers: count((r) => r.complementary.barrier),
    consults: rows.filter((r) => r.consultRequestedAt).length,
    downloads: rows.filter((r) => r.pdfDownloadedAt).length,
    marketing: people.filter((r) => r.marketingConsent).length,
    opportunities: people.filter((r) => r.opportunity.level).length,
    meetings: people.filter((r) => ['reunion_agendada', 'propuesta_enviada', 'cliente'].includes(r.crmStatus)).length,
    clients: people.filter((r) => r.crmStatus === 'cliente').length,
  };
}

export async function loadEvents() {
  const db = adminDb();
  if (!db) return [];
  const { data } = await db.from('events').select('id, slug, name, starts_at, description, active').order('created_at', { ascending: false });
  return data ?? [];
}

export async function funnelCounts() {
  const db = adminDb();
  if (!db) return null;
  const names = ['landing_view', 'assessment_started', 'registration_completed', 'assessment_completed', 'consultation_requested'];
  const out: Record<string, number> = {};
  for (const name of names) {
    const { count } = await db.from('analytics_events').select('id', { count: 'exact', head: true }).eq('name', name);
    out[name] = count ?? 0;
  }
  return out;
}
