'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Mascot } from '@/components/Mascot';
import { PhoneShell } from '@/components/ui';
import { get } from '@/lib/api';
import { supabase } from '@/lib/supabase';
import type { MeResponse } from '@/lib/types';

/**
 * Auth callback for every sign-in route:
 * - Google OAuth returns ?code=... (PKCE) or hash tokens (implicit).
 * - Email magic link returns ?token_hash=...&type=... or hash tokens.
 * Establish the session whichever way it arrived, then route like the
 * login page does: existing homes -> profile/home select, else onboarding.
 */
export default function AuthCallbackPage() {
  const router = useRouter();
  useEffect(() => {
    (async () => {
      const auth = supabase().auth;
      const params = new URLSearchParams(window.location.search);
      const hash = new URLSearchParams(window.location.hash.replace(/^#/, ''));

      try {
        const code = params.get('code');
        const tokenHash = params.get('token_hash');
        const type = params.get('type');

        if (code) {
          const { error } = await auth.exchangeCodeForSession(code);
          if (error) throw error;
        } else if (tokenHash && type) {
          const { error } = await auth.verifyOtp({
            token_hash: tokenHash,
            // Supabase sends type=magiclink / signup / email etc.
            type: type as 'magiclink',
          });
          if (error) throw error;
        }
        // Hash-token (implicit) returns are parsed by supabase-js itself
        // (detectSessionInUrl); getSession waits for that to settle.
        let { data } = await auth.getSession();
        if (!data.session && (hash.get('access_token') || params.get('error'))) {
          // Give the URL-session detection a brief moment, then re-check.
          await new Promise((r) => setTimeout(r, 400));
          ({ data } = await auth.getSession());
        }
        if (!data.session) {
          router.replace('/login');
          return;
        }
      } catch {
        router.replace('/login');
        return;
      }

      try {
        const me = await get<MeResponse>('/users/me');
        router.replace(me.homes.length > 0 ? '/onboarding?mode=select' : '/onboarding');
      } catch {
        // Signed in but profile lookup failed (e.g. API waking up):
        // onboarding will retry rather than bouncing back to login.
        router.replace('/onboarding');
      }
    })();
  }, [router]);

  return (
    <PhoneShell>
      <main className="flex min-h-dvh flex-col items-center justify-center gap-4 px-6 text-center" role="status" aria-live="polite">
        <div className="nv-bob"><Mascot size={104} wave /></div>
        <div className="nv-loading-spinner" aria-hidden />
        <p className="animate-pulse text-lg font-black">Loading your home…</p>
        <div className="flex gap-1.5" aria-hidden>
          {[0, 1, 2].map((i) => (
            <span key={i} className="h-2 w-2 animate-bounce rounded-full bg-indigo/60"
              style={{ animationDelay: `${i * 160}ms` }} />
          ))}
        </div>
      </main>
    </PhoneShell>
  );
}
