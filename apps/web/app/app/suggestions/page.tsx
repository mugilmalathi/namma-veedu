'use client';

import { useCallback, useEffect, useState } from 'react';
import { Avatar } from '@/components/Avatar';
import { PageHeader, Sheet, useToast } from '@/components/ui';
import { get, patch, post } from '@/lib/api';
import { useHome } from '@/lib/home-context';
import type { Suggestion } from '@/lib/types';

const STATUS_META: Record<Suggestion['status'], [string, string]> = {
  PENDING: ['Waiting', 'bg-peach text-[#8A4B12]'],
  ACCEPTED: ['Sounds good ✓', 'bg-sage text-[#3E7C3A]'],
  LATER: ['Maybe later', 'bg-lavender text-indigo'],
  DECLINED: ['Not this time', 'bg-ivory text-muted'],
};

export default function SuggestionsPage() {
  const { home } = useHome();
  const toast = useToast();
  const [items, setItems] = useState<Suggestion[]>([]);
  const [addOpen, setAddOpen] = useState(false);
  const [dishName, setDishName] = useState('');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    if (!home) return;
    setItems(await get<Suggestion[]>(`/homes/${home.id}/suggestions`));
  }, [home]);
  useEffect(() => { void load().catch(() => {}); }, [load]);

  if (!home) return null;
  const isAdmin = home.myRole === 'ADMIN';

  async function decide(s: Suggestion, status: Suggestion['status']) {
    setBusy(true);
    try {
      await patch(`/homes/${home!.id}/suggestions/${s.id}`, { status });
      toast.show(status === 'ACCEPTED' ? 'Sounds good!' : status === 'LATER' ? 'Maybe later' : 'Not this time');
      await load();
    } catch (e) {
      toast.show(e instanceof Error ? e.message : 'Could not update');
    } finally { setBusy(false); }
  }

  async function send() {
    if (!dishName.trim()) { toast.show('Dish name sollunga'); return; }
    setBusy(true);
    try {
      await post(`/homes/${home!.id}/suggestions`, {
        dishName: dishName.trim(), note: note.trim() || undefined,
      });
      setAddOpen(false); setDishName(''); setNote('');
      toast.show('Suggestion sent to Admin');
      await load();
    } catch (e) {
      toast.show(e instanceof Error ? e.message : 'Could not send');
    } finally { setBusy(false); }
  }

  return (
    <main>
      {toast.node}
      <PageHeader
        title="Suggestions"
        subtitle={isAdmin ? 'Members suggest, you decide' : 'Your meal ideas'}
      />
      <section className="space-y-3 px-5 pt-5">
        {items.map((s, i) => {
          const [label, cls] = STATUS_META[s.status];
          return (
            <article key={s.id} className="nv-cascade rounded-bento bg-white p-4 shadow-card"
              style={{ animationDelay: `${i * 70}ms` }}>
              <div className="flex items-center gap-3">
                <Avatar name={s.author.name} avatarKey={s.author.avatarKey}
                  photoUrl={s.author.profilePhotoUrl} size={46} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[17px] font-black">{s.dishName}</p>
                  <p className="truncate text-sm font-bold text-muted">
                    {s.author.name}{s.note ? ` · ${s.note}` : ''}
                  </p>
                </div>
                <span className={`shrink-0 rounded-full px-3 py-1 text-[12px] font-black ${cls}`}>{label}</span>
              </div>
              {isAdmin && s.status === 'PENDING' && (
                <div className="mt-3.5 flex gap-2">
                  <button disabled={busy} onClick={() => decide(s, 'ACCEPTED')}
                    className="flex-1 rounded-full bg-indigo py-2.5 font-black text-white shadow-glow transition active:scale-95">
                    Sounds good
                  </button>
                  <button disabled={busy} onClick={() => decide(s, 'LATER')}
                    className="flex-1 rounded-full bg-lavender py-2.5 font-black transition active:scale-95">
                    Maybe later
                  </button>
                  <button disabled={busy} onClick={() => decide(s, 'DECLINED')}
                    className="rounded-full bg-ivory px-4 py-2.5 font-black transition active:scale-95">
                    No
                  </button>
                </div>
              )}
            </article>
          );
        })}

        {items.length === 0 && (
          <div className="flex flex-col items-center pt-10 text-center">
            <svg width="120" height="90" viewBox="0 0 120 90" aria-hidden>
              <path d="M14 44 H106 Q103 72 82 76 H38 Q17 72 14 44Z" fill="#FFFDF7" stroke="#F0D9BE" strokeWidth="2" />
              <ellipse cx="60" cy="44" rx="46" ry="9" fill="#F6D9A8" />
              <path d="M44 30 Q40 20 44 12 M60 32 Q56 20 60 10 M76 30 Q72 20 76 12"
                stroke="#E07856" strokeWidth="4" fill="none" strokeLinecap="round" />
            </svg>
            <h2 className="mt-4 text-xl font-black">No suggestions yet</h2>
            <p className="mt-2 font-bold text-muted">
              {isAdmin
                ? 'Members can suggest dishes from their Today screen.'
                : 'Pudhu dish idea irundha, Admin-ku suggest pannunga!'}
            </p>
          </div>
        )}

        {!isAdmin && (
          <button onClick={() => setAddOpen(true)}
            className="btn-primary flex h-[54px] w-full items-center justify-center text-[16px]">
            <span className="nv-shine" aria-hidden /> Suggest a meal
            <span className="nv-sparkle-dot absolute right-6" aria-hidden>✦</span>
          </button>
        )}
      </section>

      <Sheet open={addOpen} onClose={() => setAddOpen(false)} title="Suggest a meal">
        <label className="mb-2 block text-[12px] font-black uppercase tracking-wider text-muted">Dish</label>
        <input className="input" value={dishName} onChange={(e) => setDishName(e.target.value)}
          placeholder="Chicken Biryani tomorrow?" />
        <label className="mb-2 mt-4 block text-[12px] font-black uppercase tracking-wider text-muted">Note (optional)</label>
        <input className="input" value={note} onChange={(e) => setNote(e.target.value)}
          placeholder="A tasty pick for you" />
        <button onClick={send} disabled={busy}
          className="btn-primary mt-6 flex h-[52px] w-full items-center justify-center disabled:opacity-60">
          <span className="nv-shine" aria-hidden /> {busy ? 'Sending…' : 'Send suggestion ✦'}
        </button>
      </Sheet>
    </main>
  );
}
