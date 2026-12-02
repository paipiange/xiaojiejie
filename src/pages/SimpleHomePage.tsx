import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowDownWideNarrow,
  BadgeCheck,
  Dices,
  ExternalLink,
  Globe,
  Globe2,
  Heart,
  Shuffle,
  Sparkles,
  Users,
} from 'lucide-react';
import { GachaModal } from '../components/GachaModal';
import { COUNTRY_LIST, COUNTRY_MAP, getPrimaryCountry } from '../data/countries';
import { computeHeatScore, formatFollowers } from '../data/filter';
import { getCreatorRarity } from '../data/gacha';
import { LANG_OPTIONS, UI_I18N } from '../data/i18n';
import { withBase } from '../data/store';
import type { ChannelFilter, Creator, Lang } from '../types';

type SimpleSort = 'followers_desc' | 'recommended' | 'followers_asc' | 'name_asc' | 'random';

const PAGE_SIZE = 40;
const QUICK_COUNTRIES = ['kr', 'jp', 'zh', 'th', 'vn', 'us', 'gb', 'ru', 'br', 'fr'];

interface SimpleHomePageProps {
  creators: Creator[];
  fullLoaded: boolean;
  lang: Lang;
  onLangChange: (lang: Lang) => void;
  isFavorite: (uid: string) => boolean;
  onToggleFavorite: (uid: string) => void;
  initialChannel?: ChannelFilter;
  onNotify: (msg: string) => void;
}

function matchesCountry(creator: Creator, countryCode: string): boolean {
  if (countryCode === 'all') return true;
  return creator.country === countryCode || creator.tags.includes(countryCode);
}

