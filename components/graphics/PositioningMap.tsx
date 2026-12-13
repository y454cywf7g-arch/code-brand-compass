'use client';
import { color, font } from '@/lib/tokens';

interface Props { x: number; y: number } // 0..100

/** Matriz de posicionamiento basada en autopercepción. X = prom(C, D); Y = E. */
export function PositioningMap({ x, y }: Props) {
  const L = 60, T = 20, S = 300; // origen y tamaño del área
  const px = L + (x / 100) * S, py = T + S - (y / 100) * S;
  const tx = L + 0.85 * S, ty = T + 0.15 * S; // territorio estratégico
  const quad = [
    { x: L, y: T + S / 2, label: ['Potencial', 'por definir'] },
    { x: L + S / 2, y: T + S / 2, label: ['Valor poco', 'visible'] },
    { x: L, y: T, label: ['Visibilidad sin', 'diferenciación'] },
    { x: L + S / 2, y: T, label: ['Posicionamiento', 'estratégico'] },
  ];
  const already = x >= 75 && y >= 75;
  return (
    <figure style={{ margin: 0 }}>
      <svg viewBox="0 0 380 380" role="img" aria-label={`Tu ubicación: ${Math.round(x)} en claridad y diferenciación, ${Math.round(y)} en comunicación y visibilidad.`}>
        {quad.map((q, i) => (
          <g key={i}>
            <rect x={q.x} y={q.y} width={S / 2} height={S / 2} fill={i === 3 ? 'rgba(197,161,107,0.14)' : 'transparent'} stroke={color.champagne} strokeWidth="0.6" opacity="0.9" />
            <text x={q.x + 12} y={q.y + 22} fontFamily={font.sans} fontSize="10.5" letterSpacing="1" fill={color.burgundy} opacity="0.75">
              <tspan>{q.label[0].toUpperCase()}</tspan><tspan x={q.x + 12} dy="14">{q.label[1].toUpperCase()}</tspan>
            </text>
          </g>
        ))}
        {!already && (
          <path d={`M ${px} ${py} Q ${(px + tx) / 2 + 30} ${(py + ty) / 2 + 30} ${tx} ${ty}`} fill="none" stroke={color.champagne} strokeWidth="1.4" strokeDasharray="4 5" />
        )}
        <circle cx={tx} cy={ty} r="5" fill="none" stroke={color.champagne} strokeWidth="1.2" />
        <circle cx={px} cy={py} r="11" fill={color.raspberry} opacity="0.18" />
        <circle cx={px} cy={py} r="6" fill={color.burgundy} stroke={color.ivory} strokeWidth="1.5" />
        <text x={L + S / 2} y={T + S + 26} textAnchor="middle" fontFamily={font.sans} fontSize="10.5" letterSpacing="1" fill={color.burgundy}>CLARIDAD DE PROPUESTA Y DIFERENCIACIÓN →</text>
        <text transform={`translate(${L - 18} ${T + S / 2}) rotate(-90)`} textAnchor="middle" fontFamily={font.sans} fontSize="10.5" letterSpacing="1" fill={color.burgundy}>COMUNICACIÓN Y VISIBILIDAD →</text>
      </svg>
      <figcaption className="mt-2 text-xs leading-relaxed text-burgundy/70" style={{ fontFamily: font.sans }}>
        Mapa orientativo basado en tus propias respuestas. No es un estudio comparativo de competidores.
      </figcaption>
    </figure>
  );
}
