/**
 * Add custom X handles to public/data/women-regional.json by verifying each handle live via api.fxtwitter.com.
 *
 * Usage:
 *   node scripts/import-handles.mjs --region vn handle1 handle2 @handle3
 *   node scripts/import-handles.mjs --region jp --file handles.txt
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { inferTags } from './normalize-lib.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, '..', 'public', 'data');
const REGIONAL_FILE = path.join(DATA_DIR, 'women-regional.json');

const VALID_REGIONS = new Set(['jp', 'kr', 'vn', 'sea', 'west', 'zh']);

function upgradeAvatar(url) {
  if (!url || typeof url !== 'string') return '';
  return url.replace(/_normal(\.[a-zA-Z0-9]+)$/, '_400x400$1');
}

export async function verifyHandleViaFx(handle, region) {
  const clean = String(handle || '').trim().replace(/^@+/, '');
  if (!clean || !/^[A-Za-z0-9_]{1,30}$/.test(clean)) return null;

  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const res = await fetch(`https://api.fxtwitter.com/${encodeURIComponent(clean)}`, {
        headers: {
          'User-Agent': 'XiaojiejieVerifier/1.0 (+https://github.com/paipiange/xiaojiejie)',
          Accept: 'application/json',
        },
        signal: AbortSignal.timeout(8000),
      });
      if (res.status === 429) {
        await new Promise((r) => setTimeout(r, 1500 * (attempt + 1)));
        continue;
      }
      if (!res.ok) return null;
      const json = await res.json();
      const u = json?.user;
      if (!u || !u.id || !u.screen_name || u.protected) return null;

      const followers = Number(u.followers ?? 0);
      const avatarUrl = upgradeAvatar(u.avatar_url || '');
      if (!avatarUrl || avatarUrl.includes('default_profile')) return null;

      const nowIso = new Date().toISOString();
      const id = String(u.id);
      const name = String(u.name || u.screen_name).trim();
      const bio = String(u.description || '').trim();
      const baseTags = inferTags(name, bio, [region], 'women');
      const tags = [...new Set([region, ...baseTags])];

      return {
        uid: `women:${id}`,
        id,
        channel: 'women',
        region,
        screenName: String(u.screen_name),
        name,
        bio,
        followers: Number.isFinite(followers) && followers >= 0 ? Math.floor(followers) : 0,
        verified: Boolean(u.verification?.verified),
        status: 'active',
        isSuspended: 0,
        avatarUrl,
        coverUrl: String(u.banner_url || ''),
        tags,
        backedUpAt: nowIso,
        lastSyncedAt: nowIso,
        vaultCode: `GS-W-${id.slice(-8).padStart(8, '0')}`,
        clicks: { card: 0, timeline: 0, roulette: 0, today: 0, total: 0 },
      };
    } catch {
      if (attempt === 0) await new Promise((r) => setTimeout(r, 600));
    }
  }
  return null;
}

async function main() {
  const args = process.argv.slice(2);
  const regIdx = args.indexOf('--region');
  const region = regIdx >= 0 ? String(args[regIdx + 1] || '').toLowerCase() : '';
  if (!VALID_REGIONS.has(region)) {
    console.error('Usage: node scripts/import-handles.mjs --region <jp|kr|vn|sea|west|zh> [--file list.txt] [handles...]');
    process.exit(1);
  }

  const fileIdx = args.indexOf('--file');
  const handles = [];
  if (fileIdx >= 0 && args[fileIdx + 1]) {
    const content = await fs.readFile(args[fileIdx + 1], 'utf8');
    for (const line of content.split(/[\r\n,\s]+/)) {
      if (line.trim()) handles.push(line.trim());
    }
  }

  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--region' || args[i] === '--file') {
      i++;
      continue;
    }
    handles.push(args[i]);
  }

  let existing = [];
  try {
    existing = JSON.parse(await fs.readFile(REGIONAL_FILE, 'utf8'));
  } catch {
    existing = [];
  }
  const byId = new Map(existing.map((c) => [c.id, c]));

  let added = 0;
  for (const h of handles) {
    const rec = await verifyHandleViaFx(h, region);
    if (rec) {
      byId.set(rec.id, rec);
      added++;
      console.log(`+ [${region}] @${rec.screenName} (${rec.followers} followers)`);
    } else {
      console.log(`- skipped/unavailable: ${h}`);
    }
  }

  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(REGIONAL_FILE, JSON.stringify([...byId.values()], null, 2), 'utf8');
  console.log(`Saved ${added} verified accounts to public/data/women-regional.json (total=${byId.size}).`);
  console.log('Run `npm run sync:data` to merge into women.json / head.json / meta.json.');
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
