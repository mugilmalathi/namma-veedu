'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { DishSheet } from '@/components/DishSheet';
import { DishArt, MealCard, SLOT_META } from '@/components/MealCard';
import { PageHeader, Sheet, useToast } from '@/components/ui';
import { get, post, put, uploadPhoto } from '@/lib/api';
import { addDays, DAY_LABELS, isoDate, mondayOf } from '@/lib/dates';
import { useHome } from '@/lib/home-context';
import type { Dish, Meal, MealSlot } from '@/lib/types';

const SLOTS: MealSlot[] = ['BREAKFAST', 'LUNCH', 'SNACK', 'DINNER'];

export default function MealsPage() {
  const { home } = useHome();
  const toast = useToast();
  const [weekStart, setWeekStart] = useState(() => mondayOf(new Date()));
  const [dayIndex, setDayIndex] = useState(() => (new Date().getDay() + 6) % 7);
  const [meals, setMeals] = useState<Meal[]>([]);
  const [dishes, setDishes] = useState<Dish[]>([]);
  const [editSlot, setEditSlot] = useState<MealSlot | null>(null);
  const [viewDish, setViewDish] = useState<Dish | null>(null);
  const [customName, setCustomName] = useState('');
  const [customPhoto, setCustomPhoto] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [busy, setBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const selectedDate = useMemo(() => addDays(weekStart, dayIndex), [weekStart, dayIndex]);

  const load = useCallback(async () => {
    if (!home) return;
    const [mealRows, dishRows] = await Promise.all([
      get<Meal[]>(`/homes/${home.id}/meals?from=${isoDate(weekStart)}&to=${isoDate(addDays(weekStart, 6))}`),
      get<Dish[]>(`/homes/${home.id}/dishes`),
    ]);
    setMeals(mealRows);
    setDishes(dishRows);
  }, [home, weekStart]);

  useEffect(() => { void load().catch(() => {}); }, [load]);

  if (!home) return null;
  const isAdmin = home.myRole === 'ADMIN';
  const dishFor = (slot: MealSlot) =>
    meals.find((m) => m.slot === slot && isoDate(new Date(m.date)) === isoDate(selectedDate))?.dish ?? null;

  async function setMeal(dish: Dish) {
    if (!home || !editSlot) return;
    setBusy(true);
    try {
      await put(`/homes/${home.id}/meals`, {
        date: isoDate(selectedDate), slot: editSlot, dishId: dish.id,
      });
      toast.show(`${SLOT_META[editSlot].label}: ${dish.name}`);
      setEditSlot(null);
      await load();
    } catch (e) {
      toast.show(e instanceof Error ? e.message : 'Could not save meal');
    } finally { setBusy(false); }
  }

  async function saveCustom() {
    if (!home || !editSlot || !customName.trim()) {
      toast.show('Dish name sollunga');
      return;
    }
    setBusy(true);
    try {
      await put(`/homes/${home.id}/meals`, {
        date: isoDate(selectedDate),
        slot: editSlot,
        customDishName: customName.trim(),
        customDishPhotoUrl: customPhoto,
      });
      toast.show(`${customName.trim()} saved`);
      setEditSlot(null); setCustomName(''); setCustomPhoto(null);
      await load();
    } catch (e) {
      toast.show(e instanceof Error ? e.message : 'Could not save dish');
    } finally { setBusy(false); }
  }

  async function onPhoto(file: File | undefined) {
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadPhoto('dish-photos', file);
      setCustomPhoto(url);
      toast.show('Photo added');
    } catch (e) {
      toast.show(e instanceof Error ? e.message : 'Upload failed');
    } finally { setUploading(false); }
  }

  async function copyYesterday() {
    if (!home) return;
    try {
      const res = await post<{ copied: number }>(`/homes/${home.id}/meals/copy-day`, {
        from: isoDate(addDays(selectedDate, -1)),
        to: isoDate(selectedDate),
      });
      toast.show(res.copied > 0 ? 'Copied yesterday' : 'Yesterday has no meals');
      await load();
    } catch (e) {
      toast.show(e instanceof Error ? e.message : 'Copy failed');
    }
  }

  return (
    <main>
      {toast.node}
      <PageHeader title="Meals" subtitle={isAdmin ? 'Tap a card to plan · Admin' : 'View only · suggest from Today'} />

      <div className="mt-5 flex items-center justify-between px-5">
        <button aria-label="Previous week" onClick={() => setWeekStart(addDays(weekStart, -7))}
          className="flex h-10 w-10 items-center justify-center rounded-full bg-white font-black shadow-card">‹</button>
        <p className="font-black">
          {weekStart.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })} –{' '}
          {addDays(weekStart, 6).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
        </p>
        <button aria-label="Next week" onClick={() => setWeekStart(addDays(weekStart, 7))}
          className="flex h-10 w-10 items-center justify-center rounded-full bg-white font-black shadow-card">›</button>
      </div>

      <div className="relative mx-5 mt-4 flex rounded-full bg-white p-1.5 shadow-card">
        <span className="absolute bottom-1.5 top-1.5 rounded-full bg-indigo transition-transform duration-300 ease-[cubic-bezier(.22,1,.36,1)]"
          style={{ width: 'calc((100% - 12px) / 7)', transform: `translateX(calc(${dayIndex} * 100%))` }}
          aria-hidden />
        {DAY_LABELS.map((label, i) => (
          <button key={label} onClick={() => setDayIndex(i)}
            className={`relative z-10 flex-1 rounded-full py-2 text-[13px] font-black transition ${i === dayIndex ? 'text-white' : 'text-muted'}`}>
            {label}
            <span className="block text-[11px] font-bold opacity-80">
              {addDays(weekStart, i).getDate()}
            </span>
          </button>
        ))}
      </div>

      <section key={isoDate(selectedDate)} className="grid grid-cols-2 gap-3 px-5 pt-5">
        {SLOTS.map((slot, i) => (
          <MealCard
            key={slot}
            slot={slot}
            dish={dishFor(slot)}
            canEdit={isAdmin}
            wave
            delay={i * 110}
            onTap={() => {
              if (isAdmin) window.setTimeout(() => setEditSlot(slot), 220);
              else {
                const dish = dishFor(slot);
                if (dish) window.setTimeout(() => setViewDish(dish), 220);
              }
            }}
          />
        ))}
      </section>

      {isAdmin && (
        <button onClick={copyYesterday}
          className="mx-5 mt-4 flex w-[calc(100%-40px)] items-center justify-center rounded-full bg-white py-3.5 font-black shadow-card transition active:scale-[.98]">
          ⧉ Copy yesterday
        </button>
      )}

      <DishSheet dish={viewDish} open={Boolean(viewDish)} onClose={() => setViewDish(null)} />

      <Sheet open={Boolean(editSlot)} onClose={() => setEditSlot(null)}
        title={editSlot ? `${SLOT_META[editSlot].label} · ${DAY_LABELS[dayIndex]}` : ''}>
        {editSlot && dishes.some((x) => x.slot === editSlot) && (
          <>
            <p className="mb-2 text-[12px] font-black uppercase tracking-wider text-muted">
              Quick picks for {SLOT_META[editSlot].label}
            </p>
            <div className="flex flex-wrap gap-2">
              {dishes.filter((x) => x.slot === editSlot).map((dish) => (
                <button key={dish.id} disabled={busy} onClick={() => setMeal(dish)}
                  className="flex items-center gap-2 rounded-full bg-sage py-1.5 pl-1.5 pr-4 font-extrabold shadow-sm transition active:scale-95 disabled:opacity-60">
                  <DishArt dish={dish} className="h-9 w-9 rounded-full" />
                  {dish.name}
                </button>
              ))}
            </div>
            <p className="mb-2 mt-5 text-[12px] font-black uppercase tracking-wider text-muted">All dishes</p>
          </>
        )}
        <div className="flex flex-wrap gap-2">
          {dishes.filter((x) => !editSlot || x.slot !== editSlot).map((dish) => (
            <button key={dish.id} disabled={busy} onClick={() => setMeal(dish)}
              className="flex items-center gap-2 rounded-full bg-ivory py-1.5 pl-1.5 pr-4 font-extrabold shadow-sm transition active:scale-95 disabled:opacity-60">
              <DishArt dish={dish} className="h-9 w-9 rounded-full" />
              {dish.name}
              {!dish.isSystem && <span className="rounded-full bg-peach px-2 py-0.5 text-[10px] font-black">HOME</span>}
            </button>
          ))}
        </div>

        <div className="mt-6 rounded-bento bg-ivory p-4">
          <p className="font-black">Pudhu dish add pannunga</p>
          <input className="input mt-3" value={customName}
            onChange={(e) => setCustomName(e.target.value)} placeholder="Dish name" />
          <div className="mt-3 flex items-center gap-3">
            {customPhoto ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={customPhoto} alt="Dish" className="h-16 w-16 rounded-2xl object-cover" />
            ) : (
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white text-2xl">🍽</div>
            )}
            <button onClick={() => fileRef.current?.click()} disabled={uploading}
              className="rounded-full bg-white px-4 py-2.5 font-black shadow-card disabled:opacity-60">
              {uploading ? 'Uploading…' : customPhoto ? 'Change photo' : 'Add dish photo'}
            </button>
            <input ref={fileRef} type="file" accept="image/*" className="hidden"
              onChange={(e) => onPhoto(e.target.files?.[0])} />
          </div>
          <button onClick={saveCustom} disabled={busy}
            className="btn-primary mt-4 flex h-[50px] w-full items-center justify-center disabled:opacity-60">
            <span className="nv-shine" aria-hidden /> {busy ? 'Saving…' : 'Save dish'}
          </button>
        </div>
      </Sheet>
    </main>
  );
}
