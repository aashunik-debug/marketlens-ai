import { memo } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Check,
  Clock,
  Copy,
  Download,
  MessageSquareQuote,
  Palette,
  RefreshCw,
  ShieldAlert,
  Sparkles,
  Target,
  Zap,
} from 'lucide-react';
import type { BrandDNA, BusinessProfile, TabId } from '../../types';
import type { LocalizedStrings } from '../../data/presets';

interface BrandDnaBlueprintProps {
  profile: BusinessProfile;
  brandDNA: BrandDNA | null;
  copy: LocalizedStrings;
  isGenerating: boolean;
  generationNotice: string | null;
  copiedHex: string | null;
  copiedBrief: boolean;
  onGenerateBrandDNA: () => Promise<void>;
  onCopyHex: (hex: string) => void;
  onCopyBrief: () => void;
  onExportJson: () => void;
  onNavigateTab: (tab: TabId) => void;
}

export const BrandDnaBlueprint = memo(function BrandDnaBlueprint({
  profile,
  brandDNA,
  copy,
  isGenerating,
  generationNotice,
  copiedHex,
  copiedBrief,
  onGenerateBrandDNA,
  onCopyHex,
  onCopyBrief,
  onExportJson,
  onNavigateTab,
}: BrandDnaBlueprintProps) {
  return (
    <section
      aria-busy={isGenerating}
      className="col-span-12 xl:col-span-7 flex flex-col gap-5"
    >
      {/* Blueprint Header Card */}
      <div className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-2xl px-6 py-4 flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2.5">
            <h2 className="text-[16px] font-semibold text-[#0F172A] tracking-[-0.1px]">
              {copy.outputHeading}
            </h2>
            {brandDNA && (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#ECFDF5] text-[#065F46]">
                {brandDNA.source === 'gemini'
                  ? 'AI Generated'
                  : brandDNA.source === 'preset'
                    ? 'Demo Preset'
                    : 'Calibrated Fallback'}
              </span>
            )}
          </div>
          <p className="text-[13px] text-[#475569] mt-0.5">
            {copy.outputSubheading}
          </p>
        </div>

        {brandDNA && (
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onCopyBrief}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] hover:bg-[#F8FAFC] text-[12px] font-semibold text-[#0F172A] transition-colors cursor-pointer"
            >
              {copiedBrief ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#10B981]" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-[#64748B]" />
                  <span>Copy Brief</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={onExportJson}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] hover:bg-[#F8FAFC] text-[12px] font-semibold text-[#0F172A] transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-[#64748B]" />
              <span>Export JSON</span>
            </button>
          </div>
        )}
      </div>

      {/* Optional Amber Notice when Fallback Engaged */}
      {generationNotice && (
        <div
          role="status"
          aria-live="polite"
          className="bg-[#FFFBEB] border border-[#F59E0B]/35 rounded-xl px-4 py-3 flex items-start justify-between gap-3"
        >
          <div className="flex items-start gap-2.5 text-[13px] text-[#92400E]">
            <AlertTriangle className="w-4 h-4 text-[#F59E0B] shrink-0 mt-0.5" />
            <span>{generationNotice}</span>
          </div>
          <button
            type="button"
            onClick={onGenerateBrandDNA}
            disabled={isGenerating}
            className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#92400E] hover:underline shrink-0 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Retry</span>
          </button>
        </div>
      )}

      {isGenerating ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-pulse">
          {[1, 2, 3, 4].map((card) => (
            <div
              key={card}
              className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-2xl p-5 flex flex-col gap-3"
            >
              <div className="h-4 w-36 bg-[#E2E8F0] rounded-md" />
              <div className="h-3.5 w-full bg-[#F1F5F9] rounded-md" />
              <div className="h-3.5 w-5/6 bg-[#F1F5F9] rounded-md" />
              <div className="h-3.5 w-2/3 bg-[#F1F5F9] rounded-md" />
            </div>
          ))}
        </div>
      ) : brandDNA ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
            <article className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-2xl p-5 flex flex-col gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#EEF2FF] text-[#4F46E5] flex items-center justify-center shrink-0">
                  <Target className="w-4 h-4" />
                </div>
                <h3 className="text-[14px] font-semibold text-[#0F172A]">
                  {copy.cards.positioning}
                </h3>
              </div>
              <p className="text-[14px] text-[#334155] leading-[22px]">
                {brandDNA.positioning}
              </p>
            </article>

            <article className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-2xl p-5 flex flex-col gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#ECFDF5] text-[#047857] flex items-center justify-center shrink-0">
                  <Zap className="w-4 h-4" />
                </div>
                <h3 className="text-[14px] font-semibold text-[#0F172A]">
                  {copy.cards.coreUsp}
                </h3>
              </div>
              <p className="text-[14px] text-[#334155] leading-[22px]">
                {brandDNA.coreUSP}
              </p>
            </article>
          </div>

          <article className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-2xl p-5 flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#EEF2FF] text-[#4F46E5] flex items-center justify-center shrink-0">
                  <MessageSquareQuote className="w-4 h-4" />
                </div>
                <h3 className="text-[14px] font-semibold text-[#0F172A]">
                  {copy.cards.toneOfVoice}
                </h3>
              </div>
              <span className="text-[11px] font-mono font-medium text-[#64748B] uppercase">
                {brandDNA.language}
              </span>
            </div>
            <p className="text-[14px] text-[#334155] leading-[22px]">
              {brandDNA.toneOfVoice}
            </p>
          </article>

          <article className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-2xl p-5 flex flex-col gap-4">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-[#FFFBEB] text-[#92400E] flex items-center justify-center shrink-0">
                <ShieldAlert className="w-4 h-4 text-[#F59E0B]" />
              </div>
              <h3 className="text-[14px] font-semibold text-[#0F172A]">
                {copy.cards.painPoints}
              </h3>
            </div>
            <div className="flex flex-col gap-2.5">
              {brandDNA.buyerPainPoints.map((point, index) => (
                <div
                  key={index}
                  className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-start gap-3"
                >
                  <span className="px-2 py-0.5 rounded-md bg-[#FFFBEB] text-[#92400E] border border-[#F59E0B]/25 font-mono text-[12px] font-semibold tabular-nums shrink-0 mt-0.5">
                    0{index + 1}
                  </span>
                  <p className="text-[13px] text-[#334155] leading-[20px]">
                    {point}
                  </p>
                </div>
              ))}
            </div>
          </article>

          <article className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-2xl p-5 flex flex-col gap-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#EEF2FF] text-[#4F46E5] flex items-center justify-center shrink-0">
                  <Palette className="w-4 h-4" />
                </div>
                <h3 className="text-[14px] font-semibold text-[#0F172A]">
                  {copy.cards.colorPalette}
                </h3>
              </div>
              <span className="text-[12px] text-[#64748B]">
                Click any swatch to copy hex
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {brandDNA.colorPalette.map((swatch, idx) => (
                <button
                  key={`${swatch.hex}-${idx}`}
                  type="button"
                  onClick={() => onCopyHex(swatch.hex)}
                  className="group text-left rounded-xl border border-[#E2E8F0] overflow-hidden bg-[#FFFFFF] hover:border-[#4F46E5] transition-colors cursor-pointer"
                >
                  <div
                    className="h-16 w-full flex items-end justify-end p-2"
                    style={{ backgroundColor: swatch.hex }}
                  >
                    <span className="px-2 py-0.5 rounded-md bg-[#0F172A]/75 text-white text-[10px] font-semibold">
                      {swatch.role}
                    </span>
                  </div>
                  <div className="p-3 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-[13px] font-semibold text-[#0F172A] truncate">
                        {swatch.name}
                      </p>
                      <p className="text-[12px] font-mono font-medium text-[#475569] tabular-nums mt-0.5">
                        {swatch.hex}
                      </p>
                    </div>
                    {copiedHex === swatch.hex ? (
                      <Check className="w-4 h-4 text-[#10B981] shrink-0" />
                    ) : (
                      <Copy className="w-3.5 h-3.5 text-[#94A3B8] group-hover:text-[#4F46E5] shrink-0" />
                    )}
                  </div>
                </button>
              ))}
            </div>
          </article>

          <article className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-2xl p-5 flex flex-col gap-4">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-[#ECFDF5] text-[#047857] flex items-center justify-center shrink-0">
                <Clock className="w-4 h-4" />
              </div>
              <h3 className="text-[14px] font-semibold text-[#0F172A]">
                {copy.cards.postingTimes}
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {brandDNA.bestPostingTimes.map((slot, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex flex-col justify-between gap-2.5"
                >
                  <div className="flex flex-col gap-1">
                    <span className="w-fit text-[12px] font-semibold text-[#4F46E5] bg-[#EEF2FF] px-2 py-0.5 rounded-md">
                      {slot.dayRange}
                    </span>
                    <p className="text-[13px] font-mono font-semibold text-[#0F172A] tabular-nums mt-1">
                      {slot.timeSlot}
                    </p>
                    <p className="text-[12px] font-semibold text-[#047857]">
                      {slot.platform}
                    </p>
                  </div>
                  <p className="text-[12px] text-[#475569] leading-[18px]">
                    {slot.reason}
                  </p>
                </div>
              ))}
            </div>

            <div className="pt-3 mt-1 border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3">
              <span className="text-[12px] text-[#475569]">
                Brand DNA saved locally for{' '}
                <strong className="font-semibold text-[#0F172A]">
                  {profile.businessName}
                </strong>
                . Ready for Reels, Campaigns &amp; Analytics.
              </span>
              <button
                type="button"
                onClick={() => onNavigateTab('ugc-studio')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#4F46E5] hover:bg-[#4338CA] text-white text-[13px] font-semibold transition-colors cursor-pointer"
              >
                <span>Continue to UGC Reel Studio</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </article>
        </>
      ) : (
        <div className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-2xl p-10 flex flex-col items-center text-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-[#EEF2FF] text-[#4F46E5] flex items-center justify-center">
            <Sparkles className="w-6 h-6" />
          </div>
          <h3 className="text-[16px] font-semibold text-[#0F172A]">
            No Brand DNA generated yet
          </h3>
          <p className="text-[13px] text-[#475569] max-w-md">
            Fill in your business profile on the left or pick an Indian SMB preset from{' '}
            <strong>Load Demo Business</strong>, then click <strong>Generate Brand DNA</strong>.
          </p>
        </div>
      )}
    </section>
  );
});
