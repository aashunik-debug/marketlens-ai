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
  defaultCampaignObjective: CampaignObjective;
  defaultAovINR: number;
  defaultProfitMarginPct: number;
  profile: BusinessProfile;
  initialBrandDNA: BrandDNA;
  previewMetrics: CampaignPreviewMetrics;
  sampleCampaignRows: CampaignResultRow[];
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

export interface UgcHandoff {
  topic: string;
  angle?: string;
  sourceLabel: string;
  triggerId: number;
}

// Phase 3: Campaign Planner & Budget Allocator Types
export type CampaignObjective =
  | 'Weekend Footfall'
  | 'WhatsApp Orders'
  | 'Free Trial Signups'
  | 'Festive Offer Push';

export type CampaignDurationDays = 7 | 14;

export type CampaignChannel =
  | 'Instagram Reel'
  | 'WhatsApp'
  | 'Google Business'
  | 'Local Offer';

export interface CampaignDayItem {
  id: string;
  dayNumber: number;
  dayLabel: string;
  channel: CampaignChannel;
  contentTheme: string;
  copyText: string;
  bestPostingTime: string;
  targetKpi: string;
  reelAngle?: string;
}

export interface CampaignPlan {
  objective: CampaignObjective;
  durationDays: CampaignDurationDays;
  language: Language;
  summary: string;
  days: CampaignDayItem[];
  generatedAt: string;
  source: 'gemini' | 'fallback';
}

export interface GenerateCampaignPlanResult {
  plan: CampaignPlan;
  usedFallback: boolean;
  notice?: string;
}

export type BudgetBucketKey =
  | 'paidReelsBoost'
  | 'whatsappIncentives'
  | 'localCreators'
  | 'contentProduction';

export type BudgetSplitPercentages = Record<BudgetBucketKey, number>;

export interface BudgetBucketBreakdown {
  key: BudgetBucketKey;
  label: string;
  description: string;
  percent: number;
  amountINR: number;
  estimatedReach: number;
  estimatedClicks: number;
  estimatedLeads: number;
}

export interface BudgetAllocationResult {
  totalBudgetINR: number;
  totalPercent: number;
  buckets: BudgetBucketBreakdown[];
  totalEstimatedReach: number;
  totalEstimatedClicks: number;
  totalEstimatedLeads: number;
  estimatedCPL: number;
}

// Phase 4: Campaign Analytics & AI Growth Diagnostics Types
export type HookVariant = 'Hook A' | 'Hook B';

export interface CampaignResultRow {
  id: string;
  date: string;
  hookVariant: HookVariant;
  spend: number;
  impressions: number;
  retention3sPct: number;
  clicks: number;
  leads: number;
  orders: number;
  revenue: number;
}

export interface AnalyticsKpiSummary {
  totalSpend: number;
  totalRevenue: number;
  totalImpressions: number;
  totalClicks: number;
  totalLeads: number;
  totalOrders: number;
  roas: number;
  cpl: number;
  ctrPct: number;
  clickToLeadPct: number;
  leadToOrderPct: number;
  conversionRatePct: number;
  avgRetention3sPct: number;
  worstDropOffStage: string;
}

export interface FunnelStageDatum {
  stage: string;
  shortLabel: string;
  count: number;
  visualScore: number;
  shareOfTopPct: number;
  conversionFromPrevPct: number;
  dropOffFromPrevPct: number;
  barColor: string;
  subLabel: string;
}

export interface HookVariantMetrics {
  variant: HookVariant;
  rows: number;
  spend: number;
  revenue: number;
  impressions: number;
  clicks: number;
  leads: number;
  orders: number;
  avgRetention3sPct: number;
  ctrPct: number;
  roas: number;
  cpl: number;
}

export interface HookComparisonSummary {
  hookA: HookVariantMetrics;
  hookB: HookVariantMetrics;
  winningHook: HookVariant | 'Tie';
  weakHook: HookVariant | null;
  retentionDeltaPct: number;
  ctrDeltaPct: number;
}

export interface DailySpendRevenuePoint {
  date: string;
  label: string;
  spend: number;
  revenue: number;
  roas: number;
  leads: number;
  orders: number;
}

export interface CsvParseResult {
  ok: boolean;
  rows: CampaignResultRow[];
  errors: string[];
}

export interface DiagnosticsActionItem {
  priority: 'Priority 1' | 'Priority 2' | 'Priority 3';
  impactTag: string;
  title: string;
  fixExplanation: string;
  projectedLift: string;
}

export interface GrowthDiagnosticsReport {
  bottleneckHeadline: string;
  bottleneckBadge: string;
  projectedMonthlyLiftSummary: string;
  actions: DiagnosticsActionItem[];
  weakHookBrief: string;
  weakHookAngle: string;
  generatedAt: string;
  language: Language;
  source: 'gemini' | 'fallback';
}

export interface GenerateDiagnosticsResult {
  report: GrowthDiagnosticsReport;
  usedFallback: boolean;
  notice?: string;
}


