'use client';

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { get } from './api';
import type { HomeDetail, MeResponse } from './types';

interface HomeState {
  me: MeResponse | null;
  home: HomeDetail | null;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  selectHome: (homeId: string) => void;
}

const Ctx = createContext<HomeState>({
  me: null, home: null, loading: true, error: null,
  refresh: async () => {}, selectHome: () => {},
});

export const useHome = () => useContext(Ctx);

export function HomeProvider({ children }: { children: ReactNode }) {
  const [me, setMe] = useState<MeResponse | null>(null);
  const [home, setHome] = useState<HomeDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadHome = useCallback(async (homeId: string) => {
    const detail = await get<HomeDetail>(`/homes/${homeId}`);
    setHome(detail);
    window.localStorage.setItem('nv-home-id', homeId);
  }, []);

  const refresh = useCallback(async () => {
    try {
      const meRes = await get<MeResponse>('/users/me');
      setMe(meRes);
      const saved = window.localStorage.getItem('nv-home-id');
      const target =
        meRes.homes.find((h) => h.homeId === saved) ?? meRes.homes[0];
      if (target) await loadHome(target.homeId);
      else setHome(null);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load your home');
    } finally {
      setLoading(false);
    }
  }, [loadHome]);

  useEffect(() => { void refresh(); }, [refresh]);

  const selectHome = useCallback(
    (homeId: string) => { void loadHome(homeId); },
    [loadHome],
  );

  return (
    <Ctx.Provider value={{ me, home, loading, error, refresh, selectHome }}>
      {children}
    </Ctx.Provider>
  );
}
