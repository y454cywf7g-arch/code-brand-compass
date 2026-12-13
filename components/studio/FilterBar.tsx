import { CRM_STATUSES } from '@/lib/server/studio';

export function FilterBar({ events, params, basePath, withExport }: { events: any[]; params: Record<string, string | undefined>; basePath: string; withExport?: boolean }) {
  const qs = new URLSearchParams(Object.entries(params).filter(([, v]) => v) as [string, string][]).toString();
  const sel = 'border border-burgundy/25 bg-ivory px-2 py-2 text-sm';
  return (
    <form method="get" action={basePath} className="mt-6 flex flex-wrap items-end gap-3 border-y border-burgundy/15 py-4">
      <label className="text-xs">Buscar<br /><input name="q" defaultValue={params.q} placeholder="Nombre, correo o profesión" className={`${sel} w-56`} /></label>
      <label className="text-xs">Evento<br />
        <select name="event" defaultValue={params.event ?? ''} className={sel}>
          <option value="">Todos</option><option value="organico">Sin evento (orgánico)</option>
          {events.map((e) => <option key={e.slug} value={e.slug}>{e.name}</option>)}
        </select></label>
      <label className="text-xs">Prioridad<br />
        <select name="priority" defaultValue={params.priority ?? ''} className={sel}>
          <option value="">Todas</option><option value="C">Claridad</option><option value="O">Origen</option><option value="D">Diferencial</option><option value="E">Expresión</option>
        </select></label>
      <label className="text-xs">Consentimiento comercial<br />
        <select name="consent" defaultValue={params.consent ?? ''} className={sel}><option value="">Todos</option><option value="si">Sí</option><option value="no">No</option></select></label>
      <label className="text-xs">Estado CRM<br />
        <select name="status" defaultValue={params.status ?? ''} className={sel}><option value="">Todos</option>{CRM_STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}</select></label>
      <label className="text-xs">Desde<br /><input type="date" name="from" defaultValue={params.from} className={sel} /></label>
      <label className="text-xs">Hasta<br /><input type="date" name="to" defaultValue={params.to} className={sel} /></label>
      <label className="flex items-center gap-2 pb-2 text-xs"><input type="checkbox" name="opp" value="1" defaultChecked={params.opp === '1'} /> Solo oportunidades</label>
      <button className="bg-burgundy px-4 py-2 text-sm text-ivory">Filtrar</button>
      <a href={basePath} className="px-2 py-2 text-sm underline">Limpiar</a>
      {withExport && <a href={`/admin/export${qs ? `?${qs}` : ''}`} className="ml-auto border border-burgundy px-4 py-2 text-sm hover:bg-burgundy hover:text-ivory">Exportar CSV (Excel)</a>}
    </form>
  );
}
