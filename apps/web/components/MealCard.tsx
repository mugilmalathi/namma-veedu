'use client';

import { DISH_IMAGES } from '@/lib/dish-images';
import { HERO_BIRYANI, HERO_DOSA, HERO_IDLI } from '@/lib/hero-images';
import type { Dish, MealSlot } from '@/lib/types';
import { Steam } from './ui';

export const SLOT_META: Record<MealSlot, { label: string; tile: string }> = {
  BREAKFAST: { label: 'Breakfast', tile: 'bg-sage' },
  LUNCH: { label: 'Lunch', tile: 'bg-peach' },
  SNACK: { label: 'Snack', tile: 'bg-lavender' },
  DINNER: { label: 'Dinner', tile: 'bg-powder' },
};

const DISH_ART: Record<string, { bg: string; emojiLabel: string }> = {
  idli: { bg: 'linear-gradient(135deg,#F7E8C9,#EAD9AE)', emojiLabel: 'Idli' },
  dosa: { bg: 'linear-gradient(135deg,#F6D9A8,#E9B872)', emojiLabel: 'Dosa' },
  'chicken-biryani': { bg: 'linear-gradient(135deg,#F3C98B,#DE9A4E)', emojiLabel: 'Biryani' },
};

const HERO_BY_SLUG: Record<string, string> = {
  idli: HERO_IDLI, dosa: HERO_DOSA, 'chicken-biryani': HERO_BIRYANI,
  ...DISH_IMAGES,
};

// Custom dishes named like a predefined dish reuse its photo.
const NAME_TO_SLUG: Record<string, string> = {
  'idli & sambar': 'idli', idli: 'idli', idly: 'idli', 'masala dosa': 'dosa', dosa: 'dosa',
  'ven pongal': 'pongal', pongal: 'pongal', 'poori & potato masala': 'poori', poori: 'poori',
  'rava upma': 'upma', upma: 'upma', 'sambar rice': 'sambar-rice',
  'chicken biryani': 'chicken-biryani', 'chicken briyani': 'chicken-biryani',
  'lemon rice': 'lemon-rice', 'tomato rice': 'tomato-rice', 'curd rice': 'curd-rice',
  'chickpea sundal': 'sundal', sundal: 'sundal', 'medu vada': 'vada', vada: 'vada',
  'banana bajji': 'bajji', bajji: 'bajji', 'masala corn': 'masala-corn',
  'fruit salad': 'fruit-salad', 'chapathi & kurma': 'chapathi', chapathi: 'chapathi',
  'idiyappam & coconut milk': 'idiyappam', idiyappam: 'idiyappam',
  'adai & avial': 'adai', adai: 'adai', 'rasam rice': 'rasam-rice', 'egg dosa': 'egg-dosa',
};

export function DishArt({ dish, className = '' }: { dish: Dish; className?: string }) {
  const slug = dish.slug ?? dish.baseSlug ?? NAME_TO_SLUG[dish.name.trim().toLowerCase()];
  const hero = !dish.photoUrl && slug ? HERO_BY_SLUG[slug] : undefined;
  if (hero) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={hero} alt={dish.name} className={`object-cover ${className}`} />;
  }
  if (dish.photoUrl) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={dish.photoUrl} alt={dish.name} className={`object-cover ${className}`} />;
  }
  const art = slug ? DISH_ART[slug] : undefined;
  return (
    <div className={`flex items-center justify-center ${className}`}
      style={{ background: art?.bg ?? 'linear-gradient(135deg,#FBE3D3,#F2C894)' }}
      role="img" aria-label={dish.name}>
      <svg width="72" height="52" viewBox="0 0 72 52" aria-hidden>
        <ellipse cx="36" cy="40" rx="30" ry="7" fill="rgba(120,72,20,.18)" />
        <path d="M8 26 H64 Q62 42 48 45 H24 Q10 42 8 26Z" fill="#FFFDF7" />
        <ellipse cx="36" cy="26" rx="28" ry="6" fill="#F6D9A8" />
        <circle cx="27" cy="24" r="5" fill="#FFF7E8" />
        <circle cx="38" cy="22" r="6" fill="#FFF7E8" />
        <circle cx="47" cy="25" r="4.5" fill="#FFF7E8" />
        <path d="M30 14 Q27 9 30 5 M40 14 Q37 9 40 5" stroke="#E07856" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      </svg>
    </div>
  );
}

export function MealCard({
  slot, dish, isCurrent, canEdit, onTap, delay = 0, wave = false,
}: {
  slot: MealSlot;
  dish: Dish | null;
  isCurrent?: boolean;
  canEdit?: boolean;
  onTap: () => void;
  delay?: number;
  wave?: boolean;
}) {
  const meta = SLOT_META[slot];
  return (
    <button
      onClick={onTap}
      className={`${meta.tile} ${wave ? 'nv-wave-card' : 'nv-fade-up'} group relative overflow-hidden rounded-bento p-2.5 text-left shadow-card transition-transform duration-200 active:scale-[.97]`}
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="flex items-start justify-between px-1 pb-1.5 pt-0.5">
        <div>
          <p className="text-[12px] font-extrabold text-charcoal/55">{meta.label}</p>
          <p className="text-[17px] font-black leading-tight">{dish?.name ?? 'Not planned'}</p>
        </div>
        {canEdit && (
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/80 text-[13px]" aria-label="Edit meal">✎</span>
        )}
      </div>
      <div className="relative overflow-hidden rounded-[16px]">
        {dish ? (
          <DishArt dish={dish} className="h-[104px] w-full transition-transform duration-300 group-active:scale-110" />
        ) : (
          <div className="flex h-[104px] w-full items-center justify-center bg-white/50 text-sm font-extrabold text-muted">
            {canEdit ? 'Tap to plan' : '—'}
          </div>
        )}
        {isCurrent && dish && <Steam className="bottom-6 left-1/2 -translate-x-1/2" />}
        {isCurrent && dish && (
          <span className="nv-sparkle-dot absolute right-2 top-2 text-[#F2C14E]" aria-hidden>✦</span>
        )}
      </div>
    </button>
  );
}
