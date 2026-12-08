import type {
  AnalyticsKpiSummary,
  BusinessProfile,
  CampaignResultRow,
  CsvParseResult,
  DailySpendRevenuePoint,
  FunnelStageDatum,
  HookComparisonSummary,
  HookVariant,
  HookVariantMetrics,
  ProductImage,
} from '../types';
import {
  MAX_IMAGE_FILE_SIZE_BYTES,
  MAX_UPLOADED_IMAGES,
  sanitizeCsvCell,
  validateImageFile,
  validateNonNegativeNumber,
} from './validation';

export const MAX_PRODUCT_IMAGES = MAX_UPLOADED_IMAGES;
export const MAX_IMAGE_SIZE_BYTES = MAX_IMAGE_FILE_SIZE_BYTES;

/**
 * Safely divides two finite numbers, returning `0` on zero/negative denominators or non-finite inputs.
 */
export function safeDivide(numerator: number, denominator: number): number {
  if (
    !Number.isFinite(numerator) ||
    !Number.isFinite(denominator) ||
    denominator <= 0
  ) {
    return 0;
  }
  const result = numerator / denominator;
  return Number.isFinite(result) ? result : 0;
}

/**
 * Formats a numeric amount into Indian Rupee (INR) notation with Indian lakh/crore grouping.
 */
export function formatINR(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.max(0, Math.round(amount)) : 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(safe);
}

/**
 * Formats a number using standard Indian digit grouping (`en-IN`).
 */
export function formatIndianNumber(value: number): string {
  const safe = Number.isFinite(value) ? value : 0;
  return new Intl.NumberFormat('en-IN').format(safe);
}

/**
 * Computes Return on Ad Spend (`revenue / spend`) rounded to 2 decimal places.
 */
export function calculateROAS(revenue: number, spend: number): number {
  const ratio = safeDivide(revenue, spend);
  return Number(ratio.toFixed(2));
}

/**
 * Computes Cost Per Lead (`spend / leads`) rounded to the nearest rupee.
 */
export function calculateCPL(spend: number, leads: number): number {
  return Math.round(safeDivide(spend, leads));
}

/**
 * Computes Click-Through Rate percentage (`clicks / impressions * 100`) rounded to 1 decimal place.
 */
export function calculateCTR(clicks: number, impressions: number): number {
  return Number((safeDivide(clicks, impressions) * 100).toFixed(1));
}

/**
 * Computes Click-to-Order Conversion Rate percentage (`orders / clicks * 100`) rounded to 1 decimal place.
 */
export function calculateConversionRate(orders: number, clicks: number): number {
  return Number((safeDivide(orders, clicks) * 100).toFixed(1));
}

/**
 * Aggregates campaign result rows into deterministic KPI totals, ratios, and bottleneck stage.
 */
