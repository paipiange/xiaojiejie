/**
 * Multi-country female X creator discovery & live verification across 30+ countries.
 *
 * - Keeps all existing verified records in public/data/women-regional.json
 * - Backfills exact ISO country tags onto previously grouped `sea` / `west` records
 * - Discovers and live-verifies active creators via api.fxtwitter.com across 30 countries
 * - Saves incrementally after each country batch
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { verifyHandleViaFx } from './import-handles.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, '..', 'public', 'data');
const WOMEN_FILE = path.join(DATA_DIR, 'women.json');
const REG_FILE = path.join(DATA_DIR, 'women-regional.json');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// 30 countries/regions with Wikidata QIDs, macro-region tag, and target verified count
export const COUNTRY_DEFS = [
  // East Asia (jp, kr already 110+; add tw, hk)
  { code: 'tw', qid: 'Q865', macro: 'zh', target: 35, minFollowers: 500 },
  { code: 'hk', qid: 'Q8646', macro: 'zh', target: 30, minFollowers: 300 },
  // Southeast & South Asia (vn already 37)
  { code: 'th', qid: 'Q869', macro: 'sea', target: 35, minFollowers: 500 },
  { code: 'my', qid: 'Q833', macro: 'sea', target: 30, minFollowers: 300 },
  { code: 'sg', qid: 'Q334', macro: 'sea', target: 30, minFollowers: 300 },
  { code: 'ph', qid: 'Q928', macro: 'sea', target: 35, minFollowers: 500 },
  { code: 'id', qid: 'Q252', macro: 'sea', target: 35, minFollowers: 500 },
  { code: 'in', qid: 'Q668', macro: 'asia', target: 35, minFollowers: 1000 },
  // Europe
  { code: 'gb', qid: 'Q145', macro: 'west', target: 35, minFollowers: 1000 },
  { code: 'fr', qid: 'Q142', macro: 'west', target: 35, minFollowers: 1000 },
  { code: 'de', qid: 'Q183', macro: 'west', target: 35, minFollowers: 1000 },
  { code: 'it', qid: 'Q38', macro: 'west', target: 35, minFollowers: 1000 },
  { code: 'es', qid: 'Q29', macro: 'west', target: 35, minFollowers: 1000 },
  { code: 'ru', qid: 'Q159', macro: 'west', target: 35, minFollowers: 500 },
  { code: 'ua', qid: 'Q212', macro: 'west', target: 30, minFollowers: 300 },
  { code: 'pl', qid: 'Q36', macro: 'west', target: 30, minFollowers: 500 },
  { code: 'cz', qid: 'Q213', macro: 'west', target: 30, minFollowers: 300 },
  { code: 'nl', qid: 'Q29999', macro: 'west', target: 30, minFollowers: 500 },
  { code: 'se', qid: 'Q34', macro: 'west', target: 30, minFollowers: 500 },
  { code: 'tr', qid: 'Q43', macro: 'west', target: 30, minFollowers: 1000 },
  // Americas & Oceania
  { code: 'us', qid: 'Q30', macro: 'west', target: 40, minFollowers: 2000 },
  { code: 'ca', qid: 'Q16', macro: 'west', target: 35, minFollowers: 1000 },
  { code: 'au', qid: 'Q408', macro: 'west', target: 35, minFollowers: 1000 },
  { code: 'br', qid: 'Q155', macro: 'latam', target: 35, minFollowers: 1000 },
  { code: 'mx', qid: 'Q96', macro: 'latam', target: 35, minFollowers: 1000 },
  { code: 'ar', qid: 'Q414', macro: 'latam', target: 30, minFollowers: 1000 },
  { code: 'co', qid: 'Q739', macro: 'latam', target: 30, minFollowers: 500 },
];

const QID_TO_DEF = new Map(COUNTRY_DEFS.map((d) => [d.qid, d]));

const GROUPS = [
  { name: 'asia', codes: ['tw', 'hk', 'th', 'my', 'sg', 'ph', 'id', 'in'] },
  { name: 'europe_1', codes: ['gb', 'fr', 'de', 'it', 'es', 'tr'] },
  { name: 'europe_2', codes: ['ru', 'ua', 'pl', 'cz', 'nl', 'se'] },
  { name: 'americas_oceania', codes: ['us', 'ca', 'au', 'br', 'mx', 'ar', 'co'] },
];

// Visual / creator / model / idol / actress / influencer occupations on Wikidata
const CREATOR_OCCS =
  'wd:Q2629392 wd:Q18921235 wd:Q3286043 wd:Q728711 wd:Q488111 wd:Q4610556 wd:Q18581305 wd:Q2045208 wd:Q17125263 wd:Q33999 wd:Q177220';

async function fetchGroupHandles(codes) {
  const byCode = new Map(codes.map((c) => [c, []]));
  const qidValues = codes
    .map((c) => COUNTRY_DEFS.find((d) => d.code === c))
    .filter(Boolean)
    .map((d) => `wd:${d.qid}`)
    .join(' ');

  // Query each country individually with lightweight LIMIT 120 to guarantee balanced coverage per country
  for (const code of codes) {
    const def = COUNTRY_DEFS.find((d) => d.code === code);
    if (!def) continue;
    const q = `
      SELECT DISTINCT ?twitter WHERE {
        ?item wdt:P21 wd:Q6581072 ;
              wdt:P27 wd:${def.qid} ;
              wdt:P2002 ?twitter ;
              wdt:P106 ?occ .
        VALUES ?occ { ${CREATOR_OCCS} }
      } LIMIT 120
    `;
    let handles = [];
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const url = 'https://query.wikidata.org/sparql?format=json&query=' + encodeURIComponent(q);
        const res = await fetch(url, {
          headers: {
            'User-Agent': 'XiaojiejieCountries/1.0 (+https://github.com/paipiange/xiaojiejie)',
            Accept: 'application/sparql-results+json',
          },
          signal: AbortSignal.timeout(20000),
        });
        if (res.status === 429 || res.status >= 500) {
          await sleep(2500 * (attempt + 1));
          continue;
        }
        if (res.ok) {
          const data = await res.json();
          handles = (data?.results?.bindings || [])
            .map((b) => String(b.twitter?.value || '').trim().replace(/^@+/, ''))
            .filter((h) => /^[A-Za-z0-9_]{1,30}$/.test(h));
        }
        break;
      } catch {
        await sleep(1500);
      }
    }
    byCode.set(code, handles);
    await sleep(650);
  }
  void qidValues;
  return byCode;
}

async function verifyCountry(def, handles, byId, byHandleLower) {
  // First backfill exact country tag on any already-verified record matching these handles
  let alreadyHave = 0;
  const toCheck = [];
  const localSeen = new Set();

  for (const h of handles) {
    const low = h.toLowerCase();
    if (localSeen.has(low)) continue;
    localSeen.add(low);

    const existing = byHandleLower.get(low);
    if (existing) {
      if (!existing.tags.includes(def.code)) existing.tags.push(def.code);
      if (def.macro && !existing.tags.includes(def.macro)) existing.tags.push(def.macro);
      if (!existing.country) existing.country = def.code;
      alreadyHave++;
      continue;
    }
    toCheck.push(h);
  }

  const need = Math.max(0, def.target - alreadyHave);
  if (need === 0) {
    return { code: def.code, backfilled: alreadyHave, added: 0, total: alreadyHave };
  }

  const added = [];
  const fallbackPool = [];
  let cursor = 0;
  const concurrency = 12;

  async function worker() {
    while (cursor < toCheck.length && added.length < need) {
      const idx = cursor++;
      const rec = await verifyHandleViaFx(toCheck[idx], def.code, 'wikidata+fxtwitter');
      if (!rec) continue;
      const low = rec.screenName.toLowerCase();
      if (byId.has(rec.id) || byHandleLower.has(low)) continue;

      rec.country = def.code;
      if (def.macro && !rec.tags.includes(def.macro)) {
        rec.tags.push(def.macro);
      }

      if (rec.followers >= def.minFollowers) {
        byId.set(rec.id, rec);
        byHandleLower.set(low, rec);
        added.push(rec);
      } else if (rec.followers >= 50) {
        fallbackPool.push(rec);
      }
    }
  }

  await Promise.all(Array.from({ length: concurrency }, () => worker()));

  // If still short, fill from fallbackPool sorted by followers desc
  if (added.length < need && fallbackPool.length > 0) {
    fallbackPool.sort((a, b) => b.followers - a.followers);
    for (const rec of fallbackPool) {
      if (added.length >= need) break;
      const low = rec.screenName.toLowerCase();
      if (byId.has(rec.id) || byHandleLower.has(low)) continue;
      byId.set(rec.id, rec);
      byHandleLower.set(low, rec);
      added.push(rec);
    }
  }

  return {
    code: def.code,
    backfilled: alreadyHave,
    added: added.length,
    total: alreadyHave + added.length,
  };
}

async function main() {
  const regional = JSON.parse(await fs.readFile(REG_FILE, 'utf8'));
  const existingWomen = JSON.parse(await fs.readFile(WOMEN_FILE, 'utf8'));

  const byId = new Map();
  const byHandleLower = new Map();

  // Register existing regional records first (mutable so we can backfill exact country codes)
  for (const r of regional) {
    if (r.region === 'jp' || r.region === 'kr' || r.region === 'vn') {
      r.country = r.country || r.region;
    }
    byId.set(String(r.id), r);
    byHandleLower.set(String(r.screenName).toLowerCase(), r);
  }
  // Register base women records so we don't duplicate them
  const baseIds = new Set();
  for (const u of existingWomen) {
    if (!byId.has(String(u.id))) {
      baseIds.add(String(u.id));
      byId.set(String(u.id), u);
      byHandleLower.set(String(u.screenName).toLowerCase(), u);
    }
  }

  const report = [];

  for (const group of GROUPS) {
    console.log(`\n=== Group: ${group.name} (${group.codes.join(', ')}) ===`);
    const handlesByCode = await fetchGroupHandles(group.codes);

    for (const code of group.codes) {
      const def = COUNTRY_DEFS.find((d) => d.code === code);
      const handles = handlesByCode.get(code) || [];
      console.log(`  [${code.toUpperCase()}] SPARQL candidates: ${handles.length}`);
      const res = await verifyCountry(def, handles, byId, byHandleLower);
      report.push(res);
      console.log(
        `  [${code.toUpperCase()}] done -> backfilled=${res.backfilled}, newlyAdded=${res.added}, total=${res.total}`,
      );
    }

    // Save regional records incrementally after each group
    const outRegional = [...byId.values()].filter((r) => !baseIds.has(String(r.id)));
    await fs.writeFile(REG_FILE, JSON.stringify(outRegional, null, 2), 'utf8');
    console.log(`  Saved women-regional.json (total regional records: ${outRegional.length})`);
  }

  console.log('\n=== 30-COUNTRY EXPANSION COMPLETE ===');
  console.table(report);
}

void QID_TO_DEF;
main().catch((err) => {
  console.error(err);
  process.exit(1);
});
