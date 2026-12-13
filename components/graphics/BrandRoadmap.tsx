'use client';
import { useState } from 'react';
import { color, font } from '@/lib/tokens';
import type { PlanWeek } from '@/lib/recommendations';
import { RoadmapPath } from './RoadmapPath';

interface Props {
  plan: PlanWeek[];
  completed: Record<string, boolean>;
  onToggle?: (taskId: string) => void;
  /** Versión estática para impresión/PDF: todo abierto, sin interacción. */
  static?: boolean;
}

/** Ruta de 30 días: línea curva discontinua con cuatro estaciones. */
export function BrandRoadmap({ plan, completed, onToggle, static: isStatic }: Props) {
  const [open, setOpen] = useState<number | null>(isStatic ? null : 1);
  const total = plan.reduce((n, w) => n + w.tasks.length, 0);
  const done = plan.reduce((n, w) => n + w.tasks.filter((t) => completed[t.id]).length, 0);
  const firstOpen = (plan.findIndex((w) => !w.tasks.every((t) => completed[t.id])) + 1) || 4;
  const pts = [{ x: 30, y: 60 }, { x: 130, y: 25 }, { x: 230, y: 70 }, { x: 330, y: 30 }];
  return (
    <div style={{ fontFamily: font.sans }}>
      {isStatic ? (
        <svg viewBox="0 0 360 100" aria-hidden className="w-full">
          <path d="M30 60 C 70 10, 100 15, 130 25 S 190 90, 230 70 S 300 20, 330 30" fill="none" stroke={color.champagne} strokeWidth="1.4" strokeDasharray="5 6" />
          {pts.map((p, i) => {
            const w = plan[i]; const wdone = w.tasks.every((t) => completed[t.id]);
            return (
              <g key={i}>
                <circle cx={p.x} cy={p.y} r="14" fill={wdone ? color.champagne : color.burgundy} stroke={color.champagne} strokeWidth="1.2" />
                <text x={p.x} y={p.y + 5} textAnchor="middle" fontFamily={font.serif} fontSize="15" fill={wdone ? color.burgundy : color.ivory}>{i + 1}</text>
              </g>
            );
          })}
        </svg>
      ) : (
        <RoadmapPath active={Math.max(0, (open ?? firstOpen) - 1)} done={plan.map((w) => w.tasks.every((t) => completed[t.id]))}
          onSelect={(i) => setOpen(i + 1)} labels={plan.map((w) => w.name)} />
      )}
      <p className="mb-4 mt-2 text-xs uppercase tracking-label text-ivory/70">{done} de {total} tareas completadas</p>
      <ol className="divide-y divide-champagne/30 border-y border-champagne/30">
        {plan.map((w) => {
          const isOpen = isStatic || open === w.week;
          const wDone = w.tasks.filter((t) => completed[t.id]).length;
          return (
            <li key={w.week}>
              <button type="button" disabled={isStatic} onClick={() => setOpen(isOpen ? null : w.week)} aria-expanded={isOpen}
                className="flex w-full items-baseline justify-between gap-4 py-4 text-left">
                <span className="flex items-baseline gap-4">
                  <span className="font-serif text-2xl text-champagne">0{w.week}</span>
                  <span>
                    <span className="block text-[11px] uppercase tracking-label text-ivory/60">Semana {w.week}</span>
                    <span className="font-serif text-xl text-ivory">{w.name}</span>
                  </span>
                </span>
                <span className="text-xs text-ivory/60">{wDone}/{w.tasks.length}{!isStatic && <span className="ml-3 text-champagne">{isOpen ? '−' : '+'}</span>}</span>
              </button>
              {isOpen && (
                <div className="pb-5 pl-11">
                  <p className="mb-4 text-sm text-ivory/75">{w.objective}</p>
                  <ul className="space-y-4">
                    {w.tasks.map((t) => (
                      <li key={t.id} className="flex gap-3">
                        <input id={t.id} type="checkbox" checked={!!completed[t.id]} disabled={isStatic} onChange={() => onToggle?.(t.id)}
                          className="mt-1 h-4 w-4 shrink-0 appearance-none rounded-none border border-champagne checked:bg-champagne" />
                        <label htmlFor={t.id} className="text-sm leading-relaxed text-ivory">
                          <span className="block text-[11px] uppercase tracking-label text-champagne">{t.objective}</span>
                          {t.task}
                          <span className="mt-1 block text-xs text-ivory/60">Resultado esperado: {t.expected} · Indicador: {t.indicator}</span>
                        </label>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
