import { memo } from 'react';
import { Camera } from 'lucide-react';
import type {
  ReelDuration,
  ScriptStyleKey,
  UgcHook,
  UgcScene,
  VisualTheme,
  VoiceTone,
} from '../../types';

const SCRIPT_STYLES: ScriptStyleKey[] = ['Founder Story', 'Fast Product Demo'];
const VOICE_TONES: VoiceTone[] = ['Energetic', 'Warm Conversational', 'Urgent Offer'];
const VISUAL_THEMES: VisualTheme[] = [
  'Bold Subtitles',
  'Minimal Clean',
  'High-Contrast Offer',
];

interface UgcCustomizeStepProps {
  scriptStyle: ScriptStyleKey;
  onChangeScriptStyle: (style: ScriptStyleKey) => void;
  activeScriptTagline?: string;
  voiceTone: VoiceTone;
  onChangeVoiceTone: (tone: VoiceTone) => void;
  visualTheme: VisualTheme;
  onChangeVisualTheme: (theme: VisualTheme) => void;
  duration: ReelDuration;
  activeHook: UgcHook | undefined;
  activeScenes: UgcScene[];
  onSeekToSec: (sec: number) => void;
  onEditHookText: (hookId: string, value: string) => void;
  onEditScene: (
    sceneId: string,
    field: 'spokenLine' | 'onScreenCaption' | 'cameraAngle',
    value: string
  ) => void;
}

export const UgcCustomizeStep = memo(function UgcCustomizeStep({
  scriptStyle,
  onChangeScriptStyle,
  activeScriptTagline,
  voiceTone,
  onChangeVoiceTone,
  visualTheme,
  onChangeVisualTheme,
  duration,
  activeHook,
  activeScenes,
  onSeekToSec,
  onEditHookText,
  onEditScene,
}: UgcCustomizeStepProps) {
  return (
    <>
      {/* Step 2B: Pill Selectors — Script Style, Voice Tone, Visual Theme */}
      <div className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-2xl p-6 flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[12px] font-semibold text-[#475569]">Script Style</span>
            {activeScriptTagline && (
              <span className="text-[12px] text-[#64748B]">{activeScriptTagline}</span>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {SCRIPT_STYLES.map((style) => {
              const active = scriptStyle === style;
              return (
                <button
                  key={style}
                  type="button"
                  onClick={() => onChangeScriptStyle(style)}
                  className={`px-3.5 py-1.5 rounded-full text-[12px] font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#4F46E5] text-white'
                      : 'bg-[#F1F5F9] text-[#475569] hover:text-[#0F172A]'
                  }`}
                >
                  {style}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-[12px] font-semibold text-[#475569]">Voice Tone</span>
          <div className="flex flex-wrap items-center gap-2">
            {VOICE_TONES.map((tone) => {
              const active = voiceTone === tone;
              return (
                <button
                  key={tone}
                  type="button"
                  onClick={() => onChangeVoiceTone(tone)}
                  className={`px-3.5 py-1.5 rounded-full text-[12px] font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#4F46E5] text-white'
                      : 'bg-[#F1F5F9] text-[#475569] hover:text-[#0F172A]'
                  }`}
                >
                  {tone}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-[12px] font-semibold text-[#475569]">Visual Theme</span>
          <div className="flex flex-wrap items-center gap-2">
            {VISUAL_THEMES.map((theme) => {
              const active = visualTheme === theme;
              return (
                <button
                  key={theme}
                  type="button"
                  onClick={() => onChangeVisualTheme(theme)}
                  className={`px-3.5 py-1.5 rounded-full text-[12px] font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#4F46E5] text-white'
                      : 'bg-[#F1F5F9] text-[#475569] hover:text-[#0F172A]'
                  }`}
                >
                  {theme}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Step 2C: Inline Editable Timed Scene Script */}
      <div className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-2xl p-6 flex flex-col gap-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-[16px] font-semibold text-[#0F172A]">
              Timed Scene Script
            </h2>
            <p className="text-[12px] text-[#64748B]">
              Edit any on-screen caption or spoken line inline — updates the 9:16 video live
            </p>
          </div>
          <span className="font-mono text-[12px] font-medium text-[#475569] tabular-nums shrink-0">
            Total: 0:{duration}s
          </span>
        </div>

        <div className="flex flex-col gap-3">
          {activeScenes.map((scene, idx) => {
            const isFirst = idx === 0;
            const isLast = idx === activeScenes.length - 1;
            const badgeColor = isFirst
              ? 'bg-[#EEF2FF] text-[#4F46E5]'
              : isLast
                ? 'bg-[#ECFDF5] text-[#065F46]'
                : 'bg-[#F1F5F9] text-[#475569]';

            return (
              <div
                key={scene.id}
                className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex flex-col gap-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => onSeekToSec(scene.startSec + 0.05)}
                      title="Jump preview to this scene"
                      className={`px-2.5 py-1 rounded-md font-mono text-[12px] font-semibold tabular-nums cursor-pointer hover:opacity-85 ${badgeColor}`}
                    >
                      {scene.timeRange}
                    </button>
                    <span className="text-[13px] font-semibold text-[#0F172A]">
                      Scene {idx + 1} · {scene.title}
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#475569] bg-[#FFFFFF] border border-[#E2E8F0] px-2.5 py-0.5 rounded-full">
                    <Camera className="w-3 h-3 text-[#64748B]" />
                    <span className="truncate max-w-[230px]">{scene.cameraAngle}</span>
                  </span>
                </div>

                <div className="flex flex-col gap-1">
                  <label
                    htmlFor={`scene-caption-${scene.id}`}
                    className="text-[11px] font-semibold text-[#64748B]"
                  >
                    {isFirst
                      ? 'Opening Hook On-Screen Caption (0–3s)'
                      : 'On-Screen Video Caption'}
                  </label>
                  <input
                    id={`scene-caption-${scene.id}`}
                    type="text"
                    value={isFirst ? activeHook?.text || '' : scene.onScreenCaption}
                    onChange={(e) => {
                      if (isFirst && activeHook) {
                        onEditHookText(activeHook.id, e.target.value);
                        onEditScene(scene.id, 'onScreenCaption', e.target.value);
                      } else {
                        onEditScene(scene.id, 'onScreenCaption', e.target.value);
                      }
                    }}
                    className="w-full px-3 py-2 rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] text-[13px] font-medium text-[#0F172A] focus:outline-none focus:border-[#4F46E5] focus:ring-2 focus:ring-[#4F46E5]/15"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label
                    htmlFor={`scene-spoken-${scene.id}`}
                    className="text-[11px] font-semibold text-[#64748B]"
                  >
                    Spoken Voiceover / Teleprompter Line
                  </label>
                  <textarea
                    id={`scene-spoken-${scene.id}`}
                    rows={2}
                    value={scene.spokenLine}
                    onChange={(e) =>
                      onEditScene(scene.id, 'spokenLine', e.target.value)
                    }
                    className="w-full px-3 py-2 rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] text-[13px] text-[#334155] focus:outline-none focus:border-[#4F46E5] focus:ring-2 focus:ring-[#4F46E5]/15 resize-none"
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
});
