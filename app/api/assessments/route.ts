import { NextResponse } from 'next/server';
import { submissionSchema } from '@/lib/schema';
import { score, profileFor } from '@/lib/scoring';
import { buildReport } from '@/lib/recommendations';
import { adminDb } from '@/lib/server/db';
import { site } from '@/lib/site';
import { diagnosticState, CLOSE_GRACE_MS } from '@/lib/server/settings';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * Guarda un diagnóstico completo. Responde ok SOLO cuando participante, consentimientos,
 * diagnóstico y respuestas quedaron guardados en una única transacción (submit_assessment).
 * Códigos: 200 guardado · 400 inválido (no reintentar) · 429 límite · 503/500 reintentar.
 */
export async function POST(req: Request) {
  const db = adminDb();
  if (!db) return NextResponse.json({ ok: false, error: 'backend_not_configured', retry: true }, { status: 503 });

  let body: unknown;
  try { body = await req.json(); } catch { return NextResponse.json({ ok: false, error: 'invalid_json' }, { status: 400 }); }
  const parsed = submissionSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ ok: false, error: 'invalid', issues: parsed.error.flatten() }, { status: 400 });
  const s = parsed.data;
  if (s.website) return NextResponse.json({ ok: true, id: null }); // honeypot

  // Diagnóstico cerrado: se aceptan durante 24 h los que ya estaban completos en el dispositivo.
  const state = await diagnosticState();
  if (!state.open && (!state.closedAt || Date.now() - Date.parse(state.closedAt) > CLOSE_GRACE_MS)) {
    return NextResponse.json({ ok: false, error: 'closed' }, { status: 400 });
  }

  // Límite anti-abuso: máx. 5 diagnósticos por correo por hora.
  const since = new Date(Date.now() - 3600_000).toISOString();
  const { data: prev } = await db.from('participants').select('id').eq('email', s.registration.email).maybeSingle();
  if (prev) {
    const { count } = await db.from('assessments').select('id', { count: 'exact', head: true })
      .eq('participant_id', prev.id).gte('created_at', since).neq('client_id', s.clientId);
    if ((count ?? 0) >= 5) return NextResponse.json({ ok: false, error: 'rate_limited' }, { status: 429 });
  }

  // El servidor recalcula todo: nunca confía en puntajes enviados por el navegador.
  const reg = s.registration;
  const result = score(s.answers, undefined, { goal6m: s.complementary.goal6m, difficulty: s.complementary.difficulty });
  const report = buildReport(result, s.answers, {
    firstName: reg.fullName.split(/\s+/)[0], profession: reg.profession, sector: reg.sector,
    goal: reg.goal, stage: reg.stage, complementary: s.complementary,
  });

  const payload = {
    client_id: s.clientId,
    version_id: result.methodologyVersion,
    policy_version: site.legal.policyVersion,
    user_agent: req.headers.get('user-agent')?.slice(0, 300) ?? null,
    event_slug: s.source.event ?? '',
    participant: {
      email: reg.email, full_name: reg.fullName, profession: reg.profession, sector: reg.sector,
      city: reg.city ?? '', social: reg.social ?? '', whatsapp: reg.whatsapp ?? '', goal: reg.goal, stage: reg.stage,
    },
    consents: [
      { purpose: 'processing', granted: true },
      { purpose: 'marketing', granted: reg.consentMarketing },
      { purpose: 'analytics', granted: reg.consentAnalytics },
    ],
    answers: s.answers,
    complementary: s.complementary,
    scores: result.dimensions,
    code_index: result.index,
    level: result.level.name,
    profile: profileFor(result.level.name)?.name ?? null,
    priority: result.priority,
    growth_mode: report.growth.mode,
    report,
    source: s.source,
  };

  const { data, error } = await db.rpc('submit_assessment', { p: payload });
  if (error) {
    console.error('submit_assessment', error.code, error.message);
    const permanent = /answers_incomplete|consent_processing_required|violates check|invalid input/.test(error.message);
    return NextResponse.json({ ok: false, error: 'save_failed', retry: !permanent }, { status: permanent ? 400 : 500 });
  }
  const row = Array.isArray(data) ? data[0] : data;
  if (!row?.assessment_id) return NextResponse.json({ ok: false, error: 'save_unconfirmed', retry: true }, { status: 500 });
  return NextResponse.json({ ok: true, id: row.assessment_id, duplicate: !!row.duplicate });
}
