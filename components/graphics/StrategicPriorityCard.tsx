import { font } from '@/lib/tokens';
import type { DimensionKey } from '@/lib/methodology';

const NAMES: Record<DimensionKey, string> = { C: 'Claridad estratégica', O: 'Origen e identidad', D: 'Diferencial y posicionamiento', E: 'Expresión y expansión' };

interface Props { dim: DimensionKey; headline: string; interpretation: string; action: string; benefit: string }

/** Devolución de consultoría: la recomendación más importante. Sin alertas ni lenguaje negativo. */
export function StrategicPriorityCard({ dim, headline, interpretation, action, benefit }: Props) {
  return (
    <article className="relative border-y border-champagne py-10 text-burgundy" style={{ fontFamily: font.sans }}>
      <p className="text-[11px] uppercase tracking-label text-burgundy/70">Your Strategic Priority</p>
      <div className="mt-6 flex items-start gap-6">
        <span className="font-serif text-[5.5rem] leading-[0.8] text-champagne" aria-hidden>{dim}</span>
        <div>
          <p className="text-xs uppercase tracking-label text-raspberry">{NAMES[dim]}</p>
          <h3 className="mt-2 font-serif text-3xl leading-tight md:text-4xl">{headline}</h3>
        </div>
      </div>
      <p className="mt-6 max-w-xl leading-relaxed text-burgundy/80">{interpretation}</p>
      <dl className="mt-8 grid gap-6 md:grid-cols-2">
        <div className="border-l border-champagne pl-4">
          <dt className="text-[11px] uppercase tracking-label text-burgundy/60">Acción inmediata</dt>
          <dd className="mt-1 leading-relaxed">{action}</dd>
        </div>
        <div className="border-l border-champagne pl-4">
          <dt className="text-[11px] uppercase tracking-label text-burgundy/60">Beneficio esperado</dt>
          <dd className="mt-1 leading-relaxed">{benefit}</dd>
        </div>
      </dl>
    </article>
  );
}
