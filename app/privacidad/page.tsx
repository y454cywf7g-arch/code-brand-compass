import Link from 'next/link';
import { site } from '@/lib/site';

export const metadata = { title: 'Privacidad y tratamiento de datos — CODE Brand Compass by ANA CODE' };

// Texto preparado con información real del funcionamiento de la plataforma.
// Debe revisarlo un profesional del derecho antes del lanzamiento definitivo.
export default function Privacidad() {
  const L = site.legal;
  const contact = site.contactEmail || `Instagram ${site.instagramHandle}`;
  const H = ({ id, children }: { id?: string; children: React.ReactNode }) => <h2 id={id} className="mt-10 scroll-mt-6 font-serif text-2xl">{children}</h2>;
  return (
    <main className="mx-auto max-w-2xl px-6 py-16 leading-relaxed text-burgundy">
      <Link href="/" className="label">← Volver</Link>
      <p className="label mt-10 text-raspberry">Versión {L.policyVersion} · pendiente de revisión jurídica</p>
      <h1 className="mt-3 font-serif text-4xl">Privacidad y tratamiento de datos</h1>
      <p className="mt-4 text-burgundy/80">Esta política explica qué datos recopila CODE Brand Compass, para qué los usa ANA CODE y qué derechos tenés. Se elaboró considerando la Ley N.º 7593/2025 de Protección de Datos Personales de la República del Paraguay.</p>

      <H>1. Responsable</H>
      <p>{L.owner}, {L.city}. Contacto para temas de privacidad: {contact}.</p>

      <H>2. Qué datos recopilamos</H>
      <ul className="list-disc pl-5">
        <li><strong>Para generar tu diagnóstico:</strong> nombre y apellido, correo electrónico, profesión o actividad, sector, objetivo profesional y etapa de desarrollo.</li>
        <li><strong>Opcionales:</strong> ciudad, Instagram o LinkedIn y WhatsApp.</li>
        <li><strong>Tus respuestas:</strong> las 16 afirmaciones del Método CODE y las preguntas complementarias.</li>
        <li><strong>Datos técnicos mínimos:</strong> fecha, navegador (para registrar tu consentimiento) y el evento o campaña desde el que llegaste.</li>
      </ul>
      <p className="mt-2">No pedimos datos de salud, información financiera sensible ni otras categorías especiales de datos.</p>

      <H id="consentimiento">3. Para qué los usamos y con qué base</H>
      <ul className="list-disc pl-5">
        <li><strong>Procesar tu diagnóstico</strong> (necesario): calcular tu Brand Compass Score, generar tus recomendaciones, tu Brand Roadmap y tu informe. Base: tu consentimiento al iniciar.</li>
        <li><strong>Comunicaciones comerciales</strong> (opcional, separado): enviarte contenidos, invitaciones y propuestas de ANA CODE. No es necesario para ver tu resultado y podés retirarlo cuando quieras.</li>
        <li><strong>Analítica no esencial</strong> (opcional, separado): hoy no usamos herramientas de terceros. Solo medimos de forma propia y agregada visitas, inicios y finalizaciones del diagnóstico, sin enviar tus respuestas a plataformas publicitarias.</li>
        <li><strong>Mejorar la metodología:</strong> con datos agregados, para identificar necesidades frecuentes y diseñar servicios y contenidos.</li>
      </ul>
      <p className="mt-2">Registramos la fecha, la versión de esta política y la finalidad de cada consentimiento.</p>

      <H id="diagnostico">4. Sobre el diagnóstico</H>
      <p>El Brand Compass Score es un indicador orientativo basado en tu autopercepción. No fue validado científicamente, no es una certificación, no mide tu valor personal ni garantiza resultados profesionales. No realiza interpretaciones psicológicas ni clínicas. Las recomendaciones se generan con reglas definidas por ANA CODE; no usamos inteligencia artificial para calcular tus puntajes.</p>

      <H>5. Dónde se guardan y quién accede</H>
      <p>Los datos se almacenan en Supabase (base de datos alojada en la región de São Paulo, Brasil) y la aplicación funciona en Vercel. Esto implica una transferencia internacional de datos a proveedores tecnológicos que aplican medidas de seguridad. Solo ANA CODE accede a los datos individuales, mediante un panel privado con autenticación. Tu resultado también queda guardado en el dispositivo donde hiciste el diagnóstico, y podés borrarlo desde la pantalla de resultados.</p>

      <H>6. Cuánto tiempo los conservamos</H>
      <p>Mientras sean necesarios para las finalidades indicadas o hasta que pidas su eliminación. Los datos de quienes no autorizaron comunicaciones comerciales se revisan y anonimizan periódicamente [plazo a definir por ANA CODE].</p>

      <H>7. Tus derechos</H>
      <p>Podés pedir acceso, rectificación, actualización, eliminación o portabilidad de tus datos, oponerte a su tratamiento y retirar tu consentimiento comercial en cualquier momento, escribiendo a {contact}. Retirar el consentimiento no afecta el tratamiento realizado antes.</p>

      <H>8. Cambios</H>
      <p>Si actualizamos esta política, publicaremos la nueva versión con su fecha. Los consentimientos quedan asociados a la versión vigente al momento de darlos.</p>
      <p className="mt-10 text-sm"><Link href="/condiciones" className="underline">Condiciones de uso</Link></p>
    </main>
  );
}
