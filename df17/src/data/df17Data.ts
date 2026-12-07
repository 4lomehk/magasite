export type Day17Edition = 'df17' | 'df17en' | 'prem27' | 'prem27en';
export type Day17Locale = 'cantonese' | 'us_en';

export interface EditionMeta {
  id: Day17Edition;
  shortLabel: string;
  audienceLabel: string;
  coverageLabel: string;
  isPremium: boolean;
  priceHkd: number;
  locale: Day17Locale;
}

export const DAY17_EDITIONS: EditionMeta[] = [
  {
    id: 'df17',
    shortLabel: 'df17 · 廣東話',
    audienceLabel: '地道香港人廣東話版',
    coverageLabel: 'Free Preview',
    isPremium: false,
    priceHkd: 0,
    locale: 'cantonese',
  },
  {
    id: 'df17en',
    shortLabel: 'df17en · US English',
    audienceLabel: 'US Conversational Speech Tone',
    coverageLabel: 'Free Preview',
    isPremium: false,
    priceHkd: 0,
    locale: 'us_en',
  },
  {
    id: 'prem27',
    shortLabel: 'prem27 · 廣東話足本',
    audienceLabel: '完整實戰解鎖版 · HK$7.9',
    coverageLabel: 'Full Protocol',
    isPremium: true,
    priceHkd: 7.9,
    locale: 'cantonese',
  },
  {
    id: 'prem27en',
    shortLabel: 'prem27en · US Full',
    audienceLabel: 'Full US Edition · HK$7.9',
    coverageLabel: 'Full Protocol',
    isPremium: true,
    priceHkd: 7.9,
    locale: 'us_en',
  },
];

export interface TeaserContent {
  issueTag: string;
  painOpener: string;
  headline: string;
  subline: string;
  thermalMetaphorTitle: string;
  thermalMetaphorCards: Array<{
    tag: string;
    title: string;
    metric: string;
    body: string;
  }>;
  upfAlertTitle: string;
  upfAlertBody: string;
  upfTriggers: string[];
  lockedPreviewTitle: string;
  lockedPreviewBullets: string[];
  unlockButtonLabel: string;
}

