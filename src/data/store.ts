import type { Creator, DatasetMeta, HistoryResponse, RuntimeConfig } from '../types';

export async function fetchRuntimeConfig(): Promise<RuntimeConfig> {
  const fallback: RuntimeConfig = {
    appName: '全球小姐姐 · Global Sisters',
    defaultChannel: 'women',
    historyMode: 'auto',
    mediaBaseOverride: '',
  };

  for (const url of ['/api/config', '/runtime-config.json']) {
    try {
      const res = await fetch(url, { headers: { Accept: 'application/json' } });
      if (!res.ok) continue;
      const ct = res.headers.get('content-type') || '';
      if (!ct.includes('application/json')) continue;
      const json = (await res.json()) as Partial<RuntimeConfig>;
      return { ...fallback, ...json };
    } catch {
      // try next
    }
  }
  return fallback;
}

export async function fetchMeta(): Promise<DatasetMeta | null> {
  try {
    const res = await fetch('/data/meta.json');
    if (!res.ok) return null;
    return (await res.json()) as DatasetMeta;
  } catch {
    return null;
  }
}

export async function fetchHeadSlice(): Promise<Creator[]> {
  try {
    const res = await fetch('/data/head.json');
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data) ? (data as Creator[]) : [];
  } catch {
    return [];
  }
}

export async function fetchFullDatasets(): Promise<Creator[]> {
  const [womenRes, menRes] = await Promise.all([
    fetch('/data/women.json').catch(() => null),
    fetch('/data/men.json').catch(() => null),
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

export async function fetchCreatorHistory(creator: Creator): Promise<HistoryResponse> {
  const params = new URLSearchParams({
    id: creator.id,
    screen_name: creator.screenName,
    channel: creator.channel,
  });
  try {
    const res = await fetch(`/api/history?${params.toString()}`, {
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) {
      return { success: false, mode: 'fallback', data: [] };
    }
    const ct = res.headers.get('content-type') || '';
    if (!ct.includes('application/json')) {
      return { success: false, mode: 'fallback', data: [] };
    }
    const json = (await res.json()) as HistoryResponse;
    return {
      success: Boolean(json.success),
      mode: json.mode || 'kv',
      message: json.message,
      data: Array.isArray(json.data) ? json.data : [],
    };
  } catch {
    return { success: false, mode: 'fallback', data: [] };
  }
}
