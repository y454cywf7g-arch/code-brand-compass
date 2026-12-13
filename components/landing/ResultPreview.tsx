'use client';
import { useState } from 'react';
import { CodeIndexGauge, BrandDNARadar, BrandCompass } from '@/components/graphics';
import { LEVELS, PROFILES, type DimensionKey } from '@/lib/methodology';

// Datos de demostración, rotulados como ejemplo. Nunca se guardan ni se mezclan con datos reales.
const RANGE = ['0–25', '25–50', '50–75', '75–90', '90–100'];
const GROUPS = [
  { profile: 'The Explorer', levels: [0] },
  { profile: 'The Architect', levels: [1, 2] },
  { profile: 'The Authority', levels: [3] },
  { profile: 'The Visionary', levels: [4] },
];

const EXAMPLE: Record<DimensionKey, number> = { C: 75, O: 62.5, D: 37.5, E: 50 };

export function ResultPreview() {
  const [hover, setHover] = useState<number | null>(null);
  return (
    <div>
      <div className="grid items-center gap-10 md:grid-cols-[0.8fr_1.2fr]">
        <div className="mx-auto w-full max-w-[280px]">
          <CodeIndexGauge value={56.25} level="Consolidación" />
          <p className="mt-1 text-center font-serif text-lg text-burgundy">The Architect</p>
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

      {/* Escala de niveles agrupada por perfil: The Architect abarca dos niveles y aparece una sola vez */}
      <div className="mt-16">
        <p className="label text-burgundy/60">Los niveles del CODE Index y sus perfiles</p>
        <div className="mt-6 grid gap-6 md:grid-cols-[1fr_2fr_1fr_1fr] md:gap-3">
          {GROUPS.map((g) => (
            <div key={g.profile} className="border-t border-champagne/60 pt-3 md:border-t-0 md:pt-0">
              <p className="font-serif text-xl text-burgundy md:text-[1.35rem]">{g.profile}</p>
              <div className={`mt-3 grid gap-2 ${g.levels.length > 1 ? 'grid-cols-2' : 'grid-cols-1'}`}>
                {g.levels.map((i) => {
                  const l = LEVELS[i];
                  return (
                    <button key={l.name} type="button" onClick={() => setHover(i)} onMouseEnter={() => setHover(i)}
                      aria-pressed={hover === i} className="group min-w-0 text-left">
                      <span className="block h-2 w-full transition-opacity" style={{ background: '#490E17', opacity: hover === i ? 1 : 0.25 + i * 0.18 }} />
                      <span className="mt-2 block font-serif text-lg text-burgundy">{RANGE[i]}</span>
                      <span className={`block break-words text-xs leading-snug transition-colors ${hover === i ? 'text-burgundy' : 'text-burgundy/65'}`}>{l.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
        <p className="mt-6 min-h-[3rem] border-l border-champagne pl-4 text-sm leading-relaxed text-burgundy/80" aria-live="polite">
          {hover === null ? 'Tocá un nivel para ver qué significa.' : <><strong className="font-medium">{LEVELS[hover].name} · {PROFILES[LEVELS[hover].name].name}:</strong> {PROFILES[LEVELS[hover].name].tagline}</>}
        </p>
      </div>
    </div>
  );
}