export const DF17_TEASER_CONTENT: Record<Day17Locale, TeaserContent> = {
  cantonese: {
    issueTag: 'Daily Flow 第 17 日 · df17（免費精華版 · BIOAVA 熱力吸收實測）',
    painOpener:
      '你日日準時吞鈣片、飲超高溫滅菌 UHT 高鈣奶，最後換返嚟嘅唔係硬淨骨骼，而係血管慢慢鈣化、生腎石，仲要越補越攰——因為工場高溫早就將身體入面嘅「吸收司機」炒晒魷魚，留低一堆無頭貨物喺你血管度亂撞。',
    headline: '點解飲高鈣奶補極都唔入骨？睇穿「貨物喺度，司機被開除」熱力陷阱',
    subline:
      '香港人最常跌落「睇包裝大數字」舊陷阱，以為寫住 1000mg 鈣就等於身體吸收到。以下先拆開前 最關鍵熱力與腸漏真相，餘下黃金實戰方案已收錄於 prem27。',
    thermalMetaphorTitle: '重點拆彈：熱力點樣切斷你嘅營養吸收鏈？',
    thermalMetaphorCards: [
      {
        tag: '貨物（原子本身）',
        title: '鈣、鎂、鋅、硒「絕對不怕熱」',
        metric: '60°C – 140°C 仍穩定',
        body: '單一無機礦物質原子結構極硬淨，就算經過 140°C 超高溫滅菌（UHT），化驗室度出嚟嘅數字依然喺樽奶入面，包裝照樣印得大大隻「高鈣」。',
      },
      {
        tag: '司機（活菌與酵素）',
        title: '超過 60–70°C 即時「炒晒魷魚」',
        metric: '> 60–70°C 全數失活',
        body: '真正幫礦物質穿透腸壁、精準搬入骨骼牙齒嘅「活菌司機」同天然酵素，一過 60–70°C 即死清光。冇司機帶路，啲鈣喺體內變無頭蒼蠅，只會加重肝腎排毒負擔。',
      },
      {
        tag: '有機分子（B 群 · 維 C）',
        title: '高溫處理直接流失兩成活性',
        metric: 'UHT 流失 10%–20%',
        body: '水溶性維他命 B 群同維他命 C 對高溫敏感，一經長時間加熱即顯著折損，淨低「存在 ≠ 可用」嘅空殼營養。',
      },
    ],
    upfAlertTitle: '街市超加工陷阱：24 至 48 小時剪破你層單層腸壁',
    upfAlertBody:
      '包裝成分表只要見過乳化劑、修飾澱粉、大豆卵磷脂、人工香料或者膠體（例如 CMC），已經屬於第四級 UPF 毒素——化學膠體只需要 24 至 48 小時就足以剪破單層細胞腸壁引起腸漏（Leaky Gut），令死菌毒素脂多醣（LPS）直滲血液引爆全身發炎。',
    upfTriggers: ['乳化劑 Emulsifiers', 'CMC 增稠膠體', '修飾澱粉', '人工香料', '大豆卵磷脂'],
    lockedPreviewTitle: '核心實戰已封存於 prem27（扣款 HK$7.9 · 免費送你 HK$15 先用）',
    lockedPreviewBullets: [
      'MAHA 倒轉金字塔三大層級：史丹佛 10 週拉低 19 項發炎蛋白、每 30 分鐘企 2 分鐘重啟清脂酵素、D3+K2+鎂 GPS 鐵三角同鈣鐵 Timing 時間表',
      '營養認知三層進化完整對照表（Level 1 盲買 vs Level 2 大數字自慰 vs Level 3 生物可用性覺醒）',
      '五行砂鍋「關火入鹽」5 步曲：由淘汰鋼杯、微火慢燉 20–30 粒枸杞到關火停泡落 <1g 日曬海鹽引火歸元',
      '24 小時清場藍圖（Hour 0–2 / 2–12 / 12–24）實戰執行清單',
    ],
    unlockButtonLabel: '立即用預付錢包扣款 HK$7.9 解鎖 prem27',
  },
  us_en: {
    issueTag: 'Daily Flow Day 17 · df17en (Free Preview · US Conversational Edition)',
    painOpener:
      'You’re swallowing calcium tablets and pouring ultra-pasteurized high-calcium milk every single morning—and instead of stronger bones, you’re winding up with stiff arteries, kidney stone risk, and stubborn brain fog, because factory heat already fired the live drivers your gut needs to move those minerals into tissue.',
    headline: 'Why Your Supplements Don’t Absorb: The "Cargo Is Here, Drivers Got Fired" Trap',
    subline:
      'Most shoppers stay stuck chasing big milligram numbers printed on the front label while commercial heat quietly strips away the biological carriers that make minerals usable. Here is the first reality check—the full protocol lives inside prem27en.',
    thermalMetaphorTitle: 'The Thermal Reality Check: Atoms Survive, Absorption Dies',
    thermalMetaphorCards: [
      {
        tag: 'The Cargo (Inorganic Minerals)',
        title: 'Calcium, Magnesium, Zinc & Selenium Are Heatproof',
        metric: 'Stable from 60°C to 140°C UHT',
        body: 'Single inorganic mineral atoms don’t melt in a factory pasteurizer. Even after a 140°C UHT blast, the lab test still finds every milligram inside the carton—so brands print bold numbers on the box.',
      },
      {
        tag: 'The Drivers (Live Cultures & Enzymes)',
        title: 'Wiped Out the Moment Heat Crosses 60–70°C',
        metric: 'Denatured Above 60–70°C',
        body: 'The live probiotics, cofactors, and native enzymes that actually escort minerals across your gut lining die off above 60–70°C. Without drivers, loose minerals turn into metabolic traffic jams.',
      },
      {
        tag: 'Organics (B-Complex & Vitamin C)',
        title: 'Heat-Sensitive Molecules Bleed Potency Fast',
        metric: '10%–20% Loss Under UHT',
        body: 'Organic vitamins lose up to a fifth of their bio-active strength under high-heat processing, proving the #1 rule of cellular nutrition: Present on the label does not equal usable in your blood.',
      },
    ],
    upfAlertTitle: 'The 24-to-48-Hour Gut-Lining Cut from Hidden Emulsifiers',
    upfAlertBody:
      'Scan the back panel. The moment you spot emulsifiers, modified starch, soy lecithin, artificial flavoring, or synthetic gums like CMC, you’re holding Level-4 UPF cargo. Synthetic gums shear through your single-cell intestinal barrier within 24 to 48 hours, leaking bacterial LPS endotoxins directly into systemic circulation.',
    upfTriggers: ['Emulsifiers', 'CMC Gums', 'Modified Starch', 'Artificial Flavor', 'Soy Lecithin'],
    lockedPreviewTitle: 'Unlock the Remaining in prem27en (HK$7.90 Deduction · HK$15.00 Free Credit Loaded)',
    lockedPreviewBullets: [
      'Full 3-Tier MAHA Inverted Pyramid: Stanford 10-week study cutting 19 inflammatory proteins, 30-min desk LPL stand trigger, D3 + K2 + Mg GPS triad & Iron/Calcium DMT-1 timing',
      'Complete 3-Level Nutrition IQ Matrix (Blind Buying vs. Old Big-Number Trap vs. Bioavailability Mastery)',
      'All 5 Ironclad Buying Rules + the 5-Step Clay Pot "Salt-After-Flame" Goji Ritual for lower-body warmth',
      '24-Hour Kitchen Clearout Blueprint (Hour 0–2 / 2–12 / 12–24) Action Plan',
    ],
    unlockButtonLabel: 'Deduct HK$7.90 from Wallet & Unlock prem27en',
  },
};

