import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import type {
  AnalyticsKpiSummary,
  BrandDNA,
  BusinessProfile,
  CampaignResultRow,
  GrowthDiagnosticsReport,
  HookComparisonSummary,
  Language,
} from '../types';
import {
  buildSampleCampaignRows,
  computeAnalyticsSummary,
  computeDailySpendRevenue,
  computeFunnelStages,
  computeHookComparison,
  formatINR,
  generateSampleCampaignCsv,
  parseCampaignCsv,
  validateManualCampaignRow,
} from '../utils/analytics';
import {
  buildInitialGrowthDiagnostics,
  createRequestSequenceGuard,
  generateGrowthDiagnostics,
} from '../services/geminiService';
import { createAnalyticsToUgcHandoff } from '../utils/workflow';
import {
  AnalyticsToolbar,
  type ManualEntryDraft,
} from './analytics/AnalyticsToolbar';
import { CampaignResultsTable } from './analytics/CampaignResultsTable';
import { AnalyticsKpiGrid } from './analytics/AnalyticsKpiGrid';
import { AnalyticsChartsGrid } from './analytics/AnalyticsChartsGrid';
import { WhatIfSimulatorCard } from './analytics/WhatIfSimulatorCard';
import { GrowthDiagnosticsCard } from './analytics/GrowthDiagnosticsCard';

interface CampaignAnalyticsProps {
  profile: BusinessProfile;
  brandDNA: BrandDNA | null;
  language: Language;
  onSendToUgcStudio: (
    topic: string,
    angle: string | undefined,
    sourceLabel: string
  ) => void;
  onAnalyticsUpdated?: (snapshot: {
    summary: AnalyticsKpiSummary;
    hookComparison: HookComparisonSummary;
    diagnostics: GrowthDiagnosticsReport;
  }) => void;
}

