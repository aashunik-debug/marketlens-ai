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
      const { profile, language = 'en' } = req.body ?? {};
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

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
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
      });

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        return res.status(502).json({ error: 'Empty response from Gemini model.' });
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
      const message = err instanceof Error ? err.message : 'Failed to generate Brand DNA';
      console.error('[MarketLens AI] /api/brand-dna error:', message);
      const status =
        message.includes('429') || message.includes('RESOURCE_EXHAUSTED')
          ? 429
          : message.includes('API_KEY') || message.includes('403')
            ? 403
            : 500;
      return res.status(status).json({ error: message });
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
    console.log(`MarketLens AI server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
