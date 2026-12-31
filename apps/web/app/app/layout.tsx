'use client';

import { useRouter } from 'next/navigation';
import { useEffect, type ReactNode } from 'react';
import { BottomNav } from '@/components/BottomNav';
import { Mascot } from '@/components/Mascot';
import { PhoneShell } from '@/components/ui';
import { HomeProvider, useHome } from '@/lib/home-context';

function Gate({ children }: { children: ReactNode }) {
  const { me, home, loading, error } = useHome();
  const router = useRouter();

  useEffect(() => {
    if (!loading && me && me.homes.length === 0) router.replace('/onboarding');
    if (!loading && error) router.replace('/login');
  }, [loading, me, error, router]);

  if (loading || !home) {
    return (
      <main className="flex min-h-dvh flex-col items-center justify-center gap-4">
        <Mascot size={96} wave />
        <p className="font-black text-muted">Opening your home…</p>
      </main>
    );
  }
  return (
    <>
      <div className="pb-32">{children}</div>
      <BottomNav />
    </>
  );
}

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <PhoneShell>
      <HomeProvider>
        <Gate>{children}</Gate>
      </HomeProvider>
    </PhoneShell>
  );
}
