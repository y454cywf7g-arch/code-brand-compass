'use client';
import { useId } from 'react';

/** Contorno irregular de lacre, determinístico para que servidor y cliente coincidan. */
function blobPath(seed: number) {
  const n = 22;
  const pts = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    const r = 45 + 2.4 * Math.sin(i * 2.3 + seed) + 1.6 * Math.cos(i * 4.1 + seed * 0.7);
    return [50 + r * Math.cos(a), 50 + r * Math.sin(a)];
  });
  const mid = (p: number[], q: number[]) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  let d = `M${mid(pts[n - 1], pts[0]).map((v) => v.toFixed(2)).join(' ')}`;
  pts.forEach((p, i) => {
    const m = mid(p, pts[(i + 1) % n]);
    d += ` Q${p[0].toFixed(2)} ${p[1].toFixed(2)} ${m[0].toFixed(2)} ${m[1].toFixed(2)}`;
  });
  return d + 'Z';
}

interface Props {
  letter: string;
  size?: number;
  /** Brillo y respiración continuos después del estampado. */
  loop?: boolean;
  className?: string;
}

/** Letra del Método CODE estampada en un sello de lacre burgundy con relieve dorado. */
export function WaxLetter({ letter, size = 160, loop = true, className = '' }: Props) {
  const id = useId().replace(/:/g, '');
  const seed = letter.charCodeAt(0);
  const path = blobPath(seed);
  return (
    <span className={`relative inline-block ${loop ? 'wax-breathe' : ''} ${className}`} style={{ width: size, height: size }} aria-label={`Dimensión ${letter}`} role="img">
      <span className="wax-stamp block h-full w-full">
        <svg viewBox="0 0 100 100" className="h-full w-full overflow-visible" aria-hidden>
          <defs>
            <radialGradient id={`w${id}`} cx="38%" cy="32%" r="75%">
              <stop offset="0%" stopColor="#9a2c3d" />
              <stop offset="45%" stopColor="#62142a" />
              <stop offset="100%" stopColor="#2a0710" />
            </radialGradient>
            <radialGradient id={`p${id}`} cx="58%" cy="62%" r="70%">
              <stop offset="0%" stopColor="#6e1a2c" />
              <stop offset="100%" stopColor="#3a0a15" />
            </radialGradient>
            <linearGradient id={`g${id}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#F0DDB0" />
              <stop offset="55%" stopColor="#C5A16B" />
              <stop offset="100%" stopColor="#8E6A36" />
            </linearGradient>
            <linearGradient id={`s${id}`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#fff" stopOpacity="0" />
              <stop offset="50%" stopColor="#fff" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#fff" stopOpacity="0" />
            </linearGradient>
            <clipPath id={`c${id}`}><path d={path} /></clipPath>
            <filter id={`f${id}`} x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="0.8" stdDeviation="0.5" floodColor="#1a0308" floodOpacity="0.75" />
            </filter>
            <filter id={`o${id}`} x="-30%" y="-30%" width="160%" height="160%">
              <feDropShadow dx="0" dy="3" stdDeviation="3" floodColor="#1a0308" floodOpacity="0.45" />
            </filter>
          </defs>
          <path d={path} fill={`url(#w${id})`} filter={`url(#o${id})`} />
          <circle cx="50" cy="50" r="34" fill={`url(#p${id})`} />
          <circle cx="50" cy="50" r="34" fill="none" stroke="#2a0710" strokeOpacity="0.6" strokeWidth="1.2" />
          <circle cx="50" cy="50" r="30" fill="none" stroke={`url(#g${id})`} strokeWidth="0.9" />
          <circle cx="50" cy="50" r="32" fill="none" stroke="#C5A16B" strokeOpacity="0.45" strokeWidth="0.5" strokeDasharray="0.6 1.6" />
          <text x="50" y="50" dy="0.35em" textAnchor="middle" fontFamily="var(--font-serif), 'DM Serif Display', serif" fontSize="38" fill={`url(#g${id})`} filter={`url(#f${id})`}>{letter}</text>
          <ellipse cx="34" cy="27" rx="16" ry="7" fill="#fff" opacity="0.09" transform="rotate(-28 34 27)" />
          <g clipPath={`url(#c${id})`}>
            <rect className={loop ? 'wax-shine' : undefined} x="-60" y="-10" width="40" height="120" fill={`url(#s${id})`} transform="rotate(18 50 50)" opacity={loop ? 1 : 0} />
          </g>
        </svg>
      </span>
    </span>
  );
}
