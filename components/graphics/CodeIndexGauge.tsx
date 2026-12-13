'use client';
import { themeColors, font, type Theme } from '@/lib/tokens';
import { useCountUp, useReveal } from '@/lib/useReveal';

interface Props { value: number; level: string; theme?: Theme; size?: number | string; animate?: boolean }

const fmt = (n: number) => (Math.round(n * 100) / 100).toLocaleString('es-PY', { maximumFractionDigits: 2 });

/** Indicador circular del Brand Compass Score (0–100). Anima una sola vez al revelarse. */
export function CodeIndexGauge({ value, level, theme = 'ivory', size = '100%', animate = true }: Props) {
  const c = themeColors(theme);
  const [ref, visible] = useReveal<HTMLDivElement>();
  const shown = useCountUp(value, animate ? visible : true, 1100);
  const r = 120; const circ = 2 * Math.PI * r;
  const ticks = Array.from({ length: 100 }, (_, i) => i);
  return (
    <div ref={ref} style={{ width: size }}>
      <svg viewBox="0 0 300 300" role="img" aria-label={`Brand Compass Score ${fmt(value)} sobre 100. Nivel: ${level}`}>
        <circle cx="150" cy="150" r="144" fill="none" stroke={c.accent} strokeWidth="0.8" opacity="0.6" />
        <circle cx="150" cy="150" r="104" fill="none" stroke={c.accent} strokeWidth="0.5" opacity="0.4" />
        {ticks.map((i) => {
          const a = (i / 100) * 2 * Math.PI - Math.PI / 2;
          const major = i % 10 === 0;
          const r1 = 138, r2 = major ? 130 : 134;
          return <line key={i} x1={150 + r1 * Math.cos(a)} y1={150 + r1 * Math.sin(a)} x2={150 + r2 * Math.cos(a)} y2={150 + r2 * Math.sin(a)} stroke={c.accent} strokeWidth={major ? 1.1 : 0.5} opacity={major ? 0.9 : 0.45} />;
        })}
        <circle cx="150" cy="150" r={r} fill="none" stroke={c.track} strokeWidth="3" />
        <circle cx="150" cy="150" r={r} fill="none" stroke={theme === 'burgundy' ? c.accent : '#490E17'} strokeWidth="3.5" strokeLinecap="round"
          strokeDasharray={circ} strokeDashoffset={circ * (1 - shown / 100)} transform="rotate(-90 150 150)" />
        <text x="150" y="148" textAnchor="middle" fontFamily={font.serif} fontSize="68" fill={c.fg}>{fmt(shown)}</text>
        <text x="150" y="180" textAnchor="middle" fontFamily={font.sans} fontSize="10" letterSpacing="2" fill={c.muted}>Brand Compass Score · /100</text>
      </svg>
      <p className="mt-2 text-center" style={{ fontFamily: font.serif, color: c.fg, fontSize: '1.35rem' }}>{level}</p>
    </div>
  );
}
