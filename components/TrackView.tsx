'use client';
import { useEffect } from 'react';
import { track, type TrackName } from '@/lib/client-store';

export function TrackView({ name, event }: { name: TrackName; event?: string }) {
  useEffect(() => {
    try { if (event) sessionStorage.setItem('codeindex:source', JSON.stringify({ event })); } catch { /* ignore */ }
    track(name);
  }, [name, event]);
  return null;
}
