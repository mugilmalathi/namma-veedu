'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { DishSheet } from '@/components/DishSheet';
import { DishArt, MealCard, SLOT_META } from '@/components/MealCard';
import { PageHeader, Sheet, useToast } from '@/components/ui';
import { get, patch, post, put, uploadPhoto } from '@/lib/api';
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
  const [editDish, setEditDish] = useState<Dish | null>(null);
  const [form, setForm] = useState({ name: '', ingredients: '', kcal: '', protein: '', carbs: '', fat: '', serving: '', photoUrl: '' as string | null, slot: '' as MealSlot | '' });
  const editFileRef = useRef<HTMLInputElement>(null);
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

  function openEdit(dish: Dish) {
    setEditDish(dish);
    setForm({
      name: dish.name,
      ingredients: (dish.ingredients ?? []).join(', '),
      kcal: dish.nutrition?.kcal ? String(dish.nutrition.kcal) : '',
      protein: dish.nutrition?.protein ? String(dish.nutrition.protein) : '',
      carbs: dish.nutrition?.carbs ? String(dish.nutrition.carbs) : '',
      fat: dish.nutrition?.fat ? String(dish.nutrition.fat) : '',
      serving: dish.nutrition?.serving ?? '',
      photoUrl: dish.photoUrl,
      slot: dish.slot ?? '',
    });
  }

  async function saveEdit() {
    if (!home || !editDish || !form.name.trim()) { toast.show('Dish name sollunga'); return; }
    setBusy(true);
    try {
      const num = (v: string) => (v.trim() ? Number(v) : undefined);
      await patch(`/homes/${home.id}/dishes/${editDish.id}`, {
        name: form.name.trim(),
        photoUrl: form.photoUrl,
        slot: form.slot || null,
        ingredients: form.ingredients.split(',').map((x) => x.trim()).filter(Boolean),
        nutrition: {
          kcal: num(form.kcal), protein: num(form.protein),
          carbs: num(form.carbs), fat: num(form.fat),
          serving: form.serving.trim() || undefined,
        },
      });
      toast.show(`${form.name.trim()} updated`);
      setEditDish(null);
      await load();
    } catch (e) {
      toast.show(e instanceof Error ? e.message : 'Could not update dish');
    } finally { setBusy(false); }
  }

  async function onEditPhoto(file: File | undefined) {
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadPhoto('dish-photos', file);
      setForm((f) => ({ ...f, photoUrl: url }));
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

      <section className="px-5 pt-6">
        <h2 className="text-[19px] font-black">Dish list</h2>
        <p className="text-sm font-bold text-muted">
          {isAdmin ? 'All dishes — tap ✎ to edit any dish for your home' : 'Tap a dish to see ingredients & nutrition'}
        </p>
        {SLOTS.map((slot) => {
          const rows = dishes.filter((x) => x.slot === slot);
          if (!rows.length) return null;
          return (
            <div key={slot} className="mt-4">
              <p className="mb-2 text-[12px] font-black uppercase tracking-wider text-muted">{SLOT_META[slot].label}</p>
              <div className="space-y-2">
                {rows.map((dish) => (
                  <div key={dish.id} className="flex items-center gap-3 rounded-bento bg-white p-2.5 shadow-card">
                    <button onClick={() => setViewDish(dish)} className="flex min-w-0 flex-1 items-center gap-3 text-left">
                      <DishArt dish={dish} className="h-14 w-14 shrink-0 rounded-2xl" />
                      <span className="min-w-0">
                        <span className="block truncate font-black">{dish.name}</span>
                        <span className="block text-[12px] font-bold text-muted">
                          {dish.nutrition?.kcal ? `~${dish.nutrition.kcal} kcal` : 'Tap for details'}
                          {dish.baseSlug ? ' · edited for your home' : dish.isSystem ? ' · predefined' : ' · home dish'}
                        </span>
                      </span>
                    </button>
                    {isAdmin && (
                      <button onClick={() => openEdit(dish)} aria-label={`Edit ${dish.name}`}
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-ivory text-[15px] shadow-sm transition active:scale-95">✎</button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
        {dishes.some((x) => !x.slot) && (
          <div className="mt-4">
            <p className="mb-2 text-[12px] font-black uppercase tracking-wider text-muted">Home dishes</p>
            <div className="space-y-2">
              {dishes.filter((x) => !x.slot).map((dish) => (
                <div key={dish.id} className="flex items-center gap-3 rounded-bento bg-white p-2.5 shadow-card">
                  <button onClick={() => setViewDish(dish)} className="flex min-w-0 flex-1 items-center gap-3 text-left">
                    <DishArt dish={dish} className="h-14 w-14 shrink-0 rounded-2xl" />
                    <span className="min-w-0">
                      <span className="block truncate font-black">{dish.name}</span>
                      <span className="block text-[12px] font-bold text-muted">
                        {dish.nutrition?.kcal ? `~${dish.nutrition.kcal} kcal` : 'Tap for details'} · home dish
                      </span>
                    </span>
                  </button>
                  {isAdmin && (
                    <button onClick={() => openEdit(dish)} aria-label={`Edit ${dish.name}`}
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-ivory text-[15px] shadow-sm transition active:scale-95">✎</button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      <DishSheet dish={viewDish} open={Boolean(viewDish)} onClose={() => setViewDish(null)} />

      <Sheet open={Boolean(editDish)} onClose={() => setEditDish(null)} title="Edit dish">
        {editDish && (
          <div>
            <div className="flex items-center gap-3">
              <DishArt dish={{ ...editDish, photoUrl: form.photoUrl }} className="h-20 w-20 rounded-bento" />
              <div>
                <button onClick={() => editFileRef.current?.click()} disabled={uploading}
                  className="rounded-full bg-white px-4 py-2.5 font-black shadow-card disabled:opacity-60">
                  {uploading ? 'Uploading…' : 'Change photo'}
                </button>
                <p className="mt-1.5 text-[12px] font-bold text-muted">Changes apply to your home only</p>
              </div>
              <input ref={editFileRef} type="file" accept="image/*" className="hidden"
                onChange={(e) => onEditPhoto(e.target.files?.[0])} />
            </div>
            <label className="mb-1.5 mt-5 block text-[12px] font-black uppercase tracking-wider text-muted">Dish name</label>
            <input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <label className="mb-1.5 mt-4 block text-[12px] font-black uppercase tracking-wider text-muted">Meal slot</label>
            <div className="flex flex-wrap gap-2">
              {SLOTS.map((slot) => (
                <button key={slot} onClick={() => setForm({ ...form, slot })}
                  className={`rounded-full px-4 py-2 font-extrabold shadow-sm transition active:scale-95 ${form.slot === slot ? 'bg-indigo text-white' : 'bg-ivory'}`}>
                  {SLOT_META[slot].label}
                </button>
              ))}
            </div>
            <label className="mb-1.5 mt-4 block text-[12px] font-black uppercase tracking-wider text-muted">Ingredients (comma separated)</label>
            <textarea className="input !rounded-3xl" rows={2} value={form.ingredients}
              onChange={(e) => setForm({ ...form, ingredients: e.target.value })} />
            <p className="mb-1.5 mt-4 text-[12px] font-black uppercase tracking-wider text-muted">Nutrition (approx)</p>
            <div className="grid grid-cols-4 gap-2">
              {([['kcal', 'kcal'], ['protein', 'Protein g'], ['carbs', 'Carbs g'], ['fat', 'Fat g']] as const).map(([key, label]) => (
                <label key={key} className="block">
                  <input className="input !px-3 text-center" inputMode="numeric" value={form[key]}
                    onChange={(e) => setForm({ ...form, [key]: e.target.value.replace(/[^0-9.]/g, '') })} />
                  <span className="mt-1 block text-center text-[11px] font-black uppercase text-muted">{label}</span>
                </label>
              ))}
            </div>
            <label className="mb-1.5 mt-3 block text-[12px] font-black uppercase tracking-wider text-muted">Serving</label>
            <input className="input" value={form.serving} placeholder="e.g. 1 plate"
              onChange={(e) => setForm({ ...form, serving: e.target.value })} />
            <button onClick={saveEdit} disabled={busy}
              className="btn-primary mt-6 flex h-[52px] w-full items-center justify-center disabled:opacity-60">
              <span className="nv-shine" aria-hidden /> {busy ? 'Saving…' : 'Save changes'}
            </button>
          </div>
        )}
      </Sheet>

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
