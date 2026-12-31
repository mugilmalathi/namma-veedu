'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { PageHeader, useToast } from '@/components/ui';
import { get, patch } from '@/lib/api';
import type { AppNotification } from '@/lib/types';

const ICONS: Record<string, [string, string]> = {
  GROCERY_ASSIGNED: ['🧺', 'bg-lavender'],
  GROCERY_REPLY: ['💬', 'bg-powder'],
  GROCERY_BOUGHT: ['✓', 'bg-sage'],
  SUGGESTION_RECEIVED: ['✦', 'bg-peach'],
  SUGGESTION_DECIDED: ['✦', 'bg-sage'],
  MEAL_UPDATED: ['🍽', 'bg-peach'],
  MEMBER_JOINED: ['🏠', 'bg-sage'],
};

function tabHref(n: AppNotification): string {
  const tab = n.data?.tab;
  if (tab === 'list') return '/app/list';
  if (tab === 'suggestions') return '/app/suggestions';
  if (tab === 'more') return '/app/more';
  return '/app/today';
}

export default function NotificationsPage() {
  const toast = useToast();
  const [items, setItems] = useState<AppNotification[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setItems(await get<AppNotification[]>('/notifications'));
    setLoading(false);
  }, []);
  useEffect(() => { void load().catch(() => setLoading(false)); }, [load]);

  const unread = items.filter((n) => !n.readAt).length;

  return (
    <main>
      {toast.node}
      <PageHeader title="Notifications" subtitle={unread > 0 ? `${unread} unread` : 'All caught up'} />
      <section className="space-y-3 px-5 pt-5">
        {unread > 0 && (
          <button
            onClick={async () => {
              await patch('/notifications/read-all', {});
              await load();
              toast.show('All marked read');
            }}
            className="font-black text-indigo">
            Mark all read
          </button>
        )}
        {items.map((n, i) => {
          const [icon, bg] = ICONS[n.type] ?? ['🔔', 'bg-ivory'];
          return (
            <Link key={n.id} href={tabHref(n)}
              onClick={() => { void patch(`/notifications/${n.id}/read`, {}); }}
              className={`nv-cascade flex items-center gap-3 rounded-bento p-4 shadow-card transition active:scale-[.98] ${n.readAt ? 'bg-white/70' : 'bg-white'}`}
              style={{ animationDelay: `${i * 60}ms` }}>
              <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-lg ${bg}`}>{icon}</span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-black">{n.title}</span>
                {n.body && <span className="block truncate text-sm font-bold text-muted">{n.body}</span>}
                <span className="text-[12px] font-bold text-muted">
                  {new Date(n.createdAt).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}
                </span>
              </span>
              {!n.readAt && <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#E4572E]" aria-label="Unread" />}
            </Link>
          );
        })}
        {!loading && items.length === 0 && (
          <div className="flex flex-col items-center pt-10 text-center">
            <svg width="110" height="110" viewBox="0 0 110 110" className="nv-bob" aria-hidden>
              <path d="M55 18 a30 30 0 0 1 30 30 c0 18 6 24 10 28 H15 c4-4 10-10 10-28 a30 30 0 0 1 30-30z" fill="#F2C14E" />
              <circle cx="55" cy="86" r="8" fill="#E07856" />
              <path d="M38 52 q5 5 10 0 M62 52 q5 5 10 0" stroke="#26221F" strokeWidth="3.4" fill="none" strokeLinecap="round" />
              <text x="84" y="26" fontSize="17" fontWeight="900" fill="#7A7168">z</text>
              <text x="94" y="14" fontSize="13" fontWeight="900" fill="#7A7168">z</text>
            </svg>
            <h2 className="mt-4 text-xl font-black">No notifications yet</h2>
            <p className="mt-2 font-bold text-muted">
              Grocery assignments, replies and suggestions will show up here.
            </p>
          </div>
        )}
      </section>
    </main>
  );
}