export function computeAnalyticsSummary(
  rows: CampaignResultRow[]
): AnalyticsKpiSummary {
  if (!Array.isArray(rows) || rows.length === 0) {
    return {
      totalSpend: 0,
      totalRevenue: 0,
      totalImpressions: 0,
      totalClicks: 0,
      totalLeads: 0,
      totalOrders: 0,
      roas: 0,
      cpl: 0,
      ctrPct: 0,
      clickToLeadPct: 0,
      leadToOrderPct: 0,
      conversionRatePct: 0,
      avgRetention3sPct: 0,
      worstDropOffStage: 'No Data Yet',
    };
  }

  let totalSpend = 0;
  let totalRevenue = 0;
  let totalImpressions = 0;
  let totalClicks = 0;
  let totalLeads = 0;
  let totalOrders = 0;
  let weightedRetentionSum = 0;
  let simpleRetentionSum = 0;

  for (const row of rows) {
    const spend = Number.isFinite(row.spend) ? Math.max(0, row.spend) : 0;
    const revenue = Number.isFinite(row.revenue) ? Math.max(0, row.revenue) : 0;
    const impressions = Number.isFinite(row.impressions)
      ? Math.max(0, row.impressions)
      : 0;
    const clicks = Number.isFinite(row.clicks) ? Math.max(0, row.clicks) : 0;
    const leads = Number.isFinite(row.leads) ? Math.max(0, row.leads) : 0;
    const orders = Number.isFinite(row.orders) ? Math.max(0, row.orders) : 0;
    const retention = Number.isFinite(row.retention3sPct)
      ? Math.min(100, Math.max(0, row.retention3sPct))
      : 0;

    totalSpend += spend;
    totalRevenue += revenue;
    totalImpressions += impressions;
    totalClicks += clicks;
    totalLeads += leads;
    totalOrders += orders;
    weightedRetentionSum += retention * impressions;
    simpleRetentionSum += retention;
  }

  const roas = calculateROAS(totalRevenue, totalSpend);
  const cpl = calculateCPL(totalSpend, totalLeads);
  const ctrPct = calculateCTR(totalClicks, totalImpressions);
  const clickToLeadPct = Number(
    (safeDivide(totalLeads, totalClicks) * 100).toFixed(1)
  );
  const leadToOrderPct = Number(
    (safeDivide(totalOrders, totalLeads) * 100).toFixed(1)
  );
  const conversionRatePct = calculateConversionRate(totalOrders, totalClicks);
  const avgRetention3sPct = Number(
    (totalImpressions > 0
      ? safeDivide(weightedRetentionSum, totalImpressions)
      : safeDivide(simpleRetentionSum, rows.length)
    ).toFixed(1)
  );

  // Identify largest bottleneck stage relative to Indian SMB benchmarks
  let worstDropOffStage = 'Healthy Funnel';
  if (totalImpressions === 0) {
    worstDropOffStage = 'No Impressions';
  } else if (ctrPct < 5.5) {
    worstDropOffStage = 'Drop-off at Clicks';
  } else if (clickToLeadPct < 10) {
    worstDropOffStage = 'Drop-off at WhatsApp';
  } else if (leadToOrderPct < 28) {
    worstDropOffStage = 'Drop-off at Orders';
  } else {
    worstDropOffStage = 'Drop-off at Clicks';
  }

  return {
    totalSpend: Math.round(totalSpend),
    totalRevenue: Math.round(totalRevenue),
    totalImpressions: Math.round(totalImpressions),
    totalClicks: Math.round(totalClicks),
    totalLeads: Math.round(totalLeads),
    totalOrders: Math.round(totalOrders),
    roas,
    cpl,
    ctrPct,
    clickToLeadPct,
    leadToOrderPct,
    conversionRatePct,
    avgRetention3sPct,
    worstDropOffStage,
  };
}

/**
 * Builds the 4-stage conversion funnel series (Impressions → Link Clicks → WA Leads → Orders)
 * with stage-to-stage drop-off percentages for Recharts visualization.
 */
export function computeFunnelStages(
  summary: AnalyticsKpiSummary
): FunnelStageDatum[] {
  const imp = summary.totalImpressions;
  const clk = summary.totalClicks;
  const leads = summary.totalLeads;
  const orders = summary.totalOrders;

  const impShare = imp > 0 ? 100 : 0;
  const clkShare = Number((safeDivide(clk, imp) * 100).toFixed(1));
  const leadShare = Number((safeDivide(leads, imp) * 100).toFixed(2));
  const orderShare = Number((safeDivide(orders, imp) * 100).toFixed(2));

  // Log-proportioned visual bar widths (18..100) so Orders remain clearly readable next to Impressions
  const toVisualScore = (count: number, maxCount: number): number => {
    if (count <= 0 || maxCount <= 0) return 0;
    const ratio = Math.log10(count + 1) / Math.log10(maxCount + 1);
    return Math.max(12, Math.min(100, Math.round(ratio * 100)));
  };

  return [
    {
      stage: '1. Impressions',
      shortLabel: 'Impressions',
      count: imp,
      visualScore: imp > 0 ? 100 : 0,
      shareOfTopPct: impShare,
      conversionFromPrevPct: imp > 0 ? 100 : 0,
      dropOffFromPrevPct: 0,
      barColor: '#4F46E5',
      subLabel: '100% reach baseline',
    },
    {
      stage: '2. Reel Link Clicks',
      shortLabel: 'Link Clicks',
      count: clk,
      visualScore: toVisualScore(clk, imp),
      shareOfTopPct: clkShare,
      conversionFromPrevPct: summary.ctrPct,
      dropOffFromPrevPct:
        imp > 0 ? Number(Math.max(0, 100 - summary.ctrPct).toFixed(1)) : 0,
      barColor: '#F59E0B',
      subLabel: `${summary.ctrPct}% CTR`,
    },
    {
      stage: '3. WhatsApp Leads',
      shortLabel: 'WA Leads',
      count: leads,
      visualScore: toVisualScore(leads, imp),
      shareOfTopPct: leadShare,
      conversionFromPrevPct: summary.clickToLeadPct,
      dropOffFromPrevPct:
        clk > 0
          ? Number(Math.max(0, 100 - summary.clickToLeadPct).toFixed(1))
          : 0,
      barColor: '#4F46E5',
      subLabel: `${summary.clickToLeadPct}% of clicks`,
    },
    {
      stage: '4. Completed Orders',
      shortLabel: 'Orders',
      count: orders,
      visualScore: toVisualScore(orders, imp),
      shareOfTopPct: orderShare,
      conversionFromPrevPct: summary.leadToOrderPct,
      dropOffFromPrevPct:
        leads > 0
          ? Number(Math.max(0, 100 - summary.leadToOrderPct).toFixed(1))
          : 0,
      barColor: '#10B981',
      subLabel: `${summary.leadToOrderPct}% close rate`,
    },
  ];
}

