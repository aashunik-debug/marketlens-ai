import {
  ArrowLeft,
  ArrowRight,
  Clapperboard,
  Download,
  Heart,
  Sparkles,
} from 'lucide-react';
import type { BrandDNA, BusinessProfile, Language, TabId } from '../types';

interface UgcReelStudioProps {
  profile: BusinessProfile;
  brandDNA: BrandDNA | null;
  language: Language;
  onNavigateTab: (tab: TabId) => void;
}

export function UgcReelStudio({
  profile,
  brandDNA,
  language,
  onNavigateTab,
}: UgcReelStudioProps) {
  const handleSlug = `@${(profile.businessName || 'marketlens')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
    .slice(0, 18)}`;

  const previewImage = profile.productImages[0];
  const sampleHook =
    brandDNA?.buyerPainPoints[0] ||
    `Why ${profile.cityArea || 'local'} shoppers choose ${profile.businessName}`;

  return (
    <div className="grid grid-cols-12 gap-6 items-start">
      {/* Left 60% Column */}
      <section className="col-span-12 lg:col-span-7 flex flex-col gap-5">
        {/* Step Indicator matching Stitch */}
        <div className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-2xl px-6 py-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-[#ECFDF5] text-[#065F46] text-[12px] font-semibold tabular-nums">
              1
            </span>
            <span className="text-[14px] font-semibold text-[#0F172A]">Strategy</span>
          </div>
          <ArrowRight className="w-4 h-4 text-[#64748B]" />
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-[#4F46E5] text-white text-[12px] font-semibold tabular-nums">
              2
            </span>
            <span className="text-[14px] font-semibold text-[#4F46E5]">Customize</span>
          </div>
          <ArrowRight className="w-4 h-4 text-[#64748B]" />
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-[#F1F5F9] text-[#475569] text-[12px] font-semibold tabular-nums">
              3
            </span>
            <span className="text-[14px] font-semibold text-[#475569]">Export</span>
          </div>
        </div>

        {/* Synced Brand DNA Context Card */}
        <div className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-2xl p-6 flex flex-col gap-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#EEF2FF] text-[#4F46E5] flex items-center justify-center shrink-0">
                <Clapperboard className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-[16px] font-semibold text-[#0F172A]">
                  UGC Reel Studio — Ready for Next Build Phase
                </h2>
                <p className="text-[13px] text-[#475569] mt-0.5">
                  Brand DNA from Tab 1 is automatically connected for{' '}
                  <strong className="font-semibold text-[#0F172A]">
                    {profile.businessName}
                  </strong>{' '}
                  ({language.toUpperCase()}).
                </p>
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-[#EEF2FF] text-[#4F46E5] text-[11px] font-semibold shrink-0">
              Brand DNA Synced
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
              <p className="text-[11px] font-semibold text-[#64748B]">Synced Tone of Voice</p>
              <p className="text-[13px] text-[#334155] mt-1 line-clamp-3">
                {brandDNA?.toneOfVoice || 'Generate Brand DNA in Tab 1 to populate voice cues.'}
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
              <p className="text-[11px] font-semibold text-[#64748B]">Synced Offer CTA</p>
              <p className="text-[13px] text-[#334155] mt-1 line-clamp-3">
                {profile.keyOffer}
              </p>
            </div>
          </div>

          {/* Preview of Pain-Point Seeded Hooks */}
          <div className="flex flex-col gap-2.5 pt-1">
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-semibold text-[#0F172A]">
                Seeded Hook Angles from Brand DNA
              </span>
              <span className="text-[12px] text-[#64748B]">
                Interactive generator unlocks in Phase 2
              </span>
            </div>
            {(brandDNA?.buyerPainPoints || []).map((pain, idx) => (
              <div
                key={idx}
                className={`p-4 rounded-xl border flex items-center justify-between gap-4 ${
                  idx === 0
                    ? 'bg-[#EEF2FF] border-[#4F46E5]'
                    : 'bg-[#FFFFFF] border-[#E2E8F0]'
                }`}
              >
                <div className="min-w-0">
                  <span
                    className={`inline-block text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                      idx === 0
                        ? 'bg-[#FFFFFF] text-[#4F46E5] border border-[#E2E8F0]'
                        : idx === 1
                          ? 'bg-[#FFFBEB] text-[#92400E]'
                          : 'bg-[#ECFDF5] text-[#065F46]'
                    }`}
                  >
                    {idx === 0 ? 'Curiosity Hook' : idx === 1 ? 'Pain Point Hook' : 'Local Offer Hook'}
                  </span>
                  <p className="text-[13px] font-semibold text-[#0F172A] mt-1.5 line-clamp-2">
                    {pain}
                  </p>
                </div>
                <span className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-[#ECFDF5] text-[#065F46] font-mono text-[11px] font-semibold tabular-nums shrink-0">
                  {95 - idx * 3}/100
                </span>
              </div>
            ))}
          </div>

          <div className="pt-2 border-t border-[#E2E8F0] flex items-center justify-between">
            <button
              type="button"
              onClick={() => onNavigateTab('brand-dna')}
              className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#4F46E5] hover:underline cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Edit Brand DNA Inputs</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('campaign-planner')}
              className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#475569] hover:text-[#0F172A] cursor-pointer"
            >
              <span>Preview Campaign Planner</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Right 40% Column: Sticky 9:16 Mobile Preview Shell */}
      <aside className="col-span-12 lg:col-span-5 lg:sticky lg:top-20 flex flex-col items-center">
        <div className="w-full max-w-[320px] bg-[#FFFFFF] border border-[#E2E8F0] rounded-2xl p-3.5 shadow-[0_1px_3px_rgba(15,23,42,0.05)] flex flex-col gap-3">
          <div className="relative w-full aspect-[9/16] rounded-xl overflow-hidden bg-[#0F172A]">
            {previewImage ? (
              <img
                src={previewImage.dataUrl}
                alt={previewImage.name}
                className="w-full h-full object-cover opacity-90"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center text-white/80 gap-2">
                <Sparkles className="w-8 h-8 text-[#4F46E5]" />
                <p className="text-[13px] font-medium">Upload product visuals in Brand DNA Hub</p>
              </div>
            )}

            {/* Top Progress & Handle Overlay */}
            <div className="absolute inset-x-0 top-0 p-3 flex flex-col gap-2 bg-gradient-to-b from-[#0F172A]/80 to-transparent">
              <div className="grid grid-cols-3 gap-1">
                <div className="h-1 rounded-full bg-white" />
                <div className="h-1 rounded-full bg-white/40" />
                <div className="h-1 rounded-full bg-white/40" />
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 px-2 py-1 rounded-full bg-[#0F172A]/80">
                  <span className="w-5 h-5 rounded-full bg-[#4F46E5] text-white text-[10px] font-semibold flex items-center justify-center">
                    {(profile.businessName || 'M')[0].toUpperCase()}
                  </span>
                  <span className="text-[11px] font-semibold text-white">{handleSlug}</span>
                </div>
                <span className="px-2 py-0.5 rounded-full bg-[#0F172A]/80 text-white font-mono text-[11px] tabular-nums">
                  0:03
                </span>
              </div>
            </div>

            {/* Bottom Caption Overlay */}
            <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-[#0F172A]/95 via-[#0F172A]/60 to-transparent flex flex-col gap-3">
              <div className="bg-white/95 rounded-xl p-3 border border-[#E2E8F0]">
                <p className="text-[13px] font-semibold text-[#0F172A] text-center leading-snug line-clamp-3">
                  {sampleHook}
                </p>
              </div>
              <div className="flex items-center justify-between text-white">
                <span className="px-3 py-1 rounded-full bg-[#4F46E5] text-white text-[11px] font-semibold">
                  {profile.primaryGoal || 'Claim Offer'} →
                </span>
                <Heart className="w-5 h-5 text-white/90" />
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigateTab('brand-dna')}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#4F46E5]/10 text-[#4F46E5] text-[13px] font-semibold hover:bg-[#4F46E5]/15 transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>9:16 Video Renderer (Phase 2)</span>
          </button>
        </div>
      </aside>
    </div>
  );
}
