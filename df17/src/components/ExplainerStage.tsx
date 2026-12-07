import { useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Compass,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { EXPLAINER_DURATION_SEC, Locale, TIMELINE_ACTS } from '../data/df16v2Data';
import { ExplainerEngine } from '../three/ExplainerEngine';

interface ExplainerStageProps {
  locale: Locale;
}

export function ExplainerStage({ locale }: ExplainerStageProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<ExplainerEngine | null>(null);

  const [currentTime, setCurrentTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [autoCam, setAutoCam] = useState(true);
  const [audioEnabled, setAudioEnabled] = useState(false);
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [contextLost, setContextLost] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const engine = new ExplainerEngine(container, {
      onTimeUpdate: (t) => setCurrentTime(t),
      onAutoCamChange: (auto) => setAutoCam(auto),
      onContextLost: (lost) => setContextLost(lost),
    });
    engineRef.current = engine;

    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      if (e.key === 'h' || e.key === 'H') {
        setDockCollapsed((prev) => !prev);
      } else if (e.code === 'Space') {
        e.preventDefault();
        setIsPlaying((prev) => {
          const next = !prev;
          engineRef.current?.setPlaying(next);
          return next;
        });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const currentAct =
    TIMELINE_ACTS.find((act) => currentTime >= act.startSec && currentTime < act.endSec) ??
    TIMELINE_ACTS[TIMELINE_ACTS.length - 1];

  const togglePlay = () => {
    const next = !isPlaying;
    setIsPlaying(next);
    engineRef.current?.setPlaying(next);
  };

  const handleReplay = () => {
    setCurrentTime(0);
    setIsPlaying(true);
    engineRef.current?.setTime(0);
    engineRef.current?.setPlaying(true);
    engineRef.current?.setAutoCamera(true);
  };

  const handleScrub = (nextSec: number) => {
    setCurrentTime(nextSec);
    engineRef.current?.setTime(nextSec);
  };

  const handleJumpAct = (startSec: number) => {
    setCurrentTime(startSec);
    setIsPlaying(true);
    engineRef.current?.setTime(startSec);
    engineRef.current?.setPlaying(true);
    engineRef.current?.setAutoCamera(true);
  };

  const handleSpeedChange = (nextSpeed: number) => {
    setSpeed(nextSpeed);
    engineRef.current?.setSpeed(nextSpeed);
  };

  const toggleAudio = () => {
    const next = !audioEnabled;
    setAudioEnabled(next);
    engineRef.current?.setAudioEnabled(next);
  };

  const resumeTour = () => {
    engineRef.current?.setAutoCamera(true);
  };

  return (
    <div className="relative w-full h-[520px] sm:h-[600px] lg:h-[650px] overflow-hidden rounded-2xl border border-[#121212]/15 bg-[#EDE8DE] shadow-sm select-none">
      {/* Dedicated WebGL Canvas Container */}
      <div
        ref={mountRef}
        className="w-full h-full cursor-grab active:cursor-grabbing"
        aria-label="15-second 3D package journey from warehouse to doorstep and mind-set"
      />

      {/* WebGL Context Lost Fallback */}
      {contextLost && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-[#F7F5F0] p-6 text-center">
          <div className="max-w-md border border-[#121212]/20 bg-white rounded-xl p-6 space-y-2">
            <div className="font-mono text-xs font-bold text-[#8B0000]">
              WEBGL CONTEXT PAUSED
            </div>
            <p className="text-sm text-[#4A4A4A]">
              {locale === 'en'
                ? 'Graphics context interrupted. Reload or scroll down to inspect the DF16V2 audit and hyperlinks.'
                : '圖像渲染暫時中斷，請重新整理頁面或向下瀏覽 DF16V2 拆解與所有連結。'}
            </p>
          </div>
        </div>
      )}

      {/* Top-Left Minimal Act Readout (Solid high-opacity paper surface, no backdrop-blur) */}
      <div className="pointer-events-none absolute top-4 left-4 right-4 sm:right-auto sm:max-w-md z-10">
        <div className="pointer-events-auto rounded-xl border border-[#121212]/15 bg-[#F7F5F0]/95 px-4 py-3 shadow-sm">
          <div className="flex items-center justify-between gap-4 text-xs font-mono text-[#4A4A4A]">
            <span className="font-bold text-[#8B0000]">{currentAct.telemetryTag[locale]}</span>
            <span className="tabular-nums font-bold text-[#121212]">
              {currentTime.toFixed(1)}s / {EXPLAINER_DURATION_SEC.toFixed(1)}s
            </span>
          </div>
          <div className="mt-1 font-display text-base sm:text-lg font-bold tracking-tight text-[#121212] leading-snug">
            {currentAct.title[locale]}
          </div>
          <p className="mt-1 text-xs sm:text-sm text-[#4A4A4A] leading-relaxed">
            {currentAct.caption[locale]}
          </p>
        </div>
      </div>

      {/* Collapsible Bottom Control Dock (100% Unobstructed Center Viewport) */}
      <div
        className={`absolute left-1/2 bottom-5 -translate-x-1/2 z-20 w-[min(920px,94vw)] transition-transform duration-300 ease-out ${
          dockCollapsed ? 'translate-y-[calc(100%+12px)]' : 'translate-y-0'
        }`}
      >
        {/* Collapse / Expand Handle */}
        <div className="flex justify-center mb-2">
          <button
            type="button"
            onClick={() => setDockCollapsed((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#121212]/15 bg-[#F7F5F0]/95 px-3 py-1.5 text-xs font-medium text-[#121212] shadow-sm hover:bg-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            aria-expanded={!dockCollapsed}
          >
            {dockCollapsed ? (
              <>
                <ChevronUp className="w-3.5 h-3.5" />
                <span>{locale === 'en' ? 'Show Controls (H)' : '展開控制台 (H)'}</span>
              </>
            ) : (
              <>
                <ChevronDown className="w-3.5 h-3.5" />
                <span>{locale === 'en' ? 'Hide Controls (H)' : '收起控制台 (H)'}</span>
              </>
            )}
          </button>
        </div>

        {/* Unified Horizontal Control Bar */}
        <div className="rounded-xl border border-[#121212]/15 bg-[#F7F5F0]/95 p-3 sm:px-4 sm:py-3 shadow-md space-y-2.5">
          {/* Row 1: Scrubber & 4 Act Jumps */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={togglePlay}
                className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-[#8B0000] text-white hover:bg-[#700000] transition-colors cursor-pointer shrink-0"
                aria-label={isPlaying ? 'Pause animation' : 'Play animation'}
              >
                {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              </button>
              <button
                type="button"
                onClick={handleReplay}
                className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[#121212]/15 bg-white text-[#121212] hover:bg-[#EFECE6] transition-colors cursor-pointer shrink-0"
                aria-label="Replay 15-second explainer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 flex items-center gap-3">
              <input
                type="range"
                min={0}
                max={EXPLAINER_DURATION_SEC}
                step={0.05}
                value={currentTime}
                onChange={(e) => handleScrub(parseFloat(e.target.value))}
                className="w-full accent-[#8B0000] cursor-pointer h-2"
                aria-label="15-second explainer timeline scrubber"
              />
            </div>

            <div className="font-mono text-xs font-bold tabular-nums text-[#121212] whitespace-nowrap shrink-0">
              {currentTime.toFixed(1)}s / 15.0s
            </div>
          </div>

          {/* Row 2: Act Tabs + Speed + Camera + Audio */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-[#121212]/10">
            <div className="flex items-center gap-1 bg-[#EFECE6] p-1 rounded-lg overflow-x-auto max-w-full">
              {TIMELINE_ACTS.map((act) => {
                const active = act.id === currentAct.id;
                const shortLabel =
                  locale === 'en'
                    ? `${act.indexLabel}. ${act.id.charAt(0).toUpperCase() + act.id.slice(1)}`
                    : `${act.indexLabel}. ${
                        act.id === 'warehouse'
                          ? '倉儲'
                          : act.id === 'dispatch'
                          ? '配送'
                          : act.id === 'doorstep'
                          ? '門前'
                          : '覺察'
                      }`;
                return (
                  <button
                    key={act.id}
                    type="button"
                    onClick={() => handleJumpAct(act.startSec)}
                    className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-white text-[#8B0000] font-semibold shadow-sm'
                        : 'text-[#4A4A4A] hover:text-[#121212]'
                    }`}
                  >
                    {shortLabel}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {/* Speed Selector */}
              <div className="flex items-center gap-0.5 bg-[#EFECE6] p-1 rounded-lg">
                {[0.5, 1, 1.5].map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => handleSpeedChange(s)}
                    className={`px-2 py-1 text-xs font-mono tabular-nums rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      speed === s
                        ? 'bg-white text-[#121212] font-bold shadow-sm'
                        : 'text-[#4A4A4A] hover:text-[#121212]'
                    }`}
                  >
                    {s}x
                  </button>
                ))}
              </div>

              {/* Camera Mode & Diorama Overview Buttons */}
              <button
                type="button"
                onClick={() => engineRef.current?.focusDioramaOverview()}
                className="px-2.5 py-1.5 text-xs font-medium rounded-lg border border-[#121212]/15 bg-white text-[#121212] hover:bg-[#EFECE6] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {locale === 'en' ? '3/4 Slab' : '全景模型'}
              </button>

              <button
                type="button"
                onClick={resumeTour}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  autoCam
                    ? 'border-[#121212]/15 bg-white text-[#121212]'
                    : 'border-[#8B0000] bg-[#8B0000] text-white'
                }`}
              >
                <Compass className="w-3.5 h-3.5" />
                <span>
                  {autoCam
                    ? locale === 'en'
                      ? 'Auto Tour'
                      : '自動導覽'
                    : locale === 'en'
                    ? 'Resume Tour'
                    : '恢復鏡頭'}
                </span>
              </button>

              {/* Procedural Sound Toggle */}
              <button
                type="button"
                onClick={toggleAudio}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-[#121212]/15 bg-white text-[#121212] hover:bg-[#EFECE6] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                aria-pressed={audioEnabled}
              >
                {audioEnabled ? (
                  <Volume2 className="w-3.5 h-3.5 text-[#8B0000]" />
                ) : (
                  <VolumeX className="w-3.5 h-3.5 text-[#4A4A4A]" />
                )}
                <span>
                  {audioEnabled
                    ? locale === 'en'
                      ? 'Sound On'
                      : '音效開'
                    : locale === 'en'
                    ? 'Sound Off'
                    : '音效關'}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
