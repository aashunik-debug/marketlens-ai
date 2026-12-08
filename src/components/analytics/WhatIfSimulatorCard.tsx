import { memo, useEffect, useMemo, useState } from 'react';
import { Calculator, RotateCcw } from 'lucide-react';
import type { AnalyticsKpiSummary, BusinessProfile } from '../../types';
import { findDemoPreset } from '../../data/demoPresets';
import { formatINR, formatIndianNumber } from '../../utils/analytics';
import {
  SIMULATOR_BOUNDS,
  clampFinite,
  runGrowthSimulation,
} from '../../utils/simulator';

interface WhatIfSimulatorCardProps {
  profile: BusinessProfile;
  summary: AnalyticsKpiSummary;
}

function getDefaultInputsForProfile(profile: BusinessProfile) {
  const matched = findDemoPreset(profile.id) ?? findDemoPreset(profile.businessName);
  const spend = clampFinite(
    profile.monthlyBudget || 12000,
    SIMULATOR_BOUNDS.spendMin,
    SIMULATOR_BOUNDS.spendMax,
    12000
  );
  return {
    monthlyAdSpendINR: Math.round(spend / 1000) * 1000,
    hookLiftPct: 25,
    averageOrderValueINR: matched?.defaultAovINR ?? 850,
    profitMarginPct: matched?.defaultProfitMarginPct ?? 48,
  };
}

