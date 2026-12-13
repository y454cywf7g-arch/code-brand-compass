'use client';
import { useEffect, useState } from 'react';
import { color, font, DIM_ANGLE } from '@/lib/tokens';
import { prefersReducedMotion } from '@/lib/useReveal';
import type { DimensionKey } from '@/lib/methodology';

const LABELS: Record<DimensionKey, string> = { C: 'Claridad', O: 'Origen', D: 'Diferencial', E: 'Expresión' };

interface Props {
  /** Dimensión prioritaria hacia la que apunta la aguja. Sin valor: animación introductoria y reposo al norte. */
  priority?: DimensionKey;
  size?: number | string;
  intro?: boolean;
  showLegend?: boolean;
  /** Movimiento continuo: dial que gira lento y aguja que oscila. Respeta movimiento reducido. */
  animated?: boolean;
  className?: string;
}

/**
 * Brújula estratégica. Simboliza dirección: NO es un indicador de puntaje.
 * C norte · O este · D sur · E oeste.
 */
export function BrandCompass({ priority, size = '100%', intro = true, showLegend = false, animated = false, className }: Props) {
  const target = priority ? DIM_ANGLE[priority] : 0;
  const [angle, setAngle] = useState(intro && !prefersReducedMotion() ? target - (animated ? 400 : 140) : target);
  useEffect(() => {
    const id = setTimeout(() => setAngle(target), animated ? 300 : 120);
    return () => clearTimeout(id);
  }, [target]);

  const ticks = Array.from({ length: 72 }, (_, i) => i * 5);
  const pos = (deg: number, r: number) => {
    const a = ((deg - 90) * Math.PI) / 180;
    return { x: 200 + r * Math.cos(a), y: 200 + r * Math.sin(a) };
  };

  return (
    <figure className={className} style={{ width: size, margin: 0 }}>
      <svg viewBox="0 0 400 400" role="img" aria-label={priority ? `Brújula orientada hacia ${LABELS[priority]}, tu prioridad estratégica` : 'Brújula del Método CODE: Claridad, Origen, Diferencial y Expresión'}>
        <circle cx="200" cy="200" r="198" fill={color.burgundy} />
        <g className={animated ? 'compass-dial' : undefined}>
        {[186, 170, 120, 70, 22].map((r, i) => (
          <circle key={r} cx="200" cy="200" r={r} fill="none" stroke={color.champagne} strokeWidth={i === 0 ? 1.2 : 0.6} opacity={i === 0 ? 0.9 : 0.45} />
        ))}
        {ticks.map((d) => {
          const major = d % 90 === 0; const mid = d % 15 === 0;
          const a = pos(d, 186); const b = pos(d, major ? 166 : mid ? 174 : 179);
          return <line key={d} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={color.champagne} strokeWidth={major ? 1.4 : 0.6} opacity={major ? 1 : 0.6} />;
        })}
        </g>
        {animated && <circle className="compass-pulse" cx="200" cy="200" r="120" fill="none" stroke={color.champagne} strokeWidth="1" />}
        {/* geometría interior: cuadrado rotado y ejes */}
        <polygon points="200,80 320,200 200,320 80,200" fill="none" stroke={color.champagne} strokeWidth="0.6" opacity="0.5" />
        <polygon points="115,115 285,115 285,285 115,285" fill="none" stroke={color.champagne} strokeWidth="0.5" opacity="0.28" />
        <line x1="200" y1="34" x2="200" y2="366" stroke={color.champagne} strokeWidth="0.5" opacity="0.35" />
        <line x1="34" y1="200" x2="366" y2="200" stroke={color.champagne} strokeWidth="0.5" opacity="0.35" />
        {(Object.keys(DIM_ANGLE) as DimensionKey[]).map((k) => {
          const p = pos(DIM_ANGLE[k], 145);
          const active = priority === k;
          return (
            <g key={k}>
              <text x={p.x} y={p.y} textAnchor="middle" dominantBaseline="central" fontFamily={font.serif} fontSize={active ? 34 : 28} fill={active ? color.blush : color.ivory}>{k}</text>
            </g>
          );
        })}
        {/* aguja */}
        <g style={{ transform: `rotate(${angle}deg)`, transformOrigin: '200px 200px', transition: prefersReducedMotion() ? 'none' : (animated ? 'transform 2.8s cubic-bezier(.16,.84,.24,1)' : 'transform 1.6s cubic-bezier(.22,.8,.24,1)') }}>
          <g className={animated ? 'compass-sway' : undefined}>
            <polygon points="200,58 208,200 200,214 192,200" fill={color.champagne} />
            <polygon points="200,342 206,200 200,188 194,200" fill="none" stroke={color.champagne} strokeWidth="1" opacity="0.7" />
          </g>
        </g>
        <circle cx="200" cy="200" r="7" fill={color.burgundy} stroke={color.champagne} strokeWidth="1.4" />
        <circle cx="200" cy="200" r="2" fill={color.champagne} />
      </svg>
      {showLegend && priority && (
        <figcaption className="mt-4 text-center text-sm leading-relaxed" style={{ fontFamily: font.sans }}>
          La aguja señala <strong>{LABELS[priority]}</strong>: la dirección en la que conviene concentrar tu energía ahora.
          No representa tu puntaje, sino tu próximo movimiento estratégico.
        </figcaption>
      )}
    </figure>
  );
}
