import type { DimensionKey } from '@/lib/methodology';

export const DIM = { C: 'Claridad', O: 'Origen', D: 'Diferencial', E: 'Expresión' } as Record<DimensionKey, string>;
export const fmt = (n: number) => n.toLocaleString('es-PY', { maximumFractionDigits: 2 });
export const fdate = (s: string) => new Date(s).toLocaleDateString('es-PY', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'America/Asuncion' });

export function Stat({ label, value, note }: { label: string; value: string | number; note?: string }) {
  return (
    <div className="border-t border-burgundy/80 pt-3">
      <p className="text-xs uppercase tracking-[0.14em] text-burgundy/70">{label}</p>
      <p className="mt-1 font-serif text-4xl">{value}</p>
      {note && <p className="mt-1 text-xs text-burgundy/60">{note}</p>}
    </div>
  );
}

/** Barras horizontales con n visible. Datos protagonistas, sin ornamento. */
export function Bars({ title, data, total, labels }: { title: string; data: [string, number][]; total: number; labels?: Record<string, string> }) {
  return (
    <section>
      <h3 className="text-xs uppercase tracking-[0.14em] text-burgundy/70">{title}</h3>
      {data.length === 0 ? <p className="mt-3 text-sm text-burgundy/60">Todavía no hay datos.</p> : (
        <ul className="mt-3 space-y-2">
          {data.slice(0, 8).map(([k, v]) => (
            <li key={k} className="text-sm">
              <div className="flex justify-between gap-3"><span className="truncate">{labels?.[k] ?? k}</span><span className="tabular-nums text-burgundy/70">{v} · {total ? Math.round((v / total) * 100) : 0}%</span></div>
              <div className="mt-1 h-1.5 bg-blush/60"><div className="h-full bg-burgundy" style={{ width: `${total ? (v / total) * 100 : 0}%` }} /></div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function OppBadge({ level }: { level: 'alta' | 'media' | null }) {
  if (!level) return <span className="text-xs text-burgundy/40">—</span>;
  return <span className={`inline-block px-2 py-0.5 text-[11px] font-medium uppercase tracking-wide ${level === 'alta' ? 'bg-raspberry text-white' : 'bg-blush text-burgundy'}`}>{level}</span>;
}
