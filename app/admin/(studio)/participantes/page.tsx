import Link from 'next/link';
import { loadRows, loadEvents, crmLabel, type Filters } from '@/lib/server/studio';
import { FilterBar } from '@/components/studio/FilterBar';
import { fmt, fdate, DIM, OppBadge } from '@/components/studio/ui';

export default async function Participantes({ searchParams }: { searchParams: Filters }) {
  const [rows, events] = await Promise.all([loadRows(searchParams), loadEvents()]);
  const sortLink = (s: string, label: string) => {
    const p = new URLSearchParams(Object.entries({ ...searchParams, sort: s }).filter(([, v]) => v) as [string, string][]);
    return <Link href={`/admin/participantes?${p}`} className={searchParams.sort === s ? 'underline' : 'hover:underline'}>{label}</Link>;
  };
  return (
    <div>
      <p className="label text-burgundy/60">CODE Intelligence</p>
      <h1 className="font-serif text-4xl">Participantes</h1>
      <FilterBar events={events} params={searchParams} basePath="/admin/participantes" withExport />
      <p className="mt-4 text-sm text-burgundy/70">{rows.length} diagnósticos · ordenar por {sortLink('', 'fecha')} · {sortLink('index_desc', 'Brand Compass Score ↓')} · {sortLink('index_asc', 'Brand Compass Score ↑')} · {sortLink('name', 'nombre')}</p>
      {rows.length === 0 ? <p className="mt-8 text-burgundy/60">No hay resultados con estos filtros.</p> : (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[960px] text-sm">
            <thead><tr className="border-b border-burgundy text-left text-xs uppercase tracking-wide text-burgundy/70">
              <th className="py-2">Fecha</th><th>Participante</th><th>Profesión</th><th>Evento</th><th className="text-right">Brand Compass Score</th><th>Prioridad</th><th>Comercial</th><th>Oportunidad</th><th>Estado</th>
            </tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.assessmentId} className="border-b border-burgundy/10 align-top hover:bg-blush/20">
                  <td className="py-2 whitespace-nowrap">{fdate(r.createdAt)}</td>
                  <td className="py-2"><Link href={`/admin/participantes/${r.participantId}`} className="font-medium underline-offset-2 hover:underline">{r.name}</Link><br /><span className="text-xs text-burgundy/60">{r.email}</span>{r.assessmentsCount > 1 && <span className="ml-1 text-xs text-raspberry">· {r.assessmentsCount} diagnósticos</span>}</td>
                  <td className="py-2">{r.profession}</td>
                  <td className="py-2">{r.event?.name ?? <span className="text-burgundy/50">Orgánico</span>}</td>
                  <td className="py-2 text-right font-serif text-lg tabular-nums">{fmt(r.index)}</td>
                  <td className="py-2">{DIM[r.priority]}</td>
                  <td className="py-2">{r.marketingConsent ? 'Sí' : 'No'}</td>
                  <td className="py-2"><OppBadge level={r.opportunity.level} /></td>
                  <td className="py-2 text-xs">{crmLabel(r.crmStatus)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
