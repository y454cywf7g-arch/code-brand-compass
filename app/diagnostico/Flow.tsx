'use client';
import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Header } from '@/components/Brand';
import { DIMENSIONS, QUESTIONS, SCALE, COMPLEMENTARY, STAGES, METHODOLOGY_VERSION, type DimensionKey } from '@/lib/methodology';
import { SECTORS } from '@/lib/recommendations';
import { registrationSchema } from '@/lib/schema';
import { saveResult, submitAssessment, uuid, track, type StoredResult } from '@/lib/client-store';
import { score } from '@/lib/scoring';
import { buildReport } from '@/lib/recommendations';
import { site } from '@/lib/site';

const DRAFT_KEY = `codeindex:draft:${METHODOLOGY_VERSION}`;

type Step =
  | { kind: 'register' }
  | { kind: 'intro'; dim: DimensionKey }
  | { kind: 'question'; id: string }
  | { kind: 'complementary'; key: string }
  | { kind: 'value' }
  | { kind: 'review' };

const STEPS: Step[] = [
  { kind: 'register' },
  ...DIMENSIONS.flatMap((d) => [
    { kind: 'intro', dim: d.key } as Step,
    ...QUESTIONS.filter((q) => q.dimension === d.key).map((q) => ({ kind: 'question', id: q.id }) as Step),
  ]),
  ...COMPLEMENTARY.map((c) => ({ kind: 'complementary', key: c.key }) as Step),
  { kind: 'value' },
  { kind: 'review' },
];

interface Draft {
  step: number;
  reg: Record<string, any>;
  answers: Record<string, number>;
  comp: Record<string, any>;
  clientId: string;
  skipIntros?: boolean;
}

const emptyDraft = (): Draft => ({
  step: 0,
  reg: { consentProcessing: false, consentMarketing: false, consentAnalytics: false },
  answers: {},
  comp: {},
  clientId: uuid(),
});

function readSource() {
  if (typeof window === 'undefined') return {};
  const p = new URLSearchParams(window.location.search);
  const s: Record<string, string> = {};
  for (const k of ['event', 'utm_source', 'utm_medium', 'utm_campaign']) { const v = p.get(k); if (v) s[k] = v.slice(0, 80); }
  try {
    if (s.event) sessionStorage.setItem('codeindex:source', JSON.stringify(s));
    else Object.assign(s, JSON.parse(sessionStorage.getItem('codeindex:source') ?? '{}'));
  } catch { /* ignore */ }
  if (s.event && !/^[a-z0-9-]{2,60}$/.test(s.event)) delete s.event;
  return s;
}

