const SKIN: Record<string, string> = {
  'woman-1': '#B07B4F', 'woman-2': '#8A5A33', 'man-1': '#B07B4F',
  'man-2': '#8A5A33', 'man-3': '#D9A066', 'woman-3': '#D9A066',
};
export const AVATAR_KEYS = Object.keys(SKIN);

export function Avatar({
  name, avatarKey, photoUrl, size = 44,
}: {
  name: string; avatarKey?: string | null; photoUrl?: string | null; size?: number;
}) {
  if (photoUrl) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={photoUrl} alt={name} width={size} height={size}
      className="rounded-full object-cover" style={{ width: size, height: size }} />;
  }
  const key = avatarKey && SKIN[avatarKey] ? avatarKey : 'man-1';
  const skin = SKIN[key];
  const female = key.startsWith('woman');
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-label={name} role="img">
      <circle cx="50" cy="50" r="50" fill="#FBE3D3" />
      {female && <path d="M24 78 Q18 30 50 24 Q82 30 76 78 L64 78 Q70 44 50 40 Q30 44 36 78 Z" fill="#3B2A20" />}
      <circle cx="50" cy="48" r="19" fill={skin} />
      {!female && <path d="M31 46 Q33 27 50 27 Q67 27 69 46 Q60 34 50 34 Q40 34 31 46Z" fill="#2B211B" />}
      <circle cx="43" cy="48" r="2.6" fill="#26221F" />
      <circle cx="57" cy="48" r="2.6" fill="#26221F" />
      <path d="M44 56 Q50 61 56 56" stroke="#26221F" strokeWidth="2.6" fill="none" strokeLinecap="round" />
      <path d="M24 100 Q28 76 50 76 Q72 76 76 100 Z" fill="#3730C9" />
    </svg>
  );
}