function summarizeHookVariant(
  rows: CampaignResultRow[],
  variant: HookVariant
): HookVariantMetrics {
  const subset = rows.filter((r) => r.hookVariant === variant);
  if (subset.length === 0) {
    return {
      variant,
      rows: 0,
      spend: 0,
      revenue: 0,
      impressions: 0,
      clicks: 0,
      leads: 0,
      orders: 0,
      avgRetention3sPct: 0,
      ctrPct: 0,
      roas: 0,
      cpl: 0,
    };
  }

  let spend = 0;
  let revenue = 0;
  let impressions = 0;
  let clicks = 0;
  let leads = 0;
  let orders = 0;
  let weightedRet = 0;
  let simpleRet = 0;

  for (const r of subset) {
    spend += Math.max(0, r.spend);
    revenue += Math.max(0, r.revenue);
    impressions += Math.max(0, r.impressions);
    clicks += Math.max(0, r.clicks);
    leads += Math.max(0, r.leads);
    orders += Math.max(0, r.orders);
    weightedRet += Math.min(100, Math.max(0, r.retention3sPct)) * Math.max(0, r.impressions);
    simpleRet += Math.min(100, Math.max(0, r.retention3sPct));
  }

  const avgRetention3sPct = Number(
    (impressions > 0
      ? safeDivide(weightedRet, impressions)
      : safeDivide(simpleRet, subset.length)
    ).toFixed(1)
  );

  return {
    variant,
    rows: subset.length,
    spend: Math.round(spend),
    revenue: Math.round(revenue),
    impressions: Math.round(impressions),
    clicks: Math.round(clicks),
    leads: Math.round(leads),
    orders: Math.round(orders),
    avgRetention3sPct,
    ctrPct: calculateCTR(clicks, impressions),
    roas: calculateROAS(revenue, spend),
    cpl: calculateCPL(spend, leads),
  };
}

/**
 * Compares Hook A vs Hook B across weighted 3-sec retention, CTR, ROAS, and CPL,
 * deterministically identifying the winning and weak hook variants.
 */
