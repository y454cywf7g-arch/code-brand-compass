'use client';
import { useState } from 'react';
import { CodeIndexGauge, BrandDNARadar, BrandCompass } from '@/components/graphics';
import { LEVELS, PROFILES, type DimensionKey } from '@/lib/methodology';

// Datos de demostración, rotulados como ejemplo. Nunca se guardan ni se mezclan con datos reales.
const EXAMPLE: Record<DimensionKey, number> = { C: 75, O: 62.5, D: 37.5, E: 50 };

export function ResultPreview() {
  const [hover, setHover] = useState<number | null>(null);
  return (
    <div>
      <div className="grid items-center gap-10 md:grid-cols-[0.8fr_1.2fr]">
        <div className="mx-auto w-full max-w-[280px]">
          <CodeIndexGauge value={56.25} level="Consolidación" />
          <p className="mt-1 text-center text-xs text-burgundy/60">The Architect · Tu punto de partida estratégico</p>
        </div>
        <div className="bg-burgundy p-4"><BrandDNARadar scores={EXAMPLE} priority="D" /></div>
      </div>
      <div className="mt-6 grid items-center gap-6 bg-burgundy p-6 text-ivory md:grid-cols-[0.6fr_1.4fr]">
        <div className="mx-auto w-full max-w-[180px]"><BrandCompass priority="D" intro={false} /></div>
        <div>
          <p className="label text-champagne">Brand Roadmap · 30 días</p>
          <svg viewBox="0 0 360 80" className="mt-3 w-full" aria-label="Ruta de cuatro etapas: Definición, Identidad y diferenciación, Comunicación, Posicionamiento y crecimiento">
            <path d="M20 50 C 70 0, 100 10, 130 25 S 190 80, 230 60 S 300 15, 340 25" fill="none" stroke="#C5A16B" strokeWidth="1.3" strokeDasharray="5 6" />
            {[[20, 50], [130, 25], [230, 60], [340, 25]].map(([x, y], i) => (
              <g key={i}><circle cx={x} cy={y} r="12" fill="#490E17" stroke="#C5A16B" strokeWidth="1.2" /><text x={x} y={y + 5} textAnchor="middle" fontSize="13" fill="#F2EAE1" fontFamily="var(--font-serif)">0{i + 1}</text></g>
            ))}
          </svg>
          <p className="mt-2 text-xs text-ivory/60">Definición · Identidad y diferenciación · Comunicación · Posicionamiento y crecimiento</p>
        </div>
      </div>
      <p className="mt-4 text-center text-xs text-burgundy/55">Ejemplo ilustrativo. Tu resultado se calcula con tus propias respuestas.</p>

      {/* Escala de niveles */}
      <div className="mt-16">
        <p className="label text-burgundy/60">Los niveles del CODE Index y sus perfiles</p>
        <div className="mt-5 flex h-2 w-full" role="list">
          {LEVELS.map((l, i) => {
            const w = Math.round(l.max) - l.min + (i === LEVELS.length - 1 ? 0 : 0);
            return (
              <div key={l.name} role="listitem" onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)} onClick={() => setHover(i)}
                className="cursor-pointer transition-opacity" style={{ flexGrow: w, background: '#490E17', opacity: 0.25 + i * 0.18, marginRight: i < 4 ? 3 : 0 }} />
            );
          })}
        </div>
        <div className="mt-4 grid grid-cols-5 gap-2 text-[11px] leading-tight md:text-xs">
          {LEVELS.map((l, i) => (
            <button key={l.name} onClick={() => setHover(i)} className={`text-left transition-colors ${hover === i ? 'text-burgundy' : 'text-burgundy/60'}`}>
              <span className="block font-serif text-base text-burgundy md:text-lg">{Math.ceil(l.min)}–{Math.round(l.max)}</span>
              {l.name}
              <span className="mt-0.5 block italic text-burgundy/50">{PROFILES[l.name].name}</span>
            </button>
          ))}
        </div>
        <p className="mt-5 min-h-[3rem] border-l border-champagne pl-4 text-sm leading-relaxed text-burgundy/80" aria-live="polite">
          {hover === null ? 'Tocá un nivel para ver qué significa.' : <><strong className="font-medium">{LEVELS[hover].name} · {PROFILES[LEVELS[hover].name].name}:</strong> {LEVELS[hover].description}</>}
        </p>
      </div>
    </div>
  );
}
