import 'dotenv/config';
import crypto from 'crypto';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

const STARTER_FREE_HKD = 15.0;
const ALLOWED_TOPUP_AMOUNTS = new Set([15, 30, 50, 100]);

type UnlockableId = 'prem27' | 'prem27en' | 'prem-24' | 'prem-26';
type CatalogCategory = 'dailyflow' | 'prem' | 'provisions' | 'guides' | 'community';
type IntegrationProvider = 'stripe' | 'github' | 'cloudflare' | 'netlify';

interface ServerCatalogItem {
  id: string;
  category: CatalogCategory;
  sourceRef: string;
  label: { en: string; zh: string };
  description: { en: string; zh: string };
  url: string;
  priceHkd: number;
  hiddenUrl: boolean;
}

const SERVER_CATALOG: ServerCatalogItem[] = [
  // 日報 (Daily Flow) — FREE
  {
    id: 'magasite-home',
    category: 'dailyflow',
    sourceRef: 'MAGASite Hub',
    label: {
      en: 'MAGASite Home · Free & Unlock Zone',
      zh: 'MAGASite 首頁 · 免費及解鎖專區',
    },
    description: {
      en: 'Main hub covering Free 01–06, 21-Day Action plan, and daily supplement timing.',
      zh: '完整抗炎日報首頁，涵蓋免費入門、21 日行動及營養時機表。',
    },
    url: 'https://magasite.pages.dev/',
    priceHkd: 0,
    hiddenUrl: false,
  },
  {
    id: 'df16-en',
    category: 'dailyflow',
    sourceRef: 'DailyFlow Day 16',
    label: {
      en: '2026 DailyFlow Day 16 (English Edition)',
      zh: '2026 DailyFlow Day 16 英文版',
    },
    description: {
      en: 'English edition auditing the 946ml Blueberry 1% Kefir label traps.',
      zh: '第 16 日藍莓低脂克菲爾字眼陷阱拆局英文對應版本。',
    },
    url: 'https://magasite.pages.dev/df16-en.html',
    priceHkd: 0,
    hiddenUrl: false,
  },

  // PREM 深度專題 — HK$6.9 & 內容較多的用 HK$7.9 + 隱藏 URL
  {
    id: 'prem-24',
    category: 'prem',
    sourceRef: 'PREM 24 · 深度解剖',
    label: {
      en: 'PREM_24 Pure Monk Fruit Anatomy Lab',
      zh: 'PREM_24 羅漢果萃取解剖室',
    },
    description: {
      en: 'Mogroside V glycemic protection and everyday coffee sweetening teardown.',
      zh: '純羅漢果萃取甜味劑 Mogroside V 解剖與咖啡減糖避坑實錄（解鎖後顯示專屬連結）。',
    },
    url: 'https://magasite.pages.dev/prem-24.html',
    priceHkd: 6.9,
    hiddenUrl: true,
  },
  {
    id: 'prem-26',
    category: 'prem',
    sourceRef: 'PREM 26 + 25 · 完整多站足本',
    label: {
      en: 'PREM_26 Full 5 Stations & PREM_25 War Room',
      zh: 'PREM_26 全 5 站 · PREM_25 戰情室',
    },
    description: {
      en: 'Extensive 5-station interactive protocol paired with the full PREM_25 War Room.',
      zh: '內容最詳盡之五站實戰協議與 80% 戰情室足本（扣款 HK$7.9 解鎖後開放連結）。',
    },
    url: 'https://magasite.pages.dev/index.html',
    priceHkd: 7.9,
    hiddenUrl: true,
  },

  // 真食物選品 (4) — 全部 FREE
  {
    id: 'green-fermentation',
    category: 'provisions',
    sourceRef: 'Kefir · Artisan Lab',
    label: {
      en: 'Green Fermentation Lab (Artisan Kefir)',
      zh: 'Green Fermentation Lab 發酵乳酪',
    },
    description: {
      en: 'Unflavored live-culture kefir craft—2 tsp on sourdough for active gut flora.',
      zh: '活性益生菌發酵乳酪工坊，適合配無糖酸種麵包補充腸道好菌。',
    },
    url: 'https://greenfermentationlab.com/',
    priceHkd: 0,
    hiddenUrl: false,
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
      en: 'Curated EVOO, cold-pressed lard, Vitamin D, oyster zinc, and selenium oolong.',
      zh: '觀塘天然選品辦館：特級初榨橄欖油、冷榨豬油、維他命 D、蠔湯鋅及烏龍茶。',
    },
    url: 'https://white-choice.com',
    priceHkd: 0,
    hiddenUrl: false,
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
      en: 'Portuguese sardines in olive oil, frozen sardines, Guanciale, and grass-fed beef.',
      zh: '高街實體選購點：葡萄牙沙甸魚、橄欖油浸罐頭沙甸魚與 100% 草飼完熟牛。',
    },
    url: 'https://instagram.com/onestop_foodsupply',
    priceHkd: 0,
    hiddenUrl: false,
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
      en: 'Natural-farmed Indian gooseberry harvest logs and enzyme fermentation notes.',
      zh: '台灣自然農法油甘果種植日常與天然油甘酵素發酵記錄。',
    },
    url: 'https://www.threads.com/@xushengfu',
    priceHkd: 0,
    hiddenUrl: false,
  },

  // 實測指南 (4) — FREE
  {
    id: 'eric-threads',
    category: 'guides',
    sourceRef: 'EVOO Field Notes',
    label: {
      en: '@ericwongkhk — EVOO Notes (1–7)',
      zh: '@ericwongkhk — 特級初榨橄欖油筆記 1–7',
    },
    description: {
      en: 'Field breakdowns on extra virgin olive oil polyphenols and Lake Garda PDO.',
      zh: '特級初榨橄欖油實戰拆解，涵蓋加達湖 Casaliva 及普利亞 PDO 選品。',
    },
    url: 'https://threads.com/ericwongkhk',
    priceHkd: 0,
    hiddenUrl: false,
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
      en: 'Structured reference guide for authentic cold-extracted extra virgin olive oils.',
      zh: '系統化真食物特級初榨橄欖油品油指南與認證清單。',
    },
    url: 'https://sites.google.com/view/magamap/realfoodmap/v2ericwong',
    priceHkd: 0,
    hiddenUrl: false,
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
      en: 'Visual reference for checking damp-heat, spleen qi stagnation, and gut feedback.',
      zh: '配合舌診自我檢測使用之脷苔實拍對照指南。',
    },
    url: 'https://sites.google.com/view/magamap/%E8%BA%AB%E9%AB%94%E5%BE%88%E8%AA%A0%E5%AF%A6%E6%AA%A2%E6%9F%A5',
    priceHkd: 0,
    hiddenUrl: false,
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
    priceHkd: 0,
    hiddenUrl: false,
  },

  // 社群與支持 (5) — 全部 FREE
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
    priceHkd: 0,
    hiddenUrl: false,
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
      en: 'Interactive barista ordering experience supporting sign-language connection.',
      zh: '體驗聽障咖啡師手語溝通與點單流程嘅互動工具。',
    },
    url: 'https://forbrew.magasite.workers.dev/c/team-1',
    priceHkd: 0,
    hiddenUrl: false,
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
      en: 'Original walkthrough video with full narration and timing notes.',
      zh: '原聲重點解析影片（附完整文字與 Timing 筆記）。',
    },
    url: 'https://youtu.be/jysZFc35daE',
    priceHkd: 0,
    hiddenUrl: false,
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
      en: 'Broadcast channel for daily anti-inflammatory label alerts and real-food updates.',
      zh: '每日即時接收成分表拆彈提醒同真食物選品情報。',
    },
    url: 'https://lihi.vip/soHJv',
    priceHkd: 0,
    hiddenUrl: false,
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
      en: 'Community reader sponsorship supporting open anti-inflammatory journalism.',
      zh: '頁尾「幫助下一位」直接支持鏈結，推動抗炎資訊持續公開。',
    },
    url: 'https://buy.stripe.com/dRm9ATdlf4VGf9T61t9fW02?client_reference_id=Less20',
    priceHkd: 0,
    hiddenUrl: false,
  },
];

