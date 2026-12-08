import type {
  BrandDNA,
  BusinessProfile,
  GenerateBrandDNAResult,
  Language,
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

export async function generateBrandDNA(
  profile: BusinessProfile,
  language: Language
): Promise<GenerateBrandDNAResult> {
  const fallback = buildFallbackBrandDNA(profile, language);

  try {
    const response = await fetch('/api/brand-dna', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ profile, language }),
    });

    if (!response.ok) {
      const errorPayload = await response.json().catch(() => ({}));
      const msg =
        typeof errorPayload?.error === 'string'
          ? errorPayload.error
          : `Request failed (${response.status})`;
      return {
        brandDNA: fallback,
        usedFallback: true,
        notice:
          response.status === 429
            ? 'Gemini rate limit reached — loaded calibrated Brand DNA fallback so your workflow continues uninterrupted.'
            : `Live Gemini call unavailable (${msg}) — loaded tailored Brand DNA blueprint.`,
      };
    }

    const data = await response.json();
    if (!data?.brandDNA) {
      return {
        brandDNA: fallback,
        usedFallback: true,
        notice: 'Unexpected response format — loaded tailored Brand DNA blueprint.',
      };
    }

    return {
      brandDNA: sanitizeBrandDNA(data.brandDNA, fallback, language),
      usedFallback: false,
    };
  } catch {
    return {
      brandDNA: fallback,
      usedFallback: true,
      notice: 'Network interruption while reaching Gemini — loaded tailored Brand DNA blueprint.',
    };
  }
}
