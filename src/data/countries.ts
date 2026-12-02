import type { Lang } from '../types';

export interface CountryMeta {
  code: string;
  flag: string;
  names: Record<Lang, string>;
}

export const COUNTRY_LIST: CountryMeta[] = [
  { code: 'zh', flag: '🇨🇳', names: { zh: '中国/中文', en: 'China / CN', ja: '中国/中華圏', ko: '중국/중화권' } },
  { code: 'tw', flag: '🇹🇼', names: { zh: '中国台湾', en: 'Taiwan', ja: '台湾', ko: '대만' } },
  { code: 'hk', flag: '🇭🇰', names: { zh: '中国香港', en: 'Hong Kong', ja: '香港', ko: '홍콩' } },
  { code: 'jp', flag: '🇯🇵', names: { zh: '日本', en: 'Japan', ja: '日本', ko: '일본' } },
  { code: 'kr', flag: '🇰🇷', names: { zh: '韩国', en: 'South Korea', ja: '韓国', ko: '한국' } },
  { code: 'vn', flag: '🇻🇳', names: { zh: '越南', en: 'Vietnam', ja: 'ベトナム', ko: '베트남' } },
  { code: 'th', flag: '🇹🇭', names: { zh: '泰国', en: 'Thailand', ja: 'タイ', ko: '태국' } },
  { code: 'my', flag: '🇲🇾', names: { zh: '马来西亚', en: 'Malaysia', ja: 'マレーシア', ko: '말레이시아' } },
  { code: 'sg', flag: '🇸🇬', names: { zh: '新加坡', en: 'Singapore', ja: 'シンガポール', ko: '싱가포르' } },
  { code: 'ph', flag: '🇵🇭', names: { zh: '菲律宾', en: 'Philippines', ja: 'フィリピン', ko: '필리핀' } },
  { code: 'id', flag: '🇮🇩', names: { zh: '印尼', en: 'Indonesia', ja: 'インドネシア', ko: '인도네시아' } },
  { code: 'in', flag: '🇮🇳', names: { zh: '印度', en: 'India', ja: 'インド', ko: '인도' } },
  { code: 'us', flag: '🇺🇸', names: { zh: '美国', en: 'United States', ja: 'アメリカ', ko: '미국' } },
  { code: 'gb', flag: '🇬🇧', names: { zh: '英国', en: 'United Kingdom', ja: 'イギリス', ko: '영국' } },
  { code: 'ca', flag: '🇨🇦', names: { zh: '加拿大', en: 'Canada', ja: 'カナダ', ko: '캐나다' } },
  { code: 'au', flag: '🇦🇺', names: { zh: '澳大利亚', en: 'Australia', ja: 'オーストラリア', ko: '호주' } },
  { code: 'fr', flag: '🇫🇷', names: { zh: '法国', en: 'France', ja: 'フランス', ko: '프랑스' } },
  { code: 'de', flag: '🇩🇪', names: { zh: '德国', en: 'Germany', ja: 'ドイツ', ko: '독일' } },
  { code: 'it', flag: '🇮🇹', names: { zh: '意大利', en: 'Italy', ja: 'イタリア', ko: '이탈리아' } },
  { code: 'es', flag: '🇪🇸', names: { zh: '西班牙', en: 'Spain', ja: 'スペイン', ko: '스페인' } },
  { code: 'ru', flag: '🇷🇺', names: { zh: '俄罗斯', en: 'Russia', ja: 'ロシア', ko: '러시아' } },
  { code: 'ua', flag: '🇺🇦', names: { zh: '乌克兰', en: 'Ukraine', ja: 'ウクライナ', ko: '우크라이나' } },
  { code: 'pl', flag: '🇵🇱', names: { zh: '波兰', en: 'Poland', ja: 'ポーランド', ko: '폴란드' } },
  { code: 'cz', flag: '🇨🇿', names: { zh: '捷克', en: 'Czechia', ja: 'チェコ', ko: '체코' } },
  { code: 'nl', flag: '🇳🇱', names: { zh: '荷兰', en: 'Netherlands', ja: 'オランダ', ko: '네덜란드' } },
  { code: 'se', flag: '🇸🇪', names: { zh: '瑞典', en: 'Sweden', ja: 'スウェーデン', ko: '스웨덴' } },
  { code: 'tr', flag: '🇹🇷', names: { zh: '土耳其', en: 'Turkey', ja: 'トルコ', ko: '튀르키예' } },
  { code: 'br', flag: '🇧🇷', names: { zh: '巴西', en: 'Brazil', ja: 'ブラジル', ko: '브라질' } },
  { code: 'mx', flag: '🇲🇽', names: { zh: '墨西哥', en: 'Mexico', ja: 'メキシコ', ko: '멕시코' } },
  { code: 'ar', flag: '🇦🇷', names: { zh: '阿根廷', en: 'Argentina', ja: 'アルゼンチン', ko: '아르헨티나' } },
  { code: 'co', flag: '🇨🇴', names: { zh: '哥伦比亚', en: 'Colombia', ja: 'コロンビア', ko: '콜롬비아' } },
];

export const MACRO_REGION_LIST: CountryMeta[] = [
  { code: 'sea', flag: '🌏', names: { zh: '东南亚', en: 'SE Asia', ja: '東南アジア', ko: '동남아' } },
  { code: 'west', flag: '🌍', names: { zh: '欧美', en: 'Western', ja: '欧米', ko: '서구권' } },
  { code: 'latam', flag: '🌎', names: { zh: '拉美', en: 'LatAm', ja: '中南米', ko: '중남미' } },
  { code: 'asia', flag: '🌏', names: { zh: '南亚/亚洲', en: 'South Asia', ja: '南アジア', ko: '남아시아' } },
];

export const COUNTRY_MAP = new Map<string, CountryMeta>(COUNTRY_LIST.map((c) => [c.code, c]));
export const REGION_OR_COUNTRY_MAP = new Map<string, CountryMeta>([
  ...COUNTRY_LIST.map((c) => [c.code, c] as const),
  ...MACRO_REGION_LIST.map((c) => [c.code, c] as const),
]);

export function getPrimaryCountry(tags: string[], explicitCountry?: string): CountryMeta | null {
  if (explicitCountry && COUNTRY_MAP.has(explicitCountry)) {
    return COUNTRY_MAP.get(explicitCountry)!;
  }
  // Prefer specific non-zh country first if multiple exist (e.g., tw/hk/jp/kr/vn/th/us...)
  for (const tag of tags) {
    if (tag !== 'zh' && COUNTRY_MAP.has(tag)) {
      return COUNTRY_MAP.get(tag)!;
    }
  }
  for (const tag of tags) {
    if (COUNTRY_MAP.has(tag)) return COUNTRY_MAP.get(tag)!;
  }
  return null;
}

export function formatTagLabel(tag: string, lang: Lang, fallbackMap: Record<string, string>): string {
  const meta = REGION_OR_COUNTRY_MAP.get(tag);
  if (meta) return `${meta.flag} ${meta.names[lang]}`;
  return `#${fallbackMap[tag] || tag}`;
}
