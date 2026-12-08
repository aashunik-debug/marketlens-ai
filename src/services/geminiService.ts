import type {
  BrandDNA,
  BusinessProfile,
  GenerateBrandDNAResult,
  GenerateUgcCreativeResult,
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

const GEMINI_FALLBACK_MODELS = [
  'gemini-4-hydrogen',
  'gemini-3.8-flash',
  'gemini-3.5-flash-lite',
] as const;

const CLEAN_BUSY_NOTICE =
  'Live AI servers are busy — loaded smart offline strategy';

function waitMs(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function isRetryableStatus(status: number, bodyText: string): boolean {
  const upper = bodyText.toUpperCase();
  return (
    status === 503 ||
    status === 429 ||
    upper.includes('UNAVAILABLE') ||
    upper.includes('OVERLOADED') ||
    upper.includes('RESOURCE_EXHAUSTED')
  );
}

async function postGeminiWithFallback<T>(
  endpoint: string,
  payload: Record<string, unknown>
): Promise<{ ok: true; data: T } | { ok: false }> {
  for (let i = 0; i < GEMINI_FALLBACK_MODELS.length; i++) {
    const preferredModel = GEMINI_FALLBACK_MODELS[i];
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ ...payload, preferredModel }),
      });

      if (response.ok) {
        const data = (await response.json()) as T;
        return { ok: true, data };
      }

      const errText = await response.text().catch(() => '');
      const hasMore = i < GEMINI_FALLBACK_MODELS.length - 1;
      if (hasMore && isRetryableStatus(response.status, errText)) {
        await waitMs(600);
        continue;
      }
      return { ok: false };
    } catch {
      const hasMore = i < GEMINI_FALLBACK_MODELS.length - 1;
      if (hasMore) {
        await waitMs(600);
        continue;
      }
      return { ok: false };
    }
  }
  return { ok: false };
}

export async function generateBrandDNA(
  profile: BusinessProfile,
  language: Language
): Promise<GenerateBrandDNAResult> {
  const fallback = buildFallbackBrandDNA(profile, language);

  const result = await postGeminiWithFallback<{ brandDNA?: Partial<BrandDNA> }>(
    '/api/brand-dna',
    { profile, language }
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

export async function generateUgcCreative(
  profile: BusinessProfile,
  brandDNA: BrandDNA | null,
  topic: string,
  duration: ReelDuration,
  language: Language
): Promise<GenerateUgcCreativeResult> {
  const fallback = buildFallbackUgcCreative(profile, brandDNA, topic, duration, language);

  const result = await postGeminiWithFallback<{
    creative?: { hooks?: Array<Partial<UgcHook>>; scripts?: Array<Partial<UgcScriptStyle>> };
  }>('/api/ugc-creative', {
    profile,
    brandDNA,
    topic,
    duration,
    language,
  });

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

