import { describe, expect, it } from 'vitest';
import { DEMO_PRESETS, findDemoPreset } from './demoPresets';
import { computeAnalyticsSummary, computeHookComparison } from '../utils/analytics';

describe('demoPresets.ts realistic Indian SMB vertical presets', () => {
  it('provides exactly 3 distinct Pune SMB verticals with calibrated monthly budgets', () => {
    expect(DEMO_PRESETS).toHaveLength(3);

    const names = DEMO_PRESETS.map((p) => p.profile.businessName);
    expect(names).toEqual([
      'Katha Coffee Roasters',
      'KalaVastra Handloom Studio',
      'ApexFit Functional Studio',
    ]);

    const budgets = DEMO_PRESETS.map((p) => p.profile.monthlyBudget);
    expect(budgets).toEqual([8000, 15000, 12000]);
  });

  it('ensures every preset has consistent IDs, positive unit economics, and non-empty product visuals', () => {
    for (const preset of DEMO_PRESETS) {
      expect(preset.profile.id).toBe(preset.id);
      expect(preset.profile.cityArea).toContain('Pune');
      expect(preset.defaultAovINR).toBeGreaterThanOrEqual(200);
      expect(preset.defaultProfitMarginPct).toBeGreaterThanOrEqual(30);
      expect(preset.defaultProfitMarginPct).toBeLessThanOrEqual(85);
      expect(preset.profile.productImages.length).toBeGreaterThanOrEqual(2);
      preset.profile.productImages.forEach((img) => {
        expect(img.dataUrl.startsWith('data:image/svg+xml')).toBe(true);
        expect(img.sizeKB).toBeGreaterThan(0);
      });
    }
  });

  it('includes a valid 3-hex Brand DNA color palette and 3+ buyer pain points per preset', () => {
    const hexRegex = /^#[0-9A-F]{6}$/;
    for (const preset of DEMO_PRESETS) {
      expect(preset.initialBrandDNA.colorPalette).toHaveLength(3);
      preset.initialBrandDNA.colorPalette.forEach((swatch) => {
        expect(swatch.hex).toMatch(hexRegex);
        expect(swatch.name.length).toBeGreaterThan(1);
      });
      expect(preset.initialBrandDNA.buyerPainPoints.length).toBeGreaterThanOrEqual(3);
      expect(preset.initialBrandDNA.bestPostingTimes.length).toBeGreaterThanOrEqual(3);
    }
  });

  it('ships a 14-row (7-day Hook A vs Hook B) analytics dataset per preset with Hook A outperforming Hook B', () => {
    for (const preset of DEMO_PRESETS) {
      expect(preset.sampleCampaignRows).toHaveLength(14);
      const summary = computeAnalyticsSummary(preset.sampleCampaignRows);
      const comparison = computeHookComparison(preset.sampleCampaignRows);

      expect(summary.totalSpend).toBeGreaterThan(0);
      expect(summary.totalRevenue).toBeGreaterThan(summary.totalSpend);
      expect(summary.roas).toBeGreaterThan(2.5);
      expect(comparison.winningHook).toBe('Hook A');
      expect(comparison.hookA.avgRetention3sPct).toBeGreaterThan(
        comparison.hookB.avgRetention3sPct
      );
    }
  });

  it('contains zero legacy placeholder brand mentions across all preset fields', () => {
    const serialized = JSON.stringify(DEMO_PRESETS).toLowerCase();
    expect(serialized).not.toContain('vyaparstudio');
  });

  it('looks up presets cleanly via findDemoPreset() and returns undefined for unknown IDs', () => {
    expect(findDemoPreset('katha-coffee')?.profile.businessName).toBe(
      'Katha Coffee Roasters'
    );
    expect(findDemoPreset('kalavastra-handloom')?.profile.businessName).toBe(
      'KalaVastra Handloom Studio'
    );
    expect(findDemoPreset('apexfit-functional')?.profile.businessName).toBe(
      'ApexFit Functional Studio'
    );
    expect(findDemoPreset('non-existent')).toBeUndefined();
    expect(findDemoPreset(null)).toBeUndefined();
    expect(findDemoPreset(undefined)).toBeUndefined();
  });
});
