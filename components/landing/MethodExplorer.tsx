'use client';
import { useEffect, useState } from 'react';
import { BrandCompass, WaxLetter } from '@/components/graphics';
import { DIMENSIONS, QUESTIONS, type DimensionKey } from '@/lib/methodology';

/** Explorador didáctico del Método CODE: al elegir una dimensión, la brújula gira hacia ella. */
export function MethodExplorer() {
  const [k, setKState] = useState<DimensionKey>('C');
  const [auto, setAuto] = useState(true);
  // Recorrido automático C → O → D → E hasta que la persona elige una dimensión.
  useEffect(() => {
    if (!auto) return;
    const t = setInterval(() => setKState((cur) => DIMENSIONS[(DIMENSIONS.findIndex((x) => x.key === cur) + 1) % 4].key), 5200);
    return () => clearInterval(t);
  }, [auto]);
  const setK = (v: DimensionKey) => { setAuto(false); setKState(v); };
  const d = DIMENSIONS.find((x) => x.key === k)!;
  const sample = QUESTIONS.find((q) => q.dimension === k)!;
  const idx = DIMENSIONS.findIndex((x) => x.key === k);
  return (
    <div className="grid items-center gap-12 md:grid-cols-[0.95fr_1.05fr]">
      <div className="relative mx-auto w-full max-w-[400px]">
        <BrandCompass priority={k} animated />
        <p className="mt-4 text-center text-xs text-ivory/55">{auto ? 'La brújula recorre el método. Tocá una dimensión para detenerla.' : 'La brújula señala la dimensión que estás explorando.'}</p>
      </div>
      <div>
        <div role="tablist" aria-label="Dimensiones del Método CODE" className="grid grid-cols-4 border-b border-champagne/40">
          {DIMENSIONS.map((x) => (
            <button key={x.key} role="tab" aria-selected={k === x.key} aria-controls="method-panel" onClick={() => setK(x.key)}
              className={`group relative pb-4 pt-2 text-left transition-colors ${k === x.key ? 'text-champagne' : 'text-ivory/50 hover:text-ivory'}`}>
              <span className="flex h-14 items-center md:h-16">
                {k === x.key ? <WaxLetter key={x.key} letter={x.key} size={60} /> : <span className="font-serif text-5xl leading-none md:text-6xl">{x.key}</span>}
              </span>
              <span className="mt-1 block truncate pr-1 text-[9px] uppercase tracking-[0.1em] sm:text-[10px] md:text-[11px] md:tracking-label">{x.name}</span>
              <span className={`absolute -bottom-px left-0 h-px bg-champagne transition-all duration-500 ${k === x.key ? 'w-full' : 'w-0 group-hover:w-1/2'}`} />
            </button>
          ))}
        </div>
        <div id="method-panel" role="tabpanel" key={k} className="fade-up pt-8">
          <p className="label text-champagne">Dimensión {idx + 1} de 4 · {d.fullName}</p>
          <h3 className="mt-3 font-serif text-3xl leading-snug md:text-4xl">{d.question}</h3>
          <p className="mt-3 font-serif text-2xl italic leading-snug text-champagne">{d.intro}</p>
          <p className="label mt-8 text-ivory/60">Qué evalúa</p>
          <ul className="mt-3 flex flex-wrap gap-2">
            {d.evaluates.map((e) => <li key={e} className="border border-champagne/40 px-3 py-1.5 text-sm text-ivory/85">{e}</li>)}
          </ul>
          <div className="mt-8 border-l border-champagne pl-5">
            <p className="label text-ivory/60">Así suena una pregunta</p>
            <p className="mt-2 font-serif text-xl italic text-ivory/90">“{sample.text}”</p>
          </div>
          <div className="mt-8 flex gap-3">
            <button className="label text-ivory/60 hover:text-champagne disabled:opacity-30" disabled={idx === 0} onClick={() => setK(DIMENSIONS[idx - 1].key)}>← Anterior</button>
            <span className="text-ivory/30">·</span>
            <button className="label text-ivory/60 hover:text-champagne disabled:opacity-30" disabled={idx === 3} onClick={() => setK(DIMENSIONS[idx + 1].key)}>Siguiente →</button>
          </div>
        </div>
      </div>
    </div>
  );
}
