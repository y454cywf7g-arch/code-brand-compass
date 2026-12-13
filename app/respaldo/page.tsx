import { DIMENSIONS, QUESTIONS, LEVELS, PROFILES } from '@/lib/methodology';

export const metadata = { title: 'Cuestionario de respaldo — CODE Brand Compass', robots: { index: false } };

/** Contingencia del workshop: cuestionario imprimible y hoja de puntuación manual (mismas fórmulas). */
export default function Respaldo() {
  return (
    <main className="mx-auto max-w-[190mm] bg-white px-6 py-8 text-[12px] leading-snug text-burgundy print:px-0">
      <p className="label text-burgundy/70">CODE Brand Compass by ANA CODE · Cuestionario de respaldo (sin conexión)</p>
      <h1 className="mt-1 font-serif text-2xl">Tu punto de partida en 16 afirmaciones</h1>
      <p className="mt-1">Nombre: ______________________________ Profesión: ______________________ Correo (opcional): ______________________</p>
      <p className="mt-2 text-burgundy/80">Marcá un número por afirmación: el 1 es tu punto de partida y el 5, el mayor desarrollo. Debajo de cada una están sus cinco opciones.</p>
      {DIMENSIONS.map((d) => (
        <section key={d.key} className="mt-3 break-inside-avoid">
          <h2 className="border-b border-champagne font-serif text-lg">{d.key} — {d.fullName}</h2>
          <table className="w-full"><tbody>
            {QUESTIONS.filter((q) => q.dimension === d.key).map((q, i) => (
              <tr key={q.id} className="border-b border-burgundy/10"><td className="w-8 py-1">{d.key}{i + 1}</td><td className="py-1 pr-2">{q.text}<span className="block text-[9px] text-burgundy/60">{q.options.map((o, j) => `${j + 1} ${o}`).join(' · ')}</span></td><td className="whitespace-nowrap py-1 text-right tracking-[0.4em]">①②③④⑤</td></tr>
            ))}
            <tr><td /><td className="py-1 text-right">Suma {d.key}: ____ → Puntaje {d.key} = ((suma − 4) ÷ 16) × 100 = ______</td><td /></tr>
          </tbody></table>
        </section>
      ))}
      <section className="mt-4 break-inside-avoid border-t border-burgundy pt-2">
        <h2 className="font-serif text-lg">Hoja de puntuación manual</h2>
        <p>Brand Compass Score = (C + O + D + E) ÷ 4 = ______ · Prioridad candidata: la dimensión con menor puntaje (empate: objetivo, dificultad, y luego C, O, D, E).</p>
        <p className="mt-1">Niveles: {LEVELS.map((l, i) => `${['0', '25', '50', '75', '90'][i]}${i < 4 ? `–<${['25', '50', '75', '90'][i]}` : '–100'} ${l.name} (${PROFILES[l.name].name})`).join(' · ')}</p>
        <p className="mt-1">Equivalencias rápidas por dimensión (suma → puntaje): 4→0 · 6→12,5 · 8→25 · 10→37,5 · 12→50 · 14→62,5 · 16→75 · 18→87,5 · 20→100. Cada punto de suma = 6,25.</p>
        <p className="mt-1 text-burgundy/70">Autodiagnóstico orientativo basado en autopercepción. Al finalizar, cargá tus respuestas en el Brand Compass digital para recibir tu informe completo.</p>
      </section>
    </main>
  );
}
