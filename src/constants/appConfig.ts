/**
 * Centralized application constants, model fallback configuration, cache policies,
 * storage keys, and runtime validation limits for MarketLens AI.
 */

export const APP_NAME = 'MarketLens AI';
export const APP_SUBTITLE = 'AI Marketing & Growth Command Center';

export const GEMINI_FALLBACK_MODELS = [
  'gemini-4-hydrogen',
  'gemini-3.8-flash',
  'gemini-3.5-flash-lite',
] as const;

export type GeminiModelName = (typeof GEMINI_FALLBACK_MODELS)[number];

export const GEMINI_CACHE_MAX_ENTRIES = 30;
export const GEMINI_CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes
export const GEMINI_RETRY_DELAY_MS = 600;

export const CLEAN_BUSY_NOTICE =
  'Live AI servers are busy — loaded smart offline strategy';

export const STORAGE_KEYS = {
  profile: 'marketlens_ai_business_profile_v1',
  brandDNA: 'marketlens_ai_brand_dna_v1',
  language: 'marketlens_ai_language_v1',
  presetId: 'marketlens_ai_preset_id_v1',
} as const;

export const STORAGE_DEBOUNCE_MS = 300;

export const ALLOWED_IMAGE_MIME_TYPES = [
  'image/png',
  'image/jpeg',
  'image/webp',
] as const;

export const VALIDATION_LIMITS = {
  maxUploadedImages: 5,
  maxImageFileSizeBytes: 2 * 1024 * 1024, // 2 MB
  maxTextInputLength: 500,
  minBudgetINR: 500,
  defaultBudgetINR: 8000,
} as const;

export const REEL_SPEC = {
  width: 540,
  height: 960,
  fps: 30,
  safeMarginX: 48,
  minDurationSec: 5,
  maxDurationSec: 60,
} as const;
