import {
  ArrowLeft,
  ArrowRight,
  CalendarRange,
  Clock,
  IndianRupee,
  Target,
} from 'lucide-react';
import type { BrandDNA, BusinessProfile, TabId } from '../types';
import { formatINR } from '../utils/analytics';

interface CampaignPlannerProps {
  profile: BusinessProfile;
  brandDNA: BrandDNA | null;
  onNavigateTab: (tab: TabId) => void;
}

export function CampaignPlanner({
  profile,
  brandDNA,
  onNavigateTab,
}: CampaignPlannerProps) {
  const weeklyBudget = Math.round((profile.monthlyBudget || 8000) / 4);

  return (
    <div className="flex flex-col gap-6">
      {/* Top Context Summary Cards */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <article className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-2xl p-5 flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-semibold text-[#475569]">Monthly Budget Split</span>
            <IndianRupee className="w-4 h-4 text-[#64748B]" />
          </div>
          <p className="text-[24px] font-bold text-[#0F172A] font-mono tabular-nums">
            {formatINR(profile.monthlyBudget)}
          </p>
          <span className="text-[12px] text-[#047857] font-medium tabular-nums">
            ~{formatINR(weeklyBudget)} / week planned
          </span>
        </article>

        <article className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-2xl p-5 flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-semibold text-[#475569]">Active Growth Goal</span>
            <Target className="w-4 h-4 text-[#4F46E5]" />
          </div>
          <p className="text-[18px] font-semibold text-[#0F172A] mt-1">
            {profile.primaryGoal}
          </p>
          <span className="text-[12px] text-[#475569] truncate">
            {profile.cityArea}
          </span>
        </article>

        <article className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-2xl p-5 flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-semibold text-[#475569]">Synced Posting Windows</span>
            <Clock className="w-4 h-4 text-[#10B981]" />
          </div>
          <p className="text-[24px] font-bold text-[#0F172A] font-mono tabular-nums">
            {brandDNA?.bestPostingTimes.length ?? 0} slots
          </p>
          <span className="text-[12px] text-[#475569]">
            Imported directly from Brand DNA Hub
          </span>
        </article>
      </section>

      {/* Main Planner Placeholder Card */}
      <section className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-2xl p-6 flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E2E8F0] pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#EEF2FF] text-[#4F46E5] flex items-center justify-center shrink-0">
              <CalendarRange className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-[16px] font-semibold text-[#0F172A]">
                30-Day Hyperlocal Campaign Calendar — Ready for Next Build Phase
              </h2>
              <p className="text-[13px] text-[#475569]">
                Auto-seeded with optimal posting windows and offer cadence for{' '}
                <strong className="font-semibold text-[#0F172A]">{profile.businessName}</strong>.
              </p>
            </div>
          </div>
          <span className="px-3 py-1 rounded-full bg-[#ECFDF5] text-[#065F46] text-[12px] font-semibold">
            Brand DNA Connected
          </span>
        </div>

        {/* Posting Windows Preview Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {(brandDNA?.bestPostingTimes || []).map((slot, idx) => (
            <div
              key={idx}
              className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex flex-col gap-2"
            >
              <div className="flex items-center justify-between">
                <span className="px-2 py-0.5 rounded-md bg-[#EEF2FF] text-[#4F46E5] text-[12px] font-semibold">
                  {slot.dayRange}
                </span>
                <span className="text-[12px] font-mono font-medium text-[#0F172A] tabular-nums">
                  {slot.timeSlot}
                </span>
              </div>
              <p className="text-[13px] font-semibold text-[#047857]">{slot.platform}</p>
              <p className="text-[12px] text-[#475569] leading-[18px]">{slot.reason}</p>
            </div>
          ))}
        </div>

        <div className="pt-3 border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onNavigateTab('brand-dna')}
            className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#4F46E5] hover:underline cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Brand DNA Hub</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigateTab('campaign-analytics')}
            className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#475569] hover:text-[#0F172A] cursor-pointer"
          >
            <span>Preview Campaign Analytics</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>
    </div>
  );
}
