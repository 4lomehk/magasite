export type Locale = 'en' | 'zh';

export interface TimelineAct {
  id: string;
  indexLabel: string;
  startSec: number;
  endSec: number;
  title: Record<Locale, string>;
  caption: Record<Locale, string>;
  telemetryTag: Record<Locale, string>;
}

export const EXPLAINER_DURATION_SEC = 15.0;

export const TIMELINE_ACTS: TimelineAct[] = [
  {
    id: 'warehouse',
    indexLabel: '01',
    startSec: 0.0,
    endSec: 3.8,
    title: {
      en: 'Warehouse Verification & Cold-Chain Seal',
      zh: '倉儲檢驗與冷鏈封箱',
    },
    caption: {
      en: 'Optical scanner audits ingredients before the automated arm places the parcel onto the dispatch belt.',
      zh: '光學掃描儀核對成分與批次，機械臂隨即將包裹平穩送上傳送帶。',
    },
    telemetryTag: {
      en: 'Act 01 · Warehouse Bay',
      zh: '第 01 幕 · 倉儲分揀區',
    },
  },
  {
    id: 'dispatch',
    indexLabel: '02',
    startSec: 3.8,
    endSec: 7.8,
    title: {
      en: 'Electric Dispatch & Corridor Transit',
      zh: '純電冷鏈專車配送',
    },
    caption: {
      en: 'The sealed courier van departs the bay and traces the illuminated delivery corridor toward your district.',
      zh: '專車駛離月台，沿即時路徑軌跡穿過城市動脈前往你的社區。',
    },
    telemetryTag: {
      en: 'Act 02 · Transit Corridor',
      zh: '第 02 幕 · 幹線路徑追蹤',
    },
  },
  {
    id: 'doorstep',
    indexLabel: '03',
    startSec: 7.8,
    endSec: 11.8,
    title: {
      en: 'Last-Mile Arrival at Your Front Door',
      zh: '最後一哩直達家門',
    },
    caption: {
      en: 'The courier pulls up cleanly at the curb and places the parcel directly onto your illuminated doorstep.',
      zh: '專車停靠路緣，最後一哩穿梭器將包裹穩妥送抵門前地墊。',
    },
    telemetryTag: {
      en: 'Act 03 · Doorstep Drop',
      zh: '第 03 幕 · 門前精準送達',
    },
  },
  {
    id: 'mindset',
    indexLabel: '04',
    startSec: 11.8,
    endSec: 15.0,
    title: {
      en: 'Open Door to Daily Mind-Set Clarity',
      zh: '推門開箱 · 每日心智覺察',
    },
    caption: {
      en: 'The front door opens, parcel flaps unfold, and pure fermented nutrition rises into your daily mind-set.',
      zh: '大門開啟、紙箱展開，純淨發酵原材化為每日抗炎自覺與清晰心智。',
    },
    telemetryTag: {
      en: 'Act 04 · Mind-Set on Door',
      zh: '第 04 幕 · 門前覺察時刻',
    },
  },
];

export interface Df16Trap {
  num: string;
  title: Record<Locale, string>;
  summary: Record<Locale, string>;
  metric: string;
}

export const DF16_METRICS = [
  {
    value: '18g / 8g',
    label: {
      en: 'Total Sugar / Added Cane Sugar per 240ml',
      zh: '每 240ml 總糖 / 添加蔗糖',
    },
    accent: 'text-[#8B0000]',
  },
  {
    value: '1% Fat',
    label: {
      en: 'Low-Fat Trap Blocks Vitamin A & D3 Uptake',
      zh: '1% 乳脂影響維他命 A、D3 吸收與升糖',
    },
    accent: 'text-[#1E40AF]',
  },
  {
    value: '100ml Cap',
    label: {
      en: 'Smart Daily Placement Limit if Already Bought',
      zh: '已有藍莓味配餐擺位上限',
    },
    accent: 'text-[#047857]',
  },
];