export function computeHookComparison(
  rows: CampaignResultRow[]
): HookComparisonSummary {
  const hookA = summarizeHookVariant(rows, 'Hook A');
  const hookB = summarizeHookVariant(rows, 'Hook B');

  const scoreA = hookA.avgRetention3sPct * 0.55 + hookA.ctrPct * 4.5 + hookA.roas * 6;
  const scoreB = hookB.avgRetention3sPct * 0.55 + hookB.ctrPct * 4.5 + hookB.roas * 6;

  let winningHook: HookVariant | 'Tie' = 'Tie';
  let weakHook: HookVariant | null = null;

  if (hookA.rows === 0 && hookB.rows === 0) {
    winningHook = 'Tie';
    weakHook = null;
  } else if (hookB.rows === 0) {
    winningHook = 'Hook A';
    weakHook = 'Hook B';
  } else if (hookA.rows === 0) {
    winningHook = 'Hook B';
    weakHook = 'Hook A';
  } else if (Math.abs(scoreA - scoreB) < 0.5) {
    winningHook = 'Tie';
    weakHook = hookA.avgRetention3sPct <= hookB.avgRetention3sPct ? 'Hook A' : 'Hook B';
  } else if (scoreA > scoreB) {
    winningHook = 'Hook A';
    weakHook = 'Hook B';
  } else {
    winningHook = 'Hook B';
    weakHook = 'Hook A';
  }

  const retentionDeltaPct = Number(
    Math.abs(hookA.avgRetention3sPct - hookB.avgRetention3sPct).toFixed(1)
  );
  const ctrDeltaPct = Number(Math.abs(hookA.ctrPct - hookB.ctrPct).toFixed(1));

  return {
    hookA,
    hookB,
    winningHook,
    weakHook,
    retentionDeltaPct,
    ctrDeltaPct,
  };
}

function formatShortDateLabel(rawDate: string): string {
  const parsed = new Date(rawDate);
  if (!Number.isNaN(parsed.getTime())) {
    return parsed.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
    });
  }
  return rawDate;
}

/**
 * Aggregates campaign spend, revenue, leads, orders, and ROAS chronologically by date.
 */
export function computeDailySpendRevenue(
  rows: CampaignResultRow[]
): DailySpendRevenuePoint[] {
  const byDate = new Map<
    string,
    { spend: number; revenue: number; leads: number; orders: number }
  >();

  for (const row of rows) {
    const key = row.date.trim() || 'Unknown';
    const curr = byDate.get(key) ?? { spend: 0, revenue: 0, leads: 0, orders: 0 };
    curr.spend += Math.max(0, row.spend);
    curr.revenue += Math.max(0, row.revenue);
    curr.leads += Math.max(0, row.leads);
    curr.orders += Math.max(0, row.orders);
    byDate.set(key, curr);
  }

  return Array.from(byDate.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, agg]) => ({
      date,
      label: formatShortDateLabel(date),
      spend: Math.round(agg.spend),
      revenue: Math.round(agg.revenue),
      roas: calculateROAS(agg.revenue, agg.spend),
      leads: Math.round(agg.leads),
      orders: Math.round(agg.orders),
    }));
}

/**
 * Generates deterministic 7-day Hook A vs Hook B sample campaign performance rows
 * calibrated to the active Indian SMB preset or custom monthly budget.
 */
