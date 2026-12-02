import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BadgeCheck,
  Dices,
  ExternalLink,
  FastForward,
  Heart,
  RotateCw,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { getPrimaryCountry } from '../data/countries';
import { formatFollowers } from '../data/filter';
import { drawCreators, type GachaBatchResult, type GachaItem, type GachaRarity } from '../data/gacha';
import { UI_I18N } from '../data/i18n';
import { withBase } from '../data/store';
import type { Creator, Lang } from '../types';

interface GachaModalProps {
  open: boolean;
  pool: Creator[];
  poolLabel: string;
  initialCount: 1 | 10;
  drawKey: number;
  lang: Lang;
  isFavorite: (uid: string) => boolean;
  onToggleFavorite: (uid: string) => void;
  onClose: () => void;
}

type Phase = 'charging' | 'revealing' | 'done';

const RARITY_STYLES: Record<
  GachaRarity,
  {
    badgeBg: string;
    border: string;
    glow: string;
    beam: string;
    backBg: string;
    signalCls: string;
  }
> = {
  SSR: {
    badgeBg: 'bg-gradient-to-r from-amber-400 via-yellow-300 to-orange-400 text-slate-950',
    border: 'border-amber-400',
    glow: 'shadow-[0_10px_28px_-6px_rgba(245,158,11,0.38)]',
    beam: 'radial-gradient(circle, rgba(251,191,36,0.38) 0%, rgba(245,158,11,0.12) 42%, transparent 72%)',
    backBg: 'bg-gradient-to-b from-amber-50 via-white to-orange-50',
    signalCls: 'border-amber-300 bg-amber-50 text-amber-800',
  },
  SR: {
    badgeBg: 'bg-gradient-to-r from-purple-500 to-fuchsia-500 text-white',
    border: 'border-purple-400',
    glow: 'shadow-[0_10px_24px_-6px_rgba(168,85,247,0.28)]',
    beam: 'radial-gradient(circle, rgba(192,132,252,0.34) 0%, rgba(168,85,247,0.1) 42%, transparent 72%)',
    backBg: 'bg-gradient-to-b from-purple-50 via-white to-fuchsia-50',
    signalCls: 'border-purple-300 bg-purple-50 text-purple-800',
  },
  R: {
    badgeBg: 'bg-gradient-to-r from-sky-500 to-cyan-400 text-white',
    border: 'border-sky-300',
    glow: 'shadow-[0_8px_20px_-6px_rgba(14,165,233,0.2)]',
    beam: 'radial-gradient(circle, rgba(56,189,248,0.3) 0%, rgba(14,165,233,0.08) 42%, transparent 72%)',
    backBg: 'bg-gradient-to-b from-sky-50 via-white to-cyan-50',
    signalCls: 'border-sky-200 bg-sky-50 text-sky-800',
  },
};

