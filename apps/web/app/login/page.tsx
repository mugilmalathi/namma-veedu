'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Mascot } from '@/components/Mascot';
import { PhoneShell, Steam, useToast } from '@/components/ui';
import { get } from '@/lib/api';
import { DEV_MODE, isSupabaseConfigured, supabase } from '@/lib/supabase';
import type { MeResponse } from '@/lib/types';

/**
 * Login (updated 2027-01-01): email OTP is the primary route because Google
 * SSO was not completing for the first user. Supabase built-in email sends
 * the code for free (rate-limited on the free tier). Google stays as a
 * secondary option. The API accepts any Supabase JWT, so email-OTP sessions
 * work with the existing guard unchanged.
 * IMPORTANT: the Supabase "Magic Link" email template must include
 * {{ .Token }} so the email contains the 6-digit code, not only a link.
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
  const [step, setStep] = useState<'email' | 'code'>('email');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [resendIn, setResendIn] = useState(0);

  useEffect(() => {
    if (resendIn <= 0) return;
    const t = window.setTimeout(() => setResendIn((s) => s - 1), 1000);
    return () => window.clearTimeout(t);
  }, [resendIn]);

  async function sendOtp() {
    const clean = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) {
      toast.show('Enter a valid email address');
      return;
    }
    setBusy(true);
    try {
      if (!DEV_MODE) {
        const { error } = await supabase().auth.signInWithOtp({
          email: clean,
          options: {
            shouldCreateUser: true,
            // So the magic-link in the same email also lands on our auth
            // callback (which routes into the app), not the site root.
            emailRedirectTo: `${window.location.origin}/auth/callback`,
          },
        });
        if (error) throw error;
      }
      setEmail(clean);
      setCode('');
      setStep('code');
      setResendIn(30);
      toast.show('OTP sent! Check your email 📩');
    } catch (e) {
      toast.show(e instanceof Error ? e.message : 'Could not send OTP. Try again.');
    } finally {
      setBusy(false);
    }
  }

  async function verifyOtp() {
    if (code.trim().length < 6) {
      toast.show('Enter the 6-digit code from your email');
      return;
    }
    setBusy(true);
    try {
      if (DEV_MODE) {
        window.localStorage.setItem(
          'nv-dev-user-id',
          '11111111-1111-4111-a111-111111111111',
        );
      } else {
        const { error } = await supabase().auth.verifyOtp({
          email,
          token: code.trim(),
          type: 'email',
        });
        if (error) throw error;
      }
      await routeAfterLogin(router);
    } catch (e) {
      toast.show(
        e instanceof Error && /expired|invalid/i.test(e.message)
          ? 'Wrong or expired code. Check and try again.'
          : e instanceof Error
            ? e.message
            : 'Login failed. Try again.',
      );
      setBusy(false);
    }
  }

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

        <div className="relative mx-auto mt-10 flex h-36 w-36 items-center justify-center rounded-full bg-peach/70">
          <span className="text-6xl" aria-hidden>🍽</span>
          <Steam className="bottom-24 left-1/2 -translate-x-1/2 scale-125" />
          <span className="nv-sparkle-dot absolute right-4 top-5 text-[#F2C14E]" aria-hidden>✦</span>
          <span className="nv-sparkle-dot absolute left-5 top-9 text-sm text-white" style={{ animationDelay: '.7s' }} aria-hidden>✦</span>
        </div>
        <p className="mt-5 text-center text-lg font-black">Innaiku enna saapadu?</p>
        <p className="mt-1 text-center font-bold text-muted">
          {step === 'email'
            ? <>Enter your email, we will send a code.<br />No password needed.</>
            : <>Code sent to <span className="text-charcoal">{email}</span>.<br />Enter the 6-digit code below.</>}
        </p>

        {!isSupabaseConfigured && !DEV_MODE && (
          <p className="mt-6 rounded-2xl bg-peach px-4 py-3 text-sm font-bold text-[#8A4B12]">
            Supabase is not configured yet. Add your project keys in
            apps/web/.env.local (see README), or enable AUTH_DEV_MODE for local testing.
          </p>
        )}

        {step === 'email' ? (
          <div className="mt-8">
            <label className="mb-2 block text-sm font-black" htmlFor="nv-email">Email</label>
            <input
              id="nv-email"
              className="input h-[56px] text-[16px]"
              type="email"
              inputMode="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') void sendOtp(); }}
            />
            <button onClick={sendOtp} disabled={busy}
              className="btn-primary mt-4 flex h-[58px] w-full items-center justify-center text-[17px] disabled:opacity-60">
              <span className="nv-shine" aria-hidden />
              {busy ? 'Sending code…' : 'Send OTP'}
            </button>
          </div>
        ) : (
          <div className="mt-8">
            <label className="mb-2 block text-sm font-black" htmlFor="nv-code">6-digit code</label>
            <input
              id="nv-code"
              className="input h-[60px] text-center text-[26px] font-black tracking-[0.45em]"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              placeholder="••••••"
              maxLength={6}
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
              onKeyDown={(e) => { if (e.key === 'Enter') void verifyOtp(); }}
            />
            <button onClick={verifyOtp} disabled={busy}
              className="btn-primary mt-4 flex h-[58px] w-full items-center justify-center text-[17px] disabled:opacity-60">
              <span className="nv-shine" aria-hidden />
              {busy ? 'Checking…' : 'Verify & Enter'}
            </button>
            <div className="mt-4 flex items-center justify-between text-sm font-bold">
              <button className="text-indigo" onClick={() => { setStep('email'); setCode(''); }}>
                ← Change email
              </button>
              <button
                className={resendIn > 0 ? 'text-muted' : 'text-indigo'}
                disabled={resendIn > 0 || busy}
                onClick={sendOtp}
              >
                {resendIn > 0 ? `Resend in ${resendIn}s` : 'Resend code'}
              </button>
            </div>
          </div>
        )}

        <div className="mt-8 flex items-center gap-3" aria-hidden>
          <span className="h-px flex-1 bg-[#E7DCC8]" />
          <span className="text-[13px] font-black text-muted">or</span>
          <span className="h-px flex-1 bg-[#E7DCC8]" />
        </div>

        <button onClick={google} disabled={busy}
          className="mt-5 flex h-[54px] items-center justify-center gap-3 rounded-full border border-[#E7DCC8] bg-white text-[16px] font-black shadow-card transition active:scale-[.97] disabled:opacity-60">
          <svg width="21" height="21" viewBox="0 0 48 48" aria-hidden>
            <path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 8 3l5.7-5.7C34.3 6.1 29.3 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.6-.4-3.9z"/>
            <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 8 3l5.7-5.7C34.3 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/>
            <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/>
            <path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C36.9 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.9z"/>
          </svg>
          Continue with Google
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