export default function Flow() {
  const router = useRouter();
  const [d, setD] = useState<Draft | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [, setSaveState] = useState<string>('');
  const [restored, setRestored] = useState(false);

  // Guardado temporal: se restaura el borrador al volver
  useEffect(() => {
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      if (raw) { const parsed = JSON.parse(raw) as Draft; setD(parsed); setRestored(parsed.step > 0); return; }
    } catch { /* sin almacenamiento disponible */ }
    setD(emptyDraft());
  }, []);
  useEffect(() => { if (d) try { localStorage.setItem(DRAFT_KEY, JSON.stringify(d)); } catch { /* ignore */ } }, [d]);
  useEffect(() => { window.scrollTo({ top: 0 }); }, [d?.step]);
  useEffect(() => { readSource(); track('assessment_started'); }, []); // conserva el evento (QR) aunque se recargue la página

  const step = d ? STEPS[d.step] : null;
  const progress = d ? Math.round((d.step / (STEPS.length - 1)) * 100) : 0;
  const currentDim = useMemo<DimensionKey | null>(() => {
    if (!step) return null;
    if (step.kind === 'intro') return step.dim;
    if (step.kind === 'question') return QUESTIONS.find((q) => q.id === step.id)!.dimension;
    return null;
  }, [step]);

  if (!d || !step) return <div className="min-h-screen bg-ivory" />;

  const go = (delta: number, base: Draft = d) => {
    let next = Math.max(0, Math.min(STEPS.length - 1, base.step + delta));
    // Si eligió saltar transiciones, las pantallas de dimensión se omiten en ambos sentidos.
    while (base.skipIntros && STEPS[next]?.kind === 'intro' && next > 0 && next < STEPS.length - 1) next += delta >= 0 ? 1 : -1;
    setD({ ...base, step: next });
  };
  const setReg = (k: string, v: any) => setD({ ...d, reg: { ...d.reg, [k]: v } });

  const submitRegistration = () => {
    const parsed = registrationSchema.safeParse(d.reg);
    if (!parsed.success) {
      const e: Record<string, string> = {};
      for (const i of parsed.error.issues) e[String(i.path[0])] = i.message;
      setErrors(e);
      return;
    }
    setErrors({});
    track('registration_completed');
    go(1);
  };

  const answer = (id: string, v: number) => {
    const next = { ...d, answers: { ...d.answers, [id]: v } };
    setD(next);
    setTimeout(() => go(1, next), 220); // avanza tras feedback visual breve
  };

  const finish = async () => {
    setBusy(true);
    const reg = registrationSchema.parse(d.reg);
    const result = score(d.answers, undefined, { goal6m: d.comp.goal6m, difficulty: d.comp.difficulty });
    const firstName = reg.fullName.split(/\s+/)[0];
    const profile = { firstName, profession: reg.profession, sector: reg.sector, goal: reg.goal, stage: reg.stage, complementary: d.comp };
    const report = buildReport(result, d.answers, profile);
    const stored: StoredResult = {
      clientId: d.clientId, createdAt: new Date().toISOString(), name: reg.fullName, profession: reg.profession,
      sector: reg.sector, goal: reg.goal, stage: reg.stage,
      result, report, answers: d.answers, completed: {}, sync: 'pending',
    };
    saveResult(stored);
    // Esperamos la confirmación del servidor (máx. 15 s). Si no llega, queda en cola durable
    // y se reintenta solo; el resultado se muestra igual, con su estado de guardado visible.
    const st = await submitAssessment({ registration: reg, answers: d.answers, complementary: d.comp, source: readSource(), clientId: d.clientId });
    setSaveState(st);
    try { localStorage.removeItem(DRAFT_KEY); } catch { /* ignore */ }
    router.push('/resultados');
  };

  const dark = step.kind === 'intro';

  return (
    <main className={`min-h-screen ${dark ? 'bg-burgundy text-ivory' : 'bg-ivory text-burgundy'} transition-colors duration-500`}>
      <Header tone={dark ? 'ivory' : 'burgundy'} />
      <div className="mx-auto max-w-2xl px-6 pb-16">
        {/* Progreso */}
        <div className="mb-10" aria-label={`Progreso ${progress}%`}>
          <div className="flex justify-between text-[11px] uppercase tracking-label opacity-70">
            <span>{currentDim ? `CODE Diagnostic · ${DIMENSIONS.find((x) => x.key === currentDim)!.fullName}` : step.kind === 'register' ? 'CODE Identity' : step.kind === 'review' ? 'CODE Brand Compass' : step.kind === 'value' ? 'CODE Identity · Propuesta de valor' : 'CODE Growth · Personalización'}</span>
            <span>{progress}%</span>
          </div>
          <div className={`mt-2 h-[2px] ${dark ? 'bg-champagne/25' : 'bg-blush'}`}>
            <div className={`h-full ${dark ? 'bg-champagne' : 'bg-burgundy'} transition-all duration-500`} style={{ width: `${progress}%` }} />
          </div>
        </div>

        {restored && d.step > 0 && (
          <p className="mb-8 border-l border-champagne pl-4 text-sm opacity-80">
            Retomamos donde lo dejaste. <button className="underline" onClick={() => { setD(emptyDraft()); setRestored(false); }}>Empezar de nuevo</button>
          </p>
        )}

        <div key={d.step} className="fade-up">
          {step.kind === 'register' && (
            <form onSubmit={(e) => { e.preventDefault(); submitRegistration(); }} noValidate>
              <p className="label text-burgundy/60">CODE Identity</p>
              <h1 className="mt-3 font-serif text-4xl leading-tight md:text-5xl">Antes de empezar, contanos <span className="font-script text-5xl text-champagne">quién sos</span>.</h1>
              <p className="mt-4 text-burgundy/70">Usamos estos datos solo para personalizar tu diagnóstico. Los campos opcionales están marcados.</p>
              <div className="mt-10 space-y-7">
                <Field label="Nombre y apellido" error={errors.fullName}><input className="field" autoComplete="name" value={d.reg.fullName ?? ''} onChange={(e) => setReg('fullName', e.target.value)} /></Field>
                <Field label="Correo electrónico (para enviarte o recuperar tu informe)" error={errors.email}><input className="field" type="email" inputMode="email" autoComplete="email" value={d.reg.email ?? ''} onChange={(e) => setReg('email', e.target.value)} /></Field>
                <Field label="Profesión o actividad" error={errors.profession}><input className="field" value={d.reg.profession ?? ''} onChange={(e) => setReg('profession', e.target.value)} /></Field>
                <Field label="Sector profesional" error={errors.sector}>
                  <select className="field" value={d.reg.sector ?? ''} onChange={(e) => setReg('sector', e.target.value)}>
                    <option value="" disabled>Elegí una opción</option>
                    {SECTORS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                  </select>
                </Field>
                <Field label="Ciudad (opcional)" error={errors.city}><input className="field" autoComplete="address-level2" value={d.reg.city ?? ''} onChange={(e) => setReg('city', e.target.value)} /></Field>
                <div className="grid gap-7 md:grid-cols-2">
                  <Field label="Instagram o LinkedIn (opcional)"><input className="field" value={d.reg.social ?? ''} onChange={(e) => setReg('social', e.target.value)} /></Field>
                  <Field label="WhatsApp (opcional)" error={errors.whatsapp}><input className="field" type="tel" inputMode="tel" autoComplete="tel" value={d.reg.whatsapp ?? ''} onChange={(e) => setReg('whatsapp', e.target.value)} /></Field>
                </div>
                <Field label="Objetivo profesional principal" error={errors.goal}><input className="field" placeholder="Ej.: conseguir clientes empresariales" value={d.reg.goal ?? ''} onChange={(e) => setReg('goal', e.target.value)} /></Field>
                <fieldset>
                  <legend className="label text-burgundy/70">Etapa actual</legend>
                  <div className="mt-3 space-y-2">
                    {STAGES.map((s) => (
                      <Choice key={s.value} name="stage" selected={d.reg.stage === s.value} onSelect={() => setReg('stage', s.value)}>{s.label}</Choice>
                    ))}
                  </div>
                  {errors.stage && <p className="mt-2 text-sm text-raspberry">{errors.stage}</p>}
                </fieldset>
                <div className="space-y-4 border-t border-champagne/60 pt-6 text-sm">
                  <label className="flex gap-3">
                    <input type="checkbox" className="mt-1 h-4 w-4 accent-burgundy" checked={!!d.reg.consentProcessing} onChange={(e) => setReg('consentProcessing', e.target.checked)} />
                    <span>Autorizo a ANA CODE a procesar mis datos y respuestas para generar mi diagnóstico. <a href="/privacidad" target="_blank" className="underline">Política de privacidad</a>. <span className="text-burgundy/60">(Necesario)</span></span>
                  </label>
                  {errors.consentProcessing && <p className="text-raspberry">{errors.consentProcessing}</p>}
                  <label className="flex gap-3">
                    <input type="checkbox" className="mt-1 h-4 w-4 accent-burgundy" checked={!!d.reg.consentMarketing} onChange={(e) => setReg('consentMarketing', e.target.checked)} />
                    <span>Quiero recibir contenidos, novedades y propuestas de ANA CODE. <span className="text-burgundy/60">(Opcional: no es necesario para ver tu resultado)</span></span>
                  </label>
                  <label className="flex gap-3">
                    <input type="checkbox" className="mt-1 h-4 w-4 accent-burgundy" checked={!!d.reg.consentAnalytics} onChange={(e) => setReg('consentAnalytics', e.target.checked)} />
                    <span>Acepto herramientas de analítica no esenciales para mejorar la experiencia. <span className="text-burgundy/60">(Opcional. Hoy no usamos ninguna: solo medición propia y agregada.)</span></span>
                  </label>
                </div>
                {/* honeypot */}
                <input tabIndex={-1} autoComplete="off" className="hidden" aria-hidden name="website" />
              </div>
              <button type="submit" className="btn-dark mt-10 w-full sm:w-auto">Comenzar <span aria-hidden>→</span></button>
            </form>
          )}

          {step.kind === 'intro' && (() => {
            const dim = DIMENSIONS.find((x) => x.key === step.dim)!;
            return (
              <section className="py-10 text-center">
                <span className="font-serif text-[9rem] leading-none text-champagne md:text-[12rem]">{dim.key}</span>
                <h2 className="mt-2 font-serif text-4xl">{dim.name}.</h2>
                <p className="mt-4 font-serif text-2xl italic leading-snug text-champagne md:text-3xl">{dim.intro}</p>
                <div className="mt-12 flex justify-center gap-4">
                  <button className="btn-ghost text-ivory/70" onClick={() => go(-1)}>Atrás</button>
                  <button className="btn-primary" onClick={() => go(1)} autoFocus>Continuar <span aria-hidden>→</span></button>
                </div>
                <button className="label mt-8 text-ivory/50 hover:text-champagne" onClick={() => go(1, { ...d, skipIntros: true })}>Saltar estas pausas y seguir directo</button>
              </section>
            );
          })()}

          {step.kind === 'question' && (() => {
            const q = QUESTIONS.find((x) => x.id === step.id)!;
            const n = QUESTIONS.indexOf(q) + 1;
            return (
              <section>
                <div className="flex items-baseline gap-4">
                  <span className="font-serif text-6xl leading-none text-champagne">{q.dimension}</span>
                  <span className="label text-burgundy/60">{q.dimension}{QUESTIONS.filter((x) => x.dimension === q.dimension).indexOf(q) + 1} · Afirmación {n} de {QUESTIONS.length}</span>
                </div>
                <h2 className="mt-6 font-serif text-3xl leading-snug md:text-4xl">{q.text}</h2>
                <fieldset className="mt-10 space-y-2">
                  <legend className="sr-only">Elegí la opción que mejor te representa</legend>
                  {SCALE.map((s) => (
                    <Choice key={s.value} name={q.id} selected={d.answers[q.id] === s.value} onSelect={() => answer(q.id, s.value)}>
                      <span className="mr-3 font-serif text-lg text-champagne">{s.value}</span>{s.label}
                    </Choice>
                  ))}
                </fieldset>
                <Nav onBack={() => go(-1)} onNext={d.answers[q.id] ? () => go(1) : undefined} />
              </section>
            );
          })()}

          {step.kind === 'complementary' && (() => {
            const c = COMPLEMENTARY.find((x) => x.key === step.key)!;
            const val = d.comp[c.key];
            const toggle = (v: string) => {
              if (!c.multi) { const next = { ...d, comp: { ...d.comp, [c.key]: v } }; setD(next); setTimeout(() => setD({ ...next, step: next.step + 1 }), 220); return; }
              let arr: string[] = Array.isArray(val) ? [...val] : [];
              if (v === 'none') arr = arr.includes('none') ? [] : ['none'];
              else arr = arr.includes(v) ? arr.filter((x) => x !== v) : [...arr.filter((x) => x !== 'none'), v];
              setD({ ...d, comp: { ...d.comp, [c.key]: arr } });
            };
            return (
              <section>
                <p className="label text-burgundy/60">Para personalizar tus recomendaciones</p>
                <h2 className="mt-4 font-serif text-3xl leading-snug md:text-4xl">{c.text}</h2>
                {c.multi && <p className="mt-2 text-sm text-burgundy/60">Podés elegir más de una opción.</p>}
                <fieldset className="mt-8 space-y-2">
                  {c.options.map((o) => (
                    <Choice key={o.value} name={c.key} multi={c.multi} selected={c.multi ? (val ?? []).includes(o.value) : val === o.value} onSelect={() => toggle(o.value)}>{o.label}</Choice>
                  ))}
                </fieldset>
                <Nav onBack={() => go(-1)} onNext={() => go(1)} nextLabel={val ? 'Siguiente' : 'Omitir'} />
              </section>
            );
          })()}

          {step.kind === 'value' && (() => {
            const set = (k: string, v: string) => setD({ ...d, comp: { ...d.comp, [k]: v.slice(0, 160) } });
            const fields = [
              { k: 'valueAudience', label: '¿A quién ayudás?', hint: 'Ej.: mujeres profesionales que quieren emprender · pymes familiares · equipos de ventas' },
              { k: 'valueOutcome', label: '¿Qué resultado logran con vos?', hint: 'Ej.: vender sin depender de descuentos · ordenar sus finanzas · comunicar con seguridad' },
              { k: 'valueEdge', label: '¿Qué te hace distinta o distinto?', hint: 'Ej.: 10 años en ventas digitales · un método propio · mirada de imagen y estrategia' },
            ];
            const ready = (d.comp.valueAudience ?? '').trim() && (d.comp.valueOutcome ?? '').trim();
            return (
              <section>
                <h2 className="font-serif text-3xl leading-snug md:text-4xl">Tres respuestas cortas para que tu propuesta suene a vos.</h2>
                <p className="mt-3 text-sm text-burgundy/65">Con tus palabras armamos un primer borrador. Después lo podés editar.</p>
                <div className="mt-8 space-y-6">
                  {fields.map((f) => (
                    <label key={f.k} className="block">
                      <span className="font-serif text-xl text-burgundy">{f.label}</span>
                      <input value={d.comp[f.k] ?? ''} onChange={(e) => set(f.k, e.target.value)} maxLength={160}
                        className="mt-2 w-full border-b border-burgundy/40 bg-transparent py-2 text-base text-burgundy placeholder:text-burgundy/35 focus:border-burgundy focus:outline-none" />
                      <span className="mt-1.5 block text-xs leading-snug text-burgundy/55">{f.hint}</span>
                    </label>
                  ))}
                </div>
                <Nav onBack={() => go(-1)} onNext={() => go(1)} nextLabel={ready ? 'Siguiente' : 'Omitir'} />
              </section>
            );
          })()}

          {step.kind === 'review' && (
            <section className="py-6 text-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={site.avatar} alt="" aria-hidden className="mx-auto mb-8 h-36 w-36 rounded-full border border-champagne object-cover object-top p-1" />
              <p className="label text-burgundy/60">Listo</p>
              <h2 className="mt-4 font-serif text-4xl leading-tight md:text-5xl">Tu Brand Compass está <span className="font-script text-5xl text-champagne">preparado</span>.</h2>
              <p className="mx-auto mt-5 max-w-md text-burgundy/70">Vamos a mostrarte tu CODE Index, tu prioridad estratégica y tu Brand Roadmap de 30 días.</p>
              <div className="mt-12 flex justify-center gap-4">
                <button className="btn-ghost" onClick={() => go(-1)}>Atrás</button>
                <button className="btn-dark" disabled={busy} onClick={finish}>{busy ? 'Guardando tu diagnóstico…' : 'Ver mi resultado'} <span aria-hidden>→</span></button>
              </div>
            </section>
          )}
        </div>
      </div>
    </main>
  );
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="label text-burgundy/70">{label}</span>
      {children}
      {error && <span className="mt-1 block text-sm text-raspberry" role="alert">{error}</span>}
    </label>
  );
}

