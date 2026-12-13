'use client';
import { useState } from 'react';
import type { StoredResult } from '@/lib/client-store';
import { track } from '@/lib/client-store';
import { profileFor } from '@/lib/scoring';
import { site } from '@/lib/site';

/** Descarga directa del informe de dos páginas (PDF vectorial generado en el dispositivo). */
export function DownloadReportButton({ r, eco = false, className = 'btn-ghost', label = 'Descargar mi Brand Compass' }: { r: StoredResult; eco?: boolean; className?: string; label?: string }) {
  const [state, setState] = useState<'idle' | 'busy' | 'error'>('idle');
  const go = async () => {
    setState('busy');
    try {
      const { generateReportPdf, downloadBlob, reportFileName } = await import('./ReportPdf');
      const blob = await generateReportPdf({
        name: r.name, profession: r.profession, createdAt: r.createdAt, index: r.result.index, level: r.result.level.name,
        profile: profileFor(r.result.level.name)?.name, scores: r.result.dimensions, priority: r.result.priority, report: r.report,
        positioning: r.positioningEdited, eco, siteUrl: window.location.origin,
        contact: { instagram: site.instagramHandle, whatsapp: site.whatsapp || undefined, email: site.contactEmail || undefined },
      });
      downloadBlob(blob, reportFileName(r.name));
      track('report_downloaded', r.clientId);
      setState('idle');
    } catch (e) {
      console.error(e);
      setState('error');
    }
  };
  return (
    <span className="inline-flex flex-col items-center">
      <button type="button" onClick={go} disabled={state === 'busy'} className={className}>{state === 'busy' ? 'Generando PDF…' : label}</button>
      {state === 'error' && <span className="mt-2 text-xs text-raspberry" role="alert">No pudimos generar el PDF. Probá de nuevo o usá “Imprimir” desde la vista del informe.</span>}
    </span>
  );
}
