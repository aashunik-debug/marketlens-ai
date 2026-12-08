import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY || process.env.VITE_GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

const MODEL_FALLBACK_CHAIN = [
  'gemini-4-hydrogen',
  'gemini-3.8-flash',
  'gemini-3.5-flash-lite',
] as const;

function isRetryableGeminiError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err ?? '');
  return (
    msg.includes('503') ||
    msg.includes('429') ||
    msg.includes('UNAVAILABLE') ||
    msg.includes('OVERLOADED') ||
    msg.includes('RESOURCE_EXHAUSTED') ||
    msg.includes('NOT_FOUND') ||
    msg.includes('404')
  );
}

function delayMs(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function generateWithFallbackModels(
  ai: GoogleGenAI,
  requestConfig: Omit<Parameters<GoogleGenAI['models']['generateContent']>[0], 'model'>,
  preferredModel?: string
) {
  const validPreferred = MODEL_FALLBACK_CHAIN.find((m) => m === preferredModel);
  const modelsToTry = validPreferred ? [validPreferred] : [...MODEL_FALLBACK_CHAIN];

  let lastError: unknown = null;
  for (let i = 0; i < modelsToTry.length; i++) {
    const model = modelsToTry[i];
    try {
      const response = await ai.models.generateContent({
        ...requestConfig,
        model,
      });
      return { response, model };
    } catch (err) {
      lastError = err;
      const hasNext = i < modelsToTry.length - 1;
      if (hasNext && isRetryableGeminiError(err)) {
        await delayMs(600);
        continue;
      }
      throw err;
    }
  }
  throw lastError ?? new Error('All Gemini fallback models unavailable.');
}

const LANGUAGE_INSTRUCTIONS: Record<string, string> = {
  en: 'Write all output fields in clear, natural, modern Indian English tailored for local SMB marketing.',
  hinglish:
    'Write all output fields in natural urban Indian Hinglish (Latin script mixing English & Hindi naturally, e.g. "Har weekend fresh pour-over experience"). Keep color hex codes and time formats standard.',
  hi: 'Write all descriptive output fields in natural, engaging Hindi (Devanagari script). Keep hex color codes (e.g. #4F46E5) and time formats clean and readable.',
  mr: 'Write all descriptive output fields in natural, engaging Marathi (Devanagari script). Keep hex color codes (e.g. #4F46E5) and time formats clean and readable.',
};

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '15mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'MarketLens AI' });
  });

  app.post('/api/brand-dna', async (req, res) => {
    try {
      const { profile, language = 'en', preferredModel } = req.body ?? {};
      if (!profile || !profile.businessName) {
        return res.status(400).json({ error: 'Business profile with businessName is required.' });
      }

      const ai = getGeminiClient();
      if (!ai) {
        return res.status(503).json({
          error: 'GEMINI_API_KEY is not configured on the server.',
          code: 'MISSING_API_KEY',
        });
      }

      const langDirective = LANGUAGE_INSTRUCTIONS[language] || LANGUAGE_INSTRUCTIONS.en;

      const prompt = `You are a senior growth strategist at MarketLens AI specializing in high-converting hyperlocal Indian SMB marketing.

Analyze the following business profile and generate a sharp, actionable Brand DNA blueprint:
- Business Name: ${profile.businessName}
- Category: ${profile.category || 'Local Business'}
- City / Area: ${profile.cityArea || 'India'}
- Target Audience: ${profile.targetAudience || 'Local shoppers'}
- Monthly Marketing Budget: ₹${Number(profile.monthlyBudget || 0).toLocaleString('en-IN')}
- Primary Goal: ${profile.primaryGoal || 'Increase local sales'}
- Key Offer: ${profile.keyOffer || 'Introductory local offer'}
- Number of Product Visuals Uploaded: ${Array.isArray(profile.productImages) ? profile.productImages.length : 0}

Language Directive: ${langDirective}

Return strictly valid JSON matching the schema:
- positioning: 2 crisp sentences positioning the brand in its local neighborhood/market.
- toneOfVoice: 1-2 sentences plus 3 style adjectives explaining how the brand speaks in Reels, WhatsApp, and captions.
- buyerPainPoints: Exactly 3 specific, realistic local customer pain points that this business solves.
- coreUSP: 1 punchy, concrete Unique Selling Proposition anchored to their offer and neighborhood.
- colorPalette: Exactly 3 brand hex colors with role ("Primary", "Secondary", "Accent") and name, tailored to the brand's category and mood. Valid 6-digit hex codes like #4F46E5.
- bestPostingTimes: Exactly 3 optimal hyperlocal social/WhatsApp posting windows with dayRange, timeSlot, platform, and reason.`;

      const parts: Array<{ text?: string; inlineData?: { mimeType: string; data: string } }> = [];

      // Attach up to 2 compressed product images (only raster JPEG/PNG/WebP) for richer multimodal Brand DNA
      if (Array.isArray(profile.productImages)) {
        for (const img of profile.productImages.slice(0, 2)) {
          if (typeof img?.dataUrl === 'string') {
            const match = img.dataUrl.match(/^data:(image\/(?:jpeg|png|webp));base64,(.+)$/);
            if (match) {
              parts.push({
                inlineData: {
                  mimeType: match[1],
                  data: match[2],
                },
              });
            }
          }
        }
      }
      parts.push({ text: prompt });

      const { response } = await generateWithFallbackModels(
        ai,
        {
          contents: { parts },
          config: {
          systemInstruction:
            'You are MarketLens AI, a precision marketing strategist for Indian SMBs. Always return strictly structured, practical, non-generic marketing intelligence.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              positioning: {
                type: Type.STRING,
                description: 'Sharp 2-sentence hyperlocal brand positioning statement.',
              },
              toneOfVoice: {
                type: Type.STRING,
                description: 'Brand tone of voice guidelines for Reels, captions, and WhatsApp.',
              },
              buyerPainPoints: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'Exactly 3 specific customer pain points.',
              },
              coreUSP: {
                type: Type.STRING,
                description: 'Punchy Unique Selling Proposition.',
              },
              colorPalette: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    hex: { type: Type.STRING, description: 'Valid 6-digit hex color code starting with #' },
                    name: { type: Type.STRING, description: 'Descriptive color name' },
                    role: { type: Type.STRING, description: 'Primary, Secondary, or Accent' },
                  },
                  required: ['hex', 'name', 'role'],
                },
                description: 'Exactly 3 brand colors.',
              },
              bestPostingTimes: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    dayRange: { type: Type.STRING, description: 'e.g. Fri – Sun' },
                    timeSlot: { type: Type.STRING, description: 'e.g. 5:30 PM – 7:30 PM' },
                    platform: { type: Type.STRING, description: 'e.g. Instagram Reels or WhatsApp Broadcast' },
                    reason: { type: Type.STRING, description: 'Brief local behavioral reason' },
                  },
                  required: ['dayRange', 'timeSlot', 'platform', 'reason'],
                },
                description: 'Exactly 3 best local posting time windows.',
              },
            },
            required: [
              'positioning',
              'toneOfVoice',
              'buyerPainPoints',
              'coreUSP',
              'colorPalette',
              'bestPostingTimes',
            ],
          },
        },
      },
      preferredModel
    );

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        return res.status(503).json({ error: 'Live AI servers are busy' });
      }

      const parsed = JSON.parse(rawText);
      return res.json({
        brandDNA: {
          ...parsed,
          generatedAt: new Date().toISOString(),
          language,
          source: 'gemini',
        },
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Service unavailable';
      console.error('[MarketLens AI] /api/brand-dna error:', message);
      const status =
        message.includes('429') || message.includes('RESOURCE_EXHAUSTED')
          ? 429
          : message.includes('503') ||
              message.includes('UNAVAILABLE') ||
              message.includes('OVERLOADED') ||
              message.includes('404') ||
              message.includes('NOT_FOUND')
            ? 503
            : message.includes('API_KEY') || message.includes('403')
              ? 403
              : 503;
      return res.status(status).json({ error: 'Live AI servers are busy' });
    }
  });

  app.post('/api/ugc-creative', async (req, res) => {
    try {
      const {
        profile,
        brandDNA,
        topic,
        duration = 15,
        language = 'en',
        preferredModel,
      } = req.body ?? {};

      if (!profile || !profile.businessName) {
        return res.status(400).json({ error: 'Business profile with businessName is required.' });
      }

      const ai = getGeminiClient();
      if (!ai) {
        return res.status(503).json({
          error: 'GEMINI_API_KEY is not configured on the server.',
          code: 'MISSING_API_KEY',
        });
      }

      const safeDuration = Number(duration) === 30 ? 30 : 15;
      const langDirective = LANGUAGE_INSTRUCTIONS[language] || LANGUAGE_INSTRUCTIONS.en;
      const sceneSchedule =
        safeDuration === 15
          ? '3 timed scenes: "0-3s" (startSec: 0, endSec: 3), "3-8s" (startSec: 3, endSec: 8), and "8-15s" (startSec: 8, endSec: 15)'
          : '4 timed scenes: "0-3s" (startSec: 0, endSec: 3), "3-10s" (startSec: 3, endSec: 10), "10-20s" (startSec: 10, endSec: 20), and "20-30s" (startSec: 20, endSec: 30)';

      const prompt = `You are a viral short-form UGC Reel creative director at MarketLens AI for hyperlocal Indian SMBs.

Create a high-converting ${safeDuration}-second vertical 9:16 Instagram Reel creative pack for:
- Business Name: ${profile.businessName}
- Category: ${profile.category || 'Local Business'}
- City / Area: ${profile.cityArea || 'India'}
- Target Audience: ${profile.targetAudience || 'Local buyers'}
- Primary Goal: ${profile.primaryGoal || 'Local Orders'}
- Key Offer: ${profile.keyOffer || 'Special local offer'}
- Campaign Topic: ${topic || profile.keyOffer || profile.primaryGoal}
- Brand Positioning: ${brandDNA?.positioning || ''}
- Tone of Voice: ${brandDNA?.toneOfVoice || ''}
- Core USP: ${brandDNA?.coreUSP || ''}
- Buyer Pain Points: ${Array.isArray(brandDNA?.buyerPainPoints) ? brandDNA.buyerPainPoints.join(' | ') : ''}

Language Directive: ${langDirective}

Requirements:
1. Return EXACTLY 3 distinct viral opening hooks (for seconds 0-3):
   - Hook 1 type: "Curiosity"
   - Hook 2 type: "Pain Point"
   - Hook 3 type: "Local Offer"
   Each hook must be punchy (under 14 words), scroll-stopping, hyperlocal to ${profile.cityArea || 'the city'}, and include realistic scores (0-100 integers) for scrollStopScore, clarityScore, localRelevanceScore, plus a sharp 1-sentence whyItWorks rationale.
2. Return EXACTLY 2 distinct script styles:
   - Script 1 style: "Founder Story" (authentic behind-the-scenes founder perspective)
   - Script 2 style: "Fast Product Demo" (rapid visual proof + product close-ups + direct CTA)
   Each script MUST contain ${sceneSchedule}.
   Every scene must include:
   - timeRange (e.g. "0-3s", "3-8s", "8-15s")
   - startSec and endSec (numbers)
   - title (short 2-4 word scene beat label)
   - spokenLine (natural spoken dialogue sized to fit that exact duration)
   - onScreenCaption (punchy 4-9 word subtitle overlay for muted viewers)
   - cameraAngle (practical smartphone shooting instruction like "Close-up 45° top-down pour shot near window light")`;

      const { response } = await generateWithFallbackModels(
        ai,
        {
          contents: prompt,
          config: {
          systemInstruction:
            'You are MarketLens AI’s UGC Reel Creative Director. Produce sharp, realistic, smartphone-shootable Instagram Reels for Indian SMBs in strict JSON.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              hooks: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    type: {
                      type: Type.STRING,
                      description: 'Must be Curiosity, Pain Point, or Local Offer',
                    },
                    text: {
                      type: Type.STRING,
                      description: 'Punchy opening 0-3s hook line',
                    },
                    scrollStopScore: { type: Type.INTEGER },
                    clarityScore: { type: Type.INTEGER },
                    localRelevanceScore: { type: Type.INTEGER },
                    whyItWorks: {
                      type: Type.STRING,
                      description: '1-sentence rationale explaining psychological hook impact',
                    },
                  },
                  required: [
                    'type',
                    'text',
                    'scrollStopScore',
                    'clarityScore',
                    'localRelevanceScore',
                    'whyItWorks',
                  ],
                },
              },
              scripts: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    style: {
                      type: Type.STRING,
                      description: 'Must be Founder Story or Fast Product Demo',
                    },
                    tagline: {
                      type: Type.STRING,
                      description: 'Short 4-8 word pacing summary',
                    },
                    scenes: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          timeRange: { type: Type.STRING },
                          startSec: { type: Type.NUMBER },
                          endSec: { type: Type.NUMBER },
                          title: { type: Type.STRING },
                          spokenLine: { type: Type.STRING },
                          onScreenCaption: { type: Type.STRING },
                          cameraAngle: { type: Type.STRING },
                        },
                        required: [
                          'timeRange',
                          'startSec',
                          'endSec',
                          'title',
                          'spokenLine',
                          'onScreenCaption',
                          'cameraAngle',
                        ],
                      },
                    },
                  },
                  required: ['style', 'tagline', 'scenes'],
                },
              },
            },
            required: ['hooks', 'scripts'],
          },
        },
      },
      preferredModel
    );

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        return res.status(503).json({ error: 'Live AI servers are busy' });
      }

      const parsed = JSON.parse(rawText);
      return res.json({
        creative: parsed,
        duration: safeDuration,
        language,
        generatedAt: new Date().toISOString(),
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Service unavailable';
      console.error('[MarketLens AI] /api/ugc-creative error:', message);
      const status =
        message.includes('429') || message.includes('RESOURCE_EXHAUSTED')
          ? 429
          : message.includes('503') ||
              message.includes('UNAVAILABLE') ||
              message.includes('OVERLOADED') ||
              message.includes('404') ||
              message.includes('NOT_FOUND')
            ? 503
            : message.includes('API_KEY') || message.includes('403')
              ? 403
              : 503;
      return res.status(status).json({ error: 'Live AI servers are busy' });
    }
  });

  app.post('/api/campaign-plan', async (req, res) => {
    try {
      const {
        profile,
        brandDNA,
        objective = 'Weekend Footfall',
        durationDays = 7,
        language = 'en',
        preferredModel,
      } = req.body ?? {};

      if (!profile || !profile.businessName) {
        return res.status(400).json({ error: 'Business profile with businessName is required.' });
      }

      const ai = getGeminiClient();
      if (!ai) {
        return res.status(503).json({
          error: 'Live AI servers are busy',
          code: 'MISSING_API_KEY',
        });
      }

      const safeDays = Number(durationDays) === 14 ? 14 : 7;
      const langDirective = LANGUAGE_INSTRUCTIONS[language] || LANGUAGE_INSTRUCTIONS.en;
      const postingHint = Array.isArray(brandDNA?.bestPostingTimes)
        ? brandDNA.bestPostingTimes
            .map((t: { dayRange?: string; timeSlot?: string; platform?: string }) =>
              `${t.dayRange} ${t.timeSlot} (${t.platform})`
            )
            .join('; ')
        : 'Morning 9:00 AM, Evening 6:30 PM';

      const prompt = `You are a senior hyperlocal growth strategist at MarketLens AI designing a practical, day-by-day ${safeDays}-day multi-channel marketing campaign for an Indian SMB.

Business Profile:
- Business Name: ${profile.businessName}
- Category: ${profile.category || 'Local Business'}
- City / Area: ${profile.cityArea || 'India'}
- Target Audience: ${profile.targetAudience || 'Local shoppers'}
- Monthly Budget: ₹${Number(profile.monthlyBudget || 8000).toLocaleString('en-IN')}
- Campaign Objective: ${objective}
- Key Offer: ${profile.keyOffer || 'Introductory local offer'}
- Brand Positioning: ${brandDNA?.positioning || ''}
- Tone of Voice: ${brandDNA?.toneOfVoice || ''}
- Core USP: ${brandDNA?.coreUSP || ''}
- Best Local Posting Times: ${postingHint}

Language Directive: ${langDirective}

Requirements:
1. Return a concise 1-sentence campaign strategy summary.
2. Return EXACTLY ${safeDays} day items (dayNumber 1 through ${safeDays}), alternating cleanly across ONLY these 4 exact channels:
   - "Instagram Reel" (include at least ${safeDays === 14 ? 5 : 3} Instagram Reel days)
   - "WhatsApp"
   - "Google Business"
   - "Local Offer"
3. For every day item include:
   - dayNumber (integer 1..${safeDays})
   - dayLabel (e.g. "Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun")
   - channel (exact string: "Instagram Reel" | "WhatsApp" | "Google Business" | "Local Offer")
   - contentTheme (punchy 4–8 word theme)
   - copyText (ready-to-copy Instagram caption, WhatsApp broadcast message, Google Business update, or local promo script — realistic, specific to ${profile.cityArea}, including the offer)
   - bestPostingTime (e.g. "6:30 PM IST")
   - targetKpi (concrete metric like "6% Reel CTR" or "25 WhatsApp Replies")
   - reelAngle (for Instagram Reel days, a sharp 1-line creative hook/angle to pre-fill in UGC Reel Studio; empty string for non-Reel days)`;

      const { response } = await generateWithFallbackModels(
        ai,
        {
          contents: prompt,
          config: {
            systemInstruction:
              'You are MarketLens AI’s Campaign Planner. Produce practical, ready-to-publish hyperlocal Indian SMB campaigns in strict JSON.',
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                summary: {
                  type: Type.STRING,
                  description: '1-sentence executive overview of the sprint strategy',
                },
                days: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      dayNumber: { type: Type.INTEGER },
                      dayLabel: { type: Type.STRING },
                      channel: { type: Type.STRING },
                      contentTheme: { type: Type.STRING },
                      copyText: { type: Type.STRING },
                      bestPostingTime: { type: Type.STRING },
                      targetKpi: { type: Type.STRING },
                      reelAngle: { type: Type.STRING },
                    },
                    required: [
                      'dayNumber',
                      'dayLabel',
                      'channel',
                      'contentTheme',
                      'copyText',
                      'bestPostingTime',
                      'targetKpi',
                    ],
                  },
                },
              },
              required: ['summary', 'days'],
            },
          },
        },
        preferredModel
      );

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        return res.status(503).json({ error: 'Live AI servers are busy' });
      }

      const parsed = JSON.parse(rawText);
      return res.json({
        plan: parsed,
        objective,
        durationDays: safeDays,
        language,
        generatedAt: new Date().toISOString(),
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Service unavailable';
      console.error('[MarketLens AI] /api/campaign-plan error:', message);
      const status =
        message.includes('429') || message.includes('RESOURCE_EXHAUSTED')
          ? 429
          : message.includes('API_KEY') || message.includes('403')
            ? 403
            : 503;
      return res.status(status).json({ error: 'Live AI servers are busy' });
    }
  });

  app.post('/api/growth-diagnostics', async (req, res) => {
    try {
      const {
        profile,
        brandDNA,
        summary,
        hookComparison,
        language = 'en',
        preferredModel,
      } = req.body ?? {};

      if (!profile || !profile.businessName || !summary || !hookComparison) {
        return res.status(400).json({
          error: 'Business profile, deterministic KPI summary, and hook comparison are required.',
        });
      }

      const ai = getGeminiClient();
      if (!ai) {
        return res.status(503).json({
          error: 'Live AI servers are busy',
          code: 'MISSING_API_KEY',
        });
      }

      const langDirective = LANGUAGE_INSTRUCTIONS[language] || LANGUAGE_INSTRUCTIONS.en;
      const hookA = hookComparison.hookA || {};
      const hookB = hookComparison.hookB || {};
      const weakHook = hookComparison.weakHook || 'Hook B';
      const winningHook = hookComparison.winningHook || 'Hook A';

      const prompt = `You are MarketLens AI’s senior ROI Coach & Performance Marketing Strategist for Indian SMBs.

Analyze these VERIFIED, DETERMINISTIC campaign metrics (do NOT invent or recalculate different totals — reference these exact numbers):
- Business: ${profile.businessName} (${profile.category || 'Local SMB'}) in ${profile.cityArea || 'India'}
- Target Audience: ${profile.targetAudience || 'Local buyers'}
- Key Offer: ${profile.keyOffer || 'Introductory local offer'}
- Brand Core USP: ${brandDNA?.coreUSP || ''}
- Total Spend: ₹${Number(summary.totalSpend || 0).toLocaleString('en-IN')}
- Total Revenue: ₹${Number(summary.totalRevenue || 0).toLocaleString('en-IN')}
- ROAS: ${Number(summary.roas || 0).toFixed(2)}x
- Total Impressions: ${Number(summary.totalImpressions || 0).toLocaleString('en-IN')}
- Total Reel Link Clicks: ${Number(summary.totalClicks || 0).toLocaleString('en-IN')} (${summary.ctrPct}% CTR)
- Total WhatsApp Leads: ${Number(summary.totalLeads || 0).toLocaleString('en-IN')} (CPL ₹${Number(summary.cpl || 0).toLocaleString('en-IN')})
- Total Completed Orders: ${Number(summary.totalOrders || 0).toLocaleString('en-IN')} (Conv. Rate ${summary.conversionRatePct}% of clicks, ${summary.leadToOrderPct}% lead close)
- Detected Funnel Drop-off: ${summary.worstDropOffStage || 'Drop-off at Clicks'}

Hook A vs Hook B Performance:
- Hook A: ${hookA.avgRetention3sPct ?? 0}% 3-sec retention, ${hookA.ctrPct ?? 0}% CTR, ${hookA.roas ?? 0}x ROAS, ₹${hookA.cpl ?? 0} CPL
- Hook B: ${hookB.avgRetention3sPct ?? 0}% 3-sec retention, ${hookB.ctrPct ?? 0}% CTR, ${hookB.roas ?? 0}x ROAS, ₹${hookB.cpl ?? 0} CPL
- Winning Hook: ${winningHook} | Weak Hook: ${weakHook}

Language Directive: ${langDirective}

Return strictly valid JSON matching the schema:
1. bottleneckHeadline: 1 sharp sentence starting with "#1 Funnel Bottleneck:" pinpointing the biggest revenue leak (especially comparing ${weakHook} vs ${winningHook} in ${profile.cityArea}).
2. bottleneckBadge: Short alert pill text (under 36 chars), e.g. "#1 Bottleneck • -₹14,200/mo leak".
3. projectedMonthlyLiftSummary: 1 short line showing projected monthly revenue lift in ₹, e.g. "Projected impact: ₹1,84,300 → ₹2,28,000 monthly revenue".
4. actions: EXACTLY 3 prioritized action items with priority ("Priority 1", "Priority 2", "Priority 3"), short impactTag (e.g. "+1.1x ROAS", "-₹12 CPL", "+19% Orders"), crisp title (under 8 words), 1-2 sentence fixExplanation tailored to ${profile.businessName}, and concise projectedLift (e.g. "+₹18,500/mo").
5. weakHookBrief: A concrete, actionable UGC Reel Campaign Topic brief (12-22 words) designed to replace ${weakHook} with a higher-retention 0-3s opening hook for ${profile.businessName}’s offer ("${profile.keyOffer}").
6. weakHookAngle: A punchy 6-12 word creative angle for the replacement hook.`;

      const { response } = await generateWithFallbackModels(
        ai,
        {
          contents: prompt,
          config: {
            systemInstruction:
              'You are MarketLens AI’s ROI Coach. Give blunt, high-impact, hyperlocal growth diagnostics for Indian SMBs in strict JSON. Never contradict the provided deterministic KPI numbers.',
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                bottleneckHeadline: { type: Type.STRING },
                bottleneckBadge: { type: Type.STRING },
                projectedMonthlyLiftSummary: { type: Type.STRING },
                actions: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      priority: { type: Type.STRING },
                      impactTag: { type: Type.STRING },
                      title: { type: Type.STRING },
                      fixExplanation: { type: Type.STRING },
                      projectedLift: { type: Type.STRING },
                    },
                    required: [
                      'priority',
                      'impactTag',
                      'title',
                      'fixExplanation',
                      'projectedLift',
                    ],
                  },
                },
                weakHookBrief: { type: Type.STRING },
                weakHookAngle: { type: Type.STRING },
              },
              required: [
                'bottleneckHeadline',
                'bottleneckBadge',
                'projectedMonthlyLiftSummary',
                'actions',
                'weakHookBrief',
                'weakHookAngle',
              ],
            },
          },
        },
        preferredModel
      );

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        return res.status(503).json({ error: 'Live AI servers are busy' });
      }

      const parsed = JSON.parse(rawText);
      return res.json({
        report: parsed,
        language,
        generatedAt: new Date().toISOString(),
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Service unavailable';
      console.error('[MarketLens AI] /api/growth-diagnostics error:', message);
      const status =
        message.includes('429') || message.includes('RESOURCE_EXHAUSTED')
          ? 429
          : message.includes('API_KEY') || message.includes('403')
            ? 403
            : 503;
      return res.status(status).json({ error: 'Live AI servers are busy' });
    }
  });

  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    process.stdout.write(`MarketLens AI server listening on http://0.0.0.0:${PORT}\n`);
  });
}

startServer();