function Choice({ name, selected, onSelect, multi, children }: { name: string; selected: boolean; onSelect: () => void; multi?: boolean; children: React.ReactNode }) {
  return (
    <label className={`flex min-h-[56px] cursor-pointer items-center border px-5 py-3 text-left text-[15px] leading-snug transition-colors ${selected ? 'border-burgundy bg-burgundy text-ivory' : 'border-burgundy/20 hover:border-burgundy/60'}`}>
      <input type={multi ? 'checkbox' : 'radio'} name={name} checked={selected} onChange={onSelect} className="sr-only" />
      <span className="flex-1">{children}</span>
      <span aria-hidden className={`ml-4 h-2 w-2 rotate-45 ${selected ? 'bg-champagne' : 'border border-burgundy/30'}`} />
    </label>
  );
}

function Nav({ onBack, onNext, nextLabel = 'Siguiente' }: { onBack: () => void; onNext?: () => void; nextLabel?: string }) {
  return (
    <div className="mt-10 flex items-center justify-between">
      <button className="label py-3 text-burgundy/70 hover:text-burgundy" onClick={onBack}>← Atrás</button>
      {onNext && <button className="label py-3 text-burgundy hover:text-raspberry" onClick={onNext}>{nextLabel} →</button>}
    </div>
  );
}
