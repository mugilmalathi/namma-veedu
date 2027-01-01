import { useId } from 'react';

type HairStyle = 'long' | 'bun' | 'curly' | 'bob' | 'short' | 'beard' | 'curly-short' | 'bald';
type TopStyle = 'scoop' | 'drape' | 'collar' | 'tee' | 'sweater';

interface AvatarSpec {
  skin: string;
  skinShade: string;
  hair: string;
  hairStyle: HairStyle;
  bg: string;
  deco: string;
  top: string;
  topAccent: string;
  topStyle: TopStyle;
  bindi?: boolean;
  earrings?: boolean;
  glasses?: boolean;
  beard?: boolean;
  lips: string;
}

const AVATARS: Record<string, AvatarSpec> = {
  // Long straight hair, rust top with a drape, gold earrings + bindi.
  'woman-1': {
    skin: '#B07B4F', skinShade: '#9A683F', hair: '#2E1F16', hairStyle: 'long',
    bg: '#FBE3D3', deco: '#F5CDB0', top: '#B84A39', topAccent: '#E8A13D', topStyle: 'drape',
    bindi: true, earrings: true, lips: '#9C4A3C',
  },
  // Neat bun, deep teal top, gold earrings + bindi.
  'woman-2': {
    skin: '#8A5A33', skinShade: '#744A29', hair: '#1C1410', hairStyle: 'bun',
    bg: '#DCEBD2', deco: '#BFD9AE', top: '#1F6F6B', topAccent: '#F2C14E', topStyle: 'scoop',
    bindi: true, earrings: true, lips: '#8C4234',
  },
  // Voluminous curls, mustard top.
  'woman-3': {
    skin: '#E0AC7E', skinShade: '#C99466', hair: '#3A2417', hairStyle: 'curly',
    bg: '#E6E1F7', deco: '#CFC4EE', top: '#E0A526', topAccent: '#B84A39', topStyle: 'scoop',
    earrings: true, lips: '#B45A4A',
  },
  // Auburn bob + glasses, dusty-rose top.
  'woman-4': {
    skin: '#C68863', skinShade: '#AE7350', hair: '#6B3A24', hairStyle: 'bob',
    bg: '#DCEBF7', deco: '#B9D4EE', top: '#C46A7E', topAccent: '#FBE3D3', topStyle: 'scoop',
    glasses: true, lips: '#A34E58',
  },
  // Short black hair, royal-indigo collared shirt.
  'man-1': {
    skin: '#B07B4F', skinShade: '#9A683F', hair: '#211812', hairStyle: 'short',
    bg: '#DCEBF7', deco: '#B9D4EE', top: '#3730A3', topAccent: '#FFFFFF', topStyle: 'collar',
    lips: '#8C5A44',
  },
  // Full beard, olive shirt.
  'man-2': {
    skin: '#8A5A33', skinShade: '#744A29', hair: '#1C1410', hairStyle: 'beard',
    bg: '#FBE3D3', deco: '#F5CDB0', top: '#5F7A3D', topAccent: '#F2E3C2', topStyle: 'collar',
    beard: true, lips: '#7E4C38',
  },
  // Curly hair, terracotta tee with a stripe.
  'man-3': {
    skin: '#D9A066', skinShade: '#BF8750', hair: '#2E1F16', hairStyle: 'curly-short',
    bg: '#DCEBD2', deco: '#BFD9AE', top: '#D96C47', topAccent: '#FBE3D3', topStyle: 'tee',
    lips: '#9C5F42',
  },
  // Bald with salt-and-pepper beard + glasses, slate sweater.
  'man-4': {
    skin: '#A66A42', skinShade: '#8E5834', hair: '#8A8078', hairStyle: 'bald',
    bg: '#E6E1F7', deco: '#CFC4EE', top: '#3E5C6B', topAccent: '#E8A13D', topStyle: 'sweater',
    beard: true, glasses: true, lips: '#7E4C38',
  },
};

export const AVATAR_KEYS = Object.keys(AVATARS);

const CURLS: Array<[number, number, number]> = [
  [30, 40, 9], [33, 30, 10], [42, 23, 10], [53, 22, 10], [63, 26, 10],
  [69, 35, 9], [70, 46, 8], [29, 51, 8], [38, 27, 9], [58, 27, 9],
];
const CURLS_SHORT: Array<[number, number, number]> = [
  [32, 38, 8], [36, 29, 9], [46, 24, 9], [57, 25, 9], [65, 31, 8], [68, 40, 7],
];

