'use client';
import { color, font } from '@/lib/tokens';
import { useReveal, prefersReducedMotion } from '@/lib/useReveal';
import type { DimensionKey } from '@/lib/methodology';

const ORDER: DimensionKey[] = ['C', 'O', 'D', 'E']; // arriba, derecha, abajo, izquierda
const NAMES: Record<DimensionKey, string> = { C: 'Claridad', O: 'Origen', D: 'Diferencial', E: 'Expresión' };

interface Props {
  scores: Record<DimensionKey, number>;
  priority?: DimensionKey;
  selected?: DimensionKey | null;
  onSelect?: (k: DimensionKey) => void;
  animate?: boolean;
  /** Paleta para fondos claros (informe impreso en modo ahorro de tinta). */
  light?: boolean;
}

const fmt = (n: number) => n.toLocaleString('es-PY', { maximumFractionDigits: 2 });

/** Radar de 4 ejes del Método CODE sobre fondo burgundy. Representa exactamente los puntajes. */
export function BrandDNARadar({ scores, priority, selected, onSelect, animate = true, light = false }: Props) {
  const ink = light ? color.burgundy : color.ivory;
  const [ref, visible] = useReveal<HTMLDivElement>();
  const R = 130, cx = 200, cy = 200;
  const pt = (k: DimensionKey, v: number) => {
    const i = ORDER.indexOf(k); const a = (i * Math.PI) / 2 - Math.PI / 2;
    return { x: cx + (R * v) / 100 * Math.cos(a), y: cy + (R * v) / 100 * Math.sin(a) };
  };
  const ring = (v: number) => ORDER.map((k) => { const p = pt(k, v); return `${p.x},${p.y}`; }).join(' ');
  const shape = ORDER.map((k) => { const p = pt(k, scores[k]); return `${p.x},${p.y}`; }).join(' ');
  const labelPos: Record<DimensionKey, { x: number; y: number; anchor: 'middle' | 'start' | 'end' }> = {
    C: { x: 200, y: 38, anchor: 'middle' }, O: { x: 346, y: 204, anchor: 'start' },
    D: { x: 200, y: 372, anchor: 'middle' }, E: { x: 54, y: 204, anchor: 'end' },
  };
  const grow = !animate || visible || prefersReducedMotion();
  return (
    <div ref={ref}>
      <svg viewBox="-40 0 480 424" role="img" aria-labelledby="radar-desc">
        <desc id="radar-desc">{`Perfil de marca: ${ORDER.map((k) => `${NAMES[k]} ${fmt(scores[k])}`).join(', ')}.`}</desc>
        {[25, 50, 75, 100].map((v) => (
          <polygon key={v} points={ring(v)} fill="none" stroke={color.champagne} strokeWidth={v === 100 ? 0.9 : 0.5} opacity={v === 100 ? 0.5 : 0.25} />
        ))}
        {ORDER.map((k) => { const p = pt(k, 100); return <line key={k} x1={cx} y1={cy} x2={p.x} y2={p.y} stroke={priority === k ? color.blush : color.champagne} strokeWidth={priority === k ? 1.2 : 0.5} opacity={priority === k ? 0.9 : 0.3} />; })}
        <g style={{ transform: `scale(${grow ? 1 : 0})`, transformOrigin: '200px 200px', transition: 'transform 1s cubic-bezier(.22,.8,.24,1)' }}>
          <polygon points={shape} fill={color.champagne} fillOpacity="0.28" stroke={color.champagne} strokeWidth="1.5" strokeLinejoin="round" />
          {ORDER.map((k) => { const p = pt(k, scores[k]); return <circle key={k} cx={p.x} cy={p.y} r={priority === k ? 5.5 : 4} fill={priority === k ? color.blush : color.champagne} stroke={light ? color.ivory : color.burgundy} strokeWidth="1.5" />; })}
        </g>
        {ORDER.map((k) => {
          const l = labelPos[k]; const active = selected === k;
          return (
            <g key={k} role="button" tabIndex={onSelect ? 0 : -1} aria-label={`${NAMES[k]}: ${fmt(scores[k])}. Ver detalle`}
              onClick={() => onSelect?.(k)} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onSelect?.(k)}
              style={{ cursor: onSelect ? 'pointer' : 'default', outline: 'none' }}>
              <rect x={l.anchor === 'middle' ? l.x - 60 : l.anchor === 'start' ? l.x - 6 : l.x - 106} y={l.y - 22} width="112" height="44" fill="transparent" />
              <text x={l.x} y={l.y - 4} textAnchor={l.anchor} fontFamily={font.sans} fontSize="13" letterSpacing="1.5" fill={priority === k ? (light ? color.raspberry : color.blush) : ink} textDecoration={active ? 'underline' : 'none'}>{NAMES[k].toUpperCase()}</text>
              <text x={l.x} y={l.y + 16} textAnchor={l.anchor} fontFamily={font.serif} fontSize="19" fill={color.champagne}>{fmt(scores[k])}</text>
            </g>
          );
        })}
        {priority && (
          <text x="200" y="414" textAnchor="middle" fontFamily={font.sans} fontSize="11" letterSpacing="2" fill={light ? color.raspberry : color.blush}>EJE PRIORITARIO: {NAMES[priority].toUpperCase()}</text>
        )}
      </svg>
    </div>
  );
}
