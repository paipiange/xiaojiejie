import type { Creator, DatasetMeta } from '../types';

const BASE = import.meta.env.BASE_URL || '/';

export function withBase(assetPath: string): string {
  if (!assetPath) return '';
  if (/^https?:\/\//i.test(assetPath)) return assetPath;
  const normalizedBase = BASE.endsWith('/') ? BASE : `${BASE}/`;
  if (assetPath.startsWith(normalizedBase)) return assetPath;
  return `${normalizedBase}${assetPath.replace(/^\/+/, '')}`;
}

export async function fetchMeta(): Promise<DatasetMeta | null> {
  try {
    const res = await fetch(withBase('data/meta.json'));
    if (!res.ok) return null;
    return (await res.json()) as DatasetMeta;
  } catch {
    return null;
  }
}

export async function fetchHeadSlice(): Promise<Creator[]> {
  try {
    const res = await fetch(withBase('data/head.json'));
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data) ? (data as Creator[]) : [];
  } catch {
    return [];
  }
}

export async function fetchFullDatasets(): Promise<Creator[]> {
  const [womenRes, menRes] = await Promise.all([
    fetch(withBase('data/women.json')).catch(() => null),
    fetch(withBase('data/men.json')).catch(() => null),
  ]);

  const list: Creator[] = [];
  if (womenRes?.ok) {
    const women = await womenRes.json();
    if (Array.isArray(women)) list.push(...(women as Creator[]));
  }
  if (menRes?.ok) {
    const men = await menRes.json();
    if (Array.isArray(men)) list.push(...(men as Creator[]));
  }
  return list;
}
