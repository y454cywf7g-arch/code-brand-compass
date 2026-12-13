'use client';
import { useEffect } from 'react';
import { flushQueue } from '@/lib/client-store';

/** Reintenta en segundo plano los diagnósticos que todavía no confirmó el servidor. */
export function SyncAgent() {
  useEffect(() => {
    flushQueue();
    const on = () => flushQueue();
    window.addEventListener('online', on);
    document.addEventListener('visibilitychange', on);
    return () => { window.removeEventListener('online', on); document.removeEventListener('visibilitychange', on); };
  }, []);
  return null;
}
