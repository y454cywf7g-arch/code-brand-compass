import { color, font } from '@/lib/tokens';
import type { GrowthMode } from '@/lib/recommendations';

/** Intersección orgánico / pauta dentro de un enfoque 360°. Resalta el enfoque recomendado sin asignar porcentajes. */
export function GrowthStrategyDiagram({ mode }: { mode?: GrowthMode }) {
  const hlL = mode === 'organic' || mode === 'combined';
  const hlR = mode === 'ads' || mode === 'combined';
  const left = ['Identidad', 'Autoridad', 'Confianza', 'Comunidad', 'Relaciones'];
  const right = ['Amplificación', 'Alcance', 'Captación', 'Conversión', 'Experimentación'];
  return (
    <svg viewBox="0 0 420 270" role="img" aria-label="Diagrama: el crecimiento orgánico construye identidad, autoridad, confianza, comunidad y relaciones; la publicidad aporta amplificación, alcance, captación, conversión y experimentación. Su intersección es la estrategia integrada de crecimiento, parte de un enfoque de marketing 360°.">
      <circle cx="150" cy="135" r="112" fill={hlL ? 'rgba(216,175,184,0.10)' : 'none'} stroke={color.blush} strokeWidth={hlL ? 1.4 : 0.7} />
      <circle cx="270" cy="135" r="112" fill={hlR ? 'rgba(197,161,107,0.12)' : 'none'} stroke={color.champagne} strokeWidth={hlR ? 1.4 : 0.7} />
      <text x="100" y="60" textAnchor="middle" fontFamily={font.serif} fontSize="18" fill={color.ivory}>Orgánico</text>
      <text x="320" y="60" textAnchor="middle" fontFamily={font.serif} fontSize="18" fill={color.ivory}>Pauta</text>
      {left.map((t, i) => <text key={t} x="96" y={92 + i * 23} textAnchor="middle" fontFamily={font.sans} fontSize="11.5" fill={color.ivory} opacity="0.85">{t}</text>)}
      {right.map((t, i) => <text key={t} x="324" y={92 + i * 23} textAnchor="middle" fontFamily={font.sans} fontSize="11.5" fill={color.ivory} opacity="0.85">{t}</text>)}
      <text x="210" y="122" textAnchor="middle" fontFamily={font.script} fontSize="22" fill={color.champagne}>Estrategia</text>
      <text x="210" y="142" textAnchor="middle" fontFamily={font.sans} fontSize="9.5" letterSpacing="1.2" fill={color.ivory}>INTEGRADA DE</text>
      <text x="210" y="156" textAnchor="middle" fontFamily={font.sans} fontSize="9.5" letterSpacing="1.2" fill={color.ivory}>CRECIMIENTO</text>
      <text x="210" y="264" textAnchor="middle" fontFamily={font.sans} fontSize="9.5" letterSpacing="1.5" fill={color.ivory} opacity="0.55">PARTE DE UN ENFOQUE DE MARKETING 360°</text>
    </svg>
  );
}
