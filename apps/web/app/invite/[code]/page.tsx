'use client';

import { useParams, useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Mascot } from '@/components/Mascot';
import { PhoneShell } from '@/components/ui';

/** Invite link entry: stores the code, sends the user to login, then onboarding joins. */
export default function InvitePage() {
  const params = useParams<{ code: string }>();
  const router = useRouter();
  useEffect(() => {
    const code = (params.code ?? '').toUpperCase();
    window.localStorage.setItem('nv-invite-code', code);
    router.replace(`/onboarding?code=${encodeURIComponent(code)}`);
  }, [params.code, router]);

  return (
    <PhoneShell>
      <main className="flex min-h-dvh flex-col items-center justify-center gap-4 px-6">
        <Mascot size={96} wave />
        <p className="text-lg font-black">Opening your invite…</p>
      </main>
    </PhoneShell>
  );
}
