import { CreditCard, ShieldCheck, Wallet } from 'lucide-react';
import { Day17Locale } from '../data/df17Data';

export interface WalletTransactionItem {
  id: string;
  type: 'gift' | 'unlock' | 'topup';
  amountHkd: number;
  description: string;
  method: string;
  createdAt: string;
}

export interface WalletFullState {
  token: string;
  balanceHkd: number;
  unlockPriceHkd: number;
  unlockedEditions: string[];
  transactions: WalletTransactionItem[];
}

interface CustomerWalletSectionProps {
  locale: Day17Locale;
  wallet: WalletFullState | null;
  topUpPending: number | null;
  billingNotice: string | null;
  onTopUp: (amountHkd: 15 | 30 | 50 | 100) => Promise<void>;
}

const TOPUP_TIERS: Array<15 | 30 | 50 | 100> = [15, 30, 50, 100];

export function CustomerWalletSection({
  locale,
  wallet,
  topUpPending,
  billingNotice,
  onTopUp,
}: CustomerWalletSectionProps) {
  const isCantonese = locale === 'cantonese';
  const balance = wallet?.balanceHkd ?? 15.0;

  return (
    <section id="wallet-billing" className="border-t border-[#121212]/12 pt-12 space-y-6">
      <div className="space-y-1.5 max-w-2xl">
        <div className="text-xs font-mono font-bold text-[#8B0000]">
          {isCantonese ? '讀者預付錢包 · 即扣即解鎖' : 'Prepaid Reader Wallet · Pay As You Unlock'}
        </div>
        <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#121212] text-balance">
          {isCantonese
            ? '先送 HK$15 免費額度 · PREM HK$6.9 起 / 足本 HK$7.9 · 隨時增值'
            : 'HK$15.00 Free Gift Included · Unlock PREM from HK$6.90 · Instant Top-Up'}
        </h2>
        <p className="text-sm sm:text-base text-[#4A4A4A]">
          {isCantonese
            ? '開戶即送 HK$15.00 閱讀額度，逐篇按需扣款（HK$6.9 / HK$7.9），無需綁定月費。'
            : 'Every new reader starts with HK$15.00 credit. Unlock full editions individually (HK$6.90 or HK$7.90) with zero monthly lock-in.'}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Balance & Top-Up Selector */}
        <div className="lg:col-span-7 rounded-2xl border border-[#121212]/12 bg-white p-6 space-y-6 flex flex-col justify-between">
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#121212]/10 pb-5">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-2 text-xs font-mono text-[#4A4A4A]">
                  <Wallet className="w-4 h-4 text-[#8B0000]" />
                  <span>{isCantonese ? '目前帳戶結餘' : 'Available Wallet Balance'}</span>
                </div>
                <div className="font-mono text-3xl sm:text-4xl font-bold text-[#121212] tabular-nums">
                  HK${balance.toFixed(2)}
                </div>
              </div>

              <div className="text-right space-y-1 text-xs font-mono text-[#4A4A4A]">
                <div>
                  {isCantonese ? '單篇專題 / 足本解鎖：' : 'Unlock Tiers: '}
                  <span className="font-bold text-[#8B0000] tabular-nums">HK$6.9 / HK$7.9</span>
                </div>
                <div>
                  {isCantonese ? '迎新禮遇：' : 'Starter Gift: '}
                  <span className="font-semibold text-[#047857] tabular-nums">
                    HK$15.00 {isCantonese ? '免費試閱' : 'Free'}
                  </span>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#121212]">
                  {isCantonese ? '快速選擇錢包增值金額' : 'Choose Top-Up Amount'}
                </span>
                <span className="inline-flex items-center gap-1.5 text-xs text-[#4A4A4A]">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#047857]" />
                  <span>{isCantonese ? '即時到帳扣款' : 'Instant Credit'}</span>
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {TOPUP_TIERS.map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    disabled={topUpPending !== null}
                    onClick={() => void onTopUp(amt)}
                    className="flex flex-col items-center justify-center rounded-xl border border-[#121212]/15 bg-[#F7F5F0] px-4 py-3 text-center hover:border-[#8B0000] hover:bg-white disabled:opacity-60 transition-colors cursor-pointer"
                  >
                    <span className="font-mono text-base font-bold text-[#121212] tabular-nums">
                      +HK${amt}
                    </span>
                    <span className="text-[11px] text-[#4A4A4A] mt-0.5 whitespace-nowrap">
                      {topUpPending === amt
                        ? isCantonese
                          ? '增值中...'
                          : 'Adding...'
                        : isCantonese
                        ? '立即增值'
                        : 'Top Up'}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {billingNotice && (
              <div className="rounded-xl border border-[#121212]/12 bg-[#EFECE6]/70 p-3.5 text-xs text-[#121212]">
                {billingNotice}
              </div>
            )}
          </div>

          <div className="pt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[#4A4A4A] border-t border-[#121212]/8">
            <span className="inline-flex items-center gap-1.5">
              <CreditCard className="w-3.5 h-3.5 text-[#8B0000]" />
              <span>
                {isCantonese
                  ? '港幣 HKD 計價 · 解鎖後可隨時重溫內容'
                  : 'Billed in HKD · Unlocked items stay open in this session'}
              </span>
            </span>
            <span className="font-mono tabular-nums">
              {isCantonese ? '已解鎖項目：' : 'Unlocked: '}
              {wallet?.unlockedEditions.length ?? 0}
            </span>
          </div>
        </div>

        {/* Customer Transaction Ledger */}
        <div className="lg:col-span-5 rounded-2xl border border-[#121212]/12 bg-white p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base font-bold text-[#121212]">
              {isCantonese ? '帳戶扣款與入帳明細' : 'Wallet Activity'}
            </h3>
            <span className="text-xs font-mono text-[#4A4A4A] tabular-nums">
              {wallet?.transactions.length ?? 0} {isCantonese ? '筆' : 'items'}
            </span>
          </div>

          <div className="divide-y divide-[#121212]/10 max-h-64 overflow-y-auto">
            {(wallet?.transactions ?? []).map((tx) => {
              const isCredit = tx.amountHkd > 0;
              return (
                <div key={tx.id} className="py-3 first:pt-0 last:pb-0 flex items-start justify-between gap-3">
                  <div className="space-y-0.5 min-w-0">
                    <div className="text-xs font-semibold text-[#121212] truncate">
                      {tx.description}
                    </div>
                    <div className="text-[11px] font-mono text-[#4A4A4A] tabular-nums">
                      {tx.createdAt.slice(0, 19).replace('T', ' ')}
                    </div>
                  </div>
                  <div
                    className={`font-mono text-xs font-bold tabular-nums shrink-0 ${
                      isCredit ? 'text-[#047857]' : 'text-[#8B0000]'
                    }`}
                  >
                    {isCredit ? `+HK$${tx.amountHkd.toFixed(2)}` : `-HK$${Math.abs(tx.amountHkd).toFixed(2)}`}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
