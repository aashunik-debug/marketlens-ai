import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DEMO_PRESETS } from '../data/presets';
import {
  CLEAN_BUSY_NOTICE,
  GEMINI_CACHE_MAX_ENTRIES,
  GEMINI_CACHE_TTL_MS,
  GEMINI_FALLBACK_MODELS,
} from '../constants/appConfig';
import {
  clearGeminiCache,
  createRequestSequenceGuard,
  generateBrandDNA,
  generateCampaignPlan,
  generateGrowthDiagnostics,
  generateUgcCreative,
  getGeminiCacheSize,
} from './geminiService';
import {
  buildSampleCampaignRows,
  computeAnalyticsSummary,
  computeHookComparison,
} from '../utils/analytics';

function createMockJsonResponse(body: unknown, status = 200): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
    text: async () => (typeof body === 'string' ? body : JSON.stringify(body)),
  } as Response;
}

describe('geminiService.ts 3-model fallback chain, TTL cache & graceful offline resilience', () => {
  const sampleProfile = DEMO_PRESETS[0].profile;
  const sampleBrandDNA = DEMO_PRESETS[0].initialBrandDNA;

  beforeEach(() => {
    vi.useFakeTimers();
    clearGeminiCache();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
    clearGeminiCache();
  });

  it('uses primary model gemini-4-hydrogen first and returns sanitized Gemini Brand DNA', async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(
      createMockJsonResponse({
        brandDNA: {
          positioning: 'Pune craft roastery built for morning rituals.',
          toneOfVoice: 'Warm and crisp.',
          buyerPainPoints: ['Burnt beans', 'Slow service', 'High prices'],
          coreUSP: 'Small-batch Chikmagalur pour-overs in Koregaon Park.',
          colorPalette: [
            { hex: '4f46e5', name: 'Indigo', role: 'Primary' },
            { hex: '#10b981', name: 'Emerald', role: 'Secondary' },
            { hex: '#f59e0b', name: 'Amber', role: 'Accent' },
          ],
          bestPostingTimes: [
            {
              dayRange: 'Fri – Sun',
              timeSlot: '10:00 AM',
              platform: 'Instagram Reels',
              reason: 'Weekend coffee discovery',
            },
          ],
        },
      })
    );
    vi.stubGlobal('fetch', fetchMock);

    const res = await generateBrandDNA(sampleProfile, 'en');
    expect(res.usedFallback).toBe(false);
    expect(res.brandDNA.source).toBe('gemini');
    expect(res.brandDNA.colorPalette[0].hex).toBe('#4F46E5');
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const bodySent = JSON.parse(String(fetchMock.mock.calls[0][1]?.body));
    expect(bodySent.preferredModel).toBe(GEMINI_FALLBACK_MODELS[0]);
  });

  it('walks the 3-model fallback chain (gemini-4-hydrogen -> gemini-3.8-flash -> gemini-3.5-flash-lite) on 503/429', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(createMockJsonResponse('{"error":"UNAVAILABLE"}', 503))
      .mockResolvedValueOnce(createMockJsonResponse('{"error":"RESOURCE_EXHAUSTED"}', 429))
      .mockResolvedValueOnce(
        createMockJsonResponse({
          brandDNA: {
            positioning: 'Recovered on lite fallback model.',
          },
        })
      );
    vi.stubGlobal('fetch', fetchMock);

    const promise = generateBrandDNA(sampleProfile, 'en');
    await vi.runAllTimersAsync();
    const res = await promise;

    expect(res.usedFallback).toBe(false);
    expect(res.brandDNA.positioning).toBe('Recovered on lite fallback model.');
    expect(fetchMock).toHaveBeenCalledTimes(3);
    const modelsTried = fetchMock.mock.calls.map(
      (call) => JSON.parse(String(call[1]?.body)).preferredModel
    );
    expect(modelsTried).toEqual([...GEMINI_FALLBACK_MODELS]);
  });

  it('returns clean offline fallback notice when all 3 models fail without leaking raw JSON errors', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(createMockJsonResponse('{"error":{"code":503,"status":"OVERLOADED"}}', 503));
    vi.stubGlobal('fetch', fetchMock);

    const promise = generateBrandDNA(sampleProfile, 'hinglish');
    await vi.runAllTimersAsync();
    const res = await promise;

    expect(res.usedFallback).toBe(true);
    expect(res.notice).toBe(CLEAN_BUSY_NOTICE);
    expect(res.notice).not.toContain('{');
    expect(res.notice).not.toContain('OVERLOADED');
    expect(res.brandDNA.source).toBe('fallback');
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  it('serves repeated identical requests directly from the TTL cache (1 fetch call for 2 calls)', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      createMockJsonResponse({
        brandDNA: { positioning: 'Cached Brand DNA result' },
      })
    );
    vi.stubGlobal('fetch', fetchMock);

    const first = await generateBrandDNA(sampleProfile, 'en');
    const second = await generateBrandDNA(sampleProfile, 'en');

    expect(first.brandDNA.positioning).toBe('Cached Brand DNA result');
    expect(second.brandDNA.positioning).toBe('Cached Brand DNA result');
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(getGeminiCacheSize()).toBe(1);
  });

  it('deduplicates concurrent in-flight identical requests into a single network call', async () => {
    let resolveFetch!: (value: Response) => void;
    const fetchMock = vi.fn().mockImplementation(
      () =>
        new Promise<Response>((resolve) => {
          resolveFetch = resolve;
        })
    );
    vi.stubGlobal('fetch', fetchMock);

    const p1 = generateBrandDNA(sampleProfile, 'en');
    const p2 = generateBrandDNA(sampleProfile, 'en');

    resolveFetch(
      createMockJsonResponse({
        brandDNA: { positioning: 'Deduplicated concurrent response' },
      })
    );

    const [r1, r2] = await Promise.all([p1, p2]);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(r1.brandDNA.positioning).toBe('Deduplicated concurrent response');
    expect(r2.brandDNA.positioning).toBe('Deduplicated concurrent response');
  });

  it('expires cached responses after 5-minute TTL and re-fetches cleanly', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        createMockJsonResponse({ brandDNA: { positioning: 'First snapshot' } })
      )
      .mockResolvedValueOnce(
        createMockJsonResponse({ brandDNA: { positioning: 'Refreshed after TTL' } })
      );
    vi.stubGlobal('fetch', fetchMock);

    const first = await generateBrandDNA(sampleProfile, 'en');
    expect(first.brandDNA.positioning).toBe('First snapshot');

    vi.advanceTimersByTime(GEMINI_CACHE_TTL_MS + 1000);

    const refreshed = await generateBrandDNA(sampleProfile, 'en');
    expect(refreshed.brandDNA.positioning).toBe('Refreshed after TTL');
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('caps cache size at GEMINI_CACHE_MAX_ENTRIES (30) with LRU/FIFO eviction and clears via clearGeminiCache()', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      createMockJsonResponse({ brandDNA: { positioning: 'Entry OK' } })
    );
    vi.stubGlobal('fetch', fetchMock);

    for (let i = 0; i < GEMINI_CACHE_MAX_ENTRIES + 5; i++) {
      await generateBrandDNA(
        { ...sampleProfile, businessName: `SMB Brand ${i}` },
        'en'
      );
    }

    expect(getGeminiCacheSize()).toBe(GEMINI_CACHE_MAX_ENTRIES);
    clearGeminiCache();
    expect(getGeminiCacheSize()).toBe(0);
  });

  it('handles offline fallback cleanly for UGC Creative, Campaign Plan, and Growth Diagnostics', async () => {
    const fetchMock = vi.fn().mockRejectedValue(new Error('Network offline'));
    vi.stubGlobal('fetch', fetchMock);

    const ugcPromise = generateUgcCreative(
      sampleProfile,
      sampleBrandDNA,
      'Monsoon Coffee Offer',
      15,
      'en'
    );
    await vi.runAllTimersAsync();
    const ugcRes = await ugcPromise;
    expect(ugcRes.usedFallback).toBe(true);
    expect(ugcRes.creative.hooks).toHaveLength(3);
    expect(ugcRes.notice).toBe(CLEAN_BUSY_NOTICE);

    const planPromise = generateCampaignPlan(
      sampleProfile,
      sampleBrandDNA,
      'Weekend Footfall',
      7,
      'mr'
    );
    await vi.runAllTimersAsync();
    const planRes = await planPromise;
    expect(planRes.usedFallback).toBe(true);
    expect(planRes.plan.days).toHaveLength(7);

    const rows = buildSampleCampaignRows(sampleProfile);
    const diagPromise = generateGrowthDiagnostics(
      sampleProfile,
      sampleBrandDNA,
      computeAnalyticsSummary(rows),
      computeHookComparison(rows),
      'hi'
    );
    await vi.runAllTimersAsync();
    const diagRes = await diagPromise;
    expect(diagRes.usedFallback).toBe(true);
    expect(diagRes.report.actions).toHaveLength(3);
    expect(diagRes.report.weakHookBrief.length).toBeGreaterThan(10);
  });

  it('tracks stale async responses accurately with createRequestSequenceGuard()', () => {
    const guard = createRequestSequenceGuard();
    const first = guard.next();
    expect(guard.isCurrent(first)).toBe(true);

    const second = guard.next();
    expect(guard.isCurrent(first)).toBe(false);
    expect(guard.isCurrent(second)).toBe(true);

    guard.invalidate();
    expect(guard.isCurrent(second)).toBe(false);
  });

  it('short-circuits immediately without hitting the network when given an already-aborted AbortSignal', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);

    const controller = new AbortController();
    controller.abort();

    const res = await generateBrandDNA(sampleProfile, 'en', controller.signal);
    expect(fetchMock).not.toHaveBeenCalled();
    expect(res.usedFallback).toBe(true);
    expect(res.brandDNA.source).toBe('fallback');
  });
});
