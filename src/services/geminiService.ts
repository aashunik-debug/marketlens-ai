import type {
  AnalyticsKpiSummary,
  BrandDNA,
  BusinessProfile,
  CampaignChannel,
  CampaignDayItem,
  CampaignDurationDays,
  CampaignObjective,
  CampaignPlan,
  DiagnosticsActionItem,
  GenerateBrandDNAResult,
  GenerateCampaignPlanResult,
  GenerateDiagnosticsResult,
  GenerateUgcCreativeResult,
  GrowthDiagnosticsReport,
  HookComparisonSummary,
  HookType,
  Language,
  ReelDuration,
  ScriptStyleKey,
  UgcCreativePack,
  UgcHook,
  UgcScene,
  UgcScriptStyle,
} from '../types';
import { DEMO_PRESETS } from '../data/presets';
import {
  CLEAN_BUSY_NOTICE,
  GEMINI_CACHE_MAX_ENTRIES,
  GEMINI_CACHE_TTL_MS,
  GEMINI_FALLBACK_MODELS,
  GEMINI_RETRY_DELAY_MS,
} from '../constants/appConfig';
import { formatINR, normalizeHex } from '../utils/analytics';

function buildFallbackBrandDNA(profile: BusinessProfile, language: Language): BrandDNA {
  const matchedPreset = DEMO_PRESETS.find(
    (p) =>
      p.id === profile.id ||
      p.profile.businessName.toLowerCase() === profile.businessName.trim().toLowerCase()
  );

  const name = profile.businessName.trim() || 'Your Business';
  const category = profile.category.trim() || 'Local SMB';
  const city = profile.cityArea.trim() || 'your neighborhood';
  const audience = profile.targetAudience.trim() || 'local customers';
  const goal = profile.primaryGoal.trim() || 'Local Growth';
  const offer = profile.keyOffer.trim() || 'Exclusive introductory offer';
  const budgetLabel = formatINR(profile.monthlyBudget || 8000);

  if (matchedPreset && language === 'en') {
    return {
      ...matchedPreset.initialBrandDNA,
      generatedAt: new Date().toISOString(),
      language,
      source: 'fallback',
    };
  }

  if (language === 'hinglish') {
    return {
      positioning: `${name} (${city}) ek modern ${category} brand hai jo ${audience} ko authentic quality aur super-convenient local experience deta hai—bina kisi overpricing ke.`,
      toneOfVoice: `Warm, relatable aur local-first Hinglish tone. Reels aur WhatsApp pe seedha value dikhao—${goal} ko drive karne ke liye crisp hooks aur real proof use karo.`,
      buyerPainPoints: [
        `${city} mein consistent quality aur transparent pricing milna mushkil lagta hai.`,
        `Generic ads aur slow replies ki wajah se customers online enquire karne ke baad drop-off ho jaate hain.`,
        `${audience} ko first-time try karne ke liye ek low-risk, irresistible local offer chahiye.`,
      ],
      coreUSP: `${name} ka hero offer — "${offer}" — ${budgetLabel}/month ke smart hyperlocal targeting ke saath ${city} mein instant trust aur ${goal} create karta hai.`,
      colorPalette: matchedPreset?.initialBrandDNA.colorPalette ?? [
        { hex: '#4F46E5', name: 'Deep Indigo', role: 'Primary' },
        { hex: '#10B981', name: 'Growth Emerald', role: 'Secondary' },
        { hex: '#F59E0B', name: 'Warm Amber', role: 'Accent' },
      ],
      bestPostingTimes: [
        {
          dayRange: 'Fri – Sun',
          timeSlot: '10:00 AM – 12:00 PM',
          platform: 'Instagram Reels',
          reason: `${city} mein weekend plans banate waqt highest discovery aur shares milte hain.`,
        },
        {
          dayRange: 'Tue – Thu',
          timeSlot: '6:30 PM – 8:30 PM',
          platform: 'Instagram Stories',
          reason: `Post-office scrolling window jahan quick offer polls aur DM replies fast convert hote hain.`,
        },
        {
          dayRange: 'Fri',
          timeSlot: '1:00 PM – 2:30 PM',
          platform: 'WhatsApp Broadcast',
          reason: `Lunch-hour broadcast se weekend ${goal.toLowerCase()} bookings instant boost hoti hain.`,
        },
      ],
      generatedAt: new Date().toISOString(),
      language,
      source: 'fallback',
    };
  }

  if (language === 'hi') {
    return {
      positioning: `${name} (${city}) एक भरोसेमंद स्थानीय ${category} ब्रांड है जो ${audience} को बेहतरीन गुणवत्ता और सहज अनुभव प्रदान करता है।`,
      toneOfVoice: `आत्मीय, स्पष्ट और स्थानीय जुड़ाव वाली संवाद शैली। रील्स और व्हाट्सऐप संदेशों में सीधे लाभ और वास्तविक अनुभव दिखाएं।`,
      buyerPainPoints: [
        `${city} में भरोसेमंद गुणवत्ता और पारदर्शी कीमत के बीच सही विकल्प चुनना कठिन होता है।`,
        `धीमे उत्तर और अस्पष्ट ऑफ़र के कारण इच्छुक ग्राहक बुकिंग या ऑर्डर पूरा नहीं करते।`,
        `${audience} पहली बार आज़माने से पहले एक आकर्षक और भरोसेमंद स्थानीय ऑफ़र चाहते हैं।`,
      ],
      coreUSP: `${name} का विशेष ऑफ़र — "${offer}" — ${budgetLabel} के स्मार्ट मासिक बजट के साथ ${city} में तेज़ी से ${goal} बढ़ाता है।`,
      colorPalette: matchedPreset?.initialBrandDNA.colorPalette ?? [
        { hex: '#4F46E5', name: 'गहरा इंडिगो', role: 'Primary' },
        { hex: '#10B981', name: 'ग्रोथ एमराल्ड', role: 'Secondary' },
        { hex: '#F59E0B', name: 'गोल्डन एम्बर', role: 'Accent' },
      ],
      bestPostingTimes: [
        {
          dayRange: 'शुक्र – रवि',
          timeSlot: '10:00 AM – 12:00 PM',
          platform: 'इंस्टाग्राम रील्स',
          reason: `सप्ताहांत की योजना बनाते समय स्थानीय दर्शकों का ध्यान सबसे अधिक रहता है।`,
        },
        {
          dayRange: 'मंगल – गुरु',
          timeSlot: '6:30 PM – 8:30 PM',
          platform: 'इंस्टाग्राम स्टोरीज़',
          reason: `शाम के समय ग्राहक ऑफ़र देखने और संदेश भेजने में सबसे सक्रिय होते हैं।`,
        },
        {
          dayRange: 'शुक्रवार',
          timeSlot: '1:00 PM – 2:30 PM',
          platform: 'व्हाट्सऐप ब्रॉडकास्ट',
          reason: `दोपहर के ब्रेक में भेजे गए ऑफ़र पर तुरंत बुकिंग और पूछताछ मिलती है।`,
        },
      ],
      generatedAt: new Date().toISOString(),
      language,
      source: 'fallback',
    };
  }

  if (language === 'mr') {
    return {
      positioning: `${name} (${city}) हा ${audience} साठी दर्जेदार आणि विश्वासार्ह स्थानिक ${category} ब्रँड आहे, जो उत्तम अनुभव आणि योग्य किंमत एकत्र आणतो.`,
      toneOfVoice: `आपुलकीची, थेट आणि स्थानिक संदर्भ असलेली संवाद शैली. रील्स आणि व्हॉट्सॲपवर प्रत्यक्ष अनुभव आणि स्पष्ट ऑफर दाखवा.`,
      buyerPainPoints: [
        `${city} मध्ये खात्रीशीर दर्जा आणि पारदर्शक किंमत असलेला पर्याय शोधणे कठीण जाते.`,
        `उशिरा मिळणारे प्रतिसाद आणि अस्पष्ट माहितीमुळे ग्राहक चौकशी करून पुढे ऑर्डर पूर्ण करत नाहीत.`,
        `${audience} ला पहिल्यांदा अनुभव घेण्यासाठी विश्वासार्ह आणि आकर्षक स्थानिक ऑफरची गरज असते.`,
      ],
      coreUSP: `${name} ची खास ऑफर — "${offer}" — ${budgetLabel} च्या नियोजित बजेटमध्ये ${city} मधील ग्राहकांचा विश्वास जिंकून ${goal} वाढवते.`,
      colorPalette: matchedPreset?.initialBrandDNA.colorPalette ?? [
        { hex: '#4F46E5', name: 'इंडीगो ब्लू', role: 'Primary' },
        { hex: '#10B981', name: 'एमराल्ड ग्रीन', role: 'Secondary' },
        { hex: '#F59E0B', name: 'वॉर्म ॲम्बर', role: 'Accent' },
      ],
      bestPostingTimes: [
        {
          dayRange: 'शुक्र – रवि',
          timeSlot: '10:00 AM – 12:00 PM',
          platform: 'इंस्टाग्राम रील्स',
          reason: `वीकेंडचे नियोजन करताना स्थानिक प्रेक्षकांचा सर्वाधिक प्रतिसाद मिळतो.`,
        },
        {
          dayRange: 'मंगळ – गुरु',
          timeSlot: '6:30 PM – 8:30 PM',
          platform: 'इंस्टाग्राम स्टोरीज',
          reason: `संध्याकाळच्या वेळेत ऑफर्स पाहण्याचे आणि थेट मेसेज करण्याचे प्रमाण जास्त असते.`,
        },
        {
          dayRange: 'शुक्रवार',
          timeSlot: '1:00 PM – 2:30 PM',
          platform: 'व्हॉट्सॲप ब्रॉडकास्ट',
          reason: `दुपारच्या वेळी पाठवलेल्या ऑफरमुळे वीकेंड बुकिंग आणि ऑर्डर्स झपाट्याने वाढतात.`,
        },
      ],
      generatedAt: new Date().toISOString(),
      language,
      source: 'fallback',
    };
  }

  return {
    positioning: `${name} is ${city}’s go-to ${category} tailored for ${audience}, pairing standout product craft with frictionless local discovery and transparent value.`,
    toneOfVoice: `Warm, crisp, and hyperlocal. Lead every Reel and WhatsApp broadcast with tangible proof, relatable neighborhood cues, and a clear next step toward ${goal}.`,
    buyerPainPoints: [
      `Inconsistent quality and inflated pricing across competing ${category.toLowerCase()} options in ${city}.`,
      `Slow DM/WhatsApp response times and unclear offer terms that stall high-intent local buyers.`,
      `Lack of a low-friction introductory reason for ${audience} to try a new neighborhood brand this week.`,
    ],
    coreUSP: `${name} combines local craft in ${city} with an unbeatable starter hook — "${offer}" — engineered to maximize ${goal} within a ${budgetLabel}/month growth budget.`,
    colorPalette: [
      { hex: '#4F46E5', name: 'Deep Indigo', role: 'Primary' },
      { hex: '#10B981', name: 'Growth Emerald', role: 'Secondary' },
      { hex: '#F59E0B', name: 'Warm Amber', role: 'Accent' },
    ],
    bestPostingTimes: [
      {
        dayRange: 'Fri – Sun',
        timeSlot: '10:00 AM – 12:00 PM',
        platform: 'Instagram Reels',
        reason: `Peak discovery window when ${city} locals plan weekend outings and purchases.`,
      },
      {
        dayRange: 'Tue – Thu',
        timeSlot: '6:30 PM – 8:30 PM',
        platform: 'Instagram Stories',
        reason: `Post-work mobile browsing window ideal for quick offer polls and direct replies.`,
      },
      {
        dayRange: 'Fri',
        timeSlot: '1:00 PM – 2:30 PM',
        platform: 'WhatsApp Broadcast',
        reason: `Midday reminder converts warm contacts into immediate weekend ${goal.toLowerCase()}.`,
      },
    ],
    generatedAt: new Date().toISOString(),
    language,
    source: 'fallback',
  };
}

