import Link from 'next/link';
import { Header, AnaPhoto } from '@/components/Brand';
import { BrandCompass } from '@/components/graphics';
import { SealStamp } from '@/components/landing/SealStamp';
import { Reveal } from '@/components/landing/Reveal';
import { MethodExplorer } from '@/components/landing/MethodExplorer';
import { ResultPreview } from '@/components/landing/ResultPreview';
import { site, MODULES } from '@/lib/site';
import { TrackView } from '@/components/TrackView';

const IDENTIFICATION = [
  '¿Las personas correctas conocen tu experiencia?',
  '¿Podés explicar claramente qué te diferencia?',
  '¿Tu imagen transmite el nivel profesional que tenés?',
  '¿Tu comunicación genera oportunidades?',
  '¿Tenés una dirección estratégica o estás improvisando?',
];

const DISCOVER: { module: keyof typeof MODULES; items: string[] }[] = [
  { module: 'identity', items: ['Tu perfil profesional', 'Tu propuesta preliminar de valor'] },
  { module: 'diagnostic', items: ['Tu Brand Compass Score', 'Tu Brand DNA', 'Tu prioridad estratégica'] },
  { module: 'growth', items: ['Tu mapa de posicionamiento', 'Tu estrategia de crecimiento'] },
  { module: 'roadmap', items: ['Tu plan de 30 días', 'Tu informe descargable'] },
];

const PILLARS = [
  { t: 'Identity', d: 'Quién sos, qué te mueve y qué valor real aportás.' },
  { t: 'Direction', d: 'Decisiones claras sobre hacia dónde crecer y qué priorizar.' },
  { t: 'Positioning', d: 'Cómo querés ser reconocido o reconocida, y elegido o elegida.' },
];

// Solo trayectoria declarada por Ana. Sin certificaciones terminadas, clientes ni testimonios inventados.
const TRACK = [
  { when: '10 años', what: 'Ventas digitales' },
  { when: '5 años', what: 'Marketing político' },
  { when: 'Formación', what: 'Asesoría de imagen' },
  { when: 'En curso', what: 'Coaching ejecutivo · Certificación en coaching de negocios' },
];

const STEPS = [
  { n: '01', t: 'Completá el diagnóstico', d: '16 afirmaciones del Método CODE y algunas preguntas para personalizar tu resultado.' },
  { n: '02', t: 'Descubrí tu perfil estratégico', d: 'Tu Brand Compass Score, tu Brand DNA y la dimensión que conviene priorizar.' },
  { n: '03', t: 'Recibí tu dirección personalizada', d: 'Propuesta preliminar de valor, canal recomendado y estrategia de crecimiento.' },
  { n: '04', t: 'Empezá a trabajar tu posicionamiento', d: 'Con tu Brand Roadmap de 30 días y tu informe en PDF.' },
];

/** Palabra clave resaltada en champagne con subrayado suave. */
function Hl({ children }: { children: React.ReactNode }) {
  return <strong className="font-medium text-burgundy [background:linear-gradient(transparent_62%,rgba(197,161,107,0.45)_62%)] px-0.5">{children}</strong>;
}

