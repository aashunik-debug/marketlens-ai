import { memo } from 'react';
import {
  AlertTriangle,
  CalendarRange,
  Download,
  Loader2,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import type {
  CampaignDurationDays,
  CampaignObjective,
  CampaignPlan,
} from '../../types';

const OBJECTIVE_OPTIONS: CampaignObjective[] = [
  'Weekend Footfall',
  'WhatsApp Orders',
  'Free Trial Signups',
  'Festive Offer Push',
];

interface CampaignControlsBarProps {
  plan: CampaignPlan;
  objective: CampaignObjective;
  durationDays: CampaignDurationDays;
  isGenerating: boolean;
  generationNotice: string | null;
  onObjectiveChange: (nextObjective: CampaignObjective) => void;
  onDurationSwitch: (nextDuration: CampaignDurationDays) => void;
  onGeneratePlan: () => void;
  onExportMarkdown: () => void;
}

export const CampaignControlsBar = memo(function CampaignControlsBar({
  plan,
  objective,
  durationDays,
  isGenerating,
  generationNotice,
  onObjectiveChange,
  onDurationSwitch,
  onGeneratePlan,
  onExportMarkdown,
}: CampaignControlsBarProps) {
  return (
    <section className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-2xl p-5 sm:p-6 flex flex-col gap-4">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-[#EEF2FF] text-[#4F46E5] flex items-center justify-center shrink-0">
            <CalendarRange className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-[16px] font-semibold text-[#0F172A] tracking-[-0.1px]">
                Multi-Channel Campaign Controls
              </h2>
              <span className="px-2.5 py-0.5 rounded-full bg-[#ECFDF5] text-[#065F46] text-[11px] font-semibold">
                {plan.source === 'gemini' ? 'AI Generated' : 'Ready Sprint Plan'}
              </span>
            </div>
            <p className="text-[13px] text-[#475569] mt-0.5 leading-[19px]">
              {plan.summary}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onExportMarkdown}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-[#FFFFFF] border border-[#E2E8F0] hover:bg-[#F8FAFC] text-[#0F172A] text-[13px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Download className="w-4 h-4 text-[#4F46E5]" />
          <span>Export Campaign Brief (.md)</span>
        </button>
      </div>

      {/* Controls Grid */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 items-end pt-2 border-t border-[#E2E8F0]">
        <div className="md:col-span-4 flex flex-col gap-1.5">
          <label
            htmlFor="campaign-objective"
            className="text-[12px] font-semibold text-[#0F172A]"
          >
            Campaign Objective
          </label>
          <select
            id="campaign-objective"
            value={objective}
            onChange={(e) =>
              onObjectiveChange(e.target.value as CampaignObjective)
            }
            className="w-full px-3.5 py-2.5 rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] text-[14px] text-[#0F172A] focus:outline-none focus:border-[#4F46E5] focus:ring-2 focus:ring-[#4F46E5]/15"
          >
            {OBJECTIVE_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-5 flex flex-col gap-1.5">
          <span className="text-[12px] font-semibold text-[#0F172A]">
            Sprint Duration
          </span>
          <div className="grid grid-cols-2 p-1 rounded-xl bg-[#F1F5F9] border border-[#E2E8F0] gap-1">
            <button
              type="button"
              onClick={() => onDurationSwitch(7)}
              className={`py-2 px-3 rounded-lg text-[12px] sm:text-[13px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                durationDays === 7
                  ? 'bg-[#FFFFFF] text-[#4F46E5] border border-[#E2E8F0] shadow-[0_1px_2px_rgba(15,23,42,0.04)]'
                  : 'text-[#475569] border border-transparent hover:text-[#0F172A]'
              }`}
            >
              7-Day Launch Sprint
            </button>
            <button
              type="button"
              onClick={() => onDurationSwitch(14)}
              className={`py-2 px-3 rounded-lg text-[12px] sm:text-[13px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                durationDays === 14
                  ? 'bg-[#FFFFFF] text-[#4F46E5] border border-[#E2E8F0] shadow-[0_1px_2px_rgba(15,23,42,0.04)]'
                  : 'text-[#475569] border border-transparent hover:text-[#0F172A]'
              }`}
            >
              14-Day Festive Push
            </button>
          </div>
        </div>

        <div className="md:col-span-3">
          <button
            type="button"
            onClick={onGeneratePlan}
            disabled={isGenerating}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#4F46E5] hover:bg-[#4338CA] disabled:opacity-65 text-white text-[14px] font-semibold transition-colors whitespace-nowrap cursor-pointer"
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Generating...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Generate Campaign Plan</span>
              </>
            )}
          </button>
        </div>
      </div>

      {generationNotice && (
        <div
          role="status"
          aria-live="polite"
          className="bg-[#FFFBEB] border border-[#F59E0B]/35 rounded-xl px-4 py-3 flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-2.5 text-[12px] text-[#92400E]">
            <AlertTriangle className="w-4 h-4 text-[#F59E0B] shrink-0" />
            <span>{generationNotice}</span>
          </div>
          <button
            type="button"
            onClick={onGeneratePlan}
            disabled={isGenerating}
            className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#92400E] hover:underline shrink-0 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Retry</span>
          </button>
        </div>
      )}
    </section>
  );
});
