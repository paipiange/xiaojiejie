import type {
  CategoryKey,
  ChannelFilter,
  ChannelStats,
  Creator,
  Lang,
  SortKey,
} from '../types';

export interface FilterParams {
  channel: ChannelFilter;
  category: CategoryKey;
  tag: string;
  query: string;
  sort: SortKey;
  favorites: Set<string>;
}

export interface ParsedRoute {
  channel?: ChannelFilter;
  handle?: string;
}

export function parseRoute(pathname: string): ParsedRoute {
  const base = (import.meta.env.BASE_URL || '/').replace(/\/+$/, '');
  let rel = pathname;
  if (base && rel.startsWith(base)) {
    rel = rel.slice(base.length) || '/';
  }
  const clean = rel.replace(/\/+$/, '') || '/';
  if (clean === '/women') return { channel: 'women' };
  if (clean === '/men') return { channel: 'men' };
  if (clean === '/all') return { channel: 'all' };

  const handleMatch = clean.match(/^\/@([A-Za-z0-9_.-]+)$/);
  if (handleMatch) {
    return { handle: handleMatch[1] };
  }
  return {};
}

export function computeHeatScore(c: Creator): number {
  const clickBoost = c.clicks.total * 18;
  const followerScore = Math.sqrt(Math.max(0, c.followers)) * 2.4;
  const verifiedBoost = c.verified ? 320 : 0;
  return clickBoost + followerScore + verifiedBoost;
}

export function filterAndSortCreators(items: Creator[], params: FilterParams): Creator[] {
  const q = params.query.trim().toLowerCase();
  const qNoAt = q.replace(/^@+/, '');

  const filtered = items.filter((c) => {
    if (params.channel !== 'all' && c.channel !== params.channel) return false;

    if (params.category === 'archived') {
      if (c.status === 'active') return false;
    } else if (params.category === 'favorites') {
      if (!params.favorites.has(c.uid)) return false;
    } else {
      // Standard tabs exclude archived accounts unless searching explicitly
      if (!q && c.status !== 'active') return false;
      if (params.category === 'verified' && !c.verified) return false;
      if (params.category === 'top500k' && c.followers < 500_000) return false;
      if (params.category === 'mid100k' && c.followers < 100_000) return false;
      if (params.category === 'hot' && c.clicks.total === 0 && c.followers < 120_000) return false;
    }

    if (params.tag && params.tag !== 'all') {
      if (!c.tags.includes(params.tag)) return false;
    }

    if (q) {
      const hay = `${c.screenName}\n${c.name}\n${c.bio}\n${c.tags.join(' ')}\n${c.vaultCode}`.toLowerCase();
      if (!hay.includes(q) && (!qNoAt || !hay.includes(qNoAt))) return false;
    }

    return true;
  });

  const sorted = [...filtered];

  if (params.category === 'hot' && params.sort === 'recommended') {
    sorted.sort((a, b) => computeHeatScore(b) - computeHeatScore(a));
  } else if (params.category === 'recent' && params.sort === 'recommended') {
    sorted.sort((a, b) => compareDateDesc(a.backedUpAt, b.backedUpAt));
  } else {
    switch (params.sort) {
      case 'recommended':
        sorted.sort((a, b) => computeHeatScore(b) - computeHeatScore(a));
        break;
      case 'followers_desc':
        sorted.sort((a, b) => b.followers - a.followers);
        break;
      case 'followers_asc':
        sorted.sort((a, b) => a.followers - b.followers);
        break;
      case 'name_asc':
        sorted.sort((a, b) => a.name.localeCompare(b.name, 'zh-CN'));
        break;
      case 'recent':
        sorted.sort((a, b) => compareDateDesc(a.backedUpAt, b.backedUpAt));
        break;
    }
  }

  return sorted;
}

export function computeChannelStats(items: Creator[]): ChannelStats {
  let active = 0;
  let archived = 0;
  let verified = 0;
  let maxFollowers = 0;
  const tagCounts: Record<string, number> = {};

  for (const c of items) {
    if (c.status === 'active') active++;
    else archived++;
    if (c.verified) verified++;
    if (c.followers > maxFollowers) maxFollowers = c.followers;
    if (c.status === 'active') {
      for (const t of c.tags) {
        tagCounts[t] = (tagCounts[t] || 0) + 1;
      }
    }
  }

  return {
    total: items.length,
    active,
    archived,
    verified,
    verifiedRate: items.length > 0 ? Math.round((verified / items.length) * 100) : 0,
    maxFollowers,
    tagCounts,
  };
}

export function formatFollowers(count: number, lang: Lang): string {
  if (!Number.isFinite(count) || count <= 0) return '0';
  if (lang === 'zh' || lang === 'ja') {
    if (count >= 100_000_000) return `${(count / 100_000_000).toFixed(2)}亿`;
    if (count >= 10_000) return `${(count / 10_000).toFixed(count >= 100_000 ? 1 : 2)}万`;
    return count.toLocaleString();
  }
  if (lang === 'ko') {
    if (count >= 100_000_000) return `${(count / 100_000_000).toFixed(2)}억`;
    if (count >= 10_000) return `${(count / 10_000).toFixed(count >= 100_000 ? 1 : 2)}만`;
    return count.toLocaleString();
  }
  if (count >= 1_000_000) return `${(count / 1_000_000).toFixed(2)}M`;
  if (count >= 1_000) return `${(count / 1_000).toFixed(1)}K`;
  return count.toLocaleString();
}

export function formatShortDate(iso: string): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}/${m}/${day}`;
}

export function daysSince(iso: string, nowMs = Date.now()): number {
  if (!iso) return 0;
  const ts = Date.parse(iso);
  if (!Number.isFinite(ts)) return 0;
  return Math.max(0, Math.floor((nowMs - ts) / 86_400_000));
}

export function buildCreatorMarkdown(creator: Creator, siteOrigin: string): string {
  const xUrl = `https://x.com/${creator.screenName}`;
  const deepUrl = `${siteOrigin.replace(/\/+$/, '')}/@${creator.screenName}`;
  const chLabel = creator.channel === 'women' ? '小姐姐' : '小哥哥';
  const lines = [
    `### ${creator.name} (@${creator.screenName})`,
    `- **频道**：${chLabel} · \`${creator.vaultCode}\``,
    `- **粉丝**：${creator.followers.toLocaleString()}${creator.verified ? ' · 蓝标认证' : ''}`,
    `- **状态**：${creator.status === 'active' ? '活跃在库' : creator.status === 'retired' ? '已退网' : '已封号'}`,
    creator.tags.length ? `- **标签**：${creator.tags.map((t) => `#${t}`).join(' ')}` : '',
    creator.bio ? `> ${creator.bio.replace(/\r?\n/g, '\n> ')}` : '',
    `- **X 主页**：${xUrl}`,
    `- **归档直链**：${deepUrl}`,
  ].filter(Boolean);
  return lines.join('\n');
}

function compareDateDesc(a: string, b: string): number {
  const ta = Date.parse(a || '') || 0;
  const tb = Date.parse(b || '') || 0;
  return tb - ta;
}