function sanitizeBrandDNA(raw: Partial<BrandDNA>, fallback: BrandDNA, language: Language): BrandDNA {
  const palette =
    Array.isArray(raw.colorPalette) && raw.colorPalette.length >= 3
      ? raw.colorPalette.slice(0, 3).map((item, idx) => ({
          hex: normalizeHex(item?.hex, fallback.colorPalette[idx]?.hex || '#4F46E5'),
          name: item?.name || fallback.colorPalette[idx]?.name || `Color ${idx + 1}`,
          role: item?.role || ['Primary', 'Secondary', 'Accent'][idx],
        }))
      : fallback.colorPalette;

  const painPoints =
    Array.isArray(raw.buyerPainPoints) && raw.buyerPainPoints.length >= 3
      ? raw.buyerPainPoints.slice(0, 3).map((p) => String(p))
      : fallback.buyerPainPoints;

  const postingTimes =
    Array.isArray(raw.bestPostingTimes) && raw.bestPostingTimes.length >= 1
      ? raw.bestPostingTimes.slice(0, 3).map((slot, idx) => ({
          dayRange: slot?.dayRange || fallback.bestPostingTimes[idx]?.dayRange || 'Fri – Sun',
          timeSlot: slot?.timeSlot || fallback.bestPostingTimes[idx]?.timeSlot || '6:00 PM – 8:00 PM',
          platform: slot?.platform || fallback.bestPostingTimes[idx]?.platform || 'Instagram Reels',
          reason: slot?.reason || fallback.bestPostingTimes[idx]?.reason || 'Peak local engagement window.',
        }))
      : fallback.bestPostingTimes;

  return {
    positioning: raw.positioning?.trim() || fallback.positioning,
    toneOfVoice: raw.toneOfVoice?.trim() || fallback.toneOfVoice,
    buyerPainPoints: painPoints,
    coreUSP: raw.coreUSP?.trim() || fallback.coreUSP,
    colorPalette: palette,
    bestPostingTimes: postingTimes,
    generatedAt: raw.generatedAt || new Date().toISOString(),
    language,
    source: 'gemini',
  };
}

interface GeminiCacheEntry<T = unknown> {
  data: T;
  expiresAt: number;
}

const geminiResponseCache = new Map<string, GeminiCacheEntry>();
const geminiInFlightRequests = new Map<
  string,
  Promise<{ ok: true; data: unknown } | { ok: false }>
>();

/**
 * Clears the in-memory Gemini response cache and in-flight deduplication map.
 * Exported primarily for deterministic unit testing and manual cache resets.
 */
export function clearGeminiCache(): void {
  geminiResponseCache.clear();
  geminiInFlightRequests.clear();
}

/**
 * Returns the current number of cached Gemini responses (for observability and testing).
 */
export function getGeminiCacheSize(): number {
  return geminiResponseCache.size;
}

function buildDeterministicCacheKey(
  endpoint: string,
  payload: Record<string, unknown>
): string {
  const canonicalize = (value: unknown): unknown => {
    if (Array.isArray(value)) {
      return value.map((item) => canonicalize(item));
    }
    if (value && typeof value === 'object') {
      const record = value as Record<string, unknown>;
      const sorted: Record<string, unknown> = {};
      for (const key of Object.keys(record).sort()) {
        // Avoid bloating cache keys with full base64 image dataUrls; keep lightweight signature
        if (key === 'productImages' && Array.isArray(record[key])) {
          sorted[key] = (record[key] as Array<{ id?: string; name?: string; sizeKB?: number }>).map(
            (img) => `${img.id ?? ''}:${img.name ?? ''}:${img.sizeKB ?? 0}`
          );
        } else {
          sorted[key] = canonicalize(record[key]);
        }
      }
      return sorted;
    }
    return value;
  };
  return `${endpoint}::${JSON.stringify(canonicalize(payload))}`;
}

function readGeminiCache<T>(key: string): T | null {
  const entry = geminiResponseCache.get(key);
  if (!entry) return null;
  if (Date.now() >= entry.expiresAt) {
    geminiResponseCache.delete(key);
    return null;
  }
  // Refresh LRU insertion order on cache hit
  geminiResponseCache.delete(key);
  geminiResponseCache.set(key, entry);
  return entry.data as T;
}

function writeGeminiCache<T>(key: string, data: T): void {
  const now = Date.now();
  // Purge expired entries first
  for (const [k, v] of geminiResponseCache.entries()) {
    if (now >= v.expiresAt) {
      geminiResponseCache.delete(k);
    }
  }
  // Evict oldest entry (FIFO/LRU) when at max capacity
  if (geminiResponseCache.size >= GEMINI_CACHE_MAX_ENTRIES && !geminiResponseCache.has(key)) {
    const oldestKey = geminiResponseCache.keys().next().value;
    if (oldestKey !== undefined) {
      geminiResponseCache.delete(oldestKey);
    }
  }
  geminiResponseCache.set(key, {
    data,
    expiresAt: now + GEMINI_CACHE_TTL_MS,
  });
}

function waitMs(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function isRetryableStatus(status: number, bodyText: string): boolean {
  const upper = bodyText.toUpperCase();
  return (
    status === 503 ||
    status === 429 ||
    status === 404 ||
    upper.includes('UNAVAILABLE') ||
    upper.includes('OVERLOADED') ||
    upper.includes('RESOURCE_EXHAUSTED')
  );
}

/**
 * Creates a lightweight monotonic sequence guard so rapid clicks or tab switches
 * ignore stale async responses without triggering extra network overhead.
 */
export function createRequestSequenceGuard() {
  let latestId = 0;
  return {
    next(): number {
      latestId += 1;
      return latestId;
    },
    isCurrent(requestId: number): boolean {
      return requestId === latestId;
    },
    invalidate(): void {
      latestId += 1;
    },
  };
}

async function postGeminiWithFallback<T>(
  endpoint: string,
  payload: Record<string, unknown>,
  signal?: AbortSignal
): Promise<{ ok: true; data: T } | { ok: false; aborted?: boolean }> {
  if (signal?.aborted) {
    return { ok: false, aborted: true };
  }

  const cacheKey = buildDeterministicCacheKey(endpoint, payload);
  const cached = readGeminiCache<T>(cacheKey);
  if (cached !== null) {
    return { ok: true, data: cached };
  }

  const inFlight = geminiInFlightRequests.get(cacheKey);
  if (inFlight) {
    const sharedResult = (await inFlight) as { ok: true; data: T } | { ok: false };
    if (signal?.aborted) {
      return { ok: false, aborted: true };
    }
    return sharedResult;
  }

  const requestPromise = (async (): Promise<
    { ok: true; data: unknown } | { ok: false }
  > => {
    for (let i = 0; i < GEMINI_FALLBACK_MODELS.length; i++) {
      if (signal?.aborted) {
        return { ok: false };
      }
      const preferredModel = GEMINI_FALLBACK_MODELS[i];
      try {
        const response = await fetch(endpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ ...payload, preferredModel }),
          signal,
        });

        if (response.ok) {
          const data = (await response.json()) as T;
          writeGeminiCache(cacheKey, data);
          return { ok: true, data };
        }

        const errText = await response.text().catch(() => '');
        const hasMore = i < GEMINI_FALLBACK_MODELS.length - 1;
        if (hasMore && isRetryableStatus(response.status, errText)) {
          await waitMs(GEMINI_RETRY_DELAY_MS);
          continue;
        }
        return { ok: false };
      } catch {
        if (signal?.aborted) {
          return { ok: false };
        }
        const hasMore = i < GEMINI_FALLBACK_MODELS.length - 1;
        if (hasMore) {
          await waitMs(GEMINI_RETRY_DELAY_MS);
          continue;
        }
        return { ok: false };
      }
    }
    return { ok: false };
  })();

  geminiInFlightRequests.set(cacheKey, requestPromise);
  try {
    const resolved = (await requestPromise) as { ok: true; data: T } | { ok: false };
    if (signal?.aborted) {
      return { ok: false, aborted: true };
    }
    return resolved;
  } finally {
    geminiInFlightRequests.delete(cacheKey);
  }
}

