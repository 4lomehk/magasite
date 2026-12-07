import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowDown, ArrowUpRight, Box, Lock, Search, Unlock, Wallet } from 'lucide-react';
import { AdminDashboard } from './components/AdminDashboard';
import { CustomerWalletSection, WalletFullState } from './components/CustomerWalletSection';
import { Day17ReaderHub } from './components/Day17ReaderHub';
import { MapsGroundingPanel } from './components/MapsGroundingPanel';
import { DF16_METRICS, DF16_TRAPS, Locale } from './data/df16v2Data';
import { Day17Edition } from './data/df17Data';

type CatalogFilterCategory = 'all' | 'dailyflow' | 'prem' | 'provisions' | 'guides' | 'community';

interface CatalogItemView {
  id: string;
  category: Exclude<CatalogFilterCategory, 'all'>;
  sourceRef: string;
  label: { en: string; zh: string };
  description: { en: string; zh: string };
  priceHkd: number;
  hiddenUrl: boolean;
  unlocked: boolean;
  url: string | null;
}

const CATEGORY_LABELS: Record<CatalogFilterCategory, Record<Locale, string>> = {
  all: { en: 'All', zh: '全部' },
  dailyflow: { en: 'Daily Flow', zh: '日報' },
  prem: { en: 'PREM Editions', zh: 'PREM' },
  provisions: { en: 'Real Food Shops (4)', zh: '真食物選品 (4)' },
  guides: { en: 'Field Guides', zh: '實測指南' },
  community: { en: 'Community & Support (5)', zh: '社群與支持 (5)' },
};

const HERO_DIORAMA_IMAGE = '/src/assets/images/hero_diorama_explainer_1796044294511.jpg';

export default function App() {
  const isAdminRoute =
    typeof window !== 'undefined' &&
    (window.location.pathname === '/admin' || window.location.pathname === '/admin/');

  if (isAdminRoute) {
    return <AdminDashboard />;
  }

  return <CustomerPortal />;
}

