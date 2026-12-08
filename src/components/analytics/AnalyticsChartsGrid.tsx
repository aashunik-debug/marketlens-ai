import { memo, useMemo } from 'react';
import { TrendingUp, Trophy } from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type {
  AnalyticsKpiSummary,
  DailySpendRevenuePoint,
  FunnelStageDatum,
  HookComparisonSummary,
} from '../../types';
import { formatINR, formatIndianNumber } from '../../utils/analytics';

interface AnalyticsChartsGridProps {
  summary: AnalyticsKpiSummary;
  funnelStages: FunnelStageDatum[];
  hookComparison: HookComparisonSummary;
  dailyPoints: DailySpendRevenuePoint[];
}

export const AnalyticsChartsGrid = memo(function AnalyticsChartsGrid({
  summary,
  funnelStages,
  hookComparison,
  dailyPoints,
}: AnalyticsChartsGridProps) {
  const hookComparisonChartData = useMemo(
    () => [
      {
        metric: '3-Sec Retention %',
        hookA: hookComparison.hookA.avgRetention3sPct,
        hookB: hookComparison.hookB.avgRetention3sPct,
      },
      {
        metric: 'Reel Link CTR %',
        hookA: hookComparison.hookA.ctrPct,
        hookB: hookComparison.hookB.ctrPct,
      },
    ],
    [hookComparison]
  );

  return (
    <>
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        {/* Conversion Funnel Horizontal Bar Chart */}
        <article className="h-full bg-[#FFFFFF] border border-[#E2E8F0] rounded-2xl p-6 flex flex-col justify-between gap-5">
          <header className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-[16px] font-semibold text-[#0F172A] tracking-[-0.1px]">
                Conversion Funnel
              </h2>
              <p className="text-[13px] text-[#475569]">
                Impressions → Reel Link Clicks → WhatsApp Leads → Completed Orders
              </p>
            </div>
            <span className="px-3 py-1 rounded-full bg-[#FFFBEB] text-[#92400E] text-[11px] font-semibold shrink-0">
              {summary.worstDropOffStage}
            </span>
          </header>

          <div className="w-full h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={funnelStages}
                layout="vertical"
                margin={{ top: 4, right: 24, left: 10, bottom: 4 }}
                barCategoryGap={14}
              >
                <CartesianGrid
                  stroke="#E2E8F0"
                  strokeDasharray="4 4"
                  horizontal={false}
                />
                <XAxis type="number" domain={[0, 100]} hide />
                <YAxis
                  type="category"
                  dataKey="shortLabel"
                  width={88}
                  tick={{ fill: '#0F172A', fontSize: 12, fontWeight: 600 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: '#F8FAFC' }}
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const item = payload[0].payload as FunnelStageDatum;
                    return (
                      <div className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-xl px-3.5 py-2.5 shadow-sm text-[12px]">
                        <p className="font-semibold text-[#0F172A]">{item.stage}</p>
                        <p className="font-mono font-bold text-[#4F46E5] mt-0.5 tabular-nums">
                          {formatIndianNumber(item.count)}
                        </p>
                        <p className="text-[#475569] mt-0.5">{item.subLabel}</p>
                        {item.dropOffFromPrevPct > 0 && (
                          <p className="text-[#92400E] font-medium mt-0.5 tabular-nums">
                            Stage drop-off: -{item.dropOffFromPrevPct}%
                          </p>
                        )}
                      </div>
                    );
                  }}
                />
                <Bar
                  dataKey="visualScore"
                  radius={[0, 8, 8, 0]}
                  barSize={24}
                  background={{ fill: '#F1F5F9', radius: 8 }}
                >
                  {funnelStages.map((entry) => (
                    <Cell key={entry.stage} fill={entry.barColor} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-3 border-t border-[#E2E8F0]">
            {funnelStages.map((stage) => (
              <div
                key={stage.stage}
                className="p-2.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex flex-col gap-0.5"
              >
                <span className="text-[11px] font-semibold text-[#64748B] truncate">
                  {stage.shortLabel}
                </span>
                <span className="text-[14px] font-mono font-bold text-[#0F172A] tabular-nums">
                  {formatIndianNumber(stage.count)}
                </span>
                <span
                  className={`text-[11px] font-medium tabular-nums ${
                    stage.dropOffFromPrevPct > 85
                      ? 'text-[#92400E]'
                      : stage.shortLabel === 'Orders'
                        ? 'text-[#065F46]'
                        : 'text-[#475569]'
                  }`}
                >
                  {stage.dropOffFromPrevPct > 0
                    ? `-${stage.dropOffFromPrevPct}% drop`
                    : '100% top'}
                </span>
              </div>
            ))}
          </div>
        </article>

        {/* Hook A vs Hook B Comparison Chart */}
        <article className="h-full bg-[#FFFFFF] border border-[#E2E8F0] rounded-2xl p-6 flex flex-col justify-between gap-5">
          <header className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-[16px] font-semibold text-[#0F172A] tracking-[-0.1px]">
                Hook A vs Hook B Comparison
              </h2>
              <p className="text-[13px] text-[#475569]">
                3-Sec Hook Retention % &amp; Reel Link CTR % side-by-side
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#ECFDF5] text-[#065F46] text-[11px] font-semibold shrink-0">
              <Trophy className="w-3.5 h-3.5 text-[#10B981]" />
              <span>
                {hookComparison.winningHook === 'Tie'
                  ? 'Even Match'
                  : `Winning Hook: ${hookComparison.winningHook}`}
              </span>
            </span>
          </header>

          <div className="w-full h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={hookComparisonChartData}
                margin={{ top: 10, right: 16, left: -10, bottom: 4 }}
                barGap={10}
              >
                <CartesianGrid
                  stroke="#E2E8F0"
                  strokeDasharray="4 4"
                  vertical={false}
                />
                <XAxis
                  dataKey="metric"
                  tick={{ fill: '#0F172A', fontSize: 12, fontWeight: 600 }}
                  axisLine={{ stroke: '#E2E8F0' }}
                  tickLine={false}
                />
                <YAxis
                  unit="%"
                  domain={[0, 100]}
                  tick={{ fill: '#64748B', fontSize: 11, fontFamily: 'JetBrains Mono' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: '#F8FAFC' }}
                  content={({ active, payload, label }) => {
                    if (!active || !payload?.length) return null;
                    return (
                      <div className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-xl px-3.5 py-2.5 shadow-sm text-[12px]">
                        <p className="font-semibold text-[#0F172A] mb-1">{label}</p>
                        {payload.map((entry) => (
                          <div
                            key={String(entry.dataKey)}
                            className="flex items-center justify-between gap-4 font-mono tabular-nums"
                          >
                            <span
                              className="font-semibold"
                              style={{ color: entry.color }}
                            >
                              {entry.name}
                            </span>
                            <span className="text-[#0F172A] font-bold">
                              {entry.value}%
                            </span>
                          </div>
                        ))}
                      </div>
                    );
                  }}
                />
                <Bar dataKey="hookA" name="Hook A" fill="#4F46E5" radius={[8, 8, 0, 0]} barSize={42} />
                <Bar dataKey="hookB" name="Hook B" fill="#F59E0B" radius={[8, 8, 0, 0]} barSize={42} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-3 border-t border-[#E2E8F0]">
            <div className="p-3 rounded-xl bg-[#EEF2FF]/60 border border-[#4F46E5]/20 flex flex-col gap-1">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#4F46E5]">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#4F46E5]" />
                  Hook A
                </span>
                <span className="font-mono text-[11px] font-semibold text-[#065F46] tabular-nums">
                  {hookComparison.hookA.roas.toFixed(1)}x ROAS
                </span>
              </div>
              <p className="text-[12px] font-mono text-[#0F172A] tabular-nums">
                {hookComparison.hookA.avgRetention3sPct}% 3s · {hookComparison.hookA.ctrPct}% CTR ·{' '}
                {formatINR(hookComparison.hookA.cpl)} CPL
              </p>
            </div>

            <div className="p-3 rounded-xl bg-[#FFFBEB]/80 border border-[#F59E0B]/30 flex flex-col gap-1">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#92400E]">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#F59E0B]" />
                  Hook B
                </span>
                <span className="font-mono text-[11px] font-semibold text-[#92400E] tabular-nums">
                  {hookComparison.hookB.roas.toFixed(1)}x ROAS
                </span>
              </div>
              <p className="text-[12px] font-mono text-[#0F172A] tabular-nums">
                {hookComparison.hookB.avgRetention3sPct}% 3s · {hookComparison.hookB.ctrPct}% CTR ·{' '}
                {formatINR(hookComparison.hookB.cpl)} CPL
              </p>
            </div>
          </div>
        </article>
      </section>

      {/* Full-Width Secondary Card: Daily Spend (₹) vs Revenue (₹) */}
      <section className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-2xl p-6 flex flex-col gap-4">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#ECFDF5] text-[#047857] flex items-center justify-center shrink-0">
              <TrendingUp className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-[16px] font-semibold text-[#0F172A] tracking-[-0.1px]">
                Daily Spend (₹) vs Revenue (₹)
              </h2>
              <p className="text-[13px] text-[#475569]">
                Day-by-day ad spend efficiency and revenue return across active campaign dates
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-[12px] font-semibold">
            <span className="inline-flex items-center gap-1.5 text-[#065F46]">
              <span className="w-2.5 h-2.5 rounded-full bg-[#10B981]" />
              Revenue (₹)
            </span>
            <span className="inline-flex items-center gap-1.5 text-[#4F46E5]">
              <span className="w-2.5 h-2.5 rounded-full bg-[#4F46E5]" />
              Ad Spend (₹)
            </span>
          </div>
        </header>

        <div className="w-full h-64">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={dailyPoints}
              margin={{ top: 10, right: 16, left: 6, bottom: 0 }}
            >
              <defs>
                <linearGradient id="mlRevenueFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10B981" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#10B981" stopOpacity={0.02} />
                </linearGradient>
                <linearGradient id="mlSpendFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#4F46E5" stopOpacity={0.18} />
                  <stop offset="95%" stopColor="#4F46E5" stopOpacity={0.01} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="#E2E8F0" strokeDasharray="4 4" vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fill: '#64748B', fontSize: 11, fontFamily: 'JetBrains Mono' }}
                axisLine={{ stroke: '#E2E8F0' }}
                tickLine={false}
              />
              <YAxis
                tickFormatter={(val: number) =>
                  val >= 1000 ? `₹${(val / 1000).toFixed(0)}k` : `₹${val}`
                }
                tick={{ fill: '#64748B', fontSize: 11, fontFamily: 'JetBrains Mono' }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                content={({ active, payload }) => {
                  if (!active || !payload?.length) return null;
                  const pt = payload[0].payload as DailySpendRevenuePoint;
                  return (
                    <div className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-xl px-3.5 py-2.5 shadow-sm text-[12px] flex flex-col gap-1">
                      <p className="font-semibold text-[#0F172A]">
                        {pt.label} ({pt.date})
                      </p>
                      <div className="flex items-center justify-between gap-4 font-mono tabular-nums">
                        <span className="text-[#065F46] font-semibold">Revenue</span>
                        <span className="font-bold text-[#0F172A]">{formatINR(pt.revenue)}</span>
                      </div>
                      <div className="flex items-center justify-between gap-4 font-mono tabular-nums">
                        <span className="text-[#4F46E5] font-semibold">Spend</span>
                        <span className="font-bold text-[#0F172A]">{formatINR(pt.spend)}</span>
                      </div>
                      <div className="pt-1 mt-0.5 border-t border-[#E2E8F0] flex items-center justify-between gap-4 text-[11px] text-[#475569] font-mono tabular-nums">
                        <span>ROAS: {pt.roas.toFixed(1)}x</span>
                        <span>
                          {pt.leads} leads · {pt.orders} orders
                        </span>
                      </div>
                    </div>
                  );
                }}
              />
              <Area
                type="monotone"
                dataKey="revenue"
                name="Revenue"
                stroke="#10B981"
                strokeWidth={2.5}
                fill="url(#mlRevenueFill)"
                dot={{ r: 3.5, fill: '#10B981', strokeWidth: 0 }}
                activeDot={{ r: 5 }}
              />
              <Area
                type="monotone"
                dataKey="spend"
                name="Spend"
                stroke="#4F46E5"
                strokeWidth={2.5}
                fill="url(#mlSpendFill)"
                dot={{ r: 3.5, fill: '#4F46E5', strokeWidth: 0 }}
                activeDot={{ r: 5 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </section>
    </>
  );
});
