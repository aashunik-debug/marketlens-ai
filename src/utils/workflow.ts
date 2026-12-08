import type {
  BrandDNA,
  BusinessProfile,
  CampaignDayItem,
  DemoPreset,
  GrowthDiagnosticsReport,
  UgcHandoff,
} from '../types';

/**
 * Safely parses a raw JSON string from storage, returning `fallback` on null,
 * malformed JSON, or failed runtime type validation.
 */
export function safeParseStorageJson<T>(
  raw: string | null | undefined,
  fallback: T,
  validator?: (value: unknown) => value is T
): T {
  if (!raw || typeof raw !== 'string') {
    return fallback;
  }
  try {
    const parsed: unknown = JSON.parse(raw);
    if (validator) {
      return validator(parsed) ? parsed : fallback;
    }
    return parsed === null || parsed === undefined ? fallback : (parsed as T);
  } catch {
    return fallback;
  }
}

/**
 * Reads and parses a key from browser `localStorage` with full corruption recovery.
 */
export function readLocalStorageSafe<T>(
  key: string,
  fallback: T,
  validator?: (value: unknown) => value is T
): T {
  if (typeof window === 'undefined' || !window.localStorage) {
    return fallback;
  }
  try {
    const raw = window.localStorage.getItem(key);
    return safeParseStorageJson(raw, fallback, validator);
  } catch {
    return fallback;
  }
}

/**
 * Serializes and writes a value to browser `localStorage`, returning false on quota or access errors.
 */
export function writeLocalStorageSafe<T>(key: string, value: T): boolean {
  if (typeof window === 'undefined' || !window.localStorage) {
    return false;
  }
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

/**
 * Produces a synchronized workspace state snapshot when loading a Demo Business preset.
 */
export function buildPresetWorkspaceState(preset: DemoPreset): {
  activePresetId: string;
  businessProfile: BusinessProfile;
  brandDNA: BrandDNA;
  ugcHandoff: null;
  generationNotice: null;
} {
  return {
    activePresetId: preset.id,
    businessProfile: {
      ...preset.profile,
      productImages: preset.profile.productImages.map((img) => ({ ...img })),
    },
    brandDNA: {
      ...preset.initialBrandDNA,
      buyerPainPoints: [...preset.initialBrandDNA.buyerPainPoints],
      colorPalette: preset.initialBrandDNA.colorPalette.map((c) => ({ ...c })),
      bestPostingTimes: preset.initialBrandDNA.bestPostingTimes.map((t) => ({ ...t })),
    },
    ugcHandoff: null,
    generationNotice: null,
  };
}

/**
 * Builds a structured cross-tab handoff payload from a Campaign Planner Instagram Reel day card
 * to Tab 2 (UGC Reel Studio) with a unique freshness `triggerId`.
 */
export function createPlannerToUgcHandoff(
  day: CampaignDayItem,
  triggerId: number = Date.now()
): UgcHandoff {
  const cleanAngle = day.reelAngle?.trim() || undefined;
  const fallbackCopy = day.copyText.replace(/\s+/g, ' ').trim().slice(0, 80);
  const summaryText = cleanAngle || fallbackCopy;
  const topic = summaryText
    ? `${day.contentTheme.trim()}: ${summaryText}`
    : day.contentTheme.trim();

  return {
    topic,
    angle: cleanAngle,
    sourceLabel: `Campaign Planner • Day ${day.dayNumber}`,
    triggerId,
  };
}

/**
 * Builds a structured cross-tab handoff payload from Campaign Analytics AI Growth Diagnostics
 * to Tab 2 (UGC Reel Studio) so founders can immediately regenerate a stronger opening hook.
 */
export function createAnalyticsToUgcHandoff(
  diagnostics: GrowthDiagnosticsReport,
  triggerId: number = Date.now()
): UgcHandoff {
  return {
    topic: diagnostics.weakHookBrief.trim(),
    angle: diagnostics.weakHookAngle.trim() || undefined,
    sourceLabel: 'Campaign Analytics • AI Coach',
    triggerId,
  };
}

/**
 * Determines whether an incoming cross-tab handoff has a fresher `triggerId`
 * than the last applied handoff so repeated clicks always propagate cleanly.
 */
export function isHandoffFresh(
  incoming: UgcHandoff | null,
  lastAppliedTriggerId: number | null
): boolean {
  if (!incoming || !incoming.topic.trim()) return false;
  if (lastAppliedTriggerId === null) return true;
  return incoming.triggerId > lastAppliedTriggerId;
}

/**
 * Resolves the active UGC Reel Studio topic, giving priority to an explicit cross-tab handoff
 * before falling back to Brand DNA or Business Profile defaults.
 */
export function resolveActiveUgcTopic(
  handoff: UgcHandoff | null,
  profile: BusinessProfile,
  brandDNA: BrandDNA | null
): string {
  const handoffTopic = handoff?.topic?.trim();
  if (handoffTopic) return handoffTopic;
  return (
    profile.keyOffer.trim() ||
    brandDNA?.coreUSP?.trim() ||
    `${profile.businessName.trim()} ${profile.primaryGoal.trim()}`.trim()
  );
}