/**
 * Generates a structured Brand DNA blueprint for the active Indian SMB profile
 * using the 3-model Gemini fallback chain with TTL caching and offline fallback.
 */
export async function generateBrandDNA(
  profile: BusinessProfile,
  language: Language,
  signal?: AbortSignal
): Promise<GenerateBrandDNAResult> {
  const fallback = buildFallbackBrandDNA(profile, language);

  const result = await postGeminiWithFallback<{ brandDNA?: Partial<BrandDNA> }>(
    '/api/brand-dna',
    { profile, language },
    signal
  );

  if (!result.ok || !result.data?.brandDNA) {
    return {
      brandDNA: fallback,
      usedFallback: true,
      notice: CLEAN_BUSY_NOTICE,
    };
  }

  return {
    brandDNA: sanitizeBrandDNA(result.data.brandDNA, fallback, language),
    usedFallback: false,
  };
}

function clampScore(val: unknown, fallback: number): number {
  const num = Number(val);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(40, Math.min(100, Math.round(num)));
}

function computeComposite(scroll: number, clarity: number, local: number): number {
  return Math.round(scroll * 0.4 + clarity * 0.3 + local * 0.3);
}

function buildFallbackUgcCreative(
  profile: BusinessProfile,
  brandDNA: BrandDNA | null,
  topic: string,
  duration: ReelDuration,
  language: Language
): UgcCreativePack {
  const name = profile.businessName.trim() || 'Our Brand';
  const city = profile.cityArea.split(',')[0]?.trim() || profile.cityArea || 'your area';
  const fullCity = profile.cityArea.trim() || 'your city';
  const offer = profile.keyOffer.trim() || topic || 'Special Local Offer';
  const goal = profile.primaryGoal.trim() || 'Claim Offer';
  const pain0 = brandDNA?.buyerPainPoints?.[0] || `Tired of overpriced options in ${city}?`;
  const usp = brandDNA?.coreUSP || `${name} brings authentic quality right to ${city}.`;

  const isKatha = name.toLowerCase().includes('katha');
  const isZari = name.toLowerCase().includes('zari');
  const isIron = name.toLowerCase().includes('ironpulse');

  let hooks: UgcHook[];

  if (language === 'hinglish') {
    hooks = [
      {
        id: 'hook-1',
        type: 'Curiosity',
        text: isKatha
          ? `90% ${city} cafés subah ke espresso beans jalate kyun hain?`
          : `90% ${city} log ${profile.category.toLowerCase()} choose karte waqt yeh galti karte hain`,
        scrollStopScore: 96,
        clarityScore: 93,
        localRelevanceScore: 95,
        compositeScore: 95,
        whyItWorks: `Creates an instant local curiosity gap for ${city} viewers in under 2 seconds.`,
      },
      {
        id: 'hook-2',
        type: 'Pain Point',
        text: isKatha
          ? `Paani jaisi ₹250 iced coffee pee kar thak gaye ho?`
          : `${city} mein overpriced aur fake quality se pareshan ho?`,
        scrollStopScore: 92,
        clarityScore: 94,
        localRelevanceScore: 90,
        compositeScore: 92,
        whyItWorks: 'Directly calls out a relatable frustration so viewers pause to see the fix.',
      },
      {
        id: 'hook-3',
        type: 'Local Offer',
        text: `${city} Special: ${offer.slice(0, 62)}`,
        scrollStopScore: 87,
        clarityScore: 93,
        localRelevanceScore: 92,
        compositeScore: 90,
        whyItWorks: 'Leads with concrete neighborhood value to attract ready-to-buy local traffic.',
      },
    ];
  } else if (language === 'hi') {
    hooks = [
      {
        id: 'hook-1',
        type: 'Curiosity',
        text: `${city} के 90% लोग यह एक खास बात क्यों नहीं जानते?`,
        scrollStopScore: 95,
        clarityScore: 92,
        localRelevanceScore: 96,
        compositeScore: 94,
        whyItWorks: `${city} के दर्शकों में पहले 3 सेकंड में तेज़ जिज्ञासा जगाता है।`,
      },
      {
        id: 'hook-2',
        type: 'Pain Point',
        text: `महंगे दाम और साधारण गुणवत्ता से अब समझौता क्यों करें?`,
        scrollStopScore: 91,
        clarityScore: 94,
        localRelevanceScore: 90,
        compositeScore: 92,
        whyItWorks: 'ग्राहकों की असली परेशानी को सीधे सामने रखकर ध्यान रोकता है।',
      },
      {
        id: 'hook-3',
        type: 'Local Offer',
        text: `${city} ऑफर: ${offer.slice(0, 58)}`,
        scrollStopScore: 88,
        clarityScore: 92,
        localRelevanceScore: 94,
        compositeScore: 91,
        whyItWorks: 'स्थानीय ऑफर सीधे दिखाकर तुरंत पूछताछ और ऑर्डर बढ़ाता है।',
      },
    ];
  } else if (language === 'mr') {
    hooks = [
      {
        id: 'hook-1',
        type: 'Curiosity',
        text: `${city} मधील 90% लोकांना ही खास गोष्ट का माहित नाही?`,
        scrollStopScore: 95,
        clarityScore: 93,
        localRelevanceScore: 96,
        compositeScore: 95,
        whyItWorks: `${city} मधील प्रेक्षकांचे लक्ष पहिल्या 3 सेकंदात खिळवून ठेवते.`,
      },
      {
        id: 'hook-2',
        type: 'Pain Point',
        text: `महागडे दर आणि सामान्य दर्जा पाहून कंटाळला आहात का?`,
        scrollStopScore: 92,
        clarityScore: 94,
        localRelevanceScore: 91,
        compositeScore: 92,
        whyItWorks: 'थेट ग्राहकांच्या अडचणीवर बोट ठेवल्याने स्क्रोल थांबते.',
      },
      {
        id: 'hook-3',
        type: 'Local Offer',
        text: `${city} खास ऑफर: ${offer.slice(0, 58)}`,
        scrollStopScore: 88,
        clarityScore: 91,
        localRelevanceScore: 94,
        compositeScore: 91,
        whyItWorks: 'थेट स्थानिक ऑफर दाखवल्यामुळे तात्काळ प्रतिसाद मिळतो.',
      },
    ];
  } else {
    hooks = [
      {
        id: 'hook-1',
        type: 'Curiosity',
        text: isKatha
          ? 'Why 90% of Pune cafés burn their morning espresso beans'
          : isZari
            ? 'Why Jaipur brides check fabric on a 2-minute WhatsApp video first'
            : isIron
              ? 'Why Indiranagar techies quit crowded gyms in week two'
              : `Why 90% of ${city} locals miss out on real ${profile.category.toLowerCase()} quality`,
        scrollStopScore: 96,
        clarityScore: 94,
        localRelevanceScore: 95,
        compositeScore: 95,
        whyItWorks: `Opens a bold local curiosity loop specifically aimed at ${city} scrollers.`,
      },
      {
        id: 'hook-2',
        type: 'Pain Point',
        text: isKatha
          ? 'Tired of watery ₹250 iced coffee that tastes like milk?'
          : isZari
            ? 'Tired of ethnic sets looking dull in real daylight?'
            : isIron
              ? 'Waiting 20 minutes for a squat rack at 7 AM again?'
              : pain0.length > 78
                ? `${pain0.slice(0, 75)}...`
                : pain0,
        scrollStopScore: 93,
        clarityScore: 95,
        localRelevanceScore: 89,
        compositeScore: 92,
        whyItWorks: 'Names the exact daily annoyance buyers complain about, earning instant empathy.',
      },
      {
        id: 'hook-3',
        type: 'Local Offer',
        text: isKatha
          ? 'Koregaon Park Monsoon Pour-Over + Free Cookie till 6 PM'
          : `${city} Exclusive: ${offer.slice(0, 62)}`,
        scrollStopScore: 88,
        clarityScore: 93,
        localRelevanceScore: 94,
        compositeScore: 91,
        whyItWorks: 'Pairs neighborhood callout with a concrete deal for high-intent local conversions.',
      },
    ];
  }

  const founderScenes15: UgcScene[] = [
    {
      id: 'fs-1',
      timeRange: '0-3s',
      startSec: 0,
      endSec: 3,
      title: 'Visual Hook',
      spokenLine: hooks[0].text,
      onScreenCaption: hooks[0].text,
      cameraAngle: `Close-up eye-level handheld shot inside ${name} with natural daylight`,
    },
    {
      id: 'fs-2',
      timeRange: '3-8s',
      startSec: 3,
      endSec: 8,
      title: 'Founder Craft Proof',
      spokenLine:
        language === 'hinglish'
          ? `Isiliye humne ${name} shuru kiya ${fullCity} mein — ${usp}`
          : `That’s why we built ${name} right here in ${fullCity}. ${usp}`,
      onScreenCaption: `Crafted fresh in ${city} · Zero shortcuts`,
      cameraAngle: '45° over-the-shoulder close-up showing product texture & authentic process',
    },
    {
      id: 'fs-3',
      timeRange: '8-15s',
      startSec: 8,
      endSec: 15,
      title: 'Offer & Direct CTA',
      spokenLine:
        language === 'hinglish'
          ? `Aaj hi claim karo hamara special offer: ${offer}. Link pe tap karo aur ${goal} book karo!`
          : `Drop by or tap the link today to claim: ${offer}. Built for ${goal.toLowerCase()}!`,
      onScreenCaption: `${offer.slice(0, 56)}`,
      cameraAngle: 'Warm smiling founder medium shot holding hero product + pointing to CTA',
    },
  ];

  const demoScenes15: UgcScene[] = [
    {
      id: 'fd-1',
      timeRange: '0-3s',
      startSec: 0,
      endSec: 3,
      title: 'Pattern Interrupt Shot',
      spokenLine: hooks[0].text,
      onScreenCaption: hooks[0].text,
      cameraAngle: 'Fast 0.5x macro push-in shot on hero product detail',
    },
    {
      id: 'fd-2',
      timeRange: '3-8s',
      startSec: 3,
      endSec: 8,
      title: '3-Second Product Reveal',
      spokenLine:
        language === 'hinglish'
          ? `Dekho real difference ${name} ka — fast quality, clean finish aur ${city} ka sabse loved experience.`
          : `Look at the real difference at ${name} — crisp detail, authentic craft, zero compromises in ${city}.`,
      onScreenCaption: `Real proof · No filters · ${name}`,
      cameraAngle: '3 quick 1.5s jump cuts: product close-up, texture proof, happy customer POV',
    },
    {
      id: 'fd-3',
      timeRange: '8-15s',
      startSec: 8,
      endSec: 15,
      title: 'Fast Action CTA',
      spokenLine:
        language === 'hinglish'
          ? `Offer miss mat karo: ${offer}. Abhi tap karo aur apna slot confirm karo!`
          : `Claim ${offer} before slots fill up. Tap now for instant ${goal.toLowerCase()}!`,
      onScreenCaption: `${goal} → ${offer.slice(0, 44)}`,
      cameraAngle: 'Clean tabletop hero product shot with ample space for on-screen offer text',
    },
  ];

  const expandTo30 = (base: UgcScene[], prefix: string): UgcScene[] => [
    { ...base[0], id: `${prefix}-1`, timeRange: '0-3s', startSec: 0, endSec: 3 },
    { ...base[1], id: `${prefix}-2`, timeRange: '3-10s', startSec: 3, endSec: 10 },
    {
      id: `${prefix}-3`,
      timeRange: '10-20s',
      startSec: 10,
      endSec: 20,
      title: 'Local Social Proof',
      spokenLine:
        language === 'hinglish'
          ? `${city} ke regulars har week wapas aate hain kyunki quality aur service dono consistent rehti hai.`
          : `Our ${city} regulars keep coming back every week because they see the quality firsthand from day one.`,
      onScreenCaption: `Loved by ${city} locals every week`,
      cameraAngle: 'Wide lively neighborhood store pan + candid customer reaction clip',
    },
    { ...base[2], id: `${prefix}-4`, timeRange: '20-30s', startSec: 20, endSec: 30 },
  ];

  const founderStyle: UgcScriptStyle = {
    style: 'Founder Story',
    tagline: 'Authentic founder voice + neighborhood trust',
    scenes: duration === 30 ? expandTo30(founderScenes15, 'fs') : founderScenes15,
  };

  const demoStyle: UgcScriptStyle = {
    style: 'Fast Product Demo',
    tagline: 'Rapid visual jump-cuts + instant offer conversion',
    scenes: duration === 30 ? expandTo30(demoScenes15, 'fd') : demoScenes15,
  };

  return {
    topic: topic || offer,
    duration,
    language,
    hooks,
    scripts: {
      'Founder Story': founderStyle,
      'Fast Product Demo': demoStyle,
    },
    generatedAt: new Date().toISOString(),
    source: 'fallback',
  };
}

