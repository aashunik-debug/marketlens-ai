import { memo, useCallback, useEffect, useRef, useState } from 'react';
import type { ChangeEvent, DragEvent, FormEvent } from 'react';
import type { BrandDNA, BusinessProfile, Language, TabId } from '../types';
import { UI_COPY } from '../data/presets';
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
import { BusinessProfileForm } from './brand-dna/BusinessProfileForm';
import { BrandDnaBlueprint } from './brand-dna/BrandDnaBlueprint';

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

  const updateField = useCallback(
    <K extends keyof BusinessProfile>(field: K, value: BusinessProfile[K]) => {
      onUpdateProfile({
        ...profile,
        [field]: value,
      });
    },
    [onUpdateProfile, profile]
  );

  const processFiles = useCallback(
    async (fileList: FileList | null) => {
      if (!fileList || fileList.length === 0) return;
      setUploadError(null);

      const remainingSlots = MAX_PRODUCT_IMAGES - profile.productImages.length;
      if (remainingSlots <= 0) {
        setUploadError(
          `Maximum ${MAX_PRODUCT_IMAGES} product images allowed. Remove one to add another.`
        );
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
          errors.push(
            err instanceof Error ? err.message : `Could not process ${file.name}.`
          );
        }
      }

      if (newlyCompressed.length > 0) {
        updateField('productImages', [
          ...profile.productImages,
          ...newlyCompressed,
        ]);
      }
      if (errors.length > 0) {
        setUploadError(errors[0]);
      }
    },
    [profile.productImages, updateField]
  );

  const handleFileInputChange = useCallback(
    async (e: ChangeEvent<HTMLInputElement>) => {
      await processFiles(e.target.files);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    },
    [processFiles]
  );

  const handleDrop = useCallback(
    async (e: DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      setIsDragging(false);
      await processFiles(e.dataTransfer.files);
    },
    [processFiles]
  );

  const handleRemoveImage = useCallback(
    (imageId: string) => {
      setUploadError(null);
      updateField(
        'productImages',
        profile.productImages.filter((img) => img.id !== imageId)
      );
    },
    [profile.productImages, updateField]
  );

  const handleSubmit = useCallback(
    async (e: FormEvent) => {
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

      const budgetCheck = validatePositiveBudget(
        profile.monthlyBudget,
        'Monthly budget'
      );
      if (!budgetCheck.ok) {
        setFormError(
          budgetCheck.error || 'Monthly budget must be greater than ₹0.'
        );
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
        setFormError(
          audienceCheck.error || 'Target audience exceeds maximum length.'
        );
        return;
      }

      await onGenerateBrandDNA();
    },
    [onGenerateBrandDNA, profile]
  );

  const handleCopyHex = useCallback(async (hex: string) => {
    try {
      await navigator.clipboard.writeText(hex);
      setCopiedHex(hex);
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopiedHex(null), 1600);
    } catch {
      // Clipboard fallback ignored silently
    }
  }, []);

  const handleCopyBrief = useCallback(async () => {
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
  }, [brandDNA, profile]);

  const handleExportJson = useCallback(() => {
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
  }, [brandDNA, profile]);

  const handleClearFormError = useCallback(() => setFormError(null), []);

  return (
    <div className="grid grid-cols-12 gap-6 items-start">
      <BusinessProfileForm
        profile={profile}
        copy={copy}
        fileInputRef={fileInputRef}
        isGenerating={isGenerating}
        isDragging={isDragging}
        uploadError={uploadError}
        formError={formError}
        onUpdateField={updateField}
        onClearFormError={handleClearFormError}
        onDragStateChange={setIsDragging}
        onDropFiles={handleDrop}
        onFileInputChange={handleFileInputChange}
        onRemoveImage={handleRemoveImage}
        onSubmit={handleSubmit}
      />

      <BrandDnaBlueprint
        profile={profile}
        brandDNA={brandDNA}
        copy={copy}
        isGenerating={isGenerating}
        generationNotice={generationNotice}
        copiedHex={copiedHex}
        copiedBrief={copiedBrief}
        onGenerateBrandDNA={onGenerateBrandDNA}
        onCopyHex={handleCopyHex}
        onCopyBrief={handleCopyBrief}
        onExportJson={handleExportJson}
        onNavigateTab={onNavigateTab}
      />
    </div>
  );
});
