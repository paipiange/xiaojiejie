import type { Lang } from '../types';

export interface UiCopy {
  htmlLang: string;
  pageTitle: string;
  brandTitle: string;
  indexedCount: (n: number) => string;
  clickHint: string;
  githubLabel: string;
  genderWomen: string;
  genderMen: string;
  genderAll: string;
  genderAllText: string;
  allCountries: string;
  sortFollowersDesc: string;
  sortRecommended: string;
  sortFollowersAsc: string;
  sortNameAsc: string;
  sortRandom: string;
  reshuffleTitle: string;
  gachaSingleBtn: string;
  gachaTenBtn: string;
  openX: string;
  loadMore: (remaining: number) => string;
  emptyPool: string;
  viewAllCountries: string;
  autoFallbackAllCountries: string;
  emptyGachaPoolToast: string;
  favAdd: string;
  favRemove: string;
  gachaTitleTen: string;
  gachaTitleSingle: string;
  gachaPoolLabel: (label: string, n: number) => string;
  gachaSessionStats: (pulls: number, ssr: number, sr: number) => string;
  gachaSkip: string;
  gachaRevealAll: string;
  gachaClose: string;
  gachaLocking: (handle: string) => string;
  gachaEmptyTitle: string;
  gachaEmptyHint: string;
  gachaDrawnCount: (n: number) => string;
  gachaClickHint: string;
  gachaFlipHint: string;
  gachaSignalSsr: string;
  gachaSignalSr: string;
  gachaSignalR: string;
  gachaBadgeSsr: string;
  gachaBadgeSr: string;
  gachaBadgeR: string;
  gachaRulePrefix: string;
  gachaRuleSsr: string;
  gachaRuleSr: string;
  gachaRuleR: string;
  gachaAgainSingle: string;
  gachaAgainTen: string;
}

export const LANG_OPTIONS: ReadonlyArray<{ code: Lang; label: string }> = [
  { code: 'zh', label: '中文' },
  { code: 'en', label: 'English' },
  { code: 'ko', label: '한국어' },
  { code: 'ja', label: '日本語' },
  { code: 'vi', label: 'Tiếng Việt' },
];

