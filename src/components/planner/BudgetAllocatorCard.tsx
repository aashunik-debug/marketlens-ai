import { memo } from 'react';
import { IndianRupee, RotateCcw, TrendingUp } from 'lucide-react';
import type {
  BudgetAllocationResult,
  BudgetBucketKey,
  CampaignObjective,
} from '../../types';
import { formatINR, formatIndianNumber } from '../../utils/analytics';

interface BudgetAllocatorCardProps {
  allocation: BudgetAllocationResult;
  objective: CampaignObjective;
  budgetInput: string;
  budgetError: string | null;
  onBudgetInputChange: (rawVal: string) => void;
  onSliderChange: (key: BudgetBucketKey, nextPct: number) => void;
  onResetSmartSplit: () => void;
}

export const BudgetAllocatorCard = memo(function BudgetAllocatorCard({
  allocation,
  objective,
  budgetInput,
  budgetError,
  onBudgetInputChange,
  onSliderChange,
  onResetSmartSplit,
}: BudgetAllocatorCardProps) {
  return (
    <aside className="col-span-12 xl:col-span-4 xl:sticky xl:top-20 flex flex-col gap-4">
      <div className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-2xl p-5 sm:p-6 flex flex-col gap-5">
        <div className="flex items-start justify-between gap-2 pb-4 border-b border-[#E2E8F0]">
          <div>
            <h2 className="text-[16px] font-semibold text-[#0F172A] tracking-[-0.1px]">
              ₹ Budget Allocator
            </h2>
            <p className="text-[12px] text-[#475569] mt-0.5">
              Auto-normalized 100% split with live SMB projections
            </p>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-[#ECFDF5] text-[#065F46] font-mono text-[11px] font-semibold tabular-nums shrink-0">
            {allocation.totalPercent}% Split
          </span>
        </div>

        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="planner-monthly-budget"
              className="text-[12px] font-semibold text-[#0F172A]"
            >
              Monthly Marketing Budget (₹)
            </label>
            <button
              type="button"
              onClick={onResetSmartSplit}
              className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#4F46E5] hover:underline cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Smart Split</span>
            </button>
          </div>
          <div className="relative">
            <IndianRupee className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              id="planner-monthly-budget"
              type="number"
              min={500}
              step={500}
              value={budgetInput}
              onChange={(e) => onBudgetInputChange(e.target.value)}
              className="w-full pl-9 pr-3.5 py-2.5 rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] text-[15px] font-mono font-semibold tabular-nums text-[#0F172A] focus:outline-none focus:border-[#4F46E5] focus:ring-2 focus:ring-[#4F46E5]/15"
            />
          </div>
          {budgetError && (
            <p
              role="alert"
              aria-live="polite"
              className="text-[11px] font-medium text-[#DC2626]"
            >
              {budgetError}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-4">
          {allocation.buckets.map((bucket) => (
            <div
              key={bucket.key}
              className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex flex-col gap-2"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-[13px] font-semibold text-[#0F172A]">
                    {bucket.label}
                  </p>
                  <p className="text-[11px] text-[#64748B] leading-snug">
                    {bucket.description}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-[13px] font-mono font-semibold text-[#0F172A] tabular-nums">
                    {formatINR(bucket.amountINR)}
                  </p>
                  <p className="text-[11px] font-mono font-semibold text-[#4F46E5] tabular-nums">
                    {bucket.percent}%
                  </p>
                </div>
              </div>

              <input
                type="range"
                aria-label={`${bucket.label} percentage`}
                min={0}
                max={100}
                step={1}
                value={bucket.percent}
                onChange={(e) =>
                  onSliderChange(bucket.key, Number(e.target.value))
                }
                className="w-full accent-[#4F46E5] h-1.5 cursor-pointer"
              />

              <div className="flex items-center justify-between text-[11px] font-mono text-[#64748B] tabular-nums">
                <span>Reach ~{formatIndianNumber(bucket.estimatedReach)}</span>
                <span>Clicks ~{formatIndianNumber(bucket.estimatedClicks)}</span>
                <span className="text-[#047857] font-semibold">
                  Leads ~{formatIndianNumber(bucket.estimatedLeads)}
                </span>
              </div>
            </div>
          ))}
        </div>

        <div className="pt-4 border-t border-[#E2E8F0] flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <TrendingUp className="w-4 h-4 text-[#10B981]" />
              <span className="text-[13px] font-semibold text-[#0F172A]">
                Projected 30-Day Outcome
              </span>
            </div>
            <span className="text-[11px] font-mono text-[#64748B] tabular-nums">
              {objective}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
              <p className="text-[11px] font-semibold text-[#64748B]">
                Est. Reach
              </p>
              <p className="text-[18px] font-bold font-mono text-[#0F172A] tabular-nums mt-0.5">
                {formatIndianNumber(allocation.totalEstimatedReach)}
              </p>
            </div>
            <div className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
              <p className="text-[11px] font-semibold text-[#64748B]">
                Est. Clicks
              </p>
              <p className="text-[18px] font-bold font-mono text-[#0F172A] tabular-nums mt-0.5">
                {formatIndianNumber(allocation.totalEstimatedClicks)}
              </p>
            </div>
            <div className="p-3 rounded-xl bg-[#ECFDF5] border border-[#10B981]/25">
              <p className="text-[11px] font-semibold text-[#065F46]">
                Est. Leads
              </p>
              <p className="text-[18px] font-bold font-mono text-[#065F46] tabular-nums mt-0.5">
                {formatIndianNumber(allocation.totalEstimatedLeads)}
              </p>
            </div>
            <div className="p-3 rounded-xl bg-[#EEF2FF] border border-[#4F46E5]/20">
              <p className="text-[11px] font-semibold text-[#4F46E5]">
                Est. CPL
              </p>
              <p className="text-[18px] font-bold font-mono text-[#1E1B4B] tabular-nums mt-0.5">
                {formatINR(allocation.estimatedCPL)}
              </p>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
});
