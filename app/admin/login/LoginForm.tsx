'use client';
import { useState } from 'react';
import { createBrowserClient } from '@supabase/ssr';
import { PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_KEY } from '@/lib/env';

export default function LoginForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true); setError('');
    const supabase = createBrowserClient(PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_KEY);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) { setError('Correo o contraseña incorrectos.'); setBusy(false); return; }
    window.location.href = '/admin';
  };
  return (
    <form onSubmit={submit} className="mt-8 space-y-5">
      <label className="block"><span className="label text-ivory/70">Correo</span>
        <input type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1 w-full border-0 border-b border-champagne/50 bg-transparent px-0 py-3 text-ivory focus:border-champagne focus:outline-none focus:ring-0" /></label>
      <label className="block"><span className="label text-ivory/70">Contraseña</span>
        <input type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} className="mt-1 w-full border-0 border-b border-champagne/50 bg-transparent px-0 py-3 text-ivory focus:border-champagne focus:outline-none focus:ring-0" /></label>
      {error && <p className="text-sm text-blush" role="alert">{error}</p>}
      <button type="submit" disabled={busy} className="btn-primary w-full">{busy ? 'Ingresando…' : 'Ingresar'}</button>
      <p className="text-center text-xs text-ivory/50">Solo cuentas autorizadas como administradoras.</p>
    </form>
  );
}
