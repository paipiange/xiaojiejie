import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { isExcludedHandle } from './excluded-handles.mjs';
import { dedupeByUid, normalizeCreator } from './normalize-lib.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'public', 'data');

const R2_BASE_URL = process.env.MEDIA_BASE_URL || '';

async function readJsonArray(filename) {
  try {
    const raw = await fs.readFile(path.join(OUT_DIR, filename), 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function computeStats(items) {
  let active = 0;
  let archived = 0;
  let verified = 0;
  let maxFollowers = 0;
  const tagCounts = {};

  for (const item of items) {
    if (item.status === 'active') active++;
    else archived++;
    if (item.verified) verified++;
    if (item.followers > maxFollowers) maxFollowers = item.followers;
    for (const tag of item.tags) {
      tagCounts[tag] = (tagCounts[tag] || 0) + 1;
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

function pickHeadSlice(womenList, menList) {
  const topWomen = [...womenList]
    .filter((c) => c.status === 'active')
    .sort((a, b) => b.followers - a.followers)
    .slice(0, 36);
  const topMen = [...menList]
    .filter((c) => c.status === 'active')
    .sort((a, b) => b.followers - a.followers)
    .slice(0, 24);

  // Interleave for rich mixed initial paint
  const head = [];
  const maxLen = Math.max(topWomen.length, topMen.length);
  for (let i = 0; i < maxLen; i++) {
    if (i < topWomen.length) head.push(topWomen[i]);
    if (i < topMen.length) head.push(topMen[i]);
  }
  return head;
}

async function main() {
  console.log('Rebuilding local gallery indexes...');
  const [womenRaw, regionalRaw, menRaw] = await Promise.all([
    readJsonArray('women.json'),
    readJsonArray('women-regional.json'),
    readJsonArray('men.json'),
  ]);

  const opts = { r2BaseUrl: R2_BASE_URL };
  const baseWomen = womenRaw
    .map((r) => normalizeCreator(r, 'women', opts))
    .filter((r) => r && !isExcludedHandle(r.screenName));

  // Merge regional expansion records without losing existing tags
  const byId = new Map();
  for (const item of baseWomen) {
    byId.set(item.id, item);
  }
  let mergedRegional = 0;
  for (const rawReg of regionalRaw) {
    const reg = normalizeCreator(rawReg, 'women', opts);
    if (!reg || isExcludedHandle(reg.screenName)) continue;
    const existing = byId.get(reg.id);
    if (existing) {
      const tagSet = new Set([...existing.tags, ...reg.tags]);
      existing.tags = [...tagSet];
      if (!existing.country && reg.country) existing.country = reg.country;
      if (!existing.region && reg.region) existing.region = reg.region;
    } else {
      byId.set(reg.id, reg);
      mergedRegional++;
    }
  }

  const womenList = dedupeByUid([...byId.values()]).sort((a, b) => b.followers - a.followers);
  const menList = dedupeByUid(menRaw.map((r) => normalizeCreator(r, 'men', opts))).sort(
    (a, b) => b.followers - a.followers,
  );

  const head = pickHeadSlice(womenList, menList);
  const all = [...womenList, ...menList];

  const meta = {
    schemaVersion: 2,
    syncedAt: new Date().toISOString(),
    mediaBaseOverride: R2_BASE_URL,
    channels: {
      all: computeStats(all),
      women: computeStats(womenList),
      men: computeStats(menList),
    },
    headCount: head.length,
  };

  await fs.mkdir(OUT_DIR, { recursive: true });
  await Promise.all([
    fs.writeFile(path.join(OUT_DIR, 'meta.json'), JSON.stringify(meta, null, 2), 'utf8'),
    fs.writeFile(path.join(OUT_DIR, 'head.json'), JSON.stringify(head), 'utf8'),
    fs.writeFile(path.join(OUT_DIR, 'women.json'), JSON.stringify(womenList), 'utf8'),
    fs.writeFile(path.join(OUT_DIR, 'men.json'), JSON.stringify(menList), 'utf8'),
  ]);

  console.log(
    `Done! Rebuilt women=${womenList.length} (regionalAdded=${mergedRegional}, active=${meta.channels.women.active}, archived=${meta.channels.women.archived}), ` +
      `men=${menList.length} (active=${meta.channels.men.active}, archived=${meta.channels.men.archived}), head=${head.length}`,
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
