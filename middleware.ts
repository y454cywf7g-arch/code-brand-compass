import { PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_KEY } from '@/lib/env';
import { NextResponse, type NextRequest } from 'next/server';
import { createServerClient } from '@supabase/ssr';

/** Mantiene viva la sesión de ANA CODE Studio (refresca cookies de Supabase Auth). */
export async function middleware(req: NextRequest) {
  let res = NextResponse.next({ request: req });
  const url = PUBLIC_SUPABASE_URL, key = PUBLIC_SUPABASE_KEY;
  if (!url || !key) return res;
  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => req.cookies.getAll(),
      setAll: (list) => {
        list.forEach(({ name, value }) => req.cookies.set(name, value));
        res = NextResponse.next({ request: req });
        list.forEach(({ name, value, options }) => res.cookies.set(name, value, options));
      },
    },
  });
  await supabase.auth.getUser();
  res.headers.set('X-Robots-Tag', 'noindex, nofollow');
  return res;
}

export const config = { matcher: ['/admin/:path*'] };
