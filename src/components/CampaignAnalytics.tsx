import { memo, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  BrainCircuit,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  CreditCard,
  Database,
  Download,
  Loader2,
  Plus,
  RefreshCw,
  Sparkles,
  Trash2,
  TrendingUp,
  Trophy,
  Upload,
  X,
} from 'lucide-react';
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
  BrandDNA,
  BusinessProfile,
  CampaignResultRow,
  GrowthDiagnosticsReport,
  HookVariant,
  Language,
} from '../types';
import {
  buildSampleCampaignRows,
  computeAnalyticsSummary,
  computeDailySpendRevenue,
  computeFunnelStages,
  computeHookComparison,
  formatINR,
  formatIndianNumber,
  generateSampleCampaignCsv,
  parseCampaignCsv,
  validateManualCampaignRow,
} from '../utils/analytics';
import {
  buildInitialGrowthDiagnostics,
  generateGrowthDiagnostics,
} from '../services/geminiService';
import { createAnalyticsToUgcHandoff } from '../utils/workflow';

interface CampaignAnalyticsProps {
  profile: BusinessProfile;
  brandDNA: BrandDNA | null;
  language: Language;
  onSendToUgcStudio: (
    topic: string,
    angle: string | undefined,
    sourceLabel: string
  ) => void;
}

