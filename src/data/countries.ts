import type { Lang } from '../types';

export interface CountryMeta {
  code: string;
  flag: string;
  names: Record<Lang, string>;
}

export const COUNTRY_LIST: CountryMeta[] = [
  { code: 'zh', flag: '🇨🇳', names: { zh: '中国/中文', en: 'China / CN', ko: '중국/중화권', ja: '中国/中華圏', vi: 'Trung Quốc' } },
  { code: 'tw', flag: '🇹🇼', names: { zh: '中国台湾', en: 'Taiwan', ko: '대만', ja: '台湾', vi: 'Đài Loan' } },
  { code: 'hk', flag: '🇭🇰', names: { zh: '中国香港', en: 'Hong Kong', ko: '홍콩', ja: '香港', vi: 'Hồng Kông' } },
  { code: 'jp', flag: '🇯🇵', names: { zh: '日本', en: 'Japan', ko: '일본', ja: '日本', vi: 'Nhật Bản' } },
  { code: 'kr', flag: '🇰🇷', names: { zh: '韩国', en: 'South Korea', ko: '한국', ja: '韓国', vi: 'Hàn Quốc' } },
  { code: 'vn', flag: '🇻🇳', names: { zh: '越南', en: 'Vietnam', ko: '베트남', ja: 'ベトナム', vi: 'Việt Nam' } },
  { code: 'th', flag: '🇹🇭', names: { zh: '泰国', en: 'Thailand', ko: '태국', ja: 'タイ', vi: 'Thái Lan' } },
  { code: 'my', flag: '🇲🇾', names: { zh: '马来西亚', en: 'Malaysia', ko: '말레이시아', ja: 'マレーシア', vi: 'Malaysia' } },
  { code: 'sg', flag: '🇸🇬', names: { zh: '新加坡', en: 'Singapore', ko: '싱가포르', ja: 'シンガポール', vi: 'Singapore' } },
  { code: 'ph', flag: '🇵🇭', names: { zh: '菲律宾', en: 'Philippines', ko: '필리핀', ja: 'フィリピン', vi: 'Philippines' } },
  { code: 'id', flag: '🇮🇩', names: { zh: '印尼', en: 'Indonesia', ko: '인도네시아', ja: 'インドネシア', vi: 'Indonesia' } },
  { code: 'in', flag: '🇮🇳', names: { zh: '印度', en: 'India', ko: '인도', ja: 'インド', vi: 'Ấn Độ' } },
  { code: 'us', flag: '🇺🇸', names: { zh: '美国', en: 'United States', ko: '미국', ja: 'アメリカ', vi: 'Hoa Kỳ' } },
  { code: 'gb', flag: '🇬🇧', names: { zh: '英国', en: 'United Kingdom', ko: '영국', ja: 'イギリス', vi: 'Anh' } },
  { code: 'ca', flag: '🇨🇦', names: { zh: '加拿大', en: 'Canada', ko: '캐나다', ja: 'カナダ', vi: 'Canada' } },
  { code: 'au', flag: '🇦🇺', names: { zh: '澳大利亚', en: 'Australia', ko: '호주', ja: 'オーストラリア', vi: 'Úc' } },
  { code: 'fr', flag: '🇫🇷', names: { zh: '法国', en: 'France', ko: '프랑스', ja: 'フランス', vi: 'Pháp' } },
  { code: 'de', flag: '🇩🇪', names: { zh: '德国', en: 'Germany', ko: '독일', ja: 'ドイツ', vi: 'Đức' } },
  { code: 'it', flag: '🇮🇹', names: { zh: '意大利', en: 'Italy', ko: '이탈리아', ja: 'イタリア', vi: 'Ý' } },
  { code: 'es', flag: '🇪🇸', names: { zh: '西班牙', en: 'Spain', ko: '스페인', ja: 'スペイン', vi: 'Tây Ban Nha' } },
  { code: 'ru', flag: '🇷🇺', names: { zh: '俄罗斯', en: 'Russia', ko: '러시아', ja: 'ロシア', vi: 'Nga' } },
  { code: 'ua', flag: '🇺🇦', names: { zh: '乌克兰', en: 'Ukraine', ko: '우크라이나', ja: 'ウクライナ', vi: 'Ukraina' } },
  { code: 'pl', flag: '🇵🇱', names: { zh: '波兰', en: 'Poland', ko: '폴란드', ja: 'ポーランド', vi: 'Ba Lan' } },
  { code: 'cz', flag: '🇨🇿', names: { zh: '捷克', en: 'Czechia', ko: '체코', ja: 'チェコ', vi: 'Séc' } },
  { code: 'nl', flag: '🇳🇱', names: { zh: '荷兰', en: 'Netherlands', ko: '네덜란드', ja: 'オランダ', vi: 'Hà Lan' } },
  { code: 'se', flag: '🇸🇪', names: { zh: '瑞典', en: 'Sweden', ko: '스웨덴', ja: 'スウェーデン', vi: 'Thụy Điển' } },
  { code: 'tr', flag: '🇹🇷', names: { zh: '土耳其', en: 'Turkey', ko: '튀르키예', ja: 'トルコ', vi: 'Thổ Nhĩ Kỳ' } },
  { code: 'br', flag: '🇧🇷', names: { zh: '巴西', en: 'Brazil', ko: '브라질', ja: 'ブラジル', vi: 'Brazil' } },
  { code: 'mx', flag: '🇲🇽', names: { zh: '墨西哥', en: 'Mexico', ko: '멕시코', ja: 'メキシコ', vi: 'Mexico' } },
  { code: 'ar', flag: '🇦🇷', names: { zh: '阿根廷', en: 'Argentina', ko: '아르헨티나', ja: 'アルゼンチン', vi: 'Argentina' } },
  { code: 'co', flag: '🇨🇴', names: { zh: '哥伦比亚', en: 'Colombia', ko: '콜롬비아', ja: 'コロンビア', vi: 'Colombia' } },
];

export const MACRO_REGION_LIST: CountryMeta[] = [
  { code: 'sea', flag: '🌏', names: { zh: '东南亚', en: 'SE Asia', ko: '동남아', ja: '東南アジア', vi: 'Đông Nam Á' } },
  { code: 'west', flag: '🌍', names: { zh: '欧美', en: 'Western', ko: '서구권', ja: '欧米', vi: 'Âu Mỹ' } },
  { code: 'latam', flag: '🌎', names: { zh: '拉美', en: 'LatAm', ko: '중남미', ja: '中南米', vi: 'Mỹ Latinh' } },
  { code: 'asia', flag: '🌏', names: { zh: '南亚/亚洲', en: 'South Asia', ko: '남아시아', ja: '南アジア', vi: 'Nam Á' } },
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