export function buildSampleCampaignRows(
  profile: BusinessProfile
): CampaignResultRow[] {
  const nameLower = (profile.businessName || '').toLowerCase();
  const idLower = (profile.id || '').toLowerCase();
  const monthly = Math.max(4000, profile.monthlyBudget || 8000);

  const isKatha = nameLower.includes('katha') || idLower.includes('katha');
  const isKalaVastra =
    nameLower.includes('kalavastra') ||
    idLower.includes('kalavastra') ||
    nameLower.includes('handloom');
  const isApexFit =
    nameLower.includes('apexfit') ||
    idLower.includes('apexfit') ||
    nameLower.includes('fitness');

  const weeklyBudget = isKatha
    ? 8000
    : isKalaVastra
      ? 15000
      : isApexFit
        ? 12000
        : Math.max(3500, Math.round(monthly * 0.45));

  const aov = isKatha
    ? 640
    : isKalaVastra
      ? 2450
      : isApexFit
        ? 1850
        : 950;

  // Build 7 consecutive dates ending yesterday
  const dates: string[] = [];
  const base = new Date();
  base.setHours(0, 0, 0, 0);
  for (let offset = 7; offset >= 1; offset--) {
    const d = new Date(base);
    d.setDate(base.getDate() - offset);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    dates.push(`${yyyy}-${mm}-${dd}`);
  }

  // Daily spend weights (Fri-Sun ramp)
  const dayWeights = [0.11, 0.12, 0.13, 0.14, 0.16, 0.18, 0.16];
  const hookARetentions = [61, 63, 64, 65, 66, 68, 65];
  const hookBRetentions = [35, 37, 36, 39, 40, 41, 38];
  const hookACtrs = [0.068, 0.071, 0.074, 0.072, 0.078, 0.082, 0.075];
  const hookBCtrs = [0.032, 0.034, 0.031, 0.036, 0.038, 0.039, 0.035];

  const rows: CampaignResultRow[] = [];

  dates.forEach((date, idx) => {
    const daySpend = weeklyBudget * dayWeights[idx];
    const spendA = Math.round(daySpend * 0.56);
    const spendB = Math.round(daySpend * 0.44);

    // Hook A: High-retention winning hook
    const impA = Math.round(spendA * 7.8);
    const clicksA = Math.max(12, Math.round(impA * hookACtrs[idx]));
    const leadsA = Math.max(3, Math.round(clicksA * 0.115));
    const ordersA = Math.max(1, Math.round(leadsA * 0.36));
    const revA = Math.max(
      Math.round(spendA * 4.4),
      Math.round(ordersA * aov)
    );

    // Hook B: Weak opening 0-3s hook (clear bottleneck)
    const impB = Math.round(spendB * 7.1);
    const clicksB = Math.max(6, Math.round(impB * hookBCtrs[idx]));
    const leadsB = Math.max(1, Math.round(clicksB * 0.072));
    const ordersB = Math.max(1, Math.round(leadsB * 0.24));
    const revB = Math.max(
      Math.round(spendB * 1.45),
      Math.round(ordersB * aov * 0.72)
    );

    rows.push({
      id: `sample-${date}-A`,
      date,
      hookVariant: 'Hook A',
      spend: spendA,
      impressions: impA,
      retention3sPct: hookARetentions[idx],
      clicks: clicksA,
      leads: leadsA,
      orders: ordersA,
      revenue: revA,
    });

    rows.push({
      id: `sample-${date}-B`,
      date,
      hookVariant: 'Hook B',
      spend: spendB,
      impressions: impB,
      retention3sPct: hookBRetentions[idx],
      clicks: clicksB,
      leads: leadsB,
      orders: ordersB,
      revenue: revB,
    });
  });

  return rows;
}

export const SAMPLE_CSV_HEADERS = [
  'Date',
  'Hook Variant',
  'Spend',
  'Impressions',
  '3-Sec Retention %',
  'Reel Link Clicks',
  'WhatsApp Leads',
  'Completed Orders',
  'Revenue',
] as const;

export function generateSampleCampaignCsv(profile: BusinessProfile): string {
  const rows = buildSampleCampaignRows(profile);
  const lines = [
    SAMPLE_CSV_HEADERS.join(','),
    ...rows.map((r) =>
      [
        r.date,
        r.hookVariant,
        r.spend,
        r.impressions,
        r.retention3sPct,
        r.clicks,
        r.leads,
        r.orders,
        r.revenue,
      ].join(',')
    ),
  ];
  return lines.join('\n');
}

export interface ManualRowValidationResult {
  ok: boolean;
  row?: CampaignResultRow;
  error?: string;
}

function normalizeHookVariant(raw: string): HookVariant | null {
  const lower = raw.trim().toLowerCase();
  if (lower === 'hook a' || lower === 'a' || lower === 'variant a') {
    return 'Hook A';
  }
  if (lower === 'hook b' || lower === 'b' || lower === 'variant b') {
    return 'Hook B';
  }
  return null;
}

