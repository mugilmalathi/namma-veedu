'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { get } from '@/lib/api';

const TABS = [
  { href: '/app/today', label: 'Today', icon: 'home' },
  { href: '/app/meals', label: 'Meals', icon: 'pot' },
  { href: '/app/list', label: 'List', icon: 'list' },
  { href: '/app/tracker', label: 'Tracker', icon: 'gym' },
  { href: '/app/more', label: 'More', icon: 'dots' },
] as const;

function TabIcon({ icon, active }: { icon: string; active: boolean }) {
  const stroke = active ? '#3730A3' : '#8A7F73';
  if (icon === 'home') {
    return (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 11 L12 4 L20 11" /><path d="M6 10 V20 H18 V10" /><path d="M10 20 V15 H14 V20" />
      </svg>
    );
  }
  if (icon === 'pot') {
    return (
      <span className="relative inline-flex">
        {/* Food steam / air waves around the Meals toggle icon */}
        <svg className="absolute -top-3 left-1/2 -translate-x-1/2" width="22" height="12" viewBox="0 0 22 12" aria-hidden>
          {[4, 11, 18].map((x, i) => (
            <path key={x} d={`M${x} 11 Q${x - 2.5} 7 ${x} 4 Q${x + 2.5} 1.5 ${x} -1`}
              fill="none" stroke={active ? '#E07856' : '#C9BBA6'} strokeWidth="1.8" strokeLinecap="round"
              style={{ opacity: active ? 1 : 0.55, animation: `nv-steam ${active ? 1.5 : 2.4}s ease-in-out ${i * 0.35}s infinite` }} />
          ))}
        </svg>
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 10 H20" /><path d="M5 10 V17 Q5 20 8 20 H16 Q19 20 19 17 V10" />
          <path d="M9 6.5 Q12 4.5 15 6.5" />
        </svg>
      </span>
    );
  }
  if (icon === 'list') {
    return (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 7 l1.6 1.6 L9 5.2" /><path d="M12 7 H20" />
        <path d="M4 15 l1.6 1.6 L9 13.2" /><path d="M12 15 H20" />
      </svg>
    );
  }
  if (icon === 'gym') {
    return (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M6.5 6.5 V17.5" /><path d="M17.5 6.5 V17.5" />
        <path d="M3.5 9 V15" /><path d="M20.5 9 V15" /><path d="M6.5 12 H17.5" />
      </svg>
    );
  }
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill={stroke}>
      <circle cx="5" cy="12" r="2" /><circle cx="12" cy="12" r="2" /><circle cx="19" cy="12" r="2" />
    </svg>
  );
}

export function BottomNav() {
  const pathname = usePathname();
  const [pending, setPending] = useState(0);
  const activeIndex = Math.max(0, TABS.findIndex((t) => pathname.startsWith(t.href)));

  useEffect(() => {
    const homeId = window.localStorage.getItem('nv-home-id');
    if (!homeId) return;
    get<Array<{ status: string; isMine: boolean }>>(`/homes/${homeId}/grocery`)
      .then((items) =>
        setPending(items.filter((i) => i.isMine && (i.status === 'PENDING' || i.status === 'ACCEPTED' || i.status === 'REASSIGNED')).length),
      )
      .catch(() => {});
  }, [pathname]);

  return (
    <nav className="fixed bottom-3 left-1/2 z-40 w-[calc(100%-24px)] max-w-[406px] -translate-x-1/2">
      <div className="relative flex rounded-full bg-white/95 p-1.5 shadow-card backdrop-blur">
        <span
          className="absolute bottom-1.5 top-1.5 rounded-full bg-indigo-soft transition-transform duration-300 ease-[cubic-bezier(.22,1,.36,1)]"
          style={{
            width: 'calc((100% - 12px) / 5)',
            transform: `translateX(calc(${activeIndex} * 100%))`,
          }}
          aria-hidden
        />
        {TABS.map((tab, i) => {
          const active = i === activeIndex;
          return (
            <Link key={tab.href} href={tab.href}
              className="relative z-10 flex flex-1 flex-col items-center gap-0.5 rounded-full pb-1.5 pt-2.5">
              <span className={active ? 'nv-nav-icon-active relative' : 'relative'}>
                <TabIcon icon={tab.icon} active={active} />
                {tab.icon === 'list' && pending > 0 && (
                  <span className="absolute -right-3 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#E4572E] px-1 text-[11px] font-black text-white">
                    {pending}
                  </span>
                )}
              </span>
              <span className={`text-[11px] font-extrabold ${active ? 'text-indigo' : 'text-muted'}`}>
                {tab.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