export function SimpleHomePage({
  creators,
  fullLoaded,
  lang,
  onLangChange,
  isFavorite,
  onToggleFavorite,
  initialChannel = 'women',
  onNotify,
}: SimpleHomePageProps) {
  const t = UI_I18N[lang];

  // Default: Korean women creators (韩国小姐姐)
  const [channel, setChannel] = useState<ChannelFilter>(initialChannel);
  const [country, setCountry] = useState<string>('kr');
  const [sort, setSort] = useState<SimpleSort>('followers_desc');
  const [shuffleSeed, setShuffleSeed] = useState<number>(1);
  const [visibleLimit, setVisibleLimit] = useState<number>(PAGE_SIZE);

  // Gacha modal state
  const [gachaOpen, setGachaOpen] = useState(false);
  const [gachaCount, setGachaCount] = useState<1 | 10>(10);
  const [gachaKey, setGachaKey] = useState(0);

  useEffect(() => {
    document.documentElement.setAttribute('data-channel', channel);
  }, [channel]);

  const activeCreators = useMemo(
    () => creators.filter((c) => c.status === 'active'),
    [creators],
  );

  const genderPool = useMemo(() => {
    if (channel === 'all') return activeCreators;
    return activeCreators.filter((c) => c.channel === channel);
  }, [activeCreators, channel]);

  const countryOptions = useMemo(() => {
    return COUNTRY_LIST.map((c) => ({
      ...c,
      count: genderPool.filter((item) => matchesCountry(item, c.code)).length,
    })).filter((c) => c.count > 0);
  }, [genderPool]);

  const countryCountMap = useMemo(
    () => new Map(countryOptions.map((c) => [c.code, c.count])),
    [countryOptions],
  );

  const filteredPool = useMemo(() => {
    return genderPool.filter((c) => matchesCountry(c, country));
  }, [genderPool, country]);

  const sortedList = useMemo(() => {
    const arr = [...filteredPool];
    switch (sort) {
      case 'followers_desc':
        arr.sort((a, b) => b.followers - a.followers);
        break;
      case 'followers_asc':
        arr.sort((a, b) => a.followers - b.followers);
        break;
      case 'recommended':
        arr.sort((a, b) => computeHeatScore(b) - computeHeatScore(a));
        break;
      case 'name_asc':
        arr.sort((a, b) => a.name.localeCompare(b.name, t.htmlLang));
        break;
      case 'random': {
        let s = shuffleSeed * 2654435761;
        const nextRand = () => {
          s = (s + 0x6d2b79f5) | 0;
          let x = Math.imul(s ^ (s >>> 15), 1 | s);
          x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
          return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
        };
        for (let i = arr.length - 1; i > 0; i--) {
          const j = Math.floor(nextRand() * (i + 1));
          const tmp = arr[i];
          arr[i] = arr[j];
          arr[j] = tmp;
        }
        break;
      }
    }
    return arr;
  }, [filteredPool, sort, shuffleSeed, t.htmlLang]);

  useEffect(() => {
    setVisibleLimit(PAGE_SIZE);
  }, [channel, country, sort, shuffleSeed]);

  const handleGenderChange = useCallback(
    (nextChannel: ChannelFilter) => {
      setChannel(nextChannel);
      if (country !== 'all' && fullLoaded) {
        const nextGenderPool =
          nextChannel === 'all'
            ? activeCreators
            : activeCreators.filter((c) => c.channel === nextChannel);
        const hasMatch = nextGenderPool.some((c) => matchesCountry(c, country));
        if (!hasMatch) {
          setCountry('all');
          onNotify(t.autoFallbackAllCountries);
        }
      }
    },
    [activeCreators, country, fullLoaded, onNotify, t.autoFallbackAllCountries],
  );

  const openGacha = useCallback(
    (count: 1 | 10) => {
      if (filteredPool.length === 0) {
        onNotify(t.emptyGachaPoolToast);
        return;
      }
      setGachaCount(count);
      setGachaKey((k) => k + 1);
      setGachaOpen(true);
    },
    [filteredPool.length, onNotify, t.emptyGachaPoolToast],
  );

  const currentCountryMeta = country !== 'all' ? COUNTRY_MAP.get(country) : null;
  const genderText =
    channel === 'women' ? t.genderWomen : channel === 'men' ? t.genderMen : t.genderAllText;
  const poolLabel = currentCountryMeta
    ? `${currentCountryMeta.flag} ${currentCountryMeta.names[lang]} · ${genderText}`
    : `🌐 ${t.allCountries} · ${genderText}`;

  const displayed = sortedList.slice(0, visibleLimit);
  const remaining = Math.max(0, sortedList.length - displayed.length);

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      {/* Ultra-Clean White Sticky Top Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-100 bg-white/92 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <img src={withBase('favicon.svg')} alt="" className="h-9 w-9 shrink-0 rounded-xl shadow-sm" />
            <div className="leading-tight min-w-0">
              <div className="flex items-center gap-2">
                <a
                  href="https://github.com/paipiange"
                  target="_blank"
                  rel="noopener noreferrer"
                  title="拍片哥 · GitHub"
                  className="shrink-0 rounded-lg bg-gradient-to-r from-sky-600 to-indigo-600 px-2 py-0.5 text-xs font-extrabold tracking-wide text-white shadow-xs hover:brightness-110 transition-all no-underline"
                >
                  拍片哥
                </a>
                <span className="truncate text-base font-extrabold tracking-tight text-slate-900">
                  {t.brandTitle}
                </span>
                <span className="hidden sm:inline-flex shrink-0 items-center rounded-full border border-sky-200 bg-sky-50 px-2.5 py-0.5 text-[11px] font-bold text-sky-700">
                  {poolLabel}
                </span>
              </div>
              <div className="font-mono-code text-[10px] tracking-widest text-slate-400">
                PAIPIANGE · GLOBAL SISTERS · {t.indexedCount(sortedList.length)}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="text-[11px] text-slate-400 hidden lg:inline mr-1">
              {t.clickHint}
            </span>

            {/* 5-Language Switcher */}
            <div className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5">
              <Globe className="h-3.5 w-3.5 text-slate-500 shrink-0" />
              <select
                aria-label="Language"
                value={lang}
                onChange={(e) => onLangChange(e.target.value as Lang)}
                className="bg-transparent text-xs font-bold text-slate-700 outline-none cursor-pointer"
              >
                {LANG_OPTIONS.map((opt) => (
                  <option key={opt.code} value={opt.code}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <a
              href="https://github.com/paipiange/xiaojiejie"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub"
              title="https://github.com/paipiange/xiaojiejie"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:border-slate-300 hover:bg-slate-50 hover:text-slate-950 transition-colors no-underline"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4 fill-current">
                <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
              </svg>
              <span className="hidden sm:inline">{t.githubLabel}</span>
            </a>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 pt-5 pb-14 space-y-5">
        {/* Core Minimalist Control Bar: Gender + Country + Sort + 1/10-Pull Gacha */}
        <section className="surface-card rounded-2xl p-4 sm:p-5 space-y-3.5 relative overflow-hidden">
          <div className="relative flex flex-wrap items-center gap-2.5">
            {/* 1. Gender Switcher */}
            <div
              role="group"
              aria-label="Channel"
              className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-50/70 p-1"
            >
              {(
                [
                  { key: 'women', label: t.genderWomen },
                  { key: 'men', label: t.genderMen },
                  { key: 'all', label: t.genderAll },
                ] as const
              ).map((opt) => {
                const active = channel === opt.key;
                const activeCls =
                  opt.key === 'women'
                    ? 'bg-white text-sky-600 border-sky-200 shadow-xs'
                    : opt.key === 'men'
                      ? 'bg-white text-purple-600 border-purple-200 shadow-xs'
                      : 'bg-white text-slate-900 border-slate-200 shadow-xs';
                return (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => handleGenderChange(opt.key)}
                    className={`rounded-lg border px-3.5 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                      active
                        ? activeCls
                        : 'border-transparent text-slate-500 hover:text-slate-900'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            {/* 2. Country Dropdown */}
            <div className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2">
              <Globe2 className="h-4 w-4 text-sky-600 shrink-0" />
              <select
                aria-label="Country"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className="bg-transparent text-xs font-bold text-slate-900 outline-none cursor-pointer pr-1"
              >
                <option value="all">
                  🌐 {t.allCountries} ({genderPool.length})
                </option>
                {countryOptions.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.flag} {c.names[lang]} ({c.count})
                  </option>
                ))}
              </select>
            </div>

            {/* 3. Sort Selector */}
            <div className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2">
              <ArrowDownWideNarrow className="h-4 w-4 text-slate-400 shrink-0" />
              <select
                aria-label="Sort"
                value={sort}
                onChange={(e) => {
                  const next = e.target.value as SimpleSort;
                  setSort(next);
                  if (next === 'random') setShuffleSeed((s) => s + 1);
                }}
                className="bg-transparent text-xs font-semibold text-slate-900 outline-none cursor-pointer"
              >
                <option value="followers_desc">{t.sortFollowersDesc}</option>
                <option value="recommended">{t.sortRecommended}</option>
                <option value="followers_asc">{t.sortFollowersAsc}</option>
                <option value="name_asc">{t.sortNameAsc}</option>
                <option value="random">{t.sortRandom}</option>
              </select>
              {sort === 'random' && (
                <button
                  type="button"
                  onClick={() => setShuffleSeed((s) => s + 1)}
                  title={t.reshuffleTitle}
                  className="ml-1 rounded-md p-0.5 text-sky-600 hover:bg-sky-50 cursor-pointer"
                >
                  <Shuffle className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {/* 4. Gacha Lottery Actions */}
            <div className="flex flex-wrap items-center gap-2 sm:ml-auto">
              <button
                type="button"
                onClick={() => openGacha(1)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-sky-200 bg-sky-50 px-3.5 py-2 text-xs font-bold text-sky-700 hover:bg-sky-100 transition-all cursor-pointer"
              >
                <Dices className="h-4 w-4" />
                <span>{t.gachaSingleBtn}</span>
              </button>

              <button
                type="button"
                onClick={() => openGacha(10)}
                className="gacha-shimmer-layer relative overflow-hidden inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-400 via-pink-500 to-purple-600 px-5 py-2 text-xs font-extrabold text-white shadow-[0_8px_22px_-4px_rgba(236,72,153,0.42)] hover:brightness-110 active:scale-[0.98] transition-all cursor-pointer"
              >
                <Sparkles className="h-4 w-4" />
                <span>{t.gachaTenBtn}</span>
              </button>
            </div>
          </div>

          {/* Quick Popular Country Pills */}
          <div className="relative no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5">
            {QUICK_COUNTRIES.filter((code) => (countryCountMap.get(code) || 0) > 0).map((code) => {
              const meta = COUNTRY_MAP.get(code)!;
              const count = countryCountMap.get(code) || 0;
              const active = country === code;
              return (
                <button
                  key={code}
                  type="button"
                  onClick={() => setCountry(code)}
                  className={`inline-flex shrink-0 items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-semibold transition-all cursor-pointer ${
                    active
                      ? 'border-sky-400 bg-sky-50 text-sky-700'
                      : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900'
                  }`}
                >
                  <span>
                    {meta.flag} {meta.names[lang]}
                  </span>
                  <span className="font-mono-code text-[10px] opacity-70">{count}</span>
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => setCountry('all')}
              className={`inline-flex shrink-0 items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-semibold transition-all cursor-pointer ${
                country === 'all'
                  ? 'border-sky-400 bg-sky-50 text-sky-700'
                  : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900'
              }`}
            >
              <span>🌐 {t.allCountries}</span>
              <span className="font-mono-code text-[10px] opacity-70">{genderPool.length}</span>
            </button>
          </div>
        </section>

        {/* Clean Visual Gallery Grid (Direct Jump to X on Click) */}
        {!fullLoaded && displayed.length === 0 ? (
          <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {Array.from({ length: 10 }).map((_, idx) => (
              <div
                key={idx}
                className="surface-card h-64 animate-pulse rounded-2xl bg-slate-50"
              />
            ))}
          </div>
        ) : displayed.length === 0 ? (
          <div className="surface-card flex flex-col items-center justify-center rounded-2xl px-6 py-16 text-center">
            <p className="text-base font-bold text-slate-900">{t.emptyPool}</p>
            <button
              type="button"
              onClick={() => setCountry('all')}
              className="mt-4 rounded-xl bg-sky-50 px-4 py-2 text-xs font-bold text-sky-700 cursor-pointer"
            >
              {t.viewAllCountries}
            </button>
          </div>
        ) : (
          <>
            <section className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
              {displayed.map((creator) => {
                const cMeta = getPrimaryCountry(creator.tags, creator.country);
                const rarity = getCreatorRarity(creator);
                const fav = isFavorite(creator.uid);
                const xUrl = `https://x.com/${creator.screenName}`;
                return (
                  <a
                    key={creator.uid}
                    href={xUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="surface-card group flex flex-col overflow-hidden rounded-2xl no-underline transition-all duration-200 hover:-translate-y-0.5 cursor-pointer"
                  >
                    <div
                      className="relative h-24 w-full overflow-hidden"
                      style={{
                        background:
                          creator.channel === 'men'
                            ? 'linear-gradient(135deg, #f3e8ff, #ffe4e6, #f8fafc)'
                            : 'linear-gradient(135deg, #e0f2fe, #fef3c7, #f8fafc)',
                      }}
                    >
                      {creator.coverUrl && (
                        <img
                          src={withBase(creator.coverUrl)}
                          alt=""
                          loading="lazy"
                          onError={(e) => {
                            e.currentTarget.style.display = 'none';
                          }}
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      )}
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent" />

                      <div className="absolute left-2 top-2 flex items-center gap-1">
                        {cMeta && (
                          <span className="rounded-md bg-white/90 px-1.5 py-0.5 text-[10px] font-semibold text-slate-800 shadow-xs backdrop-blur-md">
                            {cMeta.flag} {cMeta.names[lang]}
                          </span>
                        )}
                        {rarity === 'SSR' && (
                          <span className="rounded-md bg-amber-400 px-1.5 py-0.5 font-mono-code text-[10px] font-black text-slate-950 shadow-xs">
                            SSR
                          </span>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          onToggleFavorite(creator.uid);
                        }}
                        aria-label={fav ? t.favRemove : t.favAdd}
                        className={`absolute right-2 top-2 z-10 flex h-7 w-7 items-center justify-center rounded-full border backdrop-blur-md transition-colors cursor-pointer ${
                          fav
                            ? 'border-pink-400 bg-pink-500 text-white'
                            : 'border-white/70 bg-white/85 text-slate-600 hover:text-pink-500'
                        }`}
                      >
                        <Heart className={`h-3.5 w-3.5 ${fav ? 'fill-current' : ''}`} />
                      </button>
                    </div>

                    <div className="flex flex-1 flex-col bg-white p-3">
                      <div className="-mt-8 mb-2 flex items-end justify-between gap-2">
                        <img
                          src={withBase(creator.avatarUrl || 'fallback-avatar.svg')}
                          alt={creator.name}
                          loading="lazy"
                          onError={(e) => {
                            e.currentTarget.src = withBase('fallback-avatar.svg');
                          }}
                          className="relative z-10 h-13 w-13 rounded-2xl border-2 border-white bg-slate-100 object-cover shadow-md"
                        />
                        <div className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono-code text-[11px] font-bold text-slate-800">
                          <Users className="h-3 w-3 text-sky-500" />
                          <span>{formatFollowers(creator.followers, lang)}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1">
                        <h3 className="truncate text-sm font-bold text-slate-900 group-hover:text-sky-600 transition-colors">
                          {creator.name}
                        </h3>
                        {creator.verified && (
                          <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-sky-500" />
                        )}
                      </div>

                      <div className="font-mono-code truncate text-[11px] text-slate-500">
                        @{creator.screenName}
                      </div>

                      {creator.bio && (
                        <p className="mt-2 line-clamp-2 text-[11px] leading-relaxed text-slate-600">
                          {creator.bio}
                        </p>
                      )}

                      <div className="mt-auto flex items-center justify-between pt-2.5 text-[10px] text-slate-500">
                        <span>{creator.channel === 'women' ? t.genderWomen : t.genderMen}</span>
                        <span className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[10px] font-semibold text-sky-600 group-hover:border-sky-300 group-hover:bg-sky-50">
                          <span>{t.openX}</span>
                          <ExternalLink className="h-2.5 w-2.5" />
                        </span>
                      </div>
                    </div>
                  </a>
                );
              })}
            </section>

            {remaining > 0 && (
              <div className="flex justify-center pt-4">
                <button
                  type="button"
                  onClick={() => setVisibleLimit((v) => v + PAGE_SIZE)}
                  className="rounded-xl border border-slate-200 bg-white px-6 py-2.5 text-xs font-bold text-slate-700 hover:border-sky-400 hover:text-sky-600 transition-colors cursor-pointer"
                >
                  {t.loadMore(remaining)}
                </button>
              </div>
            )}
          </>
        )}
      </main>

      {/* Pure-White 1-Pull / 10-Pull Gacha Modal */}
      <GachaModal
        open={gachaOpen}
        pool={filteredPool}
        poolLabel={poolLabel}
        initialCount={gachaCount}
        drawKey={gachaKey}
        lang={lang}
        isFavorite={isFavorite}
        onToggleFavorite={onToggleFavorite}
        onClose={() => setGachaOpen(false)}
      />
    </div>
  );
}
