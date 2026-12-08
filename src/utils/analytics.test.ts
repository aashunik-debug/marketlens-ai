import { describe, expect, it } from 'vitest';
import type { CampaignResultRow } from '../types';
import {
  calculateCPL,
  calculateCTR,
  calculateConversionRate,
  calculateROAS,
  computeAnalyticsSummary,
  computeHookComparison,
  safeDivide,
} from './analytics';

const SAMPLE_ROWS: CampaignResultRow[] = [
  {
    id: 'r1',
    date: '2026-07-01',
    hookVariant: 'Hook A',
    spend: 2000,
    impressions: 20000,
    retention3sPct: 66,
    clicks: 1400,
    leads: 140,
    orders: 49,
    revenue: 9800,
  },
  {
    id: 'r2',
    date: '2026-07-01',
    hookVariant: 'Hook B',
    spend: 2000,
    impressions: 20000,
    retention3sPct: 34,
    clicks: 600,
    leads: 40,
    orders: 11,
    revenue: 2200,
  },
];

describe('analytics.ts deterministic KPI math & Hook A/B comparison', () => {
  it('computes ROAS, CPL/CAC, CTR, and Conversion Rate accurately', () => {
    expect(calculateROAS(12000, 4000)).toBe(3);
    expect(calculateCPL(4000, 180)).toBe(22);
    expect(calculateCTR(2000, 40000)).toBe(5);
    expect(calculateConversionRate(60, 2000)).toBe(3);
  });

  it('safely returns 0 instead of NaN or Infinity on divide-by-zero and invalid inputs', () => {
    expect(safeDivide(100, 0)).toBe(0);
    expect(safeDivide(100, -5)).toBe(0);
    expect(safeDivide(Number.NaN, 10)).toBe(0);
    expect(calculateROAS(5000, 0)).toBe(0);
    expect(calculateCPL(5000, 0)).toBe(0);
    expect(calculateCTR(100, 0)).toBe(0);
    expect(calculateConversionRate(25, 0)).toBe(0);
    expect(Number.isFinite(calculateROAS(1000, 0))).toBe(true);
  });

  it('returns zeroed summary safely for an empty campaign dataset', () => {
    const empty = computeAnalyticsSummary([]);
    expect(empty.totalSpend).toBe(0);
    expect(empty.totalRevenue).toBe(0);
    expect(empty.roas).toBe(0);
    expect(empty.cpl).toBe(0);
    expect(empty.ctrPct).toBe(0);
    expect(empty.conversionRatePct).toBe(0);
  });

  it('aggregates multi-row KPI summaries deterministically', () => {
    const summary = computeAnalyticsSummary(SAMPLE_ROWS);
    expect(summary.totalSpend).toBe(4000);
    expect(summary.totalRevenue).toBe(12000);
    expect(summary.totalImpressions).toBe(40000);
    expect(summary.totalClicks).toBe(2000);
    expect(summary.totalLeads).toBe(180);
    expect(summary.totalOrders).toBe(60);
    expect(summary.roas).toBe(3);
    expect(summary.cpl).toBe(22);
    expect(summary.ctrPct).toBe(5);
    expect(summary.conversionRatePct).toBe(3);
    expect(summary.avgRetention3sPct).toBe(50);
  });

  it('identifies Hook A as winning hook and Hook B as weak hook with accurate deltas', () => {
    const comparison = computeHookComparison(SAMPLE_ROWS);
    expect(comparison.winningHook).toBe('Hook A');
    expect(comparison.weakHook).toBe('Hook B');
    expect(comparison.hookA.avgRetention3sPct).toBe(66);
    expect(comparison.hookB.avgRetention3sPct).toBe(34);
    expect(comparison.retentionDeltaPct).toBe(32);
    expect(comparison.hookA.ctrPct).toBe(7);
    expect(comparison.hookB.ctrPct).toBe(3);
    expect(comparison.ctrDeltaPct).toBe(4);
  });
});
