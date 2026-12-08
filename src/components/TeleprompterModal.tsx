import { useEffect, useRef, useState } from 'react';
import {
  Camera,
  Check,
  FlipHorizontal2,
  ListChecks,
  Pause,
  Play,
  RotateCcw,
  ScrollText,
  Type as TypeIcon,
  X,
} from 'lucide-react';
import type { UgcScene } from '../types';

interface TeleprompterModalProps {
  open: boolean;
  onClose: () => void;
  businessName: string;
  hookText: string;
  scenes: UgcScene[];
  durationSec: number;
}

type SpeedPreset = 'slow' | 'medium' | 'fast';
type FontScale = 'sm' | 'md' | 'lg' | 'xl';

const SPEED_PX_PER_SEC: Record<SpeedPreset, number> = {
  slow: 26,
  medium: 48,
  fast: 76,
};

const FONT_SIZE_CLASSES: Record<FontScale, string> = {
  sm: 'text-[20px] leading-[32px]',
  md: 'text-[26px] leading-[40px]',
  lg: 'text-[32px] leading-[48px]',
  xl: 'text-[40px] leading-[56px]',
};

export function TeleprompterModal({
  open,
  onClose,
  businessName,
  hookText,
  scenes,
  durationSec,
}: TeleprompterModalProps) {
  const [activeView, setActiveView] = useState<'both' | 'teleprompter' | 'checklist'>('both');
  const [checkedIds, setCheckedIds] = useState<Record<string, boolean>>({});
  const [isPlaying, setIsPlaying] = useState(false);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [speedValue, setSpeedValue] = useState<number>(48);
  const [fontScale, setFontScale] = useState<FontScale>('md');
  const [mirrored, setMirrored] = useState(false);

  const prompterRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number | null>(null);

  useEffect(() => {
    if (!open) {
      setIsPlaying(false);
      setCountdown(null);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  // 3-2-1 Countdown before scrolling starts
  useEffect(() => {
    if (countdown === null) return;
    if (countdown === 0) {
      setCountdown(null);
      setIsPlaying(true);
      return;
    }
    const timer = window.setTimeout(() => {
      setCountdown((prev) => (prev !== null ? prev - 1 : null));
    }, 900);
    return () => window.clearTimeout(timer);
  }, [countdown]);

  // Smooth requestAnimationFrame teleprompter auto-scroll
  useEffect(() => {
    if (!isPlaying) {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      lastTimeRef.current = null;
      return;
    }

    const tick = (now: number) => {
      if (lastTimeRef.current === null) {
        lastTimeRef.current = now;
      }
      const deltaSec = (now - lastTimeRef.current) / 1000;
      lastTimeRef.current = now;

      const el = prompterRef.current;
      if (el) {
        el.scrollTop += speedValue * deltaSec;
        const maxScroll = el.scrollHeight - el.clientHeight;
        if (el.scrollTop >= maxScroll - 2) {
          setIsPlaying(false);
          return;
        }
      }
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [isPlaying, speedValue]);

  if (!open) return null;

  const handleTogglePlay = () => {
    if (isPlaying) {
      setIsPlaying(false);
      return;
    }
    if (countdown !== null) {
      setCountdown(null);
      return;
    }
    // Start 3-2-1 countdown from top if near bottom
    const el = prompterRef.current;
    if (el && el.scrollTop >= el.scrollHeight - el.clientHeight - 10) {
      el.scrollTop = 0;
    }
    setCountdown(3);
  };

  const handleRestart = () => {
    setIsPlaying(false);
    setCountdown(null);
    if (prompterRef.current) {
      prompterRef.current.scrollTop = 0;
    }
  };

  const toggleChecked = (id: string) => {
    setCheckedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const completedCount = scenes.filter((s) => checkedIds[s.id]).length;
  const activeSpeedPreset: SpeedPreset =
    speedValue <= 34 ? 'slow' : speedValue <= 60 ? 'medium' : 'fast';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#0F172A]/60 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="teleprompter-modal-title"
    >
      <div className="w-full max-w-6xl max-h-[92vh] bg-[#FFFFFF] border border-[#E2E8F0] rounded-2xl shadow-xl flex flex-col overflow-hidden">
        {/* Modal Header */}
        <header className="px-6 py-4 border-b border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3 shrink-0 bg-[#FFFFFF]">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[#EEF2FF] text-[#4F46E5] flex items-center justify-center shrink-0">
              <Camera className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2
                id="teleprompter-modal-title"
                className="text-[16px] font-semibold text-[#0F172A] truncate"
              >
                Teleprompter &amp; Smartphone Shoot Guide
              </h2>
              <p className="text-[12px] text-[#475569] truncate">
                {businessName} · {durationSec}s Vertical 9:16 Shoot Plan
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Layout Mode Switcher */}
            <div className="hidden sm:inline-flex items-center p-1 rounded-xl bg-[#F1F5F9] border border-[#E2E8F0] gap-1">
              <button
                type="button"
                onClick={() => setActiveView('both')}
                className={`px-3 py-1 rounded-lg text-[12px] font-semibold transition-colors cursor-pointer ${
                  activeView === 'both'
                    ? 'bg-[#FFFFFF] text-[#4F46E5] border border-[#E2E8F0]'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                Split View
              </button>
              <button
                type="button"
                onClick={() => setActiveView('teleprompter')}
                className={`px-3 py-1 rounded-lg text-[12px] font-semibold transition-colors cursor-pointer ${
                  activeView === 'teleprompter'
                    ? 'bg-[#FFFFFF] text-[#4F46E5] border border-[#E2E8F0]'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                Teleprompter Only
              </button>
              <button
                type="button"
                onClick={() => setActiveView('checklist')}
                className={`px-3 py-1 rounded-lg text-[12px] font-semibold transition-colors cursor-pointer ${
                  activeView === 'checklist'
                    ? 'bg-[#FFFFFF] text-[#4F46E5] border border-[#E2E8F0]'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                Shot Checklist
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close teleprompter modal"
              className="p-2 rounded-lg border border-[#E2E8F0] text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F172A] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-[#F8FAFC]">
          <div className="grid grid-cols-12 gap-5 items-stretch">
            {/* Shot-by-Shot Camera Angle Checklist */}
            {activeView !== 'teleprompter' && (
              <section
                className={`${
                  activeView === 'both' ? 'col-span-12 lg:col-span-5' : 'col-span-12'
                } bg-[#FFFFFF] border border-[#E2E8F0] rounded-2xl p-5 flex flex-col gap-4`}
              >
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#E2E8F0]">
                  <div className="flex items-center gap-2">
                    <ListChecks className="w-4 h-4 text-[#4F46E5]" />
                    <h3 className="text-[14px] font-semibold text-[#0F172A]">
                      Shot-by-Shot Camera Checklist
                    </h3>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#ECFDF5] text-[#065F46] font-mono text-[11px] font-semibold tabular-nums">
                    {completedCount}/{scenes.length} shot
                  </span>
                </div>

                <div className="flex flex-col gap-3">
                  {scenes.map((scene, idx) => {
                    const isDone = Boolean(checkedIds[scene.id]);
                    return (
                      <button
                        key={scene.id}
                        type="button"
                        onClick={() => toggleChecked(scene.id)}
                        className={`w-full text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                          isDone
                            ? 'bg-[#ECFDF5]/60 border-[#10B981]/40'
                            : 'bg-[#F8FAFC] border-[#E2E8F0] hover:border-[#4F46E5]'
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <span
                            className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 mt-0.5 ${
                              isDone
                                ? 'bg-[#10B981] border-[#10B981] text-white'
                                : 'bg-[#FFFFFF] border-[#CBD5E1]'
                            }`}
                          >
                            {isDone && <Check className="w-3.5 h-3.5" />}
                          </span>
                          <div className="flex-1 min-w-0 flex flex-col gap-1.5">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[13px] font-semibold text-[#0F172A]">
                                Shot {idx + 1} · {scene.title}
                              </span>
                              <span className="px-2 py-0.5 rounded-md bg-[#EEF2FF] text-[#4F46E5] font-mono text-[11px] font-semibold tabular-nums shrink-0">
                                {scene.timeRange}
                              </span>
                            </div>
                            <p className="text-[12px] font-medium text-[#047857] bg-[#ECFDF5] px-2.5 py-1.5 rounded-lg">
                              Angle: {scene.cameraAngle}
                            </p>
                            <p className="text-[12px] text-[#475569] leading-[18px]">
                              <strong className="text-[#0F172A]">Say:</strong>{' '}
                              {idx === 0 ? hookText : scene.spokenLine}
                            </p>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>
            )}

            {/* Interactive Auto-Scrolling Teleprompter */}
            {activeView !== 'checklist' && (
              <section
                className={`${
                  activeView === 'both' ? 'col-span-12 lg:col-span-7' : 'col-span-12'
                } bg-[#FFFFFF] border border-[#E2E8F0] rounded-2xl p-5 flex flex-col gap-4`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E2E8F0]">
                  <div className="flex items-center gap-2">
                    <ScrollText className="w-4 h-4 text-[#4F46E5]" />
                    <h3 className="text-[14px] font-semibold text-[#0F172A]">
                      Auto-Scrolling Teleprompter
                    </h3>
                  </div>

                  {/* Font Size Toggle & Mirror */}
                  <div className="flex items-center gap-2">
                    <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#F1F5F9] border border-[#E2E8F0]">
                      <TypeIcon className="w-3.5 h-3.5 text-[#64748B] ml-1.5 mr-0.5" />
                      {(['sm', 'md', 'lg', 'xl'] as FontScale[]).map((sz) => (
                        <button
                          key={sz}
                          type="button"
                          onClick={() => setFontScale(sz)}
                          className={`px-2 py-0.5 rounded-md text-[11px] font-semibold uppercase cursor-pointer ${
                            fontScale === sz
                              ? 'bg-[#FFFFFF] text-[#4F46E5] border border-[#E2E8F0]'
                              : 'text-[#475569] hover:text-[#0F172A]'
                          }`}
                        >
                          {sz}
                        </button>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => setMirrored((m) => !m)}
                      title="Mirror text for beam-splitter glass"
                      className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-[12px] font-semibold cursor-pointer ${
                        mirrored
                          ? 'bg-[#EEF2FF] border-[#4F46E5] text-[#4F46E5]'
                          : 'bg-[#FFFFFF] border-[#E2E8F0] text-[#475569] hover:text-[#0F172A]'
                      }`}
                    >
                      <FlipHorizontal2 className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Mirror</span>
                    </button>
                  </div>
                </div>

                {/* High-Contrast Teleprompter Viewport */}
                <div className="relative rounded-2xl bg-[#0F172A] border border-[#1E293B] overflow-hidden h-[360px] sm:h-[400px]">
                  {/* Eye-line guide bar */}
                  <div
                    className="pointer-events-none absolute inset-x-0 top-[34%] h-14 border-y border-[#4F46E5]/60 bg-[#4F46E5]/10 z-10 flex items-center justify-between px-3"
                    aria-hidden="true"
                  >
                    <span className="w-2 h-2 rounded-full bg-[#4F46E5]" />
                    <span className="w-2 h-2 rounded-full bg-[#4F46E5]" />
                  </div>

                  {/* 3-2-1 Countdown Overlay */}
                  {countdown !== null && (
                    <div className="absolute inset-0 z-20 bg-[#0F172A]/85 flex flex-col items-center justify-center gap-2">
                      <span className="text-[12px] font-semibold uppercase tracking-wider text-[#94A3B8]">
                        Look at camera lens
                      </span>
                      <span className="text-[76px] font-bold font-mono text-[#10B981] tabular-nums leading-none">
                        {countdown}
                      </span>
                    </div>
                  )}

                  {/* Scrolling Script Content */}
                  <div
                    ref={prompterRef}
                    className={`h-full overflow-y-auto px-6 sm:px-10 py-32 text-white font-semibold tracking-[-0.01em] scroll-auto ${
                      FONT_SIZE_CLASSES[fontScale]
                    } ${mirrored ? 'scale-x-[-1]' : ''}`}
                  >
                    <div className="flex flex-col gap-10 max-w-2xl mx-auto">
                      <div className="flex flex-col gap-2">
                        <span className="text-[12px] font-mono font-semibold text-[#10B981] tracking-wider uppercase">
                          [0:00–0:03 • OPENING HOOK — HIGH ENERGY]
                        </span>
                        <p>{hookText}</p>
                      </div>

                      {scenes.map((scene, idx) => (
                        <div key={scene.id} className="flex flex-col gap-2">
                          <span className="text-[12px] font-mono font-semibold text-[#F59E0B] tracking-wider uppercase">
                            [{scene.timeRange} • {scene.title} • {scene.cameraAngle}]
                          </span>
                          <p>{idx === 0 ? scene.spokenLine : scene.spokenLine}</p>
                        </div>
                      ))}

                      <div className="pt-8 pb-24 text-center text-[14px] font-mono text-[#94A3B8]">
                        — END OF TAKE ({durationSec}s) —
                      </div>
                    </div>
                  </div>
                </div>

                {/* Controls Bar: Play/Pause, Restart, Speed Presets + Slider */}
                <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleTogglePlay}
                      className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#4F46E5] hover:bg-[#4338CA] text-white text-[13px] font-semibold transition-colors cursor-pointer"
                    >
                      {isPlaying ? (
                        <>
                          <Pause className="w-4 h-4" />
                          <span>Pause Scroll</span>
                        </>
                      ) : countdown !== null ? (
                        <>
                          <X className="w-4 h-4" />
                          <span>Cancel ({countdown})</span>
                        </>
                      ) : (
                        <>
                          <Play className="w-4 h-4" />
                          <span>Start (3-2-1)</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={handleRestart}
                      className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-lg bg-[#FFFFFF] border border-[#E2E8F0] hover:bg-[#F8FAFC] text-[#0F172A] text-[13px] font-semibold transition-colors cursor-pointer"
                    >
                      <RotateCcw className="w-4 h-4 text-[#64748B]" />
                      <span>Reset</span>
                    </button>
                  </div>

                  {/* Speed Controls */}
                  <div className="flex flex-wrap items-center gap-3">
                    <div className="inline-flex items-center p-1 rounded-lg bg-[#F1F5F9] border border-[#E2E8F0] gap-1">
                      {(['slow', 'medium', 'fast'] as SpeedPreset[]).map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => setSpeedValue(SPEED_PX_PER_SEC[preset])}
                          className={`px-2.5 py-1 rounded-md text-[12px] font-semibold capitalize cursor-pointer ${
                            activeSpeedPreset === preset
                              ? 'bg-[#FFFFFF] text-[#4F46E5] border border-[#E2E8F0]'
                              : 'text-[#475569] hover:text-[#0F172A]'
                          }`}
                        >
                          {preset}
                        </button>
                      ))}
                    </div>

                    <div className="flex items-center gap-2">
                      <input
                        type="range"
                        aria-label="Teleprompter scroll speed"
                        min={18}
                        max={95}
                        value={speedValue}
                        onChange={(e) => setSpeedValue(Number(e.target.value))}
                        className="w-24 accent-[#4F46E5] cursor-pointer"
                      />
                      <span className="text-[11px] font-mono font-medium text-[#475569] tabular-nums w-12">
                        {speedValue}px/s
                      </span>
                    </div>
                  </div>
                </div>
              </section>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
