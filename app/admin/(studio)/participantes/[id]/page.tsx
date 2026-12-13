import Link from 'next/link';
import { notFound } from 'next/navigation';
import { adminDb } from '@/lib/server/db';
import { CRM_STATUSES, crmLabel, opportunityFor } from '@/lib/server/studio';
import { addNote, updateFollowUp, anonymizeParticipant } from '../../../actions';
import { currentAdmin } from '@/lib/server/auth';
const VALUE_LABEL: Record<string, string> = { valueAudience: '¿A quién ayudás?', valueOutcome: '¿Qué resultado logran con vos?', valueEdge: '¿Qué te hace distinta o distinto?' };
import { QUESTIONS, SCALE, STAGES, COMPLEMENTARY, type DimensionKey } from '@/lib/methodology';
import { SECTORS } from '@/lib/recommendations';
import { BrandDNARadar, PositioningMap } from '@/components/graphics';
import { fmt, fdate, DIM, OppBadge } from '@/components/studio/ui';
import { AdminReportButton } from '@/components/studio/AdminReportButton';

export default async function Ficha({ params }: { params: { id: string } }) {
  if (!/^[0-9a-f-]{36}$/.test(params.id)) notFound();
  const db = adminDb()!;
  const admin = await currentAdmin();
  const [{ data: p }, { data: assessments }, { data: consents }, { data: notes }] = await Promise.all([
    db.from('participants').select('*').eq('id', params.id).maybeSingle(),
    db.from('assessments').select('*, events(slug, name), answers(question_id, value)').eq('participant_id', params.id).order('created_at', { ascending: false }),
    db.from('consent_records').select('*').eq('participant_id', params.id).order('created_at', { ascending: false }),
    db.from('lead_notes').select('*').eq('participant_id', params.id).order('created_at', { ascending: false }),
  ]);
  if (!p) notFound();
  const latest = assessments?.[0];
  const marketing = consents?.find((c) => c.purpose === 'marketing')?.granted ?? false;
  const opp = latest ? opportunityFor({ consultRequestedAt: latest.consult_requested_at, marketingConsent: marketing, complementary: latest.complementary, stage: p.stage }) : { level: null, reasons: [] };
  const label = (key: string, v: any) => {
    const q = COMPLEMENTARY.find((c) => c.key === key); if (!q) return String(v);
    const map = Object.fromEntries(q.options.map((o) => [o.value, o.label]));
    return Array.isArray(v) ? v.map((x) => map[x] ?? x).join(', ') : map[v] ?? v;
  };

  return (
    <div>
      <Link href="/admin/participantes" className="text-sm underline">← Participantes</Link>
      <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="label text-burgundy/60">CODE Identity</p>
          <h1 className="font-serif text-4xl">{p.full_name}</h1>
          <p className="text-burgundy/70">{p.profession} · {SECTORS.find((s) => s.value === p.sector)?.label ?? p.sector}{p.city ? ` · ${p.city}` : ''}</p>
        </div>
        <div className="text-right text-sm">
          <p>Oportunidad: <OppBadge level={opp.level} /></p>
          {opp.reasons.length > 0 && <p className="mt-1 max-w-sm text-xs text-burgundy/60">{opp.reasons.join(' · ')}</p>}
        </div>
      </div>

      <div className="mt-8 grid gap-10 lg:grid-cols-[1.3fr_1fr]">
        <div className="space-y-10">
          <section className="grid gap-4 border-t border-burgundy pt-4 text-sm sm:grid-cols-2">
            <p><span className="text-xs uppercase tracking-wide text-burgundy/60">Correo</span><br />{p.email}</p>
            <p><span className="text-xs uppercase tracking-wide text-burgundy/60">WhatsApp</span><br />{p.whatsapp ?? '—'}</p>
            <p><span className="text-xs uppercase tracking-wide text-burgundy/60">Redes</span><br />{p.social ?? '—'}</p>
            <p><span className="text-xs uppercase tracking-wide text-burgundy/60">Etapa</span><br />{STAGES.find((s) => s.value === p.stage)?.label ?? p.stage}</p>
            <p className="sm:col-span-2"><span className="text-xs uppercase tracking-wide text-burgundy/60">Objetivo declarado</span><br />{p.goal}</p>
          </section>

          {(assessments ?? []).map((a, i) => {
            const scores = { C: +a.score_c, O: +a.score_o, D: +a.score_d, E: +a.score_e } as Record<DimensionKey, number>;
            const ans = Object.fromEntries((a.answers ?? []).map((x: any) => [x.question_id, x.value]));
            const prev = assessments![i + 1];
            return (
              <section key={a.id} className="border-t border-burgundy pt-4">
                <div className="flex flex-wrap items-baseline justify-between gap-3">
                  <h2 className="font-serif text-2xl">CODE Diagnostic · {fdate(a.created_at)}</h2>
                  <p className="text-xs text-burgundy/60">{a.events?.name ?? 'Orgánico'} · versión {a.version_id}</p>
                </div>
                <div className="mt-4 grid gap-6 md:grid-cols-[0.8fr_1.2fr]">
                  <div>
                    <p className="font-serif text-6xl">{fmt(+a.code_index)}</p>
                    <p className="text-sm">{a.level}{a.profile ? ` · ${a.profile}` : ''}</p>
                    {prev && <p className="mt-1 text-xs text-burgundy/60">Diferencia con el diagnóstico anterior: {(+a.code_index - +prev.code_index >= 0 ? '+' : '') + fmt(+a.code_index - +prev.code_index)} puntos{prev.version_id !== a.version_id ? ' (versiones distintas: comparar con cautela)' : ''}</p>}
                    <p className="mt-3 text-sm">Prioridad: <strong>{DIM[a.priority as DimensionKey]}</strong></p>
                    <p className="text-sm">Crecimiento: {a.report?.growth?.title ?? a.growth_mode}</p>
                    <p className="mt-3 text-xs text-burgundy/60">Asesoría pedida: {a.consult_requested_at ? fdate(a.consult_requested_at) : 'no'} · Informe descargado: {a.pdf_downloaded_at ? 'sí' : 'no'}</p>
                    <div className="mt-4"><AdminReportButton name={p.full_name} profession={p.profession} createdAt={a.created_at} report={a.report} scores={scores} index={+a.code_index} level={a.level} priority={a.priority} /></div>
                  </div>
                  <div className="bg-burgundy p-2"><BrandDNARadar scores={scores} priority={a.priority} animate={false} /></div>
                </div>
                {a.report?.positioning && <p className="mt-4 border-l border-champagne pl-4 font-serif text-lg">“{a.report.positioning}”<span className="block font-sans text-xs text-burgundy/60">Borrador generado para el participante</span></p>}
                <details className="mt-4">
                  <summary className="cursor-pointer text-sm underline">Respuestas, Positioning Map y recomendaciones</summary>
                  <div className="mt-4 grid gap-6 md:grid-cols-2">
                    <table className="w-full text-sm"><tbody>
                      {QUESTIONS.map((q) => (
                        <tr key={q.id} className="border-b border-burgundy/10 align-top"><td className="py-1.5 pr-2 text-xs text-burgundy/60">{q.dimension}</td><td className="py-1.5 pr-3">{q.text}</td><td className="py-1.5 text-right font-serif text-lg">{ans[q.id] ?? '—'}</td></tr>
                      ))}
                    </tbody></table>
                    <div>
                      <PositioningMap x={(scores.C + scores.D) / 2} y={scores.E} />
                      <ul className="mt-4 space-y-1 text-sm">
                        {Object.entries(a.complementary ?? {}).map(([k, v]) => <li key={k}><span className="text-burgundy/60">{COMPLEMENTARY.find((c) => c.key === k)?.text ?? VALUE_LABEL[k] ?? k}</span><br />{label(k, v)}</li>)}
                      </ul>
                      {a.report?.actions && <><p className="mt-4 text-xs uppercase tracking-wide text-burgundy/60">Acciones sugeridas</p><ol className="list-decimal pl-5 text-sm">{a.report.actions.map((x: string) => <li key={x}>{x}</li>)}</ol></>}
                    </div>
                  </div>
                  <p className="mt-2 text-xs text-burgundy/50">Escala: {SCALE.map((s) => `${s.value} = ${s.label}`).join(' · ')}</p>
                </details>
              </section>
            );
          })}
        </div>

        <aside className="space-y-8">
          <section className="border-t border-burgundy pt-4">
            <h2 className="font-serif text-2xl">Seguimiento</h2>
            <form action={updateFollowUp} className="mt-3 space-y-3 text-sm">
              <input type="hidden" name="participantId" value={p.id} />
              <label className="block">Estado<br /><select name="status" defaultValue={p.crm_status} className="w-full border border-burgundy/25 bg-ivory px-2 py-2">{CRM_STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}</select></label>
              <label className="block">Próxima acción<br /><input name="nextAction" defaultValue={p.next_action ?? ''} className="w-full border border-burgundy/25 bg-ivory px-2 py-2" /></label>
              <label className="block">Fecha<br /><input type="date" name="nextActionAt" defaultValue={p.next_action_at ?? ''} className="border border-burgundy/25 bg-ivory px-2 py-2" /></label>
              <button className="bg-burgundy px-4 py-2 text-ivory">Guardar</button>
            </form>
          </section>
          <section className="border-t border-burgundy pt-4">
            <h2 className="font-serif text-2xl">Notas privadas</h2>
            <p className="text-xs text-burgundy/60">No forman parte del informe del participante.</p>
            <form action={addNote} className="mt-3 space-y-2 text-sm">
              <input type="hidden" name="participantId" value={p.id} />
              <select name="kind" className="border border-burgundy/25 bg-ivory px-2 py-2"><option value="nota">Nota</option><option value="contacto">Contacto</option><option value="reunion">Reunión</option><option value="propuesta">Propuesta</option></select>
              <textarea name="body" required maxLength={4000} rows={3} className="w-full border border-burgundy/25 bg-ivory p-2" placeholder="Ej.: Le escribí por WhatsApp, quiere agendar el jueves." />
              <button className="bg-burgundy px-4 py-2 text-ivory">Agregar</button>
            </form>
            <ul className="mt-4 space-y-3 text-sm">
              {(notes ?? []).length === 0 && <li className="text-burgundy/50">Sin registros todavía.</li>}
              {(notes ?? []).map((n) => <li key={n.id} className="border-l border-champagne pl-3"><span className="text-xs text-burgundy/60">{fdate(n.created_at)} · {n.kind} · {n.author_email}</span><br />{n.body}</li>)}
            </ul>
          </section>
          <section className="border-t border-burgundy pt-4 text-sm">
            <h2 className="font-serif text-2xl">Consentimientos</h2>
            <ul className="mt-2 space-y-1">
              {(consents ?? []).map((c) => <li key={c.id}>{c.purpose === 'processing' ? 'Procesar diagnóstico' : c.purpose === 'marketing' ? 'Comunicaciones comerciales' : 'Analítica'}: <strong>{c.granted ? 'sí' : 'no'}</strong> <span className="text-xs text-burgundy/60">· {fdate(c.created_at)} · {c.policy_version}</span></li>)}
            </ul>
            <p className="mt-3 text-xs text-burgundy/60">Estado comercial actual: {crmLabel(p.crm_status)}</p>
          </section>
          {admin?.role === 'owner' && !p.anonymized_at && (
            <section className="border-t border-burgundy pt-4 text-sm">
              <h2 className="font-serif text-xl">Datos personales</h2>
              <p className="mt-1 text-xs text-burgundy/60">Anonimizar borra nombre, correo, contacto y notas, y conserva solo los puntajes para estadísticas. No se puede deshacer.</p>
              <form action={anonymizeParticipant} className="mt-2 space-y-2"><input type="hidden" name="participantId" value={p.id} /><label className="flex items-center gap-2 text-xs"><input type="checkbox" required /> Confirmo que quiero anonimizar a esta persona de forma permanente</label><button className="border border-raspberry px-3 py-1.5 text-raspberry">Anonimizar participante</button></form>
            </section>
          )}
        </aside>
      </div>
    </div>
  );
}