export function validateManualCampaignRow(input: {
  date: string;
  hookVariant: string;
  spend: string;
  impressions: string;
  retention3sPct: string;
  clicks: string;
  leads: string;
  orders: string;
  revenue: string;
}): ManualRowValidationResult {
  const date = sanitizeCsvCell(input.date);
  if (!date) {
    return { ok: false, error: 'Please enter a valid campaign date.' };
  }

  const hookVariant = normalizeHookVariant(sanitizeCsvCell(input.hookVariant));
  if (!hookVariant) {
    return { ok: false, error: 'Hook Variant must be "Hook A" or "Hook B".' };
  }

  const spendCheck = validateNonNegativeNumber(input.spend, 'Spend');
  const impCheck = validateNonNegativeNumber(input.impressions, 'Impressions');
  const retCheck = validateNonNegativeNumber(
    input.retention3sPct,
    '3-Sec Hook Retention %',
    100
  );
  const clicksCheck = validateNonNegativeNumber(input.clicks, 'Reel Link Clicks');
  const leadsCheck = validateNonNegativeNumber(input.leads, 'WhatsApp Leads');
  const ordersCheck = validateNonNegativeNumber(input.orders, 'Completed Orders');
  const revCheck = validateNonNegativeNumber(input.revenue, 'Revenue');

  for (const check of [
    spendCheck,
    impCheck,
    retCheck,
    clicksCheck,
    leadsCheck,
    ordersCheck,
    revCheck,
  ]) {
    if (!check.ok || check.value === undefined) {
      return {
        ok: false,
        error:
          check.error ||
          'All numeric fields must be valid non-negative numbers (no NaN or negatives).',
      };
    }
  }

  const spend = spendCheck.value!;
  const impressions = impCheck.value!;
  const retention3sPct = retCheck.value!;
  const clicks = clicksCheck.value!;
  const leads = leadsCheck.value!;
  const orders = ordersCheck.value!;
  const revenue = revCheck.value!;

  if (clicks > impressions && impressions > 0) {
    return {
      ok: false,
      error: 'Reel Link Clicks cannot exceed total Impressions.',
    };
  }

  return {
    ok: true,
    row: {
      id: `manual-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      date,
      hookVariant,
      spend: Math.round(spend),
      impressions: Math.round(impressions),
      retention3sPct: Number(retention3sPct.toFixed(1)),
      clicks: Math.round(clicks),
      leads: Math.round(leads),
      orders: Math.round(orders),
      revenue: Math.round(revenue),
    },
  };
}

function splitCsvLine(line: string): string[] {
  const cells: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      cells.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  cells.push(current.trim());
  return cells;
}

const HEADER_ALIASES: Record<
  | 'date'
  | 'hookVariant'
  | 'spend'
  | 'impressions'
  | 'retention3sPct'
  | 'clicks'
  | 'leads'
  | 'orders'
  | 'revenue',
  string[]
> = {
  date: ['date', 'day', 'campaign date'],
  hookVariant: ['hook variant', 'hook', 'variant'],
  spend: ['spend', 'spend (inr)', 'spend inr', 'spend ₹', 'ad spend'],
  impressions: ['impressions', 'views', 'reach'],
  retention3sPct: [
    '3-sec retention %',
    '3-sec hook retention %',
    '3s retention %',
    '3-sec retention',
    'retention %',
    'retention',
  ],
  clicks: ['reel link clicks', 'link clicks', 'clicks'],
  leads: ['whatsapp leads', 'leads', 'wa leads'],
  orders: ['completed orders', 'orders', 'conversions'],
  revenue: ['revenue', 'revenue (inr)', 'revenue inr', 'revenue ₹', 'sales'],
};

const FRIENDLY_HEADER_NAMES: Record<keyof typeof HEADER_ALIASES, string> = {
  date: 'Date',
  hookVariant: 'Hook Variant',
  spend: 'Spend',
  impressions: 'Impressions',
  retention3sPct: '3-Sec Retention %',
  clicks: 'Reel Link Clicks',
  leads: 'WhatsApp Leads',
  orders: 'Completed Orders',
  revenue: 'Revenue',
};

/**
 * Parses and strictly validates a campaign CSV string, enforcing required headers,
 * non-negative numeric fields, and formula-injection sanitization.
 */
export function parseCampaignCsv(csvText: string): CsvParseResult {
  const normalized = (csvText || '').replace(/^\uFEFF/, '').trim();
  if (!normalized) {
    return {
      ok: false,
      rows: [],
      errors: ['CSV file is empty. Upload a file with headers and at least one data row.'],
    };
  }

  const lines = normalized
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  if (lines.length < 2) {
    return {
      ok: false,
      rows: [],
      errors: ['CSV must include a header row and at least one campaign result row.'],
    };
  }

  const rawHeaders = splitCsvLine(lines[0]).map((h) => h.toLowerCase().trim());
  const columnMap: Partial<Record<keyof typeof HEADER_ALIASES, number>> = {};
  const missingHeaders: string[] = [];

  (Object.keys(HEADER_ALIASES) as Array<keyof typeof HEADER_ALIASES>).forEach(
    (key) => {
      const idx = rawHeaders.findIndex((h) => HEADER_ALIASES[key].includes(h));
      if (idx === -1) {
        missingHeaders.push(FRIENDLY_HEADER_NAMES[key]);
      } else {
        columnMap[key] = idx;
      }
    }
  );

  if (missingHeaders.length > 0) {
    return {
      ok: false,
      rows: [],
      errors: [
        `Missing required CSV header(s): ${missingHeaders.join(', ')}. Download the Sample CSV for the exact template.`,
      ],
    };
  }

  const rows: CampaignResultRow[] = [];
  const errors: string[] = [];

  for (let i = 1; i < lines.length; i++) {
    const lineNo = i + 1;
    const cells = splitCsvLine(lines[i]);
    if (cells.length < rawHeaders.length) {
      errors.push(
        `Row ${lineNo}: Malformed CSV row (expected ${rawHeaders.length} columns, got ${cells.length}).`
      );
      continue;
    }

    const validated = validateManualCampaignRow({
      date: cells[columnMap.date!] ?? '',
      hookVariant: cells[columnMap.hookVariant!] ?? '',
      spend: cells[columnMap.spend!] ?? '',
      impressions: cells[columnMap.impressions!] ?? '',
      retention3sPct: cells[columnMap.retention3sPct!] ?? '',
      clicks: cells[columnMap.clicks!] ?? '',
      leads: cells[columnMap.leads!] ?? '',
      orders: cells[columnMap.orders!] ?? '',
      revenue: cells[columnMap.revenue!] ?? '',
    });

    if (!validated.ok || !validated.row) {
      errors.push(`Row ${lineNo}: ${validated.error || 'Invalid row values.'}`);
      continue;
    }

    rows.push({
      ...validated.row,
      id: `csv-${lineNo}-${Date.now()}`,
    });
  }

  if (errors.length > 0) {
    return {
      ok: false,
      rows: [],
      errors: errors.slice(0, 5),
    };
  }

  if (rows.length === 0) {
    return {
      ok: false,
      rows: [],
      errors: ['No valid data rows were found in the uploaded CSV.'],
    };
  }

  return {
    ok: true,
    rows,
    errors: [],
  };
}

export function normalizeHex(hex: string, fallback = '#4F46E5'): string {
  const cleaned = (hex || '').trim();
  if (/^#[0-9A-Fa-f]{6}$/.test(cleaned)) {
    return cleaned.toUpperCase();
  }
  if (/^[0-9A-Fa-f]{6}$/.test(cleaned)) {
    return `#${cleaned.toUpperCase()}`;
  }
  return fallback;
}

export function estimateDataUrlKB(dataUrl: string): number {
  const commaIdx = dataUrl.indexOf(',');
  const payload = commaIdx >= 0 ? dataUrl.slice(commaIdx + 1) : dataUrl;
  return Math.max(1, Math.round((payload.length * 3) / 4 / 1024));
}

export async function compressImageFile(
  file: File,
  existingCount = 0
): Promise<ProductImage> {
  const check = validateImageFile(file, existingCount);
  if (!check.ok) {
    throw new Error(check.error || `"${file.name}" is not a valid image file.`);
  }

  const rawDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error(`Failed to read "${file.name}".`));
    reader.readAsDataURL(file);
  });

  // Compress via offscreen canvas to keep localStorage fast and payloads lightweight
  const compressedDataUrl = await new Promise<string>((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const maxDim = 900;
      let { width, height } = img;
      if (width > maxDim || height > maxDim) {
        const scale = Math.min(maxDim / width, maxDim / height);
        width = Math.round(width * scale);
        height = Math.round(height * scale);
      }
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(rawDataUrl);
        return;
      }
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, width, height);
      ctx.drawImage(img, 0, 0, width, height);
      const output = canvas.toDataURL('image/jpeg', 0.78);
      resolve(output);
    };
    img.onerror = () => reject(new Error(`Could not decode "${file.name}".`));
    img.src = rawDataUrl;
  });

  return {
    id: `img-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    name: file.name,
    dataUrl: compressedDataUrl,
    sizeKB: estimateDataUrlKB(compressedDataUrl),
  };
}

export interface BrandedCardSpec {
  brand: string;
  title: string;
  subtitle: string;
  priceTag: string;
  bgFrom: string;
  bgTo: string;
  accent: string;
  ink: string;
  motif: 'coffee' | 'fabric' | 'fitness';
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function createBrandedSvgCardDataUrl(spec: BrandedCardSpec): string {
  const motifGraphic =
    spec.motif === 'coffee'
      ? `
        <g transform="translate(260, 56)" opacity="0.92">
          <rect x="18" y="34" width="64" height="58" rx="14" fill="${spec.accent}" fill-opacity="0.22" stroke="${spec.accent}" stroke-width="2.5"/>
          <path d="M82 46 H94 C102 46 106 52 106 60 C106 68 102 74 94 74 H82" fill="none" stroke="${spec.accent}" stroke-width="2.5" stroke-linecap="round"/>
          <path d="M36 22 C36 14 44 14 44 6 M54 22 C54 14 62 14 62 6" fill="none" stroke="${spec.accent}" stroke-width="2.5" stroke-linecap="round"/>
          <line x1="12" y1="100" x2="88" y2="100" stroke="${spec.accent}" stroke-width="2.5" stroke-linecap="round"/>
        </g>`
      : spec.motif === 'fabric'
        ? `
        <g transform="translate(265, 52)" opacity="0.92">
          <rect x="14" y="14" width="80" height="80" rx="12" fill="${spec.accent}" fill-opacity="0.16" stroke="${spec.accent}" stroke-width="2.5"/>
          <path d="M54 24 L80 54 L54 84 L28 54 Z" fill="${spec.accent}" fill-opacity="0.25" stroke="${spec.accent}" stroke-width="2"/>
          <circle cx="54" cy="54" r="9" fill="${spec.accent}"/>
          <path d="M14 34 H94 M14 74 H94" stroke="${spec.accent}" stroke-width="1.5" stroke-dasharray="4 4"/>
        </g>`
        : `
        <g transform="translate(256, 56)" opacity="0.95">
          <rect x="12" y="32" width="14" height="44" rx="4" fill="${spec.accent}"/>
          <rect x="29" y="22" width="12" height="64" rx="4" fill="${spec.accent}" fill-opacity="0.75"/>
          <rect x="41" y="48" width="38" height="12" rx="3" fill="${spec.accent}"/>
          <rect x="79" y="22" width="12" height="64" rx="4" fill="${spec.accent}" fill-opacity="0.75"/>
          <rect x="94" y="32" width="14" height="44" rx="4" fill="${spec.accent}"/>
        </g>`;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="280" viewBox="0 0 400 280">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${spec.bgFrom}"/>
      <stop offset="100%" stop-color="${spec.bgTo}"/>
    </linearGradient>
  </defs>
  <rect width="400" height="280" rx="16" fill="url(#bg)"/>
  <circle cx="340" cy="40" r="92" fill="${spec.accent}" fill-opacity="0.09"/>
  <circle cx="30" cy="255" r="76" fill="${spec.accent}" fill-opacity="0.08"/>
  ${motifGraphic}
  <rect x="24" y="24" width="146" height="24" rx="12" fill="${spec.accent}" fill-opacity="0.14"/>
  <text x="36" y="40" fill="${spec.accent}" font-family="Inter, system-ui, sans-serif" font-size="11" font-weight="700" letter-spacing="0.4">${escapeXml(spec.brand.toUpperCase().slice(0, 20))}</text>
  <text x="24" y="138" fill="${spec.ink}" font-family="Inter, system-ui, sans-serif" font-size="22" font-weight="700">${escapeXml(spec.title)}</text>
  <text x="24" y="164" fill="${spec.ink}" fill-opacity="0.72" font-family="Inter, system-ui, sans-serif" font-size="13" font-weight="500">${escapeXml(spec.subtitle)}</text>
  <rect x="24" y="210" width="176" height="36" rx="10" fill="${spec.accent}"/>
  <text x="40" y="233" fill="#FFFFFF" font-family="Inter, system-ui, sans-serif" font-size="13" font-weight="700">${escapeXml(spec.priceTag)}</text>
</svg>`;

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

