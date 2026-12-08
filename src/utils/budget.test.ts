import { describe, expect, it } from 'vitest';
import { DEMO_PRESETS } from '../data/presets';
import { buildInitialCampaignPlan } from '../services/geminiService';
import type { BudgetSplitPercentages, CampaignObjective } from '../types';
import {
  DEFAULT_SMART_SPLIT,
  calculateBudgetAllocation,
  generateCampaignBriefMarkdown,
  getSmartSplitForObjective,
  mapGoalToObjective,
  normalizeBudgetSplit,
  sanitizePositiveBudget,
} from './budget';

const sumSplit = (s: BudgetSplitPercentages) =>
  s.paidReelsBoost +
  s.whatsappIncentives +
  s.localCreators +
  s.contentProduction;

describe('budget.ts deterministic allocation, slider normalization & brief export', () => {
  it('normalizes single slider adjustments so all 4 buckets sum to strictly 100%', () => {
    const adjusted = normalizeBudgetSplit(DEFAULT_SMART_SPLIT, 'paidReelsBoost', 65);
    expect(adjusted.paidReelsBoost).toBe(65);
    expect(sumSplit(adjusted)).toBe(100);
  });

  it('handles extreme slider values (0%, 100%, >100%, <0%) without rounding drift', () => {
    const atMax = normalizeBudgetSplit(DEFAULT_SMART_SPLIT, 'localCreators', 150);
    expect(atMax.localCreators).toBe(100);
    expect(sumSplit(atMax)).toBe(100);

    const atZeroFromMax = normalizeBudgetSplit(atMax, 'localCreators', -20);
    expect(atZeroFromMax.localCreators).toBe(0);
    expect(sumSplit(atZeroFromMax)).toBe(100);
  });

  it('maintains exact 100% sum across rapid sequential slider drags on odd values', () => {
    let split = { ...DEFAULT_SMART_SPLIT };
    const sequence: Array<[keyof BudgetSplitPercentages, number]> = [
      ['paidReelsBoost', 33],
      ['whatsappIncentives', 27],
      ['localCreators', 19],
      ['contentProduction', 11],
      ['paidReelsBoost', 71],
      ['whatsappIncentives', 13],
    ];
    for (const [key, val] of sequence) {
      split = normalizeBudgetSplit(split, key, val);
      expect(sumSplit(split)).toBe(100);
      expect(split[key]).toBe(val);
    }
  });

  it('normalizes arbitrary unnormalized weights and recovers from all-zero inputs', () => {
    const normalized = normalizeBudgetSplit({
      paidReelsBoost: 1,
      whatsappIncentives: 1,
      localCreators: 1,
      contentProduction: 0,
    });
    expect(sumSplit(normalized)).toBe(100);
    expect(normalized.contentProduction).toBe(0);

    const recovered = normalizeBudgetSplit({
      paidReelsBoost: 0,
      whatsappIncentives: 0,
      localCreators: 0,
      contentProduction: 0,
    });
    expect(sumSplit(recovered)).toBe(100);
  });

  it('allocates exact ₹ rupee amounts summing strictly to odd monthly budgets', () => {
    for (const budget of [7777, 12501, 25000]) {
      const split = getSmartSplitForObjective('WhatsApp Orders');
      const result = calculateBudgetAllocation(budget, split, 'WhatsApp Orders');
      const sumINR = result.buckets.reduce((acc, b) => acc + b.amountINR, 0);
      expect(result.totalPercent).toBe(100);
      expect(result.totalBudgetINR).toBe(budget);
      expect(sumINR).toBe(budget);
    }
  });

  it('computes positive Reach, Clicks, Leads, and CPL across all 4 objectives', () => {
    const objectives: CampaignObjective[] = [
      'Weekend Footfall',
      'WhatsApp Orders',
      'Free Trial Signups',
      'Festive Offer Push',
    ];
    for (const obj of objectives) {
      const res = calculateBudgetAllocation(
        15000,
        getSmartSplitForObjective(obj),
        obj
      );
      expect(res.totalEstimatedReach).toBeGreaterThan(0);
      expect(res.totalEstimatedClicks).toBeGreaterThan(0);
      expect(res.totalEstimatedLeads).toBeGreaterThan(0);
      expect(res.estimatedCPL).toBeGreaterThan(0);
      expect(Number.isFinite(res.estimatedCPL)).toBe(true);
    }
  });

  it('applies creative quality efficiency boost when content production share increases', () => {
    const lowProd = calculateBudgetAllocation(
      20000,
      { paidReelsBoost: 90, whatsappIncentives: 10, localCreators: 0, contentProduction: 0 },
      'Weekend Footfall'
    );
    const withProd = calculateBudgetAllocation(
      20000,
      { paidReelsBoost: 70, whatsappIncentives: 10, localCreators: 0, contentProduction: 20 },
      'Weekend Footfall'
    );
    const lowCtr = lowProd.buckets[0].estimatedClicks / lowProd.buckets[0].estimatedReach;
    const highCtr = withProd.buckets[0].estimatedClicks / withProd.buckets[0].estimatedReach;
    expect(highCtr).toBeGreaterThan(lowCtr);
  });

  it('clamps zero, negative, sub-minimum, NaN, and Infinity budgets safely', () => {
    expect(sanitizePositiveBudget(-5000, 8000)).toBe(8000);
    expect(sanitizePositiveBudget(0, 8000)).toBe(8000);
    expect(sanitizePositiveBudget(Number.NaN, 8000)).toBe(8000);
    expect(sanitizePositiveBudget(Number.POSITIVE_INFINITY, 8000)).toBe(8000);
    expect(sanitizePositiveBudget(200, 8000)).toBe(500);
    expect(sanitizePositiveBudget(15499.7, 8000)).toBe(15500);
  });

  it('maps Brand DNA Primary Goal strings accurately to structured Campaign Objectives', () => {
    expect(mapGoalToObjective('WhatsApp Catalog Orders')).toBe('WhatsApp Orders');
    expect(mapGoalToObjective('Gym Free Trial Signups')).toBe('Free Trial Signups');
    expect(mapGoalToObjective('Diwali Festive Offer')).toBe('Festive Offer Push');
    expect(mapGoalToObjective('Weekend Café Footfall')).toBe('Weekend Footfall');
  });

  it('generates a complete MarketLens AI Markdown campaign brief with totals and schedule', () => {
    const preset = DEMO_PRESETS[0];
    const plan = buildInitialCampaignPlan(
      preset.profile,
      preset.initialBrandDNA,
      'Weekend Footfall',
      7,
      'en'
    );
    const allocation = calculateBudgetAllocation(
      preset.profile.monthlyBudget,
      getSmartSplitForObjective('Weekend Footfall'),
      'Weekend Footfall'
    );
    const md = generateCampaignBriefMarkdown(
      preset.profile,
      preset.initialBrandDNA,
      plan,
      allocation
    );
    expect(md).toContain('# MarketLens AI — 7-Day Campaign Brief');
    expect(md).toContain(preset.profile.businessName);
    expect(md).toContain('Day 7');
    expect(md).toContain('Projected Blended Cost Per Lead (CPL)');
  });
});
