/**
 * Discover and live-verify regional female X creators across 5 regions:
 *   jp (Japan), kr (Korea), vn (Vietnam), sea (Southeast Asia), west (Europe & Americas)
 *
 * Single-pass fast pipeline:
 *   1. Pull public official X usernames (P2002) from Wikidata SPARQL + curated web-verified seeds
 *   2. Verify each unique candidate ONCE via api.fxtwitter.com (concurrency 10, 5s timeout)
 *   3. Sort verified active accounts by followers descending, keep top `target` per region
 *   4. Incrementally save to public/data/women-regional.json after each region
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { verifyHandleViaFx } from './import-handles.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, '..', 'public', 'data');
const WOMEN_FILE = path.join(DATA_DIR, 'women.json');
const OUT_FILE = path.join(DATA_DIR, 'women-regional.json');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const REGION_SPECS = [
  {
    region: 'jp',
    target: 110,
    preferredMinFollowers: 3000,
    minFollowers: 100,
    webSeeds: ['enako_cos', 'iorimoe_five', 'shinonome_umi'],
    queries: [
      `SELECT DISTINCT ?twitter WHERE {
        ?item wdt:P21 wd:Q6581072 ; wdt:P27 wd:Q17 ; wdt:P2002 ?twitter ; wdt:P106 ?occ .
        VALUES ?occ { wd:Q2629392 wd:Q18921235 wd:Q3286043 wd:Q1150918 }
      } LIMIT 320`,
      `SELECT DISTINCT ?twitter WHERE {
        ?item wdt:P21 wd:Q6581072 ; wdt:P27 wd:Q17 ; wdt:P2002 ?twitter ; wdt:P106 ?occ .
        VALUES ?occ { wd:Q488111 wd:Q4610556 }
      } LIMIT 240`,
    ],
  },
  {
    region: 'kr',
    target: 110,
    preferredMinFollowers: 1500,
    minFollowers: 100,
    webSeeds: ['yuojaci', 'hattie_cos', 'ekiholic', 'spiralcats_tasha', 'dorey_cosplay', 'dalmong_cos'],
    queries: [
      `SELECT DISTINCT ?twitter WHERE {
        ?item wdt:P21 wd:Q6581072 ; wdt:P27 wd:Q884 ; wdt:P2002 ?twitter ; wdt:P106 ?occ .
        VALUES ?occ { wd:Q2629392 wd:Q18921235 wd:Q3286043 wd:Q1150918 wd:Q4610556 wd:Q2045208 wd:Q17125263 }
      } LIMIT 260`,
      `SELECT DISTINCT ?twitter WHERE {
        ?item wdt:P21 wd:Q6581072 ; wdt:P27 wd:Q884 ; wdt:P2002 ?twitter ; wdt:P106 ?occ .
        VALUES ?occ { wd:Q177220 wd:Q33999 }
      } LIMIT 300`,
    ],
  },
  {
    region: 'sea',
    target: 110,
    preferredMinFollowers: 1500,
    minFollowers: 100,
    webSeeds: ['yingtze', 'xiaoyucosplay', '_baobaocos'],
    queries: [
      `SELECT DISTINCT ?twitter WHERE {
        ?item wdt:P21 wd:Q6581072 ; wdt:P27 ?c ; wdt:P2002 ?twitter ; wdt:P106 ?occ .
        VALUES ?c { wd:Q869 wd:Q833 wd:Q334 wd:Q928 wd:Q252 }
        VALUES ?occ { wd:Q2629392 wd:Q18921235 wd:Q3286043 wd:Q488111 wd:Q4610556 wd:Q18581305 wd:Q2045208 wd:Q17125263 }
      } LIMIT 280`,
      `SELECT DISTINCT ?twitter WHERE {
        ?item wdt:P21 wd:Q6581072 ; wdt:P27 ?c ; wdt:P2002 ?twitter ; wdt:P106 ?occ .
        VALUES ?c { wd:Q869 wd:Q833 wd:Q334 wd:Q928 wd:Q252 }
        VALUES ?occ { wd:Q33999 wd:Q177220 }
      } LIMIT 280`,
    ],
  },
  {
    region: 'west',
    target: 110,
    preferredMinFollowers: 3000,
    minFollowers: 100,
    webSeeds: [],
    queries: [
      `SELECT DISTINCT ?twitter WHERE {
        ?item wdt:P21 wd:Q6581072 ; wdt:P27 ?c ; wdt:P2002 ?twitter ; wdt:P106 ?occ .
        VALUES ?c { wd:Q30 wd:Q145 wd:Q16 wd:Q408 wd:Q142 wd:Q183 wd:Q38 wd:Q29 wd:Q159 wd:Q36 wd:Q155 wd:Q55 wd:Q213 wd:Q212 }
        VALUES ?occ { wd:Q18921235 wd:Q3286043 wd:Q728711 wd:Q2629392 }
      } LIMIT 280`,
      `SELECT DISTINCT ?twitter WHERE {
        ?item wdt:P21 wd:Q6581072 ; wdt:P27 ?c ; wdt:P2002 ?twitter ; wdt:P106 wd:Q488111 .
        VALUES ?c { wd:Q30 wd:Q145 wd:Q16 wd:Q408 wd:Q142 wd:Q183 wd:Q38 wd:Q29 wd:Q159 wd:Q36 wd:Q155 wd:Q55 wd:Q213 wd:Q212 }
      } LIMIT 240`,
    ],
  },
  {
    region: 'vn',
    target: 110,
    preferredMinFollowers: 100,
    minFollowers: 10,
    webSeeds: ['byoruuuu', 'HHenNie92', 'KoshiYaku', 'LuciaSeraphinaa', 'Yuna_Nguyen_'],
    queries: [
      `SELECT DISTINCT ?twitter WHERE {
        ?item wdt:P21 wd:Q6581072 ; wdt:P2002 ?twitter .
        { ?item wdt:P27 wd:Q881 . }
        UNION { ?item wdt:P19/wdt:P17 wd:Q881 . }
        UNION { ?item wdt:P551/wdt:P17 wd:Q881 . }
        UNION { ?item wdt:P1412 wd:Q9199 . }
        UNION { ?item wdt:P172 wd:Q216151 . }
        UNION { ?item wdt:P172 wd:Q1191295 . }
      } LIMIT 400`,
    ],
  },
];

async function runSparql(query) {
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const url = 'https://query.wikidata.org/sparql?format=json&query=' + encodeURIComponent(query);
      const res = await fetch(url, {
        headers: {
          'User-Agent': 'XiaojiejieDiscovery/1.0 (+https://github.com/paipiange/xiaojiejie)',
          Accept: 'application/sparql-results+json',
        },
        signal: AbortSignal.timeout(25000),
      });
      if (res.status === 429 || res.status >= 500) {
        const wait = 3000 * (attempt + 1);
        console.warn(`  SPARQL HTTP ${res.status}, retry in ${wait}ms`);
        await sleep(wait);
        continue;
      }
      if (!res.ok) return [];
      const data = await res.json();
      return (data?.results?.bindings || [])
        .map((b) => String(b.twitter?.value || '').trim().replace(/^@+/, ''))
        .filter((h) => /^[A-Za-z0-9_]{1,30}$/.test(h));
    } catch (err) {
      console.warn(`  SPARQL err: ${err.message}`);
      await sleep(2000);
    }
  }
  return [];
}

async function fetchVnFandomHandles() {
  const handles = [];
  try {
    const listUrl =
      'https://virtualyoutuber.fandom.com/api.php?action=query&list=categorymembers&cmtitle=Category:Vietnamese_VTubers&cmlimit=120&format=json';
    const res = await fetch(listUrl, { signal: AbortSignal.timeout(10000) });
    if (!res.ok) return handles;
    const data = await res.json();
    const titles = (data?.query?.categorymembers || [])
      .filter((m) => m.ns === 0)
      .map((m) => m.title)
      .slice(0, 100);

    // Fetch external links in batches of 25
    for (let i = 0; i < titles.length; i += 25) {
      const batch = titles.slice(i, i + 25).join('|');
      const linkUrl =
        'https://virtualyoutuber.fandom.com/api.php?action=query&prop=extlinks&ellimit=500&format=json&titles=' +
        encodeURIComponent(batch);
      const lr = await fetch(linkUrl, { signal: AbortSignal.timeout(10000) });
      if (!lr.ok) continue;
      const ld = await lr.json();
      const pages = Object.values(ld?.query?.pages || {});
      for (const p of pages) {
        for (const el of p.extlinks || []) {
          const href = el['*'] || el.url || '';
          const m = href.match(/^https?:\/\/(?:www\.)?(?:twitter\.com|x\.com)\/([A-Za-z0-9_]{2,25})(?:[/?#]|$)/i);
          if (m && !/^(intent|share|home|search|hashtag|i)$/i.test(m[1])) {
            handles.push(m[1]);
          }
        }
      }
    }
  } catch (err) {
    console.warn(`  VN Fandom fetch skipped: ${err.message}`);
  }
  return handles;
}

async function verifySinglePass(handles, spec, seenIds, seenHandles) {
  const queue = [];
  const localSeen = new Set();
  for (const h of handles) {
    const low = h.toLowerCase();
    if (localSeen.has(low) || seenHandles.has(low)) continue;
    localSeen.add(low);
    queue.push(h);
  }

  const preferred = [];
  const secondary = [];
  let cursor = 0;
  let checked = 0;
  const concurrency = 10;

  async function worker() {
    while (cursor < queue.length && preferred.length < spec.target) {
      const idx = cursor++;
      const handle = queue[idx];
      const rec = await verifyHandleViaFx(handle, spec.region, 'wikidata+fxtwitter');
      checked++;
      if (checked % 50 === 0) {
        console.log(
          `  [${spec.region}] checked=${checked}/${queue.length}, preferred=${preferred.length}, secondary=${secondary.length}`,
        );
      }
      if (!rec || rec.followers < spec.minFollowers) continue;
      const lowName = rec.screenName.toLowerCase();
      if (seenIds.has(rec.id) || seenHandles.has(lowName)) continue;

      seenIds.add(rec.id);
      seenHandles.add(lowName);
      if (rec.followers >= spec.preferredMinFollowers) {
        preferred.push(rec);
      } else {
        secondary.push(rec);
      }
    }
  }

  await Promise.all(Array.from({ length: concurrency }, () => worker()));

  const combined = [...preferred, ...secondary]
    .sort((a, b) => b.followers - a.followers)
    .slice(0, spec.target);
  return combined;
}

async function main() {
  const seenIds = new Set();
  const seenHandles = new Set();

  try {
    const existingWomen = JSON.parse(await fs.readFile(WOMEN_FILE, 'utf8'));
    for (const c of existingWomen) {
      seenIds.add(String(c.id));
      seenHandles.add(String(c.screenName).toLowerCase());
    }
  } catch {
    // ignore
  }

  const allVerified = [];
  const summary = {};
  await fs.mkdir(DATA_DIR, { recursive: true });

  for (const spec of REGION_SPECS) {
    console.log(`\n=== [${spec.region.toUpperCase()}] Gathering candidates ===`);
    const candidates = [...spec.webSeeds];
    for (const q of spec.queries) {
      const found = await runSparql(q);
      console.log(`  SPARQL yielded ${found.length}`);
      candidates.push(...found);
      await sleep(1600);
    }

    if (spec.region === 'vn') {
      const fandomHandles = await fetchVnFandomHandles();
      console.log(`  VN Fandom yielded ${fandomHandles.length}`);
      candidates.push(...fandomHandles);
    }

    console.log(`  Verifying ${candidates.length} raw handles in single pass...`);
    const verified = await verifySinglePass(candidates, spec, seenIds, seenHandles);

    summary[spec.region] = verified.length;
    allVerified.push(...verified);
    await fs.writeFile(OUT_FILE, JSON.stringify(allVerified, null, 2), 'utf8');
    console.log(`  [${spec.region.toUpperCase()}] SAVED VERIFIED: ${verified.length}`);
  }

  console.log('\n=== FINAL REGIONAL SUMMARY ===');
  console.log(summary, 'TOTAL ADDED:', allVerified.length);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
