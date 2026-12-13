import Link from 'next/link';
import { Header, AnaPhoto } from '@/components/Brand';
import { site, waLink } from '@/lib/site';

export const metadata = { title: 'Sesión estratégica — ANA CODE' };

export default function Asesorias() {
  const wa = waLink();
  return (
    <main className="min-h-screen bg-ivory text-burgundy">
      <div className="bg-burgundy text-ivory"><Header /></div>
      <div className="mx-auto grid max-w-5xl items-center gap-12 px-6 py-16 md:grid-cols-[0.8fr_1.2fr]">
        <AnaPhoto />
        <div>
          <p className="label text-burgundy/60">Sesión estratégica</p>
          <h1 className="mt-3 font-serif text-4xl leading-tight md:text-5xl">Trabajemos la dirección de tu marca personal.</h1>
          <p className="mt-5 leading-relaxed text-burgundy/80">En una sesión estratégica revisamos tu Brand Compass y definimos los próximos pasos: propuesta de valor, diferencial, comunicación y crecimiento. Solicitarla no implica una contratación.</p>
          <div className="mt-8 flex flex-wrap gap-4">
            {wa && <a href={wa} target="_blank" rel="noopener noreferrer" className="btn-dark">Escribir por WhatsApp</a>}
            {site.bookingUrl && <a href={site.bookingUrl} target="_blank" rel="noopener noreferrer" className="btn-ghost">Reservar un horario</a>}
            <a href={site.instagram} target="_blank" rel="noopener noreferrer" className="btn-ghost">Instagram {site.instagramHandle}</a>
          </div>
          {!wa && !site.bookingUrl && <p className="mt-4 text-sm text-burgundy/60">Escribinos por Instagram mientras configuramos el contacto directo.</p>}
          <p className="mt-8 text-sm"><Link href="/diagnostico" className="underline">¿Todavía no hiciste tu diagnóstico? Empezá acá.</Link></p>
        </div>
      </div>
    </main>
  );
}
