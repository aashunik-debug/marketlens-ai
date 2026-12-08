import type {
  BrandDNA,
  BudgetAllocationResult,
  BudgetBucketBreakdown,
  BudgetBucketKey,
  BudgetSplitPercentages,
  BusinessProfile,
  CampaignObjective,
  CampaignPlan,
} from '../types';
import { VALIDATION_LIMITS } from '../constants/appConfig';
import { formatINR, formatIndianNumber } from './analytics';

export const BUDGET_BUCKET_META: Array<{
  key: BudgetBucketKey;
  label: string;
  description: string;
}> = [
  {
    key: 'paidReelsBoost',
    label: 'Paid Reels Boost',
    description: 'Hyperlocal 3–5km Instagram Reels reach & click ads',
  },
  {
    key: 'whatsappIncentives',
    label: 'WhatsApp & Offer Incentives',
    description: 'Broadcast offers, first-order perks & tasting redemptions',
  },
  {
    key: 'localCreators',
    label: 'Local Micro-Creators',
    description: 'Neighborhood food, fashion & lifestyle collab Reels',
  },
  {
    key: 'contentProduction',
    label: 'Content Production',
    description: 'Props, lighting, shoot setup & creative assets',
  },
];

export const DEFAULT_SMART_SPLIT: BudgetSplitPercentages = {
  paidReelsBoost: 45,
  whatsappIncentives: 25,
  localCreators: 20,
  contentProduction: 10,
};

const OBJECTIVE_SMART_SPLITS: Record<CampaignObjective, BudgetSplitPercentages> = {
  'Weekend Footfall': {
    paidReelsBoost: 45,
    whatsappIncentives: 25,
    localCreators: 20,
    contentProduction: 10,
  },
  'WhatsApp Orders': {
    paidReelsBoost: 40,
    whatsappIncentives: 35,
    localCreators: 15,
    contentProduction: 10,
  },
  'Free Trial Signups': {
    paidReelsBoost: 50,
    whatsappIncentives: 20,
    localCreators: 20,
    contentProduction: 10,
  },
  'Festive Offer Push': {
    paidReelsBoost: 40,
    whatsappIncentives: 30,
    localCreators: 20,
    contentProduction: 10,
  },
};

/**
 * Returns the recommended initial 100%-sum budget split preset for a campaign objective.
 */
export function getSmartSplitForObjective(
  objective: CampaignObjective
): BudgetSplitPercentages {
  return { ...(OBJECTIVE_SMART_SPLITS[objective] ?? DEFAULT_SMART_SPLIT) };
}

/**
 * Maps a Brand DNA Primary Goal label to one of the 4 structured Campaign Objectives.
 */
export function mapGoalToObjective(primaryGoal: string): CampaignObjective {
  const lower = (primaryGoal || '').toLowerCase();
  if (lower.includes('whatsapp') || lower.includes('order')) return 'WhatsApp Orders';
  if (lower.includes('trial') || lower.includes('signup') || lower.includes('gym')) {
    return 'Free Trial Signups';
  }
  if (lower.includes('festive') || lower.includes('catalog') || lower.includes('offer')) {
    return 'Festive Offer Push';
  }
  return 'Weekend Footfall';
}

/**
 * Clamps invalid, zero, or negative budgets to a safe positive INR fallback (min ₹500).
 */
export function sanitizePositiveBudget(
  value: number,
  fallback: number = VALIDATION_LIMITS.defaultBudgetINR
): number {
  if (!Number.isFinite(value) || value <= 0) return fallback;
  return Math.max(VALIDATION_LIMITS.minBudgetINR, Math.round(value));
}

/**
 * Pure deterministic normalizer: adjusts the 4 budget bucket percentages so they
 * ALWAYS sum strictly to 100% whenever a single slider (`changedKey`) moves.
 */
