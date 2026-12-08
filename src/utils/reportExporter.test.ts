import { describe, expect, it } from 'vitest';
import { DEMO_PRESETS } from '../data/demoPresets';
import {
  buildInitialCampaignPlan,
  buildInitialGrowthDiagnostics,
  buildInitialUgcCreative,
} from '../services/geminiService';
import {
  computeAnalyticsSummary,
  computeHookComparison,
} from './analytics';
import {
  buildGrowthReportFilename,
  compileFullGrowthReportMarkdown,
} from './reportExporter';

describe('reportExporter.ts 1-click Full Growth Report (.md) compiler', () => {
  const katha = DEMO_PRESETS[0];

  it('compiles all 5 executive sections with strict MarketLens AI branding', () => {
    const ugc = buildInitialUgcCreative(
      katha.profile,
      katha.initialBrandDNA,
      katha.profile.keyOffer,
      15,
      'en'
    );
    const plan = buildInitialCampaignPlan(
      katha.profile,
      katha.initialBrandDNA,
      katha.defaultCampaignObjective,
      7,
      'en'
    );
    const summary = computeAnalyticsSummary(katha.sampleCampaignRows);
    const comparison = computeHookComparison(katha.sampleCampaignRows);
    const diagnostics = buildInitialGrowthDiagnostics(
      katha.profile,
      katha.initialBrandDNA,
      summary,
      comparison,
      'en'
    );

    const md = compileFullGrowthReportMarkdown({
      profile: katha.profile,
      brandDNA: katha.initialBrandDNA,
      language: 'en',
      ugcCreative: ugc,
      selectedHookId: ugc.hooks[0].id,
      campaignPlan: plan,
      analyticsSummary: summary,
      hookComparison: comparison,
      diagnostics,
      generatedAtIso: '2026-12-08T00:00:00.000Z',
    });

    expect(md).toContain('# MarketLens AI — Full Executive Growth Report');
    expect(md).toContain('## 1. Brand DNA Blueprint');
    expect(md).toContain('## 2. UGC Reel Studio Strategy');
    expect(md).toContain('## 3. Campaign Sprint Schedule');
    expect(md).toContain('## 4. Deterministic KPI Scorecard');
    expect(md).toContain('## 5. AI Growth Coach Action Plan');
    expect(md).toContain('Katha Coffee Roasters');
    expect(md).toContain('2026-12-08T00:00:00.000Z');
    expect(md.toLowerCase()).not.toContain('vyaparstudio');
  });

  it('formats Indian Rupee budgets and deterministic analytics metrics inside a Markdown table', () => {
    const summary = computeAnalyticsSummary(katha.sampleCampaignRows);
    const md = compileFullGrowthReportMarkdown({
      profile: katha.profile,
      brandDNA: katha.initialBrandDNA,
      language: 'en',
      analyticsSummary: summary,
      hookComparison: computeHookComparison(katha.sampleCampaignRows),
    });

    expect(md).toContain('₹8,000/mo');
    expect(md).toContain('| Total Ad Spend |');
    expect(md).toContain('| Return on Ad Spend (ROAS) |');
    expect(md).toContain(`${summary.roas.toFixed(2)}x`);
    expect(md).toContain('Hook A vs Hook B');
  });

  it('includes Brand DNA hex color swatches and buyer pain points when Brand DNA is present', () => {
    const md = compileFullGrowthReportMarkdown({
      profile: katha.profile,
      brandDNA: katha.initialBrandDNA,
      language: 'hinglish',
    });

    expect(md).toContain('### Top Buyer Pain Points');
    expect(md).toContain('### Brand Palette');
    expect(md).toContain(katha.initialBrandDNA.colorPalette[0].hex);
    expect(md).toContain('**Language:** Hinglish');
  });

  it('degrades gracefully with helpful guidance when optional Brand DNA, UGC, Plan, and Analytics are omitted', () => {
    const md = compileFullGrowthReportMarkdown({
      profile: katha.profile,
      brandDNA: null,
      language: 'hi',
    });

    expect(md).toContain('Brand DNA has not been synthesized yet');
    expect(md).toContain('Recommended 0–3s Hook');
    expect(md).toContain('No custom sprint saved yet');
    expect(md).toContain('No live campaign result rows recorded yet');
    expect(md).toContain('Priority 1:');
    expect(md).toContain('Hindi');
  });

  it('selects the explicitly chosen UGC hook when selectedHookId matches a non-first hook', () => {
    const ugc = buildInitialUgcCreative(
      katha.profile,
      katha.initialBrandDNA,
      katha.profile.keyOffer,
      15,
      'en'
    );
    const secondHook = ugc.hooks[1];

    const md = compileFullGrowthReportMarkdown({
      profile: katha.profile,
      brandDNA: katha.initialBrandDNA,
      language: 'en',
      ugcCreative: ugc,
      selectedHookId: secondHook.id,
    });

    expect(md).toContain(secondHook.text);
    expect(md).toContain(`Score ${secondHook.compositeScore}/100`);
  });

  it('sanitizes XSS script tags and inline HTML from user-authored business profile fields', () => {
    const maliciousProfile = {
      ...katha.profile,
      businessName: 'Cafe <script>alert(1)</script> Pune',
      keyOffer: '<img src=x onerror=alert(2)>₹199 Tasting',
    };

    const md = compileFullGrowthReportMarkdown({
      profile: maliciousProfile,
      brandDNA: null,
      language: 'en',
    });

    expect(md).not.toContain('<script>');
    expect(md).not.toContain('alert(1)');
    expect(md).not.toContain('<img');
    expect(md).toContain('Cafe');
    expect(md).toContain('₹199 Tasting');
  });

  it('builds clean, URL-safe MarketLens AI `.md` filenames across special characters and empty names', () => {
    expect(buildGrowthReportFilename('Katha Coffee Roasters')).toBe(
      'marketlens-ai-growth-report-katha-coffee-roasters.md'
    );
    expect(buildGrowthReportFilename('KalaVastra & Co. (Pune!)')).toBe(
      'marketlens-ai-growth-report-kalavastra-co-pune.md'
    );
    expect(buildGrowthReportFilename('   ')).toBe(
      'marketlens-ai-growth-report-business.md'
    );
    expect(buildGrowthReportFilename('<script>xss</script>')).toBe(
      'marketlens-ai-growth-report-business.md'
    );
  });

  it('renders up to 7 sprint days cleanly in the Campaign Sprint Schedule section', () => {
    const plan14 = buildInitialCampaignPlan(
      katha.profile,
      katha.initialBrandDNA,
      'Weekend Footfall',
      14,
      'mr'
    );
    const md = compileFullGrowthReportMarkdown({
      profile: katha.profile,
      brandDNA: katha.initialBrandDNA,
      language: 'mr',
      campaignPlan: plan14,
    });

    expect(md).toContain('(14-Day Sprint)');
    expect(md).toContain('**Mon [Instagram Reel]**');
    expect(md).toContain('**Sun [WhatsApp]**');
    expect(md).toContain('Marathi');
  });
});