function getTodayIsoDate(): string {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

function createInitialManualDraft(): ManualEntryDraft {
  return {
    date: getTodayIsoDate(),
    hook: 'Hook A',
    spend: '1800',
    impressions: '14500',
    retention: '64',
    clicks: '1050',
    leads: '118',
    orders: '41',
    revenue: '8200',
  };
}

export const CampaignAnalytics = memo(function CampaignAnalytics({
  profile,
  brandDNA,
  language,
  onSendToUgcStudio,
  onAnalyticsUpdated,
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
  const [manualDraft, setManualDraft] = useState<ManualEntryDraft>(
    createInitialManualDraft
  );
  const [manualFormError, setManualFormError] = useState<string | null>(null);

  const csvInputRef = useRef<HTMLInputElement>(null);
  const requestGuardRef = useRef(createRequestSequenceGuard());
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    const guard = requestGuardRef.current;
    return () => {
      guard.invalidate();
      abortControllerRef.current?.abort();
    };
  }, []);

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

  const summary = useMemo(() => computeAnalyticsSummary(rows), [rows]);
  const funnelStages = useMemo(() => computeFunnelStages(summary), [summary]);
  const hookComparison = useMemo(() => computeHookComparison(rows), [rows]);
  const dailyPoints = useMemo(() => computeDailySpendRevenue(rows), [rows]);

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

  useEffect(() => {
    onAnalyticsUpdated?.({ summary, hookComparison, diagnostics });
  }, [summary, hookComparison, diagnostics, onAnalyticsUpdated]);

  const prevPresetKeyRef = useRef<string>(`${profile.id}:${profile.businessName}`);
  useEffect(() => {
    const key = `${profile.id}:${profile.businessName}`;
    if (prevPresetKeyRef.current !== key) {
      prevPresetKeyRef.current = key;
      requestGuardRef.current.invalidate();
      abortControllerRef.current?.abort();
      const freshRows = buildSampleCampaignRows(profile);
      setRows(freshRows);
      setDataSourceLabel('7-Day Sample Campaign Results');
      setDataAlert(null);
      setDiagnosticsNotice(null);
      setIsRunningDiagnostics(false);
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

  const syncDiagnosticsForRows = useCallback(
    (nextRows: CampaignResultRow[]) => {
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
    },
    [profile, brandDNA, language]
  );

  const handleLoadSampleData = useCallback(() => {
    const sampleRows = buildSampleCampaignRows(profile);
    setRows(sampleRows);
    setDataSourceLabel('7-Day Sample Campaign Results');
    setDataAlert({
      type: 'success',
      messages: [
        `Loaded ${sampleRows.length} realistic 7-day rows (Hook A vs Hook B) for ${profile.businessName}.`,
      ],
    });
    syncDiagnosticsForRows(sampleRows);
    setDiagnosticsNotice(null);
  }, [profile, syncDiagnosticsForRows]);

  const handleDownloadSampleCsv = useCallback(() => {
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
  }, [profile]);

  const handleCsvFileChange = useCallback(
    async (e: ChangeEvent<HTMLInputElement>) => {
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
          setDataAlert({ type: 'error', messages: parsed.errors });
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
        syncDiagnosticsForRows(parsed.rows);
        setDiagnosticsNotice(null);
      } catch {
        setDataAlert({
          type: 'error',
          messages: ['Could not read the selected CSV file. Please try again.'],
        });
      }
    },
    [syncDiagnosticsForRows]
  );

  const handleUpdateManualField = useCallback(
    <K extends keyof ManualEntryDraft>(field: K, value: ManualEntryDraft[K]) => {
      setManualDraft((prev) => ({ ...prev, [field]: value }));
    },
    []
  );

  const handleAddManualRow = useCallback(
    (e: FormEvent) => {
      e.preventDefault();
      setManualFormError(null);
      const result = validateManualCampaignRow({
        date: manualDraft.date,
        hookVariant: manualDraft.hook,
        spend: manualDraft.spend,
        impressions: manualDraft.impressions,
        retention3sPct: manualDraft.retention,
        clicks: manualDraft.clicks,
        leads: manualDraft.leads,
        orders: manualDraft.orders,
        revenue: manualDraft.revenue,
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
      syncDiagnosticsForRows(nextRows);
    },
    [manualDraft, rows, syncDiagnosticsForRows]
  );

  const handleDeleteRow = useCallback(
    (rowId: string) => {
      const nextRows = rows.filter((r) => r.id !== rowId);
      setRows(nextRows);
      syncDiagnosticsForRows(nextRows);
    },
    [rows, syncDiagnosticsForRows]
  );

  const handleRunDiagnostics = useCallback(async () => {
    if (rows.length === 0) {
      setDataAlert({
        type: 'error',
        messages: [
          'Add or load campaign results before running AI Growth Diagnostics.',
        ],
      });
      return;
    }

    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;
    const reqId = requestGuardRef.current.next();

    setIsRunningDiagnostics(true);
    setDiagnosticsNotice(null);
    try {
      const result = await generateGrowthDiagnostics(
        profile,
        brandDNA,
        summary,
        hookComparison,
        language,
        controller.signal
      );
      if (!requestGuardRef.current.isCurrent(reqId) || controller.signal.aborted) {
        return;
      }
      setDiagnostics(result.report);
      if (result.usedFallback && result.notice) {
        setDiagnosticsNotice(result.notice);
      }
    } finally {
      if (requestGuardRef.current.isCurrent(reqId)) {
        setIsRunningDiagnostics(false);
      }
    }
  }, [rows.length, profile, brandDNA, summary, hookComparison, language]);

  const handleFixWeakHook = useCallback(() => {
    const handoff = createAnalyticsToUgcHandoff(diagnostics);
    onSendToUgcStudio(handoff.topic, handoff.angle, handoff.sourceLabel);
  }, [diagnostics, onSendToUgcStudio]);

  const handleToggleManualForm = useCallback(() => {
    setManualFormError(null);
    setShowManualForm((prev) => !prev);
  }, []);

  const handleCloseManualForm = useCallback(() => setShowManualForm(false), []);
  const handleDismissAlert = useCallback(() => setDataAlert(null), []);
  const handleToggleDataLog = useCallback(() => setShowDataLog((prev) => !prev), []);

  return (
    <div className="flex flex-col gap-6">
      <AnalyticsToolbar
        profile={profile}
        rowCount={rows.length}
        dayCount={dailyPoints.length}
        dataSourceLabel={dataSourceLabel}
        dataAlert={dataAlert}
        showManualForm={showManualForm}
        showDataLog={showDataLog}
        manualDraft={manualDraft}
        manualFormError={manualFormError}
        csvInputRef={csvInputRef}
        onLoadSampleData={handleLoadSampleData}
        onToggleManualForm={handleToggleManualForm}
        onCloseManualForm={handleCloseManualForm}
        onCsvFileChange={handleCsvFileChange}
        onDownloadSampleCsv={handleDownloadSampleCsv}
        onDismissAlert={handleDismissAlert}
        onUpdateManualField={handleUpdateManualField}
        onSubmitManualRow={handleAddManualRow}
        onToggleDataLog={handleToggleDataLog}
      >
        {showDataLog && (
          <CampaignResultsTable rows={rows} onDeleteRow={handleDeleteRow} />
        )}
      </AnalyticsToolbar>

      <AnalyticsKpiGrid summary={summary} dayCount={dailyPoints.length} />

      <AnalyticsChartsGrid
        summary={summary}
        funnelStages={funnelStages}
        hookComparison={hookComparison}
        dailyPoints={dailyPoints}
      />

      <WhatIfSimulatorCard profile={profile} summary={summary} />

      <GrowthDiagnosticsCard
        diagnostics={diagnostics}
        hasRows={rows.length > 0}
        isRunningDiagnostics={isRunningDiagnostics}
        diagnosticsNotice={diagnosticsNotice}
        onRunDiagnostics={handleRunDiagnostics}
        onFixWeakHook={handleFixWeakHook}
      />
    </div>
  );
});