/**
 * Builds an immediate deterministic UGC Reel creative pack for instant preview
 * before calling the Gemini API.
 */
export function buildInitialUgcCreative(
  profile: BusinessProfile,
  brandDNA: BrandDNA | null,
  topic: string,
  duration: ReelDuration,
  language: Language
): UgcCreativePack {
  return buildFallbackUgcCreative(profile, brandDNA, topic, duration, language);
}

function sanitizeUgcCreative(
  raw: { hooks?: Array<Partial<UgcHook>>; scripts?: Array<Partial<UgcScriptStyle>> },
  fallback: UgcCreativePack
): UgcCreativePack {
  const expectedTypes: HookType[] = ['Curiosity', 'Pain Point', 'Local Offer'];
  const hooks: UgcHook[] = expectedTypes.map((expectedType, idx) => {
    const candidate =
      raw.hooks?.find(
        (h) => String(h?.type || '').toLowerCase() === expectedType.toLowerCase()
      ) ?? raw.hooks?.[idx];
    const fb = fallback.hooks[idx];

    const scrollStopScore = clampScore(candidate?.scrollStopScore, fb.scrollStopScore);
    const clarityScore = clampScore(candidate?.clarityScore, fb.clarityScore);
    const localRelevanceScore = clampScore(
      candidate?.localRelevanceScore,
      fb.localRelevanceScore
    );

    return {
      id: `hook-${idx + 1}`,
      type: expectedType,
      text: candidate?.text?.trim() || fb.text,
      scrollStopScore,
      clarityScore,
      localRelevanceScore,
      compositeScore: computeComposite(scrollStopScore, clarityScore, localRelevanceScore),
      whyItWorks: candidate?.whyItWorks?.trim() || fb.whyItWorks,
    };
  });

  const normalizeScenes = (
    rawScenes: Array<Partial<UgcScene>> | undefined,
    fbScenes: UgcScene[],
    prefix: string
  ): UgcScene[] => {
    if (!Array.isArray(rawScenes) || rawScenes.length === 0) return fbScenes;
    return fbScenes.map((fbScene, idx) => {
      const s = rawScenes[idx];
      if (!s) return fbScene;
      return {
        id: `${prefix}-${idx + 1}`,
        timeRange: s.timeRange?.trim() || fbScene.timeRange,
        startSec: Number.isFinite(Number(s.startSec)) ? Number(s.startSec) : fbScene.startSec,
        endSec: Number.isFinite(Number(s.endSec)) ? Number(s.endSec) : fbScene.endSec,
        title: s.title?.trim() || fbScene.title,
        spokenLine: s.spokenLine?.trim() || fbScene.spokenLine,
        onScreenCaption: s.onScreenCaption?.trim() || fbScene.onScreenCaption,
        cameraAngle: s.cameraAngle?.trim() || fbScene.cameraAngle,
      };
    });
  };

  const findRawScript = (style: ScriptStyleKey, idx: number) =>
    raw.scripts?.find(
      (sc) => String(sc?.style || '').toLowerCase() === style.toLowerCase()
    ) ?? raw.scripts?.[idx];

  const rawFounder = findRawScript('Founder Story', 0);
  const rawDemo = findRawScript('Fast Product Demo', 1);

  return {
    ...fallback,
    hooks,
    scripts: {
      'Founder Story': {
        style: 'Founder Story',
        tagline:
          rawFounder?.tagline?.trim() || fallback.scripts['Founder Story'].tagline,
        scenes: normalizeScenes(
          rawFounder?.scenes,
          fallback.scripts['Founder Story'].scenes,
          'fs'
        ),
      },
      'Fast Product Demo': {
        style: 'Fast Product Demo',
        tagline:
          rawDemo?.tagline?.trim() || fallback.scripts['Fast Product Demo'].tagline,
        scenes: normalizeScenes(
          rawDemo?.scenes,
          fallback.scripts['Fast Product Demo'].scenes,
          'fd'
        ),
      },
    },
    generatedAt: new Date().toISOString(),
    source: 'gemini',
  };
}

/**
 * Generates 3 scored hooks and 2 timed 9:16 UGC Reel scripts via Gemini
 * with 3-model fallback, TTL caching, and localized offline fallback.
 */
export async function generateUgcCreative(
  profile: BusinessProfile,
  brandDNA: BrandDNA | null,
  topic: string,
  duration: ReelDuration,
  language: Language,
  signal?: AbortSignal
): Promise<GenerateUgcCreativeResult> {
  const fallback = buildFallbackUgcCreative(profile, brandDNA, topic, duration, language);

  const result = await postGeminiWithFallback<{
    creative?: { hooks?: Array<Partial<UgcHook>>; scripts?: Array<Partial<UgcScriptStyle>> };
  }>(
    '/api/ugc-creative',
    {
      profile,
      brandDNA,
      topic,
      duration,
      language,
    },
    signal
  );

  if (!result.ok || !result.data?.creative) {
    return {
      creative: fallback,
      usedFallback: true,
      notice: CLEAN_BUSY_NOTICE,
    };
  }

  return {
    creative: sanitizeUgcCreative(result.data.creative, fallback),
    usedFallback: false,
  };
}

const VALID_CAMPAIGN_CHANNELS: CampaignChannel[] = [
  'Instagram Reel',
  'WhatsApp',
  'Google Business',
  'Local Offer',
];

const WEEKDAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

function normalizeChannel(raw: unknown, fallback: CampaignChannel): CampaignChannel {
  const lower = String(raw || '').toLowerCase();
  if (lower.includes('reel') || lower.includes('insta')) return 'Instagram Reel';
  if (lower.includes('whatsapp') || lower.includes('wa')) return 'WhatsApp';
  if (lower.includes('google') || lower.includes('gmb') || lower.includes('map')) {
    return 'Google Business';
  }
  if (lower.includes('local') || lower.includes('offer') || lower.includes('store')) {
    return 'Local Offer';
  }
  return VALID_CAMPAIGN_CHANNELS.includes(raw as CampaignChannel)
    ? (raw as CampaignChannel)
    : fallback;
}