export const WhatIfSimulatorCard = memo(function WhatIfSimulatorCard({
  profile,
  summary,
}: WhatIfSimulatorCardProps) {
  const [inputs, setInputs] = useState(() => getDefaultInputsForProfile(profile));

  useEffect(() => {
    setInputs(getDefaultInputsForProfile(profile));
  }, [profile.id, profile.businessName, profile.monthlyBudget]);

  const result = useMemo(
    () => runGrowthSimulation(inputs, summary),
    [inputs, summary]
  );

  const handleReset = () => {
    setInputs(getDefaultInputsForProfile(profile));
  };

  return (
    <section
      aria-label="What-If Growth and Break-Even Simulator"
      className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-2xl p-6 flex flex-col gap-5"
    >
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#EEF2FF] text-[#4F46E5] flex items-center justify-center shrink-0">
            <Calculator className="w-5 h-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-[16px] font-semibold text-[#0F172A] tracking-[-0.1px]">
                What-If Growth &amp; Break-Even Simulator
              </h2>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                  result.isProfitable
                    ? 'bg-[#ECFDF5] text-[#065F46]'
                    : 'bg-[#FFFBEB] text-[#92400E]'
                }`}
              >
                {result.isProfitable ? 'Net Profitable' : 'Below Break-Even'}
              </span>
            </div>
            <p className="text-[13px] text-[#475569] mt-0.5">
              Model monthly ₹ ad spend, 0–3s hook lift, AOV, and margin to forecast net profit &amp; break-even orders.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] hover:bg-[#F8FAFC] text-[12px] font-semibold text-[#475569] hover:text-[#0F172A] transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset Baseline</span>
        </button>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* 4 Interactive Sliders */}
        <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="sim-spend"
                className="text-[12px] font-semibold text-[#0F172A]"
              >
                Monthly Ad Spend
              </label>
              <span className="font-mono text-[13px] font-bold text-[#4F46E5] tabular-nums">
                {formatINR(inputs.monthlyAdSpendINR)}
              </span>
            </div>
            <input
              id="sim-spend"
              type="range"
              min={SIMULATOR_BOUNDS.spendMin}
              max={SIMULATOR_BOUNDS.spendMax}
              step={SIMULATOR_BOUNDS.spendStep}
              value={inputs.monthlyAdSpendINR}
              onChange={(e) =>
                setInputs((prev) => ({
                  ...prev,
                  monthlyAdSpendINR: Number(e.target.value),
                }))
              }
              className="w-full accent-[#4F46E5] h-1.5 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] font-mono text-[#64748B]">
              <span>₹2,000</span>
              <span>₹50,000</span>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="sim-lift"
                className="text-[12px] font-semibold text-[#0F172A]"
              >
                Hook CTR / Retention Lift
              </label>
              <span className="font-mono text-[13px] font-bold text-[#047857] tabular-nums">
                +{inputs.hookLiftPct}%
              </span>
            </div>
            <input
              id="sim-lift"
              type="range"
              min={SIMULATOR_BOUNDS.liftMin}
              max={SIMULATOR_BOUNDS.liftMax}
              step={SIMULATOR_BOUNDS.liftStep}
              value={inputs.hookLiftPct}
              onChange={(e) =>
                setInputs((prev) => ({
                  ...prev,
                  hookLiftPct: Number(e.target.value),
                }))
              }
              className="w-full accent-[#10B981] h-1.5 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] font-mono text-[#64748B]">
              <span>+0%</span>
              <span>+60%</span>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="sim-aov"
                className="text-[12px] font-semibold text-[#0F172A]"
              >
                Average Order Value
              </label>
              <span className="font-mono text-[13px] font-bold text-[#0F172A] tabular-nums">
                {formatINR(inputs.averageOrderValueINR)}
              </span>
            </div>
            <input
              id="sim-aov"
              type="range"
              min={SIMULATOR_BOUNDS.aovMin}
              max={SIMULATOR_BOUNDS.aovMax}
              step={SIMULATOR_BOUNDS.aovStep}
              value={inputs.averageOrderValueINR}
              onChange={(e) =>
                setInputs((prev) => ({
                  ...prev,
                  averageOrderValueINR: Number(e.target.value),
                }))
              }
              className="w-full accent-[#4F46E5] h-1.5 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] font-mono text-[#64748B]">
              <span>₹150</span>
              <span>₹15,000</span>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="sim-margin"
                className="text-[12px] font-semibold text-[#0F172A]"
              >
                Profit Margin %
              </label>
              <span className="font-mono text-[13px] font-bold text-[#0F172A] tabular-nums">
                {inputs.profitMarginPct}%
              </span>
            </div>
            <input
              id="sim-margin"
              type="range"
              min={SIMULATOR_BOUNDS.marginMin}
              max={SIMULATOR_BOUNDS.marginMax}
              step={SIMULATOR_BOUNDS.marginStep}
              value={inputs.profitMarginPct}
              onChange={(e) =>
                setInputs((prev) => ({
                  ...prev,
                  profitMarginPct: Number(e.target.value),
                }))
              }
              className="w-full accent-[#4F46E5] h-1.5 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] font-mono text-[#64748B]">
              <span>10%</span>
              <span>85%</span>
            </div>
          </div>
        </div>

        {/* Deterministic Output Metrics Grid */}
        <div className="lg:col-span-6 grid grid-cols-2 sm:grid-cols-3 gap-3">
          <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
            <p className="text-[11px] font-semibold text-[#64748B]">
              Projected Impressions
            </p>
            <p className="text-[18px] font-bold font-mono text-[#0F172A] tabular-nums mt-1">
              {formatIndianNumber(result.projectedImpressions)}
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
            <p className="text-[11px] font-semibold text-[#64748B]">
              WhatsApp Leads
            </p>
            <p className="text-[18px] font-bold font-mono text-[#0F172A] tabular-nums mt-1">
              {formatIndianNumber(result.projectedWhatsAppLeads)}
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
            <p className="text-[11px] font-semibold text-[#64748B]">
              Completed Orders
            </p>
            <p className="text-[18px] font-bold font-mono text-[#0F172A] tabular-nums mt-1">
              {formatIndianNumber(result.projectedOrders)}
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-[#EEF2FF]/70 border border-[#4F46E5]/20">
            <p className="text-[11px] font-semibold text-[#4F46E5]">
              Projected Revenue / ROAS
            </p>
            <p className="text-[18px] font-bold font-mono text-[#1E1B4B] tabular-nums mt-1">
              {formatINR(result.projectedRevenueINR)}
            </p>
            <p className="text-[11px] font-mono font-semibold text-[#4F46E5] tabular-nums">
              {result.projectedROAS.toFixed(2)}x ROAS · {formatINR(result.projectedCPL)} CPL
            </p>
          </div>

          <div
            className={`p-3.5 rounded-xl border ${
              result.isProfitable
                ? 'bg-[#ECFDF5] border-[#10B981]/30'
                : 'bg-[#FFFBEB] border-[#F59E0B]/35'
            }`}
          >
            <p
              className={`text-[11px] font-semibold ${
                result.isProfitable ? 'text-[#065F46]' : 'text-[#92400E]'
              }`}
            >
              Projected Net Profit
            </p>
            <p
              className={`text-[18px] font-bold font-mono tabular-nums mt-1 ${
                result.isProfitable ? 'text-[#065F46]' : 'text-[#92400E]'
              }`}
            >
              {result.netProfitINR < 0 ? '-' : '+'}
              {formatINR(Math.abs(result.netProfitINR))}
            </p>
            <p className="text-[11px] text-[#475569] tabular-nums">
              After {formatINR(result.monthlyAdSpendINR)} spend
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
            <p className="text-[11px] font-semibold text-[#64748B]">
              Break-Even Orders
            </p>
            <p className="text-[18px] font-bold font-mono text-[#0F172A] tabular-nums mt-1">
              {formatIndianNumber(result.breakEvenOrders)}
            </p>
            <p className="text-[11px] text-[#64748B] tabular-nums">
              {result.projectedOrders >= result.breakEvenOrders
                ? `+${formatIndianNumber(result.projectedOrders - result.breakEvenOrders)} above target`
                : `${formatIndianNumber(result.breakEvenOrders - result.projectedOrders)} orders short`}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
});