export const DF16_TRAPS: Df16Trap[] = [
  {
    num: '01',
    title: {
      en: 'Cane Sugar Listed #2 in Ingredients',
      zh: '排第二位嘅就係「蔗糖（Cane Sugar）」',
    },
    summary: {
      en: 'Behind cultured milk sits refined cane sugar—18g total sugar (8g added) per 240ml serving, spiking blood glucose under a probiotic halo.',
      zh: '成分表僅次於發酵奶就係蔗糖，每 240ml 含 18g 總糖（8g 添加糖），借益生菌光環引發血糖波動。',
    },
    metric: '18g Sugar',
  },
  {
    num: '02',
    title: {
      en: 'Blueberry Flavor Without Real Pulp',
      zh: '「藍莓味」入面一粒真藍莓果肉都冇',
    },
    summary: {
      en: 'Front-of-pack berry imagery relies on natural blueberry flavor plus purple carrot juice color rather than whole polyphenol-rich berries.',
      zh: '包裝正面印滿藍莓圖案，實際依靠天然香料同紫甘荀汁調色，並無完整原粒藍莓果肉。',
    },
    metric: '0% Pulp',
  },
  {
    num: '03',
    title: {
      en: '1% Low-Fat Commercial Health Trap',
      zh: '「低脂 1%」係商業健康陷阱',
    },
    summary: {
      en: 'Stripping milkfat removes satiety buffering and prevents fat-soluble Vitamins A & D3 from absorbing effectively alongside live cultures.',
      zh: '抽走天然乳脂削弱飽足緩衝，同時攔截脂溶性維他命 A 與 D3 嘅吸收效率。',
    },
    metric: '1% Milkfat',
  },
  {
    num: '04',
    title: {
      en: 'Pasteurized + Commercial A1 Casein',
      zh: '依然係巴氏殺菌 ＋ 商業 A1 酪蛋白',
    },
    summary: {
      en: 'Ultra-pasteurized commercial A1 dairy can trigger BCM-7 gut irritation; swap toward unflavored live artisan ferments and whole berries.',
      zh: '巴氏殺菌配商業 A1 酪蛋白易引起腸道敏感；精明擺位應轉向無糖原味發酵乳酪配真原粒莓果。',
    },
    metric: 'A1 Casein',
  },
];

export type HyperlinkCategory = 'all' | 'editions' | 'provisions' | 'guides' | 'community';

export interface Df16Hyperlink {
  id: string;
  category: Exclude<HyperlinkCategory, 'all'>;
  sourceRef: string;
  label: Record<Locale, string>;
  description: Record<Locale, string>;
  url: string;
  featured?: boolean;
}

