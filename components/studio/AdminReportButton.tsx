'use client';
import { useState } from 'react';
import type { DimensionKey } from '@/lib/methodology';
import type { Report } from '@/lib/recommendations';
import { profileFor } from '@/lib/scoring';
import { site } from '@/lib/site';

/** Descarga el informe con los mismos resultados guardados (misma versión que vio el participante). */
export function AdminReportButton(p: { name: string; profession: string; createdAt: string; report: Report; scores: Record<DimensionKey, number>; index: number; level: string; priority: DimensionKey }) {
  const [busy, setBusy] = useState(false);
  if (!p.report?.plan) return null;
  return (
    <button className="border border-burgundy px-3 py-1.5 text-sm hover:bg-burgundy hover:text-ivory" disabled={busy} onClick={async () => {
      setBusy(true);
      const { generateReportPdf, downloadBlob, reportFileName } = await import('@/components/report/ReportPdf');
      const blob = await generateReportPdf({ ...p, profile: profileFor(p.level)?.name, siteUrl: window.location.origin, contact: { instagram: site.instagramHandle, whatsapp: site.whatsapp || undefined, email: site.contactEmail || undefined } });
      downloadBlob(blob, reportFileName(p.name));
      setBusy(false);
    }}>{busy ? 'Generando…' : 'Descargar informe PDF'}</button>
  );
}
