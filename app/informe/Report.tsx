'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Seal } from '@/components/Brand';
import { CodeIndexGauge, BrandDNARadar, BrandCompass } from '@/components/graphics';
import { loadResult, type StoredResult } from '@/lib/client-store';
import { DIM_NAME } from '@/lib/recommendations';
import { site } from '@/lib/site';
import { DownloadReportButton } from '@/components/report/DownloadReportButton';
import type { DimensionKey } from '@/lib/methodology';

const fmt = (n: number) => n.toLocaleString('es-PY', { maximumFractionDigits: 2 });

/** My CODE Brand Compass — Diagnóstico estratégico de marca personal. Dos páginas A4 verticales. */
export default function Report() {
  const [r, setR] = useState<StoredResult | null | undefined>(undefined);
  const [eco, setEco] = useState(false);
  useEffect(() => setR(loadResult()), []);
  if (r === undefined) return null;
  if (!r) return <p className="p-10">No hay un diagnóstico en este dispositivo. <Link className="underline" href="/diagnostico">Comenzar</Link></p>;

  const { result, report } = r;
  const positioning = r.positioningEdited ?? report.positioning;
  const date = new Date(r.createdAt).toLocaleDateString('es-PY', { day: 'numeric', month: 'long', year: 'numeric' });
  const p2 = eco ? 'bg-white text-burgundy border border-champagne' : 'bg-burgundy text-ivory';

  return (
    <div className="min-h-screen bg-neutral-300 py-8 print:bg-white print:py-0">
      <div className="no-print mx-auto mb-6 flex max-w-[210mm] flex-wrap items-center justify-between gap-4 px-4">
        <Link href="/resultados" className="label text-burgundy">← Volver a mis resultados</Link>
        <div className="flex items-center gap-5">
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={eco} onChange={(e) => setEco(e.target.checked)} /> Ahorro de tinta</label>
          <DownloadReportButton r={r} eco={eco} className="btn-dark !px-6 !py-3" label="Descargar PDF" />
          <button className="label text-burgundy/70 underline" onClick={() => window.print()}>Imprimir</button>
        </div>
      </div>
      <p className="no-print mx-auto mb-6 max-w-[210mm] px-4 text-xs text-burgundy/70">Vista previa del informe. El PDF se descarga directamente, con texto seleccionable y apto para imprimir.</p>

      {/* Página 01 — Your Brand Identity */}
      <section className="mx-auto flex h-[297mm] w-[210mm] max-w-full flex-col overflow-hidden bg-ivory p-[14mm] text-burgundy shadow-xl print:shadow-none" style={{ breakAfter: 'page' }}>
        <header className="flex items-center justify-between border-b border-champagne pb-4">
          <Seal tone="burgundy" />
          <span className="label text-burgundy/70">Your Brand Identity · 01</span>
        </header>
        <div className="mt-8">
          <p className="label text-burgundy/60">My CODE Brand Compass — Diagnóstico estratégico de marca personal</p>
          <h1 className="mt-2 font-serif text-[30pt] leading-tight">{r.name}</h1>
          <p className="text-[10pt] text-burgundy/70">{r.profession} · {date}</p>
        </div>
        <div className="mt-6 grid flex-1 grid-cols-2 items-center gap-6">
          <div className="mx-auto w-[62mm]"><CodeIndexGauge value={result.index} level={result.level.name} animate={false} /></div>
          <div className={`p-2 ${eco ? '' : 'bg-burgundy'}`}><BrandDNARadar scores={result.dimensions} priority={result.priority} animate={false} light={eco} /></div>
        </div>
        <table className="mt-4 w-full text-[10pt]">
          <tbody>
            {(['C', 'O', 'D', 'E'] as DimensionKey[]).map((k) => (
              <tr key={k} className="border-t border-champagne/60 align-top">
                <td className="w-10 py-2 font-serif text-[16pt] text-champagne">{k}</td>
                <td className="w-28 py-2 font-medium">{DIM_NAME[k]}</td>
                <td className="w-14 py-2 font-serif text-[13pt]">{fmt(result.dimensions[k])}</td>
                <td className="py-2 leading-snug text-burgundy/75">{report.interpretations[k]}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="mt-5 grid grid-cols-2 gap-6 border-t border-champagne pt-4 text-[10pt]">
          <div><p className="label text-burgundy/60">Fortaleza principal</p><p className="mt-1 font-serif text-[14pt]">{DIM_NAME[report.strength.dim]}</p><p className="mt-1 leading-snug text-burgundy/75">{report.strength.text}</p></div>
          <div><p className="label text-burgundy/60">Oportunidad estratégica</p><p className="mt-1 font-serif text-[14pt]">{DIM_NAME[report.opportunity.dim]}</p><p className="mt-1 leading-snug text-burgundy/75">{report.opportunity.text}</p></div>
        </div>
        <p className="mt-4 text-[7.5pt] text-burgundy/55">Autodiagnóstico estratégico orientativo, basado en las respuestas del participante. No constituye una certificación ni una evaluación científica. Metodología {result.methodologyVersion}.</p>
      </section>

      <div className="no-print h-8" />

      {/* Página 02 — Your Brand Roadmap */}
      <section className={`mx-auto flex h-[297mm] w-[210mm] max-w-full flex-col overflow-hidden p-[14mm] shadow-xl print:shadow-none ${p2}`}>
        <header className="flex items-center justify-between border-b border-champagne pb-4">
          <Seal tone={eco ? 'burgundy' : 'ivory'} />
          <span className="label opacity-70">Your Brand Roadmap · 02</span>
        </header>
        <div className="mt-7 grid grid-cols-[1fr_44mm] gap-6">
          <div>
            <p className="label text-champagne">Your Strategic Priority</p>
            <h2 className="mt-2 font-serif text-[22pt] leading-tight">{report.priority.headline}</h2>
            <p className="mt-2 text-[10pt] leading-snug opacity-80">{report.priority.benefit}</p>
          </div>
          <div className={eco ? 'rounded-full bg-burgundy' : ''}><BrandCompass priority={result.priority} intro={false} /></div>
        </div>
        <div className="mt-6 border-y border-champagne/60 py-4">
          <p className="label text-champagne">Propuesta preliminar de valor</p>
          <p className="mt-2 font-serif text-[15pt] leading-snug">{positioning}</p>
          <p className="mt-1 text-[8pt] opacity-60">Borrador editable, no una definición final.</p>
        </div>
        <div className="mt-5 grid grid-cols-2 gap-8 text-[10pt]">
          <div>
            <p className="label text-champagne">Tres acciones prioritarias</p>
            <ol className="mt-2 space-y-2">{report.actions.map((a, i) => <li key={a} className="flex gap-3 leading-snug"><span className="font-serif text-champagne">0{i + 1}</span>{a}</li>)}</ol>
          </div>
          <div>
            <p className="label text-champagne">Orgánico y pauta</p>
            <p className="mt-2 font-serif text-[14pt]">{report.growth.title}</p>
            <p className="mt-1 leading-snug opacity-80">{report.growth.why}</p>
            <p className="mt-3 label text-champagne">Canal recomendado</p>
            <p className="mt-1">{report.channel.main}</p>
          </div>
        </div>
        <div className="mt-5 flex-1 border-t border-champagne/60 pt-4 text-[9pt]">
          <p className="label text-champagne">Plan de 30 días</p>
          <div className="mt-2 grid grid-cols-4 gap-3">
            {report.plan.map((w) => (
              <div key={w.week} className="border-l border-champagne pl-3">
                <p className="font-serif text-[12pt]">0{w.week} · {w.name}</p>
                <ul className="mt-1 space-y-1 opacity-85">{w.tasks.map((t) => <li key={t.id} className="leading-snug">□ {t.task}</li>)}</ul>
              </div>
            ))}
          </div>
        </div>
        <footer className="mt-4 flex items-end justify-between border-t border-champagne pt-4 text-[9pt]">
          <div>
            <p className="font-serif text-[13pt]">¿Querés trabajar tu estrategia?</p>
            <p className="opacity-75">Solicitá una sesión estratégica con ANA CODE{site.whatsapp ? ` · WhatsApp +${site.whatsapp}` : ''} · Instagram @anacodepy</p>
          </div>
          <p className="text-[8pt] uppercase tracking-label text-champagne">{site.tagline}</p>
        </footer>
      </section>
    </div>
  );
}
