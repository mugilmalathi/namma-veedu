'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { Avatar } from '@/components/Avatar';
import { DishSheet } from '@/components/DishSheet';
import { MealCard, SLOT_META } from '@/components/MealCard';
import { PageHeader, Sheet, useNowMinute, useToast } from '@/components/ui';
import { get, post } from '@/lib/api';
import { currentSlot, greeting, isoDate } from '@/lib/dates';
import { useHome } from '@/lib/home-context';
import type { Dish, GroceryItem, Meal, MealSlot, Suggestion } from '@/lib/types';

const SLOTS: MealSlot[] = ['BREAKFAST', 'LUNCH', 'SNACK', 'DINNER'];

export default function TodayPage() {
  const { me, home } = useHome();
  const toast = useToast();
  const now = useNowMinute();
  const [meals, setMeals] = useState<Meal[]>([]);
  const [pendingGrocery, setPendingGrocery] = useState(0);
  const [pendingSuggestions, setPendingSuggestions] = useState(0);
  const [unread, setUnread] = useState(0);
  const [selected, setSelected] = useState<Dish | null>(null);
  const [suggestOpen, setSuggestOpen] = useState(false);
  const [suggestName, setSuggestName] = useState('');
  const [suggestNote, setSuggestNote] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    if (!home) return;
    const today = isoDate(new Date());
    const [mealRows, grocery, suggestions, unreadRes] = await Promise.all([
      get<Meal[]>(`/homes/${home.id}/meals?from=${today}&to=${today}`),
      get<GroceryItem[]>(`/homes/${home.id}/grocery`),
      get<Suggestion[]>(`/homes/${home.id}/suggestions`),
      get<{ count: number }>('/notifications/unread-count'),
    ]);
    setMeals(mealRows);
    setPendingGrocery(
      grocery.filter((g) => g.isMine && ['PENDING', 'ACCEPTED', 'REASSIGNED'].includes(g.status)).length,
    );
    setPendingSuggestions(suggestions.filter((s) => s.status === 'PENDING').length);
    setUnread(unreadRes.count);
  }, [home]);

  useEffect(() => { void load().catch(() => {}); }, [load]);

  if (!me || !home) return null;
  const isAdmin = home.myRole === 'ADMIN';
  const slotNow = currentSlot(now);
  const dishFor = (slot: MealSlot) => meals.find((m) => m.slot === slot)?.dish ?? null;

  async function sendSuggestion() {
    if (!home || !suggestName.trim()) { toast.show('Dish name sollunga'); return; }
    setBusy(true);
    try {
      await post(`/homes/${home.id}/suggestions`, {
        dishName: suggestName.trim(), note: suggestNote.trim() || undefined,
      });
      setSuggestOpen(false);
      setSuggestName(''); setSuggestNote('');
      toast.show('Suggestion sent to Admin');
      void load();
    } catch (e) {
      toast.show(e instanceof Error ? e.message : 'Could not send suggestion');
    } finally { setBusy(false); }
  }

  return (
    <main>
      {toast.node}
      <div className="px-5 pt-6">
        <div className="nv-fade-up flex items-center justify-between">
          <p className="font-extrabold text-charcoal/80">
            {greeting(now)}, {me.profile.name || 'friend'}
          </p>
          <div className="flex items-center gap-2.5">
            <Link href="/app/notifications" aria-label="Notifications"
              className="relative flex h-11 w-11 items-center justify-center rounded-full bg-white shadow-card transition active:scale-95">
              <svg className="nv-bell" width="21" height="21" viewBox="0 0 24 24" aria-hidden>
                <path d="M12 3a1.6 1.6 0 0 1 1.6 1.6c2.7.7 4.4 3 4.4 6.2 0 3 .8 4.4 1.7 5.4.3.4 0 1-.5 1H4.8c-.5 0-.8-.6-.5-1C5.2 15.2 6 13.8 6 10.8c0-3.2 1.7-5.5 4.4-6.2A1.6 1.6 0 0 1 12 3Z" fill="#F2C14E" stroke="#D99A26" strokeWidth="1.3" strokeLinejoin="round" />
                <circle cx="12" cy="19.6" r="1.9" fill="#E07856" />
                <circle cx="9.4" cy="8.2" r="1.3" fill="#FFF3D6" opacity=".9" />
              </svg>
              {unread > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#E4572E] px-1 text-[11px] font-black text-white">
                  {unread}
                </span>
              )}
            </Link>
            <Link href="/app/more" aria-label="Your profile"
              className="rounded-full shadow-card transition active:scale-95">
              <Avatar name={me.profile.name} avatarKey={me.profile.avatarKey}
                photoUrl={me.profile.profilePhotoUrl} size={44} />
            </Link>
          </div>
        </div>
      </div>

      <PageHeader
        title="Today"
        subtitle={`${now.toLocaleDateString('en-IN', { weekday: 'long' })} · ${home.name} · ${isAdmin ? 'Admin' : 'Member'}`}
      />

      <section className="grid grid-cols-2 gap-3 px-5 pt-5">
        {SLOTS.map((slot, i) => (
          <MealCard
            key={slot}
            slot={slot}
            dish={dishFor(slot)}
            isCurrent={slot === slotNow}
            canEdit={isAdmin}
            delay={i * 90}
            onTap={() => {
              const dish = dishFor(slot);
              if (dish) window.setTimeout(() => setSelected(dish), 220);
              else if (isAdmin) window.location.href = '/app/meals';
              else toast.show(`${SLOT_META[slot].label} innum plan pannala`);
            }}
          />
        ))}
      </section>

      <Link href="/app/list"
        className="nv-fade-up mx-5 mt-4 flex items-center gap-3 rounded-bento bg-lavender px-4 py-3.5 shadow-card transition active:scale-[.98]"
        style={{ animationDelay: '380ms' }}>
        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-lg">🧺</span>
        <span className="flex-1">
          <span className="block font-black">Vangittu Vaa</span>
          <span className="text-sm font-bold text-charcoal/60">
            {pendingGrocery > 0 ? `${pendingGrocery} item${pendingGrocery > 1 ? 's' : ''} pending for you` : 'All done, nothing pending'}
          </span>
        </span>
        <span className="font-black text-charcoal/40">›</span>
      </Link>

      {isAdmin ? (
        <>
          <Link href="/app/meals"
            className="btn-primary nv-fade-up mx-5 mt-4 flex h-[54px] items-center justify-center text-[16px]"
            style={{ animationDelay: '460ms' }}>
            <span className="nv-shine" aria-hidden /> Plan meals
            <span className="absolute right-6" aria-hidden>✎</span>
          </Link>
          {pendingSuggestions > 0 && (
            <Link href="/app/suggestions"
              className="nv-fade-up mx-5 mt-3 flex items-center justify-center gap-2 rounded-full bg-white py-3.5 font-black shadow-card"
              style={{ animationDelay: '520ms' }}>
              ✦ {pendingSuggestions} suggestion{pendingSuggestions > 1 ? 's' : ''} waiting
            </Link>
          )}
        </>
      ) : (
        <button onClick={() => window.setTimeout(() => setSuggestOpen(true), 200)}
          className="btn-primary nv-fade-up mx-5 mt-4 flex h-[54px] w-[calc(100%-40px)] items-center justify-center text-[16px]"
          style={{ animationDelay: '460ms' }}>
          <span className="nv-shine" aria-hidden /> Suggest a meal
          <span className="nv-sparkle-dot absolute right-6" aria-hidden>✦</span>
        </button>
      )}

      <DishSheet dish={selected} open={Boolean(selected)} onClose={() => setSelected(null)}
        footer={!isAdmin && selected ? (
          <p className="mt-5 rounded-2xl bg-ivory px-4 py-3 text-center text-sm font-bold text-muted">
            🔒 Only Admin can edit meals. Pudhu dish venum-na suggest pannunga!
          </p>
        ) : undefined} />

      <Sheet open={suggestOpen} onClose={() => setSuggestOpen(false)} title="Suggest a meal">
        <label className="mb-2 block text-[12px] font-black uppercase tracking-wider text-muted">Dish</label>
        <input className="input" value={suggestName} onChange={(e) => setSuggestName(e.target.value)}
          placeholder="Chicken Biryani tomorrow?" />
        <label className="mb-2 mt-4 block text-[12px] font-black uppercase tracking-wider text-muted">Note (optional)</label>
        <input className="input" value={suggestNote} onChange={(e) => setSuggestNote(e.target.value)}
          placeholder="A tasty pick for you" />
        <button onClick={sendSuggestion} disabled={busy}
          className="btn-primary mt-6 flex h-[52px] w-full items-center justify-center disabled:opacity-60">
          <span className="nv-shine" aria-hidden /> {busy ? 'Sending…' : 'Send suggestion ✦'}
        </button>
      </Sheet>
    </main>
  );
}
