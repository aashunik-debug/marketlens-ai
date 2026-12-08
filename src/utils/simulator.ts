import type { AnalyticsKpiSummary } from '../types';
import { safeDivide } from './analytics';

export interface SimulatorInputs {
  monthlyAdSpendINR: number;
  hookLiftPct: number;
  averageOrderValueINR: number;
  profitMarginPct: number;
}

export interface SimulatorOutputs {
  monthlyAdSpendINR: number;
  hookLiftPct: number;
  averageOrderValueINR: number;
  profitMarginPct: number;
  projectedImpressions: number;
  projectedClicks: number;
  projectedWhatsAppLeads: number;
  projectedOrders: number;
  projectedRevenueINR: number;
  projectedROAS: number;
  projectedCPL: number;
  grossProfitINR: number;
  netProfitINR: number;
  breakEvenOrders: number;
  isProfitable: boolean;
}

export const SIMULATOR_BOUNDS = {
  spendMin: 2000,
  spendMax: 50000,
  spendStep: 1000,
  liftMin: 0,
  liftMax: 60,
  liftStep: 5,
  aovMin: 150,
  aovMax: 15000,
  aovStep: 50,
  marginMin: 10,
  marginMax: 85,
  marginStep: 1,
} as const;

export const DEFAULT_SIMULATOR_INPUTS: SimulatorInputs = {
  monthlyAdSpendINR: 12000,
  hookLiftPct: 25,
  averageOrderValueINR: 850,
  profitMarginPct: 48,
};

/**
 * Clamps an arbitrary numeric value safely into `[min, max]`, returning `fallback` for `NaN`/`Infinity`.
 */
export function clampFinite(
  value: number,
  min: number,
  max: number,
  fallback: number
): number {
  if (!Number.isFinite(value)) return fallback;
  return Math.min(max, Math.max(min, value));
}

/**
 * Computes deterministic "What-If Growth & Break-Even" projections from monthly ad spend,
 * hook CTR/retention lift, AOV, and profit margin—strictly guarded against division-by-zero,
 * negative inputs, `NaN`, and `Infinity`.
 */
export function runGrowthSimulation(
  rawInputs: SimulatorInputs,
  baseline?: Partial<AnalyticsKpiSummary>
): SimulatorOutputs {
  const monthlyAdSpendINR = clampFinite(
    rawInputs.monthlyAdSpendINR,
    0,
    500_000,
    0
  );
  const hookLiftPct = clampFinite(rawInputs.hookLiftPct, 0, 100, 0);
  const averageOrderValueINR = clampFinite(
    rawInputs.averageOrderValueINR,
    0,
    250_000,
    0
  );
  const profitMarginPct = clampFinite(rawInputs.profitMarginPct, 0, 100, 0);

  // Derive realistic hyperlocal baseline funnel rates from current analytics (or Indian SMB defaults)
  const baseImpressionsPerRupee =
    baseline &&
    Number.isFinite(baseline.totalImpressions) &&
    Number.isFinite(baseline.totalSpend) &&
    (baseline.totalSpend ?? 0) > 0 &&
    (baseline.totalImpressions ?? 0) > 0
      ? clampFinite(
          safeDivide(baseline.totalImpressions ?? 0, baseline.totalSpend ?? 0),
          3.5,
          14,
          7.4
        )
      : 7.4;

  const baseCtrFraction =
    baseline && Number.isFinite(baseline.ctrPct) && (baseline.ctrPct ?? 0) > 0
      ? clampFinite((baseline.ctrPct ?? 0) / 100, 0.015, 0.15, 0.052)
      : 0.052;

  const baseClickToLeadFraction =
    baseline &&
    Number.isFinite(baseline.clickToLeadPct) &&
    (baseline.clickToLeadPct ?? 0) > 0
      ? clampFinite((baseline.clickToLeadPct ?? 0) / 100, 0.04, 0.35, 0.098)
      : 0.098;

  const baseLeadToOrderFraction =
    baseline &&
    Number.isFinite(baseline.leadToOrderPct) &&
    (baseline.leadToOrderPct ?? 0) > 0
      ? clampFinite((baseline.leadToOrderPct ?? 0) / 100, 0.08, 0.65, 0.31)
      : 0.31;

  if (monthlyAdSpendINR <= 0) {
    return {
      monthlyAdSpendINR: 0,
      hookLiftPct,
      averageOrderValueINR,
      profitMarginPct,
      projectedImpressions: 0,
      projectedClicks: 0,
      projectedWhatsAppLeads: 0,
      projectedOrders: 0,
      projectedRevenueINR: 0,
      projectedROAS: 0,
      projectedCPL: 0,
      grossProfitINR: 0,
      netProfitINR: 0,
      breakEvenOrders: 0,
      isProfitable: false,
    };
  }

  const liftMultiplier = 1 + hookLiftPct / 100;
  // Stronger 0–3s hook boosts both CTR directly and impression delivery efficiency slightly
  const deliveryBoost = 1 + (hookLiftPct / 100) * 0.2;
  const effectiveCtr = Math.min(0.25, baseCtrFraction * liftMultiplier);

  const projectedImpressions = Math.round(
    monthlyAdSpendINR * baseImpressionsPerRupee * deliveryBoost
  );
  const projectedClicks = Math.round(projectedImpressions * effectiveCtr);
  const projectedWhatsAppLeads = Math.round(
    projectedClicks * baseClickToLeadFraction
  );
  const projectedOrders = Math.round(
    projectedWhatsAppLeads * baseLeadToOrderFraction
  );

  const projectedRevenueINR = Math.round(projectedOrders * averageOrderValueINR);
  const projectedROAS = Number(
    safeDivide(projectedRevenueINR, monthlyAdSpendINR).toFixed(2)
  );
  const projectedCPL = Math.round(
    safeDivide(monthlyAdSpendINR, projectedWhatsAppLeads)
  );

  const grossProfitINR = Math.round(
    projectedRevenueINR * (profitMarginPct / 100)
  );
  const netProfitINR = Math.round(grossProfitINR - monthlyAdSpendINR);

  const grossMarginPerOrder = averageOrderValueINR * (profitMarginPct / 100);
  const breakEvenOrders =
    grossMarginPerOrder > 0
      ? Math.ceil(safeDivide(monthlyAdSpendINR, grossMarginPerOrder))
      : 0;

  return {
    monthlyAdSpendINR: Math.round(monthlyAdSpendINR),
    hookLiftPct: Math.round(hookLiftPct),
    averageOrderValueINR: Math.round(averageOrderValueINR),
    profitMarginPct: Math.round(profitMarginPct),
    projectedImpressions,
    projectedClicks,
    projectedWhatsAppLeads,
    projectedOrders,
    projectedRevenueINR,
    projectedROAS,
    projectedCPL,
    grossProfitINR,
    netProfitINR,
    breakEvenOrders,
    isProfitable: netProfitINR > 0,
  };
}