export function GachaModal({
  open,
  pool,
  poolLabel,
  initialCount,
  drawKey,
  lang,
  isFavorite,
  onToggleFavorite,
  onClose,
}: GachaModalProps) {
  const t = UI_I18N[lang];
  const [drawCount, setDrawCount] = useState<1 | 10>(initialCount);
  const [batch, setBatch] = useState<GachaBatchResult | null>(null);
  const [phase, setPhase] = useState<Phase>('charging');
  const [revealedSet, setRevealedSet] = useState<Set<number>>(new Set());
  const [reelIndex, setReelIndex] = useState(0);
  const [runId, setRunId] = useState(0);
  const [sessionStats, setSessionStats] = useState({ pulls: 0, ssr: 0, sr: 0 });

  const timersRef = useRef<number[]>([]);

  const clearAllTimers = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
      window.clearInterval(id);
    }
    timersRef.current = [];
  }, []);

  const triggerDraw = useCallback(
    (count: 1 | 10) => {
      clearAllTimers();
      if (pool.length === 0) {
        setBatch({ items: [], topRarity: 'R', counts: { SSR: 0, SR: 0, R: 0 } });
        setPhase('done');
        return;
      }

      const result = drawCreators(pool, count);
      setDrawCount(count);
      setBatch(result);
      setPhase('charging');
      setRevealedSet(new Set());
      setRunId((n) => n + 1);
      setSessionStats((prev) => ({
        pulls: prev.pulls + result.items.length,
        ssr: prev.ssr + result.counts.SSR,
        sr: prev.sr + result.counts.SR,
      }));

      const reelTimer = window.setInterval(() => {
        setReelIndex(Math.floor(Math.random() * pool.length));
      }, 65);
      timersRef.current.push(reelTimer);

      const chargeDone = window.setTimeout(() => {
        window.clearInterval(reelTimer);
        setPhase('revealing');

        const stepDelay = result.items.length > 1 ? 105 : 160;
        result.items.forEach((item, idx) => {
          const flipTimer = window.setTimeout(() => {
            setRevealedSet((prev) => {
              const next = new Set(prev);
              next.add(item.slotIndex);
              return next;
            });
          }, 160 + idx * stepDelay);
          timersRef.current.push(flipTimer);
        });

        const allDoneTimer = window.setTimeout(
          () => {
            setPhase('done');
          },
          360 + result.items.length * stepDelay + 350,
        );
        timersRef.current.push(allDoneTimer);
      }, 1150);
      timersRef.current.push(chargeDone);
    },
    [clearAllTimers, pool],
  );

  useEffect(() => {
    if (!open) {
      clearAllTimers();
      return;
    }
    triggerDraw(initialCount);
    return clearAllTimers;
  }, [open, drawKey, initialCount, triggerDraw, clearAllTimers]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const handleSkipOrRevealAll = useCallback(() => {
    if (!batch) return;
    clearAllTimers();
    setRevealedSet(new Set(batch.items.map((x) => x.slotIndex)));
    setPhase('done');
  }, [batch, clearAllTimers]);

  const reelCreator = useMemo(() => {
    if (pool.length === 0) return null;
    return pool[reelIndex % pool.length];
  }, [pool, reelIndex]);

  if (!open || !batch) return null;

  const topStyle = RARITY_STYLES[batch.topRarity];
  const topSignal =
    batch.topRarity === 'SSR'
      ? t.gachaSignalSsr
      : batch.topRarity === 'SR'
        ? t.gachaSignalSr
        : t.gachaSignalR;
  const isSingle = batch.items.length === 1;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label={drawCount === 10 ? t.gachaTitleTen : t.gachaTitleSingle}
    >
      {/* Pure White Frosted Backdrop */}
      <div
        className="fixed inset-0 bg-white/88 backdrop-blur-xl"
        onClick={phase === 'done' ? onClose : undefined}
      />

      {/* Soft Top-Rarity Ambient Halo */}
      <div
        className="pointer-events-none fixed inset-0 transition-opacity duration-700"
        style={{
          background: topStyle.beam,
          opacity: phase === 'charging' ? 0.95 : 0.45,
        }}
      />

      {/* Pure White Modal Stage */}
      <div className="relative z-10 flex max-h-[94vh] w-full max-w-6xl flex-col overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-[0_24px_80px_-20px_rgba(15,23,42,0.18)]">
        {/* Top Stage Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 bg-white px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 to-fuchsia-500 text-white shadow-sm">
              <Sparkles className="h-4 w-4" />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm sm:text-base font-extrabold text-slate-900">
                  {drawCount === 10 ? t.gachaTitleTen : t.gachaTitleSingle}
                </h2>
                <span className="rounded-full border border-sky-200 bg-sky-50 px-2.5 py-0.5 text-[11px] font-bold text-sky-700">
                  {t.gachaPoolLabel(poolLabel, pool.length)}
                </span>
              </div>
              <p className="font-mono-code text-[11px] text-slate-500">
                {t.gachaSessionStats(sessionStats.pulls, sessionStats.ssr, sessionStats.sr)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {phase !== 'done' && (
              <button
                type="button"
                onClick={handleSkipOrRevealAll}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <FastForward className="h-3.5 w-3.5" />
                <span>{phase === 'charging' ? t.gachaSkip : t.gachaRevealAll}</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label={t.gachaClose}
              className="flex h-8 w-8 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 hover:bg-slate-50 hover:text-slate-900 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Main Animation / Result Stage */}
        <div className="flex-1 overflow-y-auto bg-white px-4 py-5 sm:px-6">
          {phase === 'charging' ? (
            <div className="flex min-h-[380px] flex-col items-center justify-center text-center">
              <div className="relative flex h-52 w-52 items-center justify-center">
                <div
                  className="animate-gacha-beam absolute -inset-12 rounded-full blur-2xl"
                  style={{ background: topStyle.beam }}
                />
                <div
                  className={`animate-gacha-spin absolute inset-0 rounded-full border-2 border-dashed ${topStyle.border} opacity-90`}
                />
                <div className="animate-gacha-spin-rev absolute inset-3 rounded-full border border-slate-200" />

                <div className="relative h-28 w-28 overflow-hidden rounded-3xl border-4 border-white bg-slate-100 shadow-xl">
                  {reelCreator && (
                    <img
                      src={withBase(reelCreator.avatarUrl || 'fallback-avatar.svg')}
                      alt=""
                      onError={(e) => {
                        e.currentTarget.src = withBase('fallback-avatar.svg');
                      }}
                      className="h-full w-full object-cover scale-105"
                    />
                  )}
                </div>
              </div>

              <div className="mt-6 space-y-2">
                <div
                  className={`inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-extrabold tracking-wide ${topStyle.signalCls}`}
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>{topSignal}</span>
                </div>
                {reelCreator && (
                  <p className="font-mono-code text-xs text-slate-500">
                    {t.gachaLocking(reelCreator.screenName)}
                  </p>
                )}
              </div>

              <div className="mt-5 h-2 w-64 overflow-hidden rounded-full bg-slate-100">
                <div
                  key={runId}
                  className={`animate-gacha-charge h-full rounded-full ${
                    batch.topRarity === 'SSR'
                      ? 'bg-gradient-to-r from-amber-400 via-yellow-400 to-orange-400'
                      : batch.topRarity === 'SR'
                        ? 'bg-gradient-to-r from-purple-500 to-fuchsia-400'
                        : 'bg-gradient-to-r from-sky-500 to-cyan-400'
                  }`}
                />
              </div>
            </div>
          ) : batch.items.length === 0 ? (
            <div className="flex min-h-[280px] flex-col items-center justify-center text-center text-slate-600">
              <p className="text-base font-bold text-slate-900">{t.gachaEmptyTitle}</p>
              <p className="mt-1 text-xs text-slate-500">{t.gachaEmptyHint}</p>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Batch Summary Strip */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-extrabold text-slate-900">
                    {t.gachaDrawnCount(batch.items.length)}
                  </span>
                  {batch.counts.SSR > 0 && (
                    <span className="rounded-full border border-amber-300 bg-amber-50 px-2.5 py-0.5 font-extrabold text-amber-700">
                      ✨ {t.gachaBadgeSsr} ×{batch.counts.SSR}
                    </span>
                  )}
                  {batch.counts.SR > 0 && (
                    <span className="rounded-full border border-purple-200 bg-purple-50 px-2.5 py-0.5 font-bold text-purple-700">
                      {t.gachaBadgeSr} ×{batch.counts.SR}
                    </span>
                  )}
                  {batch.counts.R > 0 && (
                    <span className="rounded-full border border-sky-200 bg-sky-50 px-2.5 py-0.5 font-semibold text-sky-700">
                      {t.gachaBadgeR} ×{batch.counts.R}
                    </span>
                  )}
                </div>
                <span className="text-[11px] text-slate-500">{t.gachaClickHint}</span>
              </div>

              {/* 10-Pull Grid or Single Hero Card */}
              <div
                className={
                  isSingle
                    ? 'mx-auto max-w-xs py-2'
                    : 'grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5'
                }
              >
                {batch.items.map((item, idx) => (
                  <GachaFlipCard
                    key={`${runId}-${item.creator.uid}`}
                    item={item}
                    index={idx}
                    isSingle={isSingle}
                    revealed={revealedSet.has(item.slotIndex)}
                    lang={lang}
                    isFavorite={isFavorite(item.creator.uid)}
                    onRevealNow={() =>
                      setRevealedSet((prev) => {
                        const next = new Set(prev);
                        next.add(item.slotIndex);
                        return next;
                      })
                    }
                    onToggleFavorite={onToggleFavorite}
                  />
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Bottom Action Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 bg-white px-5 py-3.5">
          <div className="text-[11px] text-slate-500">
            {t.gachaRulePrefix}
            <span className="font-bold text-amber-600">SSR</span> {t.gachaRuleSsr} ·{' '}
            <span className="font-bold text-purple-600">SR</span> {t.gachaRuleSr} ·{' '}
            <span className="font-bold text-sky-600">R</span> {t.gachaRuleR}
          </div>

          <div className="flex flex-wrap items-center gap-2.5 ml-auto">
            <button
              type="button"
              onClick={() => triggerDraw(1)}
              disabled={pool.length === 0}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-40 transition-colors cursor-pointer"
            >
              <Dices className="h-3.5 w-3.5 text-sky-500" />
              <span>{t.gachaAgainSingle}</span>
            </button>
            <button
              type="button"
              onClick={() => triggerDraw(10)}
              disabled={pool.length === 0}
              className="gacha-shimmer-layer relative overflow-hidden inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-400 via-pink-500 to-purple-600 px-5 py-2 text-xs font-extrabold text-white shadow-[0_8px_22px_-4px_rgba(236,72,153,0.42)] hover:brightness-110 disabled:opacity-40 transition-all cursor-pointer"
            >
              <RotateCw className="h-3.5 w-3.5" />
              <span>{t.gachaAgainTen}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function GachaFlipCard({
  item,
  index,
  isSingle,
  revealed,
  lang,
  isFavorite,
  onRevealNow,
  onToggleFavorite,
}: {
  item: GachaItem;
  index: number;
  isSingle: boolean;
  revealed: boolean;
  lang: Lang;
  isFavorite: boolean;
  onRevealNow: () => void;
  onToggleFavorite: (uid: string) => void;
}) {
  const t = UI_I18N[lang];
  const { creator, rarity } = item;
  const style = RARITY_STYLES[rarity];
  const country = getPrimaryCountry(creator.tags, creator.country);
  const xUrl = `https://x.com/${creator.screenName}`;

  return (
    <div
      className={`gacha-perspective animate-gacha-pop ${isSingle ? 'h-[360px]' : 'h-[268px]'}`}
      style={{ animationDelay: `${index * 35}ms` }}
    >
      <div className={`gacha-card-inner ${revealed ? 'is-revealed' : ''}`}>
        {/* Card Back (Pearl White) */}
        <button
          type="button"
          onClick={onRevealNow}
          className={`gacha-face flex flex-col items-center justify-center rounded-2xl border-2 ${style.border} ${style.glow} ${style.backBg} p-4 text-center cursor-pointer overflow-hidden`}
        >
          <div
            className="pointer-events-none absolute inset-0 opacity-60"
            style={{ background: style.beam }}
          />
          <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl border border-white bg-white/90 shadow-md">
            <Sparkles
              className={`h-7 w-7 ${
                rarity === 'SSR'
                  ? 'text-amber-500'
                  : rarity === 'SR'
                    ? 'text-purple-500'
                    : 'text-sky-500'
              }`}
            />
          </div>
          <span className="relative mt-3 font-mono-code text-[11px] font-bold tracking-widest text-slate-700">
            GLOBAL SISTERS
          </span>
          <span className="relative mt-1 text-[10px] text-slate-500">{t.gachaFlipHint}</span>
        </button>

        {/* Card Front (Pure White, Direct Jump to X) */}
        <a
          href={xUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={`gacha-face gacha-face-front flex flex-col overflow-hidden rounded-2xl border-2 ${style.border} ${
            rarity === 'SSR' ? 'animate-gacha-ssr gacha-shimmer-layer' : style.glow
          } bg-white text-left no-underline cursor-pointer group`}
        >
          <div className={`relative w-full shrink-0 overflow-hidden ${isSingle ? 'h-32' : 'h-24'}`}>
            <div
              className="absolute inset-0"
              style={{
                background:
                  rarity === 'SSR'
                    ? 'linear-gradient(135deg, #fef3c7, #fce7f3, #e0f2fe)'
                    : rarity === 'SR'
                      ? 'linear-gradient(135deg, #f3e8ff, #e0f2fe, #f8fafc)'
                      : 'linear-gradient(135deg, #e0f2fe, #f1f5f9, #ffffff)',
              }}
            />
            {creator.coverUrl && (
              <img
                src={withBase(creator.coverUrl)}
                alt=""
                loading="lazy"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
                className="relative h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            )}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent" />

            <div className="absolute left-2 top-2 flex items-center gap-1">
              <span
                className={`rounded-md px-1.5 py-0.5 font-mono-code text-[10px] font-black tracking-wide shadow-sm ${style.badgeBg}`}
              >
                {rarity}
              </span>
              {country && (
                <span className="rounded-md bg-white/90 px-1.5 py-0.5 text-[10px] font-semibold text-slate-800 shadow-sm backdrop-blur-sm">
                  {country.flag}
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
              aria-label={isFavorite ? t.favRemove : t.favAdd}
              className={`absolute right-2 top-2 z-10 flex h-7 w-7 items-center justify-center rounded-full border backdrop-blur-md transition-colors cursor-pointer ${
                isFavorite
                  ? 'border-pink-400 bg-pink-500 text-white'
                  : 'border-white/70 bg-white/85 text-slate-600 hover:text-pink-500'
              }`}
            >
              <Heart className={`h-3.5 w-3.5 ${isFavorite ? 'fill-current' : ''}`} />
            </button>
          </div>

          <div className="flex flex-1 flex-col bg-white px-3 pb-3">
            <div className="-mt-7 mb-2 flex items-end justify-between">
              <img
                src={withBase(creator.avatarUrl || 'fallback-avatar.svg')}
                alt={creator.name}
                onError={(e) => {
                  e.currentTarget.src = withBase('fallback-avatar.svg');
                }}
                className={`relative z-10 rounded-xl border-2 border-white bg-slate-100 object-cover shadow-md ${
                  isSingle ? 'h-16 w-16' : 'h-12 w-12'
                }`}
              />
              <span className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono-code text-[11px] font-bold text-slate-800">
                <Users className="h-3 w-3 text-sky-500" />
                {formatFollowers(creator.followers, lang)}
              </span>
            </div>

            <div className="flex items-center gap-1">
              <h3 className="truncate text-xs sm:text-sm font-extrabold text-slate-900 group-hover:text-sky-600 transition-colors">
                {creator.name}
              </h3>
              {creator.verified && <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-sky-500" />}
            </div>

            <div className="font-mono-code truncate text-[11px] text-slate-500">
              @{creator.screenName}
            </div>

            {creator.bio && (
              <p className="mt-1.5 line-clamp-2 text-[11px] leading-snug text-slate-600">
                {creator.bio}
              </p>
            )}

            <div className="mt-auto flex items-center justify-between pt-2">
              <span className="text-[10px] font-semibold text-slate-500">
                {creator.channel === 'women' ? t.genderWomen : t.genderMen}
                {country ? ` · ${country.names[lang]}` : ''}
              </span>
              <span className="inline-flex items-center gap-0.5 rounded-md border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[10px] font-semibold text-sky-600 group-hover:border-sky-300 group-hover:bg-sky-50">
                <span>{t.openX}</span>
                <ExternalLink className="h-2.5 w-2.5" />
              </span>
            </div>
          </div>
        </a>
      </div>
    </div>
  );
}
