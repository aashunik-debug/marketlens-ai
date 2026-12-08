import { describe, expect, it } from 'vitest';
import {
  DEFAULT_SIMULATOR_INPUTS,
  SIMULATOR_BOUNDS,
  clampFinite,
  runGrowthSimulation,
} from './simulator';

describe('simulator.ts deterministic What-If Growth & Break-Even engine', () => {
  it('returns realistic positive KPIs for default Indian SMB inputs', () => {
    const out = runGrowthSimulation(DEFAULT_SIMULATOR_INPUTS);

    expect(out.monthlyAdSpendINR).toBe(12000);
    expect(out.projectedImpressions).toBeGreaterThan(50_000);
    expect(out.projectedClicks).toBeGreaterThan(1000);
    expect(out.projectedWhatsAppLeads).toBeGreaterThan(50);
    expect(out.projectedOrders).toBeGreaterThan(15);
    expect(out.projectedRevenueINR).toBe(out.projectedOrders * 850);
    expect(out.projectedROAS).toBeGreaterThan(1);
    expect(out.projectedCPL).toBeGreaterThan(0);
    expect(out.breakEvenOrders).toBeGreaterThan(0);
  });

  it('scales projected impressions, clicks, leads, and revenue strictly upward when Hook Lift % increases', () => {
    const base = runGrowthSimulation({
      monthlyAdSpendINR: 15000,
      hookLiftPct: 0,
      averageOrderValueINR: 1200,
      profitMarginPct: 50,
    });
    const lifted = runGrowthSimulation({
      monthlyAdSpendINR: 15000,
      hookLiftPct: 40,
      averageOrderValueINR: 1200,
      profitMarginPct: 50,
    });

    expect(lifted.projectedImpressions).toBeGreaterThan(base.projectedImpressions);
    expect(lifted.projectedClicks).toBeGreaterThan(base.projectedClicks);
    expect(lifted.projectedWhatsAppLeads).toBeGreaterThan(base.projectedWhatsAppLeads);
    expect(lifted.projectedRevenueINR).toBeGreaterThan(base.projectedRevenueINR);
    expect(lifted.projectedROAS).toBeGreaterThan(base.projectedROAS);
    expect(lifted.projectedCPL).toBeLessThan(base.projectedCPL);
  });

  it('computes exact break-even orders from monthly ad spend, AOV, and gross margin', () => {
    // Spend = ₹10,000, AOV = ₹1,000, Margin = 50% -> ₹500 gross margin/order -> exactly 20 orders
    const out = runGrowthSimulation({
      monthlyAdSpendINR: 10000,
      hookLiftPct: 20,
      averageOrderValueINR: 1000,
      profitMarginPct: 50,
    });
    expect(out.breakEvenOrders).toBe(20);

    // Spend = ₹10,000, AOV = ₹750, Margin = 40% -> ₹300/order -> ceil(33.33) = 34 orders
    const outCeil = runGrowthSimulation({
      monthlyAdSpendINR: 10000,
      hookLiftPct: 20,
      averageOrderValueINR: 750,
      profitMarginPct: 40,
    });
    expect(outCeil.breakEvenOrders).toBe(34);
  });

  it('returns all-zero finite metrics when monthlyAdSpendINR is 0 (no divide-by-zero)', () => {
    const out = runGrowthSimulation({
      monthlyAdSpendINR: 0,
      hookLiftPct: 25,
      averageOrderValueINR: 850,
      profitMarginPct: 50,
    });

    expect(out.projectedImpressions).toBe(0);
    expect(out.projectedClicks).toBe(0);
    expect(out.projectedWhatsAppLeads).toBe(0);
    expect(out.projectedOrders).toBe(0);
    expect(out.projectedRevenueINR).toBe(0);
    expect(out.projectedROAS).toBe(0);
    expect(out.projectedCPL).toBe(0);
    expect(out.breakEvenOrders).toBe(0);
    expect(out.isProfitable).toBe(false);
  });

  it('handles negative monthly ad spend cleanly by clamping to 0 without NaN or Infinity', () => {
    const out = runGrowthSimulation({
      monthlyAdSpendINR: -5000,
      hookLiftPct: -30,
      averageOrderValueINR: -999,
      profitMarginPct: -20,
    });

    expect(out.monthlyAdSpendINR).toBe(0);
    expect(out.hookLiftPct).toBe(0);
    expect(out.averageOrderValueINR).toBe(0);
    expect(out.profitMarginPct).toBe(0);
    expect(Number.isFinite(out.projectedROAS)).toBe(true);
    expect(Number.isFinite(out.projectedCPL)).toBe(true);
    expect(Number.isFinite(out.netProfitINR)).toBe(true);
  });

  it('safely handles NaN and Infinity inputs without leaking NaN/Infinity into outputs', () => {
    const out = runGrowthSimulation({
      monthlyAdSpendINR: Number.NaN,
      hookLiftPct: Number.POSITIVE_INFINITY,
      averageOrderValueINR: Number.NEGATIVE_INFINITY,
      profitMarginPct: Number.NaN,
    });

    Object.values(out).forEach((val) => {
      if (typeof val === 'number') {
        expect(Number.isFinite(val)).toBe(true);
      }
    });
    expect(out.projectedRevenueINR).toBe(0);
    expect(out.breakEvenOrders).toBe(0);
  });

  it('returns 0 breakEvenOrders and unprofitable status when AOV or profitMarginPct is 0', () => {
    const zeroAov = runGrowthSimulation({
      monthlyAdSpendINR: 8000,
      hookLiftPct: 20,
      averageOrderValueINR: 0,
      profitMarginPct: 50,
    });
    expect(zeroAov.breakEvenOrders).toBe(0);
    expect(zeroAov.projectedRevenueINR).toBe(0);
    expect(zeroAov.netProfitINR).toBe(-8000);
    expect(zeroAov.isProfitable).toBe(false);

    const zeroMargin = runGrowthSimulation({
      monthlyAdSpendINR: 8000,
      hookLiftPct: 20,
      averageOrderValueINR: 1000,
      profitMarginPct: 0,
    });
    expect(zeroMargin.breakEvenOrders).toBe(0);
    expect(zeroMargin.grossProfitINR).toBe(0);
    expect(zeroMargin.netProfitINR).toBe(-8000);
    expect(zeroMargin.isProfitable).toBe(false);
  });

  it('marks isProfitable=false when gross margin cannot cover monthly ad spend', () => {
    const out = runGrowthSimulation({
      monthlyAdSpendINR: 10000,
      hookLiftPct: 0,
      averageOrderValueINR: 150,
      profitMarginPct: 12,
    });

    expect(out.grossProfitINR).toBeLessThan(out.monthlyAdSpendINR);
    expect(out.netProfitINR).toBeLessThan(0);
    expect(out.isProfitable).toBe(false);
  });

  it('marks isProfitable=true when high-ticket AOV & margin comfortably beat ad spend', () => {
    const out = runGrowthSimulation({
      monthlyAdSpendINR: 12000,
      hookLiftPct: 30,
      averageOrderValueINR: 2400,
      profitMarginPct: 60,
    });

    expect(out.grossProfitINR).toBeGreaterThan(out.monthlyAdSpendINR);
    expect(out.netProfitINR).toBeGreaterThan(0);
    expect(out.isProfitable).toBe(true);
    expect(out.projectedOrders).toBeGreaterThanOrEqual(out.breakEvenOrders);
  });

  it('incorporates live Analytics baseline funnel rates when provided', () => {
    const strongBaseline = runGrowthSimulation(
      {
        monthlyAdSpendINR: 10000,
        hookLiftPct: 10,
        averageOrderValueINR: 1000,
        profitMarginPct: 50,
      },
      {
        totalSpend: 10000,
        totalImpressions: 120_000,
        ctrPct: 10,
        clickToLeadPct: 20,
        leadToOrderPct: 45,
      }
    );

    const weakBaseline = runGrowthSimulation(
      {
        monthlyAdSpendINR: 10000,
        hookLiftPct: 10,
        averageOrderValueINR: 1000,
        profitMarginPct: 50,
      },
      {
        totalSpend: 10000,
        totalImpressions: 40_000,
        ctrPct: 2,
        clickToLeadPct: 5,
        leadToOrderPct: 15,
      }
    );

    expect(strongBaseline.projectedOrders).toBeGreaterThan(weakBaseline.projectedOrders);
    expect(strongBaseline.projectedROAS).toBeGreaterThan(weakBaseline.projectedROAS);
    expect(strongBaseline.projectedCPL).toBeLessThan(weakBaseline.projectedCPL);
  });

  it('ignores malformed baseline KPI values and falls back cleanly to safe SMB rates', () => {
    const fallbackOut = runGrowthSimulation(DEFAULT_SIMULATOR_INPUTS);
    const badBaselineOut = runGrowthSimulation(DEFAULT_SIMULATOR_INPUTS, {
      totalSpend: 0,
      totalImpressions: Number.NaN,
      ctrPct: -5,
      clickToLeadPct: Number.POSITIVE_INFINITY,
      leadToOrderPct: 0,
    });

    expect(badBaselineOut).toEqual(fallbackOut);
  });

  it('clamps extreme out-of-range inputs with clampFinite() and exposes valid slider bounds', () => {
    expect(clampFinite(999, 0, 100, 50)).toBe(100);
    expect(clampFinite(-10, 0, 100, 50)).toBe(0);
    expect(clampFinite(Number.NaN, 0, 100, 50)).toBe(50);
    expect(clampFinite(Number.POSITIVE_INFINITY, 0, 100, 50)).toBe(50);

    expect(SIMULATOR_BOUNDS.spendMin).toBeLessThan(SIMULATOR_BOUNDS.spendMax);
    expect(SIMULATOR_BOUNDS.liftMin).toBe(0);
    expect(SIMULATOR_BOUNDS.liftMax).toBe(60);
    expect(SIMULATOR_BOUNDS.marginMin).toBeLessThan(SIMULATOR_BOUNDS.marginMax);
  });

  it('caps effective CTR at 25% even under extreme baseline CTR + max hook lift', () => {
    const out = runGrowthSimulation(
      {
        monthlyAdSpendINR: 10000,
        hookLiftPct: 100,
        averageOrderValueINR: 1000,
        profitMarginPct: 50,
      },
      {
        totalSpend: 10000,
        totalImpressions: 100_000,
        ctrPct: 15,
        clickToLeadPct: 15,
        leadToOrderPct: 35,
      }
    );

    expect(out.projectedClicks).toBeLessThanOrEqual(
      Math.ceil(out.projectedImpressions * 0.25) + 1
    );
  });
});