function getTodayIsoDate(): string {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export const CampaignAnalytics = memo(function CampaignAnalytics({
  profile,
  brandDNA,
  language,
  onSendToUgcStudio,
}: CampaignAnalyticsProps) {
  const [rows, setRows] = useState<CampaignResultRow[]>(() =>
    buildSampleCampaignRows(profile)
  );
  const [dataSourceLabel, setDataSourceLabel] = useState<string>(
    '7-Day Sample Campaign Results'
  );
  const [dataAlert, setDataAlert] = useState<{
    type: 'error' | 'success';
    messages: string[];
  } | null>(null);
  const [showManualForm, setShowManualForm] = useState(false);
  const [showDataLog, setShowDataLog] = useState(false);

  // Manual entry form fields
  const [manualDate, setManualDate] = useState<string>(() => getTodayIsoDate());
  const [manualHook, setManualHook] = useState<HookVariant>('Hook A');
  const [manualSpend, setManualSpend] = useState<string>('1800');
  const [manualImpressions, setManualImpressions] = useState<string>('14500');
  const [manualRetention, setManualRetention] = useState<string>('64');
  const [manualClicks, setManualClicks] = useState<string>('1050');
  const [manualLeads, setManualLeads] = useState<string>('118');
  const [manualOrders, setManualOrders] = useState<string>('41');
  const [manualRevenue, setManualRevenue] = useState<string>('8200');
  const [manualFormError, setManualFormError] = useState<string | null>(null);

  const csvInputRef = useRef<HTMLInputElement>(null);

  // Close Quick-Add manual entry form on Escape key
  useEffect(() => {
    if (!showManualForm) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowManualForm(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showManualForm]);

  // Deterministic analytics calculations strictly via src/utils/analytics.ts
  const summary = useMemo(() => computeAnalyticsSummary(rows), [rows]);
  const funnelStages = useMemo(() => computeFunnelStages(summary), [summary]);
  const hookComparison = useMemo(() => computeHookComparison(rows), [rows]);
  const dailyPoints = useMemo(() => computeDailySpendRevenue(rows), [rows]);

  // AI Growth Diagnostics state
  const [diagnostics, setDiagnostics] = useState<GrowthDiagnosticsReport>(() =>
    buildInitialGrowthDiagnostics(
      profile,
      brandDNA,
      computeAnalyticsSummary(buildSampleCampaignRows(profile)),
      computeHookComparison(buildSampleCampaignRows(profile)),
      language
    )
  );
  const [isRunningDiagnostics, setIsRunningDiagnostics] = useState(false);
  const [diagnosticsNotice, setDiagnosticsNotice] = useState<string | null>(null);

  // Auto-refresh tailored sample results when switching business preset
  const prevPresetKeyRef = useRef<string>(`${profile.id}:${profile.businessName}`);
  useEffect(() => {
    const key = `${profile.id}:${profile.businessName}`;
    if (prevPresetKeyRef.current !== key) {
      prevPresetKeyRef.current = key;
      const freshRows = buildSampleCampaignRows(profile);
      setRows(freshRows);
      setDataSourceLabel('7-Day Sample Campaign Results');
      setDataAlert(null);
      setDiagnosticsNotice(null);
      const nextSummary = computeAnalyticsSummary(freshRows);
      const nextHooks = computeHookComparison(freshRows);
      setDiagnostics(
        buildInitialGrowthDiagnostics(
          profile,
          brandDNA,
          nextSummary,
          nextHooks,
          language
        )
      );
    }
  }, [profile, brandDNA, language]);

  // Keep fallback diagnostics synced when data rows or language change (unless user just ran Gemini for this exact dataset)
  const prevLangRef = useRef<Language>(language);
  useEffect(() => {
    if (prevLangRef.current !== language) {
      prevLangRef.current = language;
      setDiagnostics(
        buildInitialGrowthDiagnostics(
          profile,
          brandDNA,
          summary,
          hookComparison,
          language
        )
      );
      setDiagnosticsNotice(null);
    }
  }, [language, profile, brandDNA, summary, hookComparison]);

  const handleLoadSampleData = () => {
    const sampleRows = buildSampleCampaignRows(profile);
    setRows(sampleRows);
    setDataSourceLabel('7-Day Sample Campaign Results');
    setDataAlert({
      type: 'success',
      messages: [
        `Loaded ${sampleRows.length} realistic 7-day rows (Hook A vs Hook B) for ${profile.businessName}.`,
      ],
    });
    const nextSummary = computeAnalyticsSummary(sampleRows);
    const nextHooks = computeHookComparison(sampleRows);
    setDiagnostics(
      buildInitialGrowthDiagnostics(
        profile,
        brandDNA,
        nextSummary,
        nextHooks,
        language
      )
    );
    setDiagnosticsNotice(null);
  };

  const handleDownloadSampleCsv = () => {
    const csvContent = generateSampleCampaignCsv(profile);
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const slug = (profile.businessName || 'business')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-');
    const link = document.createElement('a');
    link.href = url;
    link.download = `marketlens-ai-sample-campaign-${slug}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleCsvFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (!file.name.toLowerCase().endsWith('.csv') && file.type !== 'text/csv') {
      setDataAlert({
        type: 'error',
        messages: ['Please upload a valid .csv file.'],
      });
      return;
    }

    try {
      const text = await file.text();
      const parsed = parseCampaignCsv(text);
      if (!parsed.ok) {
        setDataAlert({
          type: 'error',
          messages: parsed.errors,
        });
        return;
      }

      setRows(parsed.rows);
      setDataSourceLabel(`CSV: ${file.name}`);
      setDataAlert({
        type: 'success',
        messages: [
          `Imported ${parsed.rows.length} validated rows from "${file.name}". All KPIs and charts updated.`,
        ],
      });

      const nextSummary = computeAnalyticsSummary(parsed.rows);
      const nextHooks = computeHookComparison(parsed.rows);
      setDiagnostics(
        buildInitialGrowthDiagnostics(
          profile,
          brandDNA,
          nextSummary,
          nextHooks,
          language
        )
      );
      setDiagnosticsNotice(null);
    } catch {
      setDataAlert({
        type: 'error',
        messages: ['Could not read the selected CSV file. Please try again.'],
      });
    }
  };

  const handleAddManualRow = (e: React.FormEvent) => {
    e.preventDefault();
    setManualFormError(null);

    const result = validateManualCampaignRow({
      date: manualDate,
      hookVariant: manualHook,
      spend: manualSpend,
      impressions: manualImpressions,
      retention3sPct: manualRetention,
      clicks: manualClicks,
      leads: manualLeads,
      orders: manualOrders,
      revenue: manualRevenue,
    });

    if (!result.ok || !result.row) {
      setManualFormError(result.error || 'Please check your numeric inputs.');
      return;
    }

    const nextRows = [...rows, result.row];
    setRows(nextRows);
    setDataSourceLabel('Custom + Sample Campaign Data');
    setDataAlert({
      type: 'success',
      messages: [
        `Added ${result.row.hookVariant} entry for ${result.row.date} (${formatINR(result.row.spend)} spend → ${formatINR(result.row.revenue)} revenue).`,
      ],
    });
    setShowManualForm(false);

    const nextSummary = computeAnalyticsSummary(nextRows);
    const nextHooks = computeHookComparison(nextRows);
    setDiagnostics(
      buildInitialGrowthDiagnostics(
        profile,
        brandDNA,
        nextSummary,
        nextHooks,
        language
      )
    );
  };

  const handleDeleteRow = (rowId: string) => {
    const nextRows = rows.filter((r) => r.id !== rowId);
    setRows(nextRows);
    const nextSummary = computeAnalyticsSummary(nextRows);
    const nextHooks = computeHookComparison(nextRows);
    setDiagnostics(
      buildInitialGrowthDiagnostics(
        profile,
        brandDNA,
        nextSummary,
        nextHooks,
        language
      )
    );
  };

  const handleRunDiagnostics = async () => {
    if (rows.length === 0) {
      setDataAlert({
        type: 'error',
        messages: ['Add or load campaign results before running AI Growth Diagnostics.'],
      });
      return;
    }
    setIsRunningDiagnostics(true);
    setDiagnosticsNotice(null);
    try {
      const result = await generateGrowthDiagnostics(
        profile,
        brandDNA,
        summary,
        hookComparison,
        language
      );
      setDiagnostics(result.report);
      if (result.usedFallback && result.notice) {
        setDiagnosticsNotice(result.notice);
      }
    } finally {
      setIsRunningDiagnostics(false);
    }
  };

  const handleFixWeakHook = () => {
    const handoff = createAnalyticsToUgcHandoff(diagnostics);
    onSendToUgcStudio(handoff.topic, handoff.angle, handoff.sourceLabel);
  };

  // Grouped chart data for Hook A vs Hook B Comparison (3-Sec Retention % & CTR %)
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

  const isRoasPositive = summary.roas >= 2.0;

  return (
    <div className="flex flex-col gap-6">
      {/* 1. Data Input Controls Card */}
      <section className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-2xl p-5 sm:p-6 flex flex-col gap-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#EEF2FF] text-[#4F46E5] flex items-center justify-center shrink-0">
              <BarChart3 className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-[16px] font-semibold text-[#0F172A] tracking-[-0.1px]">
                  Campaign Performance Data
                </h2>
                <span className="px-2.5 py-0.5 rounded-full bg-[#F1F5F9] border border-[#E2E8F0] text-[#475569] font-mono text-[11px] font-medium tabular-nums">
                  {rows.length} rows · {dailyPoints.length} days
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-[#ECFDF5] text-[#065F46] text-[11px] font-semibold">
                  {dataSourceLabel}
                </span>
              </div>
              <p className="text-[13px] text-[#475569] mt-0.5">
                All KPIs, funnel drop-offs, and Hook A/B ratios for{' '}
                <strong className="font-semibold text-[#0F172A]">
                  {profile.businessName}
                </strong>{' '}
                are calculated deterministically before AI coaching.
              </p>
            </div>
          </div>

          {/* Action Toolbar */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleLoadSampleData}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#4F46E5] hover:bg-[#4338CA] text-white text-[13px] font-semibold transition-colors whitespace-nowrap cursor-pointer"
            >
              <Database className="w-4 h-4" />
              <span>Load Sample Campaign Results</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setManualFormError(null);
                setShowManualForm((prev) => !prev);
              }}
              className={`inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg border text-[13px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                showManualForm
                  ? 'bg-[#EEF2FF] border-[#4F46E5] text-[#4F46E5]'
                  : 'bg-[#FFFFFF] border-[#E2E8F0] hover:bg-[#F8FAFC] text-[#0F172A]'
              }`}
            >
              <Plus className="w-4 h-4" />
              <span>Quick Add Row</span>
            </button>

            <input
              ref={csvInputRef}
              type="file"
              accept=".csv,text/csv"
              onChange={handleCsvFileChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => csvInputRef.current?.click()}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#FFFFFF] border border-[#E2E8F0] hover:bg-[#F8FAFC] text-[#0F172A] text-[13px] font-semibold transition-colors whitespace-nowrap cursor-pointer"
            >
              <Upload className="w-4 h-4 text-[#4F46E5]" />
              <span>Upload CSV</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadSampleCsv}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#FFFFFF] border border-[#E2E8F0] hover:bg-[#F8FAFC] text-[#475569] hover:text-[#0F172A] text-[13px] font-semibold transition-colors whitespace-nowrap cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Download Sample CSV</span>
            </button>
          </div>
        </div>

        {/* Inline Validation / Import Alert */}
        {dataAlert && (
          <div
            role="alert"
            aria-live="polite"
            className={`rounded-xl px-4 py-3 flex items-start justify-between gap-3 border ${
              dataAlert.type === 'error'
                ? 'bg-[#FEF2F2] border-[#DC2626]/30 text-[#991B1B]'
                : 'bg-[#ECFDF5] border-[#10B981]/30 text-[#065F46]'
            }`}
          >
            <div className="flex items-start gap-2.5 text-[12px]">
              {dataAlert.type === 'error' ? (
                <AlertTriangle className="w-4 h-4 text-[#DC2626] shrink-0 mt-0.5" />
              ) : (
                <CheckCircle2 className="w-4 h-4 text-[#10B981] shrink-0 mt-0.5" />
              )}
              <div className="flex flex-col gap-0.5">
                {dataAlert.messages.map((msg, i) => (
                  <span key={i}>{msg}</span>
                ))}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setDataAlert(null)}
              aria-label="Dismiss notification"
              className="shrink-0 opacity-75 hover:opacity-100 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Quick-Add Manual Entry Form */}
        {showManualForm && (
          <form
            onSubmit={handleAddManualRow}
            className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex flex-col gap-4"
          >
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-[14px] font-semibold text-[#0F172A]">
                  Quick-Add Daily Hook Result
                </h3>
                <p className="text-[12px] text-[#64748B]">
                  Enter non-negative daily campaign metrics — charts and KPIs update immediately.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowManualForm(false)}
                className="text-[#64748B] hover:text-[#0F172A] cursor-pointer"
                aria-label="Close manual entry form"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {manualFormError && (
              <div
                role="alert"
                aria-live="polite"
                className="px-3.5 py-2.5 rounded-lg bg-[#FEF2F2] border border-[#DC2626]/30 text-[12px] font-medium text-[#991B1B] flex items-center gap-2"
              >
                <AlertTriangle className="w-4 h-4 text-[#DC2626] shrink-0" />
                <span>{manualFormError}</span>
              </div>
            )}

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
              <div className="flex flex-col gap-1">
                <label
                  htmlFor="manual-date"
                  className="text-[11px] font-semibold text-[#475569]"
                >
                  Date
                </label>
                <input
                  id="manual-date"
                  type="date"
                  value={manualDate}
                  onChange={(e) => setManualDate(e.target.value)}
                  className="px-3 py-2 rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] text-[13px] text-[#0F172A] focus:outline-none focus:border-[#4F46E5]"
                  required
                />
              </div>

              <div className="flex flex-col gap-1">
                <label
                  htmlFor="manual-hook"
                  className="text-[11px] font-semibold text-[#475569]"
                >
                  Hook Variant
                </label>
                <select
                  id="manual-hook"
                  value={manualHook}
                  onChange={(e) => setManualHook(e.target.value as HookVariant)}
                  className="px-3 py-2 rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] text-[13px] text-[#0F172A] focus:outline-none focus:border-[#4F46E5]"
                >
                  <option value="Hook A">Hook A</option>
                  <option value="Hook B">Hook B</option>
                </select>
              </div>

              <div className="flex flex-col gap-1">
                <label
                  htmlFor="manual-spend"
                  className="text-[11px] font-semibold text-[#475569]"
                >
                  Spend (₹)
                </label>
                <input
                  id="manual-spend"
                  type="number"
                  min={0}
                  step="any"
                  value={manualSpend}
                  onChange={(e) => setManualSpend(e.target.value)}
                  className="px-3 py-2 rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] text-[13px] font-mono tabular-nums text-[#0F172A] focus:outline-none focus:border-[#4F46E5]"
                  required
                />
              </div>

              <div className="flex flex-col gap-1">
                <label
                  htmlFor="manual-impressions"
                  className="text-[11px] font-semibold text-[#475569]"
                >
                  Impressions
                </label>
                <input
                  id="manual-impressions"
                  type="number"
                  min={0}
                  step="1"
                  value={manualImpressions}
                  onChange={(e) => setManualImpressions(e.target.value)}
                  className="px-3 py-2 rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] text-[13px] font-mono tabular-nums text-[#0F172A] focus:outline-none focus:border-[#4F46E5]"
                  required
                />
              </div>

              <div className="flex flex-col gap-1">
                <label
                  htmlFor="manual-retention"
                  className="text-[11px] font-semibold text-[#475569]"
                >
                  3-Sec Retention %
                </label>
                <input
                  id="manual-retention"
                  type="number"
                  min={0}
                  max={100}
                  step="0.1"
                  value={manualRetention}
                  onChange={(e) => setManualRetention(e.target.value)}
                  className="px-3 py-2 rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] text-[13px] font-mono tabular-nums text-[#0F172A] focus:outline-none focus:border-[#4F46E5]"
                  required
                />
              </div>

              <div className="flex flex-col gap-1">
                <label
                  htmlFor="manual-clicks"
                  className="text-[11px] font-semibold text-[#475569]"
                >
                  Reel Link Clicks
                </label>
                <input
                  id="manual-clicks"
                  type="number"
                  min={0}
                  step="1"
                  value={manualClicks}
                  onChange={(e) => setManualClicks(e.target.value)}
                  className="px-3 py-2 rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] text-[13px] font-mono tabular-nums text-[#0F172A] focus:outline-none focus:border-[#4F46E5]"
                  required
                />
              </div>

              <div className="flex flex-col gap-1">
                <label
                  htmlFor="manual-leads"
                  className="text-[11px] font-semibold text-[#475569]"
                >
                  WhatsApp Leads
                </label>
                <input
                  id="manual-leads"
                  type="number"
                  min={0}
                  step="1"
                  value={manualLeads}
                  onChange={(e) => setManualLeads(e.target.value)}
                  className="px-3 py-2 rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] text-[13px] font-mono tabular-nums text-[#0F172A] focus:outline-none focus:border-[#4F46E5]"
                  required
                />
              </div>

              <div className="flex flex-col gap-1">
                <label
                  htmlFor="manual-orders"
                  className="text-[11px] font-semibold text-[#475569]"
                >
                  Completed Orders
                </label>
                <input
                  id="manual-orders"
                  type="number"
                  min={0}
                  step="1"
                  value={manualOrders}
                  onChange={(e) => setManualOrders(e.target.value)}
                  className="px-3 py-2 rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] text-[13px] font-mono tabular-nums text-[#0F172A] focus:outline-none focus:border-[#4F46E5]"
                  required
                />
              </div>

              <div className="flex flex-col gap-1">
                <label
                  htmlFor="manual-revenue"
                  className="text-[11px] font-semibold text-[#475569]"
                >
                  Revenue (₹)
                </label>
                <input
                  id="manual-revenue"
                  type="number"
                  min={0}
                  step="any"
                  value={manualRevenue}
                  onChange={(e) => setManualRevenue(e.target.value)}
                  className="px-3 py-2 rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] text-[13px] font-mono tabular-nums text-[#0F172A] focus:outline-none focus:border-[#4F46E5]"
                  required
                />
              </div>

              <div className="flex items-end">
                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-[#4F46E5] hover:bg-[#4338CA] text-white text-[13px] font-semibold transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Entry</span>
                </button>
              </div>
            </div>
          </form>
        )}

        {/* Collapsible Campaign Data Log Toggle */}
        <div className="pt-2 border-t border-[#E2E8F0] flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setShowDataLog((prev) => !prev)}
            className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#475569] hover:text-[#4F46E5] transition-colors cursor-pointer"
          >
            {showDataLog ? (
              <ChevronUp className="w-4 h-4" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
            <span>
              {showDataLog ? 'Hide' : 'Inspect'} Campaign Results Table ({rows.length} rows)
            </span>
          </button>
          <span className="text-[11px] text-[#64748B] hidden sm:inline">
            CSV columns: Date, Hook Variant, Spend, Impressions, 3-Sec Retention %, Reel Link Clicks, WhatsApp Leads, Completed Orders, Revenue
          </span>
        </div>

        {showDataLog && (
          <div className="overflow-x-auto rounded-xl border border-[#E2E8F0]">
            <table className="w-full text-left border-collapse text-[12px]">
              <thead>
                <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#475569] font-semibold">
                  <th className="py-2.5 px-3">Date</th>
                  <th className="py-2.5 px-3">Hook</th>
                  <th className="py-2.5 px-3 text-right">Spend</th>
                  <th className="py-2.5 px-3 text-right">Impressions</th>
                  <th className="py-2.5 px-3 text-right">3s Hold</th>
                  <th className="py-2.5 px-3 text-right">Clicks</th>
                  <th className="py-2.5 px-3 text-right">WA Leads</th>
                  <th className="py-2.5 px-3 text-right">Orders</th>
                  <th className="py-2.5 px-3 text-right">Revenue</th>
                  <th className="py-2.5 px-2 text-center">Remove</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {rows.map((r) => (
                  <tr key={r.id} className="hover:bg-[#F8FAFC]">
                    <td className="py-2 px-3 font-mono text-[#0F172A] tabular-nums whitespace-nowrap">
                      {r.date}
                    </td>
                    <td className="py-2 px-3 whitespace-nowrap">
                      <span
                        className={`inline-flex px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                          r.hookVariant === 'Hook A'
                            ? 'bg-[#EEF2FF] text-[#4F46E5]'
                            : 'bg-[#FFFBEB] text-[#92400E]'
                        }`}
                      >
                        {r.hookVariant}
                      </span>
                    </td>
                    <td className="py-2 px-3 text-right font-mono tabular-nums">
                      {formatINR(r.spend)}
                    </td>
                    <td className="py-2 px-3 text-right font-mono tabular-nums">
                      {formatIndianNumber(r.impressions)}
                    </td>
                    <td className="py-2 px-3 text-right font-mono tabular-nums">
                      {r.retention3sPct}%
                    </td>
                    <td className="py-2 px-3 text-right font-mono tabular-nums">
                      {formatIndianNumber(r.clicks)}
                    </td>
                    <td className="py-2 px-3 text-right font-mono tabular-nums">
                      {formatIndianNumber(r.leads)}
                    </td>
                    <td className="py-2 px-3 text-right font-mono tabular-nums">
                      {formatIndianNumber(r.orders)}
                    </td>
                    <td className="py-2 px-3 text-right font-mono font-semibold text-[#065F46] tabular-nums">
                      {formatINR(r.revenue)}
                    </td>
                    <td className="py-2 px-2 text-center">
                      <button
                        type="button"
                        onClick={() => handleDeleteRow(r.id)}
                        aria-label={`Delete row for ${r.date} ${r.hookVariant}`}
                        className="text-[#94A3B8] hover:text-[#DC2626] p-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
                {rows.length === 0 && (
                  <tr>
                    <td
                      colSpan={10}
                      className="py-6 text-center text-[#64748B]"
                    >
                      No campaign rows yet. Click &ldquo;Load Sample Campaign Results&rdquo; or upload a CSV.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* 2. Top Row — 4 Stitch KPI Stat Cards */}
      <section
        aria-label="Key performance metrics"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch"
      >
        {/* KPI 1: Total Spend */}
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
              {dailyPoints.length} campaign day{dailyPoints.length === 1 ? '' : 's'} ·{' '}
              {formatIndianNumber(summary.totalImpressions)} impr.
            </span>
          </div>
        </article>

        {/* KPI 2: Total Revenue */}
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

        {/* KPI 3: ROAS */}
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

        {/* KPI 4: Cost Per Lead / CAC + Conversion Rate */}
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
              {formatIndianNumber(summary.totalLeads)} WhatsApp leads · {summary.ctrPct}% CTR
            </span>
          </div>
        </article>
      </section>

      {/* 3. Interactive Recharts Visualizations */}
      {/* Middle Row: Conversion Funnel (Left) + Hook A vs Hook B Comparison (Right) */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        {/* Left Card: Conversion Funnel Horizontal Bar Chart */}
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
                <XAxis
                  type="number"
                  domain={[0, 100]}
                  hide
                />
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
                    const item = payload[0].payload as (typeof funnelStages)[number];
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

          {/* Stage Drop-Off Breakdown Strip */}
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

        {/* Right Card: Hook A vs Hook B Comparison Chart */}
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
                            key={entry.dataKey as string}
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
                <Bar
                  dataKey="hookA"
                  name="Hook A"
                  fill="#4F46E5"
                  radius={[8, 8, 0, 0]}
                  barSize={42}
                />
                <Bar
                  dataKey="hookB"
                  name="Hook B"
                  fill="#F59E0B"
                  radius={[8, 8, 0, 0]}
                  barSize={42}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Hook A vs Hook B Head-to-Head Metrics Footer */}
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

      {/* Full-Width Secondary Card: Daily Spend (₹) vs Revenue (₹) Area Chart */}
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
              <CartesianGrid
                stroke="#E2E8F0"
                strokeDasharray="4 4"
                vertical={false}
              />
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
                  const pt = payload[0].payload as (typeof dailyPoints)[number];
                  return (
                    <div className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-xl px-3.5 py-2.5 shadow-sm text-[12px] flex flex-col gap-1">
                      <p className="font-semibold text-[#0F172A]">
                        {pt.label} ({pt.date})
                      </p>
                      <div className="flex items-center justify-between gap-4 font-mono tabular-nums">
                        <span className="text-[#065F46] font-semibold">Revenue</span>
                        <span className="font-bold text-[#0F172A]">
                          {formatINR(pt.revenue)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-4 font-mono tabular-nums">
                        <span className="text-[#4F46E5] font-semibold">Spend</span>
                        <span className="font-bold text-[#0F172A]">
                          {formatINR(pt.spend)}
                        </span>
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

      {/* 4. Bottom Card — "AI Growth Diagnostics" Panel */}
      <article
        aria-busy={isRunningDiagnostics}
        className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-2xl p-6 flex flex-col gap-5"
      >
        <header className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3 min-w-0 flex-1">
            <div className="w-10 h-10 rounded-xl bg-[#FFFBEB] text-[#92400E] flex items-center justify-center shrink-0">
              <BrainCircuit className="w-5 h-5 text-[#F59E0B]" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-[16px] font-semibold text-[#0F172A] tracking-[-0.1px]">
                  AI Growth Diagnostics
                </h2>
                <span className="px-2.5 py-0.5 rounded-full bg-[#FFFBEB] text-[#92400E] text-[11px] font-semibold tabular-nums">
                  {diagnostics.bottleneckBadge}
                </span>
                {diagnostics.source === 'gemini' && (
                  <span className="px-2.5 py-0.5 rounded-full bg-[#EEF2FF] text-[#4F46E5] text-[11px] font-semibold">
                    Live AI Coach
                  </span>
                )}
              </div>
              <p className="text-[13px] text-[#475569] mt-1 leading-[19px]">
                {diagnostics.bottleneckHeadline}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleRunDiagnostics}
            disabled={isRunningDiagnostics || rows.length === 0}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#4F46E5] hover:bg-[#4338CA] disabled:opacity-60 text-white text-[13px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isRunningDiagnostics ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Analyzing Funnel...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Run AI Diagnostics</span>
              </>
            )}
          </button>
        </header>

        {/* Clean One-Line Fallback Banner */}
        {diagnosticsNotice && (
          <div
            role="status"
            aria-live="polite"
            className="bg-[#FFFBEB] border border-[#F59E0B]/35 rounded-xl px-4 py-3 flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-2.5 text-[12px] text-[#92400E]">
              <AlertTriangle className="w-4 h-4 text-[#F59E0B] shrink-0" />
              <span>{diagnosticsNotice}</span>
            </div>
            <button
              type="button"
              onClick={handleRunDiagnostics}
              disabled={isRunningDiagnostics}
              className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#92400E] hover:underline shrink-0 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Retry</span>
            </button>
          </div>
        )}

        {/* 3 Prioritized Action Cards */}
        {isRunningDiagnostics ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 animate-pulse">
            {[1, 2, 3].map((idx) => (
              <div
                key={idx}
                className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex flex-col gap-3"
              >
                <div className="flex justify-between">
                  <div className="h-5 w-20 bg-[#E2E8F0] rounded-md" />
                  <div className="h-5 w-16 bg-[#ECFDF5] rounded-md" />
                </div>
                <div className="h-5 w-44 bg-[#E2E8F0] rounded-md" />
                <div className="h-12 w-full bg-[#E2E8F0]/70 rounded-md" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {diagnostics.actions.map((item, idx) => (
              <div
                key={item.priority}
                className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex flex-col justify-between gap-3"
              >
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`px-2.5 py-0.5 rounded-md text-[12px] font-semibold ${
                        idx === 0
                          ? 'bg-[#EEF2FF] text-[#4F46E5]'
                          : 'bg-[#F1F5F9] text-[#475569]'
                      }`}
                    >
                      {item.priority}
                    </span>
                    <span className="text-[12px] font-semibold font-mono text-[#065F46] tabular-nums">
                      {item.impactTag}
                    </span>
                  </div>
                  <h3 className="text-[14px] font-semibold text-[#0F172A]">
                    {item.title}
                  </h3>
                  <p className="text-[13px] text-[#475569] leading-[19px]">
                    {item.fixExplanation}
                  </p>
                </div>

                <div className="pt-2 border-t border-[#E2E8F0] flex items-center justify-between text-[11px]">
                  <span className="text-[#64748B] font-medium">
                    Projected monthly lift
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-[#ECFDF5] text-[#065F46] font-mono font-semibold tabular-nums">
                    {item.projectedLift}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Footer CTA Bar */}
        <footer className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#E2E8F0]">
          <span className="text-[13px] font-medium text-[#475569] tabular-nums">
            {diagnostics.projectedMonthlyLiftSummary}
          </span>
          <button
            type="button"
            onClick={handleFixWeakHook}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#4F46E5] hover:bg-[#4338CA] text-white text-[13px] font-semibold transition-colors whitespace-nowrap cursor-pointer"
          >
            <span>Fix Weak Hook in UGC Studio</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </footer>
      </article>
    </div>
  );
});
