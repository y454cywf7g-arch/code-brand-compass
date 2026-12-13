import Link from 'next/link';
import { site } from '@/lib/site';

export const metadata = { title: 'Condiciones de uso — CODE Brand Compass by ANA CODE' };

export default function Condiciones() {
  return (
    <main className="mx-auto max-w-2xl px-6 py-16 leading-relaxed text-burgundy">
      <Link href="/" className="label">← Volver</Link>
      <p className="label mt-10 text-raspberry">Pendiente de revisión jurídica</p>
      <h1 className="mt-3 font-serif text-4xl">Condiciones de uso</h1>
      <ol className="mt-6 list-decimal space-y-4 pl-5">
        <li>CODE Brand Compass es una herramienta gratuita de autodiagnóstico estratégico de marca personal desarrollada por {site.legal.owner}, basada en el Método CODE 2.1.</li>
        <li>Los resultados son orientativos y se basan en tus respuestas. No constituyen asesoramiento profesional personalizado, certificación ni garantía de resultados.</li>
        <li>La propuesta preliminar de valor y el territorio sugerido son borradores para que los trabajes y ajustes a tu experiencia real.</li>
        <li>El Método CODE, la marca ANA CODE, los textos, gráficos y diseños de la plataforma son propiedad de ANA CODE. Podés usar tu informe para fines personales.</li>
        <li>Solicitar una sesión estratégica no implica una contratación. Las condiciones de cualquier servicio se acuerdan por separado.</li>
        <li>El tratamiento de tus datos se rige por la <Link href="/privacidad" className="underline">política de privacidad</Link>.</li>
      </ol>
    </main>
  );
}