function buildFallbackCampaignPlan(
  profile: BusinessProfile,
  brandDNA: BrandDNA | null,
  objective: CampaignObjective,
  durationDays: CampaignDurationDays,
  language: Language
): CampaignPlan {
  const name = profile.businessName.trim() || 'Your Business';
  const area = profile.cityArea.split(',')[0]?.trim() || profile.cityArea || 'your neighborhood';
  const fullCity = profile.cityArea.trim() || 'your city';
  const offer = profile.keyOffer.trim() || 'Special introductory local offer';
  const pain0 =
    brandDNA?.buyerPainPoints?.[0] || `Inconsistent local options across ${area}`;
  const usp = brandDNA?.coreUSP || `${name} brings crafted local value right to ${area}.`;

  const bestTime0 = brandDNA?.bestPostingTimes?.[0]?.timeSlot || '9:00 AM IST';
  const bestTime1 = brandDNA?.bestPostingTimes?.[1]?.timeSlot || '6:30 PM IST';
  const bestTime2 = brandDNA?.bestPostingTimes?.[2]?.timeSlot || '1:30 PM IST';

  const makeLocalized = (en: string, hinglish: string, hi: string, mr: string) => {
    if (language === 'hinglish') return hinglish;
    if (language === 'hi') return hi;
    if (language === 'mr') return mr;
    return en;
  };

  const base7Days: CampaignDayItem[] = [
    {
      id: 'day-1',
      dayNumber: 1,
      dayLabel: 'Mon',
      channel: 'Instagram Reel',
      contentTheme: makeLocalized(
        'Curiosity Hook Launch Reel',
        'Curiosity Hook Launch Reel',
        'जिज्ञासा आधारित लॉन्च रील',
        'कुतूहल निर्माण करणारे लॉन्च रील'
      ),
      copyText: makeLocalized(
        `Most ${area} locals settle for average—until they try ${name}. Watch how we craft our signature experience fresh every week. Claim: ${offer}. Link in bio to lock your spot! #${area.replace(/\s+/g, '')} #MarketLens`,
        `${area} ke 90% log yeh miss kar dete hain—par ek baar ${name} try karoge toh fark turant dikhega! Aaj ka special: ${offer}. Bio link tap karo aur apna slot book karo!`,
        `${area} के अधिकांश लोग यह खास अनुभव चूक जाते हैं—${name} में ताज़ा और बेहतरीन गुणवत्ता का अंतर खुद देखें। खास ऑफ़र: ${offer}। अभी बायो लिंक पर टैप करें!`,
        `${area} मधील अनेक जण हा खास अनुभव चुकवतात—${name} मध्ये दर्जाचा खरा फरक अनुभवा. खास ऑफर: ${offer}. आताच बायो लिंकवर क्लिक करा!`
      ),
      bestPostingTime: bestTime0,
      targetKpi: '6.5% Reel CTR · 2,500+ Local Views',
      reelAngle: `Curiosity Launch Hook: Why ${area} locals switch to ${name} — featuring ${offer}`,
    },
    {
      id: 'day-2',
      dayNumber: 2,
      dayLabel: 'Tue',
      channel: 'WhatsApp',
      contentTheme: makeLocalized(
        'VIP Neighborhood Broadcast Invite',
        'VIP Local Customers WhatsApp Broadcast',
        'वीआईपी ग्राहकों के लिए व्हाट्सऐप ब्रॉडकास्ट',
        'व्हीआयपी ग्राहकांसाठी व्हॉट्सॲप ब्रॉडकास्ट'
      ),
      copyText: makeLocalized(
        `Hi! Quick insider perk from ${name} (${fullCity}): We’ve unlocked "${offer}" exclusively for our WhatsApp circle this week. Reply "CLAIM" right here and we’ll reserve yours instantly!`,
        `Hello! ${name} (${fullCity}) ki taraf se ek quick VIP perk: Is hafte sirf hamare WhatsApp regulars ke liye "${offer}" open hai. Bas "CLAIM" reply karo aur hum aapka slot hold kar denge!`,
        `नमस्ते! ${name} (${fullCity}) की ओर से खास व्हाट्सऐप ऑफ़र: इस सप्ताह केवल हमारे नियमित ग्राहकों के लिए "${offer}" उपलब्ध है। तुरंत रिज़र्व करने के लिए "CLAIM" लिखकर भेजें!`,
        `नमस्कार! ${name} (${fullCity}) कडून खास व्हॉट्सॲप ऑफर: या आठवड्यात फक्त आमच्या नियमित ग्राहकांसाठी "${offer}" उपलब्ध आहे. लगेच बुक करण्यासाठी "CLAIM" रिप्लाय करा!`
      ),
      bestPostingTime: bestTime2,
      targetKpi: '28% Reply Rate · 20+ Direct Enquiries',
    },
    {
      id: 'day-3',
      dayNumber: 3,
      dayLabel: 'Wed',
      channel: 'Google Business',
      contentTheme: makeLocalized(
        'Geo-Tagged Offer Post & Photos',
        'Google Maps Offer Update + Fresh Photos',
        'गूगल बिज़नेस प्रोफ़ाइल ऑफ़र अपडेट',
        'गुगल बिझनेस प्रोफाइल ऑफर अपडेट'
      ),
      copyText: makeLocalized(
        `Now live in ${fullCity}: ${offer}. Visit ${name} this week for ${usp} Tap Directions or Call Now to book ahead with zero wait.`,
        `Ab ${fullCity} mein live: ${offer}. Is week ${name} visit karo — ${usp} Directions ya Call Now tap karo aur zero wait ke saath enjoy karo.`,
        `${fullCity} में अभी उपलब्ध: ${offer}। इस सप्ताह ${name} आएं — ${usp} सीधे लोकेशन या कॉल बटन पर क्लिक करें।`,
        `${fullCity} मध्ये आता सुरू: ${offer}. या आठवड्यात ${name} ला भेट द्या — ${usp} लगेच लोकेशन किंवा कॉलवर क्लिक करा.`
      ),
      bestPostingTime: '11:30 AM IST',
      targetKpi: '45+ Map Direction Taps · 12+ Calls',
    },
    {
      id: 'day-4',
      dayNumber: 4,
      dayLabel: 'Thu',
      channel: 'Instagram Reel',
      contentTheme: makeLocalized(
        'Pain-Point Proof & Behind-the-Scenes',
        'Customer Pain-Point Fix + BTS Reel',
        'ग्राहक समस्या समाधान रील (BTS)',
        'ग्राहक अडचण उपाय आणि BTS रील'
      ),
      copyText: makeLocalized(
        `Tired of this? "${pain0}" Here is exactly how we solved it at ${name} in ${area}. Save this Reel & show it at the counter or DM "OFFER" for: ${offer}.`,
        `Sach batao—kya aap bhi isse pareshan ho? "${pain0}" Dekho ${name} (${area}) ne iska real solution kaise banaya. Reel save karo aur DM karo "OFFER" for: ${offer}.`,
        `क्या आप भी इस परेशानी से जूझ रहे हैं? "${pain0}" देखें ${name} (${area}) ने इसका सही समाधान कैसे निकाला। रील सेव करें और "OFFER" मैसेज करें: ${offer}।`,
        `तुम्हीही या अडचणीला कंटाळला आहात का? "${pain0}" पहा ${name} (${area}) ने यावर कसा उत्तम उपाय शोधला. रील सेव्ह करा आणि "OFFER" मेसेज करा: ${offer}.`
      ),
      bestPostingTime: bestTime1,
      targetKpi: '60%+ 3-Second Hold · 35+ Saves',
      reelAngle: `Pain-Point Fix Reel: Solving "${pain0.slice(0, 68)}" with ${name} craft proof`,
    },
    {
      id: 'day-5',
      dayNumber: 5,
      dayLabel: 'Fri',
      channel: 'Local Offer',
      contentTheme: makeLocalized(
        'Weekend Walk-In & Refer-a-Friend Card',
        'Weekend Counter Perk + Friend Referral',
        'वीकेंड लोकल ऑफ़र और रेफ़रल अभियान',
        'वीकेंड स्थानिक ऑफर आणि मित्र रेफरल'
      ),
      copyText: makeLocalized(
        `Weekend Neighborhood Drop (${area}): Bring a friend to ${name} before Sunday 6 PM and unlock "${offer}" plus priority service. Share this code: ${name.slice(0, 4).toUpperCase()}WKND.`,
        `Weekend ${area} Drop: Sunday 6 PM se pehle apne friend ke saath ${name} aao aur unlock karo "${offer}". Counter ya WhatsApp pe code dikhao: ${name.slice(0, 4).toUpperCase()}WKND.`,
        `वीकेंड ${area} स्पेशल: रविवार शाम 6 बजे से पहले किसी मित्र के साथ ${name} आएं और पाएं "${offer}"। कोड दिखाएं: ${name.slice(0, 4).toUpperCase()}WKND।`,
        `वीकेंड ${area} स्पेशल: रविवार संध्याकाळी 6 आधी मित्रासोबत ${name} ला या आणि मिळवा "${offer}". कोड दाखवा: ${name.slice(0, 4).toUpperCase()}WKND.`
      ),
      bestPostingTime: '4:30 PM IST',
      targetKpi: '18+ Offer Code Redemptions',
    },
    {
      id: 'day-6',
      dayNumber: 6,
      dayLabel: 'Sat',
      channel: 'Instagram Reel',
      contentTheme: makeLocalized(
        'Fast Product Demo + Weekend Urgency',
        'Fast Product Close-Up + Weekend Rush Reel',
        'फास्ट प्रोडक्ट डेमो और वीकेंड अर्जेंसी रील',
        'फास्ट प्रोडक्ट डेमो आणि वीकेंड रील'
      ),
      copyText: makeLocalized(
        `Weekend plans in ${area}? Don’t miss ${name} today—3 quick reasons locals keep coming back! Tap the WhatsApp link right now for "${offer}".`,
        `${area} mein weekend plans ready hain? Aaj ${name} miss mat karna—3 quick reasons kyun locals har week wapas aate hain! Abhi WhatsApp link tap karo: "${offer}".`,
        `${area} में वीकेंड प्लान बना रहे हैं? आज ${name} ज़रूर आज़माएं—तुरंत व्हाट्सऐप लिंक पर टैप करें और पाएं "${offer}"।`,
        `${area} मध्ये वीकेंड प्लॅन करताय? आजच ${name} चा अनुभव घ्या—लगेच व्हॉट्सॲप लिंकवर टॅप करा आणि मिळवा "${offer}".`
      ),
      bestPostingTime: bestTime0,
      targetKpi: '8% Link Click Rate · 30+ Leads',
      reelAngle: `Fast Product Demo (${objective}): 3-shot visual proof + weekend urgency for ${offer}`,
    },
    {
      id: 'day-7',
      dayNumber: 7,
      dayLabel: 'Sun',
      channel: 'WhatsApp',
      contentTheme: makeLocalized(
        'Last-Chance Reminder & Review Nudge',
        'Last-Chance Reminder + 5-Star Review Nudge',
        'अंतिम अवसर रिमाइंडर और रिव्यू संदेश',
        'शेवटची संधी रिमाइंडर आणि रिव्ह्यू मेसेज'
      ),
      copyText: makeLocalized(
        `Final hours for this week’s ${name} special! "${offer}" closes tonight. Reply "BOOK" to lock it in before slots close—and if you visited us this week, we’d love a quick Google review!`,
        `Aaj raat close ho raha hai ${name} ka weekly special! "${offer}" claim karne ke liye bas "BOOK" reply karo. Agar aap is week aaye the, toh ek quick Google review zaroor dena!`,
        `${name} के इस साप्ताहिक ऑफ़र के अंतिम घंटे! "${offer}" आज रात समाप्त हो रहा है। तुरंत बुक करने के लिए "BOOK" रिप्लाय करें।`,
        `${name} च्या या आठवड्याच्या ऑफरचे शेवटचे तास! "${offer}" आज रात्री संपत आहे. लगेच बुक करण्यासाठी "BOOK" रिप्लाय करा.`
      ),
      bestPostingTime: '12:30 PM IST',
      targetKpi: '15+ Last-Day Conversions · 8+ Reviews',
    },
  ];

  const week2Extra: CampaignDayItem[] = [
    {
      id: 'day-8',
      dayNumber: 8,
      dayLabel: 'Mon',
      channel: 'Google Business',
      contentTheme: makeLocalized(
        'Customer Testimonial Highlight Post',
        '5-Star Customer Review Spotlight',
        'ग्राहक अनुभव और 5-स्टार रिव्यू पोस्ट',
        'ग्राहक अनुभव आणि 5-स्टार रिव्ह्यू पोस्ट'
      ),
      copyText: makeLocalized(
        `Thank you ${area} for the overwhelming love! See why neighborhood regulars rate ${name} their #1 pick. Still open this week: ${offer}.`,
        `${area} ke itne pyaar ke liye thank you! Dekho regulars ${name} ko #1 kyun rate karte hain. Offer abhi bhi live hai: ${offer}.`,
        `${area} के ग्राहकों के अपार प्यार के लिए धन्यवाद! जानें क्यों ${name} सबकी पहली पसंद है। ऑफ़र अभी जारी है: ${offer}।`,
        `${area} मधील ग्राहकांच्या प्रेमाबद्दल मनःपूर्वक आभार! पहा ${name} का आहे सर्वांची पहिली पसंती. ऑफर सुरू आहे: ${offer}.`
      ),
      bestPostingTime: '11:00 AM IST',
      targetKpi: '55+ Profile Views · 15+ Calls',
    },
    {
      id: 'day-9',
      dayNumber: 9,
      dayLabel: 'Tue',
      channel: 'Instagram Reel',
      contentTheme: makeLocalized(
        'Founder Story & Local Craft Reel',
        'Founder Story + Behind The Brand Reel',
        'फाउंडर स्टोरी और ब्रांड जर्नी रील',
        'फाउंडर स्टोरी आणि ब्रँड प्रवास रील'
      ),
      copyText: makeLocalized(
        `Why we opened ${name} right here in ${fullCity}—and why we refuse to cut corners. Tap our profile link to experience "${offer}" this week.`,
        `Humne ${fullCity} mein ${name} kyun shuru kiya—aur quality pe kabhi compromise kyun nahi karte. Profile link tap karo for "${offer}".`,
        `हमने ${fullCity} में ${name} की शुरुआत क्यों की—और गुणवत्ता से कभी समझौता क्यों नहीं करते। "${offer}" के लिए प्रोफ़ाइल लिंक पर जाएं।`,
        `आम्ही ${fullCity} मध्ये ${name} का सुरू केले—आणि दर्जाशी कधीही तडजोड का करत नाही. "${offer}" साठी प्रोफाइल लिंकवर क्लिक करा.`
      ),
      bestPostingTime: bestTime1,
      targetKpi: '4,000+ Local Reach · 45+ Shares',
      reelAngle: `Founder Story Reel: Why we built ${name} in ${area} + ${offer}`,
    },
    {
      id: 'day-10',
      dayNumber: 10,
      dayLabel: 'Wed',
      channel: 'Local Offer',
      contentTheme: makeLocalized(
        'Mid-Week Neighborhood Flash Perk',
        'Mid-Week Wednesday Flash Deal',
        'मिड-वीक बुधवार फ्लैश ऑफ़र',
        'मिड-वीक बुधवार फ्लॅश ऑफर'
      ),
      copyText: makeLocalized(
        `Beat the Wednesday slump in ${area}! Walk in or order from ${name} between 2 PM – 7 PM today and enjoy "${offer}" with complimentary priority handling.`,
        `Wednesday bored lag raha hai? Aaj 2 PM – 7 PM ke beech ${name} (${area}) aao ya WhatsApp order karo aur pao "${offer}" extra priority ke saath!`,
        `बुधवार को खास बनाएं! आज दोपहर 2 से शाम 7 बजे के बीच ${name} (${area}) में पाएं "${offer}"।`,
        `बुधवार खास बनवा! आज दुपारी 2 ते संध्याकाळी 7 दरम्यान ${name} (${area}) मध्ये मिळवा "${offer}".`
      ),
      bestPostingTime: '1:00 PM IST',
      targetKpi: '22+ Mid-Week Redemptions',
    },
    {
      id: 'day-11',
      dayNumber: 11,
      dayLabel: 'Thu',
      channel: 'WhatsApp',
      contentTheme: makeLocalized(
        'Festive Combo / Bundle Catalog Drop',
        'Festive Combo Catalog WhatsApp Drop',
        'फेस्टिव कॉम्बो कैटलॉग व्हाट्सऐप ब्रॉडकास्ट',
        'फेस्टिव्ह कॉम्बो कॅटलॉग व्हॉट्सॲप ब्रॉडकास्ट'
      ),
      copyText: makeLocalized(
        `New Festive Bundle Alert from ${name}! We’ve bundled our top customer favorites alongside "${offer}" for faster checkout. Reply "MENU" to get instant photos & pricing.`,
        `${name} ka naya Festive Combo Catalog live hai! "${offer}" ke saath bestsellers bundle kiye hain. Instant photos & price ke liye "MENU" reply karo!`,
        `${name} का नया फेस्टिव कॉम्बो कैटलॉग आ गया है! "${offer}" के साथ बेस्टसेलर देखें। तुरंत फोटो और कीमत के लिए "MENU" लिखें!`,
        `${name} चा नवीन फेस्टिव्ह कॉम्बो कॅटलॉग आला आहे! "${offer}" सोबत बेस्टसेलर पहा. फोटो व किमतीसाठी "MENU" रिप्लाय करा!`
      ),
      bestPostingTime: bestTime2,
      targetKpi: '32% Catalog Open · 25+ Orders/Leads',
    },
    {
      id: 'day-12',
      dayNumber: 12,
      dayLabel: 'Fri',
      channel: 'Instagram Reel',
      contentTheme: makeLocalized(
        'Local Micro-Creator Collab Reel',
        'Local Creator Reaction Collab Reel',
        'स्थानीय क्रिएटर रिव्यू कोलैब रील',
        'स्थानिक क्रिएटर रिव्ह्यू कोलॅब रील'
      ),
      copyText: makeLocalized(
        `We invited ${area} locals to test ${name} blind—watch their honest first reaction! Claim the exact experience they tried: ${offer}.`,
        `Humne ${area} ke locals ko ${name} blind-test karne bulaya—unka honest reaction dekho! Same experience aaj try karo: ${offer}.`,
        `हमने ${area} के स्थानीय लोगों को ${name} का अनुभव कराया—उनकी सच्ची प्रतिक्रिया देखें! आज ही आज़माएं: ${offer}।`,
        `आम्ही ${area} मधील स्थानिकांना ${name} चा अनुभव दिला—त्यांची खरी प्रतिक्रिया पहा! आजच अनुभव घ्या: ${offer}.`
      ),
      bestPostingTime: bestTime1,
      targetKpi: '5,500+ Collab Reach · 80+ Profile Visits',
      reelAngle: `Creator Reaction Collab: Honest ${area} customer reactions trying ${offer}`,
    },
    {
      id: 'day-13',
      dayNumber: 13,
      dayLabel: 'Sat',
      channel: 'Local Offer',
      contentTheme: makeLocalized(
        'Festive Weekend In-Store Experience',
        'Festive Weekend Walk-In Showcase',
        'फेस्टिव वीकेंड स्पेशल शोकेस',
        'फेस्टिव्ह वीकेंड स्पेशल शोकेस'
      ),
      copyText: makeLocalized(
        `Peak weekend energy at ${name}, ${fullCity}! Drop by with family or friends today for "${offer}" — limited daily slots to keep quality top-notch.`,
        `${fullCity} mein aaj full festive vibe hai ${name} par! Family ya friends ke saath aao aur enjoy karo "${offer}" — limited daily slots!`,
        `${fullCity} के ${name} में आज खास फेस्टिव वीकेंड! परिवार और दोस्तों के साथ आएं और पाएं "${offer}"।`,
        `${fullCity} मधील ${name} येथे आज खास फेस्टिव्ह वीकेंड! कुटुंब आणि मित्रांसोबत या आणि मिळवा "${offer}".`
      ),
      bestPostingTime: '10:30 AM IST',
      targetKpi: '35+ Weekend Footfall / Redemptions',
    },
    {
      id: 'day-14',
      dayNumber: 14,
      dayLabel: 'Sun',
      channel: 'WhatsApp',
      contentTheme: makeLocalized(
        'Sprint Finale & Repeat Buyer Club',
        'Final Day Offer Close + Repeat VIP Club',
        'अंतिम दिन समापन और रिपीट कस्टमर क्लब',
        'शेवटचा दिवस आणि रिपीट ग्राहक क्लब'
      ),
      copyText: makeLocalized(
        `Final call for our 14-day ${objective} sprint at ${name}! Lock in "${offer}" before midnight tonight. Reply "VIP" to get early access to next month’s neighborhood drops.`,
        `Hamare 14-day ${objective} sprint ka last call! Aaj raat 12 baje se pehle "${offer}" lock karo. Next month ke early drops ke liye "VIP" reply karo!`,
        `${name} के 14-दिवसीय अभियान का अंतिम दिन! आज रात 12 बजे से पहले "${offer}" बुक करें। अगले महीने के खास ऑफ़र के लिए "VIP" लिखें!`,
        `${name} च्या 14-दिवसीय मोहिमेचा शेवटचा दिवस! आज रात्री 12 आधी "${offer}" बुक करा. पुढील महिन्याच्या खास ऑफरसाठी "VIP" रिप्लाय करा!`
      ),
      bestPostingTime: '5:00 PM IST',
      targetKpi: '24+ Closing Conversions · 40+ VIP Opt-ins',
    },
  ];

  const days = durationDays === 14 ? [...base7Days, ...week2Extra] : base7Days;

  return {
    objective,
    durationDays,
    language,
    summary: makeLocalized(
      `A ${durationDays}-day multi-channel sprint engineered to maximize ${objective} for ${name} across ${fullCity} using high-retention Reels, direct WhatsApp nudges, and local Google discovery.`,
      `${name} (${fullCity}) ke liye ${durationDays}-day multi-channel plan jo Reels, WhatsApp broadcasts aur Google Business ke combo se maximum ${objective} drive karta hai.`,
      `${name} (${fullCity}) के लिए ${durationDays}-दिवसीय मल्टी-चैनल अभियान जो रील्स, व्हाट्सऐप और लोकल ऑफ़र से अधिकतम ${objective} दिलाने हेतु तैयार किया गया है।`,
      `${name} (${fullCity}) साठी ${durationDays}-दिवसीय मल्टी-चॅनेल योजना जी रील्स, व्हॉट्सॲप आणि स्थानिक ऑफरद्वारे सर्वाधिक ${objective} मिळवून देते.`
    ),
    days,
    generatedAt: new Date().toISOString(),
    source: 'fallback',
  };
}

