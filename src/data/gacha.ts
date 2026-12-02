import type { Creator } from '../types';

export type GachaRarity = 'SSR' | 'SR' | 'R';

export interface GachaItem {
  creator: Creator;
  rarity: GachaRarity;
  slotIndex: number;
}

export interface GachaBatchResult {
  items: GachaItem[];
  topRarity: GachaRarity;
  counts: Record<GachaRarity, number>;
}

const RARITY_RANK: Record<GachaRarity, number> = {
  R: 1,
  SR: 2,
  SSR: 3,
};

export function getCreatorRarity(creator: Creator): GachaRarity {
  if (creator.followers >= 500_000) return 'SSR';
  if (creator.followers >= 100_000) return 'SR';
  return 'R';
}

/**
 * Unbiased Fisher-Yates draw without replacement from the given pool.
 */
export function drawCreators(pool: Creator[], requestedCount: number): GachaBatchResult {
  const safeCount = Math.max(0, Math.min(requestedCount, pool.length));
  const copy = [...pool];

  for (let i = 0; i < safeCount; i++) {
    const j = i + Math.floor(Math.random() * (copy.length - i));
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }

  const picked = copy.slice(0, safeCount);
  const counts: Record<GachaRarity, number> = { SSR: 0, SR: 0, R: 0 };
  let topRarity: GachaRarity = 'R';

  const items: GachaItem[] = picked.map((creator, slotIndex) => {
    const rarity = getCreatorRarity(creator);
    counts[rarity]++;
    if (RARITY_RANK[rarity] > RARITY_RANK[topRarity]) {
      topRarity = rarity;
    }
    return { creator, rarity, slotIndex };
  });

  return { items, topRarity, counts };
}
