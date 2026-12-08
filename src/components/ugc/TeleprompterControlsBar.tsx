import { memo } from 'react';
import { Pause, Play, RotateCcw, X } from 'lucide-react';

export type SpeedPreset = 'slow' | 'medium' | 'fast';

const SPEED_PX_PER_SEC: Record<SpeedPreset, number> = {
  slow: 26,
  medium: 48,
  fast: 76,
};

interface TeleprompterControlsBarProps {
  isPlaying: boolean;
  countdown: number | null;
  speedValue: number;
  onTogglePlay: () => void;
  onRestart: () => void;
  onChangeSpeed: (nextSpeed: number) => void;
}

export const TeleprompterControlsBar = memo(function TeleprompterControlsBar({
  isPlaying,
  countdown,
  speedValue,
  onTogglePlay,
  onRestart,
  onChangeSpeed,
}: TeleprompterControlsBarProps) {
  const activeSpeedPreset: SpeedPreset =
    speedValue <= 34 ? 'slow' : speedValue <= 60 ? 'medium' : 'fast';

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onTogglePlay}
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
          onClick={onRestart}
          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-lg bg-[#FFFFFF] border border-[#E2E8F0] hover:bg-[#F8FAFC] text-[#0F172A] text-[13px] font-semibold transition-colors cursor-pointer"
        >
          <RotateCcw className="w-4 h-4 text-[#64748B]" />
          <span>Reset</span>
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="inline-flex items-center p-1 rounded-lg bg-[#F1F5F9] border border-[#E2E8F0] gap-1">
          {(['slow', 'medium', 'fast'] as SpeedPreset[]).map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => onChangeSpeed(SPEED_PX_PER_SEC[preset])}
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
            onChange={(e) => onChangeSpeed(Number(e.target.value))}
            className="w-24 accent-[#4F46E5] cursor-pointer"
          />
          <span className="text-[11px] font-mono font-medium text-[#475569] tabular-nums w-12">
            {speedValue}px/s
          </span>
        </div>
      </div>
    </div>
  );
});
