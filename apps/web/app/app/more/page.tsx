'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useRef, useState } from 'react';
import { Avatar, AVATAR_KEYS } from '@/components/Avatar';
import { PageHeader, Sheet, useToast } from '@/components/ui';
import { del, patch, post, uploadPhoto } from '@/lib/api';
import { useHome } from '@/lib/home-context';
import { DEV_MODE, isSupabaseConfigured, supabase } from '@/lib/supabase';

export default function MorePage() {
  const { me, home, refresh, selectHome } = useHome();
  const router = useRouter();
  const toast = useToast();
  const [editOpen, setEditOpen] = useState(false);
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  if (!me || !home) return null;
  const isAdmin = home.myRole === 'ADMIN';
  const inviteLink = home.inviteCode
    ? `${typeof window !== 'undefined' ? window.location.origin : ''}/invite/${home.inviteCode}`
    : '';

  async function saveProfile(patchBody: Record<string, unknown>, message: string) {
    setBusy(true);
    try {
      await patch('/users/me', patchBody);
      await refresh();
      toast.show(message);
    } catch (e) {
      toast.show(e instanceof Error ? e.message : 'Could not save profile');
    } finally { setBusy(false); }
  }

  async function onPhoto(file: File | undefined) {
    if (!file) return;
    setBusy(true);
    try {
      const url = await uploadPhoto('profile-photos', file);
      await patch('/users/me', { profilePhotoUrl: url });
      await refresh();
      toast.show('Profile photo updated');
    } catch (e) {
      toast.show(e instanceof Error ? e.message : 'Upload failed');
    } finally { setBusy(false); }
  }

  async function logout() {
    if (DEV_MODE) window.localStorage.removeItem('nv-dev-user-id');
    else if (isSupabaseConfigured) await supabase().auth.signOut();
    window.localStorage.removeItem('nv-home-id');
    router.replace('/login');
  }

  return (
    <main>
      {toast.node}
      <PageHeader title="More" subtitle={home.name} />

      <section className="space-y-3 px-5 pt-5">
        <div className="nv-pop flex items-center gap-4 rounded-bento bg-white p-4 shadow-card">
          <Avatar name={me.profile.name} avatarKey={me.profile.avatarKey}
            photoUrl={me.profile.profilePhotoUrl} size={62} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-lg font-black">{me.profile.name || 'Your name'}</p>
            <p className="truncate text-sm font-bold text-muted">{home.name}</p>
          </div>
          <span className={`rounded-full px-3 py-1 text-[12px] font-black ${isAdmin ? 'bg-indigo-soft text-indigo' : 'bg-sage text-[#3E7C3A]'}`}>
            {isAdmin ? 'Admin' : 'Member'}
          </span>
        </div>

        <button onClick={() => { setName(me.profile.name); setEditOpen(true); }}
          className="nv-cascade flex w-full items-center gap-3 rounded-bento bg-white p-4 text-left shadow-card transition active:scale-[.98]"
          style={{ animationDelay: '60ms' }}>
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-lavender text-lg">✎</span>
          <span className="flex-1">
            <span className="block font-black">Edit profile</span>
            <span className="text-sm font-bold text-muted">Name, avatar, profile photo</span>
          </span>
          <span className="font-black text-charcoal/40">›</span>
        </button>

        <Link href="/app/suggestions"
          className="nv-cascade flex items-center gap-3 rounded-bento bg-peach p-4 shadow-card transition active:scale-[.98]"
          style={{ animationDelay: '120ms' }}>
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-lg text-indigo">✦</span>
          <span className="flex-1">
            <span className="block font-black">Suggestions</span>
            <span className="text-sm font-bold text-charcoal/60">
              {isAdmin ? 'Meal ideas from the home' : 'Your suggestions & replies'}
            </span>
          </span>
          <span className="font-black text-charcoal/40">›</span>
        </Link>

        <Link href="/app/notifications"
          className="nv-cascade flex items-center gap-3 rounded-bento bg-white p-4 shadow-card transition active:scale-[.98]"
          style={{ animationDelay: '180ms' }}>
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-powder text-lg">🔔</span>
          <span className="flex-1">
            <span className="block font-black">Notifications</span>
            <span className="text-sm font-bold text-muted">Grocery, suggestions, meal updates</span>
          </span>
          <span className="font-black text-charcoal/40">›</span>
        </Link>

        {me.homes.length > 1 && (
          <div className="nv-cascade rounded-bento bg-white p-4 shadow-card" style={{ animationDelay: '240ms' }}>
            <p className="mb-3 font-black">Switch home</p>
            <div className="flex flex-wrap gap-2">
              {me.homes.map((h) => (
                <button key={h.homeId} onClick={() => selectHome(h.homeId)}
                  className={`rounded-full px-4 py-2 font-extrabold ${h.homeId === home.id ? 'bg-indigo text-white' : 'bg-ivory'}`}>
                  {h.homeName}
                </button>
              ))}
            </div>
          </div>
        )}

        <h2 className="nv-cascade pt-3 text-lg font-black" style={{ animationDelay: '300ms' }}>
          Home members
        </h2>
        {home.members.map((m, i) => (
          <div key={m.userId}
            className="nv-cascade flex items-center gap-3 rounded-bento bg-white p-4 shadow-card"
            style={{ animationDelay: `${340 + i * 70}ms` }}>
            <Avatar name={m.name} avatarKey={m.avatarKey} photoUrl={m.profilePhotoUrl} size={50} />
            <div className="min-w-0 flex-1">
              <p className="truncate font-black">
                {m.name || 'Member'} {m.isMe && <span className="text-muted">(you)</span>}
              </p>
              <p className="text-sm font-bold text-muted">
                {m.role === 'ADMIN' ? 'Adds & edits daily meals' : 'Views meals · sends suggestions'}
              </p>
            </div>
            <span className={`rounded-full px-3 py-1 text-[12px] font-black ${m.role === 'ADMIN' ? 'bg-indigo-soft text-indigo' : 'bg-sage text-[#3E7C3A]'}`}>
              {m.role === 'ADMIN' ? 'Admin' : 'Member'}
            </span>
            {isAdmin && !m.isMe && (
              <button aria-label={`Remove ${m.name}`} disabled={busy}
                onClick={async () => {
                  try {
                    await del(`/homes/${home.id}/members/${m.userId}`);
                    await refresh();
                    toast.show('Member removed');
                  } catch (e) {
                    toast.show(e instanceof Error ? e.message : 'Could not remove');
                  }
                }}
                className="rounded-full bg-ivory px-2.5 py-2 text-sm">🗑</button>
            )}
          </div>
        ))}

        {isAdmin && home.inviteCode && (
          <div className="nv-cascade relative overflow-hidden rounded-bento border-2 border-dashed border-indigo/40 bg-white p-5 shadow-card"
            style={{ animationDelay: '520ms' }}>
            <span className="pointer-events-none absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-indigo/10 to-transparent"
              style={{ animation: 'nv-shine 3.6s ease-in-out infinite' }} aria-hidden />
            <p className="text-[12px] font-black uppercase tracking-widest text-muted">Invite code</p>
            <div className="mt-1 flex items-center justify-between">
              <p className="text-[30px] font-black tracking-[0.16em]">{home.inviteCode}</p>
              <button aria-label="Copy invite link"
                onClick={() => { navigator.clipboard?.writeText(inviteLink); toast.show('Invite link copied'); }}
                className="flex h-11 w-11 items-center justify-center rounded-full bg-indigo-soft text-lg">⧉</button>
            </div>
            <div className="mt-3 flex gap-2">
              <a href={`https://wa.me/?text=${encodeURIComponent(`Join our home on Namma Veedu! ${inviteLink} (code ${home.inviteCode})`)}`}
                target="_blank" rel="noreferrer"
                className="flex flex-1 items-center justify-center rounded-full bg-[#25D366] py-3 font-black text-white">
                Share on WhatsApp
              </a>
              <button disabled={busy}
                onClick={async () => {
                  try {
                    await post(`/homes/${home.id}/invite`);
                    await refresh();
                    toast.show('New invite code created');
                  } catch (e) {
                    toast.show(e instanceof Error ? e.message : 'Could not create code');
                  }
                }}
                className="rounded-full bg-ivory px-4 py-3 font-black">
                New code
              </button>
            </div>
          </div>
        )}

        <button onClick={logout}
          className="nv-cascade flex w-full items-center justify-center rounded-full bg-white py-4 font-black text-[#C0392B] shadow-card transition active:scale-[.98]"
          style={{ animationDelay: '580ms' }}>
          Log out
        </button>
      </section>

      <Sheet open={editOpen} onClose={() => setEditOpen(false)} title="Edit profile">
        <div className="flex items-center gap-4">
          <Avatar name={me.profile.name} avatarKey={me.profile.avatarKey}
            photoUrl={me.profile.profilePhotoUrl} size={72} />
          <div className="flex flex-col gap-2">
            <button onClick={() => fileRef.current?.click()} disabled={busy}
              className="rounded-full bg-ivory px-4 py-2.5 font-black disabled:opacity-60">
              {busy ? 'Uploading…' : 'Upload profile photo'}
            </button>
            {me.profile.profilePhotoUrl && (
              <button onClick={() => saveProfile({ profilePhotoUrl: null }, 'Photo removed')}
                className="rounded-full bg-ivory px-4 py-2.5 font-black text-[#C0392B]">
                Remove photo
              </button>
            )}
            <input ref={fileRef} type="file" accept="image/*" className="hidden"
              onChange={(e) => onPhoto(e.target.files?.[0])} />
          </div>
        </div>
        <label className="mb-2 mt-6 block text-[12px] font-black uppercase tracking-wider text-muted">Name</label>
        <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" />
        <p className="mb-3 mt-6 font-black">Avatar</p>
        <div className="flex flex-wrap gap-3">
          {AVATAR_KEYS.map((key) => (
            <button key={key} aria-label={`Avatar ${key}`}
              onClick={() => saveProfile({ avatarKey: key }, 'Avatar updated')}
              className={`rounded-full ${me.profile.avatarKey === key ? 'ring-4 ring-indigo' : 'ring-1 ring-[#E7DCC8]'}`}>
              <Avatar name={key} avatarKey={key} size={58} />
            </button>
          ))}
        </div>
        <button onClick={async () => { await saveProfile({ name: name.trim() }, 'Profile saved'); setEditOpen(false); }}
          disabled={busy}
          className="btn-primary mt-7 flex h-[52px] w-full items-center justify-center disabled:opacity-60">
          <span className="nv-shine" aria-hidden /> Save
        </button>
      </Sheet>
    </main>
  );
}
