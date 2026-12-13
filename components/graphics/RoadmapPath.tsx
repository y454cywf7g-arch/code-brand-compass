'use client';
import { useEffect, useRef, useState } from 'react';

const D = 'M24 66 C 70 8, 104 14, 132 30 S 196 104, 236 76 S 304 22, 340 32';
const FALLBACK = [{ x: 24, y: 66 }, { x: 132, y: 30 }, { x: 236, y: 76 }, { x: 340, y: 32 }];
const T = [0, 0.33, 0.67, 1];

interface Props {
  active: number; // 0..3
  done?: boolean[];
  onSelect?: (i: number) => void;
  labels?: string[];
}

/** Ruta curva de 4 estaciones: se dibuja hasta la estación activa, un punto de luz la recorre y cada estación es un botón. */
export function RoadmapPath({ active, done = [], onSelect, labels = [] }: Props) {
  const ref = useRef<SVGPathElement>(null);
  const [pts, setPts] = useState(FALLBACK);
  const [len, setLen] = useState(400);
  useEffect(() => {
    const p = ref.current; if (!p) return;
    const L = p.getTotalLength(); setLen(L);
    setPts(T.map((t) => { const q = p.getPointAtLength(L * t); return { x: q.x, y: q.y }; }));
  }, []);
  return (
    <svg viewBox="0 0 364 110" className="w-full overflow-visible" role="group" aria-label="Brand Roadmap de 4 semanas">
      <path ref={ref} d={D} fill="none" stroke="#C5A16B" strokeOpacity="0.35" strokeWidth="1.2" strokeDasharray="4 6" />
      <path d={D} fill="none" stroke="#C5A16B" strokeWidth="2" strokeLinecap="round"
        style={{ strokeDasharray: len, strokeDashoffset: len * (1 - T[active]), transition: 'stroke-dashoffset 1.2s cubic-bezier(.4,.1,.2,1)' }} />
      <circle r="3.2" fill="#F0DDB0" className="roadmap-spark">
        <animateMotion dur="5s" repeatCount="indefinite" path={D} />
      </circle>
      {pts.map((p, i) => {
        const on = i === active; const reached = i <= active || done[i];
        return (
          <g key={i} role="button" tabIndex={0} aria-pressed={on} aria-label={`Semana ${i + 1}${labels[i] ? `: ${labels[i]}` : ''}`}
            onClick={() => onSelect?.(i)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelect?.(i); } }}
            className="cursor-pointer outline-none [&:focus-visible>circle:nth-child(2)]:stroke-[#F2EAE1]">
            {on && <circle cx={p.x} cy={p.y} r="15" fill="none" stroke="#C5A16B" className="roadmap-pulse" style={{ transformOrigin: `${p.x}px ${p.y}px` }} />}
            <circle cx={p.x} cy={p.y} r={on ? 15 : 12.5} fill={on || done[i] ? '#C5A16B' : '#490E17'} stroke="#C5A16B" strokeWidth="1.3" style={{ transition: 'r .4s, fill .4s' }} />
            <text x={p.x} y={p.y} dy="0.36em" textAnchor="middle" fontFamily="var(--font-serif)" fontSize={on ? 14 : 12.5} fill={on || done[i] ? '#490E17' : reached ? '#F2EAE1' : '#F2EAE1aa'} style={{ pointerEvents: 'none' }}>0{i + 1}</text>
            <circle cx={p.x} cy={p.y} r="22" fill="transparent" />
          </g>
        );
      })}
    </svg>
  );
}
