import { currentAdmin, audit } from '@/lib/server/auth';
import { loadRows, crmLabel } from '@/lib/server/studio';
import { STAGES } from '@/lib/methodology';
import { SECTORS } from '@/lib/recommendations';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const DIM = { C: 'Claridad', O: 'Origen', D: 'Diferencial', E: 'Expresión' } as Record<string, string>;
// Excel en español usa ";" como separador y "," decimal. BOM UTF-8 para tildes.
const cell = (v: unknown) => {
  let s = v === null || v === undefined ? '' : String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`; // evita inyección de fórmulas en Excel
  return /[;"\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
const num = (n: number) => String(n).replace('.', ',');

export async function GET(req: Request) {
  const admin = await currentAdmin();
  if (!admin) return new Response('No autorizado', { status: 401 });
  const f = Object.fromEntries(new URL(req.url).searchParams);
  const rows = await loadRows(f);
  const head = ['Fecha', 'Nombre', 'Correo', 'WhatsApp', 'Profesión', 'Sector', 'Etapa', 'Objetivo', 'Evento', 'Brand Compass Score', 'Claridad', 'Origen', 'Diferencial', 'Expresión', 'Nivel', 'Perfil', 'Prioridad', 'Crecimiento', 'Autoriza comunicaciones', 'Pidió asesoría', 'Oportunidad', 'Motivos', 'Estado CRM', 'Próxima acción', 'Versión metodológica', 'N.º diagnósticos de la persona'];
  const lines = rows.map((r) => [
    new Date(r.createdAt).toLocaleString('es-PY', { timeZone: 'America/Asuncion' }), r.name, r.email, r.whatsapp, r.profession,
    SECTORS.find((s) => s.value === r.sector)?.label ?? r.sector, STAGES.find((s) => s.value === r.stage)?.label ?? r.stage, r.goal,
    r.event?.name ?? 'Orgánico', num(r.index), num(r.scores.C), num(r.scores.O), num(r.scores.D), num(r.scores.E), r.level, r.profile,
    DIM[r.priority], r.growthMode, r.marketingConsent ? 'Sí' : 'No', r.consultRequestedAt ? 'Sí' : 'No', r.opportunity.level ?? '',
    r.opportunity.reasons.join(' / '), crmLabel(r.crmStatus), r.nextAction, r.versionId, r.assessmentsCount,
  ].map(cell).join(';'));
  await audit(admin.email, 'csv_export', `${rows.length} filas`);
  const csv = '﻿' + [head.map(cell).join(';'), ...lines].join('\r\n');
  const date = new Date().toISOString().slice(0, 10);
  return new Response(csv, { headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="code-brand-compass-${date}.csv"`, 'Cache-Control': 'no-store' } });
}
