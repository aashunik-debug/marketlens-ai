import { memo, useEffect, useRef, useState } from 'react';
import type { ChangeEvent, DragEvent, FormEvent } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Check,
  Clock,
  Copy,
  Download,
  ImagePlus,
  Loader2,
  MessageSquareQuote,
  Palette,
  RefreshCw,
  ShieldAlert,
  Sparkles,
  Target,
  Trash2,
  Zap,
} from 'lucide-react';
import type { BrandDNA, BusinessProfile, Language, TabId } from '../types';
import { BUSINESS_CATEGORIES, PRIMARY_GOALS, UI_COPY } from '../data/presets';
import {
  MAX_PRODUCT_IMAGES,
  compressImageFile,
  formatINR,
} from '../utils/analytics';
import {
  MAX_TEXT_INPUT_LENGTH,
  validatePositiveBudget,
  validateTextInputLength,
} from '../utils/validation';

interface BrandDnaHubProps {
  profile: BusinessProfile;
  onUpdateProfile: (next: BusinessProfile) => void;
  brandDNA: BrandDNA | null;
  isGenerating: boolean;
  generationNotice: string | null;
  onGenerateBrandDNA: () => Promise<void>;
  language: Language;
  onNavigateTab: (tab: TabId) => void;
}

const BUDGET_QUICK_OPTIONS = [6000, 8000, 12000, 20000];

