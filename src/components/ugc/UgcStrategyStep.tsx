import { memo } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Loader2,
  RefreshCw,
  Sparkles,
  X,
} from 'lucide-react';
import type {
  BrandDNA,
  BusinessProfile,
  Language,
  ReelDuration,
  UgcCreativePack,
  UgcHandoff,
  UgcHook,
} from '../../types';
import { MAX_TEXT_INPUT_LENGTH } from '../../utils/validation';

interface UgcStrategyStepProps {
  activeStep: 1 | 2 | 3;
  profile: BusinessProfile;
  brandDNA: BrandDNA | null;
  language: Language;
  topic: string;
  onChangeTopic: (value: string) => void;
  topicError: string | null;
  duration: ReelDuration;
  onChangeDuration: (duration: ReelDuration) => void;
  ugcHandoff: UgcHandoff | null;
  onClearHandoff: () => void;
  isGenerating: boolean;
  generationNotice: string | null;
  onGenerateOptions: () => void;
  creative: UgcCreativePack;
  activeHook: UgcHook | undefined;
  onSelectHook: (hookId: string) => void;
}

export const UgcStrategyStep = memo(function UgcStrategyStep({
  activeStep,
  profile,
  brandDNA,
  language,
  topic,
  onChangeTopic,
  topicError,
  duration,
  onChangeDuration,
  ugcHandoff,
  onClearHandoff,
  isGenerating,
  generationNotice,
  onGenerateOptions,
  creative,
  activeHook,
  onSelectHook,
}: UgcStrategyStepProps) {
  return (
    <>
      {/* Stitch 3-Step Indicator */}
      <div className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-2xl px-6 py-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-[#ECFDF5] text-[#065F46] text-[12px] font-semibold tabular-nums">
            1
          </span>
          <span className="text-[14px] font-semibold text-[#0F172A]">Strategy</span>
        </div>
        <ArrowRight className="w-4 h-4 text-[#64748B]" />
        <div className="flex items-center gap-2.5">
          <span
            className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-[12px] font-semibold tabular-nums ${
              activeStep === 2
                ? 'bg-[#4F46E5] text-white'
                : 'bg-[#ECFDF5] text-[#065F46]'
            }`}
          >
            2
          </span>
          <span
            className={`text-[14px] font-semibold ${
              activeStep === 2 ? 'text-[#4F46E5]' : 'text-[#0F172A]'
            }`}
          >
            Customize
          </span>
        </div>
        <ArrowRight className="w-4 h-4 text-[#64748B]" />
        <div className="flex items-center gap-2.5">
          <span
            className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-[12px] font-semibold tabular-nums ${
              activeStep === 3
                ? 'bg-[#4F46E5] text-white'
                : 'bg-[#F1F5F9] text-[#475569]'
            }`}
          >
            3
          </span>
          <span
            className={`text-[14px] font-semibold ${
              activeStep === 3 ? 'text-[#4F46E5]' : 'text-[#475569]'
            }`}
          >
            Export
          </span>
        </div>
      </div>

      {/* Step 1: Creative Strategy Generation Card */}
      <div
        aria-busy={isGenerating}
        className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-2xl p-6 flex flex-col gap-4"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-[16px] font-semibold text-[#0F172A] tracking-[-0.1px]">
              Step 1 · Creative Strategy Generator
            </h2>
            <p className="text-[13px] text-[#475569] mt-0.5">
              Synced with{' '}
              <strong className="font-semibold text-[#0F172A]">
                {profile.businessName}
              </strong>{' '}
              Brand DNA ({profile.productImages.length} visual
              {profile.productImages.length === 1 ? '' : 's'} loaded)
            </p>
          </div>

          {brandDNA?.colorPalette && (
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#F8FAFC] border border-[#E2E8F0]">
              {brandDNA.colorPalette.map((swatch, idx) => (
                <span
                  key={idx}
                  title={`${swatch.name} (${swatch.hex})`}
                  className="w-3.5 h-3.5 rounded-full border border-white shadow-xs"
                  style={{ backgroundColor: swatch.hex }}
                />
              ))}
              <span className="text-[11px] font-mono font-medium text-[#475569] ml-1 uppercase">
                {language}
              </span>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3.5 items-end">
          <div className="sm:col-span-8 flex flex-col gap-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="reel-topic"
                className="text-[12px] font-semibold text-[#0F172A]"
              >
                Campaign Topic / Offer Focus
              </label>
              {ugcHandoff && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#EEF2FF] border border-[#4F46E5]/25 text-[11px] font-semibold text-[#4F46E5]">
                  <Sparkles className="w-3 h-3 shrink-0" />
                  <span>Loaded from {ugcHandoff.sourceLabel}</span>
                  <button
                    type="button"
                    onClick={onClearHandoff}
                    aria-label="Clear handoff indicator"
                    className="inline-flex items-center justify-center w-4 h-4 rounded-full hover:bg-[#4F46E5]/15 text-[#4F46E5] transition-colors cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}
            </div>
            <input
              id="reel-topic"
              type="text"
              maxLength={MAX_TEXT_INPUT_LENGTH}
              value={topic}
              onChange={(e) => onChangeTopic(e.target.value)}
              placeholder="e.g. Weekend Pour-Over Tasting Flight + Free Cookie till 6 PM"
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] text-[14px] text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#4F46E5] focus:ring-2 focus:ring-[#4F46E5]/15"
            />
            {topicError && (
              <p
                role="alert"
                aria-live="polite"
                className="text-[11px] font-medium text-[#DC2626]"
              >
                {topicError}
              </p>
            )}
          </div>

          <div className="sm:col-span-4 flex flex-col gap-1.5">
            <span className="text-[12px] font-semibold text-[#0F172A]">Reel Duration</span>
            <div className="grid grid-cols-2 p-1 rounded-lg bg-[#F1F5F9] border border-[#E2E8F0] gap-1">
              {([15, 30] as ReelDuration[]).map((sec) => (
                <button
                  key={sec}
                  type="button"
                  onClick={() => onChangeDuration(sec)}
                  className={`py-1.5 rounded-md text-[13px] font-mono font-semibold tabular-nums transition-colors cursor-pointer ${
                    duration === sec
                      ? 'bg-[#FFFFFF] text-[#4F46E5] border border-[#E2E8F0] shadow-[0_1px_2px_rgba(15,23,42,0.04)]'
                      : 'text-[#475569] hover:text-[#0F172A]'
                  }`}
                >
                  {sec}s
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <span className="text-[12px] text-[#64748B]">
            Generates 3 scored hooks + 2 timed scripts via{' '}
            <code className="font-mono">gemini-4-hydrogen</code>
          </span>
          <button
            type="button"
            onClick={onGenerateOptions}
            disabled={isGenerating}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#4F46E5] hover:bg-[#4338CA] disabled:opacity-60 text-white text-[14px] font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5] focus-visible:ring-offset-2"
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Generating Creative Options...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Generate Creative Options</span>
              </>
            )}
          </button>
        </div>

        {generationNotice && (
          <div
            role="status"
            aria-live="polite"
            className="bg-[#FFFBEB] border border-[#F59E0B]/35 rounded-xl px-4 py-3 flex items-start justify-between gap-3"
          >
            <div className="flex items-start gap-2.5 text-[12px] text-[#92400E]">
              <AlertTriangle className="w-4 h-4 text-[#F59E0B] shrink-0 mt-0.5" />
              <span>{generationNotice}</span>
            </div>
            <button
              type="button"
              onClick={onGenerateOptions}
              disabled={isGenerating}
              className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#92400E] hover:underline shrink-0 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Retry</span>
            </button>
          </div>
        )}
      </div>

      {/* Step 2A: 3 Selectable Viral Hook Cards */}
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-[16px] font-semibold text-[#0F172A] tracking-[-0.1px]">
            Select Viral Hook
          </h2>
          <span className="text-[13px] text-[#475569] truncate max-w-md">
            Scored for {profile.targetAudience || profile.cityArea}
          </span>
        </div>

        <div className="flex flex-col gap-3">
          {creative.hooks.map((hook) => {
            const isSelected = hook.id === activeHook?.id;
            const typeBadgeClasses =
              hook.type === 'Curiosity'
                ? isSelected
                  ? 'bg-[#FFFFFF] text-[#4F46E5] border border-[#E2E8F0]'
                  : 'bg-[#EEF2FF] text-[#4F46E5]'
                : hook.type === 'Pain Point'
                  ? 'bg-[#FFFBEB] text-[#92400E]'
                  : 'bg-[#ECFDF5] text-[#065F46]';

            return (
              <div
                key={hook.id}
                role="button"
                tabIndex={0}
                onClick={() => onSelectHook(hook.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectHook(hook.id);
                  }
                }}
                className={`rounded-2xl p-4 sm:p-5 flex items-center justify-between gap-4 transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5] ${
                  isSelected
                    ? 'bg-[#EEF2FF] border-2 border-[#4F46E5]'
                    : 'bg-[#FFFFFF] border border-[#E2E8F0] hover:border-[#4F46E5]'
                }`}
              >
                <div className="flex-1 min-w-0 flex flex-col gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center px-3 py-0.5 rounded-full text-[12px] font-semibold ${typeBadgeClasses}`}
                    >
                      {hook.type}
                    </span>
                    {isSelected && (
                      <span className="text-[12px] font-semibold text-[#4F46E5]">
                        Selected
                      </span>
                    )}
                    <span className="text-[11px] font-mono text-[#64748B] tabular-nums ml-auto hidden sm:inline">
                      Scroll-Stop {hook.scrollStopScore} · Clarity {hook.clarityScore} · Local{' '}
                      {hook.localRelevanceScore}
                    </span>
                  </div>

                  <h3
                    className={`text-[15px] sm:text-[16px] font-semibold leading-snug ${
                      isSelected ? 'text-[#1E1B4B]' : 'text-[#0F172A]'
                    }`}
                  >
                    {hook.text}
                  </h3>

                  <p className="text-[12px] text-[#475569] leading-[18px]">
                    {hook.whyItWorks}
                  </p>

                  <span className="text-[11px] font-mono text-[#64748B] tabular-nums sm:hidden">
                    Scroll-Stop {hook.scrollStopScore} · Clarity {hook.clarityScore} · Local{' '}
                    {hook.localRelevanceScore}
                  </span>
                </div>

                {/* Signature Stitch Circular Emerald Score Badge */}
                <div
                  title={`Composite Viral Score: ${hook.compositeScore}/100`}
                  className={`inline-flex items-center justify-center w-12 h-12 rounded-full font-mono text-[12px] font-semibold tabular-nums shrink-0 ${
                    isSelected
                      ? 'bg-[#10B981] text-[#002113]'
                      : 'bg-[#ECFDF5] text-[#065F46]'
                  }`}
                >
                  {hook.compositeScore}/100
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
});
