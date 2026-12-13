'use client';
import type { ScoreResult } from './scoring';
import type { Report } from './recommendations';

export type SyncState = 'saved' | 'pending' | 'failed';

export interface StoredResult {
  clientId: string;
  createdAt: string;
  name: string;
  profession: string;
  sector?: string;
  goal?: string;
  stage?: string;
  result: ScoreResult;
  report: Report;
  answers: Record<string, number>;
  completed: Record<string, boolean>;
  sync: SyncState;
  serverId?: string;
  positioningEdited?: string;
}

const RESULT_KEY = 'codeindex:result';
const QUEUE_KEY = 'codeindex:queue:v2';
const listeners = new Set<() => void>();
export const onSyncChange = (fn: () => void) => { listeners.add(fn); return () => { listeners.delete(fn); }; };
const notify = () => listeners.forEach((f) => f());

export function uuid() {
  const c: Crypto | undefined = typeof crypto !== 'undefined' ? crypto : undefined;
  if (c && typeof c.randomUUID === 'function') return c.randomUUID();
  const b = new Uint8Array(16);
  if (c && typeof c.getRandomValues === 'function') c.getRandomValues(b);
  else for (let i = 0; i < 16; i++) b[i] = Math.floor(Math.random() * 256);
  b[6] = (b[6] & 0x0f) | 0x40; b[8] = (b[8] & 0x3f) | 0x80;
  const h = [...b].map((x) => x.toString(16).padStart(2, '0')).join('');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

export function saveResult(r: StoredResult) {
  try { localStorage.setItem(RESULT_KEY, JSON.stringify(r)); } catch { /* sin almacenamiento */ }
}
export function loadResult(): StoredResult | null {
  try {
    const raw = localStorage.getItem(RESULT_KEY);
    if (!raw) return null;
    const r = JSON.parse(raw);
    if (Date.now() - new Date(r.createdAt).getTime() > 14 * 864e5 && r.sync === 'saved') { localStorage.removeItem(RESULT_KEY); return null; }
    if (!r.sync) r.sync = r.synced ? 'saved' : 'pending'; // compatibilidad con la versión anterior
    return r;
  } catch { return null; }
}
function markResult(clientId: string, patch: Partial<StoredResult>) {
  const r = loadResult();
  if (r && r.clientId === clientId) saveResult({ ...r, ...patch });
  notify();
}

// ───── Cola durable: nada se descarta hasta que el servidor confirma el guardado ─────
function readQueue(): any[] { try { return JSON.parse(localStorage.getItem(QUEUE_KEY) ?? '[]'); } catch { return []; } }
function writeQueue(q: any[]) { try { localStorage.setItem(QUEUE_KEY, JSON.stringify(q)); } catch { /* ignore */ } }
function enqueue(p: any) { const q = readQueue().filter((x) => x.clientId !== p.clientId); q.push(p); writeQueue(q); }
function dequeue(clientId: string) { writeQueue(readQueue().filter((x) => x.clientId !== clientId)); }
export const pendingCount = () => readQueue().length;

const inflight = new Set<string>();

/**
 * Envía un diagnóstico y espera la confirmación del servidor.
 * - 200 con id: guardado íntegro (transacción completa) → 'saved'.
 * - Red caída, timeout, 5xx, 503 (backend sin configurar), 429: queda en cola → 'pending'.
 * - 400: datos rechazados de forma permanente → 'failed' (se conserva localmente).
 */
export async function submitAssessment(payload: any, timeoutMs = 15000): Promise<SyncState> {
  enqueue(payload); // primero se persiste localmente: si el navegador se cierra, no se pierde
  if (inflight.has(payload.clientId)) return 'pending';
  inflight.add(payload.clientId);
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch('/api/assessments', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload), signal: ctrl.signal,
    });
    const json = await res.json().catch(() => ({}));
    if (res.ok && json.ok && (json.id || json.duplicate)) {
      dequeue(payload.clientId);
      markResult(payload.clientId, { sync: 'saved', serverId: json.id ?? undefined });
      return 'saved';
    }
    if (res.status === 400 && json.retry !== true) {
      dequeue(payload.clientId);
      markResult(payload.clientId, { sync: 'failed' });
      return 'failed';
    }
    markResult(payload.clientId, { sync: 'pending' });
    return 'pending';
  } catch {
    markResult(payload.clientId, { sync: 'pending' });
    return 'pending';
  } finally {
    clearTimeout(t);
    inflight.delete(payload.clientId);
  }
}

let backoff = 3000;
let timer: ReturnType<typeof setTimeout> | null = null;
/** Reintenta todo lo pendiente; se reprograma con espera creciente mientras quede algo en cola. */
export async function flushQueue() {
  if (timer) { clearTimeout(timer); timer = null; }
  const q = readQueue();
  if (!q.length) { backoff = 3000; return; }
  let allSaved = true;
  for (const p of q) { const st = await submitAssessment(p); if (st === 'pending') allSaved = false; }
  if (!allSaved) { timer = setTimeout(flushQueue, backoff); backoff = Math.min(backoff * 2, 60000); }
  else backoff = 3000;
}

export type TrackName = 'landing_view' | 'assessment_started' | 'registration_completed' | 'result_viewed' | 'report_downloaded'
  | 'roadmap_opened' | 'roadmap_task_completed' | 'consultation_requested';

/** Analítica propia y señales explícitas (pedido de asesoría, descarga). Nunca bloquea ni rompe la experiencia. */
export function track(name: TrackName, clientId?: string) {
  let event: string | undefined;
  try { event = JSON.parse(sessionStorage.getItem('codeindex:source') ?? '{}').event; } catch { /* ignore */ }
  const body = JSON.stringify({ name, clientId, event });
  try {
    if (navigator.sendBeacon) navigator.sendBeacon('/api/track', new Blob([body], { type: 'application/json' }));
    else fetch('/api/track', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body, keepalive: true }).catch(() => {});
  } catch { /* ignore */ }
}

/** Borra los datos del diagnóstico guardados en este dispositivo (dispositivos compartidos). */
export function clearLocalData() {
  try {
    localStorage.removeItem(RESULT_KEY);
    Object.keys(localStorage).filter((k) => k.startsWith('codeindex:draft')).forEach((k) => localStorage.removeItem(k));
    sessionStorage.removeItem('codeindex:source');
  } catch { /* ignore */ }
}
