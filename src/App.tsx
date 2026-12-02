import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { parseRoute } from './data/filter';
import { UI_I18N } from './data/i18n';
import { fetchFullDatasets, fetchHeadSlice } from './data/store';
import { useFavorites } from './hooks/useFavorites';
import { SimpleHomePage } from './pages/SimpleHomePage';
import type { Creator, Lang } from './types';

const LANG_KEY = 'gs_lang_v1';
const VALID_LANGS: readonly Lang[] = ['zh', 'en', 'ko', 'ja', 'vi'];

function readInitialLang(): Lang {
  try {
    const saved = localStorage.getItem(LANG_KEY) as Lang | null;
    if (saved && VALID_LANGS.includes(saved)) return saved;
  } catch {
    // ignore storage errors
  }
  return 'zh';
}

export function App() {
  const { toggleFavorite, isFavorite } = useFavorites();
  const initialRoute = useMemo(() => parseRoute(window.location.pathname), []);

  const [lang, setLang] = useState<Lang>(readInitialLang);
  const [creators, setCreators] = useState<Creator[]>([]);
  const [fullLoaded, setFullLoaded] = useState(false);

  const [toast, setToast] = useState<string>('');
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const copy = UI_I18N[lang];
    document.documentElement.lang = copy.htmlLang;
    document.title = copy.pageTitle;
    try {
      localStorage.setItem(LANG_KEY, lang);
    } catch {
      // ignore
    }
  }, [lang]);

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
        lang={lang}
        onLangChange={setLang}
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
