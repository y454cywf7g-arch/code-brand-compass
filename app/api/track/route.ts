import { NextResponse } from 'next/server';
import { z } from 'zod';
import { adminDb } from '@/lib/server/db';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// Eventos del brief (64). Interacción ≠ conversión: meeting_booked y client_converted solo se registran desde el Studio.
const PUBLIC_EVENTS = ['landing_view', 'assessment_started', 'registration_completed', 'result_viewed', 'report_downloaded',
  'roadmap_opened', 'roadmap_task_completed', 'consultation_requested'] as const;

const schema = z.object({
  name: z.enum(PUBLIC_EVENTS),
  clientId: z.string().uuid().optional(),
  event: z.string().regex(/^[a-z0-9-]{2,60}$/).optional(),
  utm: z.record(z.string().max(120)).optional(),
});

/** Analítica propia, agregada y sin datos personales en el evento. Nunca se envía a plataformas publicitarias. */
export async function POST(req: Request) {
  const db = adminDb();
  if (!db) return NextResponse.json({ ok: false }, { status: 503 });
  let body: unknown; try { body = await req.json(); } catch { return NextResponse.json({ ok: false }, { status: 400 }); }
  const p = schema.safeParse(body);
  if (!p.success) return NextResponse.json({ ok: false }, { status: 400 });
  const { name, clientId, event, utm } = p.data;

  let assessmentId: string | null = null;
  if (clientId) {
    const { data: a } = await db.from('assessments').select('id, participant_id, consult_requested_at, pdf_downloaded_at').eq('client_id', clientId).maybeSingle();
    if (a) {
      assessmentId = a.id;
      const now = new Date().toISOString();
      if (name === 'consultation_requested' && !a.consult_requested_at) {
        await db.from('assessments').update({ consult_requested_at: now }).eq('id', a.id);
        await db.from('participants').update({ crm_status: 'interesado' }).eq('id', a.participant_id).in('crm_status', ['nuevo', 'diagnostico_completado']);
      }
      if (name === 'report_downloaded' && !a.pdf_downloaded_at) await db.from('assessments').update({ pdf_downloaded_at: now }).eq('id', a.id);
    }
  }
  await db.from('analytics_events').insert({ name, assessment_id: assessmentId, event_slug: event ?? null, source: utm ?? {} });
  return NextResponse.json({ ok: true });
}
