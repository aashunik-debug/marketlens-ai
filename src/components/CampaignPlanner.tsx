import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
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
  createRequestSequenceGuard,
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
import { validatePositiveBudget } from '../utils/validation';
import { createPlannerToUgcHandoff } from '../utils/workflow';
import { downloadMarkdownFile } from '../utils/reportExporter';
import { CampaignControlsBar } from './planner/CampaignControlsBar';
import { CampaignDayCard } from './planner/CampaignDayCard';
import { BudgetAllocatorCard } from './planner/BudgetAllocatorCard';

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
  onPlanUpdated?: (plan: CampaignPlan) => void;
}

const CHANNEL_FILTERS: Array<'All' | CampaignChannel> = [
  'All',
  'Instagram Reel',
  'WhatsApp',
  'Google Business',
  'Local Offer',
];

export const CampaignPlanner = memo(function CampaignPlanner({
  profile,
  brandDNA,
  language,
  onUpdateMonthlyBudget,
  onBuildInUgcStudio,
  onPlanUpdated,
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
  const requestGuardRef = useRef(createRequestSequenceGuard());
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    onPlanUpdated?.(plan);
  }, [plan, onPlanUpdated]);

  useEffect(() => {
    const guard = requestGuardRef.current;
    return () => {
      guard.invalidate();
      abortControllerRef.current?.abort();
      if (copyTimeoutRef.current !== null) {
        window.clearTimeout(copyTimeoutRef.current);
      }
    };
  }, []);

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
      requestGuardRef.current.invalidate();
      abortControllerRef.current?.abort();
      const nextObj = mapGoalToObjective(profile.primaryGoal);
      setObjective(nextObj);
      setBudgetSplit(getSmartSplitForObjective(nextObj));
      setBudgetInput(String(sanitizePositiveBudget(profile.monthlyBudget, 8000)));
      setBudgetError(null);
      setChannelFilter('All');
      setGenerationNotice(null);
      setIsGenerating(false);
      setPlan(
        buildInitialCampaignPlan(profile, brandDNA, nextObj, durationDays, language)
      );
    }
  }, [profile, brandDNA, language, durationDays]);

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

  const handleBudgetInputChange = useCallback(
    (rawVal: string) => {
      setBudgetInput(rawVal);
      const check = validatePositiveBudget(rawVal, 'Monthly budget');
      if (!check.ok || check.value === undefined) {
        setBudgetError(
          check.error || 'Budget must be a positive number greater than ₹0.'
        );
        return;
      }
      setBudgetError(null);
      onUpdateMonthlyBudget(check.value);
    },
    [onUpdateMonthlyBudget]
  );

  const handleSliderChange = useCallback(
    (key: BudgetBucketKey, nextPct: number) => {
      setBudgetSplit((prev) => normalizeBudgetSplit(prev, key, nextPct));
    },
    []
  );

  const handleResetSmartSplit = useCallback(() => {
    setBudgetSplit(getSmartSplitForObjective(objective));
  }, [objective]);

  const handleDurationSwitch = useCallback(
    (nextDuration: CampaignDurationDays) => {
      setDurationDays(nextDuration);
      setChannelFilter('All');
      setPlan(
        buildInitialCampaignPlan(
          profile,
          brandDNA,
          objective,
          nextDuration,
          language
        )
      );
    },
    [profile, brandDNA, objective, language]
  );

  const handleObjectiveChange = useCallback((nextObjective: CampaignObjective) => {
    setObjective(nextObjective);
    setBudgetSplit(getSmartSplitForObjective(nextObjective));
  }, []);

  const handleGeneratePlan = useCallback(async () => {
    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;
    const reqId = requestGuardRef.current.next();

    setIsGenerating(true);
    setGenerationNotice(null);
    try {
      const result = await generateCampaignPlan(
        { ...profile, monthlyBudget: numericBudget },
        brandDNA,
        objective,
        durationDays,
        language,
        controller.signal
      );
      if (!requestGuardRef.current.isCurrent(reqId) || controller.signal.aborted) {
        return;
      }
      setPlan(result.plan);
      setChannelFilter('All');
      if (result.usedFallback && result.notice) {
        setGenerationNotice(result.notice);
      }
    } finally {
      if (requestGuardRef.current.isCurrent(reqId)) {
        setIsGenerating(false);
      }
    }
  }, [profile, numericBudget, brandDNA, objective, durationDays, language]);

  const handleCopyDay = useCallback(async (day: CampaignDayItem) => {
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
  }, []);

  const handleBuildReel = useCallback(
    (day: CampaignDayItem) => {
      const handoff = createPlannerToUgcHandoff(day);
      onBuildInUgcStudio(handoff.topic, handoff.angle, handoff.sourceLabel);
    },
    [onBuildInUgcStudio]
  );

  const handleExportMarkdown = useCallback(() => {
    const markdown = generateCampaignBriefMarkdown(
      { ...profile, monthlyBudget: numericBudget },
      brandDNA,
      plan,
      allocation
    );
    const slug = (profile.businessName || 'campaign')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-');
    downloadMarkdownFile(
      `marketlens-ai-campaign-brief-${slug}-${plan.durationDays}d.md`,
      markdown
    );
  }, [profile, numericBudget, brandDNA, plan, allocation]);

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
      <CampaignControlsBar
        plan={plan}
        objective={objective}
        durationDays={durationDays}
        isGenerating={isGenerating}
        generationNotice={generationNotice}
        onObjectiveChange={handleObjectiveChange}
        onDurationSwitch={handleDurationSwitch}
        onGeneratePlan={handleGeneratePlan}
        onExportMarkdown={handleExportMarkdown}
      />

      <div className="grid grid-cols-12 gap-6 items-start">
        <section
          aria-busy={isGenerating}
          className="col-span-12 xl:col-span-8 flex flex-col gap-4"
        >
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
              Showing {filteredDays.length} of {plan.days.length} days ·{' '}
              {language.toUpperCase()}
            </span>
          </div>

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
              {filteredDays.map((day) => (
                <CampaignDayCard
                  key={day.id}
                  day={day}
                  isCopied={copiedDayId === day.id}
                  onCopyDay={handleCopyDay}
                  onBuildReel={handleBuildReel}
                />
              ))}
            </div>
          )}
        </section>

        <BudgetAllocatorCard
          allocation={allocation}
          objective={objective}
          budgetInput={budgetInput}
          budgetError={budgetError}
          onBudgetInputChange={handleBudgetInputChange}
          onSliderChange={handleSliderChange}
          onResetSmartSplit={handleResetSmartSplit}
        />
      </div>
    </div>
  );
});
