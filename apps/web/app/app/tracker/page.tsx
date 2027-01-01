'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { PageHeader, useToast } from '@/components/ui';
import { get, post } from '@/lib/api';
import { isoDate } from '@/lib/dates';

const QUOTES = [
  'Semma machi! Consistency dhaan strength 💪',
  'Innaiku win unnodadhu. Naalaikum same energy!',
  'Small steps daily, big change surely. Keep going!',
  'Body-um mind-um thank pannum. Super da!',
  'No excuses, only results. Proud of you!',
  'Streak break pannaadha, nee dhaan inspiration!',
  'Sweat today, shine tomorrow ✨',
];
const CONFETTI = ['#F2C14E', '#7FB069', '#E07856', '#3730C9', '#E4572E', '#8EC8E8'];

interface GymMonth { month: string; dates: string[]; total: number; streak: number }

export default function TrackerPage() {
  const toast = useToast();
  const today = useMemo(() => new Date(), []);
  const [cursor, setCursor] = useState(() => new Date(today.getFullYear(), today.getMonth(), 1));
  const [open, setOpen] = useState(false);
  const [data, setData] = useState<GymMonth | null>(null);
  const [busy, setBusy] = useState(false);
  const [quote, setQuote] = useState<string | null>(null);
  const [celebrate, setCelebrate] = useState(0);

  const monthKey = `${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(2, '0')}`;
  const load = useCallback(async () => {
    setData(await get<GymMonth>(`/tracker/gym?month=${monthKey}`));
  }, [monthKey]);
  useEffect(() => { void load().catch(() => {}); }, [load]);

  const doneSet = new Set(data?.dates ?? []);
  const daysInMonth = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 0).getDate();
  const firstDow = (new Date(cursor.getFullYear(), cursor.getMonth(), 1).getDay() + 6) % 7; // Mon=0
  const todayIso = isoDate(today);
  const monthLabel = cursor.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
  const isCurrentMonth = cursor.getFullYear() === today.getFullYear() && cursor.getMonth() === today.getMonth();

  async function toggle(day: number) {
    const date = `${monthKey}-${String(day).padStart(2, '0')}`;
    if (date > todayIso || busy) return;
    setBusy(true);
    try {
      const res = await post<{ date: string; done: boolean }>('/tracker/gym/toggle', { date });
      if (res.done) {
        setQuote(QUOTES[Math.floor(Math.random() * QUOTES.length)]);
        setCelebrate(Date.now());
        window.setTimeout(() => setQuote(null), 3400);
      } else {
        toast.show('Removed. Paravailla, naalaiku polam!');
      }
      await load();
    } catch (e) {
      toast.show(e instanceof Error ? e.message : 'Could not update tracker');
    } finally { setBusy(false); }
  }

  return (
    <main className="relative overflow-hidden">
      {toast.node}

      {/* Celebration confetti burst */}
      {celebrate > 0 && quote && (
        <div key={celebrate} className="pointer-events-none fixed inset-x-0 top-0 z-50 mx-auto h-0 w-full max-w-[430px]" aria-hidden>
          {Array.from({ length: 42 }, (_, i) => (
            <span key={i} className="nv-confetti-piece absolute top-0 block rounded-[2px]"
              style={{
                left: `${(i * 37) % 100}%`,
                width: i % 3 === 0 ? 10 : 7, height: i % 3 === 0 ? 6 : 12,
                background: CONFETTI[i % CONFETTI.length],
                animationDelay: `${(i % 9) * 0.06}s`,
              }} />
          ))}
        </div>
      )}

      {/* Motivational quote popup */}
      {quote && (
        <div className="fixed inset-x-0 bottom-32 z-50 flex justify-center px-6" role="status">
          <div className="nv-quote-pop w-full max-w-[360px] rounded-bento bg-gradient-to-b from-[#4540D8] to-[#2B26A8] px-6 py-5 text-center shadow-glow">
            <p className="text-3xl" aria-hidden>🏆</p>
            <p className="mt-1.5 text-[17px] font-black leading-snug text-white">{quote}</p>
            <p className="mt-1 text-sm font-bold text-white/75">Gym done ✓</p>
          </div>
        </div>
      )}

      <PageHeader title="Tracker" subtitle="🔒 Only you can see your tracker" />

      <section className="px-5 pt-5">
        <button onClick={() => setOpen((v) => !v)}
          className="nv-fade-up flex w-full items-center gap-4 rounded-bento bg-lavender p-5 text-left shadow-card transition active:scale-[.98]"
          aria-expanded={open}>
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white text-[28px]">🏋️</span>
          <span className="flex-1">
            <span className="block text-xl font-black">Gym</span>
            <span className="text-sm font-bold text-charcoal/60">
              {data ? `${data.dates.length} day${data.dates.length === 1 ? '' : 's'} this month · 🔥 ${data.streak} day streak · ${data.total} total` : 'Tap to open your calendar'}
            </span>
          </span>
          <span className={`font-black text-charcoal/40 transition-transform duration-300 ${open ? 'rotate-90' : ''}`}>›</span>
        </button>

        {open && (
          <div className="nv-pop mt-4 rounded-bento bg-white p-4 shadow-card">
            <div className="mb-3 flex items-center justify-between">
              <button aria-label="Previous month"
                onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() - 1, 1))}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-ivory font-black">‹</button>
              <p className="font-black">{monthLabel}</p>
              <button aria-label="Next month" disabled={isCurrentMonth}
                onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1))}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-ivory font-black disabled:opacity-30">›</button>
            </div>
            <div className="grid grid-cols-7 gap-1.5 text-center">
              {['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map((x) => (
                <span key={x} className="py-1 text-[11px] font-black uppercase text-muted">{x}</span>
              ))}
              {Array.from({ length: firstDow }, (_, i) => <span key={`e${i}`} />)}
              {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((day) => {
                const date = `${monthKey}-${String(day).padStart(2, '0')}`;
                const done = doneSet.has(date);
                const future = date > todayIso;
                const isToday = date === todayIso;
                return (
                  <button key={day} disabled={future || busy} onClick={() => toggle(day)}
                    aria-label={`${date}${done ? ' gym done' : ''}`}
                    aria-pressed={done}
                    className={`relative flex aspect-square flex-col items-center justify-center rounded-2xl text-[15px] font-black transition active:scale-90 ${
                      done ? 'bg-gradient-to-b from-[#4540D8] to-[#2B26A8] text-white shadow-glow'
                        : future ? 'bg-ivory/60 text-charcoal/25'
                        : 'bg-ivory text-charcoal'
                    } ${isToday && !done ? 'ring-2 ring-indigo' : ''}`}>
                    {day}
                    {done && <span className="text-[11px] leading-none" aria-hidden>✓</span>}
                    {isToday && <span className={`text-[9px] font-black uppercase leading-none ${done ? 'text-white/80' : 'text-indigo'}`}>today</span>}
                  </button>
                );
              })}
            </div>
            <p className="mt-3.5 text-center text-sm font-bold text-muted">
              Gym mudinjidha? Andha date-a tap pannunga 💪
            </p>
          </div>
        )}
      </section>
    </main>
  );
}
