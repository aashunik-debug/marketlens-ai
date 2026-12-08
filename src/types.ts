export type Language = 'en' | 'hinglish' | 'hi' | 'mr';

export type TabId =
  | 'brand-dna'
  | 'ugc-studio'
  | 'campaign-planner'
  | 'campaign-analytics';

export interface ProductImage {
  id: string;
  name: string;
  dataUrl: string;
  sizeKB: number;
  isPreset?: boolean;
}

export interface BusinessProfile {
  id: string;
  businessName: string;
  category: string;
  cityArea: string;
  targetAudience: string;
  monthlyBudget: number;
  primaryGoal: string;
  keyOffer: string;
  productImages: ProductImage[];
}

export interface BrandColorSwatch {
  hex: string;
  name: string;
  role: string;
}

export interface PostingTimeSlot {
  dayRange: string;
  timeSlot: string;
  platform: string;
  reason: string;
}

export interface BrandDNA {
  positioning: string;
  toneOfVoice: string;
  buyerPainPoints: string[];
  coreUSP: string;
  colorPalette: BrandColorSwatch[];
  bestPostingTimes: PostingTimeSlot[];
  generatedAt: string;
  language: Language;
  source: 'gemini' | 'fallback' | 'preset';
}

export interface CampaignPreviewMetrics {
  spend: number;
  revenue: number;
  roas: number;
  cpl: number;
  leads: number;
  orders: number;
  impressions: number;
  clicks: number;
}

export interface DemoPreset {
  id: string;
  shortLabel: string;
  badgeLocation: string;
  campaignTag: string;
  campaignMeta: string;
  profile: BusinessProfile;
  initialBrandDNA: BrandDNA;
  previewMetrics: CampaignPreviewMetrics;
}

export interface GenerateBrandDNAResult {
  brandDNA: BrandDNA;
  usedFallback: boolean;
  notice?: string;
}

// Phase 2: UGC Reel Studio Domain Types
export type ReelDuration = 15 | 30;

export type HookType = 'Curiosity' | 'Pain Point' | 'Local Offer';

export type ScriptStyleKey = 'Founder Story' | 'Fast Product Demo';

export type VoiceTone = 'Energetic' | 'Warm Conversational' | 'Urgent Offer';

export type VisualTheme = 'Bold Subtitles' | 'Minimal Clean' | 'High-Contrast Offer';

export type ImageFramingMode = 'auto' | 'fill' | 'fit-blur';

export interface UgcHook {
  id: string;
  type: HookType;
  text: string;
  scrollStopScore: number;
  clarityScore: number;
  localRelevanceScore: number;
  compositeScore: number;
  whyItWorks: string;
}

export interface UgcScene {
  id: string;
  timeRange: string;
  startSec: number;
  endSec: number;
  title: string;
  spokenLine: string;
  onScreenCaption: string;
  cameraAngle: string;
}

export interface UgcScriptStyle {
  style: ScriptStyleKey;
  tagline: string;
  scenes: UgcScene[];
}

export interface UgcCreativePack {
  topic: string;
  duration: ReelDuration;
  language: Language;
  hooks: UgcHook[];
  scripts: Record<ScriptStyleKey, UgcScriptStyle>;
  generatedAt: string;
  source: 'gemini' | 'fallback';
}

export interface GenerateUgcCreativeResult {
  creative: UgcCreativePack;
  usedFallback: boolean;
  notice?: string;
}

export interface RenderedVideoArtifact {
  url: string;
  mimeType: string;
  fileName: string;
  durationSec: number;
  sizeKB: number;
  variantLabel: string;
  hookText: string;
}