export interface PyramidTier {
  tier: string;
  badge: string;
  title: string;
  points: Array<{ label: string; detail: string }>;
}

export interface CognitiveRow {
  level: string;
  habit: string;
  logic: string;
  outcome: string;
}

export interface ThermalRow {
  substance: string;
  stability: string;
  mechanism: string;
}

export interface BuyingRule {
  num: string;
  title: string;
  detail: string;
}

export interface ClayPotStep {
  num: string;
  title: string;
  detail: string;
}

export interface BlueprintSlot {
  window: string;
  title: string;
  actions: string[];
}

export interface FullPremiumContent {
  editionId: 'prem27' | 'prem27en';
  bannerTag: string;
  title: string;
  subtitle: string;
  pyramidIntro: string;
  pyramidTiers: PyramidTier[];
  cognitiveTitle: string;
  cognitiveRows: CognitiveRow[];
  thermalTitle: string;
  thermalRows: ThermalRow[];
  buyingRulesTitle: string;
  buyingRules: BuyingRule[];
  clayPotTitle: string;
  clayPotSubtitle: string;
  clayPotSteps: ClayPotStep[];
  blueprintTitle: string;
  hourSlots: BlueprintSlot[];
}

export const PREM27_FULL_CONTENT: Record<Day17Locale, FullPremiumContent> = {
  cantonese: {
    editionId: 'prem27',
    bannerTag: 'PREM27 已解鎖 · Daily Flow 第 17 日（地道廣東話足本實戰）',
    title: 'BIOAVA 熱力生物可用性 × MAHA 倒轉金字塔全套作戰圖紙',
    subtitle: '由切斷第四級超加工毒素、精準協同 Cofactors 時間表，到五行砂鍋「關火入鹽」同 24 小時清場執行細節。',
    pyramidIntro:
      'MAHA（Make Anti-inflammatory Great Again）倒轉金字塔徹底推翻舊式飲食指南，將「切斷超加工毒素、修復腸道屏障、找回生物可用性（Bioavailability）」壓落最優先塔基位置。',
    pyramidTiers: [
      {
        tier: '01 · 塔基（最優先）',
        badge: '基礎防線',
        title: 'Real Whole Foods 淨化 × 切斷 UPF 腸漏 × 真發酵活菌',
        points: [
          {
            label: '清場第四級 UPF 毒素',
            detail:
              '包裝見到乳化劑、修飾澱粉、人工香料、膠體（如 CMC）即刻剔除。化學膠體 24–48 小時可剪破單層細胞腸壁引發腸漏（Leaky Gut），令死菌毒素脂多醣（LPS）滲入血液引致全身發炎。',
          },
          {
            label: '引入真發酵活菌',
            detail:
              '原型食物配合無糖優格、克菲爾（Kefir）與生食韓式泡菜。史丹佛 10 週臨床對照實證，發酵食物能大幅拉高腸道菌多樣性，集體壓低 19 項發炎蛋白。',
          },
          {
            label: '重啟活性導航司機',
            detail:
              '無機礦物質（鈣、鎂、鋅、硒）不怕熱，但高溫殺死活菌與天然酵素，靠真發酵活菌重建腸道吸收導航車庫。',
          },
        ],
      },
      {
        tier: '02 · 中層（槓桿）',
        badge: '代謝放大',
        title: '代謝門戶重啟 × 精準 Timing × Cofactors 鐵三角',
        points: [
          {
            label: '每 30 分鐘強制起身 2 分鐘',
            detail:
              '辦公久坐會令脂蛋白脂肪酶（Lipoprotein Lipase）停工。每 30 分鐘強制企 2 分鐘重啟酵素，再加阻力訓練削走分泌發炎因子（IL-6 / TNF-α）嘅內臟脂肪。',
          },
          {
            label: 'D3 + K2 + 鎂 GPS 鐵三角',
            detail:
              '單獨補鈣只會喺血管壁沉積引起硬化同結石。必須靠鎂（Mg）激活維他命 D3，再由維他命 K2 做 GPS 導航員將血鈣精準搬入骨骼同牙齒。',
          },
          {
            label: '三大精準 Timing 時間表',
            detail:
              '（1）維 D3 + 魚油跟第一餐牛油果/全蛋優質油脂同食，促進膽汁乳化吸收；（2）鈣與鐵嚴格隔開 2 小時避免爭奪 DMT-1 通道；（3）鐵質隔日空腹配維 C 服食，避開肝殺素 Hepcidin 負反饋鎖定。',
          },
        ],
      },
      {
        tier: '03 · 塔頂（覺醒）',
        badge: '驗血指標',
        title: '三層認知進化 × 高敏感 HSCRP 清場',
        points: [
          {
            label: '升級至 Level 3 生物可用性',
            detail:
              '唔再盲買加工飲品（Level 1）或淨係睇標籤大數字（Level 2），只睇代謝活性與有機協同結構。',
          },
          {
            label: 'HSCRP < 1 mg/L 臨床目標',
            detail:
              '主動要求醫生驗高敏感 HSCRP 指標（目標 <1 mg/L）。堅持 MAHA 倒轉金字塔 12 週，體內慢性發炎指標可大幅下跌 20% 至 30%。',
          },
        ],
      },
    ],
    cognitiveTitle: '營養認知三層進化對照表',
    cognitiveRows: [
      {
        level: 'Level 1：盲目消費',
        habit: '完全唔睇成分表，見奶或蛋白粉就以為健康，照飲高糖加工品。',
        logic: '攝入大量隱形糖、劣質油脂同人工添加劑。',
        outcome: '腸道菌相崩潰，體內慢性發炎爆標。',
      },
      {
        level: 'Level 2：成分導向（舊陷阱）',
        habit: '專睇正面大字（如高鈣 1000mg），誤以為食落肚就等於吸收。',
        logic: '以為「攝入量 = 吸收量」，忽略高溫加工已破壞礦物質有機載體。',
        outcome: '孤立礦物質無法被細胞識別，沉積血管引起硬化與結石。',
      },
      {
        level: 'Level 3：功能導向（MAHA 覺醒）',
        habit: '明白「存在 ≠ 可用」，專揀低溫、真發酵活菌導航與低發炎環境。',
        logic: '知悉原子不怕熱但吸收司機怕熱，靠活菌同 Cofactors 重建導航。',
        outcome: '腸道屏障修復，發炎指標清場，細胞活力回升。',
      },
    ],
    thermalTitle: '熱力反應與生物可用性三級分級',
    thermalRows: [
      {
        substance: '無機礦物質（鈣、鎂、鋅、硒）',
        stability: '絕對穩定（60°C 至 140°C UHT 不破）',
        mechanism: '單一無機元素原子結構極穩陣，高溫滅菌後依然保留於液體內（「貨物喺度」）。',
      },
      {
        substance: '有機維他命（B 群、維他命 C）',
        stability: '部分敏感（UHT 流失約 10%–20%）',
        mechanism: '屬於有機分子結構，對持續高溫敏感，加熱滅菌會明顯扣減實際可用分量。',
      },
      {
        substance: '益生菌與天然酵素',
        stability: '極其敏感（超過 60–70°C 即死）',
        mechanism: '活菌被高溫殺滅、酵素變性失活（「司機被開除」），令礦物質變無頭蒼蠅增加排毒負擔。',
      },
    ],
    buyingRulesTitle: '今日營養產品選購 5 大鐵律',
    buyingRules: [
      {
        num: '01',
        title: '成分表 Zero UPF 清場',
        detail: '背面見到乳化劑、修飾澱粉、大豆卵磷脂、人工香料、膠體（CMC）或防腐劑，即判第四級毒素淘汰。',
      },
      {
        num: '02',
        title: '認明真發酵活菌標籤',
        detail: '優格與克菲爾必睇「Live and active cultures」；買泡菜要真發酵並當冷盤生食，嚴禁高溫滾煮殺菌。',
      },
      {
        num: '03',
        title: '拒絕「標籤大數字」自慰',
        detail: '放棄 Level 2 高毫克數字迷思，揀低溫處理、保留天然有機協同結構嘅真食物。',
      },
      {
        num: '04',
        title: '天然海鹽引火歸元',
        detail: '鹹味入腎。調理燉湯落 1 小撮（<1g）日曬海鹽做定海鐵錨，執行「關火入鹽」將滋潤藥性拉落命門。',
      },
      {
        num: '05',
        title: '打碎「單一補劑自慰」迷思',
        detail: '吞一粒化學膠囊救唔返 UPF 飲食加久坐發炎，必須連同作息與餐桌原型食物一齊重整。',
      },
    ],
    clayPotTitle: '五行砂鍋「關火入鹽」5 步曲',
    clayPotSubtitle: '避開滾水火氣同海鹽鹹味正面相撞，將滋潤藥性穩穩帶落命門。',
    clayPotSteps: [
      {
        num: 'Step 01',
        title: '淘汰金屬鋼杯',
        detail: '改用五行屬土嘅砂鍋培補脾胃，避免金屬保溫杯（金克木）耗損肝氣。',
      },
      {
        num: 'Step 02',
        title: '洗淨原型枸杞',
        detail: '抓 20–30 粒暗紅色、帶天然白地頭嘅自然風乾原型枸杞用清水洗淨。',
      },
      {
        num: 'Step 03',
        title: '微火慢燉 10 分鐘',
        detail: '500ml 乾淨水燒滾落枸杞，轉最細微火（水面微冒小泡），蓋好鍋蓋慢燉 10 分鐘。',
      },
      {
        num: 'Step 04',
        title: '關火等平靜先落鹽',
        detail: '徹底熄火，望住翻滾水面完全靜止，先用右手指尖捏入 1 小撮（<1g）日曬海鹽，木匙輕攪三圈。',
      },
      {
        num: 'Step 05',
        title: '溫熱慢飲引火歸元',
        detail: '避免向上猛衝沸騰火氣同向下沉降鹹味對撞；趁溫熱慢飲，感覺小腹升暖、雙腳轉熱、夜尿收口。',
      },
    ],
    blueprintTitle: '24 小時原型驗證清場藍圖',
    hourSlots: [
      {
        window: 'Hour 0–2',
        title: '廚房與零食櫃大清場',
        actions: [
          '拎出五行砂鍋備用，收起會令金屬干擾嘅不鏽鋼保溫杯。',
          '徹底檢查零食櫃同雪櫃成分表，含有 CMC 膠體、乳化劑及人工香料之 UPF 一次過清走。',
        ],
      },
      {
        window: 'Hour 2–12',
        title: '工作間每 30 分鐘重啟代謝',
        actions: [
          '燉好微火枸杞湯並實測「關火入鹽」心法。',
          '設定每 30 分鐘鬧鐘強制企起身 2 分鐘，重啟久坐停工嘅脂蛋白脂肪酶（LPL）。',
        ],
      },
      {
        window: 'Hour 12–24',
        title: '阻力訓練與 11 點養真陰',
        actions: [
          '完成 30 分鐘阻力訓練，定向削減分泌 IL-6 / TNF-α 嘅內臟脂肪。',
          '今晚 11 點前準時熄燈入睡養護真陰，明日複核 D3+K2+鎂與鈣鐵兩小時分隔 Timing。',
        ],
      },
    ],
  },
  us_en: {
    editionId: 'prem27en',
    bannerTag: 'PREM27EN Unlocked · Daily Flow Day 17 (Remaining Full US Edition)',
    title: 'BIOAVA Thermal Bioavailability × Full MAHA Inverted Pyramid Playbook',
    subtitle:
      'Complete breakdown of UPF gut-barrier defense, D3 + K2 + Magnesium timing, 5 shopping rules, the Clay-Pot Salt-After-Flame ritual, and the 24-hour execution reset.',
    pyramidIntro:
      'The MAHA (Make Anti-inflammatory Great Again) Inverted Pyramid flips conventional food guides upside down—putting UPF elimination, gut-barrier repair, and true bioavailability squarely at the foundation.',
    pyramidTiers: [
      {
        tier: 'Tier 01 · Foundation (First Priority)',
        badge: 'Barrier Defense',
        title: 'Whole Foods Purge × Cut UPF Leaky Gut × Live Ferments',
        points: [
          {
            label: 'Eliminate Level-4 UPF Toxins',
            detail:
              'Dump anything listing emulsifiers, modified starches, artificial flavors, or gums like CMC. Synthetic gums slice the single-cell intestinal barrier within 24–48 hours, leaking bacterial LPS toxins into systemic blood.',
          },
          {
            label: 'Bring Back Live-Culture Escorts',
            detail:
              'Pair clean whole foods with unsweetened yogurt, kefir, and raw kimchi. Stanford’s 10-week randomized clinical trial showed fermented foods spike microbiome diversity and lower 19 inflammatory markers together.',
          },
          {
            label: 'Rebuild Your Gut Navigation Garage',
            detail:
              'Inorganic minerals don’t burn in heat, but high temperatures kill native enzymes and probiotics. Real ferments restore the biological drivers that ferry minerals across your gut wall.',
          },
        ],
      },
      {
        tier: 'Tier 02 · Leverage (Mid-Tier)',
        badge: 'Metabolic Timing',
        title: 'Metabolic Re-Ignition × Precision Timing × Cofactor Triad',
        points: [
          {
            label: 'Stand 2 Minutes Every 30 Minutes',
            detail:
              'Desk sitting switches off Lipoprotein Lipase (LPL). Force a 2-minute stand break every half hour and layer in resistance training to strip away IL-6 / TNF-α-secreting visceral fat.',
          },
          {
            label: 'D3 + K2 + Magnesium GPS Triad',
            detail:
              'Taking solo calcium deposits grit in arteries and kidneys. Magnesium activates Vitamin D3 while Vitamin K2 acts as the GPS dispatcher moving serum calcium directly into bone and teeth.',
          },
          {
            label: 'Three Non-Negotiable Timing Windows',
            detail:
              '(1) Take D3 + fish oil with your first high-fat meal (avocado/whole eggs) for bile emulsification; (2) Separate calcium and iron by 2+ hours so they don’t fight over DMT-1 transporters; (3) Dose iron every other morning fasted with Vitamin C to bypass Hepcidin lock.',
          },
        ],
      },
      {
        tier: 'Tier 03 · Apex (Awareness)',
        badge: 'Lab Target',
        title: '3-Level Nutrition IQ × HSCRP Inflammation Clearout',
        points: [
          {
            label: 'Graduate to Level 3 Bioavailability',
            detail:
              'Stop buying blind (Level 1) or obsessing over big milligram label hype (Level 2)—evaluate active structures and cofactors instead.',
          },
          {
            label: 'Target HSCRP < 1 mg/L',
            detail:
              'Ask your physician for a high-sensitivity CRP lab panel (target < 1 mg/L). Running the MAHA protocol for 12 weeks typically drops chronic inflammatory markers by 20% to 30%.',
          },
        ],
      },
    ],
    cognitiveTitle: 'Three-Level Nutrition IQ Comparison Matrix',
    cognitiveRows: [
      {
        level: 'Level 1: Blind Buying',
        habit: 'Never reads labels; grabs sweetened milk or flavored protein tubs assuming dairy = healthy.',
        logic: 'Loads hidden refined sugar, industrial seed oils, and synthetic thickeners.',
        outcome: 'Microbiome collapse and chronic systemic inflammation spikes.',
      },
      {
        level: 'Level 2: Big-Number Trap',
        habit: 'Chases bold milligrams ("1000mg Calcium!"), assuming swallowed equals absorbed.',
        logic: 'Mistakes intake for assimilation while ignoring heat destruction of natural carriers.',
        outcome: 'Unescorted minerals deposit in arteries and kidneys instead of bone.',
      },
      {
        level: 'Level 3: Functional Mastery',
        habit: 'Knows "present ≠ usable"; picks low-heat ferments, intact matrices, and low-inflammation habits.',
        logic: 'Respects mineral heat stability vs. probiotic sensitivity and stacks real cofactors.',
        outcome: 'Gut lining seals back up, HSCRP clears out, cellular energy rebounds.',
      },
    ],
    thermalTitle: 'Thermal Sensitivity & Bioavailability Breakdown',
    thermalRows: [
      {
        substance: 'Inorganic Minerals (Ca, Mg, Zn, Se)',
        stability: 'Rock-Solid (Survives 60°C – 140°C UHT)',
        mechanism: 'Single atomic elements stay chemically intact under commercial sterilization ("Cargo stays on the truck").',
      },
      {
        substance: 'Organic Vitamins (B-Complex, Vit C)',
        stability: 'Moderately Sensitive (10%–20% UHT Loss)',
        mechanism: 'Organic carbon frameworks degrade under sustained high heat, trimming usable yield.',
      },
      {
        substance: 'Probiotics & Native Enzymes',
        stability: 'Ultra-Fragile (Dead Above 60–70°C)',
        mechanism: 'Heat denatures enzymes and kills live cultures ("Drivers get fired"), leaving stranded minerals.',
      },
    ],
    buyingRulesTitle: 'Five Ironclad Rules for Every Grocery Run',
    buyingRules: [
      {
        num: '01',
        title: 'Zero-UPF Back-Label Sweep',
        detail: 'Spot emulsifiers, modified starch, soy lecithin, artificial flavor, CMC gums, or preservatives? Put it straight back on the shelf.',
      },
      {
        num: '02',
        title: 'Verify Real Live Cultures',
        detail: 'Look for "Live and active cultures" on yogurt/kefir and buy genuine fermented kimchi—never cook kimchi over high heat.',
      },
      {
        num: '03',
        title: 'Reject Big-Number Label Hype',
        detail: 'Leave Level-2 milligram chasing behind; choose minimally heated whole matrices over fortified factory drinks.',
      },
      {
        num: '04',
        title: 'Sun-Dried Sea Salt Anchor',
        detail: 'Finish warm tonics after cutting the flame using under 1g of natural sun-dried sea salt to ground upward heat.',
      },
      {
        num: '05',
        title: 'Drop the Single-Pill Illusion',
        detail: 'No isolated synthetic capsule can outrun processed snacks and a 10-hour desk chair—fix timing and movement alongside real food.',
      },
    ],
    clayPotTitle: '5-Step Clay Pot "Salt-After-Flame" Goji Ritual',
    clayPotSubtitle: 'Keep boiling upward heat from clashing with descending sea salt so nourishment settles warmly downward.',
    clayPotSteps: [
      {
        num: 'Step 01',
        title: 'Ditch the Steel Flask',
        detail: 'Use an earthenware clay pot (Earth element) instead of steel thermoses to keep preparation gentle and balanced.',
      },
      {
        num: 'Step 02',
        title: 'Rinse Whole Sun-Dried Goji',
        detail: 'Measure 20–30 deep-red sun-dried goji berries with white calyx tips and rinse cleanly.',
      },
      {
        num: 'Step 03',
        title: '10-Minute Micro-Simmer',
        detail: 'Bring 500ml clean water to a boil, add berries, drop heat to a barely bubbling simmer, cover, and steep 10 minutes.',
      },
      {
        num: 'Step 04',
        title: 'Cut Flame Completely Before Salting',
        detail: 'Turn the burner off and watch the surface go completely still before pinching in <1g sun-dried sea salt and stirring 3 slow circles.',
      },
      {
        num: 'Step 05',
        title: 'Sip Warm & Ground',
        detail: 'Drink slowly while warm—helping settle lower-abdomen warmth, warm cold feet, and calm nighttime waking.',
      },
    ],
    blueprintTitle: '24-Hour Whole-Food Clearout Blueprint',
    hourSlots: [
      {
        window: 'Hour 0–2',
        title: 'Pantry & Desk Container Purge',
        actions: [
          'Pull out an earthenware pot and retire reactive steel flasks for herbal steeps.',
          'Audit every snack and fridge bottle—clear out emulsifiers, CMC gums, and artificial flavors immediately.',
        ],
      },
      {
        window: 'Hour 2–12',
        title: 'Desk LPL Re-Ignition Cadence',
        actions: [
          'Simmer goji tonic using the quiet Salt-After-Flame step.',
          'Run a 30-minute timer to stand for 2 full minutes every half hour and reactivate Lipoprotein Lipase.',
        ],
      },
      {
        window: 'Hour 12–24',
        title: 'Resistance Work & 11 PM Lights-Out',
        actions: [
          'Complete a focused 30-minute resistance session targeting IL-6 / TNF-α visceral fat.',
          'Lights off cleanly before 11:00 PM tonight and verify tomorrow’s D3+K2+Mg & Iron/Calcium 2h split.',
        ],
      },
    ],
  },
};

