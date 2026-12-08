import type {
  AnalyticsKpiSummary,
  BrandDNA,
  BusinessProfile,
  CampaignPlan,
  GrowthDiagnosticsReport,
  HookComparisonSummary,
  Language,
  UgcCreativePack,
} from '../types';
import { formatINR, formatIndianNumber } from './analytics';
import { stripUnsafeHtmlAndScripts } from './validation';

export interface GrowthReportContext {
  profile: BusinessProfile;
  brandDNA: BrandDNA | null;
  language: Language;
  ugcCreative?: UgcCreativePack | null;
  selectedHookId?: string | null;
  campaignPlan?: CampaignPlan | null;
  analyticsSummary?: AnalyticsKpiSummary | null;
  hookComparison?: HookComparisonSummary | null;
  diagnostics?: GrowthDiagnosticsReport | null;
  generatedAtIso?: string;
}

const LANGUAGE_LABELS: Record<Language, string> = {
  en: 'English',
  hinglish: 'Hinglish',
  hi: 'Hindi (हिंदी)',
  mr: 'Marathi (मराठी)',
};

function cleanText(raw: string | undefined | null, fallback: string): string {
  const sanitized = stripUnsafeHtmlAndScripts(raw ?? '');
  return sanitized.length > 0 ? sanitized : fallback;
}

/**
 * Generates a clean, URL-safe `.md` filename strictly branded for MarketLens AI.
 */
