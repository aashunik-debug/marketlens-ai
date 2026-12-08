import { memo } from 'react';
import { CreditCard } from 'lucide-react';
import type { AnalyticsKpiSummary } from '../../types';
import { formatINR, formatIndianNumber } from '../../utils/analytics';

interface AnalyticsKpiGridProps {
  summary: AnalyticsKpiSummary;
  dayCount: number;
}

export const AnalyticsKpiGrid = memo(function AnalyticsKpiGrid({
  summary,
  dayCount,
}: AnalyticsKpiGridProps) {
  const isRoasPositive = summary.roas >= 2.0;

  return (
    <section
      aria-label="Key performance metrics"
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch"
    >
      <article className="h-full bg-[#FFFFFF] border border-[#E2E8F0] rounded-2xl p-5 flex flex-col justify-between gap-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-[14px] font-semibold text-[#475569]">
            Total Spend
          </h2>
          <CreditCard className="w-4 h-4 text-[#64748B]" />
        </div>
        <div className="flex flex-col gap-0.5">
          <p className="text-[24px] font-bold text-[#0F172A] tabular-nums tracking-[-0.3px]">
            {formatINR(summary.totalSpend)}
          </p>
          <span className="text-[13px] text-[#475569] tabular-nums">
            {dayCount} campaign day{dayCount === 1 ? '' : 's'} ·{' '}
            {formatIndianNumber(summary.totalImpressions)} impr.
          </span>
        </div>
      </article>

      <article className="h-full bg-[#FFFFFF] border border-[#E2E8F0] rounded-2xl p-5 flex flex-col justify-between gap-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-[14px] font-semibold text-[#475569]">
            Total Revenue
          </h2>
          <span className="px-2.5 py-0.5 rounded-full bg-[#ECFDF5] text-[#065F46] text-[11px] font-semibold tabular-nums shrink-0">
            {summary.leadToOrderPct}% close
          </span>
        </div>
        <div className="flex flex-col gap-0.5">
          <p className="text-[24px] font-bold text-[#0F172A] tabular-nums tracking-[-0.3px]">
            {formatINR(summary.totalRevenue)}
          </p>
          <span className="text-[13px] text-[#475569] tabular-nums">
            {formatIndianNumber(summary.totalOrders)} completed orders
          </span>
        </div>
      </article>

      <article className="h-full bg-[#FFFFFF] border border-[#E2E8F0] rounded-2xl p-5 flex flex-col justify-between gap-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-[14px] font-semibold text-[#475569]">ROAS</h2>
          <span
            className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold tabular-nums shrink-0 ${
              isRoasPositive
                ? 'bg-[#ECFDF5] text-[#065F46]'
                : 'bg-[#FFFBEB] text-[#92400E]'
            }`}
          >
            {isRoasPositive ? 'Profitable ≥ 2.0x' : 'Needs Lift < 2.0x'}
          </span>
        </div>
        <div className="flex flex-col gap-0.5">
          <p className="text-[24px] font-bold text-[#0F172A] tabular-nums tracking-[-0.3px]">
            {summary.roas.toFixed(1)}x
          </p>
          <span className="text-[13px] text-[#475569] tabular-nums">
            Target: 3.0x · Avg 3s Hold: {summary.avgRetention3sPct}%
          </span>
        </div>
      </article>

      <article className="h-full bg-[#FFFFFF] border border-[#E2E8F0] rounded-2xl p-5 flex flex-col justify-between gap-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-[14px] font-semibold text-[#475569]">
            Cost Per Lead (CAC)
          </h2>
          <span className="px-2.5 py-0.5 rounded-full bg-[#EEF2FF] text-[#4F46E5] text-[11px] font-semibold tabular-nums shrink-0">
            {summary.conversionRatePct}% Conv.
          </span>
        </div>
        <div className="flex flex-col gap-0.5">
          <p className="text-[24px] font-bold text-[#0F172A] tabular-nums tracking-[-0.3px]">
            {formatINR(summary.cpl)}
          </p>
          <span className="text-[13px] text-[#475569] tabular-nums">
            {formatIndianNumber(summary.totalLeads)} WhatsApp leads ·{' '}
            {summary.ctrPct}% CTR
          </span>
        </div>
      </article>
    </section>
  );
});
