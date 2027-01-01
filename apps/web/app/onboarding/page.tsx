'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import { Avatar, AVATAR_KEYS } from '@/components/Avatar';
import { Mascot } from '@/components/Mascot';
import { PhoneShell, useToast } from '@/components/ui';
import { get, post } from '@/lib/api';
import type { MeResponse } from '@/lib/types';

type Step = 'select' | 'choose' | 'create' | 'join' | 'invite' | 'done';

function LoadingHome() {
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

function OnboardingInner() {
  const router = useRouter();
  const params = useSearchParams();
  const toast = useToast();
  const [me, setMe] = useState<MeResponse | null>(null);
  // Until /users/me resolves we don't know whether this user already has a
  // home, so show only the loading screen — never flash choose/create/join.
  const [loading, setLoading] = useState(true);
  const [step, setStep] = useState<Step>('choose');
  const [homeName, setHomeName] = useState('');
  const [yourName, setYourName] = useState('');
  const [avatarKey, setAvatarKey] = useState('woman-1');
  const [code, setCode] = useState(params.get('code') ?? '');
  const [inviteCode, setInviteCode] = useState('');
  const [preview, setPreview] = useState<{ homeName: string; adminName: string } | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    get<MeResponse>('/users/me')
      .then((res) => {
        setMe(res);
        setYourName(res.profile.name ?? '');
        if (res.homes.length > 0) setStep('select');
        else if (params.get('code')) setStep('join');
      })
      .catch((e) => {
        // Stay on onboarding (no bounce to login); fall through to 'choose'.
        toast.show(e instanceof Error ? e.message : 'Could not load your profile');
      })
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (code.trim().length < 4) { setPreview(null); return; }
    const t = window.setTimeout(() => {
      get<{ homeName: string; adminName: string }>(`/homes/invite/${code.trim().toUpperCase()}`)
        .then(setPreview)
        .catch(() => setPreview(null));
    }, 350);
    return () => window.clearTimeout(t);
  }, [code]);

  async function createHome() {
    if (!homeName.trim()) { toast.show('Give your home a name'); return; }
    setBusy(true);
    try {
      const res = await post<{ home: { id: string }; inviteCode: string }>('/homes', {
        homeName: homeName.trim(), yourName: yourName.trim(), avatarKey,
      });
      window.localStorage.setItem('nv-home-id', res.home.id);
      setInviteCode(res.inviteCode);
      setStep('invite');
    } catch (e) {
      toast.show(e instanceof Error ? e.message : 'Could not create home');
    } finally { setBusy(false); }
  }

  async function joinHome() {
    setBusy(true);
    try {
      const res = await post<{ home: { id: string } }>('/homes/join', {
        code: code.trim().toUpperCase(), yourName: yourName.trim(), avatarKey,
      });
      window.localStorage.setItem('nv-home-id', res.home.id);
      setStep('done');
    } catch (e) {
      toast.show(e instanceof Error ? e.message : 'Could not join home');
    } finally { setBusy(false); }
  }

  function enterHome(homeId: string) {
    window.localStorage.setItem('nv-home-id', homeId);
    router.replace('/app/today');
  }

  if (loading) {
    return (
      <>
        {toast.node}
        <LoadingHome />
      </>
    );
  }

  const avatarPicker = (
    <div>
      <p className="mb-3 font-black">Pick your avatar</p>
      <div className="flex flex-wrap gap-3">
        {AVATAR_KEYS.map((key) => (
          <button key={key} onClick={() => setAvatarKey(key)} aria-label={`Avatar ${key}`}
            className={`relative rounded-full transition ${avatarKey === key ? 'ring-4 ring-indigo' : 'ring-1 ring-[#E7DCC8]'}`}>
            <Avatar name={key} avatarKey={key} size={62} />
            {avatarKey === key && (
              <span className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full bg-indigo text-[13px] font-black text-white">✓</span>
            )}
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <PhoneShell>
      {toast.node}
      <main className="flex min-h-dvh flex-col px-6 pb-10 pt-10">
        {step === 'select' && me && (
          <>
            <div className="flex items-start justify-between">
              <div>
                <h1 className="text-[34px] font-black leading-tight">Welcome back{me.profile.name ? `, ${me.profile.name}` : ''}</h1>
                <div className="heading-underline" />
                <p className="mt-3 font-bold text-muted">Select your home to continue</p>
              </div>
              <Avatar name={me.profile.name} avatarKey={me.profile.avatarKey}
                photoUrl={me.profile.profilePhotoUrl} size={60} />
            </div>
            <div className="mt-8 space-y-3">
              {me.homes.map((h, i) => (
                <button key={h.homeId} onClick={() => enterHome(h.homeId)}
                  className="nv-fade-up flex w-full items-center gap-4 rounded-bento bg-white p-4 text-left shadow-card transition active:scale-[.98]"
                  style={{ animationDelay: `${i * 80}ms` }}>
                  <Mascot size={52} />
                  <span className="flex-1">
                    <span className="block text-lg font-black">{h.homeName}</span>
                    <span className="text-sm font-bold text-muted">
                      You are {h.role === 'ADMIN' ? 'the Admin' : 'a Member'}
                    </span>
                  </span>
                  <span className={`rounded-full px-3 py-1 text-[12px] font-black ${h.role === 'ADMIN' ? 'bg-indigo-soft text-indigo' : 'bg-sage text-[#3E7C3A]'}`}>
                    {h.role === 'ADMIN' ? 'Admin' : 'Member'}
                  </span>
                </button>
              ))}
            </div>
            <button onClick={() => setStep('choose')}
              className="mt-6 font-black text-indigo">
              + Create or join another home
            </button>
          </>
        )}

        {step === 'choose' && (
          <>
            <h1 className="text-[36px] font-black leading-tight">How do you want<br />to start?</h1>
            <div className="heading-underline" />
            <button onClick={() => setStep('create')}
              className="nv-fade-up mt-9 flex items-center gap-4 rounded-bento bg-sage p-5 text-left shadow-card transition active:scale-[.98]">
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white text-2xl">⌂</span>
              <span className="flex-1">
                <span className="block text-xl font-black">Create a home</span>
                <span className="font-bold text-charcoal/60">You will be the Admin</span>
              </span>
              <span className="text-xl font-black text-charcoal/40">›</span>
            </button>
            <button onClick={() => setStep('join')}
              className="nv-fade-up mt-4 flex items-center gap-4 rounded-bento bg-lavender p-5 text-left shadow-card transition active:scale-[.98]"
              style={{ animationDelay: '90ms' }}>
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white text-2xl">⚿</span>
              <span className="flex-1">
                <span className="block text-xl font-black">Join a home</span>
                <span className="font-bold text-charcoal/60">Use an invite code</span>
              </span>
              <span className="text-xl font-black text-charcoal/40">›</span>
            </button>
            <p className="mt-5 rounded-2xl bg-peach/70 px-4 py-3.5 font-bold">
              Bachelor? <button className="font-black text-indigo" onClick={() => setStep('create')}>Create a home</button> and use it solo.
            </p>
            <div className="mt-auto flex justify-center pt-10"><Mascot size={110} wave /></div>
          </>
        )}

        {step === 'create' && (
          <>
            <div className="flex justify-center"><Mascot size={84} wave /></div>
            <h1 className="mt-4 text-center text-[34px] font-black">Create your home</h1>
            <div className="heading-underline mx-auto" />
            <p className="mt-3 text-center font-bold text-muted">You are the Admin of this home</p>
            <label className="mb-2 mt-8 text-[12px] font-black uppercase tracking-wider text-muted">Home name</label>
            <input className="input" value={homeName} onChange={(e) => setHomeName(e.target.value)}
              placeholder="Mugil Home" />
            <label className="mb-2 mt-5 text-[12px] font-black uppercase tracking-wider text-muted">Your name</label>
            <input className="input" value={yourName} onChange={(e) => setYourName(e.target.value)}
              placeholder="Your name" />
            <div className="mt-6">{avatarPicker}</div>
            <button onClick={createHome} disabled={busy}
              className="btn-primary mt-8 flex h-[56px] items-center justify-center text-[17px] disabled:opacity-60">
              <span className="nv-shine" aria-hidden /> {busy ? 'Creating…' : 'Create Home →'}
            </button>
            <p className="mt-4 text-center text-sm font-bold text-muted">Admin can add and edit daily meals</p>
          </>
        )}

        {step === 'join' && (
          <>
            <button onClick={() => setStep('choose')} aria-label="Back"
              className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-xl font-black shadow-card">←</button>
            <h1 className="mt-6 text-[34px] font-black">Join a home</h1>
            <div className="heading-underline" />
            <p className="mt-3 font-bold text-muted">
              Login says who you are. The invite code says which home you join — first time only.
              Got an invite link? It fills this automatically.
            </p>
            <label className="mb-2 mt-7 text-[12px] font-black uppercase tracking-wider text-muted">Invite code</label>
            <input className="input text-center text-xl tracking-[0.3em]" value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase().slice(0, 12))}
              placeholder="VEEDU7" autoCapitalize="characters" />
            {preview && (
              <div className="nv-pop mt-4 flex items-center gap-3 rounded-bento bg-white p-4 shadow-card">
                <Mascot size={46} />
                <div>
                  <p className="font-black">{preview.homeName}</p>
                  <p className="text-sm font-bold text-muted">Admin: {preview.adminName || '—'}</p>
                </div>
              </div>
            )}
            <label className="mb-2 mt-6 text-[12px] font-black uppercase tracking-wider text-muted">Your name</label>
            <input className="input" value={yourName} onChange={(e) => setYourName(e.target.value)} placeholder="Your name" />
            <div className="mt-6">{avatarPicker}</div>
            <button onClick={joinHome} disabled={busy || !preview}
              className="btn-primary mt-8 flex h-[56px] items-center justify-center text-[17px] disabled:opacity-50">
              <span className="nv-shine" aria-hidden /> {busy ? 'Joining…' : 'Join as Member'}
            </button>
            <p className="mt-4 text-center text-sm font-bold text-muted">
              Members can view meals and send suggestions
            </p>
          </>
        )}

        {step === 'invite' && (
          <>
            <div className="flex justify-center pt-6"><Mascot size={110} wave /></div>
            <h1 className="mt-4 text-center text-[32px] font-black">Invite your family</h1>
            <div className="heading-underline mx-auto" />
            <p className="mt-3 text-center font-bold text-muted">
              They log in with Google, then join with this code — first time only.
            </p>
            <div className="mt-8 rounded-bento border-2 border-dashed border-indigo/40 bg-white p-5 text-center shadow-card">
              <p className="text-[12px] font-black uppercase tracking-widest text-muted">Invite code</p>
              <p className="mt-1 text-[34px] font-black tracking-[0.18em]">{inviteCode}</p>
            </div>
            <a
              href={`https://wa.me/?text=${encodeURIComponent(`Join our home on Namma Veedu! Open ${typeof window !== 'undefined' ? window.location.origin : ''}/invite/${inviteCode} or use code ${inviteCode}`)}`}
              target="_blank" rel="noreferrer"
              className="mt-5 flex h-[54px] items-center justify-center rounded-full bg-[#25D366] text-[16px] font-black text-white shadow-card transition active:scale-[.97]">
              Share on WhatsApp
            </a>
            <button
              onClick={() => {
                navigator.clipboard?.writeText(`${window.location.origin}/invite/${inviteCode}`);
                toast.show('Invite link copied');
              }}
              className="mt-3 flex h-[54px] items-center justify-center rounded-full bg-white text-[16px] font-black shadow-card transition active:scale-[.97]">
              Copy invite link
            </button>
            <button onClick={() => setStep('done')} className="mt-6 font-black text-muted">
              Skip for now
            </button>
          </>
        )}

        {step === 'done' && (
          <div className="flex flex-1 flex-col items-center justify-center text-center">
            <Mascot size={130} wave />
            <h1 className="mt-5 text-[34px] font-black">Your home is ready!</h1>
            <div className="heading-underline mx-auto" />
            <p className="mt-3 font-bold text-muted">Plan today&apos;s meals in 30 seconds.</p>
            <button onClick={() => router.replace('/app/today')}
              className="btn-primary mt-9 flex h-[56px] w-full items-center justify-center text-[17px]">
              <span className="nv-shine" aria-hidden /> Go to Today
            </button>
          </div>
        )}
      </main>
    </PhoneShell>
  );
}

export default function OnboardingPage() {
  return (
    <Suspense fallback={<LoadingHome />}>
      <OnboardingInner />
    </Suspense>
  );
}