export function normalizeBudgetSplit(
  current: BudgetSplitPercentages,
  changedKey?: BudgetBucketKey,
  newValue?: number
): BudgetSplitPercentages {
  const keys: BudgetBucketKey[] = [
    'paidReelsBoost',
    'whatsappIncentives',
    'localCreators',
    'contentProduction',
  ];

  const draft: BudgetSplitPercentages = { ...current };

  if (changedKey !== undefined && newValue !== undefined) {
    const clampedNew = Math.max(0, Math.min(100, Math.round(newValue)));
    draft[changedKey] = clampedNew;

    const otherKeys = keys.filter((k) => k !== changedKey);
    const remainingTarget = 100 - clampedNew;
    const otherSum = otherKeys.reduce((acc, k) => acc + Math.max(0, draft[k]), 0);

    if (otherSum <= 0) {
      const baseShare = Math.floor(remainingTarget / otherKeys.length);
      let leftover = remainingTarget - baseShare * otherKeys.length;
      for (const k of otherKeys) {
        draft[k] = baseShare + (leftover > 0 ? 1 : 0);
        if (leftover > 0) leftover -= 1;
      }
    } else {
      let assigned = 0;
      const rawShares = otherKeys.map((k) => {
        const exact = (Math.max(0, draft[k]) / otherSum) * remainingTarget;
        const floored = Math.floor(exact);
        assigned += floored;
        return { key: k, floored, frac: exact - floored };
      });

      let remainder = remainingTarget - assigned;
      rawShares
        .slice()
        .sort((a, b) => b.frac - a.frac)
        .forEach((item) => {
          const add = remainder > 0 ? 1 : 0;
          draft[item.key] = item.floored + add;
          if (remainder > 0) remainder -= 1;
        });
    }

    return draft;
  }

  // General normalization when no single key is locked
  const total = keys.reduce((acc, k) => acc + Math.max(0, current[k]), 0);
  if (total <= 0) return { ...DEFAULT_SMART_SPLIT };

  let assigned = 0;
  const normalized: BudgetSplitPercentages = { ...current };
  const ranked = keys.map((k) => {
    const exact = (Math.max(0, current[k]) / total) * 100;
    const floored = Math.floor(exact);
    assigned += floored;
    return { key: k, floored, frac: exact - floored };
  });

  let remainder = 100 - assigned;
  ranked
    .slice()
    .sort((a, b) => b.frac - a.frac)
    .forEach((item) => {
      normalized[item.key] = item.floored + (remainder > 0 ? 1 : 0);
      if (remainder > 0) remainder -= 1;
    });

  return normalized;
}

// Deterministic Indian hyperlocal SMB performance coefficients per ₹1,000 invested
const BUCKET_COEFFICIENTS: Record<
  BudgetBucketKey,
  { reachPer1k: number; ctr: number; clickToLeadRate: number }
> = {
  paidReelsBoost: {
    reachPer1k: 5600,
    ctr: 0.048,
    clickToLeadRate: 0.11,
  },
  whatsappIncentives: {
    reachPer1k: 1850,
    ctr: 0.125,
    clickToLeadRate: 0.24,
  },
  localCreators: {
    reachPer1k: 4900,
    ctr: 0.056,
    clickToLeadRate: 0.125,
  },
  contentProduction: {
    reachPer1k: 1200,
    ctr: 0.04,
    clickToLeadRate: 0.09,
  },
};

const OBJECTIVE_MULTIPLIER: Record<CampaignObjective, number> = {
  'Weekend Footfall': 1.04,
  'WhatsApp Orders': 1.12,
  'Free Trial Signups': 1.08,
  'Festive Offer Push': 1.15,
};

/**
 * Pure deterministic calculator producing exact ₹ amounts (summing strictly to
 * totalBudgetINR) plus estimated Reach, Clicks, Leads, and CPL.
 */
export function calculateBudgetAllocation(
  monthlyBudgetINR: number,
  split: BudgetSplitPercentages,
  objective: CampaignObjective
): BudgetAllocationResult {
  const safeTotal = sanitizePositiveBudget(monthlyBudgetINR, 8000);
  const normalizedSplit = normalizeBudgetSplit(split);
  const objMult = OBJECTIVE_MULTIPLIER[objective] ?? 1.0;

  // Content production investment boosts overall creative efficiency by up to +14%
  const creativeQualityBoost =
    1 + Math.min(0.14, (normalizedSplit.contentProduction / 100) * 0.7);

  // Allocate exact ₹ amounts so sum === safeTotal
  let allocatedRupees = 0;
  const rawAmounts = BUDGET_BUCKET_META.map((meta) => {
    const pct = normalizedSplit[meta.key];
    const exact = (safeTotal * pct) / 100;
    const floored = Math.floor(exact);
    allocatedRupees += floored;
    return { key: meta.key, pct, floored, frac: exact - floored };
  });

  let rupeeDiff = safeTotal - allocatedRupees;
  const amountMap: Record<BudgetBucketKey, number> = {
    paidReelsBoost: 0,
    whatsappIncentives: 0,
    localCreators: 0,
    contentProduction: 0,
  };

  rawAmounts
    .slice()
    .sort((a, b) => b.frac - a.frac)
    .forEach((item) => {
      amountMap[item.key] = item.floored + (rupeeDiff > 0 ? 1 : 0);
      if (rupeeDiff > 0) rupeeDiff -= 1;
    });

  const buckets: BudgetBucketBreakdown[] = BUDGET_BUCKET_META.map((meta) => {
    const amountINR = amountMap[meta.key];
    const units = amountINR / 1000;
    const coeff = BUCKET_COEFFICIENTS[meta.key];

    const estimatedReach = Math.round(units * coeff.reachPer1k * objMult);
    const estimatedClicks = Math.round(
      estimatedReach * coeff.ctr * creativeQualityBoost
    );
    const estimatedLeads = Math.round(
      estimatedClicks * coeff.clickToLeadRate * objMult
    );

    return {
      key: meta.key,
      label: meta.label,
      description: meta.description,
      percent: normalizedSplit[meta.key],
      amountINR,
      estimatedReach,
      estimatedClicks,
      estimatedLeads,
    };
  });

  const totalEstimatedReach = buckets.reduce((sum, b) => sum + b.estimatedReach, 0);
  const totalEstimatedClicks = buckets.reduce((sum, b) => sum + b.estimatedClicks, 0);
  const totalEstimatedLeads = Math.max(
    1,
    buckets.reduce((sum, b) => sum + b.estimatedLeads, 0)
  );
  const estimatedCPL = Math.round(safeTotal / totalEstimatedLeads);

  return {
    totalBudgetINR: safeTotal,
    totalPercent: buckets.reduce((sum, b) => sum + b.percent, 0),
    buckets,
    totalEstimatedReach,
    totalEstimatedClicks,
    totalEstimatedLeads,
    estimatedCPL,
  };
}

