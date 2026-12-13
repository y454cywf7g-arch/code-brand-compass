'use client';
import { useEffect, useState } from 'react';
import { CodeIndexGauge, BrandDNARadar, BrandCompass, RoadmapPath } from '@/components/graphics';
import { ROADMAP_PREVIEW } from '@/lib/recommendations';
import { LEVELS, PROFILES, type DimensionKey } from '@/lib/methodology';

// Datos de demostración, rotulados como ejemplo. Nunca se guardan ni se mezclan con datos reales.
const RANGE = ['0–25', '25–50', '50–75', '75–90', '90–100'];
const GROUPS = [
  { profile: 'The Explorer', levels: [0] },
  { profile: 'The Architect', levels: [1] },
  { profile: 'The Strategist', levels: [2] },
  { profile: 'The Authority', levels: [3] },
  { profile: 'The Visionary', levels: [4] },
];

const EXAMPLE: Record<DimensionKey, number> = { C: 75, O: 62.5, D: 37.5, E: 50 };

export function ResultPreview() {
  const [hover, setHover] = useState<number | null>(null);
  const [week, setWeek] = useState(0);
  const [auto, setAuto] = useState(true);
  useEffect(() => {
    if (!auto) return;
    const t = setInterval(() => setWeek((w) => (w + 1) % 4), 4200);
    return () => clearInterval(t);
  }, [auto]);
  const pick = (i: number) => { setAuto(false); setWeek(i); };
  return (
    <div>
      <div className="grid items-center gap-10 md:grid-cols-[0.8fr_1.2fr]">
        <div className="mx-auto w-full max-w-[280px]">
          <CodeIndexGauge value={56.25} level="Consolidación" />
          <p className="mt-1 text-center font-serif text-lg text-burgundy">The Strategist</p>
        </div>
        <div className="bg-burgundy p-4"><BrandDNARadar scores={EXAMPLE} priority="D" /></div>
      </div>
      <div className="mt-6 grid items-center gap-6 bg-burgundy p-6 text-ivory md:grid-cols-[0.6fr_1.4fr]">
        <div className="mx-auto w-full max-w-[180px]"><BrandCompass priority="D" animated /></div>
        <div>
          <p className="label text-champagne">Brand Roadmap · 30 días</p>
          <RoadmapPath active={week} onSelect={pick} labels={ROADMAP_PREVIEW.map((w) => w.name)} />
          <div key={week} className="fade-up mt-4 min-h-[8.5rem] border-l border-champagne pl-4">
            <p className="text-[11px] uppercase tracking-label text-champagne">Semana {week + 1} de 4</p>
            <p className="mt-1 font-serif text-2xl text-ivory">{ROADMAP_PREVIEW[week].name}</p>
            <p className="mt-1 text-sm leading-relaxed text-ivory/75">{ROADMAP_PREVIEW[week].objective}</p>
            <p className="mt-2 text-xs leading-relaxed text-ivory/60"><span className="text-champagne">Ejemplo de tarea:</span> {ROADMAP_PREVIEW[week].example}</p>
          </div>
          <p className="mt-3 text-[11px] text-ivory/45">{auto ? 'Recorriendo las cuatro semanas. Tocá una estación para detenerte.' : 'Tocá cada estación para ver qué se trabaja.'}</p>
        </div>
      </div>
      <p className="mt-4 text-center text-xs text-burgundy/55">Ejemplo ilustrativo. Tu resultado se calcula con tus propias respuestas.</p>

      {/* Escala de niveles: un perfil por nivel */}
      <div className="mt-16">
        <p className="label text-burgundy/60">Los niveles del Brand Compass Score y sus perfiles</p>
        <div className="mt-6 grid gap-3 md:grid-cols-5 md:gap-3">
          {GROUPS.map((g) => (
            <div key={g.profile} className="grid grid-cols-[7.5rem_1fr] items-start gap-3 border-t border-champagne/60 pt-3 md:block md:border-t-0 md:pt-0">
              <p className="font-serif text-lg leading-tight text-burgundy md:text-[1.35rem]">{g.profile}</p>
              <div className={`md:mt-3 grid gap-2 ${g.levels.length > 1 ? 'grid-cols-2' : 'grid-cols-1'}`}>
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
