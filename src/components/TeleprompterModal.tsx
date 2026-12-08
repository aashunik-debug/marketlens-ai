import { memo, useCallback, useEffect, useRef, useState } from 'react';
import {
  Camera,
  FlipHorizontal2,
  ScrollText,
  Type as TypeIcon,
  X,
} from 'lucide-react';
import type { UgcScene } from '../types';
import { TeleprompterShotChecklist } from './ugc/TeleprompterShotChecklist';
import { TeleprompterControlsBar } from './ugc/TeleprompterControlsBar';

interface TeleprompterModalProps {
  open: boolean;
  onClose: () => void;
  businessName: string;
  hookText: string;
  scenes: UgcScene[];
  durationSec: number;
}

type FontScale = 'sm' | 'md' | 'lg' | 'xl';

const FONT_SIZE_CLASSES: Record<FontScale, string> = {
  sm: 'text-[20px] leading-[32px]',
  md: 'text-[26px] leading-[40px]',
  lg: 'text-[32px] leading-[48px]',
  xl: 'text-[40px] leading-[56px]',
};

export const TeleprompterModal = memo(function TeleprompterModal({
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
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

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

  useEffect(() => {
    if (!isPlaying) {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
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
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [isPlaying, speedValue]);

  const handleTogglePlay = useCallback(() => {
    if (isPlaying) {
      setIsPlaying(false);
      return;
    }
    if (countdown !== null) {
      setCountdown(null);
      return;
    }
    const el = prompterRef.current;
    if (el && el.scrollTop >= el.scrollHeight - el.clientHeight - 10) {
      el.scrollTop = 0;
    }
    setCountdown(3);
  }, [isPlaying, countdown]);

  const handleRestart = useCallback(() => {
    setIsPlaying(false);
    setCountdown(null);
    if (prompterRef.current) {
      prompterRef.current.scrollTop = 0;
    }
  }, []);

  const toggleChecked = useCallback((id: string) => {
    setCheckedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  }, []);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#0F172A]/60 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="teleprompter-modal-title"
    >
      <div className="w-full max-w-6xl max-h-[92vh] bg-[#FFFFFF] border border-[#E2E8F0] rounded-2xl shadow-xl flex flex-col overflow-hidden">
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
            <div className="hidden sm:inline-flex items-center p-1 rounded-xl bg-[#F1F5F9] border border-[#E2E8F0] gap-1">
              {(
                [
                  ['both', 'Split View'],
                  ['teleprompter', 'Teleprompter Only'],
                  ['checklist', 'Shot Checklist'],
                ] as const
              ).map(([viewKey, label]) => (
                <button
                  key={viewKey}
                  type="button"
                  onClick={() => setActiveView(viewKey)}
                  className={`px-3 py-1 rounded-lg text-[12px] font-semibold transition-colors cursor-pointer ${
                    activeView === viewKey
                      ? 'bg-[#FFFFFF] text-[#4F46E5] border border-[#E2E8F0]'
                      : 'text-[#475569] hover:text-[#0F172A]'
                  }`}
                >
                  {label}
                </button>
              ))}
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

        <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-[#F8FAFC]">
          <div className="grid grid-cols-12 gap-5 items-stretch">
            {activeView !== 'teleprompter' && (
              <TeleprompterShotChecklist
                scenes={scenes}
                hookText={hookText}
                checkedIds={checkedIds}
                fullWidth={activeView === 'checklist'}
                onToggleChecked={toggleChecked}
              />
            )}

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

                <div className="relative rounded-2xl bg-[#0F172A] border border-[#1E293B] overflow-hidden h-[360px] sm:h-[400px]">
                  <div
                    className="pointer-events-none absolute inset-x-0 top-[34%] h-14 border-y border-[#4F46E5]/60 bg-[#4F46E5]/10 z-10 flex items-center justify-between px-3"
                    aria-hidden="true"
                  >
                    <span className="w-2 h-2 rounded-full bg-[#4F46E5]" />
                    <span className="w-2 h-2 rounded-full bg-[#4F46E5]" />
                  </div>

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

                      {scenes.map((scene) => (
                        <div key={scene.id} className="flex flex-col gap-2">
                          <span className="text-[12px] font-mono font-semibold text-[#F59E0B] tracking-wider uppercase">
                            [{scene.timeRange} • {scene.title} • {scene.cameraAngle}]
                          </span>
                          <p>{scene.spokenLine}</p>
                        </div>
                      ))}

                      <div className="pt-8 pb-24 text-center text-[14px] font-mono text-[#94A3B8]">
                        — END OF TAKE ({durationSec}s) —
                      </div>
                    </div>
                  </div>
                </div>

                <TeleprompterControlsBar
                  isPlaying={isPlaying}
                  countdown={countdown}
                  speedValue={speedValue}
                  onTogglePlay={handleTogglePlay}
                  onRestart={handleRestart}
                  onChangeSpeed={setSpeedValue}
                />
              </section>
            )}
          </div>
        </div>
      </div>
    </div>
  );
});
