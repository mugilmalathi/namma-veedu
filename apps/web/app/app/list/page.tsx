'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Avatar } from '@/components/Avatar';
import { EmptyBasket } from '@/components/Mascot';
import { LeafConfetti, PageHeader, Sheet, SlimTick, useToast } from '@/components/ui';
import { del, get, post, uploadPhoto } from '@/lib/api';
import { useHome } from '@/lib/home-context';
import type { GroceryItem } from '@/lib/types';

const ITEM_ICONS: Array<[RegExp, string, string]> = [
  [/milk|paal/i, '🥛', 'bg-powder'],
  [/tomato/i, '🍅', 'bg-peach'],
  [/egg|muttai/i, '🥚', 'bg-lavender'],
  [/onion|vengayam/i, '🧅', 'bg-peach'],
  [/rice|arisi/i, '🍚', 'bg-sage'],
  [/coffee|tea/i, '☕', 'bg-peach'],
  [/banana|vazhai/i, '🍌', 'bg-[#F7E8C9]'],
  [/chicken|kozhi/i, '🍗', 'bg-peach'],
];
function itemIcon(name: string): [string, string] {
  for (const [re, icon, bg] of ITEM_ICONS) if (re.test(name)) return [icon, bg];
  return ['🧺', 'bg-lavender'];
}

