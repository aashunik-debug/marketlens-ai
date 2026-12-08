import { memo } from 'react';
import type { RefObject } from 'react';
import {
  AlertTriangle,
  Check,
  Download,
  Film,
  Loader2,
  Pause,
  Play,
  RotateCcw,
  ScrollText,
  Split,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type {
  ImageFramingMode,
  ReelDuration,
  RenderedVideoArtifact,
  UgcHook,
} from '../../types';
import { REEL_FPS, REEL_HEIGHT, REEL_WIDTH } from '../../utils/videoRenderer';

const FRAMING_MODES: Array<{ id: ImageFramingMode; label: string }> = [
  { id: 'auto', label: 'Auto Smart Fit' },
  { id: 'fill', label: 'Fill Frame' },
  { id: 'fit-blur', label: 'Fit + Blur' },
];

interface UgcPreviewPhoneProps {
  previewCanvasRef: RefObject<HTMLCanvasElement | null>;
  duration: ReelDuration;
  framingMode: ImageFramingMode;
  onChangeFramingMode: (mode: ImageFramingMode) => void;
  isPreviewPlaying: boolean;
  onTogglePlay: () => void;
  onRestartPreview: () => void;
  previewTime: number;
  onScrubTime: (sec: number) => void;
  speechSupported: boolean;
  voiceoverEnabled: boolean;
  onToggleVoiceover: () => void;
  isRenderingA: boolean;
  renderProgressA: number;
  renderedA: RenderedVideoArtifact | null;
  onRenderPrimaryVideo: () => void;
  onOpenTeleprompter: () => void;
  abPickerOpen: boolean;
  onToggleAbPicker: () => void;
  alternativeHooks: UgcHook[];
  variantBHookId: string;
  onSelectVariantBHook: (hookId: string) => void;
  isRenderingB: boolean;
  renderProgressB: number;
  renderedB: RenderedVideoArtifact | null;
  onRenderVariantB: () => void;
  renderError: string | null;
  onDownloadArtifact: (url: string, fileName: string) => void;
}

export const UgcPreviewPhone = memo(function UgcPreviewPhone({
  previewCanvasRef,
  duration,
  framingMode,
  onChangeFramingMode,
  isPreviewPlaying,
  onTogglePlay,
  onRestartPreview,
  previewTime,
  onScrubTime,
  speechSupported,
  voiceoverEnabled,
  onToggleVoiceover,
  isRenderingA,
  renderProgressA,
  renderedA,
  onRenderPrimaryVideo,
  onOpenTeleprompter,
  abPickerOpen,
  onToggleAbPicker,
  alternativeHooks,
  variantBHookId,
  onSelectVariantBHook,
  isRenderingB,
  renderProgressB,
  renderedB,
  onRenderVariantB,
  renderError,
  onDownloadArtifact,
}: UgcPreviewPhoneProps) {
  return (
    <aside className="col-span-12 lg:col-span-5 lg:sticky lg:top-20 flex flex-col items-center gap-4">
      <div className="w-full max-w-[360px] bg-[#FFFFFF] border border-[#E2E8F0] rounded-2xl p-4 shadow-[0_1px_3px_rgba(15,23,42,0.05)] flex flex-col gap-3.5">
        {/* Live 9:16 Canvas Frame */}
        <div className="relative w-full aspect-[9/16] rounded-xl overflow-hidden bg-[#0F172A] border border-[#E2E8F0]">
          <canvas
            ref={previewCanvasRef}
            width={REEL_WIDTH}
            height={REEL_HEIGHT}
            className="aspect-[9/16] w-full object-contain block"
          />

          {!isPreviewPlaying && !isRenderingA && !isRenderingB && (
            <button
              type="button"
              onClick={onTogglePlay}
              aria-label="Play live reel preview"
              className="absolute inset-0 flex items-center justify-center bg-[#0F172A]/15 hover:bg-[#0F172A]/25 transition-colors cursor-pointer group"
            >
              <span className="w-14 h-14 rounded-full bg-[#FFFFFF]/95 text-[#4F46E5] shadow-md flex items-center justify-center group-hover:scale-105 transition-transform">
                <Play className="w-6 h-6 ml-0.5 fill-current" />
              </span>
            </button>
          )}
        </div>

        {/* Compact 3-Option Image Framing Toggle */}
        <div
          role="radiogroup"
          aria-label="Image framing mode"
          className="grid grid-cols-3 p-1 rounded-xl bg-[#F1F5F9] border border-[#E2E8F0] gap-1"
        >
          {FRAMING_MODES.map((opt) => {
            const active = framingMode === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => onChangeFramingMode(opt.id)}
                className={`py-1.5 px-2 rounded-lg text-[11px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-[#FFFFFF] text-[#4F46E5] border border-[#E2E8F0] shadow-[0_1px_2px_rgba(15,23,42,0.04)]'
                    : 'text-[#475569] border border-transparent hover:text-[#0F172A]'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        {/* Interactive Preview Transport + Web Speech Voiceover Toggle */}
        <div className="flex flex-col gap-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={onTogglePlay}
                className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#4F46E5] hover:bg-[#4338CA] text-white cursor-pointer"
                aria-label={isPreviewPlaying ? 'Pause preview' : 'Play preview'}
              >
                {isPreviewPlaying ? (
                  <Pause className="w-3.5 h-3.5" />
                ) : (
                  <Play className="w-3.5 h-3.5 ml-0.5" />
                )}
              </button>
              <button
                type="button"
                onClick={onRestartPreview}
                aria-label="Restart preview"
                className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#FFFFFF] border border-[#E2E8F0] text-[#475569] hover:text-[#0F172A] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
              <span className="text-[12px] font-mono font-medium text-[#0F172A] tabular-nums ml-1">
                0:{Math.floor(previewTime).toString().padStart(2, '0')} / 0:{duration}
              </span>
            </div>

            {speechSupported && (
              <button
                type="button"
                onClick={onToggleVoiceover}
                title="Toggle browser Web Speech API voiceover preview during playback"
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer ${
                  voiceoverEnabled
                    ? 'bg-[#EEF2FF] border-[#4F46E5] text-[#4F46E5]'
                    : 'bg-[#FFFFFF] border-[#E2E8F0] text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                {voiceoverEnabled ? (
                  <Volume2 className="w-3.5 h-3.5" />
                ) : (
                  <VolumeX className="w-3.5 h-3.5" />
                )}
                <span>Voiceover {voiceoverEnabled ? 'On' : 'Off'}</span>
              </button>
            )}
          </div>

          <input
            type="range"
            aria-label="Scrub reel preview timeline"
            min={0}
            max={duration}
            step={0.1}
            value={previewTime}
            onChange={(e) => onScrubTime(Number(e.target.value))}
            className="w-full accent-[#4F46E5] h-1.5 cursor-pointer"
          />
        </div>

        {/* Step 3: Stacked Action Buttons */}
        <div className="flex flex-col gap-2">
          <button
            type="button"
            onClick={onRenderPrimaryVideo}
            disabled={isRenderingA || isRenderingB}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-[#4F46E5] hover:bg-[#4338CA] disabled:opacity-65 text-white text-[14px] font-semibold transition-colors cursor-pointer"
          >
            {isRenderingA ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span className="tabular-nums">
                  Rendering 9:16 Video ({renderProgressA}%)
                </span>
              </>
            ) : (
              <>
                <Download className="w-4 h-4" />
                <span>Render &amp; Download 9:16 Video</span>
              </>
            )}
          </button>

          {isRenderingA && (
            <div className="flex flex-col gap-1 px-1">
              <div className="w-full h-2 rounded-full bg-[#F1F5F9] overflow-hidden">
                <div
                  className="h-full bg-[#4F46E5] transition-all duration-150"
                  style={{ width: `${renderProgressA}%` }}
                />
              </div>
              <span className="text-[11px] font-mono text-[#475569] tabular-nums">
                Encoding {REEL_WIDTH}x{REEL_HEIGHT} @ {REEL_FPS}fps WebM · {renderProgressA}%
              </span>
            </div>
          )}

          <button
            type="button"
            onClick={onOpenTeleprompter}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#FFFFFF] border border-[#E2E8F0] hover:bg-[#F8FAFC] text-[#0F172A] text-[13px] font-semibold transition-colors cursor-pointer"
          >
            <ScrollText className="w-4 h-4 text-[#475569]" />
            <span>Open Teleprompter Shoot Guide</span>
          </button>

          <button
            type="button"
            onClick={onToggleAbPicker}
            disabled={isRenderingA || isRenderingB}
            className={`w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border text-[13px] font-semibold transition-colors cursor-pointer ${
              abPickerOpen
                ? 'bg-[#EEF2FF] border-[#4F46E5] text-[#4F46E5]'
                : 'bg-[#FFFFFF] border-[#E2E8F0] hover:bg-[#F8FAFC] text-[#0F172A]'
            }`}
          >
            <Split className="w-4 h-4" />
            <span>Export A/B Hook Variant</span>
          </button>
        </div>

        {/* Inline A/B Hook Variant Picker */}
        {abPickerOpen && (
          <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex flex-col gap-3">
            <div>
              <p className="text-[12px] font-semibold text-[#0F172A]">
                Pick Second Hook for Variant B
              </p>
              <p className="text-[11px] text-[#64748B] mt-0.5">
                Swaps only the opening 0–3s hook; keeps middle scenes &amp; CTA identical.
              </p>
            </div>

            <div className="flex flex-col gap-2">
              {alternativeHooks.map((hook) => {
                const chosen = hook.id === variantBHookId;
                return (
                  <button
                    key={hook.id}
                    type="button"
                    onClick={() => onSelectVariantBHook(hook.id)}
                    className={`text-left p-2.5 rounded-lg border text-[12px] transition-colors cursor-pointer ${
                      chosen
                        ? 'bg-[#EEF2FF] border-[#4F46E5] text-[#1E1B4B]'
                        : 'bg-[#FFFFFF] border-[#E2E8F0] text-[#0F172A] hover:border-[#4F46E5]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="font-semibold text-[11px] text-[#4F46E5]">
                        {hook.type} Hook
                      </span>
                      <span className="font-mono text-[11px] text-[#065F46] tabular-nums">
                        {hook.compositeScore}/100
                      </span>
                    </div>
                    <p className="font-medium leading-snug line-clamp-2">{hook.text}</p>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={onRenderVariantB}
              disabled={isRenderingB || !variantBHookId}
              className="w-full inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-lg bg-[#047857] hover:bg-[#065F46] disabled:opacity-60 text-white text-[12px] font-semibold transition-colors cursor-pointer"
            >
              {isRenderingB ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span className="tabular-nums">
                    Rendering Variant B ({renderProgressB}%)
                  </span>
                </>
              ) : (
                <>
                  <Film className="w-3.5 h-3.5" />
                  <span>Render Variant B .webm</span>
                </>
              )}
            </button>

            {isRenderingB && (
              <div className="w-full h-1.5 rounded-full bg-[#E2E8F0] overflow-hidden">
                <div
                  className="h-full bg-[#10B981] transition-all duration-150"
                  style={{ width: `${renderProgressB}%` }}
                />
              </div>
            )}
          </div>
        )}

        {renderError && (
          <div
            role="alert"
            aria-live="polite"
            className="p-3 rounded-xl bg-[#FEF2F2] border border-[#DC2626]/30 text-[#991B1B] text-[12px] flex items-start gap-2"
          >
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-[#DC2626]" />
            <span>{renderError}</span>
          </div>
        )}

        {renderedA && (
          <div className="p-3.5 rounded-xl bg-[#ECFDF5]/70 border border-[#10B981]/35 flex flex-col gap-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-[#065F46]">
                <Check className="w-4 h-4 text-[#10B981]" />
                <span className="text-[12px] font-semibold">
                  {renderedA.variantLabel} Ready ({renderedA.durationSec}s)
                </span>
              </div>
              <span className="text-[11px] font-mono text-[#047857] tabular-nums">
                {renderedA.sizeKB} KB
              </span>
            </div>

            <video
              key={renderedA.url}
              src={renderedA.url}
              controls
              playsInline
              className="aspect-[9/16] w-full object-contain rounded-lg bg-[#0F172A] border border-[#E2E8F0]"
            />

            <button
              type="button"
              onClick={() => onDownloadArtifact(renderedA.url, renderedA.fileName)}
              className="w-full inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-lg bg-[#047857] hover:bg-[#065F46] text-white text-[12px] font-semibold cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download .webm</span>
            </button>
          </div>
        )}

        {renderedB && (
          <div className="p-3.5 rounded-xl bg-[#EEF2FF]/80 border border-[#4F46E5]/30 flex flex-col gap-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-[#1E1B4B]">
                <Split className="w-4 h-4 text-[#4F46E5]" />
                <span className="text-[12px] font-semibold">
                  Variant B (A/B Hook) Ready
                </span>
              </div>
              <span className="text-[11px] font-mono text-[#4F46E5] tabular-nums">
                {renderedB.sizeKB} KB
              </span>
            </div>
            <p className="text-[11px] text-[#475569] line-clamp-2">
              <strong>0–3s Hook B:</strong> {renderedB.hookText}
            </p>

            <video
              key={renderedB.url}
              src={renderedB.url}
              controls
              playsInline
              className="aspect-[9/16] w-full object-contain rounded-lg bg-[#0F172A] border border-[#E2E8F0]"
            />

            <button
              type="button"
              onClick={() => onDownloadArtifact(renderedB.url, renderedB.fileName)}
              className="w-full inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-lg bg-[#4F46E5] hover:bg-[#4338CA] text-white text-[12px] font-semibold cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download Variant B .webm</span>
            </button>
          </div>
        )}
      </div>
    </aside>
  );
});
