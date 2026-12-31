'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Mascot } from '@/components/Mascot';
import { PhoneShell, Steam } from '@/components/ui';
import { HERO_BIRYANI, HERO_DOSA, HERO_IDLI } from '@/lib/hero-images';

const HERO_DISHES = [
  {
    name: 'Idli',
    caption: 'Soft idli, sambar, coconut chutney',
    img: HERO_IDLI,
    bg: 'linear-gradient(135deg,#DCEBD2,#B9D6A8)',
  },
  {
    name: 'Dosa',
    caption: 'Crispy dosa, hot from the tawa',
    img: HERO_DOSA,
    bg: 'linear-gradient(135deg,#FBE3D3,#F2C894)',
  },
  {
    name: 'Chicken Biryani',
    caption: 'Sunday biryani, veetu style',
    img: HERO_BIRYANI,
    bg: 'linear-gradient(135deg,#F6D9A8,#E9B872)',
  },
];

export default function WelcomePage() {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    const t = window.setInterval(() => setIndex((i) => (i + 1) % HERO_DISHES.length), 3400);
    return () => window.clearInterval(t);
  }, []);
  const dish = HERO_DISHES[index];

  return (
    <PhoneShell>
      <main className="flex min-h-dvh flex-col px-6 pb-10 pt-10">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-[34px] font-black leading-none">
              Namma <span className="text-indigo">Veedu</span>
            </p>
            <div className="mt-2 h-[6px] w-36 rounded-full bg-peach" />
          </div>
          <Mascot size={76} wave />
        </div>

        <h1 className="mt-7 text-[40px] font-black leading-[1.08]">
          Innaiku enna<br />saapadu?
        </h1>
        <div className="heading-underline" />
        <p className="mt-3 text-[17px] font-bold text-muted">
          Plan meals, share grocery lists,<br />together at home.
        </p>

        {HERO_DISHES.map((d) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={d.name} src={d.img} alt="" aria-hidden className="hidden" />
        ))}
        <div className="nv-hero-float relative mt-8 overflow-hidden rounded-[28px] shadow-card"
          style={{ background: dish.bg }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img key={dish.name} src={dish.img} alt={dish.name}
            className="nv-hero-img h-[280px] w-full object-cover"
            onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
          <Steam className="bottom-24 left-1/2 -translate-x-1/2 scale-150" />
          <span className="nv-sparkle-dot absolute right-5 top-5 text-xl text-[#F2C14E]" aria-hidden>✦</span>
          <span className="nv-sparkle-dot absolute left-6 top-10 text-sm text-white" style={{ animationDelay: '.7s' }} aria-hidden>✦</span>
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-charcoal/65 to-transparent px-5 pb-4 pt-12 text-white">
            <p key={dish.caption} className="nv-fade-up text-lg font-black">{dish.name}</p>
            <p className="text-sm font-bold text-white/85">{dish.caption}</p>
          </div>
        </div>
        <div className="mt-4 flex justify-center gap-2" aria-hidden>
          {HERO_DISHES.map((d, i) => (
            <span key={d.name}
              className={`h-2 rounded-full transition-all duration-300 ${i === index ? 'w-7 bg-indigo' : 'w-2 bg-[#E0D2B8]'}`} />
          ))}
        </div>

        <div className="mt-auto pt-10">
          <Link href="/login" className="btn-primary flex h-[56px] items-center justify-center text-[17px]">
            <span className="nv-shine" aria-hidden />
            Get Started <span className="ml-2" aria-hidden>→</span>
          </Link>
          <p className="mt-5 text-center font-bold text-muted">
            Already have an account?{' '}
            <Link href="/login" className="font-black text-indigo">Log in</Link>
          </p>
        </div>
      </main>
    </PhoneShell>
  );
}
