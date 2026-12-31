'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Mascot } from '@/components/Mascot';
import { PhoneShell } from '@/components/ui';
import { get } from '@/lib/api';
import { supabase } from '@/lib/supabase';
import type { MeResponse } from '@/lib/types';

export default function AuthCallbackPage() {
  const router = useRouter();
  useEffect(() => {
    (async () => {
      // supabase-js parses the OAuth hash/code from the URL automatically.
      await supabase().auth.getSession();
      try {
        const me = await get<MeResponse>('/users/me');
        router.replace(me.homes.length > 0 ? '/onboarding?mode=select' : '/onboarding');
      } catch {
        router.replace('/login');
      }
    })();
  }, [router]);

  return (
    <PhoneShell>
      <main className="flex min-h-dvh flex-col items-center justify-center gap-4 px-6">
        <Mascot size={96} wave />
        <p className="text-lg font-black">Opening your home…</p>
      </main>
    </PhoneShell>
  );
}