export function buildGrowthReportFilename(businessName: string): string {
  const cleaned = stripUnsafeHtmlAndScripts(businessName || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  const slug = cleaned || 'business';
  return `marketlens-ai-growth-report-${slug}.md`;
}

/**
 * Compiles the active business's Brand DNA, selected UGC Hook/Script, 7-Day Campaign Sprint,
 * Deterministic KPI Scorecard, and AI Growth Coach Action Plan into a clean Markdown report.
 */
export function compileFullGrowthReportMarkdown(
  ctx: GrowthReportContext
): string {
  const name = cleanText(ctx.profile.businessName, 'Untitled Business');
  const category = cleanText(ctx.profile.category, 'Local SMB');
  const city = cleanText(ctx.profile.cityArea, 'India');
  const audience = cleanText(ctx.profile.targetAudience, 'Local buyers');
  const goal = cleanText(ctx.profile.primaryGoal, 'Local Growth');
  const offer = cleanText(ctx.profile.keyOffer, 'Introductory local offer');
  const budgetStr = formatINR(ctx.profile.monthlyBudget);
  const langLabel = LANGUAGE_LABELS[ctx.language] ?? 'English';
  const generatedStamp = ctx.generatedAtIso || new Date().toISOString();

  const lines: string[] = [
    `# MarketLens AI — Full Executive Growth Report`,
    ``,
    `**Business:** ${name} (${category})`,
    `**Location:** ${city}`,
    `**Primary Goal:** ${goal} | **Monthly Ad Budget:** ${budgetStr}/mo | **Language:** ${langLabel}`,
    `**Target Audience:** ${audience}`,
    `**Hero Offer:** ${offer}`,
    `**Generated:** ${generatedStamp}`,
    ``,
    `---`,
    ``,
    `## 1. Brand DNA Blueprint`,
  ];

  if (ctx.brandDNA) {
    lines.push(
      `- **Positioning:** ${cleanText(ctx.brandDNA.positioning, 'Not generated yet')}`,
      `- **Tone of Voice:** ${cleanText(ctx.brandDNA.toneOfVoice, 'Warm & local-first')}`,
      `- **Core USP:** ${cleanText(ctx.brandDNA.coreUSP, offer)}`,
      ``,
      `### Top Buyer Pain Points`
    );
    const painPoints =
      ctx.brandDNA.buyerPainPoints?.length > 0
        ? ctx.brandDNA.buyerPainPoints
        : ['Lack of trustworthy local options'];
    painPoints.forEach((pt, idx) => {
      lines.push(`${idx + 1}. ${cleanText(pt, 'Key customer friction point')}`);
    });

    if (ctx.brandDNA.colorPalette?.length > 0) {
      lines.push(
        ``,
        `### Brand Palette`,
        ctx.brandDNA.colorPalette
          .map(
            (swatch) =>
              `- **${cleanText(swatch.role, 'Accent')}** — ${cleanText(swatch.name, 'Swatch')} (\`${cleanText(swatch.hex, '#4F46E5')}\`)`
          )
          .join('\n')
      );
    }
  } else {
    lines.push(
      `_Brand DNA has not been synthesized yet. Run "Generate Brand DNA" in Tab 1 to populate this section._`
    );
  }

  lines.push(``, `---`, ``, `## 2. UGC Reel Studio Strategy`);

  if (ctx.ugcCreative && ctx.ugcCreative.hooks.length > 0) {
    const activeHook =
      ctx.ugcCreative.hooks.find((h) => h.id === ctx.selectedHookId) ??
      ctx.ugcCreative.hooks[0];
    const activeScript =
      ctx.ugcCreative.scripts['Founder Story'] ??
      ctx.ugcCreative.scripts['Fast Product Demo'];

    lines.push(
      `- **Campaign Topic:** ${cleanText(ctx.ugcCreative.topic, offer)}`,
      `- **Reel Duration:** ${ctx.ugcCreative.duration}s`,
      `- **Selected Viral Hook (${cleanText(activeHook.type, 'Hook')}, Score ${activeHook.compositeScore}/100):** "${cleanText(activeHook.text, offer)}"`,
      `- **Why It Works:** ${cleanText(activeHook.whyItWorks, 'High 0–3s local retention.')}`,
      ``
    );

    if (activeScript?.scenes?.length) {
      lines.push(`### Timed Scene Script (${cleanText(activeScript.style, 'Reel Script')})`);
      activeScript.scenes.forEach((scene) => {
        lines.push(
          `- **${cleanText(scene.timeRange, '0:00–0:05')} — ${cleanText(scene.title, 'Scene')}**: "${cleanText(scene.spokenLine, '')}" _(Caption: ${cleanText(scene.onScreenCaption, '')})_`
        );
      });
    }
  } else {
    lines.push(
      `- **Recommended 0–3s Hook:** "Why ${city} buyers switch to ${name} for ${offer}"`,
      `- **Format:** 15s 9:16 Vertical UGC Reel with bold safe-margin captions & WhatsApp CTA.`
    );
  }

  lines.push(``, `---`, ``, `## 3. Campaign Sprint Schedule`);

  if (ctx.campaignPlan && ctx.campaignPlan.days.length > 0) {
    lines.push(
      `**Objective:** ${cleanText(ctx.campaignPlan.objective, goal)} (${ctx.campaignPlan.durationDays}-Day Sprint)`,
      `**Strategy Summary:** ${cleanText(ctx.campaignPlan.summary, 'Hyperlocal multi-channel rollout.')}`,
      ``
    );
    ctx.campaignPlan.days.slice(0, 7).forEach((day) => {
      lines.push(
        `- **${cleanText(day.dayLabel, `Day ${day.dayNumber}`)} [${cleanText(day.channel, 'Instagram Reel')}]** — ${cleanText(day.contentTheme, 'Campaign Touchpoint')} _(${cleanText(day.bestPostingTime, 'Evening')} · KPI: ${cleanText(day.targetKpi, 'Leads')})_`
      );
    });
  } else {
    lines.push(
      `_No custom sprint saved yet. Open Tab 3 (Campaign Planner) to generate a tailored 7-Day or 14-Day schedule for ${budgetStr}/mo._`
    );
  }

  lines.push(``, `---`, ``, `## 4. Deterministic KPI Scorecard`);

  if (ctx.analyticsSummary && ctx.analyticsSummary.totalSpend > 0) {
    const s = ctx.analyticsSummary;
    lines.push(
      `| Metric | Verified Value |`,
      `| :--- | :--- |`,
      `| Total Ad Spend | ${formatINR(s.totalSpend)} |`,
      `| Total Revenue | ${formatINR(s.totalRevenue)} |`,
      `| Return on Ad Spend (ROAS) | ${s.roas.toFixed(2)}x |`,
      `| Cost Per Lead (CPL) | ${formatINR(s.cpl)} |`,
      `| Impressions / Clicks | ${formatIndianNumber(s.totalImpressions)} / ${formatIndianNumber(s.totalClicks)} (${s.ctrPct}% CTR) |`,
      `| WhatsApp Leads / Orders | ${formatIndianNumber(s.totalLeads)} / ${formatIndianNumber(s.totalOrders)} (${s.conversionRatePct}% Click→Order) |`,
      `| Avg 3-Sec Hook Retention | ${s.avgRetention3sPct}% |`
    );

    if (ctx.hookComparison) {
      lines.push(
        ``,
        `**Hook A vs Hook B:** Winning variant is **${ctx.hookComparison.winningHook}** (Hook A ${ctx.hookComparison.hookA.avgRetention3sPct}% 3s hold vs Hook B ${ctx.hookComparison.hookB.avgRetention3sPct}% 3s hold).`
      );
    }
  } else {
    lines.push(
      `_No live campaign result rows recorded yet. Load Sample Campaign Data or upload a CSV in Tab 4._`
    );
  }

  lines.push(``, `---`, ``, `## 5. AI Growth Coach Action Plan`);

  if (ctx.diagnostics && ctx.diagnostics.actions.length > 0) {
    lines.push(
      `**Primary Bottleneck:** ${cleanText(ctx.diagnostics.bottleneckHeadline, 'Optimize opening 0–3s hook retention.')}`,
      `**Projected Lift:** ${cleanText(ctx.diagnostics.projectedMonthlyLiftSummary, 'Higher ROAS & lower CPL.')}`,
      ``
    );
    ctx.diagnostics.actions.forEach((act) => {
      lines.push(
        `- **${cleanText(act.priority, 'Priority')} (${cleanText(act.impactTag, '+ROAS')}) — ${cleanText(act.title, 'Action')}**: ${cleanText(act.fixExplanation, '')} _(Est. Lift: ${cleanText(act.projectedLift, 'Positive')})_`
      );
    });
  } else {
    lines.push(
      `- **Priority 1:** Replace weak 0–3s video opener with direct visual proof of ${offer}.`,
      `- **Priority 2:** Add high-contrast local captions for muted Instagram Reels viewers in ${city}.`,
      `- **Priority 3:** Pre-fill the WhatsApp offer message on the link CTA to cut lead drop-off.`
    );
  }

  lines.push(
    ``,
    `---`,
    `_Exported from **MarketLens AI** — AI Marketing & Growth Command Center_`
  );

  return lines.join('\n');
}

/**
 * Triggers a client-side download for a Markdown file and revokes the temporary Blob URL immediately.
 */
export function downloadMarkdownFile(filename: string, content: string): void {
  if (typeof document === 'undefined' || typeof URL === 'undefined') return;
  const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