/**
 * Builds an immediate deterministic multi-channel campaign schedule for instant workspace rendering.
 */
export function buildInitialCampaignPlan(
  profile: BusinessProfile,
  brandDNA: BrandDNA | null,
  objective: CampaignObjective,
  durationDays: CampaignDurationDays,
  language: Language
): CampaignPlan {
  return buildFallbackCampaignPlan(profile, brandDNA, objective, durationDays, language);
}

function sanitizeCampaignPlan(
  raw: { summary?: string; days?: Array<Partial<CampaignDayItem>> },
  fallback: CampaignPlan
): CampaignPlan {
  const days: CampaignDayItem[] = fallback.days.map((fbDay, idx) => {
    const candidate = raw.days?.[idx];
    if (!candidate) return fbDay;
    const channel = normalizeChannel(candidate.channel, fbDay.channel);
    const contentTheme = candidate.contentTheme?.trim() || fbDay.contentTheme;
    return {
      id: `day-${idx + 1}`,
      dayNumber: idx + 1,
      dayLabel: candidate.dayLabel?.trim() || WEEKDAY_LABELS[idx % 7],
      channel,
      contentTheme,
      copyText: candidate.copyText?.trim() || fbDay.copyText,
      bestPostingTime: candidate.bestPostingTime?.trim() || fbDay.bestPostingTime,
      targetKpi: candidate.targetKpi?.trim() || fbDay.targetKpi,
      reelAngle:
        channel === 'Instagram Reel'
          ? candidate.reelAngle?.trim() || fbDay.reelAngle || contentTheme
          : undefined,
    };
  });

  return {
    ...fallback,
    summary: raw.summary?.trim() || fallback.summary,
    days,
    generatedAt: new Date().toISOString(),
    source: 'gemini',
  };
}

