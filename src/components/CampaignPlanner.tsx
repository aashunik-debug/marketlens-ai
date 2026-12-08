import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CalendarRange,
  Check,
  Clapperboard,
  Clock,
  Copy,
  Download,
  IndianRupee,
  Loader2,
  MapPin,
  MessageCircle,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Tag,
  Target,
  TrendingUp,
} from 'lucide-react';
import type {
  BrandDNA,
  BudgetBucketKey,
  BudgetSplitPercentages,
  BusinessProfile,
  CampaignChannel,
  CampaignDayItem,
  CampaignDurationDays,
  CampaignObjective,
  CampaignPlan,
  Language,
} from '../types';
import {
  buildInitialCampaignPlan,
  generateCampaignPlan,
} from '../services/geminiService';
import {
  calculateBudgetAllocation,
  generateCampaignBriefMarkdown,
  getSmartSplitForObjective,
  mapGoalToObjective,
  normalizeBudgetSplit,
  sanitizePositiveBudget,
} from '../utils/budget';
import { formatINR, formatIndianNumber } from '../utils/analytics';
import { validatePositiveBudget } from '../utils/validation';

interface CampaignPlannerProps {
  profile: BusinessProfile;
  brandDNA: BrandDNA | null;
  language: Language;
  onUpdateMonthlyBudget: (nextBudget: number) => void;
  onBuildInUgcStudio: (
    topic: string,
    angle: string | undefined,
    sourceLabel: string
  ) => void;
}

const OBJECTIVE_OPTIONS: CampaignObjective[] = [
  'Weekend Footfall',
  'WhatsApp Orders',
  'Free Trial Signups',
  'Festive Offer Push',
];

const CHANNEL_FILTERS: Array<'All' | CampaignChannel> = [
  'All',
  'Instagram Reel',
  'WhatsApp',
  'Google Business',
  'Local Offer',
];

function getChannelBadgeStyle(channel: CampaignChannel): {
  pillClass: string;
  Icon: typeof Clapperboard;
} {
  switch (channel) {
    case 'Instagram Reel':
      return {
        pillClass: 'bg-[#EEF2FF] text-[#4F46E5] border border-[#4F46E5]/20',
        Icon: Clapperboard,
      };
    case 'WhatsApp':
      return {
        pillClass: 'bg-[#ECFDF5] text-[#065F46] border border-[#10B981]/25',
        Icon: MessageCircle,
      };
    case 'Google Business':
      return {
        pillClass: 'bg-[#F1F5F9] text-[#0F172A] border border-[#CBD5E1]',
        Icon: MapPin,
      };
    case 'Local Offer':
      return {
        pillClass: 'bg-[#FFFBEB] text-[#92400E] border border-[#F59E0B]/30',
        Icon: Tag,
      };
  }
}

