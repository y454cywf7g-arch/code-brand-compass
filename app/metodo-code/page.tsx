import Link from 'next/link';
import { Header } from '@/components/Brand';
import { MethodExplorer } from '@/components/landing/MethodExplorer';

export const metadata = { title: 'Método CODE 2.1 — ANA CODE' };

export default function MetodoCode() {
  return (
    <main className="min-h-screen bg-burgundy text-ivory">
      <Header />
      <div className="mx-auto max-w-6xl px-6 pb-24 pt-6 md:px-10">
        <p className="label text-champagne">Método CODE 2.1</p>
        <h1 className="mt-3 max-w-3xl font-serif text-4xl leading-tight md:text-6xl">Identidad antes que exposición. Dirección antes que ejecución.</h1>
        <p className="mt-6 max-w-2xl leading-relaxed text-ivory/75">El Método CODE estructura la construcción de una marca personal en cuatro dimensiones conectadas. La mentalidad las atraviesa a todas: es la capacidad de sostener la visibilidad, tomar decisiones y construir coherencia.</p>
        <div className="mt-14"><MethodExplorer /></div>
        <ul className="mt-16 grid gap-4 border-t border-champagne/30 pt-8 text-sm text-ivory/80 md:grid-cols-2">
          {['Identidad antes que exposición.', 'Dirección antes que ejecución.', 'Diferenciación antes que amplificación.', 'Coherencia entre identidad, imagen y comunicación.', 'Posicionamiento antes que visibilidad indiscriminada.', 'Mentalidad como soporte del crecimiento.', 'Estrategia comercial como continuidad del posicionamiento.'].map((t) => (
            <li key={t} className="flex gap-3"><span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rotate-45 bg-champagne" />{t}</li>
          ))}
        </ul>
        <Link href="/diagnostico" className="btn-primary mt-14">Descubrí tu Brand Compass <span aria-hidden>→</span></Link>
      </div>
    </main>
  );
}
