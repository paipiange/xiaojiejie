/**
 * Pure normalization & tagging logic shared between dataset scripts and unit tests.
 */

const WOMEN_TAG_RULES = [
  { tag: 'zh', re: /[\u4e00-\u9fff]/ },
  { tag: 'jp', re: /[\u3040-\u30ff]|\b(jp|japan|japanese|tokyo|osaka|gravure)\b|日本|东京|大阪|グラビア/i },
  { tag: 'kr', re: /[\uac00-\ud7af]|\b(kr|korea|korean|seoul|busan)\b|韩国|韩妹|서울/i },
  {
    tag: 'vn',
    re: /[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]|\b(vietnam|vietnamese|hanoi|saigon)\b|ho chi minh|việt nam|越南/i,
  },
  {
    tag: 'sea',
    re: /[\u0e00-\u0e7f]|\b(thailand|thai|bangkok|malaysia|malaysian|singapore|singaporean|philippines|filipino|manila|indonesia|indonesian|jakarta)\b|泰国|马来西亚|新加坡|菲律宾|印尼|东南亚/i,
  },
  { tag: 'cos', re: /\b(cos|coser|cosplay|vtuber|anime)\b|二次元|漫展|角色扮演|女仆|メイド|原神/i },
  { tag: 'photo', re: /\b(photo|model|studio|portrait)\b|写真|摄影|模特|グラビア|拍立得/i },
  { tag: 'fit', re: /\b(fit|fitness|gym|yoga|pilates)\b|健身|瑜伽|普拉提|运动/i },
  { tag: 'global', re: /\b(patreon|linktree|youtube|instagram|spotify)\b/i },
];

/**
 * Resolve avatar/cover URL to an absolute HTTPS URL, local static path, or optional custom R2 base.
 * @param {string | undefined | null} rawUrl
 * @param {'women' | 'men'} channel
 * @param {{ r2BaseUrl?: string }} [opts]
 */
export function resolveMediaUrl(rawUrl, channel, opts = {}) {
  if (!rawUrl || typeof rawUrl !== 'string') return '';
  const trimmed = rawUrl.trim();
  if (!trimmed) return '';

  const r2Base = (opts.r2BaseUrl || '').replace(/\/+$/, '');

  if (trimmed.startsWith('https://') || trimmed.startsWith('http://')) {
    if (r2Base) {
      try {
        const u = new URL(trimmed);
        const cleanPath = u.pathname.replace(/^\/+/, '');
        if (cleanPath) return `${r2Base}/${channel}/${cleanPath}`;
      } catch {
        // fall through
      }
    }
    return trimmed;
  }

  if (trimmed.startsWith('/assets/')) {
    if (r2Base) {
      return `${r2Base}${trimmed.replace(/^\/assets/, '')}`;
    }
    return trimmed;
  }

  if (trimmed.startsWith('/') && r2Base) {
    return `${r2Base}/${channel}${trimmed}`;
  }

  return '';
}

/**
 * Infer topic tags for women channel creators while preserving existing curated tags.
 * @param {string} name
 * @param {string} bio
 * @param {string[]} existingTags
 * @param {'women' | 'men'} channel
 */
export function inferTags(name, bio, existingTags, channel) {
  const out = new Set();
  if (Array.isArray(existingTags)) {
    for (const t of existingTags) {
      if (typeof t === 'string' && t.trim()) {
        out.add(t.trim().toLowerCase());
      }
    }
  }
  if (channel === 'women') {
    const text = `${name || ''}\n${bio || ''}`;
    for (const rule of WOMEN_TAG_RULES) {
      if (rule.re.test(text)) out.add(rule.tag);
    }
    const hasAsianRegion = out.has('zh') || out.has('jp') || out.has('kr') || out.has('vn') || out.has('sea');
    if (!hasAsianRegion && /[a-zA-Z]{4,}/.test(text)) {
      out.add('west');
    }
  }
  return [...out];
}

/**
 * Convert a raw creator record into the unified Global Sisters Creator schema.
 * Returns null if record lacks valid id or screen_name.
 * @param {Record<string, any>} raw
 * @param {'women' | 'men'} channel
 * @param {{ r2BaseUrl?: string }} [opts]
 */
export function normalizeCreator(raw, channel, opts = {}) {
  if (!raw || typeof raw !== 'object') return null;
  const id = String(raw.id ?? '').trim();
  const screenName = String(raw.screen_name ?? raw.screenName ?? '').trim().replace(/^@+/, '');
  if (!id || !screenName) return null;

  const followersNum = Number(raw.followers_count ?? raw.followers ?? 0);
  const followers = Number.isFinite(followersNum) && followersNum >= 0 ? Math.floor(followersNum) : 0;

  const suspendedRaw = Number(raw.is_suspended ?? raw.isSuspended ?? 0);
  const isSuspended = Number.isFinite(suspendedRaw) && suspendedRaw > 0 ? Math.floor(suspendedRaw) : 0;
  const status = isSuspended === 0 ? 'active' : isSuspended === 2 ? 'retired' : 'suspended';

  const name = String(raw.name ?? screenName).trim() || screenName;
  const bio = String(raw.description ?? raw.bio ?? '').trim();
  const verified = Boolean(raw.verified === 1 || raw.verified === true);
  const backedUpAt = normalizeIso(raw.backed_up_at ?? raw.backedUpAt ?? raw.archivedAt);
  const lastSyncedAt = normalizeIso(raw.last_synced_at ?? raw.lastSyncedAt);

  const avatarUrl = resolveMediaUrl(raw.avatar_url ?? raw.avatarUrl, channel, opts);
  const coverUrl = resolveMediaUrl(raw.cover_url ?? raw.coverUrl, channel, opts);
  const tags = inferTags(name, bio, raw.tags, channel);
  const codePrefix = channel === 'women' ? 'GS-W' : 'GS-M';
  const vaultCode = `${codePrefix}-${id.slice(-8).padStart(8, '0')}`;

  return {
    uid: `${channel}:${id}`,
    id,
    channel,
    ...(raw.country ? { country: String(raw.country) } : {}),
    ...(raw.region ? { region: String(raw.region) } : {}),
    screenName,
    name,
    bio,
    followers,
    verified,
    status,
    isSuspended,
    avatarUrl,
    coverUrl,
    tags,
    backedUpAt,
    lastSyncedAt,
    vaultCode,
    clicks: {
      card: 0,
      timeline: 0,
      roulette: 0,
      today: 0,
      total: 0,
    },
  };
}

/**
 * Deduplicate records within a channel by uid (keeping the one with fresher lastSyncedAt or higher followers).
 * @param {Array<ReturnType<typeof normalizeCreator>>} list
 */
export function dedupeByUid(list) {
  const map = new Map();
  for (const item of list) {
    if (!item) continue;
    const prev = map.get(item.uid);
    if (!prev) {
      map.set(item.uid, item);
      continue;
    }
    const prevTs = Date.parse(prev.lastSyncedAt || prev.backedUpAt || '') || 0;
    const curTs = Date.parse(item.lastSyncedAt || item.backedUpAt || '') || 0;
    if (curTs > prevTs || (curTs === prevTs && item.followers > prev.followers)) {
      map.set(item.uid, item);
    }
  }
  return [...map.values()];
}

function normalizeIso(val) {
  if (!val || typeof val !== 'string') return '';
  const ts = Date.parse(val);
  return Number.isFinite(ts) ? new Date(ts).toISOString() : '';
}