export function Avatar({
  name, avatarKey, photoUrl, size = 44,
}: {
  name: string; avatarKey?: string | null; photoUrl?: string | null; size?: number;
}) {
  const clipId = useId().replace(/[^a-zA-Z0-9]/g, '');
  if (photoUrl) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={photoUrl} alt={name} width={size} height={size}
      className="rounded-full object-cover" style={{ width: size, height: size }} />;
  }
  const key = avatarKey && AVATARS[avatarKey] ? avatarKey : 'man-1';
  const a = AVATARS[key];
  const female = key.startsWith('woman');

  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-label={name} role="img" className="shrink-0">
      <defs>
        <clipPath id={clipId}><circle cx="50" cy="50" r="50" /></clipPath>
      </defs>
      <g clipPath={`url(#${clipId})`}>
        {/* Soft tinted backdrop with gentle deco shapes */}
        <rect width="100" height="100" fill={a.bg} />
        <circle cx="84" cy="18" r="16" fill={a.deco} opacity="0.65" />
        <circle cx="10" cy="78" r="13" fill={a.deco} opacity="0.5" />
        <circle cx="16" cy="20" r="3" fill={a.deco} />
        <circle cx="88" cy="66" r="2.6" fill={a.deco} />

        {/* Back hair (long / bob) falls behind the shoulders */}
        {a.hairStyle === 'long' && (
          <path d="M25 90 C19 46 29 23 50 23 C71 23 81 46 75 90 L61 90 C65 60 63 42 50 40 C37 42 35 60 39 90 Z" fill={a.hair} />
        )}
        {a.hairStyle === 'bob' && (
          <path d="M27 74 C22 42 32 24 50 24 C68 24 78 42 73 74 L62 74 C65 54 62 41 50 40 C38 41 35 54 38 74 Z" fill={a.hair} />
        )}

        {/* Neck + clothing */}
        <rect x="43.5" y="60" width="13" height="15" rx="5" fill={a.skin} />
        <ellipse cx="50" cy="65" rx="7" ry="3.4" fill={a.skinShade} opacity="0.55" />
        <path d="M12 100 C16 80 30 72 50 72 C70 72 84 80 88 100 Z" fill={a.top} />
        {a.topStyle === 'scoop' && (
          <>
            <path d="M39 72.5 Q50 84 61 72.5 L57 71 Q50 78.5 43 71 Z" fill={a.skin} />
            <path d="M39 72.5 Q50 84 61 72.5" stroke={a.topAccent} strokeWidth="2.4" fill="none" strokeLinecap="round" />
          </>
        )}
        {a.topStyle === 'drape' && (
          <>
            <path d="M40 72 Q50 82 60 72 L56.5 70.5 Q50 77 43.5 70.5 Z" fill={a.skin} />
            <path d="M24 100 L58 73 L66 77 L38 100 Z" fill={a.topAccent} opacity="0.9" />
            <path d="M24 100 L58 73" stroke="#FFF3D6" strokeWidth="1.8" strokeLinecap="round" />
          </>
        )}
        {a.topStyle === 'collar' && (
          <>
            <path d="M42 71 L50 80 L58 71 L54 69.5 L50 74.5 L46 69.5 Z" fill={a.skin} />
            <path d="M41 70.5 L50 80 L45.5 84 L37 74 Z" fill={a.topAccent} opacity="0.92" />
            <path d="M59 70.5 L50 80 L54.5 84 L63 74 Z" fill={a.topAccent} opacity="0.92" />
            <circle cx="50" cy="88" r="1.7" fill={a.topAccent} />
            <circle cx="50" cy="94.5" r="1.7" fill={a.topAccent} />
          </>
        )}
        {a.topStyle === 'tee' && (
          <>
            <path d="M40 71.5 Q50 80 60 71.5 L56 70 Q50 75.5 44 70 Z" fill={a.topAccent} />
            <rect x="14" y="88" width="72" height="4.5" fill={a.topAccent} opacity="0.85" />
          </>
        )}
        {a.topStyle === 'sweater' && (
          <>
            <path d="M40 71 Q50 79 60 71 L60 76 Q50 84 40 76 Z" fill={a.topAccent} />
            <path d="M20 92 H80" stroke={a.topAccent} strokeWidth="3" strokeLinecap="round" opacity="0.7" />
          </>
        )}

        {/* Ears + face */}
        <circle cx="31" cy="49" r="4.2" fill={a.skin} />
        <circle cx="69" cy="49" r="4.2" fill={a.skin} />
        <ellipse cx="50" cy="47" rx="19" ry="21" fill={a.skin} />

        {/* Beard hugs the jaw, mouth redrawn on top below */}
        {a.beard && (
          <path
            d="M32.5 50 C33 65 40 71.5 50 71.5 C60 71.5 67 65 67.5 50 C65 60 58 64.5 50 64.5 C42 64.5 35 60 32.5 50 Z"
            fill={a.hair}
          />
        )}

        {/* Cheeks, brows, eyes, nose, smile */}
        <ellipse cx="38.5" cy="55" rx="4.4" ry="2.8" fill="#E88B6D" opacity="0.45" />
        <ellipse cx="61.5" cy="55" rx="4.4" ry="2.8" fill="#E88B6D" opacity="0.45" />
        <path d="M38.5 42.5 Q43 40.2 47.5 42.2" stroke={a.hair} strokeWidth="2.2" fill="none" strokeLinecap="round" />
        <path d="M52.5 42.2 Q57 40.2 61.5 42.5" stroke={a.hair} strokeWidth="2.2" fill="none" strokeLinecap="round" />
        <ellipse cx="43" cy="48" rx="2.7" ry="3.3" fill="#26221F" />
        <ellipse cx="57" cy="48" rx="2.7" ry="3.3" fill="#26221F" />
        <circle cx="44" cy="46.8" r="1" fill="#FFFFFF" />
        <circle cx="58" cy="46.8" r="1" fill="#FFFFFF" />
        {female && (
          <>
            <path d="M40.2 45.6 L38.4 44.2" stroke="#26221F" strokeWidth="1.7" strokeLinecap="round" />
            <path d="M59.8 45.6 L61.6 44.2" stroke="#26221F" strokeWidth="1.7" strokeLinecap="round" />
          </>
        )}
        <path d="M50 50.5 Q51.6 54 49.6 55.4" stroke={a.skinShade} strokeWidth="1.8" fill="none" strokeLinecap="round" />
        {a.beard ? (
          <path d="M44.5 59.5 Q50 63.5 55.5 59.5" stroke="#F3D9C8" strokeWidth="2.6" fill="none" strokeLinecap="round" />
        ) : (
          <path d="M43.5 58.5 Q50 64 56.5 58.5" stroke={a.lips} strokeWidth="2.8" fill="none" strokeLinecap="round" />
        )}
        {a.bindi && <circle cx="50" cy="40.5" r="1.9" fill="#B84A39" />}

        {/* Front hair */}
        {a.hairStyle === 'long' && (
          <path d="M30.5 46 C29 30 38 24.5 50 24.5 C62 24.5 71 30 69.5 46 C66 35 58 30.5 50 30.5 C42 30.5 34 35 30.5 46 Z" fill={a.hair} />
        )}
        {a.hairStyle === 'bob' && (
          <path d="M30.5 45 C30 31 39 25 50 25 C61 25 70 31 69.5 45 C65 34.5 57 31 48 31.5 C40 32 33.5 36.5 30.5 45 Z" fill={a.hair} />
        )}
        {a.hairStyle === 'bun' && (
          <>
            <circle cx="50" cy="21" r="9" fill={a.hair} />
            <circle cx="46.5" cy="18" r="3" fill="#FFFFFF" opacity="0.14" />
            <path d="M30.5 47 C29.5 31 38 25.5 50 25.5 C62 25.5 70.5 31 69.5 47 C65 36 58 32 50 32 C42 32 35 36 30.5 47 Z" fill={a.hair} />
          </>
        )}
        {a.hairStyle === 'curly' && (
          <g fill={a.hair}>
            {CURLS.map(([cx, cy, r], i) => <circle key={i} cx={cx} cy={cy} r={r} />)}
          </g>
        )}
        {(a.hairStyle === 'short' || a.hairStyle === 'beard') && (
          <path d="M31 45 C31.5 31 39 26 50 26 C61 26 68.5 31 69 45 C64 35.5 57.5 32.5 50 32.5 C42.5 32.5 36 35.5 31 45 Z" fill={a.hair} />
        )}
        {a.hairStyle === 'curly-short' && (
          <g fill={a.hair}>
            {CURLS_SHORT.map(([cx, cy, r], i) => <circle key={i} cx={cx} cy={cy} r={r} />)}
          </g>
        )}
        {a.hairStyle === 'bald' && (
          <path d="M38 33 Q44 27.5 52 27.8" stroke="#FFFFFF" strokeWidth="3" fill="none" strokeLinecap="round" opacity="0.35" />
        )}

        {/* Accessories */}
        {a.earrings && (
          <>
            <circle cx="30.5" cy="55" r="2.3" fill="#E8A13D" />
            <circle cx="69.5" cy="55" r="2.3" fill="#E8A13D" />
          </>
        )}
        {a.glasses && (
          <g stroke="#3A3230" strokeWidth="2.3" fill="rgba(255,255,255,0.14)">
            <circle cx="43" cy="48" r="7.6" />
            <circle cx="57" cy="48" r="7.6" />
            <path d="M50.6 47.4 H49.4" fill="none" strokeLinecap="round" />
            <path d="M35.4 46.5 L31.5 44.8 M64.6 46.5 L68.5 44.8" fill="none" strokeLinecap="round" />
          </g>
        )}
      </g>
    </svg>
  );
}
