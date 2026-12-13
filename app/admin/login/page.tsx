import { redirect } from 'next/navigation';
import { currentAdmin, authConfigured } from '@/lib/server/auth';
import LoginForm from './LoginForm';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'ANA CODE Studio — Acceso', robots: { index: false, follow: false } };

export default async function Login() {
  if (await currentAdmin()) redirect('/admin');
  return (
    <main className="flex min-h-screen items-center justify-center bg-burgundy px-6 text-ivory">
      <div className="w-full max-w-sm">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/sello.png" alt="" className="mx-auto h-16 w-16" />
        <p className="label mt-6 text-center text-champagne">ANA CODE Studio · CODE Intelligence</p>
        <h1 className="mt-2 text-center font-serif text-3xl">Acceso privado</h1>
        {authConfigured() ? <LoginForm /> : (
          <p className="mt-8 border-l border-champagne pl-4 text-sm text-ivory/80">
            El acceso todavía no está configurado. Faltan las variables NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY y SUPABASE_SERVICE_ROLE_KEY en Vercel.
          </p>
        )}
      </div>
    </main>
  );
}