function CustomerPortal() {
  const [edition, setEdition] = useState<Day17Edition>('df17');
  const locale: Locale = edition === 'df17en' || edition === 'prem27en' ? 'en' : 'zh';
  const day17Locale = locale === 'en' ? 'us_en' : 'cantonese';

  const [activeCategory, setActiveCategory] = useState<CatalogFilterCategory>('all');
  const [linkQuery, setLinkQuery] = useState('');
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const [wallet, setWallet] = useState<WalletFullState | null>(null);
  const [catalogItems, setCatalogItems] = useState<CatalogItemView[]>([]);
  const [unlocking, setUnlocking] = useState(false);
  const [unlockingId, setUnlockingId] = useState<string | null>(null);
  const [walletError, setWalletError] = useState<string | null>(null);
  const [topUpPending, setTopUpPending] = useState<number | null>(null);
  const [billingNotice, setBillingNotice] = useState<string | null>(null);

  const fetchCatalog = useCallback(async (token?: string) => {
    try {
      const res = await fetch('/api/catalog', {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data?.items)) {
          setCatalogItems(data.items as CatalogItemView[]);
        }
      }
    } catch {
      // Ignore transient network error
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    const bootstrap = async () => {
      try {
        const walletRes = await fetch('/api/wallet');
        if (!walletRes.ok) throw new Error('Wallet initialization failed.');
        let walletData = (await walletRes.json()) as WalletFullState;

        const params = new URLSearchParams(window.location.search);
        const stripeSessionId = params.get('stripe_session_id');
        if (stripeSessionId) {
          const verifyRes = await fetch('/api/billing/verify-stripe-session', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${walletData.token}`,
            },
            body: JSON.stringify({ sessionId: stripeSessionId }),
          });
          const verifyJson = await verifyRes.json();
          if (verifyRes.ok && verifyJson?.token) {
            walletData = verifyJson as WalletFullState;
            if (!cancelled) {
              setBillingNotice('付款已完成確認並存入你的錢包結餘。');
            }
          } else if (!cancelled && verifyJson?.error) {
            setBillingNotice(verifyJson.error);
          }
          window.history.replaceState({}, '', window.location.pathname + window.location.hash);
        }

        if (!cancelled) {
          setWallet(walletData);
          await fetchCatalog(walletData.token);
        }
      } catch {
        if (!cancelled) {
          await fetchCatalog();
        }
      }
    };

    void bootstrap();
    return () => {
      cancelled = true;
    };
  }, [fetchCatalog]);

  const handleUnlockTarget = async (target: 'prem27' | 'prem27en' | 'prem-24' | 'prem-26') => {
    setUnlocking(true);
    setUnlockingId(target);
    setWalletError(null);
    setBillingNotice(null);

    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (wallet?.token) {
        headers.Authorization = `Bearer ${wallet.token}`;
      }
      const res = await fetch('/api/wallet/unlock', {
        method: 'POST',
        headers,
        body: JSON.stringify({ edition: target }),
      });
      const data = await res.json();
      if (!res.ok) {
        const msg = data?.error || '錢包餘額不足，請先增值。';
        setWalletError(msg);
        setBillingNotice(msg);
        if (res.status === 402) {
          document.getElementById('wallet-billing')?.scrollIntoView({ behavior: 'smooth' });
        }
        return;
      }

      const nextWallet = data as WalletFullState;
      setWallet(nextWallet);
      await fetchCatalog(nextWallet.token);

      if (target === 'prem27' || target === 'prem27en') {
        setEdition(target);
      }
      setBillingNotice(
        day17Locale === 'cantonese'
          ? `已扣款解鎖內容，現時錢包結餘：HK$${Number(nextWallet.balanceHkd).toFixed(2)}`
          : `Unlocked cleanly. Remaining balance: HK$${Number(nextWallet.balanceHkd).toFixed(2)}`,
      );
    } catch {
      setWalletError('網絡連線異常，請稍後再試。');
    } finally {
      setUnlocking(false);
      setUnlockingId(null);
    }
  };

  const handleTopUp = async (amountHkd: 15 | 30 | 50 | 100) => {
    setTopUpPending(amountHkd);
    setBillingNotice(null);
    setWalletError(null);

    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (wallet?.token) {
        headers.Authorization = `Bearer ${wallet.token}`;
      }
      const res = await fetch('/api/wallet/topup', {
        method: 'POST',
        headers,
        body: JSON.stringify({ amountHkd }),
      });
      const data = await res.json();
      if (!res.ok) {
        setBillingNotice(data?.error || '增值未能完成，請再試。');
        return;
      }

      if (data.mode === 'stripe_redirect' && typeof data.checkoutUrl === 'string') {
        window.location.assign(data.checkoutUrl);
        return;
      }

      const nextWallet = data as WalletFullState;
      setWallet(nextWallet);
      setBillingNotice(
        day17Locale === 'cantonese'
          ? `已成功增值 +HK$${amountHkd.toFixed(2)}，目前結餘：HK$${Number(nextWallet.balanceHkd).toFixed(2)}`
          : `Topped up +HK$${amountHkd.toFixed(2)}. New balance: HK$${Number(nextWallet.balanceHkd).toFixed(2)}`,
      );
    } catch {
      setBillingNotice('未能連線至付款伺服器，請稍後再試。');
    } finally {
      setTopUpPending(null);
    }
  };

  const jumpToTopUp = () => {
    document.getElementById('wallet-billing')?.scrollIntoView({ behavior: 'smooth' });
  };

  const filteredLinks = useMemo(() => {
    const q = linkQuery.trim().toLowerCase();
    return catalogItems.filter((item) => {
      const catMatch = activeCategory === 'all' || item.category === activeCategory;
      if (!catMatch) return false;
      if (!q) return true;
      return (
        item.label.en.toLowerCase().includes(q) ||
        item.label.zh.toLowerCase().includes(q) ||
        item.description.en.toLowerCase().includes(q) ||
        item.description.zh.toLowerCase().includes(q) ||
        item.sourceRef.toLowerCase().includes(q)
      );
    });
  }, [catalogItems, activeCategory, linkQuery]);

  const currentBalance = wallet?.balanceHkd ?? 15.0;

  return (
    <div className="min-h-screen bg-[#F7F5F0] text-[#121212]">
      {/* Strict 3-Zone Top Bar Contract (Customer Only) */}
      <header className="border-b border-[#121212]/12 bg-[#F7F5F0]">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-8 px-6 py-4">
          <a
            href="#top"
            className="font-display text-lg font-bold tracking-tight text-[#121212] whitespace-nowrap shrink-0"
          >
            Daily Flow
          </a>

          <nav
            aria-label="Primary"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-[#4A4A4A]"
          >
            <a
              href="#day17"
              className="hover:text-[#121212] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              {locale === 'en' ? 'Day 17' : '第17日實戰'}
            </a>
            <a
              href="#wallet-billing"
              className="hover:text-[#121212] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              {locale === 'en' ? 'Wallet' : '我的錢包'}
            </a>
            <a
              href="#resources"
              className="hover:text-[#121212] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              {locale === 'en' ? 'Editions & Shops' : '日報與選品'}
            </a>
            <a
              href="#df16v2-focus"
              className="hover:text-[#121212] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              {locale === 'en' ? 'Day 16 Audit' : '第16日拆局'}
            </a>
            <a
              href="#maps-grounding"
              className="text-[#4A4A4A]/50 transition-colors whitespace-nowrap shrink-0"
            >
              {locale === 'en' ? 'Store Locator' : '附近門市'}
            </a>
          </nav>

          <div className="flex items-center shrink-0">
            <a
              href="#wallet-billing"
              className="inline-flex items-center gap-2 rounded-lg bg-[#8B0000] px-4 py-2 text-xs font-semibold text-white hover:bg-[#700000] transition-colors whitespace-nowrap shrink-0 tabular-nums"
            >
              <Wallet className="w-3.5 h-3.5" />
              <span>HK${currentBalance.toFixed(2)}</span>
            </a>
          </div>
        </div>
      </header>

      <main id="top" className="mx-auto max-w-[1200px] px-6 py-8 sm:py-10 space-y-14">
        {/* Daily Flow Day 17 Reader (df17 / df17en 20% + prem27 / prem27en 80%) */}
        <Day17ReaderHub
          edition={edition}
          onSelectEdition={setEdition}
          wallet={wallet}
          unlocking={unlocking}
          walletError={walletError}
          onUnlockEdition={handleUnlockTarget}
          onJumpToTopUp={jumpToTopUp}
        />

        {/* Customer Wallet: HK$15 Free Starter, HK$6.9/7.9 Deductions, HK$15/30/50/100 Top-Ups */}
        <CustomerWalletSection
          locale={day17Locale}
          wallet={wallet}
          topUpPending={topUpPending}
          billingNotice={billingNotice}
          onTopUp={handleTopUp}
        />

        {/* Categorized Editions, PREM & Real-Food Resource Hub */}
        <section id="resources" className="border-t border-[#121212]/12 pt-12 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="space-y-1.5 max-w-2xl">
              <div className="text-xs font-mono font-bold text-[#8B0000]">
                {locale === 'en'
                  ? 'Daily Flow · Curated Editions & Local Provisions'
                  : '抗炎日報分類書架與真食物選品'}
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#121212]">
                {locale === 'en'
                  ? 'Browse Free Daily Issues, Unlockable PREM & Real Food Shops'
                  : '免費日報、PREM 深度解鎖專題與真食物選品'}
              </h2>
              <p className="text-sm text-[#4A4A4A]">
                {locale === 'en'
                  ? 'All Daily Flow reports, Real Food Shops, and Community channels open free. Deep-dive PREM briefs unlock directly from your wallet.'
                  : '日報系列、真食物選品、實測指南及社群全部免費開放；PREM 深度專題按內容分量以 HK$6.9 或 HK$7.9 扣款解鎖。'}
              </p>
            </div>

            <div className="relative w-full lg:w-72">
              <Search className="w-4 h-4 text-[#4A4A4A] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={linkQuery}
                onChange={(e) => setLinkQuery(e.target.value)}
                placeholder={locale === 'en' ? 'Search editions or shops...' : '搜尋日報、PREM 或店名...'}
                className="w-full rounded-lg border border-[#121212]/15 bg-white pl-9 pr-3 py-2 text-sm text-[#121212] placeholder:text-[#4A4A4A]/70 focus:outline-none focus:ring-2 focus:ring-[#8B0000]"
              />
            </div>
          </div>

          {/* Separated Category Tabs: Daily Flow vs PREM vs Real Food vs Guides vs Community */}
          <div className="flex flex-wrap items-center gap-1 bg-[#EFECE6] p-1 rounded-lg w-fit max-w-full">
            {(Object.keys(CATEGORY_LABELS) as CatalogFilterCategory[]).map((cat) => {
              const active = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-white text-[#121212] shadow-sm font-semibold'
                      : 'text-[#4A4A4A] hover:text-[#121212]'
                  }`}
                >
                  {CATEGORY_LABELS[cat][locale]}
                </button>
              );
            })}
          </div>

          {filteredLinks.length === 0 ? (
            <div className="rounded-xl border border-[#121212]/12 bg-white p-8 text-center text-sm text-[#4A4A4A]">
              {locale === 'en'
                ? 'No matching resources found. Clear search to view all items.'
                : '沒有符合搜尋條件嘅項目，請清除關鍵字再睇。'}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredLinks.map((item) => {
                const isFree = item.priceHkd === 0;
                const isLockedPrem = item.hiddenUrl && !item.unlocked;
                const isBusy = unlockingId === item.id;

                return (
                  <article
                    key={item.id}
                    className="flex flex-col justify-between rounded-xl border border-[#121212]/12 bg-white p-5 space-y-4"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2 text-xs font-mono text-[#4A4A4A]">
                        <span className="truncate">{item.sourceRef}</span>
                        <span className="font-bold text-[#8B0000] tabular-nums shrink-0">
                          {isFree ? 'FREE' : `HK$${item.priceHkd.toFixed(1)}`}
                        </span>
                      </div>
                      <h3 className="font-display text-base font-bold text-[#121212]">
                        {item.label[locale]}
                      </h3>
                      <p className="text-xs sm:text-sm text-[#4A4A4A] leading-relaxed">
                        {item.description[locale]}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-[#121212]/8 flex items-center justify-between gap-3">
                      {isFree && item.url ? (
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#047857]/30 bg-[#ECFDF5] px-4 py-2 text-xs font-bold text-[#047857] hover:bg-[#D1FAE5] transition-colors whitespace-nowrap"
                        >
                          <span>FREE · {locale === 'en' ? 'Open' : '免費打開'}</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </a>
                      ) : isLockedPrem ? (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() =>
                            void handleUnlockTarget(item.id as 'prem-24' | 'prem-26')
                          }
                          className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#8B0000] px-4 py-2 text-xs font-bold text-white hover:bg-[#700000] disabled:opacity-60 transition-colors whitespace-nowrap cursor-pointer tabular-nums"
                        >
                          <Lock className="w-3.5 h-3.5" />
                          <span>
                            {isBusy
                              ? locale === 'en'
                                ? 'Unlocking...'
                                : '扣款解鎖中...'
                              : locale === 'en'
                              ? `Unlock HK$${item.priceHkd.toFixed(1)} (Hidden URL)`
                              : `HK$${item.priceHkd.toFixed(1)} 解鎖並開啟隱藏連結`}
                          </span>
                        </button>
                      ) : item.url ? (
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#047857] px-4 py-2 text-xs font-bold text-white hover:bg-[#065F46] transition-colors whitespace-nowrap"
                        >
                          <Unlock className="w-3.5 h-3.5" />
                          <span>
                            {locale === 'en'
                              ? `Unlocked · Open PREM`
                              : `已解鎖 · 立即閱讀 PREM`}
                          </span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </a>
                      ) : null}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* 16:9 Key Visual & 15-Second Delivery Journey */}
        <section className="border-t border-[#121212]/12 pt-12 space-y-6">
          <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-[#121212]/15 bg-[#EFECE6] shadow-sm">
            {!heroImgFailed ? (
              <img
                src={HERO_DIORAMA_IMAGE}
                alt="Cold-chain package traveling from warehouse to electric courier van to an open front door"
                referrerPolicy="no-referrer"
                onError={() => setHeroImgFailed(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-gradient-to-br from-[#EFECE6] via-[#E5DFD3] to-[#D9CFB9] p-8 text-center">
                <Box className="h-10 w-10 text-[#8B0000]" />
                <div className="font-display text-2xl font-bold text-[#121212]">
                  Warehouse. Doorstep. Mind-Set.
                </div>
              </div>
            )}

            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />

            <div className="absolute inset-x-0 bottom-0 p-6 sm:p-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div className="space-y-2.5 max-w-2xl">
                <h2 className="font-display text-[clamp(2rem,4vw,3.5rem)] font-bold tracking-tight text-white leading-[1.05] text-balance">
                  {locale === 'en'
                    ? 'Warehouse. Doorstep. Mind-Set.'
                    : '倉儲。家門。心智。'}
                </h2>
                <p className="text-sm sm:text-base text-white/90 leading-relaxed max-w-xl">
                  {locale === 'en'
                    ? 'A 15-second animated journey tracing an audited Daily Flow parcel from cold-chain dispatch right to your open front door.'
                    : '用 15 秒立體動畫帶你追蹤 Daily Flow 冷鏈包裹由倉儲出發直達家門嘅每一步。'}
                </p>
              </div>

              <a
                href="#df16v2-focus"
                className="inline-flex items-center gap-2 self-start md:self-auto rounded-lg bg-[#8B0000] px-5 py-3 text-sm font-semibold text-white hover:bg-[#700000] transition-colors whitespace-nowrap shrink-0 shadow-sm"
              >
                <span>{locale === 'en' ? 'Explore Day 16 Audit' : '查看第 16 日拆局'}</span>
                <ArrowDown className="w-4 h-4" />
              </a>
            </div>
          </div>
        </section>

        {/* Day 16 Reality Audit Reference */}
        <section id="df16v2-focus" className="border-t border-[#121212]/12 pt-12 space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <div className="text-xs font-mono font-bold text-[#8B0000]">
                {locale === 'en'
                  ? 'Previous Issue · Day 16 Label Audit'
                  : '上期實測重溫 · 第 16 日成分拆局'}
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#121212] text-balance">
                {locale === 'en'
                  ? '946ml Blueberry 1% Kefir: Four Front-of-Pack Traps vs. Smart Placement'
                  : '藍莓低脂克菲爾 946ml：包裝正面睇唔出嘅四大陷阱 × 精明避險擺位'}
              </h2>
              <p className="text-sm sm:text-base text-[#4A4A4A] leading-relaxed">
                {locale === 'en'
                  ? 'Knowing what is actually inside the cold-chain bottle before it enters your kitchen.'
                  : '飲落肚之前先睇清成分表背後嘅字眼陷阱，減少身體無謂發炎負擔。'}
              </p>
            </div>

            <a
              href="https://magasite.pages.dev/df16"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 self-start md:self-auto rounded-lg border border-[#047857]/30 bg-[#ECFDF5] px-4 py-2 text-xs font-bold text-[#047857] hover:bg-[#D1FAE5] transition-colors whitespace-nowrap shrink-0"
            >
              <span>FREE · {locale === 'en' ? 'Read Day 16' : '免費開啟第 16 日專頁'}</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {DF16_METRICS.map((m) => (
              <div
                key={m.value}
                className="rounded-xl border border-[#121212]/12 bg-white p-5 space-y-1"
              >
                <div className={`font-mono text-2xl font-bold tabular-nums ${m.accent}`}>
                  {m.value}
                </div>
                <div className="text-xs sm:text-sm text-[#4A4A4A]">{m.label[locale]}</div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {DF16_TRAPS.map((trap) => (
              <article
                key={trap.num}
                className="rounded-xl border border-[#121212]/12 bg-white p-6 space-y-2"
              >
                <div className="flex items-center justify-between text-xs font-mono text-[#4A4A4A]">
                  <span className="font-bold text-[#8B0000]">
                    {trap.num}. {locale === 'en' ? 'Label Audit' : '成分拆解'}
                  </span>
                  <span className="tabular-nums">{trap.metric}</span>
                </div>
                <h3 className="font-display text-lg font-bold text-[#121212]">
                  {trap.title[locale]}
                </h3>
                <p className="text-sm text-[#4A4A4A] leading-relaxed">{trap.summary[locale]}</p>
              </article>
            ))}
          </div>
        </section>

        {/* Customer Neighborhood Store Locator */}
        <MapsGroundingPanel locale={locale} />
      </main>

      {/* Clean Customer Footer (Zero admin links or internal tech references) */}
      <footer className="border-t border-[#121212]/12 bg-[#EFECE6]/60 mt-10">
        <div className="mx-auto max-w-[1200px] px-6 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#4A4A4A]">
          <div className="space-y-1">
            <div className="font-display text-sm font-bold text-[#121212]">
              Daily Flow · 抗炎日報 · Your Daily Anti-Inflammatory Companion
            </div>
            <div>
              {locale === 'en'
                ? 'Educational wellness reference only, not medical diagnosis.'
                : '抗炎之路，每日都做 · 內容僅供個人營養參考，並不構成醫療診斷。'}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-5 font-medium text-[#121212]">
            <a
              href="https://magasite.pages.dev/"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#8B0000] underline underline-offset-4 whitespace-nowrap"
            >
              Daily Flow 主站
            </a>
            <a
              href="https://buy.stripe.com/dRm9ATdlf4VGf9T61t9fW02?client_reference_id=Less20"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#8B0000] hover:underline underline-offset-4 whitespace-nowrap"
            >
              {locale === 'en' ? 'Support Next Reader' : '幫助下一位'}
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