export function CampaignPlanner({
  profile,
  brandDNA,
  language,
  onUpdateMonthlyBudget,
  onBuildInUgcStudio,
}: CampaignPlannerProps) {
  const derivedObjective = useMemo(
    () => mapGoalToObjective(profile.primaryGoal),
    [profile.primaryGoal]
  );

  const [objective, setObjective] = useState<CampaignObjective>(derivedObjective);
  const [durationDays, setDurationDays] = useState<CampaignDurationDays>(7);
  const [channelFilter, setChannelFilter] = useState<'All' | CampaignChannel>('All');
  const [plan, setPlan] = useState<CampaignPlan>(() =>
    buildInitialCampaignPlan(profile, brandDNA, derivedObjective, 7, language)
  );
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationNotice, setGenerationNotice] = useState<string | null>(null);
  const [copiedDayId, setCopiedDayId] = useState<string | null>(null);
  const copyTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimeoutRef.current !== null) {
        window.clearTimeout(copyTimeoutRef.current);
      }
    };
  }, []);

  // Interactive ₹ Budget Allocator state
  const [budgetInput, setBudgetInput] = useState<string>(
    String(sanitizePositiveBudget(profile.monthlyBudget, 8000))
  );
  const [budgetError, setBudgetError] = useState<string | null>(null);
  const [budgetSplit, setBudgetSplit] = useState<BudgetSplitPercentages>(() =>
    getSmartSplitForObjective(derivedObjective)
  );

  // Sync default plan & budget when switching demo preset or language
  const prevSyncKeyRef = useRef<string>(`${profile.id}:${profile.businessName}:${language}`);
  useEffect(() => {
    const syncKey = `${profile.id}:${profile.businessName}:${language}`;
    if (prevSyncKeyRef.current !== syncKey) {
      prevSyncKeyRef.current = syncKey;
      const nextObj = mapGoalToObjective(profile.primaryGoal);
      setObjective(nextObj);
      setBudgetSplit(getSmartSplitForObjective(nextObj));
      setBudgetInput(String(sanitizePositiveBudget(profile.monthlyBudget, 8000)));
      setBudgetError(null);
      setChannelFilter('All');
      setGenerationNotice(null);
      setPlan(
        buildInitialCampaignPlan(profile, brandDNA, nextObj, durationDays, language)
      );
    }
  }, [profile, brandDNA, language, durationDays]);

  // Keep budget input synced if updated in Brand DNA Hub
  useEffect(() => {
    const safe = sanitizePositiveBudget(profile.monthlyBudget, 8000);
    if (Number(budgetInput) !== safe) {
      setBudgetInput(String(safe));
    }
  }, [profile.monthlyBudget]);

  const numericBudget = useMemo(() => {
    const parsed = Number(budgetInput);
    if (!Number.isFinite(parsed) || parsed <= 0) {
      return sanitizePositiveBudget(profile.monthlyBudget, 8000);
    }
    return Math.round(parsed);
  }, [budgetInput, profile.monthlyBudget]);

  const allocation = useMemo(
    () => calculateBudgetAllocation(numericBudget, budgetSplit, objective),
    [numericBudget, budgetSplit, objective]
  );

  const handleBudgetInputChange = (rawVal: string) => {
    setBudgetInput(rawVal);
    const check = validatePositiveBudget(rawVal, 'Monthly budget');
    if (!check.ok || check.value === undefined) {
      setBudgetError(check.error || 'Budget must be a positive number greater than ₹0.');
      return;
    }
    setBudgetError(null);
    onUpdateMonthlyBudget(check.value);
  };

  const handleSliderChange = (key: BudgetBucketKey, nextPct: number) => {
    setBudgetSplit((prev) => normalizeBudgetSplit(prev, key, nextPct));
  };

  const handleResetSmartSplit = () => {
    setBudgetSplit(getSmartSplitForObjective(objective));
  };

  const handleDurationSwitch = (nextDuration: CampaignDurationDays) => {
    setDurationDays(nextDuration);
    setChannelFilter('All');
    setPlan(
      buildInitialCampaignPlan(profile, brandDNA, objective, nextDuration, language)
    );
  };

  const handleObjectiveChange = (nextObjective: CampaignObjective) => {
    setObjective(nextObjective);
    setBudgetSplit(getSmartSplitForObjective(nextObjective));
  };

  const handleGeneratePlan = async () => {
    setIsGenerating(true);
    setGenerationNotice(null);
    try {
      const result = await generateCampaignPlan(
        { ...profile, monthlyBudget: numericBudget },
        brandDNA,
        objective,
        durationDays,
        language
      );
      setPlan(result.plan);
      setChannelFilter('All');
      if (result.usedFallback && result.notice) {
        setGenerationNotice(result.notice);
      }
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopyDay = async (day: CampaignDayItem) => {
    try {
      await navigator.clipboard.writeText(day.copyText);
      setCopiedDayId(day.id);
      if (copyTimeoutRef.current !== null) {
        window.clearTimeout(copyTimeoutRef.current);
      }
      copyTimeoutRef.current = window.setTimeout(() => {
        setCopiedDayId((curr) => (curr === day.id ? null : curr));
      }, 1800);
    } catch {
      // Clipboard API unavailable
    }
  };

  const handleBuildReel = (day: CampaignDayItem) => {
    const cleanAngle = day.reelAngle?.trim() || undefined;
    const summaryText =
      cleanAngle || day.copyText.replace(/\s+/g, ' ').trim().slice(0, 80);
    const topicText = `${day.contentTheme}: ${summaryText}`;
    const sourceLabel = `Campaign Planner • Day ${day.dayNumber}`;
    onBuildInUgcStudio(topicText, cleanAngle, sourceLabel);
  };

  const handleExportMarkdown = () => {
    const markdown = generateCampaignBriefMarkdown(
      { ...profile, monthlyBudget: numericBudget },
      brandDNA,
      plan,
      allocation
    );
    const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const slug = (profile.businessName || 'campaign')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-');
    const link = document.createElement('a');
    link.href = url;
    link.download = `marketlens-ai-campaign-brief-${slug}-${plan.durationDays}d.md`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const channelCounts = useMemo(() => {
    const counts: Record<'All' | CampaignChannel, number> = {
      All: plan.days.length,
      'Instagram Reel': 0,
      WhatsApp: 0,
      'Google Business': 0,
      'Local Offer': 0,
    };
    for (const day of plan.days) {
      counts[day.channel] = (counts[day.channel] || 0) + 1;
    }
    return counts;
  }, [plan.days]);

  const filteredDays = useMemo(
    () =>
      channelFilter === 'All'
        ? plan.days
        : plan.days.filter((d) => d.channel === channelFilter),
    [plan.days, channelFilter]
  );

  return (
    <div className="flex flex-col gap-6">
      {/* 1. Campaign Controls Bar Card */}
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
            onClick={handleExportMarkdown}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-[#FFFFFF] border border-[#E2E8F0] hover:bg-[#F8FAFC] text-[#0F172A] text-[13px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-4 h-4 text-[#4F46E5]" />
            <span>Export Campaign Brief (.md)</span>
          </button>
        </div>

        {/* Controls Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 items-end pt-2 border-t border-[#E2E8F0]">
          {/* Campaign Objective Selector */}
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
              onChange={(e) => handleObjectiveChange(e.target.value as CampaignObjective)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] text-[14px] text-[#0F172A] focus:outline-none focus:border-[#4F46E5] focus:ring-2 focus:ring-[#4F46E5]/15"
            >
              {OBJECTIVE_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          {/* Duration Toggle */}
          <div className="md:col-span-5 flex flex-col gap-1.5">
            <span className="text-[12px] font-semibold text-[#0F172A]">Sprint Duration</span>
            <div className="grid grid-cols-2 p-1 rounded-xl bg-[#F1F5F9] border border-[#E2E8F0] gap-1">
              <button
                type="button"
                onClick={() => handleDurationSwitch(7)}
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
                onClick={() => handleDurationSwitch(14)}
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

          {/* Generate Campaign Plan Button */}
          <div className="md:col-span-3">
            <button
              type="button"
              onClick={handleGeneratePlan}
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

        {/* Clean One-Line Fallback Banner */}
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
              onClick={handleGeneratePlan}
              disabled={isGenerating}
              className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#92400E] hover:underline shrink-0 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Retry</span>
            </button>
          </div>
        )}
      </section>

      {/* Main 2-Column Workspace: Schedule (Left 8 cols) + Budget Allocator (Right 4 cols) */}
      <div className="grid grid-cols-12 gap-6 items-start">
        {/* 2. Day-by-Day Multi-Channel Campaign Schedule */}
        <section className="col-span-12 xl:col-span-8 flex flex-col gap-4">
          {/* Channel Filter Pills */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div
              role="tablist"
              aria-label="Filter schedule by channel"
              className="flex flex-wrap items-center gap-2"
            >
              {CHANNEL_FILTERS.map((ch) => {
                const active = channelFilter === ch;
                return (
                  <button
                    key={ch}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setChannelFilter(ch)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[12px] font-semibold transition-colors whitespace-nowrap cursor-pointer border ${
                      active
                        ? 'bg-[#4F46E5] text-white border-[#4F46E5]'
                        : 'bg-[#FFFFFF] text-[#475569] border-[#E2E8F0] hover:border-[#4F46E5] hover:text-[#0F172A]'
                    }`}
                  >
                    <span>{ch}</span>
                    <span
                      className={`font-mono text-[11px] tabular-nums ${
                        active ? 'text-white/85' : 'text-[#64748B]'
                      }`}
                    >
                      ({channelCounts[ch]})
                    </span>
                  </button>
                );
              })}
            </div>

            <span className="text-[12px] font-mono text-[#64748B] tabular-nums">
              Showing {filteredDays.length} of {plan.days.length} days · {language.toUpperCase()}
            </span>
          </div>

          {/* Schedule Cards */}
          {isGenerating ? (
            <div className="flex flex-col gap-4 animate-pulse">
              {[1, 2, 3].map((s) => (
                <div
                  key={s}
                  className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-2xl p-5 flex flex-col gap-3"
                >
                  <div className="flex items-center gap-2">
                    <div className="h-6 w-20 bg-[#E2E8F0] rounded-md" />
                    <div className="h-6 w-28 bg-[#EEF2FF] rounded-full" />
                  </div>
                  <div className="h-5 w-64 bg-[#E2E8F0] rounded-md" />
                  <div className="h-16 w-full bg-[#F1F5F9] rounded-xl" />
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              {filteredDays.map((day) => {
                const { pillClass, Icon } = getChannelBadgeStyle(day.channel);
                const isReel = day.channel === 'Instagram Reel';
                const isCopied = copiedDayId === day.id;

                return (
                  <article
                    key={day.id}
                    className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-2xl p-5 flex flex-col gap-3.5 transition-colors hover:border-[#CBD5E1]"
                  >
                    {/* Card Top Metadata Row */}
                    <div className="flex flex-wrap items-center justify-between gap-2.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="px-2.5 py-1 rounded-lg bg-[#0F172A] text-white font-mono text-[12px] font-semibold tabular-nums">
                          Day {day.dayNumber} · {day.dayLabel}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[12px] font-semibold ${pillClass}`}
                        >
                          <Icon className="w-3.5 h-3.5" />
                          <span>{day.channel}</span>
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 text-[12px]">
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] font-mono text-[#475569] tabular-nums">
                          <Clock className="w-3.5 h-3.5 text-[#64748B]" />
                          <span>{day.bestPostingTime}</span>
                        </span>
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#ECFDF5] text-[#065F46] font-semibold">
                          <Target className="w-3.5 h-3.5 text-[#10B981]" />
                          <span>{day.targetKpi}</span>
                        </span>
                      </div>
                    </div>

                    {/* Content Theme Title */}
                    <div>
                      <h3 className="text-[15px] font-semibold text-[#0F172A]">
                        {day.contentTheme}
                      </h3>
                      {isReel && day.reelAngle && (
                        <p className="text-[12px] text-[#4F46E5] font-medium mt-0.5">
                          Reel Hook Angle: {day.reelAngle}
                        </p>
                      )}
                    </div>

                    {/* Ready-to-Copy Caption / WhatsApp Broadcast Box */}
                    <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex flex-col gap-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-semibold text-[#64748B]">
                          {day.channel === 'WhatsApp'
                            ? 'Ready-to-Send WhatsApp Broadcast'
                            : day.channel === 'Instagram Reel'
                              ? 'Ready-to-Copy Reel Caption'
                              : day.channel === 'Google Business'
                                ? 'Google Business Profile Post'
                                : 'Local Offer Promo Copy'}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopyDay(day)}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[12px] font-semibold border transition-colors cursor-pointer ${
                            isCopied
                              ? 'bg-[#ECFDF5] border-[#10B981]/40 text-[#065F46]'
                              : 'bg-[#FFFFFF] border-[#E2E8F0] text-[#0F172A] hover:border-[#4F46E5] hover:text-[#4F46E5]'
                          }`}
                        >
                          {isCopied ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-[#10B981]" />
                              <span>Copied!</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5 text-[#64748B]" />
                              <span>Copy</span>
                            </>
                          )}
                        </button>
                      </div>
                      <p className="text-[13px] text-[#334155] leading-[20px] whitespace-pre-line">
                        {day.copyText}
                      </p>
                    </div>

                    {/* Prominent Cross-Tab Handoff for Every Instagram Reel Card */}
                    {isReel && (
                      <div className="pt-1 flex items-center justify-between gap-3">
                        <span className="text-[12px] text-[#64748B]">
                          Pre-fills topic &amp; creative angle directly in Tab 2
                        </span>
                        <button
                          type="button"
                          onClick={() => handleBuildReel(day)}
                          className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-[#4F46E5] hover:bg-[#4338CA] text-white text-[13px] font-semibold transition-colors whitespace-nowrap cursor-pointer"
                        >
                          <span>Build in UGC Studio</span>
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* 3. Interactive ₹ Budget Allocator Card (Sticky Right Column) */}
        <aside className="col-span-12 xl:col-span-4 xl:sticky xl:top-20 flex flex-col gap-4">
          <div className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-2xl p-5 sm:p-6 flex flex-col gap-5">
            {/* Allocator Header */}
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

            {/* Inline Monthly Budget (₹) Input */}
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
                  onClick={handleResetSmartSplit}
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
                  onChange={(e) => handleBudgetInputChange(e.target.value)}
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

            {/* 4 Auto-Normalized Interactive Sliders */}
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
                      handleSliderChange(bucket.key, Number(e.target.value))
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

            {/* Deterministic Estimated Impact Summary */}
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
                  <p className="text-[11px] font-semibold text-[#64748B]">Est. Reach</p>
                  <p className="text-[18px] font-bold font-mono text-[#0F172A] tabular-nums mt-0.5">
                    {formatIndianNumber(allocation.totalEstimatedReach)}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
                  <p className="text-[11px] font-semibold text-[#64748B]">Est. Clicks</p>
                  <p className="text-[18px] font-bold font-mono text-[#0F172A] tabular-nums mt-0.5">
                    {formatIndianNumber(allocation.totalEstimatedClicks)}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-[#ECFDF5] border border-[#10B981]/25">
                  <p className="text-[11px] font-semibold text-[#065F46]">Est. Leads</p>
                  <p className="text-[18px] font-bold font-mono text-[#065F46] tabular-nums mt-0.5">
                    {formatIndianNumber(allocation.totalEstimatedLeads)}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-[#EEF2FF] border border-[#4F46E5]/20">
                  <p className="text-[11px] font-semibold text-[#4F46E5]">Est. CPL</p>
                  <p className="text-[18px] font-bold font-mono text-[#1E1B4B] tabular-nums mt-0.5">
                    {formatINR(allocation.estimatedCPL)}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