export const UI_I18N: Record<Lang, UiCopy> = {
  zh: {
    htmlLang: 'zh-CN',
    pageTitle: '拍片哥 · 全球小姐姐 · Global Sisters',
    brandTitle: '全球小姐姐',
    indexedCount: (n) => `${n.toLocaleString()} 位在库`,
    clickHint: '点击任意卡片直达 X 主页',
    githubLabel: 'GitHub',
    genderWomen: '小姐姐',
    genderMen: '小哥哥',
    genderAll: '全部',
    genderAllText: '全部创作者',
    allCountries: '全部国家',
    sortFollowersDesc: '粉丝从高到低',
    sortRecommended: '综合推荐',
    sortFollowersAsc: '粉丝从低到高',
    sortNameAsc: '名称 (A → Z)',
    sortRandom: '随机洗牌',
    reshuffleTitle: '重新洗牌',
    gachaSingleBtn: '随机单抽',
    gachaTenBtn: '十连抽',
    openX: '直达 X',
    loadMore: (r) => `加载更多（剩余 ${r.toLocaleString()} 位）`,
    emptyPool: '当前国家与频道暂无匹配创作者',
    viewAllCountries: '查看全部国家',
    autoFallbackAllCountries: '该国家暂无此频道收录，已自动切至全部国家',
    emptyGachaPoolToast: '当前筛选奖池暂无创作者，请切换国家或频道',
    favAdd: '加入喜欢',
    favRemove: '取消喜欢',
    gachaTitleTen: '十连星愿抽奖',
    gachaTitleSingle: '单抽星愿召唤',
    gachaPoolLabel: (label, n) => `奖池：${label}（${n.toLocaleString()} 位）`,
    gachaSessionStats: (pulls, ssr, sr) => `本次会话累计 ${pulls} 抽 · SSR 金卡 ×${ssr} · SR 紫卡 ×${sr}`,
    gachaSkip: '跳过动画',
    gachaRevealAll: '全部翻开',
    gachaClose: '关闭抽奖弹窗',
    gachaLocking: (h) => `正在锁定：@${h}`,
    gachaEmptyTitle: '当前筛选奖池暂无可抽取的创作者',
    gachaEmptyHint: '请先切换国家或放宽男女筛选条件后再试。',
    gachaDrawnCount: (n) => `本次抽出 ${n} 位创作者`,
    gachaClickHint: '点击任意卡片直达 X 主页',
    gachaFlipHint: '点击提前翻牌',
    gachaSignalSsr: '⚡ 检测到 SSR 璀璨金光！',
    gachaSignalSr: '✦ 紫芒能量共振中…',
    gachaSignalR: '✦ 正在连接全球奖池…',
    gachaBadgeSsr: 'SSR 金卡',
    gachaBadgeSr: 'SR 紫卡',
    gachaBadgeR: 'R 蓝卡',
    gachaRulePrefix: '稀有度规则：',
    gachaRuleSsr: '≥50万粉',
    gachaRuleSr: '≥10万粉',
    gachaRuleR: '精选活跃',
    gachaAgainSingle: '单抽一次',
    gachaAgainTen: '再来十连抽',
  },
  en: {
    htmlLang: 'en',
    pageTitle: '拍片哥 · Global Sisters · Curated X Gallery',
    brandTitle: 'Global Sisters',
    indexedCount: (n) => `${n.toLocaleString()} creators`,
    clickHint: 'Click any card to open X',
    githubLabel: 'GitHub',
    genderWomen: 'Women',
    genderMen: 'Men',
    genderAll: 'All',
    genderAllText: 'All Creators',
    allCountries: 'All Countries',
    sortFollowersDesc: 'Followers: High → Low',
    sortRecommended: 'Recommended',
    sortFollowersAsc: 'Followers: Low → High',
    sortNameAsc: 'Name (A → Z)',
    sortRandom: 'Shuffle',
    reshuffleTitle: 'Reshuffle',
    gachaSingleBtn: '1x Pull',
    gachaTenBtn: '10x Pull',
    openX: 'Open X',
    loadMore: (r) => `Load more (${r.toLocaleString()} left)`,
    emptyPool: 'No creators match this country and channel',
    viewAllCountries: 'View All Countries',
    autoFallbackAllCountries: 'No entries for this country in selected channel — switched to All Countries',
    emptyGachaPoolToast: 'Current pool is empty. Switch country or channel first.',
    favAdd: 'Favorite',
    favRemove: 'Unfavorite',
    gachaTitleTen: '10x Lucky Draw',
    gachaTitleSingle: 'Single Lucky Draw',
    gachaPoolLabel: (label, n) => `Pool: ${label} (${n.toLocaleString()})`,
    gachaSessionStats: (pulls, ssr, sr) => `Session: ${pulls} pulls · SSR ×${ssr} · SR ×${sr}`,
    gachaSkip: 'Skip',
    gachaRevealAll: 'Reveal All',
    gachaClose: 'Close draw modal',
    gachaLocking: (h) => `Locking on: @${h}`,
    gachaEmptyTitle: 'No creators available in current pool',
    gachaEmptyHint: 'Try switching country or gender filters first.',
    gachaDrawnCount: (n) => `Drawn ${n} creators`,
    gachaClickHint: 'Click any card to open X',
    gachaFlipHint: 'Tap to flip',
    gachaSignalSsr: '⚡ SSR Golden Signal Detected!',
    gachaSignalSr: '✦ SR Violet Resonance…',
    gachaSignalR: '✦ Connecting to Global Pool…',
    gachaBadgeSsr: 'SSR',
    gachaBadgeSr: 'SR',
    gachaBadgeR: 'R',
    gachaRulePrefix: 'Rarity: ',
    gachaRuleSsr: '≥500K',
    gachaRuleSr: '≥100K',
    gachaRuleR: 'Curated',
    gachaAgainSingle: 'Pull 1x',
    gachaAgainTen: 'Pull 10x Again',
  },
  ko: {
    htmlLang: 'ko',
    pageTitle: '拍片哥 · 글로벌 시스터즈 · Global Sisters',
    brandTitle: '글로벌 시스터즈',
    indexedCount: (n) => `${n.toLocaleString()}명 수록`,
    clickHint: '카드를 클릭하면 X 프로필로 이동합니다',
    githubLabel: 'GitHub',
    genderWomen: '여성',
    genderMen: '남성',
    genderAll: '전체',
    genderAllText: '전체 크리에이터',
    allCountries: '전체 국가',
    sortFollowersDesc: '팔로워 높은순',
    sortRecommended: '추천순',
    sortFollowersAsc: '팔로워 낮은순',
    sortNameAsc: '이름순 (A → Z)',
    sortRandom: '랜덤 셔플',
    reshuffleTitle: '다시 섞기',
    gachaSingleBtn: '1회 뽑기',
    gachaTenBtn: '10연차 뽑기',
    openX: 'X 열기',
    loadMore: (r) => `더 보기 (${r.toLocaleString()}명 남음)`,
    emptyPool: '선택한 국가와 채널에 해당하는 크리에이터가 없습니다',
    viewAllCountries: '전체 국가 보기',
    autoFallbackAllCountries: '해당 국가 데이터가 없어 전체 국가로 전환했습니다',
    emptyGachaPoolToast: '현재 뽑기 풀이 비어 있습니다. 국가나 채널을 변경해 주세요.',
    favAdd: '즐겨찾기 추가',
    favRemove: '즐겨찾기 해제',
    gachaTitleTen: '10연차 럭키 드로우',
    gachaTitleSingle: '1회 럭키 드로우',
    gachaPoolLabel: (label, n) => `풀: ${label} (${n.toLocaleString()}명)`,
    gachaSessionStats: (pulls, ssr, sr) => `누적 ${pulls}회 · SSR ×${ssr} · SR ×${sr}`,
    gachaSkip: '건너뛰기',
    gachaRevealAll: '모두 공개',
    gachaClose: '닫기',
    gachaLocking: (h) => `탐색 중: @${h}`,
    gachaEmptyTitle: '뽑기 가능한 크리에이터가 없습니다',
    gachaEmptyHint: '국가 또는 성별 필터를 변경한 후 다시 시도해 주세요.',
    gachaDrawnCount: (n) => `${n}명의 크리에이터 획득`,
    gachaClickHint: '카드를 클릭해 X 프로필 열기',
    gachaFlipHint: '클릭해 뒤집기',
    gachaSignalSsr: '⚡ SSR 골드 시그널 감지!',
    gachaSignalSr: '✦ SR 퍼플 공명 중…',
    gachaSignalR: '✦ 글로벌 풀 연결 중…',
    gachaBadgeSsr: 'SSR 골드',
    gachaBadgeSr: 'SR 퍼플',
    gachaBadgeR: 'R 블루',
    gachaRulePrefix: '등급 기준: ',
    gachaRuleSsr: '50만+',
    gachaRuleSr: '10만+',
    gachaRuleR: '추천 활성',
    gachaAgainSingle: '1회 다시 뽑기',
    gachaAgainTen: '10연차 다시 뽑기',
  },
  ja: {
    htmlLang: 'ja',
    pageTitle: '拍片哥 · グローバル・シスターズ · Global Sisters',
    brandTitle: 'グローバル・シスターズ',
    indexedCount: (n) => `${n.toLocaleString()} 名収録`,
    clickHint: 'カードをクリックして X へ直接移動',
    githubLabel: 'GitHub',
    genderWomen: '女性',
    genderMen: '男性',
    genderAll: 'すべて',
    genderAllText: '全クリエイター',
    allCountries: 'すべての国',
    sortFollowersDesc: 'フォロワー多い順',
    sortRecommended: 'おすすめ順',
    sortFollowersAsc: 'フォロワー少ない順',
    sortNameAsc: '名前順 (A → Z)',
    sortRandom: 'シャッフル',
    reshuffleTitle: '再シャッフル',
    gachaSingleBtn: '単発ガチャ',
    gachaTenBtn: '10連ガチャ',
    openX: 'X を開く',
    loadMore: (r) => `さらに表示（残り ${r.toLocaleString()} 名）`,
    emptyPool: '該当するクリエイターが見つかりません',
    viewAllCountries: 'すべての国を表示',
    autoFallbackAllCountries: '選択した国にデータがないため「すべての国」に切替えました',
    emptyGachaPoolToast: '現在のガチャ対象が空です。国やチャンネルを変更してください。',
    favAdd: 'お気に入り追加',
    favRemove: 'お気に入り解除',
    gachaTitleTen: '10連スターガチャ',
    gachaTitleSingle: '単発スターガチャ',
    gachaPoolLabel: (label, n) => `対象：${label}（${n.toLocaleString()} 名）`,
    gachaSessionStats: (pulls, ssr, sr) => `累計 ${pulls} 回 · SSR ×${ssr} · SR ×${sr}`,
    gachaSkip: 'スキップ',
    gachaRevealAll: 'すべてめくる',
    gachaClose: '閉じる',
    gachaLocking: (h) => `検索中：@${h}`,
    gachaEmptyTitle: '対象となるクリエイターがいません',
    gachaEmptyHint: '国や性別フィルターを変更してからお試しください。',
    gachaDrawnCount: (n) => `${n} 名を獲得しました`,
    gachaClickHint: 'カードをクリックして X へ移動',
    gachaFlipHint: 'タップでめくる',
    gachaSignalSsr: '⚡ SSR 金色の光を検知！',
    gachaSignalSr: '✦ SR 紫の光が共鳴中…',
    gachaSignalR: '✦ グローバルプール接続中…',
    gachaBadgeSsr: 'SSR 金',
    gachaBadgeSr: 'SR 紫',
    gachaBadgeR: 'R 青',
    gachaRulePrefix: 'レア度：',
    gachaRuleSsr: '50万+',
    gachaRuleSr: '10万+',
    gachaRuleR: '厳選',
    gachaAgainSingle: 'もう1回単発',
    gachaAgainTen: 'もう1回10連',
  },
  vi: {
    htmlLang: 'vi',
    pageTitle: '拍片哥 · Global Sisters · Thư viện nhà sáng tạo X',
    brandTitle: 'Global Sisters',
    indexedCount: (n) => `${n.toLocaleString()} hồ sơ`,
    clickHint: 'Nhấn thẻ bất kỳ để mở trang X',
    githubLabel: 'GitHub',
    genderWomen: 'Nữ',
    genderMen: 'Nam',
    genderAll: 'Tất cả',
    genderAllText: 'Tất cả',
    allCountries: 'Tất cả quốc gia',
    sortFollowersDesc: 'Follower cao → thấp',
    sortRecommended: 'Đề xuất',
    sortFollowersAsc: 'Follower thấp → cao',
    sortNameAsc: 'Tên (A → Z)',
    sortRandom: 'Xáo trộn',
    reshuffleTitle: 'Xáo trộn lại',
    gachaSingleBtn: 'Quay 1 lần',
    gachaTenBtn: 'Quay 10 lần',
    openX: 'Mở X',
    loadMore: (r) => `Xem thêm (còn ${r.toLocaleString()})`,
    emptyPool: 'Chưa có nhà sáng tạo phù hợp cho quốc gia và kênh này',
    viewAllCountries: 'Xem tất cả quốc gia',
    autoFallbackAllCountries: 'Quốc gia này chưa có dữ liệu ở kênh đã chọn, đã chuyển về Tất cả quốc gia',
    emptyGachaPoolToast: 'Danh sách quay hiện đang trống, hãy đổi quốc gia hoặc kênh.',
    favAdd: 'Yêu thích',
    favRemove: 'Bỏ thích',
    gachaTitleTen: 'Quay Gacha 10 Lần',
    gachaTitleSingle: 'Quay Gacha 1 Lần',
    gachaPoolLabel: (label, n) => `Danh sách: ${label} (${n.toLocaleString()})`,
    gachaSessionStats: (pulls, ssr, sr) => `Tổng ${pulls} lượt · SSR ×${ssr} · SR ×${sr}`,
    gachaSkip: 'Bỏ qua',
    gachaRevealAll: 'Lật tất cả',
    gachaClose: 'Đóng',
    gachaLocking: (h) => `Đang khóa mục tiêu: @${h}`,
    gachaEmptyTitle: 'Không có nhà sáng tạo nào để quay',
    gachaEmptyHint: 'Hãy thử đổi quốc gia hoặc bộ lọc giới tính.',
    gachaDrawnCount: (n) => `Đã rút ra ${n} nhà sáng tạo`,
    gachaClickHint: 'Nhấn thẻ bất kỳ để mở trang X',
    gachaFlipHint: 'Nhấn để lật thẻ',
    gachaSignalSsr: '⚡ Phát hiện ánh sáng vàng SSR!',
    gachaSignalSr: '✦ Cộng hưởng ánh tím SR…',
    gachaSignalR: '✦ Đang kết nối kho toàn cầu…',
    gachaBadgeSsr: 'SSR Vàng',
    gachaBadgeSr: 'SR Tím',
    gachaBadgeR: 'R Xanh',
    gachaRulePrefix: 'Độ hiếm: ',
    gachaRuleSsr: '≥500K',
    gachaRuleSr: '≥100K',
    gachaRuleR: 'Tuyển chọn',
    gachaAgainSingle: 'Quay 1 lần',
    gachaAgainTen: 'Quay 10 lần nữa',
  },
};