export default function ListPage() {
  const { me, home } = useHome();
  const toast = useToast();
  const [items, setItems] = useState<GroceryItem[]>([]);
  const [addOpen, setAddOpen] = useState(false);
  const [name, setName] = useState('');
  const [quantity, setQuantity] = useState('');
  const [assigneeId, setAssigneeId] = useState('');
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [celebrating, setCelebrating] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const load = useCallback(async () => {
    if (!home) return;
    setItems(await get<GroceryItem[]>(`/homes/${home.id}/grocery`));
  }, [home]);

  useEffect(() => { void load().catch(() => {}); }, [load]);
  useEffect(() => {
    if (home && !assigneeId) {
      const member = home.members.find((m) => m.role === 'MEMBER');
      setAssigneeId(member?.userId ?? me?.profile.id ?? '');
    }
  }, [home, assigneeId, me]);

  if (!me || !home) return null;
  const isAdmin = home.myRole === 'ADMIN';
  const active = items.filter((i) => ['PENDING', 'ACCEPTED', 'REASSIGNED'].includes(i.status));
  const done = items.filter((i) => ['BOUGHT', 'ALREADY_HOME'].includes(i.status));

  async function act(fn: () => Promise<unknown>, message: string, celebrateId?: string) {
    setBusy(true);
    try {
      await fn();
      toast.show(message);
      if (celebrateId) {
        setCelebrating(celebrateId);
        window.setTimeout(() => setCelebrating(null), 1400);
      }
      await load();
    } catch (e) {
      toast.show(e instanceof Error ? e.message : 'Something went wrong');
    } finally { setBusy(false); }
  }

  const reply = (item: GroceryItem, value: string, message: string) =>
    act(() => post(`/homes/${home!.id}/grocery/${item.id}/reply`, { reply: value }), message);

  async function addItem() {
    if (!name.trim()) { toast.show('Item name sollunga'); return; }
    await act(
      () => post(`/homes/${home!.id}/grocery`, {
        name: name.trim(), quantity: quantity.trim(), assigneeId, photoUrl,
      }),
      'Item assigned',
    );
    setAddOpen(false); setName(''); setQuantity(''); setPhotoUrl(null);
  }

  function statusLine(item: GroceryItem): string {
    if (item.status === 'PENDING') return item.isMine ? 'Unakku assign pannirukaanga' : `Waiting for ${item.assignee.name}`;
    if (item.status === 'ACCEPTED') return item.isMine ? 'Nee vaangittu varen-nu sollita' : `${item.assignee.name} vaangittu varuvaanga`;
    if (item.status === 'REASSIGNED') return item.isMine ? 'Late aagum-nu sollitaanga, nee vaangu' : 'Admin vaanguvaanga';
    if (item.status === 'BOUGHT') return `Bought · ${item.assignee.name}`;
    return 'Veetlaye irukku';
  }

  function renderItem(item: GroceryItem, index: number, actions = true) {
    const [icon, bg] = itemIcon(item.name);
    const isDone = ['BOUGHT', 'ALREADY_HOME'].includes(item.status);
    return (
      <article key={item.id}
        className="nv-cascade relative overflow-hidden rounded-bento bg-white p-4 shadow-card"
        style={{ animationDelay: `${index * 70}ms` }}>
        {celebrating === item.id && <LeafConfetti />}
        <div className="flex items-center gap-3">
          {item.photoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={item.photoUrl} alt={item.name} className="h-12 w-12 rounded-full object-cover" />
          ) : (
            <span className={`flex h-12 w-12 items-center justify-center rounded-full text-[22px] ${bg}`}>{icon}</span>
          )}
          <div className="min-w-0 flex-1">
            <p className={`truncate text-[17px] font-black ${isDone ? 'text-muted line-through decoration-[#3E7C3A] decoration-2' : ''}`}>
              {item.name}
            </p>
            <p className="truncate text-sm font-bold text-muted">
              {[item.quantity, statusLine(item)].filter(Boolean).join(' · ')}
            </p>
          </div>
          {isAdmin && (
            <span className="flex shrink-0 items-center gap-1.5 rounded-full bg-ivory py-1 pl-1 pr-2.5 text-[12px] font-black">
              <Avatar name={item.assignee.name} avatarKey={item.assignee.avatarKey}
                photoUrl={item.assignee.profilePhotoUrl} size={22} />
              For {item.isMine ? 'you' : item.assignee.name}
            </span>
          )}
          {isAdmin && !isDone && (
            <button aria-label={`Delete ${item.name}`} disabled={busy}
              onClick={() => act(() => del(`/homes/${home!.id}/grocery/${item.id}`), 'Item removed')}
              className="shrink-0 rounded-full bg-ivory px-2.5 py-2 text-sm">🗑</button>
          )}
        </div>

        {actions && item.status === 'PENDING' && item.isMine && (
          <div className="mt-3.5 flex gap-2 overflow-x-auto pb-0.5">
            <button disabled={busy} onClick={() => reply(item, 'VAANGITTU_VAREN', 'Vaangittu varen-nu sollita')}
              className="shrink-0 rounded-full bg-sage px-4 py-2.5 text-sm font-black transition active:scale-95">
              Vaangittu varen
            </button>
            <button disabled={busy} onClick={() => reply(item, 'LATE_AAGUM', 'Admin-ku solliten')}
              className="shrink-0 rounded-full bg-peach px-4 py-2.5 text-sm font-black transition active:scale-95">
              Late aagum, neeye vaangu
            </button>
            <button disabled={busy} onClick={() => reply(item, 'VEETLAYE_IRUKKU', 'Veetlaye irukku, done')}
              className="shrink-0 rounded-full bg-lavender px-4 py-2.5 text-sm font-black transition active:scale-95">
              Veetlaye irukku
            </button>
          </div>
        )}

        {actions && (item.status === 'ACCEPTED' || item.status === 'REASSIGNED') && item.isMine && (
          <button disabled={busy}
            onClick={() => act(
              () => post(`/homes/${home!.id}/grocery/${item.id}/bought`),
              'Vaangiten! Semma', item.id,
            )}
            className="btn-primary mt-3.5 flex h-[48px] w-full items-center justify-center">
            <span className="nv-shine" aria-hidden /> Vaangiten ✓
          </button>
        )}

        {isDone && (
          <div className="mt-3 flex items-center gap-2">
            <span className="flex items-center gap-2 rounded-full bg-sage px-3.5 py-1.5 text-sm font-black text-[#3E7C3A]">
              <SlimTick /> {item.status === 'BOUGHT' ? 'Bought' : 'Done'}
            </span>
            {(item.isMine || isAdmin) && (
              <button disabled={busy}
                onClick={() => act(() => post(`/homes/${home!.id}/grocery/${item.id}/undo`), 'Back to pending')}
                className="rounded-full bg-ivory px-3.5 py-1.5 text-sm font-black">
                Undo
              </button>
            )}
          </div>
        )}
      </article>
    );
  }

  return (
    <main>
      {toast.node}
      <PageHeader
        title="List"
        subtitle={`🧺 ${active.length} item${active.length === 1 ? '' : 's'} · ${isAdmin ? 'All assignments' : 'Assigned to you'}`}
      />

      {/* Section 1: food list (add + see everything) */}
      <section className="px-5 pt-5">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-black">🛒 Food list</h2>
          {isAdmin && (
            <button onClick={() => setAddOpen(true)}
              className="btn-primary flex h-10 items-center px-5 text-sm">
              <span className="nv-shine" aria-hidden /> + Add item
            </button>
          )}
        </div>
        <div className="space-y-3">
          {active.map((item, i) => renderItem(item, i, false))}
          {done.map((item, i) => renderItem(item, active.length + i, false))}
        </div>
      </section>

      {/* Section 2: Vaangittu vaa (items assigned to me, reply here) */}
      <section className="px-5 pt-7">
        <h2 className="mb-1 text-lg font-black">🧺 Vaangittu vaa</h2>
        <p className="mb-3 text-sm font-bold text-muted">
          {isAdmin ? 'Items assigned to you to buy' : 'Admin assigned these to you — reply here'}
        </p>
        <div className="space-y-3">
          {active.filter((i) => i.isMine).map((item, i) => renderItem(item, i, true))}
          {active.filter((i) => i.isMine).length === 0 && (
            <p className="rounded-2xl bg-sage/70 px-4 py-3.5 text-sm font-bold text-[#3E7C3A]">
              ✓ Nothing to buy for you right now.
            </p>
          )}
        </div>
      </section>

      <section className="space-y-3 px-5 pt-5">

        {items.length === 0 && (
          <div className="flex flex-col items-center px-4 pt-8 text-center">
            <EmptyBasket size={128} />
            <h2 className="mt-4 text-xl font-black">
              {isAdmin ? 'List empty-a irukku' : 'Nothing assigned to you'}
            </h2>
            <p className="mt-2 font-bold text-muted">
              {isAdmin
                ? 'Add an item and assign who should buy it on the way home.'
                : 'When the Admin assigns an item to you, it will appear here for your reply.'}
            </p>
          </div>
        )}

        {!isAdmin && (
          <p className="rounded-2xl bg-peach/70 px-4 py-3.5 text-sm font-bold text-[#8A4B12]">
            🔒 Only Admin adds items and assigns who should buy them.
            {items.length === 0
              ? ' When something is assigned to you, it will show up here.'
              : ' Your items are above.'}
          </p>
        )}

      </section>

      <Sheet open={addOpen} onClose={() => setAddOpen(false)} title="Add item">
        <label className="mb-2 block text-[12px] font-black uppercase tracking-wider text-muted">Item</label>
        <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Milk" />
        <label className="mb-2 mt-4 block text-[12px] font-black uppercase tracking-wider text-muted">Quantity</label>
        <input className="input" value={quantity} onChange={(e) => setQuantity(e.target.value)} placeholder="1 litre" />

        <p className="mb-2 mt-5 text-[12px] font-black uppercase tracking-wider text-muted">Yaaru vaanganum?</p>
        <div className="flex flex-wrap gap-2">
          {home.members.map((m) => (
            <button key={m.userId} onClick={() => setAssigneeId(m.userId)}
              className={`flex items-center gap-2 rounded-full py-1.5 pl-1.5 pr-4 font-extrabold transition active:scale-95 ${
                assigneeId === m.userId ? 'bg-indigo text-white shadow-glow' : 'bg-ivory'
              }`}>
              <Avatar name={m.name} avatarKey={m.avatarKey} photoUrl={m.profilePhotoUrl} size={30} />
              {m.isMe ? `${m.name} (Admin)` : m.name}
            </button>
          ))}
        </div>

        <div className="mt-5 flex items-center gap-3">
          {photoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={photoUrl} alt="Item" className="h-14 w-14 rounded-2xl object-cover" />
          ) : (
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-ivory text-xl">🧺</div>
          )}
          <button onClick={() => fileRef.current?.click()}
            className="rounded-full bg-ivory px-4 py-2.5 font-black">
            {photoUrl ? 'Change photo' : 'Add item photo'}
          </button>
          <input ref={fileRef} type="file" accept="image/*" className="hidden"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              try { setPhotoUrl(await uploadPhoto('grocery-photos', file)); }
              catch (err) { toast.show(err instanceof Error ? err.message : 'Upload failed'); }
            }} />
        </div>

        <button onClick={addItem} disabled={busy}
          className="btn-primary mt-6 flex h-[52px] w-full items-center justify-center disabled:opacity-60">
          <span className="nv-shine" aria-hidden /> {busy ? 'Adding…' : 'Add & assign'}
        </button>
      </Sheet>
    </main>
  );
}
