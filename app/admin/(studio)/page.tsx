import Link from 'next/link';
import { loadRows, aggregates, loadEvents, funnelCounts, type Filters } from '@/lib/server/studio';
import { BrandDNARadar } from '@/components/graphics';
import { Stat, Bars, fmt, DIM } from '@/components/studio/ui';
import { STAGES, COMPLEMENTARY } from '@/lib/methodology';
import { SECTORS } from '@/lib/recommendations';
import { FilterBar } from '@/components/studio/FilterBar';
import { diagnosticState } from '@/lib/server/settings';
import { setDiagnosticOpen } from '@/app/admin/actions';

const optLabels = (key: string) => Object.fromEntries(COMPLEMENTARY.find((c) => c.key === key)!.options.map((o) => [o.value, o.label]));

export default async function Overview({ searchParams }: { searchParams: Filters }) {
  const [rows, events, funnel, state] = await Promise.all([loadRows(searchParams), loadEvents(), funnelCounts(), diagnosticState()]);
  const a = aggregates(rows);
  const completion = funnel && funnel.assessment_started ? Math.round((funnel.assessment_completed / funnel.assessment_started) * 100) : null;
  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="label text-burgundy/60">CODE Intelligence</p>
          <h1 className="font-serif text-4xl">Overview</h1>
        </div>
      </div>
      <section className={`mt-6 flex flex-wrap items-center justify-between gap-4 border p-5 ${state.open ? 'border-champagne/60 bg-white/40' : 'border-raspberry/50 bg-raspberry/5'}`}>
        <div>
          <p className="label text-burgundy/60">Diagnóstico público</p>
          <p className="mt-1 font-serif text-2xl">{state.open ? 'Abierto' : 'En pausa'}</p>
          <p className="mt-1 max-w-xl text-sm text-burgundy/65">{state.open
            ? 'Cualquier persona con el enlace o el QR puede completar el diagnóstico.'
            : `Cerrado${state.closedAt ? ` el ${new Date(state.closedAt).toLocaleString('es-PY', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'America/Asuncion' })}` : ''}. Los diagnósticos ya completados en un celular se siguen guardando durante 24 h. Los resultados y los datos del Studio no se tocan.`}</p>
        </div>
        <form action={setDiagnosticOpen} className="flex flex-wrap items-end gap-3">
          <input type="hidden" name="open" value={state.open ? 'false' : 'true'} />
          {state.open && <label className="text-xs">Mensaje para quien entre (opcional)<input name="message" maxLength={280} placeholder="Ej.: Se abre de nuevo en el próximo workshop." className="mt-1 block w-72 border border-burgundy/30 bg-transparent px-2 py-1.5 text-sm" /></label>}
          <button className={state.open ? 'border border-burgundy px-4 py-2 text-sm hover:bg-burgundy hover:text-ivory' : 'bg-burgundy px-4 py-2 text-sm text-ivory hover:bg-raspberry'}>{state.open ? 'Poner en pausa' : 'Reabrir diagnóstico'}</button>
        </form>
      </section>
      <FilterBar events={events} params={searchParams} basePath="/admin" />

      {a.n === 0 ? (
        <p className="mt-10 border-l border-champagne pl-4 text-burgundy/70">Todavía no hay diagnósticos con estos filtros. Los datos aparecen acá a medida que los participantes completan CODE Brand Compass.</p>
      ) : (
        <>
          <div className="mt-8 grid grid-cols-2 gap-6 md:grid-cols-4 lg:grid-cols-6">
            <Stat label="Diagnósticos" value={a.n} note={`${a.people} personas`} />
            <Stat label="Brand Compass Score promedio" value={fmt(a.avgIndex)} note={`n = ${a.n}`} />
            <Stat label="Pedidos de asesoría" value={a.consults} />
            <Stat label="Oportunidades" value={a.opportunities} note="interés explícito o declarado" />
            <Stat label="Con autorización comercial" value={a.marketing} />
            <Stat label="Informes descargados" value={a.downloads} />
          </div>

          <div className="mt-12 grid gap-10 lg:grid-cols-[1fr_1.4fr]">
            <section>
              <h2 className="text-xs uppercase tracking-[0.14em] text-burgundy/70">Brand DNA promedio · n = {a.n}</h2>
              <div className="mt-3 bg-burgundy p-3"><BrandDNARadar scores={a.avgDims} animate={false} /></div>
              <ul className="mt-3 grid grid-cols-4 gap-2 text-center text-sm">
                {(['C', 'O', 'D', 'E'] as const).map((k) => <li key={k}><span className="block font-serif text-2xl">{fmt(a.avgDims[k])}</span><span className="text-xs text-burgundy/60">{DIM[k]}</span></li>)}
              </ul>
              {a.n < 20 && <p className="mt-3 text-xs text-burgundy/60">Muestra pequeña: útil para orientar, no para sacar conclusiones generales del mercado.</p>}
            </section>
            <div className="grid gap-8 sm:grid-cols-2">
              <Bars title="Prioridad estratégica" data={a.priorities} total={a.n} labels={DIM} />
              <Bars title="Nivel de desarrollo" data={a.levels} total={a.n} />
              <Bars title="Profesiones" data={a.professions} total={a.n} />
              <Bars title="Sectores" data={a.sectors} total={a.n} labels={Object.fromEntries(SECTORS.map((s) => [s.value, s.label]))} />
              <Bars title="Etapa" data={a.stages} total={a.n} labels={Object.fromEntries(STAGES.map((s) => [s.value, s.label]))} />
              <Bars title="Mayor dificultad" data={a.difficulties} total={a.n} labels={optLabels('difficulty')} />
              <Bars title="Barreras de visibilidad" data={a.barriers} total={a.n} labels={optLabels('barrier')} />
            </div>
          </div>
        </>
      )}

      <section className="mt-14">
        <h2 className="text-xs uppercase tracking-[0.14em] text-burgundy/70">Embudo (todos los eventos registrados)</h2>
        {funnel ? (
          <table className="mt-3 w-full max-w-2xl text-sm">
            <tbody>
              {[
                ['Visitas a la landing', funnel.landing_view],
                ['Diagnósticos iniciados', funnel.assessment_started],
                ['Registros completados', funnel.registration_completed],
                ['Diagnósticos completados', funnel.assessment_completed],
                ['Solicitudes de asesoría', funnel.consultation_requested],
                ['Reuniones (CRM)', a.meetings],
                ['Clientes (CRM)', a.clients],
              ].map(([l, v]) => (
                <tr key={l as string} className="border-t border-burgundy/15"><td className="py-2">{l}</td><td className="py-2 text-right font-serif text-lg tabular-nums">{v as number}</td></tr>
              ))}
            </tbody>
          </table>
        ) : null}
        <p className="mt-2 text-xs text-burgundy/60">Tasa de finalización: {completion === null ? 'sin datos' : `${completion}%`}. Las descargas de informe son interacción, no conversión comercial.</p>
      </section>
      <p className="mt-10 text-sm"><Link className="underline" href="/admin/participantes?opp=1">Ver oportunidades de asesoría →</Link></p>
    </div>
  );
}
