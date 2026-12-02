export type CreatorChannel = 'women' | 'men';
export type ChannelFilter = 'all' | CreatorChannel;
export type CreatorStatus = 'active' | 'suspended' | 'retired';

export type CategoryKey =
  | 'all'
  | 'favorites'
  | 'hot'
  | 'verified'
  | 'top500k'
  | 'mid100k'
  | 'recent'
  | 'archived';

export type SortKey =
  | 'recommended'
  | 'followers_desc'
  | 'followers_asc'
  | 'name_asc'
  | 'recent';

export type ViewMode = 'masonry' | 'compact' | 'list';
export type Lang = 'zh' | 'en' | 'ko' | 'ja' | 'vi';
export type Theme = 'oled' | 'light';

export interface CreatorClicks {
  card: number;
  timeline: number;
  roulette: number;
  today: number;
  total: number;
}

export interface Creator {
  uid: string;
  id: string;
  channel: CreatorChannel;
  country?: string;
  region?: string;
  screenName: string;
  name: string;
  bio: string;
  followers: number;
  verified: boolean;
  status: CreatorStatus;
  isSuspended: number;
  avatarUrl: string;
  coverUrl: string;
  tags: string[];
  backedUpAt: string;
  lastSyncedAt: string;
  vaultCode: string;
  clicks: CreatorClicks;
}

export interface ChannelStats {
  total: number;
  active: number;
  archived: number;
  verified: number;
  verifiedRate: number;
  maxFollowers: number;
  tagCounts: Record<string, number>;
}

export interface DatasetMeta {
  schemaVersion: number;
  syncedAt: string;
  mediaBaseOverride: string;
  channels: {
    all: ChannelStats;
    women: ChannelStats;
    men: ChannelStats;
  };
  headCount: number;
}

export interface HistoryEntry {
  field: string;
  old_value: string;
  new_value: string;
  changed_at: string;
}

export interface HistoryResponse {
  success: boolean;
  mode?: 'kv' | 'fallback';
  message?: string;
  data: HistoryEntry[];
}

export interface RuntimeConfig {
  appName: string;
  defaultChannel: ChannelFilter;
  historyMode: 'auto' | 'static';
  mediaBaseOverride: string;
  analytics?: {
    cloudflareBeaconToken?: string;
    adsenseClient?: string;
  };
}
