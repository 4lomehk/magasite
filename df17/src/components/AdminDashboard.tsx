import { FormEvent, useCallback, useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  CheckCircle2,
  EyeOff,
  Lock,
  LogOut,
  RefreshCw,
  Server,
  ShieldCheck,
} from 'lucide-react';
import { DioramaGuideSection } from './DioramaGuideSection';

interface AdminAuthStatus {
  hasEnvPasscode: boolean;
  isClaimed: boolean;
  needsSetup: boolean;
  authenticated: boolean;
}

interface IntegrationProviderStatus {
  provider: 'stripe' | 'github' | 'cloudflare' | 'netlify';
  label: string;
  configured: boolean;
  envVars: string[];
  mode: string;
}

interface AdminOverviewData {
  stats: {
    activeWallets: number;
    totalBalanceHkd: number;
    totalSpentHkd: number;
    totalTopUpHkd: number;
    unlockCounts: Record<string, number>;
  };
  integrations: Record<'stripe' | 'github' | 'cloudflare' | 'netlify', IntegrationProviderStatus>;
  catalogInventory: Array<{
    id: string;
    category: string;
    titleZh: string;
    titleEn: string;
    priceHkd: number;
    hiddenUrl: boolean;
    url: string;
  }>;
}

interface VerifyResultState {
  ok: boolean;
  detail: string;
  loading?: boolean;
}