export function Landing({ eventName, eventSlug }: { eventName?: string; eventSlug?: string }) {
  const start = eventSlug ? `/diagnostico?event=${encodeURIComponent(eventSlug)}` : '/diagnostico';
  return (
    <main className="overflow-x-hidden">
      <TrackView name="landing_view" event={eventSlug} />
      {/* HERO */}
      <section className="relative overflow-hidden bg-burgundy text-ivory">
        <Header />
        {eventName && (
          <div className="mx-auto max-w-6xl px-6 md:px-10">
            <p className="inline-flex items-center gap-3 border border-champagne/50 px-4 py-2 text-xs uppercase tracking-label text-champagne">
              <span aria-hidden className="h-1.5 w-1.5 rotate-45 bg-champagne" />{eventName}
            </p>
          </div>
        )}
        <div className="mx-auto grid max-w-6xl items-center gap-14 px-6 pb-20 pt-6 md:grid-cols-[1.1fr_1fr] md:px-10 md:pb-28 md:pt-10">
          <div className="fade-up">
            <p className="label text-champagne">{site.productFull}</p>
            <h1 className="mt-4 font-serif text-[2.4rem] leading-[1.06] md:text-[3.7rem]">
              No se trata solamente de ser visible. Se trata de saber hacia dónde querés{' '}
              <span className="italic text-champagne">posicionarte</span>.
            </h1>
            <p className="mt-6 max-w-lg text-base leading-relaxed text-ivory/80 md:text-lg">
              Descubrí tu punto de partida, reconocé tu diferencial y definí la dirección estratégica de tu marca personal.
            </p>
            <div className="mt-9 flex flex-col gap-4 sm:flex-row sm:items-center">
              <Link href={start} className="btn-primary">Descubrí tu Brand Compass <span aria-hidden>→</span></Link>
              <a href="#como-funciona" className="label px-2 py-3 text-ivory/70 hover:text-champagne">¿Cómo funciona?</a>
            </div>
            <ul className="mt-10 grid grid-cols-2 gap-x-6 gap-y-3 border-t border-champagne/40 pt-6 text-sm text-ivory/75">
              {['Diagnóstico gratuito', 'Resultados personalizados', 'Aproximadamente 5 a 7 minutos', 'Sin conocimientos de marketing', 'Sin instalar aplicaciones'].map((t) => (
                <li key={t} className="flex items-center gap-3"><span aria-hidden className="h-1.5 w-1.5 shrink-0 rotate-45 bg-champagne" />{t}</li>
              ))}
            </ul>
          </div>
          <div className="mx-auto w-full max-w-[300px] md:max-w-[440px]">
            <div className="relative">
              <BrandCompass animated />
              <div className="absolute left-1/2 top-1/2 w-[30%] -translate-x-1/2 -translate-y-1/2">
                <SealStamp size={150} loop className="!h-auto !w-full" />
              </div>
            </div>
            <p className="mt-6 text-center text-xs uppercase tracking-label text-champagne">{site.tagline}</p>
          </div>
        </div>
      </section>

      {/* 01 IDENTIFICACIÓN */}
      <section className="mx-auto max-w-6xl px-6 py-20 md:px-10 md:py-28">
        <div className="grid gap-12 md:grid-cols-[1fr_1.4fr]">
          <Reveal>
            <p className="label text-burgundy/60">01 · Identificación</p>
            <h2 className="mt-3 font-serif text-4xl leading-tight md:text-5xl">Tu trayectoria tiene valor. ¿Tu posicionamiento lo <span className="font-script text-5xl text-champagne md:text-6xl">refleja</span>?</h2>
            <p className="mt-5 max-w-sm leading-relaxed text-burgundy/70">Si alguna de estas preguntas te hizo dudar, {site.product} te ayuda a ver por qué y por dónde empezar.</p>
          </Reveal>
          <ol className="divide-y divide-champagne/50 border-y border-champagne/50">
            {IDENTIFICATION.map((q, i) => (
              <Reveal as="li" key={q} delay={i * 80} className="group flex gap-6 py-5">
                <span className="font-serif text-xl text-champagne transition-transform duration-500 group-hover:translate-x-1">0{i + 1}</span>
                <p className="font-serif text-xl leading-snug md:text-2xl">{q}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* DESTACARSE — Ana entre la multitud */}
      <section className="relative overflow-hidden bg-[#1c0a0d] text-ivory">
        <div className="mx-auto grid max-w-6xl items-center md:grid-cols-[0.85fr_1.15fr]">
          <Reveal className="relative h-[520px] overflow-hidden md:h-[680px]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={site.crowd} alt="ANA CODE de pie, quieta y en foco, en medio de una multitud en movimiento" className="slow-zoom h-full w-full object-cover object-[50%_55%]" />
            <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-[#1c0a0d] via-transparent to-transparent md:bg-gradient-to-r md:from-transparent md:via-transparent md:to-[#1c0a0d]" />
            <div aria-hidden className="absolute inset-y-0 left-0 hidden w-24 bg-gradient-to-r from-[#1c0a0d] to-transparent md:block" />
          </Reveal>
          <Reveal delay={150} className="relative px-6 pb-20 md:px-14 md:py-24">
            <p className="label text-champagne">Posicionamiento antes que visibilidad</p>
            <h2 className="mt-4 font-serif text-4xl leading-[1.08] md:text-[3.4rem]">Estar presente no es lo mismo que <span className="font-script text-5xl text-champagne md:text-7xl">destacarse</span>.</h2>
            <p className="mt-6 max-w-md leading-relaxed text-ivory/75">
              La construcción de una marca personal no comienza en Instagram. Comienza en entender quién sos, qué valor aportás, cómo querés ser reconocido o reconocida y hacia dónde querés crecer.
            </p>
            <div className="mt-10 grid max-w-md grid-cols-2 gap-6 border-t border-champagne/40 pt-6 text-sm">
              <div><p className="font-serif text-2xl text-ivory/50 line-through decoration-champagne/60">Más ruido</p><p className="mt-1 text-ivory/55">Publicar sin dirección</p></div>
              <div><p className="font-serif text-2xl text-champagne">Más señal</p><p className="mt-1 text-ivory/80">Comunicar con estrategia</p></div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 02 MÉTODO CODE */}
      <section className="bg-burgundy text-ivory">
        <div className="mx-auto max-w-6xl px-6 py-20 md:px-10 md:py-28">
          <Reveal>
            <p className="label text-champagne">02 · {site.method}</p>
            <h2 className="mt-3 max-w-2xl font-serif text-4xl leading-tight md:text-5xl">Cuatro dimensiones para dar dirección a tu marca personal.</h2>
            <p className="mt-4 max-w-xl text-ivory/65">Explorá cada una: qué evalúa y cómo suenan sus preguntas.</p>
          </Reveal>
          <div className="mt-14"><MethodExplorer /></div>
          <p className="mt-14 max-w-2xl border-t border-champagne/30 pt-6 text-sm leading-relaxed text-ivory/65">
            <span className="text-champagne">Mentalidad, eje transversal.</span> No es un quinto puntaje: atraviesa las cuatro dimensiones. Es la capacidad de sostener la visibilidad, tomar decisiones y construir coherencia entre lo que querés y lo que hacés.
          </p>
        </div>
      </section>

      {/* 03 QUÉ VAS A DESCUBRIR — módulos */}
      <section className="mx-auto max-w-6xl px-6 py-20 md:px-10 md:py-28">
        <Reveal>
          <p className="label text-burgundy/60">03 · Qué vas a descubrir</p>
          <h2 className="mt-3 max-w-2xl font-serif text-4xl leading-tight md:text-5xl">Una devolución estratégica, no un resultado de examen.</h2>
        </Reveal>
        <div className="mt-14 grid gap-px bg-champagne/50 md:grid-cols-4">
          {DISCOVER.map((d, i) => (
            <Reveal key={d.module} delay={i * 100} className="bg-ivory p-6 md:p-7">
              <p className="font-serif text-lg text-champagne">0{i + 1}</p>
              <h3 className="mt-3 font-serif text-2xl">{MODULES[d.module].name}</h3>
              <p className="mt-2 text-sm leading-relaxed text-burgundy/70">{MODULES[d.module].desc}</p>
              <ul className="mt-5 space-y-2 border-t border-champagne/50 pt-4 text-sm">
                {d.items.map((it) => <li key={it} className="flex items-center gap-2"><span aria-hidden className="h-1 w-1 rotate-45 bg-burgundy" />{it}</li>)}
              </ul>
            </Reveal>
          ))}
        </div>
      </section>

      {/* 04 VISTA PREVIA */}
      <section className="border-t border-champagne/60 bg-[#EDE3D8]">
        <div className="mx-auto max-w-6xl px-6 py-20 md:px-10 md:py-28">
          <div className="grid gap-14 md:grid-cols-[0.75fr_1.25fr]">
            <Reveal>
              <p className="label text-burgundy/60">04 · Vista previa</p>
              <h2 className="mt-3 font-serif text-4xl leading-tight md:text-5xl">Un punto de partida, no una nota.</h2>
              <p className="mt-5 leading-relaxed text-burgundy/75">
                El <Hl>{site.metric}</Hl> resume en una cifra de 0 a 100 cómo percibís hoy el desarrollo de tu marca. El radar muestra tu <Hl>Brand DNA</Hl>, la brújula señala tu <Hl>prioridad</Hl> y el roadmap marca el <Hl>camino</Hl>.
              </p>
              <p className="mt-4 text-sm leading-relaxed text-burgundy/60">Es un autodiagnóstico orientativo: no compara con otras personas ni certifica nada. Te da dirección.</p>
            </Reveal>
            <Reveal delay={120}><ResultPreview /></Reveal>
          </div>
        </div>
      </section>

      {/* IDENTIDAD — retrato con flores */}
      <section className="relative overflow-hidden bg-[#1c0a0d] text-ivory">
        <div className="mx-auto grid max-w-6xl items-center md:grid-cols-[1.15fr_0.85fr]">
          <Reveal delay={150} className="relative order-2 px-6 pb-20 md:order-1 md:px-14 md:py-24">
            <p className="label text-champagne">Identidad antes que estética</p>
            <h2 className="mt-4 font-serif text-4xl leading-[1.08] md:text-[3.4rem]">Tu marca <span className="font-script text-5xl text-champagne md:text-7xl">florece</span> cuando sabe quién es.</h2>
            <p className="mt-6 max-w-md leading-relaxed text-ivory/75">
              Antes de pensar en contenido, colores o formatos, tu marca necesita raíces: tu historia, tus valores y lo que te hace distinta o distinto. Desde ahí, todo lo demás tiene sentido.
            </p>
            <div className="mt-10 grid max-w-md grid-cols-2 gap-6 border-t border-champagne/40 pt-6 text-sm">
              <div><p className="font-serif text-2xl text-ivory/50 line-through decoration-champagne/60">Copiar tendencias</p><p className="mt-1 text-ivory/55">Verse como todos</p></div>
              <div><p className="font-serif text-2xl text-champagne">Construir identidad</p><p className="mt-1 text-ivory/80">Ser reconocible</p></div>
            </div>
          </Reveal>
          <Reveal className="relative order-1 h-[520px] overflow-hidden md:order-2 md:h-[680px]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/ana-flores.jpg" alt="Retrato editorial de ANA CODE con flores" loading="lazy" className="slow-zoom h-full w-full object-cover object-[50%_35%]" />
            <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-[#1c0a0d] via-transparent to-transparent md:bg-gradient-to-l md:from-transparent md:via-transparent md:to-[#1c0a0d]" />
            <div aria-hidden className="absolute inset-y-0 right-0 hidden w-24 bg-gradient-to-l from-[#1c0a0d] to-transparent md:block" />
          </Reveal>
        </div>
      </section>

      {/* 05 SOBRE ANA CODE */}
      <section>
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-6 py-20 md:grid-cols-[0.9fr_1.1fr] md:px-10 md:py-28">
          <Reveal className="relative">
            <AnaPhoto />
            <div className="absolute -bottom-8 -right-4 w-24 md:-right-8 md:w-28"><SealStamp size={112} loop className="!h-auto !w-full" /></div>
          </Reveal>
          <Reveal delay={120}>
            <p className="label text-burgundy/60">05 · Sobre ANA CODE</p>
            <h2 className="mt-3 font-serif text-4xl leading-tight md:text-5xl">No es solo redes ni estética. Es la <span className="italic text-champagne">estrategia</span> detrás de tu marca.</h2>
            <p className="mt-6 text-lg leading-relaxed text-burgundy">
              ANA CODE es una marca de estrategia para marcas personales y profesionales. Parte de una idea simple: el talento no alcanza si nadie entiende qué lo hace valioso.
            </p>
            <p className="mt-4 leading-relaxed text-burgundy/75">
              Por eso une lo que suele trabajarse por separado: identidad, mentalidad, imagen estratégica, posicionamiento y marketing 360°.
              El resultado es una marca coherente, reconocible y preparada para convertir su valor en oportunidades.
            </p>
            <ol className="mt-9 grid gap-px bg-champagne/50 sm:grid-cols-3">
              {PILLARS.map((p, i) => (
                <li key={p.t} className="bg-ivory p-5">
                  <span className="font-serif text-sm text-champagne">0{i + 1}</span>
                  <p className="mt-2 font-serif text-2xl text-burgundy">{p.t}</p>
                  <p className="mt-2 text-sm leading-relaxed text-burgundy/70">{p.d}</p>
                </li>
              ))}
            </ol>
            <div className="mt-9">
              <p className="label text-burgundy/60">La experiencia detrás de ANA CODE</p>
              <ul className="mt-3 divide-y divide-champagne/50 border-y border-champagne/50">
                {TRACK.map((t) => (
                  <li key={t.what} className="grid grid-cols-[6.5rem_1fr] items-baseline gap-4 py-3">
                    <span className="font-serif text-xl text-burgundy">{t.when}</span>
                    <span className="text-sm leading-snug text-burgundy/80">{t.what}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="mt-9 flex items-center gap-4">
              <SealStamp size={56} loop />
              <div>
                <p className="font-serif text-2xl tracking-[0.3em] text-burgundy">ANA CODE</p>
                <p className="mt-1 text-[10px] uppercase tracking-[0.18em] text-champagne">Identity · Direction · Positioning</p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 06 CÓMO FUNCIONA */}
      <section id="como-funciona" className="scroll-mt-6 border-t border-champagne/60 bg-[#EDE3D8]">
        <div className="mx-auto max-w-6xl px-6 py-20 md:px-10 md:py-28">
          <Reveal>
            <p className="label text-burgundy/60">06 · Cómo funciona</p>
            <h2 className="mt-3 max-w-2xl font-serif text-4xl leading-tight md:text-5xl">Cuatro pasos, de la intuición a la estrategia.</h2>
          </Reveal>
          <div className="relative mt-14 grid gap-10 md:grid-cols-4 md:gap-8">
            <svg aria-hidden className="absolute left-0 right-0 top-7 hidden h-4 w-full md:block" preserveAspectRatio="none" viewBox="0 0 100 4">
              <line x1="6" y1="2" x2="94" y2="2" stroke="#C5A16B" strokeWidth="0.3" strokeDasharray="1 1.2" />
            </svg>
            {STEPS.map((s, i) => (
              <Reveal key={s.n} delay={i * 120} className="relative">
                <span className="relative z-10 flex h-14 w-14 items-center justify-center rounded-full border border-champagne bg-burgundy font-serif text-xl text-ivory">{s.n}</span>
                <h3 className="mt-6 font-serif text-2xl leading-snug">{s.t}</h3>
                <p className="mt-3 leading-relaxed text-burgundy/75">{s.d}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 07 CTA FINAL */}
      <section className="bg-burgundy text-ivory">
        <div className="mx-auto max-w-4xl px-6 py-24 text-center md:py-32">
          <Reveal>
            <div className="mx-auto mb-10 h-px w-24 bg-champagne" />
            <h2 className="font-serif text-4xl leading-tight md:text-6xl">Tu próximo nivel profesional necesita una <span className="font-script text-5xl text-champagne md:text-7xl">dirección estratégica</span>.</h2>
            <Link href={start} className="btn-primary mt-12">Comenzar mi diagnóstico <span aria-hidden>→</span></Link>
            <p className="mt-5 text-sm text-ivory/55">Gratuito · Resultado inmediato · Sin instalar aplicaciones</p>
          </Reveal>
        </div>
        {/* 08 FOOTER */}
        <footer className="border-t border-champagne/30">
          <div className="mx-auto grid max-w-6xl gap-8 px-6 py-10 text-xs text-ivory/60 md:grid-cols-[1fr_auto] md:items-end md:px-10">
            <div>
              <div className="flex items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={site.seal} alt="" className="h-10 w-10" />
                <span className="font-serif text-base tracking-[0.28em] text-ivory">ANA&nbsp;CODE</span>
              </div>
              <p className="mt-4 max-w-md leading-relaxed">{site.product} es un autodiagnóstico estratégico orientativo basado en tus respuestas. El {site.metric} no es una certificación ni una medición científica de tu valor profesional.</p>
            </div>
            <nav className="flex flex-wrap gap-x-6 gap-y-2" aria-label="Pie de página">
              <a href={site.instagram} target="_blank" rel="noopener noreferrer" className="hover:text-champagne">Instagram {site.instagramHandle}</a>
              {site.contactEmail && <a href={`mailto:${site.contactEmail}`} className="hover:text-champagne">{site.contactEmail}</a>}
              <Link href="/privacidad" className="hover:text-champagne">Privacidad</Link>
              <Link href="/condiciones" className="hover:text-champagne">Condiciones de uso</Link>
              <Link href="/privacidad#diagnostico" className="hover:text-champagne">Sobre el diagnóstico</Link>
            </nav>
          </div>
        </footer>
      </section>
    </main>
  );
}
