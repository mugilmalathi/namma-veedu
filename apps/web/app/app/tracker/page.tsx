'use client';

import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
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
const CONFETTI = ['#F2C14E', '#7FB069', '#E07856', '#3730A3', '#E4572E', '#8EC8E8', '#C9A7EB'];
const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

interface GymMonth { month: string; dates: string[]; total: number; streak: number }

export default function TrackerPage() {
  const toast = useToast();
  const today = useMemo(() => new Date(), []);
  const [cursor, setCursor] = useState(() => new Date(today.getFullYear(), today.getMonth(), 1));
  const [open, setOpen] = useState(true);
  const [data, setData] = useState<GymMonth | null>(null);
  const [busyDay, setBusyDay] = useState<number | null>(null);
  const [quote, setQuote] = useState<string | null>(null);
  const [celebrate, setCelebrate] = useState(0);
  const quoteTimer = useRef<number | undefined>(undefined);

  const monthKey = `${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(2, '0')}`;
  const load = useCallback(async () => {
    setData(await get<GymMonth>(`/tracker/gym?month=${monthKey}`));
  }, [monthKey]);
  useEffect(() => { void load().catch(() => {}); }, [load]);
  useEffect(() => () => window.clearTimeout(quoteTimer.current), []);

  // Only trust the month's dates once the response matches the visible month,
  // so switching months never paints the previous month's ticks.
  const monthData = data && data.month === monthKey ? data : null;
  const doneSet = new Set(monthData?.dates ?? []);
  const doneCount = monthData?.dates.length ?? 0;
  const daysInMonth = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 0).getDate();
  const firstDow = (new Date(cursor.getFullYear(), cursor.getMonth(), 1).getDay() + 6) % 7; // Mon=0
  const todayIso = isoDate(today);
  const monthLabel = cursor.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
  const isCurrentMonth = cursor.getFullYear() === today.getFullYear() && cursor.getMonth() === today.getMonth();
  const progress = daysInMonth ? doneCount / daysInMonth : 0;
  const ringC = 2 * Math.PI * 30;

  // ~90 deterministic pieces spread across the whole viewport.
  const confetti = useMemo(
    () =>
      Array.from({ length: 90 }, (_, i) => {
        const rand = (n: number) => {
          const x = Math.sin(i * 127.1 + n * 311.7) * 43758.5453;
          return x - Math.floor(x);
        };
        const round = i % 4 === 0;
        return {
          left: rand(1) * 100,
          width: round ? 8 + rand(2) * 5 : 6 + rand(2) * 6,
          height: round ? 8 + rand(2) * 5 : 10 + rand(3) * 8,
          round,
          color: CONFETTI[i % CONFETTI.length],
          delay: rand(4) * 0.9,
          duration: 2.0 + rand(5) * 1.1,
          drift: (rand(6) - 0.5) * 160,
        };
      }),
    [],
  );

  async function toggle(day: number) {
    const date = `${monthKey}-${String(day).padStart(2, '0')}`;
    if (date > todayIso || busyDay !== null) return;
    setBusyDay(day);
    try {
      const res = await post<{ date: string; done: boolean }>('/tracker/gym/toggle', { date });
      if (res.done) {
        setQuote(QUOTES[Math.floor(Math.random() * QUOTES.length)]);
        setCelebrate(Date.now());
        window.clearTimeout(quoteTimer.current);
        quoteTimer.current = window.setTimeout(() => setQuote(null), 4200);
      } else {
        toast.show('Removed. Paravailla, naalaiku polam!');
      }
      await load();
    } catch (e) {
      toast.show(e instanceof Error ? e.message : 'Could not update tracker');
    } finally { setBusyDay(null); }
  }

  return (
    <main className="relative">
      {toast.node}

      {/* Full-screen celebration confetti burst */}
      {celebrate > 0 && quote && (
        <div key={celebrate} className="pointer-events-none fixed inset-0 z-50 overflow-hidden" aria-hidden>
          {confetti.map((p, i) => (
            <span
              key={i}
              className={`nv-confetti-piece absolute top-0 block ${p.round ? 'rounded-full' : 'rounded-[2px]'}`}
              style={{
                left: `${p.left}%`,
                width: p.width,
                height: p.height,
                background: p.color,
                animationDelay: `${p.delay}s`,
                animationDuration: `${p.duration}s`,
                '--nv-drift': `${p.drift}px`,
              } as CSSProperties}
            />
          ))}
        </div>
      )}

      {/* Motivational quote popup */}
      {quote && (
        <div className="fixed inset-x-0 bottom-32 z-50 flex justify-center px-6" role="status">
          <button
            onClick={() => setQuote(null)}
            aria-label="Dismiss"
            className="nv-quote-pop w-full max-w-[360px] rounded-bento bg-gradient-to-b from-[#3B348F] to-[#2A2470] px-6 py-5 text-center shadow-glow"
          >
            <p className="text-3xl" aria-hidden>🏆</p>
            <p className="mt-1.5 text-[17px] font-black leading-snug text-white">{quote}</p>
            <p className="mt-1 text-sm font-bold text-white/75">Gym done ✓</p>
          </button>
        </div>
      )}

      <PageHeader title="Tracker" subtitle="🔒 Only you can see your tracker" />

      <section className="px-5 pb-6 pt-5">
        {/* Gym hero / summary */}
        <button
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          className="nv-fade-up relative block w-full overflow-hidden rounded-bento bg-gradient-to-br from-[#3B348F] to-[#2A2470] p-5 text-left shadow-glow transition active:scale-[.99]"
        >
          <span className="pointer-events-none absolute -right-10 -top-14 h-40 w-40 rounded-full bg-white/10" aria-hidden />
          <span className="pointer-events-none absolute -bottom-16 right-16 h-32 w-32 rounded-full bg-white/[.07]" aria-hidden />
          <span className="relative flex items-center gap-4">
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/15 text-[28px]">🏋️</span>
            <span className="min-w-0 flex-1">
              <span className="block text-[22px] font-black leading-tight text-white">Gym</span>
              <span className="block text-sm font-bold text-white/75">
                {monthData
                  ? `${doneCount} day${doneCount === 1 ? '' : 's'} in ${cursor.toLocaleDateString('en-IN', { month: 'long' })}`
                  : 'Your personal calendar'}
              </span>
            </span>
            {/* This-month progress ring */}
            <span className="relative h-[72px] w-[72px] shrink-0" aria-hidden>
              <svg viewBox="0 0 72 72" className="h-full w-full -rotate-90">
                <circle cx="36" cy="36" r="30" fill="none" stroke="rgba(255,255,255,.22)" strokeWidth="7" />
                <circle
                  cx="36" cy="36" r="30" fill="none" stroke="#F2C14E" strokeWidth="7" strokeLinecap="round"
                  strokeDasharray={ringC} strokeDashoffset={ringC * (1 - progress)}
                  className="transition-[stroke-dashoffset] duration-700 ease-out"
                />
              </svg>
              <span className="absolute inset-0 flex flex-col items-center justify-center text-white">
                <span className="text-[17px] font-black leading-none">{doneCount}</span>
                <span className="text-[9px] font-black uppercase tracking-wide text-white/70">/ {daysInMonth} days</span>
              </span>
            </span>
            <span className={`shrink-0 text-lg font-black text-white/60 transition-transform duration-300 ${open ? 'rotate-90' : ''}`} aria-hidden>›</span>
          </span>
          <span className="relative mt-4 flex flex-wrap gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 text-[13px] font-black text-white">
              🔥 {data ? data.streak : '—'} day streak
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 text-[13px] font-black text-white">
              ✓ {doneCount} this month
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 text-[13px] font-black text-white">
              🏆 {data ? data.total : '—'} total
            </span>
          </span>
        </button>

        {open && (
          <div className="nv-pop mt-4 rounded-bento bg-white p-4 shadow-card sm:p-5">
            {/* Month navigation */}
            <div className="flex items-center gap-2">
              <div className="min-w-0 flex-1">
                <h2 className="truncate text-[19px] font-black leading-tight">{monthLabel}</h2>
                <p className="text-[13px] font-bold text-muted">
                  {monthData ? `${doneCount} of ${daysInMonth} days done · ${Math.round(progress * 100)}%` : 'Loading…'}
                </p>
              </div>
              {!isCurrentMonth && (
                <button
                  onClick={() => setCursor(new Date(today.getFullYear(), today.getMonth(), 1))}
                  className="rounded-full bg-indigo-soft px-3 py-1.5 text-[13px] font-black text-indigo transition active:scale-95"
                >
                  Today
                </button>
              )}
              <button
                aria-label="Previous month"
                onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() - 1, 1))}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-ivory text-lg font-black transition active:scale-90"
              >‹</button>
              <button
                aria-label="Next month"
                disabled={isCurrentMonth}
                onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1))}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-ivory text-lg font-black transition active:scale-90 disabled:opacity-30"
              >›</button>
            </div>

            {/* Month progress bar */}
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-indigo-soft" aria-hidden>
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#3B348F] to-[#2A2470] transition-[width] duration-700 ease-out"
                style={{ width: `${Math.round(progress * 100)}%` }}
              />
            </div>

            {/* Calendar grid */}
            <div className="mt-4 grid grid-cols-7 gap-1.5 text-center">
              {WEEKDAYS.map((x, i) => (
                <span
                  key={x}
                  className={`pb-1 text-[11px] font-black uppercase tracking-wider ${i >= 5 ? 'text-[#C46A4A]' : 'text-muted'}`}
                >
                  {x}
                </span>
              ))}
              {Array.from({ length: firstDow }, (_, i) => <span key={`e${i}`} aria-hidden />)}
              {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((day) => {
                const date = `${monthKey}-${String(day).padStart(2, '0')}`;
                const done = doneSet.has(date);
                const future = date > todayIso;
                const isToday = date === todayIso;
                const busy = busyDay === day;
                return (
                  <button
                    key={day}
                    disabled={future || busyDay !== null}
                    onClick={() => toggle(day)}
                    aria-label={`${date}${isToday ? ', today' : ''}${done ? ', gym done' : future ? '' : ', tap to mark gym done'}`}
                    aria-pressed={done}
                    className={`relative flex aspect-square items-center justify-center rounded-[14px] text-[15px] font-black transition active:scale-90 ${
                      done
                        ? 'bg-gradient-to-b from-[#3B348F] to-[#2A2470] text-white shadow-glow'
                        : future
                          ? 'text-charcoal/25'
                          : 'bg-ivory text-charcoal/80'
                    } ${isToday ? 'ring-2 ring-indigo ring-offset-2 ring-offset-white' : ''} ${busy ? 'animate-pulse' : ''}`}
                  >
                    {day}
                    {done && (
                      <span
                        className="absolute -bottom-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-white text-[10px] font-black text-indigo shadow-card"
                        aria-hidden
                      >✓</span>
                    )}
                    {isToday && !done && (
                      <span className="absolute bottom-1.5 h-1.5 w-1.5 rounded-full bg-indigo" aria-hidden />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Legend + hint */}
            <div className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[12px] font-bold text-muted">
              <span className="inline-flex items-center gap-1.5">
                <span className="flex h-4 w-4 items-center justify-center rounded-[5px] bg-gradient-to-b from-[#3B348F] to-[#2A2470] text-[9px] font-black text-white">✓</span>
                Done
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-4 w-4 rounded-[5px] bg-ivory ring-2 ring-indigo" />
                Today
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-4 w-4 rounded-[5px] bg-ivory" />
                Tap to mark
              </span>
            </div>
            <p className="mt-3 text-center text-sm font-bold text-muted">
              Gym mudinjidha? Andha date-a tap pannunga 💪
              <span className="block text-[12px] font-bold text-muted/80">Tap a done day again to undo.</span>
            </p>
          </div>
        )}
      </section>
    </main>
  );
}
