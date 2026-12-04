import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import {
  dedupeByUid,
  inferTags,
  normalizeCreator,
  resolveMediaUrl,
} from './normalize-lib.mjs';
import { isExcludedHandle } from './excluded-handles.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, '..', 'public', 'data');

test('resolveMediaUrl handles absolute URLs, local media paths, and optional R2 base', () => {
  assert.equal(
    resolveMediaUrl('https://pbs.twimg.com/profile_images/test.jpg', 'women'),
    'https://pbs.twimg.com/profile_images/test.jpg',
  );
  assert.equal(
    resolveMediaUrl('https://pbs.twimg.com/profile_images/test.jpg', 'women', {
      r2BaseUrl: 'https://cdn.example.com/',
    }),
    'https://cdn.example.com/women/profile_images/test.jpg',
  );
  assert.equal(
    resolveMediaUrl('/assets/women/123_avatar.jpg', 'women'),
    '/assets/women/123_avatar.jpg',
  );
  assert.equal(
    resolveMediaUrl('/assets/men/123_avatar.jpg', 'men', {
      r2BaseUrl: 'https://cdn.example.com',
    }),
    'https://cdn.example.com/men/123_avatar.jpg',
  );
  assert.equal(resolveMediaUrl('', 'men'), '');
});

test('inferTags preserves men tags and infers women region & topic tags from bio/name', () => {
  assert.deepEqual(inferTags('Alex', '健身', ['fit', 'zh'], 'men'), ['fit', 'zh']);
  const womenTags = inferTags('小樱Cos', '东京日常 写真 摄影 Linktree', undefined, 'women');
  assert.ok(womenTags.includes('zh'));
  assert.ok(womenTags.includes('jp'));
  assert.ok(womenTags.includes('cos'));
  assert.ok(womenTags.includes('photo'));
  assert.ok(womenTags.includes('global'));
  assert.ok(inferTags('Minji', '서울 모델', undefined, 'women').includes('kr'));
  assert.ok(inferTags('Byoru', 'Cosplayer from Vietnam', undefined, 'women').includes('vn'));
  assert.ok(inferTags('Alice', 'Bangkok model', undefined, 'women').includes('sea'));
  assert.ok(inferTags('Jessica', 'Glamour model & cosplayer', undefined, 'women').includes('west'));
});

test('normalizeCreator validates statuses, vaultCode, and rejects invalid records', () => {
  assert.equal(normalizeCreator(null, 'women'), null);
  assert.equal(normalizeCreator({ id: '', screen_name: 'a' }, 'women'), null);

  const retired = normalizeCreator(
    {
      id: '1996992658993037313',
      screen_name: '@sample_handle',
      name: '示例博主',
      followers_count: -5,
      is_suspended: 2,
      verified: 0,
      backed_up_at: '2026-12-02T00:00:00.000Z',
    },
    'women',
  );
  assert.equal(retired.uid, 'women:1996992658993037313');
  assert.equal(retired.screenName, 'sample_handle');
  assert.equal(retired.followers, 0);
  assert.equal(retired.status, 'retired');
  assert.equal(retired.vaultCode, 'GS-W-93037313');
});

test('dedupeByUid keeps fresher record per uid', () => {
  const older = normalizeCreator(
    { id: '10', screen_name: 'a', followers_count: 100, last_synced_at: '2026-01-01T00:00:00Z' },
    'women',
  );
  const newer = normalizeCreator(
    { id: '10', screen_name: 'a', followers_count: 250, last_synced_at: '2026-02-01T00:00:00Z' },
    'women',
  );
  const out = dedupeByUid([older, newer]);
  assert.equal(out.length, 1);
  assert.equal(out[0].followers, 250);
});

test('public/data files exist, match internal consistency, and pass media host whitelist', async () => {
  const [metaRaw, headRaw, womenRaw, menRaw] = await Promise.all([
    fs.readFile(path.join(DATA_DIR, 'meta.json'), 'utf8'),
    fs.readFile(path.join(DATA_DIR, 'head.json'), 'utf8'),
    fs.readFile(path.join(DATA_DIR, 'women.json'), 'utf8'),
    fs.readFile(path.join(DATA_DIR, 'men.json'), 'utf8'),
  ]);
  const meta = JSON.parse(metaRaw);
  const head = JSON.parse(headRaw);
  const women = JSON.parse(womenRaw);
  const men = JSON.parse(menRaw);

  assert.equal(women.length, meta.channels.women.total);
  assert.equal(men.length, meta.channels.men.total);
  assert.equal(women.length + men.length, meta.channels.all.total);
  assert.equal(head.length, meta.headCount);
  assert.equal('sources' in meta, false, 'meta.json should not expose external source URLs');
  assert.ok(women.length > 0 && men.length > 0);
  assert.ok(women.every((c) => c.channel === 'women' && c.uid.startsWith('women:')));
  assert.ok(men.every((c) => c.channel === 'men' && c.uid.startsWith('men:')));
  assert.ok([...women, ...men, ...head].every((c) => !isExcludedHandle(c.screenName)));

  const allowedMediaRe = /^(|https:\/\/pbs\.twimg\.com\/.+|\/assets\/women\/.+\.(jpg|jpeg|png|webp))$/i;
  for (const c of [...women, ...men, ...head]) {
    assert.match(c.avatarUrl || '', allowedMediaRe, `disallowed avatarUrl on ${c.uid}`);
    assert.equal(/_400x400$/.test(c.avatarUrl || ''), false, `extensionless _400x400 avatarUrl on ${c.uid}`);
    assert.match(c.coverUrl || '', allowedMediaRe, `disallowed coverUrl on ${c.uid}`);
    assert.equal(c.status, 'active', `non-active record found on ${c.uid}`);
    assert.equal(c.clicks?.total ?? 0, 0, `unexpected non-zero static click count on ${c.uid}`);
  }
});