/**
 * Generates a 7-day or 14-day hyperlocal multi-channel campaign plan via Gemini
 * with 3-model fallback, TTL caching, and localized offline fallback.
 */
export async function generateCampaignPlan(
  profile: BusinessProfile,
  brandDNA: BrandDNA | null,
  objective: CampaignObjective,
  durationDays: CampaignDurationDays,
  language: Language,
  signal?: AbortSignal
): Promise<GenerateCampaignPlanResult> {
  const fallback = buildFallbackCampaignPlan(
    profile,
    brandDNA,
    objective,
    durationDays,
    language
  );

  const result = await postGeminiWithFallback<{
    plan?: { summary?: string; days?: Array<Partial<CampaignDayItem>> };
  }>(
    '/api/campaign-plan',
    {
      profile,
      brandDNA,
      objective,
      durationDays,
      language,
    },
    signal
  );

  if (!result.ok || !result.data?.plan) {
    return {
      plan: fallback,
      usedFallback: true,
      notice: CLEAN_BUSY_NOTICE,
    };
  }

  return {
    plan: sanitizeCampaignPlan(result.data.plan, fallback),
    usedFallback: false,
  };
}

function buildFallbackGrowthDiagnostics(
  profile: BusinessProfile,
  brandDNA: BrandDNA | null,
  summary: AnalyticsKpiSummary,
  hookComparison: HookComparisonSummary,
  language: Language
): GrowthDiagnosticsReport {
  const name = profile.businessName.trim() || 'Your Business';
  const city = profile.cityArea.split(',')[0]?.trim() || profile.cityArea || 'your area';
  const offer = profile.keyOffer.trim() || 'your core local offer';
  const weakHook = hookComparison.weakHook || 'Hook B';
  const winningHook =
    hookComparison.winningHook === 'Tie' ? 'Hook A' : hookComparison.winningHook;
  const weakMetrics =
    weakHook === 'Hook A' ? hookComparison.hookA : hookComparison.hookB;
  const winMetrics =
    winningHook === 'Hook A' ? hookComparison.hookA : hookComparison.hookB;

  const weakDropPct = Math.max(
    10,
    Math.min(95, Math.round(100 - (weakMetrics.avgRetention3sPct || 38)))
  );
  const monthlyCurrentRev = Math.max(
    summary.totalRevenue,
    Math.round(summary.totalRevenue * 4)
  );
  const monthlyProjectedRev = Math.round(monthlyCurrentRev * 1.24);
  const leakEstimate = Math.max(
    4500,
    Math.round((monthlyProjectedRev - monthlyCurrentRev) * 0.38)
  );
  const cplSavings = Math.max(8, Math.round((summary.cpl || 60) * 0.2));

  const loc = (en: string, hinglish: string, hi: string, mr: string): string => {
    if (language === 'hinglish') return hinglish;
    if (language === 'hi') return hi;
    if (language === 'mr') return mr;
    return en;
  };

  const weakHookAngle = loc(
    `Replace ${weakHook}’s slow opener with a 0–3s proof shot for ${offer}`,
    `${weakHook} ka slow opener hatao — 0–3s direct proof shot dikhao for ${offer}`,
    `${weakHook} के धीमे शुरुआती 3 सेकंड को ${offer} के सीधे विजुअल प्रूफ से बदलें`,
    `${weakHook} ची संथ सुरुवात बदलून पहिल्या 3 सेकंदात ${offer} चा थेट व्हिज्युअल प्रूफ दाखवा`
  );

  const weakHookBrief = loc(
    `Fix ${weakHook} (${weakMetrics.avgRetention3sPct}% 3s hold) for ${name}: Open with rapid visual proof of ${offer} for ${city} buyers`,
    `${name} ke ${weakHook} (${weakMetrics.avgRetention3sPct}% 3s hold) ko fix karo: ${city} viewers ke liye ${offer} ka instant 0–3s visual proof`,
    `${name} का ${weakHook} (${weakMetrics.avgRetention3sPct}% 3s होल्ड) सुधारें: ${city} ग्राहकों के लिए ${offer} का तेज़ 0–3s विजुअल हुक`,
    `${name} चा ${weakHook} (${weakMetrics.avgRetention3sPct}% 3s होल्ड) सुधारा: ${city} ग्राहकांसाठी ${offer} चा प्रभावी 0–3s व्हिज्युअल हुक`
  );

  const actions: DiagnosticsActionItem[] = [
    {
      priority: 'Priority 1',
      impactTag: '+1.1x ROAS',
      title: loc(
        `Swap ${weakHook} opening 3s`,
        `${weakHook} ka opening 3s hook badlo`,
        `${weakHook} के पहले 3 सेकंड बदलें`,
        `${weakHook} चे पहिले 3 सेकंद बदला`
      ),
      fixExplanation: loc(
        `${weakHook} holds only ${weakMetrics.avgRetention3sPct}% at 3s vs ${winningHook}’s ${winMetrics.avgRetention3sPct}%. Lead immediately with close-up proof of ${offer}.`,
        `${weakHook} sirf ${weakMetrics.avgRetention3sPct}% viewers rok raha hai vs ${winningHook} (${winMetrics.avgRetention3sPct}%). Seedha ${offer} ke close-up shot se start karo.`,
        `${weakHook} केवल ${weakMetrics.avgRetention3sPct}% दर्शकों को रोकता है जबकि ${winningHook} ${winMetrics.avgRetention3sPct}% रोकता है। तुरंत ${offer} के क्लोज़-अप से शुरू करें।`,
        `${weakHook} फक्त ${weakMetrics.avgRetention3sPct}% प्रेक्षक थांबवतो, तर ${winningHook} ${winMetrics.avgRetention3sPct}% थांबवतो. लगेच ${offer} च्या क्लोज-अपने सुरुवात करा.`
      ),
      projectedLift: `+${formatINR(Math.round(leakEstimate * 0.95))}/mo`,
    },
    {
      priority: 'Priority 2',
      impactTag: `-${formatINR(cplSavings)} CPL`,
      title: loc(
        `Add bold local captions for ${city}`,
        `${city} ke muted viewers ke liye bold captions`,
        `${city} दर्शकों के लिए बोल्ड हिंदी/हिंग्लिश कैप्शन`,
        `${city} प्रेक्षकांसाठी ठळक मराठी व हिंग्लिश सबटायटल्स`
      ),
      fixExplanation: loc(
        `Most ${city} Reels viewers watch muted. High-contrast on-screen offer text lifts ${summary.ctrPct}% CTR and cuts WhatsApp CPL.`,
        `${city} mein 70%+ log muted Reels dekhte hain. Bold on-screen offer subtitles se ${summary.ctrPct}% CTR badhega aur CPL kam hoga.`,
        `${city} में अधिकतर दर्शक बिना आवाज़ के रील देखते हैं। स्पष्ट ऑन-स्क्रीन टेक्स्ट से ${summary.ctrPct}% CTR बढ़ेगा और CPL घटेगा।`,
        `${city} मधील बहुतांश प्रेक्षक आवाज बंद ठेवून रील्स पाहतात. स्पष्ट ऑन-स्क्रीन मजकुरामुळे ${summary.ctrPct}% CTR वाढेल आणि CPL कमी होईल.`
      ),
      projectedLift: `+${formatINR(Math.round(leakEstimate * 0.55))}/mo`,
    },
    {
      priority: 'Priority 3',
      impactTag: '+19% Orders',
      title: loc(
        `Pre-fill WhatsApp offer reply`,
        `WhatsApp link mein offer message pre-fill karo`,
        `व्हाट्सऐप लिंक में ऑफर संदेश पहले से भरें`,
        `व्हॉट्सॲप लिंकमध्ये ऑफर मेसेज प्री-फिल करा`
      ),
      fixExplanation: loc(
        `Your click-to-lead rate is ${summary.clickToLeadPct}%. Pre-populate "${offer}" in the WhatsApp CTA so ${brandDNA?.coreUSP ? 'warm local prospects' : 'buyers'} convert in 1 tap.`,
        `Aapka click-to-lead rate ${summary.clickToLeadPct}% hai. WhatsApp CTA mein "${offer}" pre-fill karne se drop-off kam hoga aur orders badhenge.`,
        `आपका क्लिक-टू-लीड रेट ${summary.clickToLeadPct}% है। व्हाट्सऐप CTA में "${offer}" प्री-फिल करने से ग्राहक 1 टैप में ऑर्डर करेंगे।`,
        `तुमचा क्लिक-टू-लीड दर ${summary.clickToLeadPct}% आहे. व्हॉट्सॲप CTA मध्ये "${offer}" प्री-फिल केल्यास 1 टॅपमध्ये ऑर्डर्स वाढतील.`
      ),
      projectedLift: `+${formatINR(Math.round(leakEstimate * 0.48))}/mo`,
    },
  ];

  return {
    bottleneckHeadline: loc(
      `#1 Funnel Bottleneck: ${weakHook} loses ${weakDropPct}% of ${city} viewers before 0:03 (${weakMetrics.ctrPct}% CTR vs ${winMetrics.ctrPct}% on ${winningHook})`,
      `#1 Funnel Bottleneck: ${weakHook} mein ${weakDropPct}% ${city} viewers 0:03 se pehle drop ho rahe hain (${weakMetrics.ctrPct}% CTR vs ${winningHook} ka ${winMetrics.ctrPct}%)`,
      `#1 फ़नल बॉटलनेक: ${weakHook} पहले 3 सेकंड में ${city} के ${weakDropPct}% दर्शकों को खो रहा है (${weakMetrics.ctrPct}% CTR बनाम ${winningHook} का ${winMetrics.ctrPct}%)`,
      `#1 फनेल बॉटलनेक: ${weakHook} पहिल्या 3 सेकंदात ${city} मधील ${weakDropPct}% प्रेक्षक गमावत आहे (${weakMetrics.ctrPct}% CTR विरुद्ध ${winningHook} चा ${winMetrics.ctrPct}%)`
    ),
    bottleneckBadge: `#1 Bottleneck • -${formatINR(leakEstimate)}/mo leak`,
    projectedMonthlyLiftSummary: loc(
      `Projected impact: ${formatINR(monthlyCurrentRev)} → ${formatINR(monthlyProjectedRev)} monthly revenue`,
      `Projected impact: ${formatINR(monthlyCurrentRev)} → ${formatINR(monthlyProjectedRev)} monthly revenue`,
      `अनुमानित प्रभाव: ${formatINR(monthlyCurrentRev)} → ${formatINR(monthlyProjectedRev)} मासिक रेवेन्यू`,
      `अंदाजित प्रभाव: ${formatINR(monthlyCurrentRev)} → ${formatINR(monthlyProjectedRev)} मासिक उत्पन्न`
    ),
    actions,
    weakHookBrief,
    weakHookAngle,
    generatedAt: new Date().toISOString(),
    language,
    source: 'fallback',
  };
}

