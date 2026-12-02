import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { parseRoute } from './data/filter';
import { fetchFullDatasets, fetchHeadSlice } from './data/store';
import { useFavorites } from './hooks/useFavorites';
import { SimpleHomePage } from './pages/SimpleHomePage';
import type { Creator } from './types';

export function App() {
  const { toggleFavorite, isFavorite } = useFavorites();
  const initialRoute = useMemo(() => parseRoute(window.location.pathname), []);

  const [creators, setCreators] = useState<Creator[]>([]);
  const [fullLoaded, setFullLoaded] = useState(false);

  const [toast, setToast] = useState<string>('');
  const toastTimerRef = useRef<number | null>(null);

  const notify = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(''), 2200);
  }, []);

  // Staged boot: instant head.json paint -> full women.json + men.json
  useEffect(() => {
    let active = true;
    (async () => {
      const head = await fetchHeadSlice();
      if (!active) return;
      if (head.length > 0) {
        setCreators((prev) => (prev.length === 0 ? head : prev));
      }
      const full = await fetchFullDatasets();
      if (!active) return;
      setCreators(full);
      setFullLoaded(true);
    })();
    return () => {
      active = false;
    };
  }, []);

  // Direct redirect for /@handle deep links
  useEffect(() => {
    if (initialRoute.handle) {
      window.location.replace(`https://x.com/${encodeURIComponent(initialRoute.handle)}`);
    }
  }, [initialRoute.handle]);

  return (
    <>
      <SimpleHomePage
        creators={creators}
        fullLoaded={fullLoaded}
        lang="zh"
        isFavorite={isFavorite}
        onToggleFavorite={toggleFavorite}
        initialChannel={initialRoute.channel || 'women'}
        onNotify={notify}
      />

      {toast && <ToastBanner message={toast} />}
    </>
  );
}

function ToastBanner({ message }: { message: string }) {
  return (
    <div className="fixed bottom-8 left-1/2 z-[70] -translate-x-1/2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-900 shadow-xl">
      {message}
    </div>
  );
}
