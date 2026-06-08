// 演示词典：真实场景由多语言平台下发，这里内置一份。
// 一期已支持多语言（zh/en/ja/ko），译文缺失时回退到 zh，再回退到 key。
export const dictionary = {
  'app.title': {
    zh: '运营管理后台',
    en: 'Operations Console',
    ja: '運営管理コンソール',
    ko: '운영 관리 콘솔',
  },
  'menu.dashboard': { zh: '仪表盘', en: 'Dashboard', ja: 'ダッシュボード', ko: '대시보드' },
  'dashboard.welcome': {
    zh: '欢迎回来，{name}',
    en: 'Welcome back, {name}',
    ja: 'おかえりなさい、{name}',
    ko: '다시 오신 것을 환영합니다, {name}',
  },
  'dashboard.totalUsers': {
    zh: '用户总数',
    en: 'Total Users',
    ja: 'ユーザー総数',
    ko: '총 사용자 수',
  },
  'dashboard.totalOrders': {
    zh: '订单总数',
    en: 'Total Orders',
    ja: '注文総数',
    ko: '총 주문 수',
  },
  'dashboard.revenue': { zh: '总营收', en: 'Revenue', ja: '総売上', ko: '총 매출' },
  'dashboard.searchPlaceholder': {
    zh: '搜索用户 / 订单…',
    en: 'Search users / orders…',
    ja: 'ユーザー / 注文を検索…',
    ko: '사용자 / 주문 검색…',
  },
  'dashboard.refresh': { zh: '刷新数据', en: 'Refresh', ja: '更新', ko: '새로 고침' },
  'dashboard.export': { zh: '导出报表', en: 'Export Report', ja: 'レポート出力', ko: '보고서 내보내기' },
  'dashboard.tip': {
    zh: '提示：把鼠标移到任意文案上即可查看 key 并修改翻译',
    en: 'Tip: hover any text to inspect its key and edit the translation',
    ja: 'ヒント：任意の文言にカーソルを合わせると key を表示・翻訳編集できます',
    ko: '팁: 텍스트에 마우스를 올리면 key를 확인하고 번역을 편집할 수 있습니다',
  },
}

// 一期支持的语言列表，弹窗按此顺序展示。
export const SUPPORTED_LOCALES = [
  { code: 'zh', label: '中文' },
  { code: 'en', label: 'English' },
  { code: 'ja', label: '日本語' },
  { code: 'ko', label: '한국어' },
]
