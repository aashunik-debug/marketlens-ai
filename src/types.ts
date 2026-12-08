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
