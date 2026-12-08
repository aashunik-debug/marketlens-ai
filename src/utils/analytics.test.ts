import { describe, expect, it } from 'vitest';
import type { CampaignResultRow } from '../types';
import {
  calculateCPL,
  calculateCTR,
  calculateConversionRate,
  calculateROAS,
  computeAnalyticsSummary,
  computeDailySpendRevenue,
  computeFunnelStages,
  computeHookComparison,
  formatINR,
  formatIndianNumber,
  normalizeHex,
  parseCampaignCsv,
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

describe('analytics.ts deterministic KPI math, funnel, Hook A/B & CSV engine', () => {
  it('computes ROAS, CPL/CAC, CTR, and Conversion Rate accurately', () => {
    expect(calculateROAS(12000, 4000)).toBe(3);
    expect(calculateCPL(4000, 180)).toBe(22);
    expect(calculateCTR(2000, 40000)).toBe(5);
    expect(calculateConversionRate(60, 2000)).toBe(3);
  });

  it('safely returns 0 instead of NaN or Infinity on divide-by-zero and negative/invalid inputs', () => {
    expect(safeDivide(100, 0)).toBe(0);
    expect(safeDivide(100, -5)).toBe(0);
    expect(safeDivide(Number.NaN, 10)).toBe(0);
    expect(safeDivide(100, Number.POSITIVE_INFINITY)).toBe(0);
    expect(calculateROAS(5000, 0)).toBe(0);
    expect(calculateCPL(5000, 0)).toBe(0);
    expect(calculateCTR(100, 0)).toBe(0);
    expect(calculateConversionRate(25, 0)).toBe(0);
    expect(Number.isFinite(calculateROAS(1000, -25))).toBe(true);
  });

  it('returns a safe zeroed summary for an empty campaign dataset', () => {
    const empty = computeAnalyticsSummary([]);
    expect(empty.totalSpend).toBe(0);
    expect(empty.totalRevenue).toBe(0);
    expect(empty.roas).toBe(0);
    expect(empty.cpl).toBe(0);
    expect(empty.ctrPct).toBe(0);
    expect(empty.conversionRatePct).toBe(0);
    expect(empty.worstDropOffStage).toBe('No Data Yet');
  });

  it('aggregates multi-row KPI summaries deterministically with impression-weighted retention', () => {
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

  it('clamps negative, NaN, and over-100% row values safely during summary aggregation', () => {
    const dirtyRows: CampaignResultRow[] = [
      {
        id: 'dirty-1',
        date: '2026-07-02',
        hookVariant: 'Hook A',
        spend: -500,
        impressions: 1000,
        retention3sPct: 140,
        clicks: Number.NaN,
        leads: -10,
        orders: 0,
        revenue: Number.POSITIVE_INFINITY,
      },
    ];
    const summary = computeAnalyticsSummary(dirtyRows);
    expect(summary.totalSpend).toBe(0);
    expect(summary.totalRevenue).toBe(0);
    expect(summary.totalClicks).toBe(0);
    expect(summary.totalLeads).toBe(0);
    expect(summary.avgRetention3sPct).toBe(100);
    expect(Number.isFinite(summary.roas)).toBe(true);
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

  it('identifies Hook B as winner when Hook B outperforms Hook A', () => {
    const reversed: CampaignResultRow[] = [
      { ...SAMPLE_ROWS[0], hookVariant: 'Hook B' },
      { ...SAMPLE_ROWS[1], hookVariant: 'Hook A' },
    ];
    const comparison = computeHookComparison(reversed);
    expect(comparison.winningHook).toBe('Hook B');
    expect(comparison.weakHook).toBe('Hook A');
  });

  it('detects Hook A vs Hook B ties and single-variant datasets cleanly', () => {
    const tied: CampaignResultRow[] = [
      { ...SAMPLE_ROWS[0], id: 't1', hookVariant: 'Hook A' },
      { ...SAMPLE_ROWS[0], id: 't2', hookVariant: 'Hook B' },
    ];
    expect(computeHookComparison(tied).winningHook).toBe('Tie');

    const onlyA = computeHookComparison([SAMPLE_ROWS[0]]);
    expect(onlyA.winningHook).toBe('Hook A');
    expect(onlyA.weakHook).toBe('Hook B');

    const emptyComp = computeHookComparison([]);
    expect(emptyComp.winningHook).toBe('Tie');
    expect(emptyComp.weakHook).toBeNull();
  });

  it('builds 4 ordered conversion funnel stages with accurate drop-off percentages', () => {
    const summary = computeAnalyticsSummary(SAMPLE_ROWS);
    const stages = computeFunnelStages(summary);
    expect(stages).toHaveLength(4);
    expect(stages[0].shortLabel).toBe('Impressions');
    expect(stages[0].dropOffFromPrevPct).toBe(0);
    expect(stages[1].shortLabel).toBe('Link Clicks');
    expect(stages[1].dropOffFromPrevPct).toBe(95);
    expect(stages[2].shortLabel).toBe('WA Leads');
    expect(stages[3].shortLabel).toBe('Orders');
    expect(stages[3].count).toBe(60);
  });

  it('aggregates daily spend, revenue, leads, orders, and ROAS chronologically', () => {
    const multiDay: CampaignResultRow[] = [
      { ...SAMPLE_ROWS[0], date: '2026-07-03', spend: 1000, revenue: 4000 },
      { ...SAMPLE_ROWS[0], date: '2026-07-01', spend: 1500, revenue: 3000 },
      { ...SAMPLE_ROWS[1], date: '2026-07-01', spend: 500, revenue: 1000 },
    ];
    const daily = computeDailySpendRevenue(multiDay);
    expect(daily).toHaveLength(2);
    expect(daily[0].date).toBe('2026-07-01');
    expect(daily[0].spend).toBe(2000);
    expect(daily[0].revenue).toBe(4000);
    expect(daily[0].roas).toBe(2);
    expect(daily[1].date).toBe('2026-07-03');
    expect(daily[1].roas).toBe(4);
  });

  it('parses valid CSV with BOM prefix and quoted comma-formatted numbers', () => {
    const csv = [
      '\uFEFFDate,Hook Variant,Spend,Impressions,3-Sec Retention %,Reel Link Clicks,WhatsApp Leads,Completed Orders,Revenue',
      '"2026-07-05","Hook A","1,800","15,000","64.5","1,050","115","38","8,400"',
    ].join('\n');
    const parsed = parseCampaignCsv(csv);
    expect(parsed.ok).toBe(true);
    expect(parsed.rows).toHaveLength(1);
    expect(parsed.rows[0].spend).toBe(1800);
    expect(parsed.rows[0].impressions).toBe(15000);
    expect(parsed.rows[0].revenue).toBe(8400);
    expect(parsed.rows[0].retention3sPct).toBe(64.5);
  });

  it('rejects empty CSV, missing headers, malformed row lengths, and negative spend rows', () => {
    expect(parseCampaignCsv('').ok).toBe(false);
    expect(parseCampaignCsv('Date,Hook Variant,Spend\n2026-07-01,Hook A,500').ok).toBe(false);

    const shortRowCsv = [
      'Date,Hook Variant,Spend,Impressions,3-Sec Retention %,Reel Link Clicks,WhatsApp Leads,Completed Orders,Revenue',
      '2026-07-01,Hook A,1200',
    ].join('\n');
    const shortRes = parseCampaignCsv(shortRowCsv);
    expect(shortRes.ok).toBe(false);
    expect(shortRes.errors[0]).toContain('Malformed CSV row');

    const negCsv = [
      'Date,Hook Variant,Spend,Impressions,3-Sec Retention %,Reel Link Clicks,WhatsApp Leads,Completed Orders,Revenue',
      '2026-07-01,Hook B,-100,10000,45,300,30,10,2000',
    ].join('\n');
    const negRes = parseCampaignCsv(negCsv);
    expect(negRes.ok).toBe(false);
    expect(negRes.errors[0]).toContain('cannot be negative');
  });

  it('sanitizes formula-injection prefixes (=, +, -, @) inside CSV text cells', () => {
    const formulaCsv = [
      'Date,Hook Variant,Spend,Impressions,3-Sec Retention %,Reel Link Clicks,WhatsApp Leads,Completed Orders,Revenue',
      '=2026-07-06,@Hook A,1500,12000,65,800,85,28,7200',
      '+2026-07-07,-Hook B,1200,10000,38,340,25,8,2100',
    ].join('\n');
    const res = parseCampaignCsv(formulaCsv);
    expect(res.ok).toBe(true);
    expect(res.rows[0].date).toBe('2026-07-06');
    expect(res.rows[0].hookVariant).toBe('Hook A');
    expect(res.rows[1].date).toBe('2026-07-07');
    expect(res.rows[1].hookVariant).toBe('Hook B');
  });

  it('formats Indian INR currency, Indian lakh grouping, and 6-digit hex colors cleanly', () => {
    expect(formatINR(184300)).toContain('1,84,300');
    expect(formatINR(-200)).toContain('0');
    expect(formatIndianNumber(142000)).toBe('1,42,000');
    expect(normalizeHex('4f46e5')).toBe('#4F46E5');
    expect(normalizeHex('not-a-hex', '#10B981')).toBe('#10B981');
  });
});