/**
 * Generates a formatted Markdown campaign brief combining Brand DNA, budget split,
 * and day-by-day multi-channel execution copy for download.
 */
export function generateCampaignBriefMarkdown(
  profile: BusinessProfile,
  brandDNA: BrandDNA | null,
  plan: CampaignPlan,
  allocation: BudgetAllocationResult
): string {
  const lines: string[] = [
    `# MarketLens AI — ${plan.durationDays}-Day Campaign Brief`,
    '',
    `**Business:** ${profile.businessName}`,
    `**Category:** ${profile.category}`,
    `**Location:** ${profile.cityArea}`,
    `**Campaign Objective:** ${plan.objective}`,
    `**Key Offer:** ${profile.keyOffer}`,
    `**Language:** ${plan.language.toUpperCase()}`,
    `**Generated:** ${new Date(plan.generatedAt).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    })}`,
    '',
    '---',
    '',
    '## 1. Brand DNA Summary',
    '',
    `- **Positioning:** ${brandDNA?.positioning || 'Hyperlocal category leader.'}`,
    `- **Core USP:** ${brandDNA?.coreUSP || profile.keyOffer}`,
    `- **Tone of Voice:** ${brandDNA?.toneOfVoice || 'Warm, clear, and conversion-focused.'}`,
    `- **Brand Palette:** ${
      brandDNA?.colorPalette?.map((c) => `${c.name} (${c.hex})`).join(' · ') ||
      '#4F46E5 · #10B981 · #F59E0B'
    }`,
    '',
    '---',
    '',
    `## 2. Monthly Budget Allocation (${formatINR(allocation.totalBudgetINR)})`,
    '',
    '| Channel Bucket | Share (%) | Budget (₹) | Est. Reach | Est. Clicks | Est. Leads |',
    '| :--- | ---: | ---: | ---: | ---: | ---: |',
    ...allocation.buckets.map(
      (b) =>
        `| ${b.label} | ${b.percent}% | ${formatINR(b.amountINR)} | ${formatIndianNumber(
          b.estimatedReach
        )} | ${formatIndianNumber(b.estimatedClicks)} | ${formatIndianNumber(
          b.estimatedLeads
        )} |`
    ),
    `| **Total** | **${allocation.totalPercent}%** | **${formatINR(
      allocation.totalBudgetINR
    )}** | **${formatIndianNumber(
      allocation.totalEstimatedReach
    )}** | **${formatIndianNumber(
      allocation.totalEstimatedClicks
    )}** | **${formatIndianNumber(allocation.totalEstimatedLeads)}** |`,
    '',
    `> **Projected Blended Cost Per Lead (CPL):** ${formatINR(allocation.estimatedCPL)}`,
    '',
    '---',
    '',
    `## 3. Day-by-Day Multi-Channel Schedule (${plan.durationDays} Days)`,
    '',
    plan.summary,
    '',
  ];

  for (const day of plan.days) {
    lines.push(`### Day ${day.dayNumber} (${day.dayLabel}) — ${day.channel}`);
    lines.push(`- **Content Theme:** ${day.contentTheme}`);
    lines.push(`- **Best Posting Time:** ${day.bestPostingTime}`);
    lines.push(`- **Target KPI:** ${day.targetKpi}`);
    if (day.reelAngle) {
      lines.push(`- **UGC Reel Creative Angle:** ${day.reelAngle}`);
    }
    lines.push(`- **Ready-to-Copy Copy / Message:**`);
    lines.push('');
    lines.push(`> ${day.copyText.replace(/\n/g, '\n> ')}`);
    lines.push('');
  }

  lines.push('---');
  lines.push('*Exported from MarketLens AI — AI Marketing & Growth Command Center*');

  return lines.join('\n');
}
