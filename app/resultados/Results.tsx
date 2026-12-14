'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Header } from '@/components/Brand';
import {
  BrandCompass, CodeIndexGauge, BrandDNARadar, DimensionProgress, PositioningMap,
  BrandRoadmap, GrowthStrategyDiagram, StrategicPriorityCard,
} from '@/components/graphics';
import { loadResult, saveResult, flushQueue, onSyncChange, track, clearLocalData, type StoredResult } from '@/lib/client-store';
import { DIMENSIONS, type DimensionKey } from '@/lib/methodology';
import { DIM_NAME } from '@/lib/recommendations';
import { isFlat, profileFor, tiedLowest } from '@/lib/scoring';
import { site, waLink } from '@/lib/site';
import { DownloadReportButton } from '@/components/report/DownloadReportButton';

const fmt = (n: number) => n.toLocaleString('es-PY', { maximumFractionDigits: 2 });

const fit = (el: HTMLTextAreaElement) => { el.style.height = 'auto'; el.style.height = `${el.scrollHeight + 2}px`; };

export default function Results() {
  const [r, setR] = useState<StoredResult | null | undefined>(undefined);
  const [sel, setSel] = useState<DimensionKey | null>(null);
  const [draft, setDraft] = useState('');

  useEffect(() => {
    const x = loadResult(); setR(x); if (x) { setDraft(x.positioningEdited ?? x.report.positioning); track('result_viewed', x.clientId); }
    return onSyncChange(() => { const y = loadResult(); if (y) setR((prev) => (prev ? { ...prev, sync: y.sync, serverId: y.serverId } : y)); });
  }, []);

  if (r === undefined) return <div className="min-h-screen bg-burgundy" />;
  if (r === null) {
    return (
      <main className="min-h-screen bg-burgundy text-ivory">
        <Header />
        <div className="mx-auto max-w-xl px-6 py-24 text-center">
          <h1 className="font-serif text-4xl">Todavía no hay un diagnóstico en este dispositivo.</h1>
          <p className="mt-4 text-ivory/70">Tus resultados son privados y se guardan solo en el dispositivo donde completaste el diagnóstico.</p>
          <Link href="/diagnostico" className="btn-primary mt-10">Comenzar mi diagnóstico</Link>
        </div>
      </main>
    );
  }

  const { result, report } = r;
  const flat = isFlat(result);
  const ties = tiedLowest(result);
  const toggle = (id: string) => { const done = !r.completed[id]; const next = { ...r, completed: { ...r.completed, [id]: done } }; setR(next); saveResult(next); if (done) track('roadmap_task_completed', r.clientId); };
  const saveDraft = (v: string) => { setDraft(v); saveResult({ ...r, positioningEdited: v }); };
  const wa = waLink();
  const selDim = sel ? DIMENSIONS.find((x) => x.key === sel)! : null;

  return (
    <main>
      {/* 1. Presentación + 2. Brand Compass Score */}
      <section className="bg-burgundy text-ivory">
        <Header />
        <div className="mx-auto max-w-5xl px-6 pb-20 pt-8 text-center md:pb-28">
          <p className="label text-champagne fade-up">CODE Diagnostic · Mi Brand Compass Score</p>
          <h1 className="fade-up mx-auto mt-4 max-w-3xl font-serif text-4xl leading-tight md:text-5xl">{report.greeting}</h1>
          <div className="mx-auto mt-12 w-full max-w-[320px]">
            <CodeIndexGauge value={result.index} level={result.level.name} theme="burgundy" />
          </div>
          <p className="mt-2 font-script text-5xl text-champagne">{profileFor(result.level.name)?.name}</p>
          <p className="mx-auto mt-2 max-w-md text-ivory/75">Tu punto de partida estratégico. {profileFor(result.level.name)?.tagline}</p>
          <p className="mx-auto mt-8 max-w-lg text-xs text-ivory/50">Autodiagnóstico estratégico orientativo, basado en tus respuestas. No es una certificación ni una comparación con el mercado.</p>
          <SyncBadge state={r.sync} onRetry={() => flushQueue()} />
        </div>
      </section>

      <nav aria-label="Módulos" className="sticky top-0 z-20 border-b border-champagne/40 bg-ivory/95 backdrop-blur">
        <div className="mx-auto flex max-w-5xl gap-5 overflow-x-auto px-6 py-3 [mask-image:linear-gradient(to_right,black_85%,transparent)] md:[mask-image:none] text-[11px] uppercase tracking-label text-burgundy/70">
          <a href="#diagnostic" className="shrink-0 hover:text-burgundy">CODE Diagnostic</a>
          <a href="#identity" className="shrink-0 hover:text-burgundy">CODE Identity</a>
          <a href="#growth" className="shrink-0 hover:text-burgundy">CODE Growth</a>
          <a href="#roadmap" className="shrink-0 hover:text-burgundy">Brand Roadmap</a>
          <a href="#informe" className="shrink-0 hover:text-burgundy">Informe</a>
        </div>
      </nav>

      {/* 3. Brand DNA */}
      <section id="diagnostic" className="scroll-mt-12 bg-burgundy-deep text-ivory">
        <div className="mx-auto grid max-w-5xl items-center gap-10 px-6 py-20 md:grid-cols-[1.2fr_1fr] md:py-24">
          <div>
            <BrandDNARadar scores={result.dimensions} priority={flat ? undefined : result.priority} selected={sel} onSelect={setSel} />
          </div>
          <div>
            <p className="label text-champagne">CODE Diagnostic · Brand DNA</p>
            <h2 className="mt-3 font-serif text-3xl leading-tight md:text-4xl">El perfil de tu marca en las cuatro dimensiones.</h2>
            <p className="mt-3 text-sm text-ivory/60">Tocá cada dimensión para ver su detalle.</p>
            <div className="mt-6 min-h-[180px] border-l border-champagne/60 pl-5" aria-live="polite">
              {selDim ? (
                <>
                  <p className="font-serif text-2xl">{selDim.fullName} · <span className="text-champagne">{fmt(result.dimensions[selDim.key])}</span></p>
                  <p className="mt-3 leading-relaxed text-ivory/85">{report.interpretations[selDim.key]}</p>
                  <p className="mt-3 text-sm text-ivory/60">Evalúa: {selDim.evaluates.join(', ')}.</p>
                </>
              ) : (
                <ul className="space-y-2 text-ivory/80">
                  {DIMENSIONS.map((x) => <li key={x.key}><button className="hover:text-champagne" onClick={() => setSel(x.key)}>{x.key} — {x.fullName}: {fmt(result.dimensions[x.key])}</button></li>)}
                </ul>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 4. Fortalezas y dimensiones */}
      <section className="mx-auto max-w-5xl px-6 py-20 md:py-24">
        <div className="grid gap-14 md:grid-cols-2">
          <div>
            <p className="label text-burgundy/60">Tu principal fortaleza</p>
            <h2 className="mt-3 font-serif text-4xl">{flat ? 'Un perfil parejo' : DIM_NAME[report.strength.dim]}</h2>
            <p className="mt-4 leading-relaxed text-burgundy/80">{flat ? 'Tus cuatro dimensiones están en el mismo nivel. Eso habla de un desarrollo equilibrado: el siguiente paso es elegir por dónde empezar a profundizar.' : report.strength.text}</p>
            <div className="rule my-10" />
            <p className="label text-burgundy/60">Tu principal oportunidad</p>
            <h2 className="mt-3 font-serif text-4xl">{DIM_NAME[report.opportunity.dim]}</h2>
            <p className="mt-4 leading-relaxed text-burgundy/80">{report.opportunity.text}</p>
          </div>
          <DimensionProgress scores={result.dimensions} interpretations={report.interpretations} priority={result.priority} />
        </div>
      </section>

      {/* 5. Prioridad estratégica */}
      <section className="mx-auto max-w-5xl px-6 pb-20">
        <StrategicPriorityCard {...report.priority} />
        {report.mindset && (
          <p className="mt-8 max-w-2xl border-l border-champagne pl-5 font-serif text-xl italic leading-snug">{report.mindset}</p>
        )}
      </section>

      {/* 6. Brújula */}
      <section className="bg-burgundy text-ivory">
        <div className="mx-auto grid max-w-5xl items-center gap-12 px-6 py-20 md:grid-cols-2 md:py-24">
          <div className="mx-auto w-full max-w-[380px]">
            <BrandCompass priority={result.priority} animated />
            <p className="mt-4 text-center text-sm leading-relaxed text-ivory/80">La brújula indica la dimensión estratégica que conviene priorizar en esta etapa: <strong className="text-champagne">{DIM_NAME[result.priority]}</strong>.</p>
            {result.priorityReason && <p className="mt-2 text-center text-xs text-ivory/65">{result.priorityReason}</p>}
            {ties.length > 1 && <p className="mt-1 text-center text-xs text-ivory/55">Dimensiones empatadas: {ties.map((k) => DIM_NAME[k]).join(', ')}.</p>}
            <p className="mt-2 text-center text-xs text-ivory/50">No representa tu puntaje global.</p>
          </div>
          <div>
            <p className="label text-champagne">Tu dirección</p>
            <h2 className="mt-3 font-serif text-4xl leading-tight">Tres acciones para empezar a moverte.</h2>
            <ol className="mt-8 space-y-5">
              {report.actions.map((a, i) => (
                <li key={a} className="flex gap-5 border-t border-champagne/40 pt-5">
                  <span className="font-serif text-2xl text-champagne">0{i + 1}</span>
                  <p className="leading-relaxed text-ivory/90">{a}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* Posicionamiento */}
      <section id="identity" className="mx-auto max-w-5xl scroll-mt-12 px-6 py-20 md:py-24">
        <div className="grid gap-14 md:grid-cols-[1.1fr_1fr]">
          <div>
            <p className="label text-burgundy/60">CODE Identity · Propuesta preliminar de valor</p>
            <h2 className="mt-3 font-serif text-3xl leading-tight">Borrador inicial para trabajar tu propuesta de valor.</h2>
            <label className="mt-6 block">
              <span className="sr-only">Editar propuesta</span>
              <textarea value={draft} onChange={(e) => { saveDraft(e.target.value); fit(e.currentTarget); }} ref={(el) => { if (el) fit(el); }} rows={3}
                className="w-full resize-none overflow-hidden border border-champagne bg-transparent p-5 font-serif text-xl leading-snug md:text-2xl text-burgundy focus:outline-none focus:ring-1 focus:ring-burgundy" />
            </label>
            <p className="mt-2 text-xs text-burgundy/60">Editalo hasta que suene a vos: es un punto de partida, no una definición final. Ajustalo a tus capacidades reales. Se guarda en este dispositivo.</p>
            {report.territory && (
              <div className="mt-10">
                <p className="label text-burgundy/60">CODE Identity · Territorio de posicionamiento</p>
                <p className="mt-3 leading-relaxed text-burgundy/85">{report.territory.text}</p>
                <ul className="mt-3 space-y-1 text-sm text-burgundy/70">{report.territory.questions.map((q) => <li key={q} className="flex gap-2"><span aria-hidden className="mt-2 h-1 w-1 shrink-0 rotate-45 bg-champagne" />{q}</li>)}</ul>
              </div>
            )}
            <div className="rule my-10" />
            <p className="label text-burgundy/60">CODE Growth · Canal recomendado</p>
            <h3 className="mt-3 font-serif text-3xl">{report.channel.main}</h3>
            <p className="mt-3 leading-relaxed text-burgundy/80">{report.channel.why}</p>
            <p className="mt-2 text-sm text-burgundy/65">{report.channel.note}</p>
          </div>
          <PositioningMap x={result.positioning.x} y={result.positioning.y} />
        </div>
      </section>

      {/* 7. Roadmap */}
      <section id="roadmap" className="scroll-mt-14 bg-burgundy text-ivory">
        <div className="mx-auto max-w-3xl px-6 py-20 md:py-24">
          <p className="label text-champagne">Brand Roadmap · 30 días</p>
          <h2 className="mt-3 font-serif text-4xl leading-tight">Tu plan de 30 días.</h2>
          <p className="mt-3 text-ivory/70">Adaptado a tu resultado y al tiempo que podés dedicarle. Marcá cada tarea a medida que la completes.</p>
          <div className="mt-10"><BrandRoadmap plan={report.plan} completed={r.completed} onToggle={toggle} /></div>
        </div>
      </section>

      {/* 8. Crecimiento */}
      <section id="growth" className="scroll-mt-12 bg-burgundy-deep text-ivory">
        <div className="mx-auto grid max-w-5xl items-center gap-12 px-6 py-20 md:grid-cols-2 md:py-24">
          <GrowthStrategyDiagram mode={report.growth.mode} />
          <div>
            <p className="label text-champagne">CODE Growth · Orgánico y pauta</p>
            <h2 className="mt-3 font-serif text-4xl">{report.growth.title}</h2>
            <p className="mt-4 leading-relaxed text-ivory/85">{report.growth.why}</p>
            <ul className="mt-6 space-y-2 text-sm">
              {report.growth.checks.map((c) => (
                <li key={c.label} className="flex items-center gap-3">
                  <span aria-hidden className={`h-2 w-2 rotate-45 ${c.ok ? 'bg-champagne' : 'border border-champagne/60'}`} />
                  <span className={c.ok ? 'text-ivory' : 'text-ivory/60'}>{c.label}{c.ok ? '' : ' · por fortalecer'}</span>
                </li>
              ))}
            </ul>
            <p className="mt-6 border-l border-champagne pl-4 text-sm leading-relaxed text-ivory/80">{report.growth.next}</p>
            <p className="mt-4 text-xs leading-relaxed text-ivory/55">{report.growth.note}</p>
          </div>
        </div>
      </section>

      {/* 9. Descarga + 10. Invitación (con avatar de acompañamiento) */}
      <section id="informe" className="scroll-mt-12 border-t border-champagne/60">
        <div className="mx-auto grid max-w-5xl items-center gap-12 px-6 py-20 md:grid-cols-[0.8fr_1.2fr] md:py-24">
          <div className="relative mx-auto w-full max-w-[340px]">
            <div className="absolute -inset-3 border border-champagne/60" aria-hidden />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={site.avatar} alt="Avatar de Ana al teléfono" className="relative aspect-[4/5] w-full object-cover" />
          </div>
          <div className="text-center md:text-left">
            <div className="mx-auto mb-8 h-px w-24 bg-champagne md:mx-0" />
            <h2 className="font-serif text-4xl leading-tight md:text-5xl">Ya conocés tu punto de partida. Ahora podés trabajar hacia <span className="font-script text-5xl text-champagne md:text-6xl">dónde querés ir</span>.</h2>
            <p className="mt-5 max-w-md leading-relaxed text-burgundy/75 md:max-w-none">En una sesión estratégica revisamos juntos tu diagnóstico y definimos los próximos pasos para tu marca.</p>
            <div className="mt-10 flex flex-col items-center gap-4 sm:flex-row md:items-start">
              {wa ? (
                <a href={wa} target="_blank" rel="noopener noreferrer" className="btn-dark" onClick={() => track('consultation_requested', r.clientId)}>Solicitar una sesión estratégica</a>
              ) : site.bookingUrl ? (
                <a href={site.bookingUrl} target="_blank" rel="noopener noreferrer" className="btn-dark" onClick={() => track('consultation_requested', r.clientId)}>Solicitar una sesión estratégica</a>
              ) : (
                <a href={site.instagram} target="_blank" rel="noopener noreferrer" className="btn-dark" onClick={() => track('consultation_requested', r.clientId)}>Solicitar una sesión estratégica</a>
              )}
              <DownloadReportButton r={r} className="btn-ghost text-burgundy" />
              <a href="#roadmap" className="label px-2 py-3 text-burgundy/70 hover:text-burgundy" onClick={() => track('roadmap_opened', r.clientId)}>Acceder a mi Brand Roadmap</a>
            </div>
            <a href={site.instagram} target="_blank" rel="noopener noreferrer" className="label mt-8 inline-block text-burgundy/70 hover:text-burgundy">Conocer ANA CODE · @anacodepy</a>
            <p className="mt-6 text-xs text-burgundy/55">¿Usaste un dispositivo compartido? <button className="underline" onClick={() => { if (confirm('¿Borrar tu diagnóstico de este dispositivo? Descargá antes tu PDF si lo querés conservar.')) { clearLocalData(); window.location.href = '/'; } }}>Borrar mis datos de este dispositivo</button>{r.sync !== 'saved' ? ' (todavía se está enviando: esperá a que diga “Diagnóstico guardado”)' : ''}</p>
          </div>
        </div>
      </section>
    </main>
  );
}

function SyncBadge({ state, onRetry }: { state: StoredResult['sync']; onRetry: () => void }) {
  if (state === 'saved') return <p className="mt-4 inline-flex items-center gap-2 text-xs text-champagne" role="status"><span aria-hidden className="h-1.5 w-1.5 rotate-45 bg-champagne" />Diagnóstico guardado</p>;
  if (state === 'failed') return <p className="mx-auto mt-4 max-w-md text-xs text-blush" role="status">No pudimos registrar tu diagnóstico. Tu resultado sigue disponible en este dispositivo; avisale a Ana si querés que lo cargue.</p>;
  return (
    <p className="mx-auto mt-4 max-w-md text-xs text-ivory/70" role="status">
      Tu resultado está guardado en este dispositivo y se está enviando. Si la conexión falla, se reintenta solo.{' '}
      <button className="underline hover:text-champagne" onClick={onRetry}>Reintentar ahora</button>
    </p>
  );
}
