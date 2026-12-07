import { useState } from 'react';
import { ArrowUpRight, Check, Copy, Terminal } from 'lucide-react';
import { Locale } from '../data/df16v2Data';

interface DioramaGuideSectionProps {
  locale: Locale;
}

const INSTALL_COMMANDS = [
  {
    id: 'npx',
    label: { en: 'One-off install (no package.json edit)', zh: '單次安裝（不修改 package.json）' },
    cmd: 'npx --yes @sloemo/diorama ./diorama',
  },
  {
    id: 'npm',
    label: { en: 'Project install + verify', zh: '專案安裝並驗證版本' },
    cmd: 'npm i @sloemo/diorama && npx diorama ./diorama && npx diorama --version',
  },
];

const USAGE_STEPS = [
  {
    num: '01',
    title: {
      en: 'Pick a Render Preset & Source Assets',
      zh: '選擇渲染風格與模型來源',
    },
    detail: {
      en: 'Read ./diorama/SKILL.md and pick Classic Pixel Art, Stroked Toon, or Pixel + Stroke, then copy helper modules from ./diorama/templates/.',
      zh: '閱讀 ./diorama/SKILL.md，選定像素、描邊卡通或混合風格，並由 ./diorama/templates/ 複製所需模組。',
    },
  },
  {
    num: '02',
    title: {
      en: 'Write Deterministic Beats as a Function of t',
      zh: '以時間 t 編寫純函數分鏡節拍',
    },
    detail: {
      en: 'Author your timeline (like 0.0s to 15.0s) using keyed scalar curves from stage.js so every frame scrubs and freezes without drift.',
      zh: '參照 stage.js 設計 0.0s 至 15.0s 時間軸，令每一格動畫都可以精準拖曳重現，毫無誤差。',
    },
  },
  {
    num: '03',
    title: {
      en: 'Ground Models on a Diorama Plinth',
      zh: '將組件穩固對齊展示底座',
    },
    detail: {
      en: 'Pivot every actor and prop at bottom-center on a shared travertine datum slab with resettable 3/4 framing and free OrbitControls.',
      zh: '所有物件以底部中心為支點貼齊岩石底座，並保留三點透視重置鏡頭與自由旋轉檢查。',
    },
  },
  {
    num: '04',
    title: {
      en: 'Add Flow Primitives & Run Verification',
      zh: '加入流向箭頭並執行驗證',
    },
    detail: {
      en: 'Use flow-primitives.js for opaque, depth-tested motion arrows along delivery paths and validate builds before shipping.',
      zh: '套用 flow-primitives.js 的實心深度測試箭頭標示物流軌跡，並於發佈前完成編譯與檢查。',
    },
  },
];

export function DioramaGuideSection({ locale }: DioramaGuideSectionProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
    } catch {
      // Clipboard blocked in non-HTTPS contexts
    }
  };

  return (
    <section id="diorama-guide" className="border-t border-[#121212]/12 pt-12 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2 max-w-2xl">
          <div className="text-xs font-mono font-bold text-[#8B0000]">
            {locale === 'en'
              ? 'Installed in ./diorama · @sloemo/diorama v1.2.1 (Playbook v5.7.0 · 104 Files)'
              : '已安裝至 ./diorama · @sloemo/diorama v1.2.1（手冊 v5.7.0 · 共 104 個檔案）'}
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#121212] text-balance">
            {locale === 'en'
              ? 'Diorama Playbook: Install & How to Use'
              : 'Diorama 3D 微縮場景手冊：安裝與使用步驟'}
          </h2>
          <p className="text-sm sm:text-base text-[#4A4A4A] leading-relaxed">
            {locale === 'en'
              ? 'This project has @sloemo/diorama installed locally in ./diorama and powers the travertine slab plinth, deterministic 15s beat curve, and depth-tested flow arrows in the Three.js scene above.'
              : '本專案已將 @sloemo/diorama 完整安裝於 ./diorama 資料夾，上方 15 秒 Three.js 動畫亦直接採用其底座設計、時間軸節拍結構同流向箭頭規範。'}
          </p>
        </div>

        <a
          href="https://github.com/sloemo01/diorama.git"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 self-start md:self-auto text-sm font-semibold text-[#8B0000] underline underline-offset-4 hover:text-[#121212] transition-colors whitespace-nowrap shrink-0"
        >
          <span>sloemo01/diorama.git</span>
          <ArrowUpRight className="w-4 h-4" />
        </a>
      </div>

      {/* Install Command Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {INSTALL_COMMANDS.map((item) => (
          <div
            key={item.id}
            className="rounded-xl border border-[#121212]/12 bg-white p-5 space-y-3"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 text-xs font-medium text-[#4A4A4A]">
                <Terminal className="w-3.5 h-3.5 text-[#8B0000]" />
                <span>{item.label[locale]}</span>
              </span>
              <button
                type="button"
                onClick={() => void handleCopy(item.id, item.cmd)}
                className="inline-flex items-center gap-1.5 rounded-md border border-[#121212]/12 bg-[#F7F5F0] px-2.5 py-1 text-xs font-medium text-[#121212] hover:bg-[#EFECE6] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                {copiedId === item.id ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#047857]" />
                    <span>{locale === 'en' ? 'Copied' : '已複製'}</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>{locale === 'en' ? 'Copy' : '複製'}</span>
                  </>
                )}
              </button>
            </div>
            <pre className="overflow-x-auto rounded-lg bg-[#18181B] px-4 py-3 font-mono text-xs text-[#F7F5F0]">
              <code>{item.cmd}</code>
            </pre>
          </div>
        ))}
      </div>

      {/* 4-Step Usage Workflow */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {USAGE_STEPS.map((step) => (
          <div
            key={step.num}
            className="rounded-xl border border-[#121212]/12 bg-white p-5 space-y-2"
          >
            <div className="font-mono text-xs font-bold text-[#8B0000]">
              {step.num}. {locale === 'en' ? 'Workflow' : '步驟'}
            </div>
            <h3 className="font-display text-base font-bold text-[#121212]">
              {step.title[locale]}
            </h3>
            <p className="text-xs sm:text-sm text-[#4A4A4A] leading-relaxed">
              {step.detail[locale]}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