/**
 * Builds deterministic initial AI Growth Diagnostics from verified campaign KPIs
 * so Tab 4 renders actionable recommendations immediately on load.
 */
export function buildInitialGrowthDiagnostics(
  profile: BusinessProfile,
  brandDNA: BrandDNA | null,
  summary: AnalyticsKpiSummary,
  hookComparison: HookComparisonSummary,
  language: Language
): GrowthDiagnosticsReport {
  return buildFallbackGrowthDiagnostics(
    profile,
    brandDNA,
    summary,
    hookComparison,
    language
  );
}

function sanitizeGrowthDiagnostics(
  raw: Partial<GrowthDiagnosticsReport>,
  fallback: GrowthDiagnosticsReport
): GrowthDiagnosticsReport {
  const priorities: Array<'Priority 1' | 'Priority 2' | 'Priority 3'> = [
    'Priority 1',
    'Priority 2',
    'Priority 3',
  ];

  const actions: DiagnosticsActionItem[] = priorities.map((priorityLabel, idx) => {
    const candidate = Array.isArray(raw.actions) ? raw.actions[idx] : undefined;
    const fb = fallback.actions[idx];
    return {
      priority: priorityLabel,
      impactTag: candidate?.impactTag?.trim() || fb.impactTag,
      title: candidate?.title?.trim() || fb.title,
      fixExplanation: candidate?.fixExplanation?.trim() || fb.fixExplanation,
      projectedLift: candidate?.projectedLift?.trim() || fb.projectedLift,
    };
  });

  return {
    bottleneckHeadline:
      raw.bottleneckHeadline?.trim() || fallback.bottleneckHeadline,
    bottleneckBadge: raw.bottleneckBadge?.trim() || fallback.bottleneckBadge,
    projectedMonthlyLiftSummary:
      raw.projectedMonthlyLiftSummary?.trim() ||
      fallback.projectedMonthlyLiftSummary,
    actions,
    weakHookBrief: raw.weakHookBrief?.trim() || fallback.weakHookBrief,
    weakHookAngle: raw.weakHookAngle?.trim() || fallback.weakHookAngle,
    generatedAt: new Date().toISOString(),
    language: fallback.language,
    source: 'gemini',
  };
}

/**
 * Generates Gemini-powered ROI growth diagnostics and a weak-hook replacement brief
 * anchored strictly to deterministic campaign metrics.
 */
export async function generateGrowthDiagnostics(
  profile: BusinessProfile,
  brandDNA: BrandDNA | null,
  summary: AnalyticsKpiSummary,
  hookComparison: HookComparisonSummary,
  language: Language,
  signal?: AbortSignal
): Promise<GenerateDiagnosticsResult> {
  const fallback = buildFallbackGrowthDiagnostics(
    profile,
    brandDNA,
    summary,
    hookComparison,
    language
  );

  const result = await postGeminiWithFallback<{
    report?: Partial<GrowthDiagnosticsReport>;
  }>(
    '/api/growth-diagnostics',
    {
      profile,
      brandDNA,
      summary,
      hookComparison,
      language,
    },
    signal
  );

  if (!result.ok || !result.data?.report) {
    return {
      report: fallback,
      usedFallback: true,
      notice: CLEAN_BUSY_NOTICE,
    };
  }

  return {
    report: sanitizeGrowthDiagnostics(result.data.report, fallback),
    usedFallback: false,
  };
}