export const DF16_HYPERLINKS: Df16Hyperlink[] = [
  {
    id: 'repo-source',
    category: 'editions',
    sourceRef: 'GitHub · Source',
    label: {
      en: '4lomehk / magasite Repository',
      zh: '4lomehk / magasite 原始碼倉',
    },
    description: {
      en: 'Primary GitHub repository hosting df16v2.html, Daily Flow issues, and PREM editions.',
      zh: '收錄 df16v2.html 與抗炎日報全系列頁面嘅 GitHub 原始倉庫。',
    },
    url: 'https://github.com/4lomehk/magasite.git',
    featured: true,
  },
  {
    id: 'magasite-home',
    category: 'editions',
    sourceRef: 'magasite.pages.dev',
    label: {
      en: 'MAGASite Main Hub & Free / Unlock Zone',
      zh: 'MAGASite 首頁 · 免費及解鎖專區',
    },
    description: {
      en: 'Central resource index covering Free 01–06, PREM 01–26, 21-Day Action, and supplement timing.',
      zh: '完整抗炎日報資源庫首頁，包含 21 日行動、維他命與礦物質 Timing 及全站索引。',
    },
    url: 'https://magasite.pages.dev/',
    featured: true,
  },
  {
    id: 'df16-en',
    category: 'editions',
    sourceRef: './df16-en.html',
    label: {
      en: 'Daily Flow Day 16 (English Edition)',
      zh: '2026 DailyFlow Day 16 英文版',
    },
    description: {
      en: 'English counterpart of df16v2 examining the 946ml Blueberry 1% Kefir label audit.',
      zh: '第 16 日藍莓低脂克菲爾字眼陷阱拆局英文對應版本。',
    },
    url: 'https://magasite.pages.dev/df16-en.html',
  },
  {
    id: 'prem-26',
    category: 'editions',
    sourceRef: './index.html',
    label: {
      en: 'PREM_26 Full 5 Stations & PREM_25 War Room',
      zh: 'PREM_26 全 5 站 · PREM_25 戰情室',
    },
    description: {
      en: 'Interactive 5-station supplement protocol & 80% war-room edition on MAGASite.',
      zh: 'PREM_26 全五站交互方案與 PREM_25 實戰戰情室入口。',
    },
    url: 'https://magasite.pages.dev/index.html',
  },
  {
    id: 'prem-24',
    category: 'editions',
    sourceRef: '/prem-24.html',
    label: {
      en: 'PREM_24 Pure Monk Fruit Anatomy Lab',
      zh: 'PREM_24 羅漢果萃取解剖室',
    },
    description: {
      en: 'Mogroside V sugar-reduction tool breakdown and coffee sweetening pitfall guide.',
      zh: '純羅漢果萃取甜味劑 Mogroside V 解剖與咖啡減糖避坑實錄。',
    },
    url: 'https://magasite.pages.dev/prem-24.html',
  },
  {
    id: 'green-fermentation',
    category: 'provisions',
    sourceRef: 'Kefir · Artisan Lab',
    label: {
      en: 'Green Fermentation Lab (Artisan Kefir)',
      zh: 'Green Fermentation Lab 發酵乳酪',
    },
    description: {
      en: 'Unflavored live-culture kefir craft—recommended at 2 tsp on sourdough for active gut flora.',
      zh: '活性益生菌發酵乳酪工坊，適合配無糖酸種麵包補充腸道好菌。',
    },
    url: 'https://greenfermentationlab.com/',
    featured: true,
  },
  {
    id: 'white-choice',
    category: 'provisions',
    sourceRef: 'Kwun Tong · HK',
    label: {
      en: 'White Choice Natural Provisions',
      zh: 'White Choice 天然選品辦館（觀塘）',
    },
    description: {
      en: 'Curated real food: EVOO, cold-pressed lard, Vitamin D, oyster zinc, Alishan selenium oolong & whey probiotics.',
      zh: '觀塘天然選品辦館：特級初榨橄欖油、冷榨豬油、維他命 D、蠔湯鋅、阿里山高硒烏龍及益生菌。',
    },
    url: 'https://white-choice.com',
    featured: true,
  },
  {
    id: 'onestop-foodsupply',
    category: 'provisions',
    sourceRef: 'High Street · HK',
    label: {
      en: 'One Stop Food Supply (High Street Butcher)',
      zh: '高街凍肉 · One Stop Food Supply',
    },
    description: {
      en: 'Portuguese sardines in olive oil, frozen sardines, Guanciale, and 100% Grass-Finished beef.',
      zh: '高街實體選購點：葡萄牙沙甸魚、橄欖油浸罐頭沙甸魚、豬臉頰與 100% 草飼完熟牛。',
    },
    url: 'https://instagram.com/onestop_foodsupply',
  },
  {
    id: 'eric-threads',
    category: 'guides',
    sourceRef: 'Threads · EVOO Notes',
    label: {
      en: '@ericwongkhk — EVOO Notes (1–7)',
      zh: '@ericwongkhk — 特級初榨橄欖油筆記 1–7',
    },
    description: {
      en: 'Field breakdowns on extra virgin olive oil polyphenols, Lake Garda Casaliva, and Puglia PDO.',
      zh: '特級初榨橄欖油實戰拆解，涵蓋加達湖 Casaliva 及普利亞 PDO 等選品。',
    },
    url: 'https://threads.com/ericwongkhk',
  },
  {
    id: 'evoo-map',
    category: 'guides',
    sourceRef: 'Real Food Map',
    label: {
      en: 'EVOO Tasting & Verification Guide',
      zh: 'EVOO 品油指南 · RealFoodMap',
    },
    description: {
      en: 'Structured reference map for authentic cold-extracted extra virgin olive oils.',
      zh: '系統化真食物特級初榨橄欖油品油指南與認證清單。',
    },
    url: 'https://sites.google.com/view/magamap/realfoodmap/v2ericwong',
  },
  {
    id: 'tongue-guide',
    category: 'guides',
    sourceRef: 'Self-Check Protocol',
    label: {
      en: 'Tongue Coating Self-Inspection Guide',
      zh: '前往檢查脷苔指南（身體很誠實檢查）',
    },
    description: {
      en: 'Visual reference for checking damp-heat, spleen qi stagnation, and daily gut feedback.',
      zh: '配合舌診「漏電」自我檢測儀使用之脷苔實拍對照指南。',
    },
    url: 'https://sites.google.com/view/magamap/%E8%BA%AB%E9%AB%94%E5%BE%88%E8%AA%A0%E5%AF%A6%E6%AA%A2%E6%9F%A5',
  },
  {
    id: 'deafbrew-zita',
    category: 'community',
    sourceRef: 'DEAFBrew · Respect',
    label: {
      en: '@zita-barista — DEAFBrew Respect Spirit',
      zh: '@zite.barista — DEAFBrew Respect 精神',
    },
    description: {
      en: 'Community coffee craftsmanship connecting guests and deaf baristas in Hong Kong.',
      zh: '連結客人同聽障咖啡師 Brewer 嘅社區精品咖啡故事。',
    },
    url: 'https://instagram.com/zita-barista',
  },
  {
    id: 'forbrew-order',
    category: 'community',
    sourceRef: 'Interactive Brewer',
    label: {
      en: 'DEAFBrew Non-Real Order Experience',
      zh: 'DEAFBrew 非真實 ORDER 互動體驗',
    },
    description: {
      en: 'Interactive barista ordering prototype built inside the MAGASite ecosystem.',
      zh: '體驗聽障咖啡師手語溝通與點單流程嘅模擬網頁工具。',
    },
    url: 'https://forbrew.magasite.workers.dev/c/team-1',
  },
  {
    id: 'amla-threads',
    category: 'provisions',
    sourceRef: 'Taiwan Natural Farm',
    label: {
      en: '@xushengfu — Taiwan Amla Diary',
      zh: '阿富的油甘日記 · 台灣自然農法',
    },
    description: {
      en: 'Natural-farmed Indian gooseberry (Amla) harvest logs and enzyme fermentation notes.',
      zh: '台灣自然農法油甘果種植日常與天然油甘酵素發酵記錄。',
    },
    url: 'https://www.threads.com/@xushengfu',
  },
  {
    id: 'amla-blog',
    category: 'guides',
    sourceRef: 'Everyday Amla',
    label: {
      en: '4 Checks Before Buying Amla Powder',
      zh: '挑選油甘粉，可以先看這 4 件事',
    },
    description: {
      en: 'Practical sourcing checklist for avoiding bleached or filler-cut fruit powders.',
      zh: '辨別純天然無添加油甘粉與低溫乾燥工藝嘅四個關鍵指標。',
    },
    url: 'https://everydayamla.com.tw/page/blog',
  },
  {
    id: 'youtube-video',
    category: 'community',
    sourceRef: 'YouTube Feature',
    label: {
      en: 'Daily Flow YouTube Deep-Dive Video',
      zh: 'YouTube 影片實戰解析',
    },
    description: {
      en: 'Embedded video walkthrough referenced in the df16v2 Daily Flow editorial issue.',
      zh: 'df16v2 頭版收錄之原聲重點解析影片（附完整文字與Timing）。',
    },
    url: 'https://youtu.be/jysZFc35daE',
  },
  {
    id: 'ig-channel',
    category: 'community',
    sourceRef: 'Instagram Broadcast',
    label: {
      en: 'Daily Flow IG Channel',
      zh: 'Daily Flow IG Channel 廣播專區',
    },
    description: {
      en: 'Direct broadcast channel for daily anti-inflammatory label alerts and real-food updates.',
      zh: '每日即時接收成分表拆彈提醒同真食物選品情報。',
    },
    url: 'https://lihi.vip/soHJv',
  },
  {
    id: 'support-stripe',
    category: 'community',
    sourceRef: 'Community Support',
    label: {
      en: 'Support the Next Reader (Less20)',
      zh: '幫助下一位 · 一齊抗炎每日都做',
    },
    description: {
      en: 'Direct Stripe contribution link from df16v2 supporting open anti-inflammatory journalism.',
      zh: 'df16v2 頁尾「幫助下一位」直接支持鏈結，推動抗炎資訊持續公開。',
    },
    url: 'https://buy.stripe.com/dRm9ATdlf4VGf9T61t9fW02?client_reference_id=Less20',
  },
];

export const MAPS_PRESETS: Array<{ label: Record<Locale, string>; query: string }> = [
  {
    label: {
      en: 'White Choice · Kwun Tong Hub',
      zh: '觀塘 White Choice 選品周邊',
    },
    query:
      'Find White Choice or health food and organic specialty grocery stores near Kwun Tong, Hong Kong, along with nearby MTR transit access.',
  },
  {
    label: {
      en: 'High Street · Sai Ying Pun',
      zh: '西營盤高街肉品與食材點',
    },
    query:
      'Find specialty butcher shops, artisan food markets, and cold-chain grocers along High Street in Sai Ying Pun, Hong Kong.',
  },
  {
    label: {
      en: 'Cold-Chain & Last-Mile Hubs',
      zh: '香港冷鏈倉儲與最後一哩配送樞紐',
    },
    query:
      'Locate major cold-chain logistics warehouses and last-mile parcel fulfillment hubs serving Hong Kong Island and Kowloon.',
  },
];