const UNLOCK_PRICES: Record<UnlockableId, { priceHkd: number; labelZh: string; labelEn: string }> = {
  prem27: {
    priceHkd: 7.9,
    labelZh: 'PREM27 廣東話 80% 足本（Day 17）',
    labelEn: 'PREM27 Cantonese 80% Full (Day 17)',
  },
  prem27en: {
    priceHkd: 7.9,
    labelZh: 'PREM27EN 英文 80% 足本（Day 17）',
    labelEn: 'PREM27EN US English 80% Full (Day 17)',
  },
  'prem-24': {
    priceHkd: 6.9,
    labelZh: 'PREM_24 羅漢果萃取解剖室',
    labelEn: 'PREM_24 Pure Monk Fruit Anatomy Lab',
  },
  'prem-26': {
    priceHkd: 7.9,
    labelZh: 'PREM_26 全 5 站 · PREM_25 戰情室',
    labelEn: 'PREM_26 Full 5 Stations & PREM_25 War Room',
  },
};

interface WalletTransaction {
  id: string;
  type: 'gift' | 'unlock' | 'topup';
  amountHkd: number;
  description: string;
  method: 'free_credit' | 'wallet_deduction' | 'stripe_checkout' | 'wallet_topup';
  createdAt: string;
}

interface WalletRecord {
  token: string;
  balanceHkd: number;
  unlockedEditions: UnlockableId[];
  transactions: WalletTransaction[];
}