export interface UpfRuleMatch {
  keyword: string;
  category: string;
  severity: 'High Risk' | 'Caution';
}

export const UPF_SCAN_KEYWORDS: UpfRuleMatch[] = [
  { keyword: 'cmc', category: 'Synthetic Gum (Leaky Gut)', severity: 'High Risk' },
  { keyword: 'carboxymethyl', category: 'Synthetic Gum (Leaky Gut)', severity: 'High Risk' },
  { keyword: '膠體', category: '人工增稠膠體（剪破腸壁風險）', severity: 'High Risk' },
  { keyword: 'emulsifier', category: 'Emulsifier Barrier Irritant', severity: 'High Risk' },
  { keyword: '乳化劑', category: '第四級 UPF 乳化劑', severity: 'High Risk' },
  { keyword: 'modified starch', category: 'Industrial Starch', severity: 'High Risk' },
  { keyword: '修飾澱粉', category: '第四級 UPF 修飾澱粉', severity: 'High Risk' },
  { keyword: 'soy lecithin', category: 'Refined Emulsifier', severity: 'Caution' },
  { keyword: '大豆卵磷脂', category: '加工乳化穩定劑', severity: 'Caution' },
  { keyword: 'artificial flavor', category: 'Synthetic Flavoring', severity: 'High Risk' },
  { keyword: '人工香料', category: '人工合成香料', severity: 'High Risk' },
  { keyword: 'cane sugar', category: 'Refined Sugar Spike', severity: 'Caution' },
  { keyword: '蔗糖', category: '精製添加糖分', severity: 'Caution' },
  { keyword: '防腐劑', category: '超加工防腐劑', severity: 'High Risk' },
  { keyword: 'preservative', category: 'UPF Preservative', severity: 'High Risk' },
];
