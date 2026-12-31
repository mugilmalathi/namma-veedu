'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Mascot } from '@/components/Mascot';
import { PhoneShell, Steam, useToast } from '@/components/ui';
import { get } from '@/lib/api';
import { DEV_MODE, isSupabaseConfigured, supabase } from '@/lib/supabase';
import type { MeResponse } from '@/lib/types';

/**
 * Launch decision (2026-12-31): Google Auth only, fully free.
 * Phone OTP was removed so there is no SMS provider or per-OTP cost.
 * To add phone OTP later: re-add a phone step here calling
 * supabase().auth.signInWithOtp({ phone }) + verifyOtp, enable the Phone
 * provider in Supabase with an SMS provider (e.g. MSG91), and keep the
 * routeAfterLogin flow below unchanged — the API already accepts any
 * Supabase JWT and the users table already has a nullable phone column.
 */

/** After login: existing members go to profile/home select, never Create/Join. */
async function routeAfterLogin(router: ReturnType<typeof useRouter>) {
  try {
    const me = await get<MeResponse>('/users/me');
    router.replace(me.homes.length > 0 ? '/onboarding?mode=select' : '/onboarding');
  } catch {
    router.replace('/onboarding');
  }
}

export default function LoginPage() {
  const router = useRouter();
  const toast = useToast();
  const [busy, setBusy] = useState(false);

  async function google() {
    setBusy(true);
    try {
      if (DEV_MODE) {
        window.localStorage.setItem(
          'nv-dev-user-id',
          '11111111-1111-4111-a111-111111111111',
        );
        await routeAfterLogin(router);
        return;
      }
      const { error } = await supabase().auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: `${window.location.origin}/auth/callback` },
      });
      if (error) throw error;
    } catch (e) {
      toast.show(e instanceof Error ? e.message : 'Google login failed');
      setBusy(false);
    }
  }

  return (
    <PhoneShell>
      {toast.node}
      <main className="relative flex min-h-dvh flex-col overflow-hidden px-6 pb-10 pt-10">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-[36px] font-black leading-tight">Welcome back</h1>
            <div className="heading-underline" />
            <p className="mt-3 font-bold text-muted">Log in to your home</p>
          </div>
          <Mascot size={68} wave />
        </div>

        <div className="relative mx-auto mt-12 flex h-44 w-44 items-center justify-center rounded-full bg-peach/70">
          <span className="text-7xl" aria-hidden>🍽</span>
          <Steam className="bottom-28 left-1/2 -translate-x-1/2 scale-125" />
          <span className="nv-sparkle-dot absolute right-4 top-5 text-[#F2C14E]" aria-hidden>✦</span>
          <span className="nv-sparkle-dot absolute left-5 top-9 text-sm text-white" style={{ animationDelay: '.7s' }} aria-hidden>✦</span>
        </div>
        <p className="mt-6 text-center text-lg font-black">Innaiku enna saapadu?</p>
        <p className="mt-1 text-center font-bold text-muted">
          One tap with your Google account.<br />No password, no OTP.
        </p>

        {!isSupabaseConfigured && !DEV_MODE && (
          <p className="mt-6 rounded-2xl bg-peach px-4 py-3 text-sm font-bold text-[#8A4B12]">
            Supabase is not configured yet. Add your project keys in
            apps/web/.env.local (see README), or enable AUTH_DEV_MODE for local testing.
          </p>
        )}

        <button onClick={google} disabled={busy}
          className="mt-10 flex h-[58px] items-center justify-center gap-3 rounded-full border border-[#E7DCC8] bg-white text-[17px] font-black shadow-card transition active:scale-[.97] disabled:opacity-60">
          <svg width="22" height="22" viewBox="0 0 48 48" aria-hidden>
            <path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 8 3l5.7-5.7C34.3 6.1 29.3 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.6-.4-3.9z"/>
            <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 8 3l5.7-5.7C34.3 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/>
            <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/>
            <path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C36.9 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.9z"/>
          </svg>
          {busy ? 'Opening Google…' : 'Continue with Google'}
        </button>

        <p className="mt-auto pt-10 text-center text-[13px] font-bold text-muted">
          By continuing you agree to our Terms &amp; Privacy Policy.
        </p>
        <div className="pointer-events-none absolute -bottom-24 -left-24 h-64 w-64 rounded-full bg-lavender/50" aria-hidden />
        <div className="pointer-events-none absolute -bottom-28 -right-20 h-64 w-64 rounded-full bg-sage/50" aria-hidden />
      </main>
    </PhoneShell>
  );
}
