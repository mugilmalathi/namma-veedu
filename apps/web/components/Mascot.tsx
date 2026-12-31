export function Mascot({ size = 72, wave = false }: { size?: number; wave?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" className="nv-bob" aria-hidden>
      <path d="M14 46 L50 18 L86 46 L77 46 L50 27 L23 46 Z" fill="#E07856" />
      <path d="M24 44 L76 44 L76 76 Q76 85 67 85 L33 85 Q24 85 24 76 Z" fill="#FFF7E8" stroke="#F0D9BE" strokeWidth="2" />
      <g style={wave ? { transformOrigin: '76px 52px', animation: 'nv-wave-arm 1.6s ease-in-out infinite' } : undefined}>
        <path d="M76 54 Q88 48 90 38" stroke="#F2B183" strokeWidth="6" fill="none" strokeLinecap="round" />
      </g>
      <path d="M24 54 Q13 50 11 42" stroke="#F2B183" strokeWidth="6" fill="none" strokeLinecap="round" />
      <path d="M50 50 c-3-4-10-1-8 4 c1 4 8 7 8 7 s7-3 8-7 c2-5-5-8-8-4z" fill="#E07856" />
      <circle cx="40" cy="66" r="3.4" fill="#26221F" />
      <circle cx="60" cy="66" r="3.4" fill="#26221F" />
      <ellipse cx="33" cy="72" rx="4.5" ry="3" fill="#F6C6A5" />
      <ellipse cx="67" cy="72" rx="4.5" ry="3" fill="#F6C6A5" />
      <path d="M43 73 Q50 79 57 73" stroke="#26221F" strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M68 16 Q78 6 86 10 Q82 20 70 20 Z" fill="#7FB069" />
      <ellipse cx="40" cy="89" rx="6" ry="3.4" fill="#F2B183" />
      <ellipse cx="60" cy="89" rx="6" ry="3.4" fill="#F2B183" />
    </svg>
  );
}

export function EmptyBasket({ size = 120 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" className="nv-swing" aria-hidden>
      <path d="M34 52 Q60 18 86 52" stroke="#C98B5E" strokeWidth="6" fill="none" strokeLinecap="round" />
      <path d="M24 52 L96 52 L88 96 Q87 104 78 104 L42 104 Q33 104 32 96 Z" fill="#F2C894" />
      <path d="M24 52 L96 52 L93 68 L27 68 Z" fill="#E8AE72" />
      <circle cx="50" cy="82" r="3.6" fill="#26221F" />
      <circle cx="70" cy="82" r="3.6" fill="#26221F" />
      <path d="M53 91 Q60 96 67 91" stroke="#26221F" strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M82 30 Q94 20 102 26 Q97 37 84 36 Z" fill="#7FB069" />
      <path d="M18 34 l2.4 5 5 2.4 -5 2.4 -2.4 5 -2.4-5 -5-2.4 5-2.4z" fill="#F2C14E" className="nv-sparkle-dot" />
    </svg>
  );
}
