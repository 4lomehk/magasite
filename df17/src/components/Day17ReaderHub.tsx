import { ChangeEvent, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Check,
  FileText,
  Lock,
  ShieldAlert,
  Unlock,
  Upload,
} from 'lucide-react';
import {
  DAY17_EDITIONS,
  Day17Edition,
  DF17_TEASER_CONTENT,
  PREM27_FULL_CONTENT,
  UPF_SCAN_KEYWORDS,
} from '../data/df17Data';

export interface WalletStateSummary {
  balanceHkd: number;
  unlockPriceHkd: number;
  unlockedEditions: string[];
}

interface Day17ReaderHubProps {
  edition: Day17Edition;
  onSelectEdition: (edition: Day17Edition) => void;
  wallet: WalletStateSummary | null;
  unlocking: boolean;
  walletError: string | null;
  onUnlockEdition: (target: 'prem27' | 'prem27en') => Promise<void>;
  onJumpToTopUp: () => void;
}

type PremSectionTab = 'pyramid' | 'matrices' | 'ritual' | 'blueprint';

const ATTACHED_BIOAVA_URL = '/assets/aistudio/BIOAVA__________efc0a0c1';
const MAX_TEXT_UPLOAD_BYTES = 512 * 1024;
const MAX_IMAGE_UPLOAD_BYTES = 4 * 1024 * 1024;
const SUPPORTED_IMAGE_MIME = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif']);
const SUPPORTED_TEXT_EXT = /\.(txt|md|csv|html|htm|json)$/i;
const SUPPORTED_IMAGE_EXT = /\.(jpe?g|png|webp|gif)$/i;

function resolveImageMime(file: File): string | null {
  if (SUPPORTED_IMAGE_MIME.has(file.type)) {
    return file.type;
  }
  const lower = file.name.toLowerCase();
  if (lower.endsWith('.jpg') || lower.endsWith('.jpeg')) return 'image/jpeg';
  if (lower.endsWith('.png')) return 'image/png';
  if (lower.endsWith('.webp')) return 'image/webp';
  if (lower.endsWith('.gif')) return 'image/gif';
  return null;
}

function hasBinaryMojibake(text: string): boolean {
  if (!text) return false;
  if (text.includes('\u0000')) return true;
  const replacementMatches = text.match(/\uFFFD/g);
  if (replacementMatches && replacementMatches.length >= 3) return true;
  return false;
}