export function AdminDashboard() {
  const [authStatus, setAuthStatus] = useState<AdminAuthStatus | null>(null);
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [passcodeInput, setPasscodeInput] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [overview, setOverview] = useState<AdminOverviewData | null>(null);
  const [loadingOverview, setLoadingOverview] = useState(false);
  const [verifyResults, setVerifyResults] = useState<
    Partial<Record<'stripe' | 'github' | 'cloudflare' | 'netlify', VerifyResultState>>
  >({});

  const loadAuthStatus = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/auth-status');
      if (res.ok) {
        const data = (await res.json()) as AdminAuthStatus;
        setAuthStatus(data);
      }
    } catch {
      setAuthError('Unable to reach server authentication status.');
    }
  }, []);

  const fetchOverview = useCallback(async (token: string) => {
    setLoadingOverview(true);
    try {
      const res = await fetch('/api/admin/overview', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401) {
        setAdminToken(null);
        return;
      }
      if (res.ok) {
        const data = (await res.json()) as AdminOverviewData;
        setOverview(data);
      }
    } finally {
      setLoadingOverview(false);
    }
  }, []);

  useEffect(() => {
    void loadAuthStatus();
  }, [loadAuthStatus]);

  useEffect(() => {
    if (adminToken) {
      void fetchOverview(adminToken);
    }
  }, [adminToken, fetchOverview]);

  const handleAuthSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const code = passcodeInput.trim();
    if (!code) return;
    setSubmitting(true);
    setAuthError(null);

    try {
      const endpoint = authStatus?.needsSetup ? '/api/admin/bootstrap' : '/api/admin/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: code }),
      });
      const data = await res.json();
      if (!res.ok || !data?.token) {
        setAuthError(data?.error || 'Authentication failed.');
        return;
      }
      setPasscodeInput('');
      setAdminToken(data.token as string);
      await loadAuthStatus();
    } catch {
      setAuthError('Network error during admin authentication.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = async () => {
    if (adminToken) {
      await fetch('/api/admin/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${adminToken}` },
      }).catch(() => {});
    }
    setAdminToken(null);
    setOverview(null);
    await loadAuthStatus();
  };

  const handleVerifyProvider = async (
    provider: 'stripe' | 'github' | 'cloudflare' | 'netlify',
  ) => {
    if (!adminToken) return;
    setVerifyResults((prev) => ({
      ...prev,
      [provider]: { ok: false, detail: 'Testing server connection...', loading: true },
    }));

    try {
      const res = await fetch('/api/integrations/verify', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ provider }),
      });
      const data = await res.json();
      setVerifyResults((prev) => ({
        ...prev,
        [provider]: {
          ok: Boolean(data?.ok),
          detail: data?.detail || data?.error || 'Completed verification.',
          loading: false,
        },
      }));
    } catch {
      setVerifyResults((prev) => ({
        ...prev,
        [provider]: {
          ok: false,
          detail: 'Failed to reach server verification endpoint.',
          loading: false,
        },
      }));
    }
  };

  if (!adminToken) {
    return (
      <div className="min-h-screen bg-[#121212] text-[#F7F5F0] flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-md rounded-2xl border border-white/15 bg-[#1B1B1E] p-8 space-y-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-mono text-[#FCA5A5]">
              <Lock className="w-4 h-4" />
              <span>Admin Portal · /admin</span>
            </div>
            <h1 className="font-display text-2xl font-bold text-white">
              {authStatus?.needsSetup
                ? '設定後台管理員密碼 (First-Run Setup)'
                : '輸入管理員密碼進入後台'}
            </h1>
            <p className="text-xs text-white/70 leading-relaxed">
              {authStatus?.needsSetup
                ? '首次啟動請設定你的管理員密碼（例如 902988），或於 Secrets 面板設定 ADMIN_PASSCODE。'
                : '此控制台僅供管理員查閱營收錢包明細、隱藏 PREM URL 及雲端 API 連線狀態。'}
            </p>
          </div>

          <form onSubmit={handleAuthSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="admin-passcode" className="block text-xs font-mono text-white/80">
                Passcode
              </label>
              <input
                id="admin-passcode"
                type="password"
                autoComplete="current-password"
                value={passcodeInput}
                onChange={(e) => setPasscodeInput(e.target.value)}
                placeholder="Enter admin passcode..."
                className="w-full rounded-xl border border-white/20 bg-[#121212] px-4 py-3 text-sm text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-[#8B0000]"
              />
            </div>

            {authError && (
              <div className="rounded-lg border border-[#FCA5A5]/30 bg-[#8B0000]/30 p-3 text-xs text-[#FECACA]">
                {authError}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting || !passcodeInput.trim()}
              className="w-full rounded-xl bg-[#8B0000] px-5 py-3 text-sm font-semibold text-white hover:bg-[#A30000] disabled:opacity-50 transition-colors cursor-pointer"
            >
              {submitting
                ? '驗證中...'
                : authStatus?.needsSetup
                ? '設定並進入後台 Dashboard'
                : '驗證密碼並進入後台'}
            </button>
          </form>

          <a
            href="/"
            className="inline-flex items-center gap-1.5 text-xs text-white/60 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>返回客人版面</span>
          </a>
        </div>
      </div>
    );
  }

  const providers = overview ? Object.values(overview.integrations) : [];

  return (
    <div className="min-h-screen bg-[#F7F5F0] text-[#121212]">
      <header className="border-b border-[#121212]/12 bg-white">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-6 px-6 py-4">
          <div className="font-display text-lg font-bold tracking-tight text-[#121212]">
            Daily Flow · Admin Console
          </div>

          <div className="flex items-center gap-3">
            <a
              href="/"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#121212]/15 bg-[#F7F5F0] px-3.5 py-2 text-xs font-medium text-[#121212] hover:bg-[#EFECE6] transition-colors whitespace-nowrap"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Customer View</span>
            </a>

            <button
              type="button"
              onClick={() => void fetchOverview(adminToken)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#121212]/15 bg-white px-3.5 py-2 text-xs font-medium text-[#121212] hover:bg-[#EFECE6] transition-colors cursor-pointer whitespace-nowrap"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingOverview ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>

            <button
              type="button"
              onClick={() => void handleLogout()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#121212] px-4 py-2 text-xs font-semibold text-white hover:bg-[#333333] transition-colors cursor-pointer whitespace-nowrap"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1200px] px-6 py-8 space-y-12">
        {/* Revenue & Wallet KPI Row */}
        <section className="space-y-4">
          <div className="text-xs font-mono font-bold text-[#8B0000]">
            Real-Time Wallet & Unlock Operations
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-xl border border-[#121212]/12 bg-white p-5 space-y-1">
              <div className="text-xs text-[#4A4A4A]">Active Session Wallets</div>
              <div className="font-mono text-2xl font-bold tabular-nums">
                {overview?.stats.activeWallets ?? 0}
              </div>
            </div>
            <div className="rounded-xl border border-[#121212]/12 bg-white p-5 space-y-1">
              <div className="text-xs text-[#4A4A4A]">Total Held Wallet Credit</div>
              <div className="font-mono text-2xl font-bold text-[#121212] tabular-nums">
                HK${(overview?.stats.totalBalanceHkd ?? 0).toFixed(2)}
              </div>
            </div>
            <div className="rounded-xl border border-[#121212]/12 bg-white p-5 space-y-1">
              <div className="text-xs text-[#4A4A4A]">Total Unlock Deductions</div>
              <div className="font-mono text-2xl font-bold text-[#8B0000] tabular-nums">
                HK${(overview?.stats.totalSpentHkd ?? 0).toFixed(2)}
              </div>
            </div>
            <div className="rounded-xl border border-[#121212]/12 bg-white p-5 space-y-1">
              <div className="text-xs text-[#4A4A4A]">Total Top-Ups Processed</div>
              <div className="font-mono text-2xl font-bold text-[#047857] tabular-nums">
                HK${(overview?.stats.totalTopUpHkd ?? 0).toFixed(2)}
              </div>
            </div>
          </div>
        </section>

        {/* Reserved Server Integrations (Stripe, GitHub, Cloudflare, Netlify) */}
        <section className="space-y-4 border-t border-[#121212]/12 pt-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Server className="w-4 h-4 text-[#8B0000]" />
              <h2 className="font-display text-xl font-bold text-[#121212]">
                Reserved Cloud & Payment Connectors (Server-Only Secrets)
              </h2>
            </div>
            <span className="text-xs font-mono text-[#4A4A4A]">
              Configure keys via AI Studio Secrets / .env
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {providers.map((item) => {
              const check = verifyResults[item.provider];
              return (
                <div
                  key={item.provider}
                  className="rounded-xl border border-[#121212]/12 bg-white p-5 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between text-xs font-mono">
                      <span className="font-bold text-[#8B0000] uppercase">{item.provider}</span>
                      {item.configured ? (
                        <span className="inline-flex items-center gap-1 text-[#047857] font-semibold">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Configured</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[#D97706]">
                          <ShieldCheck className="w-3.5 h-3.5" />
                          <span>Reserved</span>
                        </span>
                      )}
                    </div>

                    <div className="font-display text-sm font-bold text-[#121212]">
                      {item.label}
                    </div>
                    <div className="rounded-lg bg-[#F7F5F0] px-3 py-2 font-mono text-[11px] text-[#333333] break-all">
                      {item.envVars.join(' · ')}
                    </div>

                    {check && (
                      <p
                        className={`text-xs leading-relaxed ${
                          check.ok ? 'text-[#047857]' : 'text-[#4A4A4A]'
                        }`}
                      >
                        {check.detail}
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    disabled={check?.loading}
                    onClick={() => void handleVerifyProvider(item.provider)}
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#121212]/15 bg-[#F7F5F0] px-3 py-2 text-xs font-semibold text-[#121212] hover:bg-[#EFECE6] disabled:opacity-60 transition-colors cursor-pointer"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${check?.loading ? 'animate-spin' : ''}`} />
                    <span>{check?.loading ? 'Checking...' : 'Test Connection'}</span>
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        {/* Catalog Pricing & Hidden URL Audit Table */}
        <section className="space-y-4 border-t border-[#121212]/12 pt-8">
          <h2 className="font-display text-xl font-bold text-[#121212]">
            Catalog Tiers, Hidden PREM URLs & Unlock Counts
          </h2>

          <div className="overflow-x-auto rounded-xl border border-[#121212]/12 bg-white">
            <table className="w-full text-left text-xs sm:text-sm border-collapse">
              <thead className="bg-[#EFECE6] text-[#121212] font-semibold">
                <tr>
                  <th className="p-3.5">Category</th>
                  <th className="p-3.5">Item</th>
                  <th className="p-3.5">Price</th>
                  <th className="p-3.5">URL Protection</th>
                  <th className="p-3.5">Target URL</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#121212]/10">
                {(overview?.catalogInventory ?? []).map((row) => (
                  <tr key={row.id} className="hover:bg-[#F7F5F0]/60">
                    <td className="p-3.5 font-mono text-xs uppercase text-[#4A4A4A]">
                      {row.category}
                    </td>
                    <td className="p-3.5 font-semibold text-[#121212]">{row.titleZh}</td>
                    <td className="p-3.5 font-mono tabular-nums font-bold">
                      {row.priceHkd === 0 ? (
                        <span className="text-[#047857]">FREE</span>
                      ) : (
                        <span className="text-[#8B0000]">HK${row.priceHkd.toFixed(1)}</span>
                      )}
                    </td>
                    <td className="p-3.5 text-xs">
                      {row.hiddenUrl ? (
                        <span className="inline-flex items-center gap-1 font-semibold text-[#8B0000]">
                          <EyeOff className="w-3.5 h-3.5" />
                          <span>Hidden Until Paid</span>
                        </span>
                      ) : (
                        <span className="text-[#4A4A4A]">Public</span>
                      )}
                    </td>
                    <td className="p-3.5 font-mono text-xs text-[#4A4A4A] max-w-xs truncate">
                      <a
                        href={row.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 hover:text-[#8B0000] underline"
                      >
                        <span className="truncate">{row.url}</span>
                        <ArrowUpRight className="w-3 h-3 shrink-0" />
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Technical Diorama Playbook (Moved exclusively to Admin Console) */}
        <DioramaGuideSection locale="en" />
      </main>
    </div>
  );
}
