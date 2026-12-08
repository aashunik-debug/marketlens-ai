import { describe, expect, it } from 'vitest';
import {
  DEFAULT_SMART_SPLIT,
  calculateBudgetAllocation,
  getSmartSplitForObjective,
  normalizeBudgetSplit,
  sanitizePositiveBudget,
} from './budget';

describe('budget.ts deterministic allocation & normalization', () => {
  it('always normalizes slider adjustments so all 4 buckets sum to exactly 100%', () => {
    const step1 = normalizeBudgetSplit(DEFAULT_SMART_SPLIT, 'paidReelsBoost', 65);
    const sum1 =
      step1.paidReelsBoost +
      step1.whatsappIncentives +
      step1.localCreators +
      step1.contentProduction;
    expect(step1.paidReelsBoost).toBe(65);
    expect(sum1).toBe(100);

    const step2 = normalizeBudgetSplit(step1, 'localCreators', 100);
    const sum2 =
      step2.paidReelsBoost +
      step2.whatsappIncentives +
      step2.localCreators +
      step2.contentProduction;
    expect(step2.localCreators).toBe(100);
    expect(sum2).toBe(100);

    const step3 = normalizeBudgetSplit(step2, 'localCreators', 0);
    const sum3 =
      step3.paidReelsBoost +
      step3.whatsappIncentives +
      step3.localCreators +
      step3.contentProduction;
    expect(step3.localCreators).toBe(0);
    expect(sum3).toBe(100);
  });

  it('allocates exact ₹ amounts summing cleanly to the total monthly budget', () => {
    const split = getSmartSplitForObjective('WhatsApp Orders');
    const result = calculateBudgetAllocation(12500, split, 'WhatsApp Orders');

    const totalBucketINR = result.buckets.reduce((acc, b) => acc + b.amountINR, 0);
    expect(result.totalPercent).toBe(100);
    expect(result.totalBudgetINR).toBe(12500);
    expect(totalBucketINR).toBe(12500);
    expect(result.totalEstimatedReach).toBeGreaterThan(0);
    expect(result.totalEstimatedClicks).toBeGreaterThan(0);
    expect(result.totalEstimatedLeads).toBeGreaterThan(0);
    expect(result.estimatedCPL).toBeGreaterThan(0);
  });

  it('clamps negative, zero, NaN, and Infinity budgets safely to fallback positive INR', () => {
    expect(sanitizePositiveBudget(-5000, 8000)).toBe(8000);
    expect(sanitizePositiveBudget(0, 8000)).toBe(8000);
    expect(sanitizePositiveBudget(Number.NaN, 8000)).toBe(8000);
    expect(sanitizePositiveBudget(Number.POSITIVE_INFINITY, 8000)).toBe(8000);
    expect(sanitizePositiveBudget(15499.7, 8000)).toBe(15500);
  });
});
