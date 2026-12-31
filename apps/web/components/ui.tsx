'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Mascot } from './Mascot';

export function PhoneShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-dvh bg-[#F3EAD9]">
      <div className="relative mx-auto min-h-dvh w-full max-w-[430px] bg-ivory shadow-[0_0_60px_rgba(84,62,32,0.18)]">
        {children}
      </div>
    </div>
  );
}

export function PageHeader({
  title, subtitle, right,
}: { title: string; subtitle?: string; right?: ReactNode }) {
  return (
    <header className="relative px-5 pt-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="relative inline-block text-[30px] font-black leading-tight">
            <span className="absolute -right-4 top-1 -z-0 h-8 w-16 rounded-full bg-peach/80 blur-[2px]" aria-hidden />
            <span className="relative">{title}</span>
          </h1>
          <div className="heading-underline" />
          {subtitle && <p className="mt-2.5 text-sm font-bold text-muted">{subtitle}</p>}
        </div>
        <div className="flex items-center gap-2">
          {right}
          <div className="opacity-95"><Mascot size={52} wave /></div>
        </div>
      </div>
    </header>
  );
}

export function Sheet({
  open, onClose, title, children,
}: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  const [closing, setClosing] = useState(false);
  if (!open) return null;
  const close = () => {
    setClosing(true);
    window.setTimeout(() => { setClosing(false); onClose(); }, 230);
  };
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      <button aria-label="Close" onClick={close} className="absolute inset-0 bg-charcoal/40 backdrop-blur-[2px]" />
      <div className={`relative max-h-[88dvh] w-full max-w-[430px] overflow-y-auto rounded-t-[28px] bg-cream px-5 pb-8 pt-3 shadow-card ${closing ? 'nv-sheet-closing' : 'nv-sheet'}`}>
        <div className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-[#E7DCC8]" />
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-black">{title}</h2>
          <button onClick={close} aria-label="Close sheet"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-ivory text-lg font-black">×</button>
        </div>
        {children}
      </div>
    </div>
  );
}

let toastId = 0;
export function useToast() {
  const [toast, setToast] = useState<{ id: number; text: string } | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const show = (text: string) => {
    window.clearTimeout(timer.current);
    setToast({ id: ++toastId, text });
    timer.current = window.setTimeout(() => setToast(null), 2500);
  };
  const node = toast ? (
    <SwipeToast key={toast.id} text={toast.text} onDismiss={() => setToast(null)} />
  ) : null;
  return { show, node };
}

function SwipeToast({ text, onDismiss }: { text: string; onDismiss: () => void }) {
  const [dx, setDx] = useState(0);
  const startX = useRef<number | null>(null);
  return (
    <div className="fixed inset-x-0 top-4 z-[60] flex justify-center px-5">
      <div
        className="nv-toast w-full max-w-[390px] touch-pan-y rounded-full bg-charcoal px-5 py-3 text-center text-sm font-extrabold text-white shadow-card"
        style={{ transform: `translateX(${dx}px)`, opacity: 1 - Math.min(Math.abs(dx) / 160, 0.7) }}
        onTouchStart={(e) => { startX.current = e.touches[0].clientX; }}
        onTouchMove={(e) => {
          if (startX.current !== null) setDx(e.touches[0].clientX - startX.current);
        }}
        onTouchEnd={() => { if (Math.abs(dx) > 70) onDismiss(); else setDx(0); }}
        onClick={onDismiss}
        role="status"
      >
        {text}
      </div>
    </div>
  );
}

export function Steam({ className = '' }: { className?: string }) {
  return (
    <div className={`nv-steam pointer-events-none absolute h-8 w-14 ${className}`} aria-hidden>
      <span style={{ left: 6 }} />
      <span style={{ left: 24, animationDelay: '.55s' }} />
      <span style={{ left: 42, animationDelay: '1.1s' }} />
    </div>
  );
}

export function LeafConfetti() {
  const leaves = Array.from({ length: 14 }, (_, i) => i);
  return (
    <div className="pointer-events-none absolute inset-x-0 -top-2 z-10 flex justify-between px-2" aria-hidden>
      {leaves.map((i) => (
        <span key={i} className="nv-leaf-piece block h-2.5 w-4 rounded-[999px_0_999px_0]"
          style={{
            background: i % 3 === 0 ? '#F2C14E' : '#7FB069',
            animationDelay: `${(i % 7) * 0.07}s`,
          }} />
      ))}
    </div>
  );
}

export function SlimTick() {
  return (
    <svg width="34" height="22" viewBox="0 0 34 22" aria-hidden>
      <path d="M3 12 L12 20 L31 2" fill="none" stroke="#3E7C3A" strokeWidth="3.4"
        strokeLinecap="round" strokeLinejoin="round" className="nv-check-path" />
    </svg>
  );
}

export function useNowMinute() {
  const [, setTick] = useState(0);
  useEffect(() => {
    const t = window.setInterval(() => setTick((v) => v + 1), 60_000);
    return () => window.clearInterval(t);
  }, []);
  return new Date();
}
