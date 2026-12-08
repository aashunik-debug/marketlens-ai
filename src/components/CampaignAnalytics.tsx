import {
  ArrowLeft,
  ArrowRight,
  BrainCircuit,
  CreditCard,
} from 'lucide-react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { BrandDNA, BusinessProfile, CampaignPreviewMetrics, TabId } from '../types';
import {
  calculateCTR,
  formatINR,
  formatIndianNumber,
} from '../utils/analytics';

interface CampaignAnalyticsProps {
  profile: BusinessProfile;
  brandDNA: BrandDNA | null;
  metrics: CampaignPreviewMetrics;
  onNavigateTab: (tab: TabId) => void;
  onFixWeakHook?: (topic: string) => void;
}

const RETENTION_DATA = [
  { second: '0s', hookA: 100, hookB: 100 },
  { second: '3s', hookA: 64, hookB: 38 },
  { second: '6s', hookA: 52, hookB: 26 },
  { second: '10s', hookA: 41, hookB: 18 },
  { second: '15s', hookA: 33, hookB: 12 },
];

export function CampaignAnalytics({
  profile,
  brandDNA,
  metrics,
  onNavigateTab,
  onFixWeakHook,
}: CampaignAnalyticsProps) {
  const ctr = calculateCTR(metrics.clicks, metrics.impressions);

  return (
    <div className="flex flex-col gap-6">
      {/* Top Row: 4 Stitch KPI Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
        <article className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-2xl p-5 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-[14px] font-semibold text-[#475569]">Total Spend</h2>
            <CreditCard className="w-4 h-4 text-[#64748B]" />
          </div>
          <div className="flex flex-col gap-0.5">
            <p className="text-[24px] font-bold text-[#0F172A] tabular-nums">
              {formatINR(metrics.spend)}
            </p>
            <span className="text-[13px] text-[#475569]">Last 30 days</span>
          </div>
        </article>

        <article className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-2xl p-5 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-[14px] font-semibold text-[#475569]">Total Revenue</h2>
            <span className="px-2 py-0.5 rounded-full bg-[#ECFDF5] text-[#065F46] text-[11px] font-semibold tabular-nums">
              +24.8%
            </span>
          </div>
          <div className="flex flex-col gap-0.5">
            <p className="text-[24px] font-bold text-[#0F172A] tabular-nums">
              {formatINR(metrics.revenue)}
            </p>
            <span className="text-[13px] text-[#475569] tabular-nums">
              {formatIndianNumber(metrics.orders)} conversions
            </span>
          </div>
        </article>

        <article className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-2xl p-5 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-[14px] font-semibold text-[#475569]">ROAS</h2>
            <span className="px-2 py-0.5 rounded-full bg-[#ECFDF5] text-[#065F46] text-[11px] font-semibold tabular-nums">
              +0.9x
            </span>
          </div>
          <div className="flex flex-col gap-0.5">
            <p className="text-[24px] font-bold text-[#0F172A] tabular-nums">
              {metrics.roas.toFixed(1)}x
            </p>
            <span className="text-[13px] text-[#475569]">Target: 3.0x</span>
          </div>
        </article>

        <article className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-2xl p-5 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-[14px] font-semibold text-[#475569]">Cost Per Lead</h2>
            <span className="px-2 py-0.5 rounded-full bg-[#ECFDF5] text-[#065F46] text-[11px] font-semibold tabular-nums">
              -18% CPL
            </span>
          </div>
          <div className="flex flex-col gap-0.5">
            <p className="text-[24px] font-bold text-[#0F172A] tabular-nums">
              {formatINR(metrics.cpl)}
            </p>
            <span className="text-[13px] text-[#475569] tabular-nums">
              {formatIndianNumber(metrics.leads)} leads · {ctr}% CTR
            </span>
          </div>
        </article>
      </section>

      {/* Middle Row: Retention Preview Chart + Diagnostics Placeholder */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        <article className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-2xl p-6 flex flex-col justify-between gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-[16px] font-semibold text-[#0F172A]">
                Hook A vs Hook B Retention
              </h2>
              <p className="text-[13px] text-[#475569]">
                Preview benchmark for {profile.businessName} ({profile.cityArea})
              </p>
            </div>
            <div className="flex items-center gap-3 text-[12px] font-semibold">
              <span className="inline-flex items-center gap-1.5 text-[#4F46E5]">
                <span className="w-2.5 h-2.5 rounded-full bg-[#4F46E5]" /> Hook A
              </span>
              <span className="inline-flex items-center gap-1.5 text-[#92400E]">
                <span className="w-2.5 h-2.5 rounded-full bg-[#F59E0B]" /> Hook B
              </span>
            </div>
          </div>

          <div className="w-full h-52">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={RETENTION_DATA} margin={{ top: 10, right: 16, left: -16, bottom: 0 }}>
                <CartesianGrid stroke="#E2E8F0" strokeDasharray="4 4" vertical={false} />
                <XAxis
                  dataKey="second"
                  tick={{ fill: '#64748B', fontSize: 11, fontFamily: 'JetBrains Mono' }}
                  axisLine={{ stroke: '#E2E8F0' }}
                  tickLine={false}
                />
                <YAxis
                  unit="%"
                  domain={[0, 100]}
                  tick={{ fill: '#64748B', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #E2E8F0',
                    fontSize: '12px',
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="hookA"
                  name="Hook A"
                  stroke="#4F46E5"
                  strokeWidth={3}
                  dot={{ r: 4, fill: '#4F46E5' }}
                />
                <Line
                  type="monotone"
                  dataKey="hookB"
                  name="Hook B"
                  stroke="#F59E0B"
                  strokeWidth={3}
                  dot={{ r: 4, fill: '#F59E0B' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </article>

        <article className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-2xl p-6 flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#FFFBEB] text-[#92400E] flex items-center justify-center shrink-0">
                <BrainCircuit className="w-5 h-5 text-[#F59E0B]" />
              </div>
              <div>
                <h2 className="text-[16px] font-semibold text-[#0F172A]">
                  AI Growth Diagnostics &amp; ROI Coach
                </h2>
                <p className="text-[13px] text-[#475569]">
                  Full interactive funnel simulator &amp; Gemini ROI coach unlocks in Phase 3.
                </p>
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-[#FFFBEB] text-[#92400E] text-[11px] font-semibold shrink-0">
              Preview Mode
            </span>
          </div>

          <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex flex-col gap-2">
            <p className="text-[12px] font-semibold text-[#0F172A]">
              Synced Core USP Ready for Attribution
            </p>
            <p className="text-[13px] text-[#475569] leading-[20px]">
              {brandDNA?.coreUSP ||
                'Generate your Brand DNA in Tab 1 to power ROI Diagnostics.'}
            </p>
          </div>

          <div className="pt-3 border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => onNavigateTab('brand-dna')}
              className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#475569] hover:text-[#0F172A] cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Refine Brand DNA</span>
            </button>
            <button
              type="button"
              onClick={() => {
                if (onFixWeakHook) {
                  onFixWeakHook(
                    `High-Retention 0-3s Hook Replacement for ${profile.keyOffer}`
                  );
                } else {
                  onNavigateTab('ugc-studio');
                }
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#4F46E5] hover:bg-[#4338CA] text-white text-[13px] font-semibold transition-colors cursor-pointer"
            >
              <span>Fix Weak Hook in UGC Studio</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </article>
      </section>
    </div>
  );
}