const walletStore = new Map<string, WalletRecord>();
const claimedStripeSessions = new Set<string>();

// Server-side Admin Auth State (Env passcode overrides claimed hash; no hardcoded literals)
interface SaltedHash {
  salt: string;
  hash: string;
}
let claimedAdminHash: SaltedHash | null = null;
const adminSessions = new Set<string>();
const failedAdminAttempts = new Map<string, { count: number; lockedUntil: number }>();

function hashPasscode(passcode: string, salt: string): string {
  return crypto.scryptSync(passcode, salt, 64).toString('hex');
}

function timingSafeStringMatch(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function verifyAdminPasscode(candidate: string): boolean {
  const envCode = process.env.ADMIN_PASSCODE?.trim();
  if (envCode) {
    return timingSafeStringMatch(candidate, envCode);
  }
  if (!claimedAdminHash) {
    return false;
  }
  const derived = hashPasscode(candidate, claimedAdminHash.salt);
  return timingSafeStringMatch(derived, claimedAdminHash.hash);
}

function extractBearerToken(req: Request): string | null {
  const auth = req.header('authorization');
  if (!auth || !auth.startsWith('Bearer ')) {
    return null;
  }
  const token = auth.slice(7).trim();
  return /^[a-f0-9]{48,64}$/.test(token) ? token : null;
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const token = extractBearerToken(req);
  if (!token || !adminSessions.has(token)) {
    res.status(401).json({ error: 'Admin authentication required.' });
    return;
  }
  next();
}

function roundHkd(value: number): number {
  return Math.round(value * 100) / 100;
}

function createWallet(): WalletRecord {
  const token = crypto.randomBytes(24).toString('hex');
  const record: WalletRecord = {
    token,
    balanceHkd: STARTER_FREE_HKD,
    unlockedEditions: [],
    transactions: [
      {
        id: `tx_${crypto.randomBytes(6).toString('hex')}`,
        type: 'gift',
        amountHkd: STARTER_FREE_HKD,
        description: '迎新禮金 · 免費贈送 HK$15.00',
        method: 'free_credit',
        createdAt: new Date().toISOString(),
      },
    ],
  };
  walletStore.set(token, record);
  return record;
}

function getOrCreateWallet(req: Request): WalletRecord {
  const token = extractBearerToken(req);
  if (token) {
    const existing = walletStore.get(token);
    if (existing) {
      return existing;
    }
  }
  return createWallet();
}

function getOptionalWallet(req: Request): WalletRecord | null {
  const token = extractBearerToken(req);
  if (!token) return null;
  return walletStore.get(token) ?? null;
}

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in environment secrets.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function buildIntegrationSummary() {
  return {
    stripe: {
      provider: 'stripe' as const,
      label: 'Stripe Checkout (stripe.com)',
      configured: Boolean(process.env.STRIPE_SECRET_KEY?.trim()),
      envVars: ['STRIPE_SECRET_KEY', 'STRIPE_WEBHOOK_SECRET'],
      mode: process.env.STRIPE_SECRET_KEY?.trim() ? 'live_ready' : 'reserved_sandbox',
    },
    github: {
      provider: 'github' as const,
      label: 'GitHub Repository Sync (github.com)',
      configured: Boolean(process.env.GITHUB_TOKEN?.trim()),
      envVars: ['GITHUB_TOKEN'],
      mode: process.env.GITHUB_TOKEN?.trim() ? 'authenticated' : 'public_read_reserved',
    },
    cloudflare: {
      provider: 'cloudflare' as const,
      label: 'Cloudflare Pages & Workers (cloudflare.com)',
      configured: Boolean(process.env.CLOUDFLARE_API_TOKEN?.trim()),
      envVars: ['CLOUDFLARE_API_TOKEN', 'CLOUDFLARE_ACCOUNT_ID'],
      mode: process.env.CLOUDFLARE_API_TOKEN?.trim() ? 'live_ready' : 'reserved',
    },
    netlify: {
      provider: 'netlify' as const,
      label: 'Netlify Edge Deploy (netlify.com · Optional)',
      configured: Boolean(process.env.NETLIFY_AUTH_TOKEN?.trim()),
      envVars: ['NETLIFY_AUTH_TOKEN'],
      mode: process.env.NETLIFY_AUTH_TOKEN?.trim() ? 'live_ready' : 'reserved_optional',
    },
  };
}

function resolveAppOrigin(req: Request): string {
  const envUrl = process.env.APP_URL?.trim();
  if (envUrl && envUrl !== 'MY_APP_URL' && /^https?:\/\//i.test(envUrl)) {
    return envUrl.replace(/\/+$/, '');
  }
  const forwardedProto = req.header('x-forwarded-proto')?.split(',')[0]?.trim();
  const protocol = forwardedProto === 'https' ? 'https' : 'http';
  const host = req.header('x-forwarded-host')?.split(',')[0]?.trim() || req.header('host');
  if (host && /^[a-zA-Z0-9.-]+(?::\d+)?$/.test(host)) {
    return `${protocol}://${host}`;
  }
  return `http://localhost:${PORT}`;
}

interface GroundingReviewSnippet {
  uri?: string;
  title?: string;
  reviewId?: string;
}

interface MapsGroundingPlace {
  title: string;
  uri: string;
  placeId?: string;
  reviewSnippets?: GroundingReviewSnippet[];
}

async function startServer() {
  const app = express();

  app.post('/api/scan-label', express.json({ limit: '6mb' }), async (req: Request, res: Response) => {
    try {
      const mimeType = typeof req.body?.mimeType === 'string' ? req.body.mimeType.trim() : '';
      const base64Data = typeof req.body?.base64Data === 'string' ? req.body.base64Data.trim() : '';

      const allowedMime = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif']);
      if (!allowedMime.has(mimeType)) {
        res.status(400).json({ error: '僅支援 JPG、PNG、WEBP 或 GIF 圖片格式。' });
        return;
      }
      if (!base64Data || base64Data.length > 5_500_000 || !/^[A-Za-z0-9+/=\s]+$/.test(base64Data)) {
        res.status(400).json({ error: '圖片資料無效或檔案過大（請低於 4MB）。' });
        return;
      }

      const ai = getGeminiClient();
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: {
          parts: [
            {
              inlineData: {
                mimeType,
                data: base64Data,
              },
            },
            {
              text: 'Extract all visible nutrition facts, ingredient lists, emulsifiers, gums (e.g. CMC), starches, sugars, and flavorings from this product label image cleanly in plain text. If there is non-label text, transcribe the readable text accurately without binary symbols.',
            },
          ],
        },
      });

      res.json({
        extractedText: (response.text ?? '').trim(),
      });
    } catch (error: unknown) {
      let message = error instanceof Error ? error.message : 'Unable to scan label image.';
      let status = message.includes('GEMINI_API_KEY') ? 503 : 500;
      try {
        const parsed = JSON.parse(message) as { error?: { code?: number; message?: string } };
        if (parsed?.error?.message) message = parsed.error.message;
        if (typeof parsed?.error?.code === 'number' && parsed.error.code >= 400) {
          status = parsed.error.code;
        }
      } catch {
        // Keep message
      }
      res.status(status).json({ error: message });
    }
  });

  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  // Customer Resource Catalog (Strict Hidden URL Enforcement for paid PREM resources)
  app.get('/api/catalog', (req: Request, res: Response) => {
    const wallet = getOptionalWallet(req);
    const unlockedSet = new Set(wallet?.unlockedEditions ?? []);

    const items = SERVER_CATALOG.map((item) => {
      const isUnlocked = !item.hiddenUrl || unlockedSet.has(item.id as UnlockableId);
      return {
        id: item.id,
        category: item.category,
        sourceRef: item.sourceRef,
        label: item.label,
        description: item.description,
        priceHkd: item.priceHkd,
        hiddenUrl: item.hiddenUrl,
        unlocked: isUnlocked,
        url: isUnlocked ? item.url : null,
      };
    });

    res.json({ items });
  });

  // Customer Wallet & Prepaid Deduction Routes (HK$15 Free Starter, HK$6.9/HK$7.9 Unlock, HK$15/30/50/100 Top-Ups)
  app.get('/api/wallet', (req: Request, res: Response) => {
    const wallet = getOrCreateWallet(req);
    res.json({
      token: wallet.token,
      balanceHkd: wallet.balanceHkd,
      unlockPriceHkd: 7.9,
      unlockedEditions: wallet.unlockedEditions,
      transactions: wallet.transactions,
    });
  });

  app.post('/api/wallet/unlock', (req: Request, res: Response) => {
    const rawId = typeof req.body?.edition === 'string' ? req.body.edition.trim() : '';
    if (!(rawId in UNLOCK_PRICES)) {
      res.status(400).json({ error: '無效的解鎖項目。' });
      return;
    }
    const targetId = rawId as UnlockableId;
    const itemMeta = UNLOCK_PRICES[targetId];
    const wallet = getOrCreateWallet(req);

    const catalogEntry = SERVER_CATALOG.find((c) => c.id === targetId);

    if (wallet.unlockedEditions.includes(targetId)) {
      res.json({
        token: wallet.token,
        balanceHkd: wallet.balanceHkd,
        unlockPriceHkd: 7.9,
        unlockedEditions: wallet.unlockedEditions,
        transactions: wallet.transactions,
        unlockedUrl: catalogEntry?.url ?? null,
        alreadyUnlocked: true,
      });
      return;
    }

    if (wallet.balanceHkd + 1e-9 < itemMeta.priceHkd) {
      res.status(402).json({
        error: `餘額不足（現有 HK$${wallet.balanceHkd.toFixed(2)}），請先增值 HK$15、HK$30、HK$50 或 HK$100 以支付 HK$${itemMeta.priceHkd.toFixed(1)}。`,
        balanceHkd: wallet.balanceHkd,
        requiredHkd: itemMeta.priceHkd,
      });
      return;
    }

    wallet.balanceHkd = roundHkd(wallet.balanceHkd - itemMeta.priceHkd);
    wallet.unlockedEditions.push(targetId);
    wallet.transactions.unshift({
      id: `tx_${crypto.randomBytes(6).toString('hex')}`,
      type: 'unlock',
      amountHkd: -itemMeta.priceHkd,
      description: `解鎖內容 · ${itemMeta.labelZh}`,
      method: 'wallet_deduction',
      createdAt: new Date().toISOString(),
    });

    res.json({
      token: wallet.token,
      balanceHkd: wallet.balanceHkd,
      unlockPriceHkd: 7.9,
      unlockedEditions: wallet.unlockedEditions,
      transactions: wallet.transactions,
      unlockedUrl: catalogEntry?.url ?? null,
    });
  });

  app.post('/api/wallet/topup', async (req: Request, res: Response) => {
    const amount = Number(req.body?.amountHkd);
    if (!ALLOWED_TOPUP_AMOUNTS.has(amount)) {
      res.status(400).json({ error: '只支援增值 HK$15、HK$30、HK$50 或 HK$100。' });
      return;
    }

    const wallet = getOrCreateWallet(req);
    const stripeKey = process.env.STRIPE_SECRET_KEY?.trim();

    if (stripeKey && req.body?.mode !== 'preview') {
      try {
        const origin = resolveAppOrigin(req);
        const params = new URLSearchParams();
        params.append('mode', 'payment');
        params.append('success_url', `${origin}/?stripe_session_id={CHECKOUT_SESSION_ID}#wallet-billing`);
        params.append('cancel_url', `${origin}/?stripe_cancelled=1#wallet-billing`);
        params.append('line_items[0][price_data][currency]', 'hkd');
        params.append('line_items[0][price_data][product_data][name]', `DailyFlow 錢包增值 HK$${amount}`);
        params.append('line_items[0][price_data][unit_amount]', String(Math.round(amount * 100)));
        params.append('line_items[0][quantity]', '1');
        params.append('metadata[wallet_amount_hkd]', String(amount));

        const stripeRes = await fetch('https://api.stripe.com/v1/checkout/sessions', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${stripeKey}`,
            'Content-Type': 'application/x-www-form-urlencoded',
          },
          body: params.toString(),
        });
        const stripeJson = (await stripeRes.json()) as {
          id?: string;
          url?: string;
          error?: { message?: string };
        };

        if (!stripeRes.ok || !stripeJson.url) {
          res.status(502).json({
            error: stripeJson?.error?.message || 'Unable to create checkout session.',
          });
          return;
        }

        res.json({
          mode: 'stripe_redirect',
          checkoutUrl: stripeJson.url,
          sessionId: stripeJson.id,
          token: wallet.token,
        });
        return;
      } catch {
        res.status(502).json({ error: 'Payment service temporarily unavailable.' });
        return;
      }
    }

    wallet.balanceHkd = roundHkd(wallet.balanceHkd + amount);
    wallet.transactions.unshift({
      id: `tx_${crypto.randomBytes(6).toString('hex')}`,
      type: 'topup',
      amountHkd: amount,
      description: `錢包增值 +HK$${amount.toFixed(2)}`,
      method: 'wallet_topup',
      createdAt: new Date().toISOString(),
    });

    res.json({
      mode: 'wallet_credit',
      token: wallet.token,
      balanceHkd: wallet.balanceHkd,
      unlockPriceHkd: 7.9,
      unlockedEditions: wallet.unlockedEditions,
      transactions: wallet.transactions,
    });
  });

  app.post('/api/billing/verify-stripe-session', async (req: Request, res: Response) => {
    const sessionId = typeof req.body?.sessionId === 'string' ? req.body.sessionId.trim() : '';
    if (!/^cs_(?:test|live)_[a-zA-Z0-9]+$/.test(sessionId)) {
      res.status(400).json({ error: '無效的付款憑證編號。' });
      return;
    }

    const stripeKey = process.env.STRIPE_SECRET_KEY?.trim();
    if (!stripeKey) {
      res.status(503).json({ error: '付款金鑰尚未於伺服器設定。' });
      return;
    }

    if (claimedStripeSessions.has(sessionId)) {
      const wallet = getOrCreateWallet(req);
      res.json({
        verified: true,
        alreadyClaimed: true,
        token: wallet.token,
        balanceHkd: wallet.balanceHkd,
        unlockPriceHkd: 7.9,
        unlockedEditions: wallet.unlockedEditions,
        transactions: wallet.transactions,
      });
      return;
    }

    try {
      const stripeRes = await fetch(
        `https://api.stripe.com/v1/checkout/sessions/${encodeURIComponent(sessionId)}`,
        { headers: { Authorization: `Bearer ${stripeKey}` } },
      );
      const sessionData = (await stripeRes.json()) as {
        payment_status?: string;
        amount_total?: number;
        currency?: string;
        error?: { message?: string };
      };

      if (!stripeRes.ok) {
        res.status(502).json({ error: 'Unable to verify payment status.' });
        return;
      }

      if (sessionData.payment_status !== 'paid' || sessionData.currency?.toLowerCase() !== 'hkd') {
        res.status(402).json({ error: '付款尚未完成確認。' });
        return;
      }

      const amountHkd = roundHkd((sessionData.amount_total ?? 0) / 100);
      if (!ALLOWED_TOPUP_AMOUNTS.has(amountHkd)) {
        res.status(400).json({ error: '不支援的增值金額。' });
        return;
      }

      claimedStripeSessions.add(sessionId);
      const wallet = getOrCreateWallet(req);
      wallet.balanceHkd = roundHkd(wallet.balanceHkd + amountHkd);
      wallet.transactions.unshift({
        id: `tx_${crypto.randomBytes(6).toString('hex')}`,
        type: 'topup',
        amountHkd,
        description: `Stripe 增值確認入帳 (+HK$${amountHkd.toFixed(2)})`,
        method: 'stripe_checkout',
        createdAt: new Date().toISOString(),
      });

      res.json({
        verified: true,
        token: wallet.token,
        balanceHkd: wallet.balanceHkd,
        unlockPriceHkd: 7.9,
        unlockedEditions: wallet.unlockedEditions,
        transactions: wallet.transactions,
      });
    } catch {
      res.status(502).json({ error: 'Payment verification request failed.' });
    }
  });

  // Hidden Admin Authentication & Dashboard Routes (Never exposed on Customer UI)
  app.get('/api/admin/auth-status', (req: Request, res: Response) => {
    const token = extractBearerToken(req);
    const hasEnvPasscode = Boolean(process.env.ADMIN_PASSCODE?.trim());
    res.json({
      hasEnvPasscode,
      isClaimed: Boolean(claimedAdminHash),
      needsSetup: !hasEnvPasscode && !claimedAdminHash,
      authenticated: Boolean(token && adminSessions.has(token)),
    });
  });

  app.post('/api/admin/bootstrap', (req: Request, res: Response) => {
    if (process.env.ADMIN_PASSCODE?.trim() || claimedAdminHash) {
      res.status(409).json({ error: 'Admin passcode is already initialized. Please sign in.' });
      return;
    }
    const rawPasscode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    if (!rawPasscode || rawPasscode.length < 4 || rawPasscode.length > 64) {
      res.status(400).json({ error: 'Passcode must be between 4 and 64 characters.' });
      return;
    }

    const salt = crypto.randomBytes(16).toString('hex');
    claimedAdminHash = {
      salt,
      hash: hashPasscode(rawPasscode, salt),
    };

    const adminToken = crypto.randomBytes(32).toString('hex');
    adminSessions.add(adminToken);

    res.json({
      authenticated: true,
      token: adminToken,
    });
  });

  app.post('/api/admin/login', (req: Request, res: Response) => {
    const clientIp = req.ip || 'unknown';
    const record = failedAdminAttempts.get(clientIp);
    if (record && record.lockedUntil > Date.now()) {
      res.status(429).json({ error: 'Too many failed passcode attempts. Please wait a minute.' });
      return;
    }

    if (!process.env.ADMIN_PASSCODE?.trim() && !claimedAdminHash) {
      res.status(400).json({ error: 'Admin passcode not set yet. Complete initial setup first.' });
      return;
    }

    const rawPasscode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    if (!rawPasscode || !verifyAdminPasscode(rawPasscode)) {
      const nextCount = (record?.count ?? 0) + 1;
      failedAdminAttempts.set(clientIp, {
        count: nextCount,
        lockedUntil: nextCount >= 5 ? Date.now() + 60_000 : 0,
      });
      res.status(401).json({ error: '管理員密碼不正確 (Invalid passcode).' });
      return;
    }

    failedAdminAttempts.delete(clientIp);
    const adminToken = crypto.randomBytes(32).toString('hex');
    adminSessions.add(adminToken);

    res.json({
      authenticated: true,
      token: adminToken,
    });
  });

  app.post('/api/admin/logout', (req: Request, res: Response) => {
    const token = extractBearerToken(req);
    if (token) {
      adminSessions.delete(token);
    }
    res.json({ ok: true });
  });

  app.get('/api/admin/overview', requireAdmin, (_req: Request, res: Response) => {
    const wallets = Array.from(walletStore.values());
    let totalBalanceHkd = 0;
    let totalSpentHkd = 0;
    let totalTopUpHkd = 0;
    const unlockCounts: Record<string, number> = {
      prem27: 0,
      prem27en: 0,
      'prem-24': 0,
      'prem-26': 0,
    };

    for (const w of wallets) {
      totalBalanceHkd += w.balanceHkd;
      for (const ed of w.unlockedEditions) {
        unlockCounts[ed] = (unlockCounts[ed] ?? 0) + 1;
      }
      for (const tx of w.transactions) {
        if (tx.type === 'unlock') totalSpentHkd += Math.abs(tx.amountHkd);
        if (tx.type === 'topup') totalTopUpHkd += tx.amountHkd;
      }
    }

    res.json({
      stats: {
        activeWallets: wallets.length,
        totalBalanceHkd: roundHkd(totalBalanceHkd),
        totalSpentHkd: roundHkd(totalSpentHkd),
        totalTopUpHkd: roundHkd(totalTopUpHkd),
        unlockCounts,
      },
      integrations: buildIntegrationSummary(),
      catalogInventory: SERVER_CATALOG.map((item) => ({
        id: item.id,
        category: item.category,
        titleZh: item.label.zh,
        titleEn: item.label.en,
        priceHkd: item.priceHkd,
        hiddenUrl: item.hiddenUrl,
        url: item.url,
      })),
    });
  });

  app.get('/api/integrations/status', requireAdmin, (_req: Request, res: Response) => {
    res.json({
      integrations: buildIntegrationSummary(),
      timestamp: new Date().toISOString(),
    });
  });

  app.post('/api/integrations/verify', requireAdmin, async (req: Request, res: Response) => {
    const provider = typeof req.body?.provider === 'string' ? req.body.provider.trim() : '';
    const allowed: IntegrationProvider[] = ['stripe', 'github', 'cloudflare', 'netlify'];
    if (!allowed.includes(provider as IntegrationProvider)) {
      res.status(400).json({ error: 'Invalid integration provider.' });
      return;
    }

    try {
      if (provider === 'github') {
        const token = process.env.GITHUB_TOKEN?.trim();
        const headers: Record<string, string> = {
          Accept: 'application/vnd.github+json',
          'User-Agent': 'dailyflow-df17-server',
        };
        if (token) {
          headers.Authorization = `Bearer ${token}`;
        }
        const ghRes = await fetch('https://api.github.com/repos/4lomehk/magasite', { headers });
        const ghJson = (await ghRes.json()) as {
          full_name?: string;
          default_branch?: string;
          pushed_at?: string;
          message?: string;
        };
        if (!ghRes.ok) {
          res.status(502).json({
            ok: false,
            provider,
            configured: Boolean(token),
            detail: ghJson?.message || `GitHub API returned status ${ghRes.status}.`,
          });
          return;
        }
        res.json({
          ok: true,
          provider,
          configured: Boolean(token),
          detail: `Live repo ${ghJson.full_name} (branch: ${ghJson.default_branch}) · last pushed ${ghJson.pushed_at?.slice(0, 10) || 'synced'}.`,
        });
        return;
      }

      if (provider === 'stripe') {
        const key = process.env.STRIPE_SECRET_KEY?.trim();
        if (!key) {
          res.json({
            ok: false,
            provider,
            configured: false,
            detail: 'STRIPE_SECRET_KEY reserved in .env.example. Configure in Secrets panel.',
          });
          return;
        }
        const stripeRes = await fetch('https://api.stripe.com/v1/balance', {
          headers: { Authorization: `Bearer ${key}` },
        });
        res.json({
          ok: stripeRes.ok,
          provider,
          configured: true,
          detail: stripeRes.ok
            ? 'Stripe Balance API authenticated and ready for HKD Checkout.'
            : `Stripe API returned HTTP ${stripeRes.status}.`,
        });
        return;
      }

      if (provider === 'cloudflare') {
        const token = process.env.CLOUDFLARE_API_TOKEN?.trim();
        if (!token) {
          res.json({
            ok: false,
            provider,
            configured: false,
            detail: 'CLOUDFLARE_API_TOKEN & CLOUDFLARE_ACCOUNT_ID reserved in Secrets.',
          });
          return;
        }
        const cfRes = await fetch('https://api.cloudflare.com/client/v4/user/tokens/verify', {
          headers: { Authorization: `Bearer ${token}` },
        });
        const cfJson = (await cfRes.json()) as { success?: boolean; result?: { status?: string } };
        res.json({
          ok: Boolean(cfRes.ok && cfJson?.success),
          provider,
          configured: true,
          detail:
            cfRes.ok && cfJson?.success
              ? `Cloudflare token verified (status: ${cfJson?.result?.status || 'active'}).`
              : `Cloudflare verification returned HTTP ${cfRes.status}.`,
        });
        return;
      }

      const netlifyToken = process.env.NETLIFY_AUTH_TOKEN?.trim();
      if (!netlifyToken) {
        res.json({
          ok: false,
          provider,
          configured: false,
          detail: 'NETLIFY_AUTH_TOKEN reserved (optional) in Secrets.',
        });
        return;
      }
      const nfRes = await fetch('https://api.netlify.com/api/v1/user', {
        headers: { Authorization: `Bearer ${netlifyToken}` },
      });
      res.json({
        ok: nfRes.ok,
        provider,
        configured: true,
        detail: nfRes.ok
          ? 'Netlify account token verified.'
          : `Netlify verification returned HTTP ${nfRes.status}.`,
      });
    } catch {
      res.status(502).json({ ok: false, provider, configured: false, detail: 'Upstream check failed.' });
    }
  });

  app.post('/api/maps-grounding', async (req: Request, res: Response) => {
    try {
      const rawQuery = typeof req.body?.query === 'string' ? req.body.query.trim() : '';
      if (!rawQuery || rawQuery.length > 500) {
        res.status(400).json({
          error: 'Please enter a valid location or store query (1-500 characters).',
        });
        return;
      }

      const rawLat = req.body?.latLng?.latitude;
      const rawLng = req.body?.latLng?.longitude;
      const hasValidLatLng =
        typeof rawLat === 'number' &&
        typeof rawLng === 'number' &&
        Number.isFinite(rawLat) &&
        Number.isFinite(rawLng) &&
        rawLat >= -90 &&
        rawLat <= 90 &&
        rawLng >= -180 &&
        rawLng <= 180;

      const ai = getGeminiClient();

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: rawQuery,
        config: {
          systemInstruction:
            'You are a cold-chain logistics and real-food store locator assistant for the Daily Flow supply network. Provide concise, accurate, grounded geographical details, transit corridors, neighborhoods, and real places returned by Google Maps.',
          tools: [{ googleMaps: {} }],
          ...(hasValidLatLng
            ? {
                toolConfig: {
                  retrievalConfig: {
                    latLng: {
                      latitude: rawLat,
                      longitude: rawLng,
                    },
                  },
                },
              }
            : {}),
        },
      });

      const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks ?? [];
      const places: MapsGroundingPlace[] = [];
      const seenUris = new Set<string>();

      for (const chunk of chunks) {
        const mapsData = (chunk as {
          maps?: {
            uri?: string;
            title?: string;
            placeId?: string;
            placeAnswerSources?: {
              reviewSnippets?: GroundingReviewSnippet[];
            };
          };
        })?.maps;

        if (mapsData?.uri && !seenUris.has(mapsData.uri)) {
          seenUris.add(mapsData.uri);
          places.push({
            title: mapsData.title || 'Google Maps Location',
            uri: mapsData.uri,
            placeId: mapsData.placeId,
            reviewSnippets: mapsData.placeAnswerSources?.reviewSnippets,
          });
        }
      }

      res.json({
        answer: response.text ?? '',
        places,
      });
    } catch (error: unknown) {
      let message =
        error instanceof Error ? error.message : 'Unable to query Google Maps grounding.';
      let status = message.includes('GEMINI_API_KEY') ? 503 : 500;
      try {
        const parsed = JSON.parse(message) as {
          error?: { code?: number; message?: string };
        };
        if (parsed?.error?.message) {
          message = parsed.error.message;
        }
        if (typeof parsed?.error?.code === 'number' && parsed.error.code >= 400) {
          status = parsed.error.code;
        }
      } catch {
        // Not JSON
      }
      console.error('[maps-grounding] error:', message);
      res.status(status).json({ error: message });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        ws: false,
      },
      appType: 'spa',
    });

    app.get('/@vite/client', async (_req: Request, res: Response, next) => {
      try {
        const result = await vite.transformRequest('/@vite/client');
        if (!result) {
          next();
          return;
        }
        const patchedCode = result.code.replace(
          'transport.connect(createHMRHandler(handleMessage));',
          '/* HMR disabled: WebSocket transport connection skipped */',
        );
        res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
        res.setHeader('Cache-Control', 'no-cache');
        res.send(patchedCode);
      } catch (err) {
        next(err);
      }
    });

    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