export const BrandDnaHub = memo(function BrandDnaHub({
  profile,
  onUpdateProfile,
  brandDNA,
  isGenerating,
  generationNotice,
  onGenerateBrandDNA,
  language,
  onNavigateTab,
}: BrandDnaHubProps) {
  const copy = UI_COPY[language];
  const fileInputRef = useRef<HTMLInputElement>(null);
  const copyTimerRef = useRef<number | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [copiedHex, setCopiedHex] = useState<string | null>(null);
  const [copiedBrief, setCopiedBrief] = useState(false);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const updateField = <K extends keyof BusinessProfile>(
    field: K,
    value: BusinessProfile[K]
  ) => {
    onUpdateProfile({
      ...profile,
      [field]: value,
    });
  };

  const processFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setUploadError(null);

    const remainingSlots = MAX_PRODUCT_IMAGES - profile.productImages.length;
    if (remainingSlots <= 0) {
      setUploadError(`Maximum ${MAX_PRODUCT_IMAGES} product images allowed. Remove one to add another.`);
      return;
    }

    const incoming = Array.from(fileList);
    const errors: string[] = [];
    const filesToProcess = incoming.slice(0, remainingSlots);

    if (incoming.length > remainingSlots) {
      errors.push(
        `Only ${remainingSlots} slot${remainingSlots === 1 ? '' : 's'} remaining (max ${MAX_PRODUCT_IMAGES} images total).`
      );
    }

    const newlyCompressed = [];
    for (const file of filesToProcess) {
      try {
        const compressed = await compressImageFile(
          file,
          profile.productImages.length + newlyCompressed.length
        );
        newlyCompressed.push(compressed);
      } catch (err: unknown) {
        errors.push(err instanceof Error ? err.message : `Could not process ${file.name}.`);
      }
    }

    if (newlyCompressed.length > 0) {
      updateField('productImages', [...profile.productImages, ...newlyCompressed]);
    }
    if (errors.length > 0) {
      setUploadError(errors[0]);
    }
  };

  const handleFileInputChange = async (e: ChangeEvent<HTMLInputElement>) => {
    await processFiles(e.target.files);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleDrop = async (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    await processFiles(e.dataTransfer.files);
  };

  const handleRemoveImage = (imageId: string) => {
    setUploadError(null);
    updateField(
      'productImages',
      profile.productImages.filter((img) => img.id !== imageId)
    );
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const nameCheck = validateTextInputLength(
      profile.businessName,
      120,
      'Business name',
      true
    );
    if (!nameCheck.ok) {
      setFormError(nameCheck.error || 'Please enter a valid business name.');
      return;
    }

    const budgetCheck = validatePositiveBudget(profile.monthlyBudget, 'Monthly budget');
    if (!budgetCheck.ok) {
      setFormError(budgetCheck.error || 'Monthly budget must be greater than ₹0.');
      return;
    }

    const offerCheck = validateTextInputLength(
      profile.keyOffer,
      MAX_TEXT_INPUT_LENGTH,
      'Key offer',
      true
    );
    if (!offerCheck.ok) {
      setFormError(offerCheck.error || 'Key offer exceeds maximum length.');
      return;
    }

    const audienceCheck = validateTextInputLength(
      profile.targetAudience,
      MAX_TEXT_INPUT_LENGTH,
      'Target audience',
      true
    );
    if (!audienceCheck.ok) {
      setFormError(audienceCheck.error || 'Target audience exceeds maximum length.');
      return;
    }

    await onGenerateBrandDNA();
  };

  const handleCopyHex = async (hex: string) => {
    try {
      await navigator.clipboard.writeText(hex);
      setCopiedHex(hex);
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopiedHex(null), 1600);
    } catch {
      // Clipboard fallback ignored silently
    }
  };

  const handleCopyBrief = async () => {
    if (!brandDNA) return;
    const text = [
      `MarketLens AI — Brand DNA Blueprint: ${profile.businessName}`,
      `Category: ${profile.category} | Location: ${profile.cityArea} | Budget: ${formatINR(profile.monthlyBudget)}/mo`,
      '',
      `Brand Positioning:\n${brandDNA.positioning}`,
      '',
      `Core USP:\n${brandDNA.coreUSP}`,
      '',
      `Tone of Voice:\n${brandDNA.toneOfVoice}`,
      '',
      `Buyer Pain Points:\n${brandDNA.buyerPainPoints.map((p, i) => `${i + 1}. ${p}`).join('\n')}`,
      '',
      `Color Palette: ${brandDNA.colorPalette.map((c) => `${c.role} ${c.name} (${c.hex})`).join(', ')}`,
      '',
      `Best Local Posting Times:\n${brandDNA.bestPostingTimes
        .map((t) => `- ${t.dayRange} | ${t.timeSlot} (${t.platform}): ${t.reason}`)
        .join('\n')}`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(text);
      setCopiedBrief(true);
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopiedBrief(false), 1800);
    } catch {
      // Clipboard unavailable
    }
  };

  const handleExportJson = () => {
    if (!brandDNA) return;
    const payload = {
      product: 'MarketLens AI',
      exportedAt: new Date().toISOString(),
      businessProfile: {
        ...profile,
        productImagesCount: profile.productImages.length,
        productImages: undefined,
      },
      brandDNA,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const safeSlug = (profile.businessName || 'business')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-');
    link.href = url;
    link.download = `marketlens-ai-brand-dna-${safeSlug}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="grid grid-cols-12 gap-6 items-start">
      {/* Left Column: Business Profile Form */}
      <section className="col-span-12 xl:col-span-5 bg-[#FFFFFF] border border-[#E2E8F0] rounded-2xl p-6 flex flex-col gap-5">
        <div className="flex flex-col gap-1 border-b border-[#E2E8F0] pb-4">
          <h2 className="text-[16px] font-semibold text-[#0F172A] tracking-[-0.1px]">
            {copy.formHeading}
          </h2>
          <p className="text-[13px] text-[#475569] leading-[18px]">
            {copy.formSubheading}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {/* Business Name */}
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="businessName"
              className="text-[12px] font-semibold text-[#0F172A]"
            >
              {copy.fields.businessName}
            </label>
            <input
              id="businessName"
              type="text"
              required
              value={profile.businessName}
              onChange={(e) => updateField('businessName', e.target.value)}
              placeholder="e.g. Katha Coffee Roasters"
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] text-[14px] text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#4F46E5] focus:ring-2 focus:ring-[#4F46E5]/15 transition-colors"
            />
          </div>

          {/* Category & City/Area 2-Col */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="category"
                className="text-[12px] font-semibold text-[#0F172A]"
              >
                {copy.fields.category}
              </label>
              <select
                id="category"
                value={
                  BUSINESS_CATEGORIES.includes(profile.category)
                    ? profile.category
                    : BUSINESS_CATEGORIES[0]
                }
                onChange={(e) => updateField('category', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] text-[14px] text-[#0F172A] focus:outline-none focus:border-[#4F46E5] focus:ring-2 focus:ring-[#4F46E5]/15 transition-colors"
              >
                {BUSINESS_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="cityArea"
                className="text-[12px] font-semibold text-[#0F172A]"
              >
                {copy.fields.cityArea}
              </label>
              <input
                id="cityArea"
                type="text"
                required
                value={profile.cityArea}
                onChange={(e) => updateField('cityArea', e.target.value)}
                placeholder="e.g. Koregaon Park, Pune"
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] text-[14px] text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#4F46E5] focus:ring-2 focus:ring-[#4F46E5]/15 transition-colors"
              />
            </div>
          </div>

          {/* Target Audience */}
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="targetAudience"
              className="text-[12px] font-semibold text-[#0F172A]"
            >
              {copy.fields.targetAudience}
            </label>
            <textarea
              id="targetAudience"
              rows={2}
              required
              value={profile.targetAudience}
              onChange={(e) => updateField('targetAudience', e.target.value)}
              placeholder="e.g. 18–34 Pune coffee lovers, remote creators & weekend brunchers"
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] text-[14px] text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#4F46E5] focus:ring-2 focus:ring-[#4F46E5]/15 transition-colors resize-none"
            />
          </div>

          {/* Monthly Budget & Primary Goal 2-Col */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="monthlyBudget"
                className="text-[12px] font-semibold text-[#0F172A]"
              >
                {copy.fields.monthlyBudget}
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[14px] font-semibold text-[#64748B]">
                  ₹
                </span>
                <input
                  id="monthlyBudget"
                  type="number"
                  min={1000}
                  step={500}
                  required
                  value={profile.monthlyBudget || ''}
                  onChange={(e) =>
                    updateField('monthlyBudget', Math.max(0, Number(e.target.value)))
                  }
                  className="w-full pl-8 pr-3.5 py-2.5 rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] text-[14px] font-mono tabular-nums text-[#0F172A] focus:outline-none focus:border-[#4F46E5] focus:ring-2 focus:ring-[#4F46E5]/15 transition-colors"
                />
              </div>
              <div className="flex flex-wrap items-center gap-1.5 mt-0.5">
                {BUDGET_QUICK_OPTIONS.map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => updateField('monthlyBudget', amt)}
                    className={`px-2 py-0.5 rounded-md text-[11px] font-mono font-medium tabular-nums transition-colors cursor-pointer ${
                      profile.monthlyBudget === amt
                        ? 'bg-[#EEF2FF] text-[#4F46E5] border border-[#4F46E5]/30'
                        : 'bg-[#F1F5F9] text-[#475569] border border-transparent hover:text-[#0F172A]'
                    }`}
                  >
                    ₹{(amt / 1000).toFixed(0)}k
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="primaryGoal"
                className="text-[12px] font-semibold text-[#0F172A]"
              >
                {copy.fields.primaryGoal}
              </label>
              <select
                id="primaryGoal"
                value={
                  PRIMARY_GOALS.includes(profile.primaryGoal)
                    ? profile.primaryGoal
                    : PRIMARY_GOALS[0]
                }
                onChange={(e) => updateField('primaryGoal', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] text-[14px] text-[#0F172A] focus:outline-none focus:border-[#4F46E5] focus:ring-2 focus:ring-[#4F46E5]/15 transition-colors"
              >
                {PRIMARY_GOALS.map((goal) => (
                  <option key={goal} value={goal}>
                    {goal}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Key Offer */}
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="keyOffer"
              className="text-[12px] font-semibold text-[#0F172A]"
            >
              {copy.fields.keyOffer}
            </label>
            <textarea
              id="keyOffer"
              rows={2}
              maxLength={MAX_TEXT_INPUT_LENGTH}
              required
              value={profile.keyOffer}
              onChange={(e) => {
                setFormError(null);
                updateField('keyOffer', e.target.value);
              }}
              placeholder="e.g. ₹149 Monsoon Pour-Over Tasting Flight + Free Cookie till 6 PM"
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] text-[14px] text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#4F46E5] focus:ring-2 focus:ring-[#4F46E5]/15 transition-colors resize-none"
            />
          </div>

          {/* Product Image Upload (Max 5, Max 2 MB, Compressed Data URLs) */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="productImagesInput"
                className="text-[12px] font-semibold text-[#0F172A]"
              >
                {copy.fields.productImages}
              </label>
              <span className="text-[12px] font-mono font-medium text-[#475569] tabular-nums">
                {profile.productImages.length}/{MAX_PRODUCT_IMAGES}
              </span>
            </div>

            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              role="button"
              tabIndex={0}
              aria-label="Upload product photos (PNG, JPG, WebP, max 2 MB each)"
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  fileInputRef.current?.click();
                }
              }}
              className={`rounded-xl border border-dashed p-4 flex flex-col items-center justify-center text-center gap-1.5 transition-colors cursor-pointer ${
                isDragging
                  ? 'border-[#4F46E5] bg-[#EEF2FF]'
                  : 'border-[#CBD5E1] bg-[#F8FAFC] hover:border-[#4F46E5] hover:bg-[#EEF2FF]/40'
              }`}
            >
              <input
                id="productImagesInput"
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                multiple
                onChange={handleFileInputChange}
                className="hidden"
              />
              <div className="w-9 h-9 rounded-lg bg-[#FFFFFF] border border-[#E2E8F0] flex items-center justify-center text-[#4F46E5]">
                <ImagePlus className="w-4 h-4" />
              </div>
              <p className="text-[13px] font-semibold text-[#0F172A]">
                Click to upload or drag product photos
              </p>
              <p className="text-[11px] text-[#64748B]">
                PNG, JPG, WebP · Auto-compressed locally · Max 2 MB each
              </p>
            </div>

            {uploadError && (
              <div
                role="alert"
                aria-live="polite"
                className="flex items-start gap-2 p-2.5 rounded-lg bg-[#FFFBEB] border border-[#F59E0B]/40 text-[#92400E] text-[12px]"
              >
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-[#F59E0B]" />
                <span>{uploadError}</span>
              </div>
            )}

            {profile.productImages.length > 0 && (
              <div className="grid grid-cols-3 gap-2.5 pt-1">
                {profile.productImages.map((img) => (
                  <div
                    key={img.id}
                    className="group relative rounded-xl overflow-hidden border border-[#E2E8F0] bg-[#F8FAFC] flex flex-col"
                  >
                    <div className="aspect-[10/7] w-full bg-[#F1F5F9] overflow-hidden">
                      <img
                        src={img.dataUrl}
                        alt={img.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="px-2 py-1.5 flex items-center justify-between gap-1 bg-[#FFFFFF] border-t border-[#E2E8F0]">
                      <span className="text-[11px] text-[#475569] truncate" title={img.name}>
                        {img.name}
                      </span>
                      <span className="text-[10px] font-mono text-[#64748B] shrink-0 tabular-nums">
                        {img.sizeKB}KB
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveImage(img.id)}
                      aria-label={`Remove ${img.name}`}
                      className="absolute top-1.5 right-1.5 w-6 h-6 rounded-md bg-[#0F172A]/80 text-white opacity-90 sm:opacity-0 sm:group-hover:opacity-100 flex items-center justify-center hover:bg-[#DC2626] transition-opacity cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {formError && (
            <div
              role="alert"
              aria-live="polite"
              className="flex items-start gap-2 p-3 rounded-xl bg-[#FEF2F2] border border-[#DC2626]/30 text-[#991B1B] text-[12px]"
            >
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-[#DC2626]" />
              <span>{formError}</span>
            </div>
          )}

          {/* Primary CTA: Generate Brand DNA */}
          <button
            type="submit"
            disabled={isGenerating || !profile.businessName.trim()}
            className="mt-1 w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] disabled:opacity-60 text-white text-[14px] font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5] focus-visible:ring-offset-2 cursor-pointer"
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>{copy.generatingBtn}</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>{copy.generateBtn}</span>
              </>
            )}
          </button>
        </form>
      </section>

      {/* Right Column: Generated Brand DNA Blueprint */}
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
                onClick={handleCopyBrief}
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
                onClick={handleExportJson}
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

        {/* Loading Skeleton State */}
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
            {/* Top 2-Col: Brand Positioning + Core USP */}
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

            {/* Tone of Voice Card */}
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

            {/* 3 Buyer Pain Points */}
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

            {/* 3-Hex Color Palette */}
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
                    onClick={() => handleCopyHex(swatch.hex)}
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

            {/* Best Local Posting Times */}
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
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[12px] font-semibold text-[#4F46E5] bg-[#EEF2FF] px-2 py-0.5 rounded-md">
                          {slot.dayRange}
                        </span>
                      </div>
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

              {/* Next Step Handoff Footer */}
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
    </div>
  );
});
