'use client';

import type { Dish } from '@/lib/types';
import { DishArt } from './MealCard';
import { Sheet, Steam } from './ui';

export function DishSheet({
  dish, open, onClose, footer,
}: {
  dish: Dish | null;
  open: boolean;
  onClose: () => void;
  footer?: React.ReactNode;
}) {
  if (!dish) return null;
  const n = dish.nutrition ?? {};
  return (
    <Sheet open={open} onClose={onClose} title={dish.name}>
      <div className="relative overflow-hidden rounded-bento">
        <DishArt dish={dish} className="h-[190px] w-full" />
        <Steam className="bottom-10 left-1/2 -translate-x-1/2 scale-125" />
      </div>
      {dish.ingredients?.length > 0 && (
        <>
          <h3 className="mb-2 mt-5 font-black">Ingredients</h3>
          <div className="flex flex-wrap gap-2">
            {dish.ingredients.map((ing) => (
              <span key={ing} className="rounded-full bg-ivory px-3 py-1.5 text-sm font-bold">{ing}</span>
            ))}
          </div>
        </>
      )}
      {(n.kcal || n.protein) && (
        <>
          <h3 className="mb-2 mt-5 font-black">
            Nutrition <span className="text-sm font-bold text-muted">(approx{n.serving ? ` · ${n.serving}` : ''})</span>
          </h3>
          <div className="grid grid-cols-4 gap-2 text-center">
            {[
              ['kcal', n.kcal], ['Protein', n.protein ? `${n.protein}g` : undefined],
              ['Carbs', n.carbs ? `${n.carbs}g` : undefined], ['Fat', n.fat ? `${n.fat}g` : undefined],
            ].map(([label, value]) => (
              <div key={label as string} className="rounded-2xl bg-ivory px-2 py-3">
                <p className="text-lg font-black">{value ?? '—'}</p>
                <p className="text-[11px] font-black uppercase tracking-wide text-muted">{label}</p>
              </div>
            ))}
          </div>
        </>
      )}
      {footer}
    </Sheet>
  );
}
