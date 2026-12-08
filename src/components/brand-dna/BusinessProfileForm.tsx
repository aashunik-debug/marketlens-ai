import { memo } from 'react';
import type { ChangeEvent, DragEvent, FormEvent, RefObject } from 'react';
import {
  AlertTriangle,
  ImagePlus,
  Loader2,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type { BusinessProfile } from '../../types';
import type { LocalizedStrings } from '../../data/presets';
import { BUSINESS_CATEGORIES, PRIMARY_GOALS } from '../../data/presets';
import { MAX_PRODUCT_IMAGES } from '../../utils/analytics';
import { MAX_TEXT_INPUT_LENGTH } from '../../utils/validation';

const BUDGET_QUICK_OPTIONS = [6000, 8000, 12000, 15000, 20000];

interface BusinessProfileFormProps {
  profile: BusinessProfile;
  copy: LocalizedStrings;
  fileInputRef: RefObject<HTMLInputElement | null>;
  isGenerating: boolean;
  isDragging: boolean;
  uploadError: string | null;
  formError: string | null;
  onUpdateField: <K extends keyof BusinessProfile>(
    field: K,
    value: BusinessProfile[K]
  ) => void;
  onClearFormError: () => void;
  onDragStateChange: (dragging: boolean) => void;
  onDropFiles: (e: DragEvent<HTMLDivElement>) => void;
  onFileInputChange: (e: ChangeEvent<HTMLInputElement>) => void;
  onRemoveImage: (imageId: string) => void;
  onSubmit: (e: FormEvent) => void;
}

export const BusinessProfileForm = memo(function BusinessProfileForm({
  profile,
  copy,
  fileInputRef,
  isGenerating,
  isDragging,
  uploadError,
  formError,
  onUpdateField,
  onClearFormError,
  onDragStateChange,
  onDropFiles,
  onFileInputChange,
  onRemoveImage,
  onSubmit,
}: BusinessProfileFormProps) {
  return (
    <section className="col-span-12 xl:col-span-5 bg-[#FFFFFF] border border-[#E2E8F0] rounded-2xl p-6 flex flex-col gap-5">
      <div className="flex flex-col gap-1 border-b border-[#E2E8F0] pb-4">
        <h2 className="text-[16px] font-semibold text-[#0F172A] tracking-[-0.1px]">
          {copy.formHeading}
        </h2>
        <p className="text-[13px] text-[#475569] leading-[18px]">
          {copy.formSubheading}
        </p>
      </div>

      <form onSubmit={onSubmit} className="flex flex-col gap-4">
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
            onChange={(e) => onUpdateField('businessName', e.target.value)}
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
              onChange={(e) => onUpdateField('category', e.target.value)}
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
              onChange={(e) => onUpdateField('cityArea', e.target.value)}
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
            onChange={(e) => onUpdateField('targetAudience', e.target.value)}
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
                  onUpdateField('monthlyBudget', Math.max(0, Number(e.target.value)))
                }
                className="w-full pl-8 pr-3.5 py-2.5 rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] text-[14px] font-mono tabular-nums text-[#0F172A] focus:outline-none focus:border-[#4F46E5] focus:ring-2 focus:ring-[#4F46E5]/15 transition-colors"
              />
            </div>
            <div className="flex flex-wrap items-center gap-1.5 mt-0.5">
              {BUDGET_QUICK_OPTIONS.map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => onUpdateField('monthlyBudget', amt)}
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
              onChange={(e) => onUpdateField('primaryGoal', e.target.value)}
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
              onClearFormError();
              onUpdateField('keyOffer', e.target.value);
            }}
            placeholder="e.g. ₹149 Monsoon Pour-Over Tasting Flight + Free Cookie till 6 PM"
            className="w-full px-3.5 py-2.5 rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] text-[14px] text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#4F46E5] focus:ring-2 focus:ring-[#4F46E5]/15 transition-colors resize-none"
          />
        </div>

        {/* Product Image Upload */}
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
              onDragStateChange(true);
            }}
            onDragLeave={() => onDragStateChange(false)}
            onDrop={onDropFiles}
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
              onChange={onFileInputChange}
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
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="px-2 py-1.5 flex items-center justify-between gap-1 bg-[#FFFFFF] border-t border-[#E2E8F0]">
                    <span
                      className="text-[11px] text-[#475569] truncate"
                      title={img.name}
                    >
                      {img.name}
                    </span>
                    <span className="text-[10px] font-mono text-[#64748B] shrink-0 tabular-nums">
                      {img.sizeKB}KB
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRemoveImage(img.id)}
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

        {/* Primary CTA */}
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
  );
});