function sanitizeUploadedText(raw: string, filename: string): string {
  const isHtml = filename.toLowerCase().endsWith('.html') || filename.toLowerCase().endsWith('.htm');
  if (!isHtml) {
    return raw.replace(/\r\n/g, '\n');
  }
  return raw
    .replace(/<script[\s\S]*?<\/script>/gi, '\n')
    .replace(/<style[\s\S]*?<\/style>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function Day17ReaderHub({
  edition,
  onSelectEdition,
  wallet,
  unlocking,
  walletError,
  onUnlockEdition,
  onJumpToTopUp,
}: Day17ReaderHubProps) {
  const activeMeta = DAY17_EDITIONS.find((e) => e.id === edition) ?? DAY17_EDITIONS[0];
  const isPremView = edition === 'prem27' || edition === 'prem27en';
  const localeKey = activeMeta.locale;
  const isCantonese = localeKey === 'cantonese';

  const teaser = DF17_TEASER_CONTENT[localeKey];
  const full = PREM27_FULL_CONTENT[localeKey];
  const unlockedList = wallet?.unlockedEditions ?? [];
  const isCurrentPremUnlocked = isPremView
    ? unlockedList.includes(edition as 'prem27' | 'prem27en')
    : false;

  const [premTab, setPremTab] = useState<PremSectionTab>('pyramid');
  const [checkedSteps, setCheckedSteps] = useState<Record<string, boolean>>({});
  const [showDocInspector, setShowDocInspector] = useState(false);
  const [docFilename, setDocFilename] = useState('BIOAVA 熱力影響吸收營養.txt (Uploaded Attachment)');
  const [docText, setDocText] = useState('');
  const [docImageUrl, setDocImageUrl] = useState<string | null>(null);
  const [docDisabled, setDocDisabled] = useState(true);
  const [docLoading, setDocLoading] = useState(false);
  const [docError, setDocError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setDocLoading(true);
    fetch(ATTACHED_BIOAVA_URL)
      .then(async (res) => {
        if (!res.ok) throw new Error('Unable to load attached Day 17 document.');
        return res.text();
      })
      .then((text) => {
        if (!cancelled) {
          setDocText(text.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n'));
          setDocImageUrl(null);
          setDocError(null);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setDocError(
            isCantonese
              ? '暫時未能讀取預設附件，可直接使用下方 HTML5 上載器載入文件。'
              : 'Could not preload attachment; use the HTML5 file uploader below.',
          );
        }
      })
      .finally(() => {
        if (!cancelled) setDocLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isCantonese]);

  const upfMatches = useMemo(() => {
    if (!docText || docDisabled) return [];
    const lower = docText.toLowerCase();
    return UPF_SCAN_KEYWORDS.filter((rule) => lower.includes(rule.keyword.toLowerCase()));
  }, [docText, docDisabled]);

  const handleFileUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const imageMime = resolveImageMime(file);
    const isTextCandidate =
      file.type.startsWith('text/') ||
      file.type === 'application/json' ||
      SUPPORTED_TEXT_EXT.test(file.name);

    if (imageMime || SUPPORTED_IMAGE_EXT.test(file.name)) {
      if (!imageMime) {
        setDocFilename(file.name);
        setDocImageUrl(null);
        setDocText('');
        setDocDisabled(true);
        setShowDocInspector(true);
        setDocError(
          isCantonese
            ? '不支援此圖片格式，文字檢視器已變暗停用。請上載 JPG、PNG、WEBP 或 GIF 圖片。'
            : 'Unsupported image format. Reader dimmed and disabled; please use JPG, PNG, WEBP, or GIF.',
        );
        return;
      }
      if (file.size > MAX_IMAGE_UPLOAD_BYTES) {
        setDocFilename(file.name);
        setDocImageUrl(null);
        setDocText('');
        setDocDisabled(true);
        setShowDocInspector(true);
        setDocError(
          isCantonese
            ? '圖片不可超過 4 MB，檢視器已停用。請壓縮後再上載。'
            : 'Image exceeds 4 MB limit; viewer disabled.',
        );
        return;
      }

      const imgReader = new FileReader();
      imgReader.onload = async () => {
        const dataUrl = typeof imgReader.result === 'string' ? imgReader.result : '';
        const commaIndex = dataUrl.indexOf(',');
        const base64Data = commaIndex >= 0 ? dataUrl.slice(commaIndex + 1) : '';
        setDocFilename(file.name);
        setDocImageUrl(dataUrl);
        setDocText('');
        setDocDisabled(false);
        setDocError(null);
        setShowDocInspector(true);

        if (!base64Data) {
          setDocDisabled(true);
          setDocError(
            isCantonese
              ? '圖片編碼讀取異常，成分文字辨識已停用。'
              : 'Could not read image encoding; text scanner disabled.',
          );
          return;
        }

        setDocLoading(true);
        try {
          const res = await fetch('/api/scan-label', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ mimeType: imageMime, base64Data }),
          });
          const payload = (await res.json().catch(() => ({}))) as {
            extractedText?: string;
            error?: string;
          };
          if (!res.ok || !payload.extractedText) {
            setDocDisabled(true);
            setDocText('');
            setDocError(
              payload.error ||
                (isCantonese
                  ? '圖片已安全預覽，但文字辨識服務暫不可用（已停用文字核對，不會顯示亂碼）。'
                  : 'Image preview loaded safely, but OCR text extraction is currently unavailable (text scanner disabled).'),
            );
            return;
          }
          setDocText(payload.extractedText);
          setDocDisabled(false);
          setDocError(null);
        } catch {
          setDocDisabled(true);
          setDocText('');
          setDocError(
            isCantonese
              ? '圖片已安全預覽，但未能連線至文字辨識服務（已變暗停用文字區，避免亂碼）。'
              : 'Image preview loaded safely; OCR service unreachable (text scanner dimmed and disabled).',
          );
        } finally {
          setDocLoading(false);
        }
      };
      imgReader.onerror = () => {
        setDocDisabled(true);
        setDocError(isCantonese ? '瀏覽器讀取圖片失敗。' : 'Failed to load image file.');
      };
      imgReader.readAsDataURL(file);
      return;
    }

    if (!isTextCandidate) {
      setDocFilename(file.name);
      setDocImageUrl(null);
      setDocText('');
      setDocDisabled(true);
      setShowDocInspector(true);
      setDocError(
        isCantonese
          ? '檔案非純文字或支援圖片格式，為免出現亂碼，檢視區已變暗停用。請上載成分表圖片（JPG/PNG/WEBP）或 TXT/MD/CSV/HTML 文件。'
          : 'Unsupported binary file format. Viewer dimmed and disabled to prevent garbled text.',
      );
      return;
    }

    if (file.size > MAX_TEXT_UPLOAD_BYTES) {
      setDocFilename(file.name);
      setDocImageUrl(null);
      setDocText('');
      setDocDisabled(true);
      setShowDocInspector(true);
      setDocError(
        isCantonese
          ? '文字檔案不可超過 512 KB（純文字限 TXT、MD、CSV、HTML 或 JSON）。'
          : 'Text file exceeds 512 KB limit (TXT, MD, CSV, HTML, or JSON).',
      );
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      if (hasBinaryMojibake(content)) {
        setDocFilename(file.name);
        setDocImageUrl(null);
        setDocText('');
        setDocDisabled(true);
        setShowDocInspector(true);
        setDocError(
          isCantonese
            ? '偵測到非文字或損毀編碼，為防止亂碼已變暗並停用檢視區。'
            : 'Binary or unreadable encoding detected. Viewer dimmed and disabled.',
        );
        return;
      }
      setDocFilename(file.name);
      setDocImageUrl(null);
      setDocText(sanitizeUploadedText(content, file.name));
      setDocDisabled(false);
      setDocError(null);
      setShowDocInspector(true);
    };
    reader.onerror = () => {
      setDocDisabled(true);
      setDocError(isCantonese ? '瀏覽器讀取檔案失敗。' : 'Failed to read uploaded file.');
    };
    reader.readAsText(file);
  };

  const toggleCheck = (key: string) => {
    setCheckedSteps((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const balance = wallet?.balanceHkd ?? 15.0;
  const price = wallet?.unlockPriceHkd ?? 7.9;
  const hasEnoughCredit = balance + 1e-9 >= price;

  return (
    <section id="day17" className="space-y-6">
      {/* Edition Switcher Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[#4A4A4A]">
            <span className="font-bold text-[#8B0000]">
              {isCantonese ? '抗炎日報 · 第 17 日' : 'DailyFlow · Day 17'}
            </span>
            <span aria-hidden="true">·</span>
            <span>{activeMeta.audienceLabel}</span>
            <span aria-hidden="true">·</span>
            <span>{activeMeta.coverageLabel}</span>
          </div>
        </div>

        <div
          className="flex flex-wrap items-center gap-1 rounded-xl bg-[#EFECE6] p-1 w-fit max-w-full"
          role="tablist"
          aria-label="DailyFlow Day 17 editions"
        >
          {DAY17_EDITIONS.map((item) => {
            const active = edition === item.id;
            const unlocked = item.isPremium && unlockedList.includes(item.id as 'prem27' | 'prem27en');
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onSelectEdition(item.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-white text-[#121212] shadow-sm font-semibold'
                    : 'text-[#4A4A4A] hover:text-[#121212]'
                }`}
              >
                {item.isPremium &&
                  (unlocked ? (
                    <Unlock className="w-3.5 h-3.5 text-[#047857]" />
                  ) : (
                    <Lock className="w-3.5 h-3.5 text-[#8B0000]" />
                  ))}
                <span>{item.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Content Container: 20% Teaser OR 80% Premium Edition */}
      {!isPremView ? (
        <div className="space-y-6">
          {/* Pain-Point Outcome Opener Card (First Sentence Hook) */}
          <article className="rounded-2xl border border-[#121212]/15 bg-white p-6 sm:p-10 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-mono text-[#4A4A4A]">
              <span className="font-bold text-[#8B0000]">{teaser.issueTag}</span>
              <span className="tabular-nums">
                {isCantonese ? '免費顯示：前 20% 痛點核心' : 'Free Access: First 20% Core Hook'}
              </span>
            </div>

            {/* First Sentence = Pain-Point Result */}
            <div className="rounded-xl border border-[#8B0000]/25 bg-[#FEF2F2]/70 p-5 sm:p-6 space-y-2">
              <div className="text-xs font-mono font-bold text-[#8B0000]">
                {isCantonese ? '第一句實話（痛點結果）' : 'Hard Truth Opener (The Outcome)'}
              </div>
              <p className="font-display text-lg sm:text-xl font-bold text-[#121212] leading-snug">
                {teaser.painOpener}
              </p>
            </div>

            <div className="space-y-3 max-w-3xl">
              <h1 className="font-display text-[clamp(1.85rem,3.6vw,3.15rem)] font-bold tracking-tight text-[#121212] leading-[1.1] text-balance">
                {teaser.headline}
              </h1>
              <p className="text-sm sm:text-base text-[#4A4A4A] leading-relaxed">{teaser.subline}</p>
            </div>

            {/* 20% Thermal Truth Grid */}
            <div className="space-y-3 pt-2">
              <h2 className="font-display text-lg font-bold text-[#121212]">
                {teaser.thermalMetaphorTitle}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {teaser.thermalMetaphorCards.map((card) => (
                  <div
                    key={card.tag}
                    className="rounded-xl border border-[#121212]/12 bg-[#F7F5F0]/70 p-5 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs font-mono text-[#4A4A4A]">
                      <span className="font-bold text-[#8B0000]">{card.tag}</span>
                    </div>
                    <h3 className="font-display text-base font-bold text-[#121212]">{card.title}</h3>
                    <div className="font-mono text-xs font-semibold text-[#121212] tabular-nums">
                      {card.metric}
                    </div>
                    <p className="text-xs sm:text-sm text-[#4A4A4A] leading-relaxed">{card.body}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* UPF Gut-Lining Cut Alert (Part of 20%) */}
            <div className="rounded-xl border border-[#121212]/12 bg-[#EFECE6]/60 p-5 space-y-3">
              <div className="flex items-center gap-2 text-sm font-bold text-[#121212]">
                <AlertTriangle className="w-4 h-4 text-[#8B0000] shrink-0" />
                <span>{teaser.upfAlertTitle}</span>
              </div>
              <p className="text-sm text-[#333333] leading-relaxed">{teaser.upfAlertBody}</p>
              <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[#4A4A4A]">
                {teaser.upfTriggers.map((trigger, i) => (
                  <span key={trigger} className="inline-flex items-center gap-2">
                    {i > 0 && <span aria-hidden="true">·</span>}
                    <span className="font-semibold text-[#8B0000]">{trigger}</span>
                  </span>
                ))}
              </div>
            </div>
          </article>
        </div>
      ) : !isCurrentPremUnlocked ? (
        /* Direct Lock Gate when clicking prem27 / prem27en before paying HK$7.90 */
        <div className="rounded-2xl border border-[#121212]/15 bg-white p-8 sm:p-10 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-mono text-[#4A4A4A]">
            <span className="font-bold text-[#8B0000]">
              {edition.toUpperCase()} · {isCantonese ? '80% 足本解鎖閘口' : '80% Full Protocol Paywall'}
            </span>
            <span className="tabular-nums">
              {isCantonese
                ? `現時免費禮金餘額：HK$${balance.toFixed(2)}`
                : `Available Wallet Balance: HK$${balance.toFixed(2)}`}
            </span>
          </div>

          <div className="space-y-2 max-w-2xl">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#121212] text-balance">
              {isCantonese
                ? `以預付錢包扣款 HK$${price.toFixed(1)} 即時解鎖 ${edition}`
                : `Unlock ${edition.toUpperCase()} for HK$${price.toFixed(2)} via Prepaid Wallet`}
            </h2>
            <p className="text-sm sm:text-base text-[#4A4A4A] leading-relaxed">
              {isCantonese
                ? '我們已為你預先存入 HK$15.00 免費試用額。扣款 HK$7.90 後你仍剩餘 HK$7.10；若需要加碼解鎖其他版本，隨時可增值 HK$15 / HK$30 / HK$50 / HK$100。'
                : 'Your reader wallet starts with HK$15.00 Free Gift credit. Unlocking this full 80% edition deducts HK$7.90 right away—or top up HK$15 / HK$30 / HK$50 / HK$100 anytime.'}
            </p>
          </div>

          {walletError && (
            <div className="rounded-xl border border-[#8B0000]/30 bg-[#FEF2F2] p-4 text-sm text-[#8B0000]">
              {walletError}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3">
            {hasEnoughCredit ? (
              <button
                type="button"
                disabled={unlocking}
                onClick={() => void onUnlockEdition(edition as 'prem27' | 'prem27en')}
                className="inline-flex items-center gap-2 rounded-xl bg-[#8B0000] px-6 py-3 text-sm font-semibold text-white hover:bg-[#700000] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Unlock className="w-4 h-4" />
                <span>
                  {unlocking
                    ? isCantonese
                      ? '扣款解鎖中...'
                      : 'Processing Deduction...'
                    : isCantonese
                    ? `立即扣款 HK$${price.toFixed(1)} 打開 80% 足本`
                    : `Deduct HK$${price.toFixed(2)} & Unlock 80% Full`}
                </span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onJumpToTopUp}
                className="inline-flex items-center gap-2 rounded-xl bg-[#D97706] px-6 py-3 text-sm font-semibold text-white hover:bg-[#B45309] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>
                  {isCantonese
                    ? `錢包餘額 HK$${balance.toFixed(2)} 不足 · 前往增值 HK$15 / 30 / 50 / 100`
                    : `Balance HK$${balance.toFixed(2)} Too Low · Top Up HK$15 / 30 / 50 / 100`}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}

            <button
              type="button"
              onClick={() => onSelectEdition(localeKey === 'cantonese' ? 'df17' : 'df17en')}
              className="rounded-xl border border-[#121212]/15 bg-[#F7F5F0] px-5 py-3 text-sm font-medium text-[#121212] hover:bg-[#EFECE6] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isCantonese ? '返回 20% 免費精華版 (df17)' : 'Back to 20% Free Preview (df17en)'}
            </button>
          </div>
        </div>
      ) : (
        /* Unlocked 80% Full Edition View (prem27 / prem27en) */
        <div className="rounded-2xl border border-[#121212]/15 bg-white p-6 sm:p-8 space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#121212]/10 pb-6">
            <div className="space-y-2 max-w-3xl">
              <div className="flex items-center gap-2 text-xs font-mono font-bold text-[#047857]">
                <Unlock className="w-3.5 h-3.5" />
                <span>{full.bannerTag}</span>
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#121212] text-balance">
                {full.title}
              </h1>
              <p className="text-sm sm:text-base text-[#4A4A4A] leading-relaxed">{full.subtitle}</p>
            </div>
          </div>

          {/* 4-Chapter Interactive Segmented Navigation */}
          <div className="flex flex-wrap items-center gap-1 rounded-lg bg-[#EFECE6] p-1 w-fit max-w-full">
            {[
              {
                id: 'pyramid' as const,
                label: isCantonese ? '01. MAHA 倒轉金字塔' : '01. MAHA Pyramid',
              },
              {
                id: 'matrices' as const,
                label: isCantonese ? '02. 認知進化與熱力表' : '02. IQ & Thermal Tables',
              },
              {
                id: 'ritual' as const,
                label: isCantonese ? '03. 選購鐵律與砂鍋心法' : '03. Buying Rules & Clay Pot',
              },
              {
                id: 'blueprint' as const,
                label: isCantonese ? '04. 24小時清場藍圖' : '04. 24h Clearout Blueprint',
              },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setPremTab(tab.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  premTab === tab.id
                    ? 'bg-white text-[#121212] shadow-sm font-semibold'
                    : 'text-[#4A4A4A] hover:text-[#121212]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {premTab === 'pyramid' && (
            <div className="space-y-5">
              <p className="text-sm text-[#333333] leading-relaxed">{full.pyramidIntro}</p>
              <div className="space-y-4">
                {full.pyramidTiers.map((tier) => (
                  <div
                    key={tier.tier}
                    className="rounded-xl border border-[#121212]/12 bg-[#F7F5F0]/60 p-5 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                      <span className="font-bold text-[#8B0000]">{tier.tier}</span>
                      <span className="text-[#4A4A4A]">{tier.badge}</span>
                    </div>
                    <h3 className="font-display text-lg font-bold text-[#121212]">{tier.title}</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
                      {tier.points.map((pt) => (
                        <div key={pt.label} className="space-y-1">
                          <div className="text-xs font-bold text-[#121212]">{pt.label}</div>
                          <p className="text-xs text-[#4A4A4A] leading-relaxed">{pt.detail}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {premTab === 'matrices' && (
            <div className="space-y-8">
              <div className="space-y-3">
                <h3 className="font-display text-lg font-bold text-[#121212]">
                  {full.cognitiveTitle}
                </h3>
                <div className="overflow-x-auto rounded-xl border border-[#121212]/12">
                  <table className="w-full text-left text-xs sm:text-sm border-collapse">
                    <thead className="bg-[#EFECE6] text-[#121212] font-semibold">
                      <tr>
                        <th className="p-3.5">{isCantonese ? '認知層級' : 'Nutrition IQ Level'}</th>
                        <th className="p-3.5">{isCantonese ? '觀念與習慣' : 'Buying Habit'}</th>
                        <th className="p-3.5">{isCantonese ? '生理邏輯' : 'Biological Logic'}</th>
                        <th className="p-3.5">{isCantonese ? '最終器官下場' : 'Organ Outcome'}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#121212]/10 bg-white">
                      {full.cognitiveRows.map((row) => (
                        <tr key={row.level} className="align-top hover:bg-[#F7F5F0]/60">
                          <td className="p-3.5 font-semibold text-[#8B0000] whitespace-nowrap">
                            {row.level}
                          </td>
                          <td className="p-3.5 text-[#333333]">{row.habit}</td>
                          <td className="p-3.5 text-[#4A4A4A]">{row.logic}</td>
                          <td className="p-3.5 font-medium text-[#121212]">{row.outcome}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="space-y-3">
                <h3 className="font-display text-lg font-bold text-[#121212]">{full.thermalTitle}</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {full.thermalRows.map((tRow) => (
                    <div
                      key={tRow.substance}
                      className="rounded-xl border border-[#121212]/12 bg-[#F7F5F0]/60 p-5 space-y-2"
                    >
                      <div className="font-display text-sm font-bold text-[#121212]">
                        {tRow.substance}
                      </div>
                      <div className="font-mono text-xs font-semibold text-[#8B0000] tabular-nums">
                        {tRow.stability}
                      </div>
                      <p className="text-xs text-[#4A4A4A] leading-relaxed">{tRow.mechanism}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {premTab === 'ritual' && (
            <div className="space-y-8">
              <div className="space-y-3">
                <h3 className="font-display text-lg font-bold text-[#121212]">
                  {full.buyingRulesTitle}
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {full.buyingRules.map((rule) => (
                    <div
                      key={rule.num}
                      className="rounded-xl border border-[#121212]/12 bg-[#F7F5F0]/60 p-4 space-y-1.5"
                    >
                      <div className="font-mono text-xs font-bold text-[#8B0000]">
                        {rule.num}. {isCantonese ? '選購鐵律' : 'Buying Rule'}
                      </div>
                      <h4 className="font-display text-sm font-bold text-[#121212]">
                        {rule.title}
                      </h4>
                      <p className="text-xs text-[#4A4A4A] leading-relaxed">{rule.detail}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <div className="space-y-1">
                  <h3 className="font-display text-lg font-bold text-[#121212]">
                    {full.clayPotTitle}
                  </h3>
                  <p className="text-xs text-[#4A4A4A]">{full.clayPotSubtitle}</p>
                </div>
                <div className="space-y-2">
                  {full.clayPotSteps.map((step) => {
                    const key = `${edition}_${step.num}`;
                    const done = Boolean(checkedSteps[key]);
                    return (
                      <button
                        key={step.num}
                        type="button"
                        onClick={() => toggleCheck(key)}
                        className={`w-full text-left rounded-xl border p-4 flex items-start gap-3 transition-colors cursor-pointer ${
                          done
                            ? 'border-[#047857]/40 bg-[#ECFDF5]/60'
                            : 'border-[#121212]/12 bg-white hover:bg-[#F7F5F0]'
                        }`}
                      >
                        <span
                          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border text-xs ${
                            done
                              ? 'border-[#047857] bg-[#047857] text-white'
                              : 'border-[#121212]/25 bg-white text-transparent'
                          }`}
                        >
                          <Check className="w-3.5 h-3.5" />
                        </span>
                        <div className="space-y-1">
                          <div className="text-xs font-mono font-bold text-[#8B0000]">
                            {step.num} · {step.title}
                          </div>
                          <p className="text-xs sm:text-sm text-[#333333] leading-relaxed">
                            {step.detail}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {premTab === 'blueprint' && (
            <div className="space-y-8">
              <div className="space-y-3">
                <h3 className="font-display text-lg font-bold text-[#121212]">
                  {full.blueprintTitle}
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {full.hourSlots.map((slot) => (
                    <div
                      key={slot.window}
                      className="rounded-xl border border-[#121212]/12 bg-[#F7F5F0]/60 p-5 space-y-2.5"
                    >
                      <div className="font-mono text-xs font-bold text-[#8B0000] tabular-nums">
                        {slot.window}
                      </div>
                      <h4 className="font-display text-base font-bold text-[#121212]">
                        {slot.title}
                      </h4>
                      <ul className="space-y-1.5 text-xs text-[#333333] leading-relaxed">
                        {slot.actions.map((act) => (
                          <li key={act} className="flex items-start gap-2">
                            <span className="text-[#8B0000] shrink-0">•</span>
                            <span>{act}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Customer Ingredient & Document Risk Checker (Dimmed & Disabled) */}
      <div
        aria-disabled="true"
        className="rounded-2xl border border-[#121212]/12 bg-white p-6 space-y-4 opacity-45 grayscale-[35%] pointer-events-none select-none"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono font-bold text-[#8B0000]">
              <FileText className="w-3.5 h-3.5" />
              <span>
                {isCantonese
                  ? '第 17 日隨附筆記與成分風險檢查'
                  : 'Day 17 Reference Notes & Label Risk Checker'}
              </span>
              <span className="text-[#4A4A4A] font-normal">
                · {isCantonese ? '暫時停用・不能使用' : 'Temporarily Disabled'}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-[#4A4A4A]">
              {isCantonese
                ? `現正載入「${docFilename}」· 此功能暫時變暗停用，不能使用。`
                : `Loaded "${docFilename}" · Temporarily dimmed and disabled.`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <label
              aria-disabled="true"
              className="inline-flex items-center gap-2 rounded-lg border border-[#121212]/15 bg-[#F7F5F0] px-4 py-2 text-xs font-semibold text-[#121212] cursor-not-allowed whitespace-nowrap shrink-0"
            >
              <Upload className="w-3.5 h-3.5 text-[#8B0000]" />
              <span>{isCantonese ? '上載文件檢查' : 'Upload Label File'}</span>
              <input
                type="file"
                disabled
                tabIndex={-1}
                accept=".txt,.md,.csv,.html,.htm,.json,.jpg,.jpeg,.png,.webp,.gif,image/jpeg,image/png,image/webp,image/gif"
                onChange={handleFileUpload}
                className="sr-only"
              />
            </label>

            <button
              type="button"
              disabled
              tabIndex={-1}
              onClick={() => setShowDocInspector((prev) => !prev)}
              className="rounded-lg bg-[#121212] px-4 py-2 text-xs font-semibold text-white cursor-not-allowed whitespace-nowrap shrink-0"
            >
              {isCantonese ? '閱覽第 17 日隨附文件' : 'Read Attached Day 17 Notes'}
            </button>
          </div>
        </div>

        <div
          aria-disabled={docDisabled}
          className={`flex flex-wrap items-center gap-2 text-xs font-mono text-[#4A4A4A] transition-opacity ${
            docDisabled ? 'opacity-45 grayscale pointer-events-none select-none' : ''
          }`}
        >
          <ShieldAlert className="w-3.5 h-3.5 text-[#8B0000] shrink-0" />
          <span className="font-semibold text-[#121212]">
            {docDisabled
              ? isCantonese
                ? '成分風險核對：暫時停用・不能使用'
                : 'Additive Check: Temporarily Disabled'
              : isCantonese
              ? `成分風險核對：偵測到 ${upfMatches.length} 項需避開成分`
              : `Additive Check: ${upfMatches.length} flagged ingredient triggers`}
          </span>
          {!docDisabled &&
            upfMatches.slice(0, 6).map((m) => (
              <span key={m.keyword} className="inline-flex items-center gap-1.5">
                <span aria-hidden="true">·</span>
                <span className="text-[#8B0000]">{m.keyword}</span>
              </span>
            ))}
        </div>

        {docError && (
          <div className="rounded-lg border border-[#8B0000]/30 bg-[#FEF2F2] p-3 text-xs text-[#8B0000]">
            {docError}
          </div>
        )}

        {showDocInspector && (
          <div className="space-y-3">
            {docImageUrl && (
              <div className="rounded-xl border border-[#121212]/12 bg-white p-3 flex justify-center">
                <img
                  src={docImageUrl}
                  alt={docFilename}
                  className="max-h-72 w-auto rounded-lg object-contain"
                />
              </div>
            )}

            <div
              aria-disabled={docDisabled}
              className={`rounded-xl border border-[#121212]/12 bg-[#F7F5F0] p-4 max-h-80 overflow-y-auto transition-opacity ${
                docDisabled ? 'opacity-45 grayscale pointer-events-none select-none' : ''
              }`}
            >
              {docLoading ? (
                <div className="text-xs text-[#4A4A4A]">
                  {isCantonese ? '正在安全讀取及掃描內容...' : 'Safely reading and scanning content...'}
                </div>
              ) : docDisabled ? (
                <div className="text-xs font-mono text-[#4A4A4A]">
                  {isCantonese
                    ? '此文字核對檢視區已變暗停用，避免顯示亂碼。'
                    : 'Text checker viewer dimmed and disabled to prevent garbled output.'}
                </div>
              ) : docText ? (
                <pre className="whitespace-pre-wrap font-mono text-xs text-[#121212] leading-relaxed">
                  {docText}
                </pre>
              ) : (
                <div className="text-xs text-[#4A4A4A]">
                  {isCantonese ? '未有可顯示的純文字內容。' : 'No plain-text content available.'}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
