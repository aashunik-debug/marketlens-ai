import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type {
  AnalyticsKpiSummary,
  BrandDNA,
  BusinessProfile,
  CampaignPlan,
  DemoPreset,
  GrowthDiagnosticsReport,
  HookComparisonSummary,
  Language,
  TabId,
  UgcCreativePack,
  UgcHandoff,
} from './types';
import { DEMO_PRESETS, UI_COPY } from './data/presets';
import { STORAGE_DEBOUNCE_MS, STORAGE_KEYS } from './constants/appConfig';
import {
  buildInitialCampaignPlan,
  buildInitialGrowthDiagnostics,
  buildInitialUgcCreative,
  createRequestSequenceGuard,
  generateBrandDNA,
} from './services/geminiService';
import { useDebouncedEffect } from './hooks/useDebouncedEffect';
import {
  buildPresetWorkspaceState,
  readLocalStorageSafe,
  writeLocalStorageSafe,
} from './utils/workflow';
import {
  buildSampleCampaignRows,
  computeAnalyticsSummary,
  computeHookComparison,
} from './utils/analytics';
import { mapGoalToObjective } from './utils/budget';
import {
  buildGrowthReportFilename,
  compileFullGrowthReportMarkdown,
  downloadMarkdownFile,
} from './utils/reportExporter';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { ErrorBoundary } from './components/ErrorBoundary';

const BrandDnaHub = lazy(() =>
  import('./components/BrandDnaHub').then((m) => ({ default: m.BrandDnaHub }))
);
const UgcReelStudio = lazy(() =>
  import('./components/UgcReelStudio').then((m) => ({ default: m.UgcReelStudio }))
);
const CampaignPlanner = lazy(() =>
  import('./components/CampaignPlanner').then((m) => ({ default: m.CampaignPlanner }))
);
const CampaignAnalytics = lazy(() =>
  import('./components/CampaignAnalytics').then((m) => ({
    default: m.CampaignAnalytics,
  }))
);

interface UgcReportSnapshot {
  creative: UgcCreativePack;
  selectedHookId: string;
}

interface AnalyticsReportSnapshot {
  summary: AnalyticsKpiSummary;
  hookComparison: HookComparisonSummary;
  diagnostics: GrowthDiagnosticsReport;
}

function WorkspaceLoadingSkeleton() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading workspace module"
      className="grid grid-cols-12 gap-6 animate-pulse"
    >
      <div className="col-span-12 lg:col-span-5 bg-[#FFFFFF] border border-[#E2E8F0] rounded-2xl p-6 flex flex-col gap-4">
        <div className="h-5 w-44 bg-[#E2E8F0] rounded-md" />
        <div className="h-3.5 w-3/4 bg-[#F1F5F9] rounded-md" />
        <div className="h-10 w-full bg-[#F1F5F9] rounded-lg mt-2" />
        <div className="h-10 w-full bg-[#F1F5F9] rounded-lg" />
        <div className="h-24 w-full bg-[#F1F5F9] rounded-xl" />
        <div className="h-11 w-full bg-[#EEF2FF] rounded-xl mt-2" />
      </div>
      <div className="col-span-12 lg:col-span-7 flex flex-col gap-5">
        <div className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-2xl p-6 flex flex-col gap-3">
          <div className="h-5 w-52 bg-[#E2E8F0] rounded-md" />
          <div className="h-3.5 w-2/3 bg-[#F1F5F9] rounded-md" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="h-36 bg-[#FFFFFF] border border-[#E2E8F0] rounded-2xl p-5" />
          <div className="h-36 bg-[#FFFFFF] border border-[#E2E8F0] rounded-2xl p-5" />
        </div>
        <div className="h-44 bg-[#FFFFFF] border border-[#E2E8F0] rounded-2xl p-5" />
      </div>
    </div>
  );
}

export default function App() {
  const defaultPreset = DEMO_PRESETS[0];

  const [activeTab, setActiveTab] = useState<TabId>('brand-dna');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [language, setLanguage] = useState<Language>(() =>
    readLocalStorageSafe<Language>(STORAGE_KEYS.language, 'en')
  );

  const [activePresetId, setActivePresetId] = useState<string | null>(() =>
    readLocalStorageSafe<string | null>(STORAGE_KEYS.presetId, defaultPreset.id)
  );

  const [businessProfile, setBusinessProfile] = useState<BusinessProfile>(() =>
    readLocalStorageSafe<BusinessProfile>(STORAGE_KEYS.profile, defaultPreset.profile)
  );

  const [brandDNA, setBrandDNA] = useState<BrandDNA | null>(() =>
    readLocalStorageSafe<BrandDNA | null>(
      STORAGE_KEYS.brandDNA,
      defaultPreset.initialBrandDNA
    )
  );

  const [isGenerating, setIsGenerating] = useState(false);
  const [generationNotice, setGenerationNotice] = useState<string | null>(null);
  const [ugcHandoff, setUgcHandoff] = useState<UgcHandoff | null>(null);

  // Live snapshots captured from tabs for 1-click Full Growth Report (.md) export
  const latestUgcRef = useRef<UgcReportSnapshot | null>(null);
  const latestPlanRef = useRef<CampaignPlan | null>(null);
  const latestAnalyticsRef = useRef<AnalyticsReportSnapshot | null>(null);

  // Stale-request & abort guard for Brand DNA synthesis
  const brandDnaGuardRef = useRef(createRequestSequenceGuard());
  const brandDnaAbortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    const guard = brandDnaGuardRef.current;
    return () => {
      guard.invalidate();
      brandDnaAbortRef.current?.abort();
    };
  }, []);

  // Debounced localStorage persistence (300ms) to avoid blocking keystrokes or slider drags
  useDebouncedEffect(
    () => {
      writeLocalStorageSafe(STORAGE_KEYS.profile, businessProfile);
    },
    [businessProfile],
    STORAGE_DEBOUNCE_MS
  );

  useDebouncedEffect(
    () => {
      writeLocalStorageSafe(STORAGE_KEYS.brandDNA, brandDNA);
    },
    [brandDNA],
    STORAGE_DEBOUNCE_MS
  );

  useDebouncedEffect(
    () => {
      writeLocalStorageSafe(STORAGE_KEYS.language, language);
    },
    [language],
    STORAGE_DEBOUNCE_MS
  );

  useDebouncedEffect(
    () => {
      writeLocalStorageSafe(STORAGE_KEYS.presetId, activePresetId);
    },
    [activePresetId],
    STORAGE_DEBOUNCE_MS
  );

  const handleSelectPreset = useCallback((preset: DemoPreset) => {
    brandDnaGuardRef.current.invalidate();
    brandDnaAbortRef.current?.abort();
    setIsGenerating(false);

    const nextState = buildPresetWorkspaceState(preset);
    setActivePresetId(nextState.activePresetId);
    setBusinessProfile(nextState.businessProfile);
    setBrandDNA(nextState.brandDNA);
    setGenerationNotice(nextState.generationNotice);
    setUgcHandoff(nextState.ugcHandoff);

    latestUgcRef.current = null;
    latestPlanRef.current = null;
    latestAnalyticsRef.current = null;
  }, []);

  const handleSendToUgcStudio = useCallback(
    (topic: string, angle: string | undefined, sourceLabel: string) => {
      setUgcHandoff({ topic, angle, sourceLabel, triggerId: Date.now() });
      setActiveTab('ugc-studio');
    },
    []
  );

  const handleClearHandoff = useCallback(() => {
    setUgcHandoff(null);
  }, []);

  const handleUpdateProfile = useCallback((next: BusinessProfile) => {
    setBusinessProfile(next);
    const matchingPreset = DEMO_PRESETS.find((p) => p.id === next.id);
    if (
      matchingPreset &&
      matchingPreset.profile.businessName !== next.businessName
    ) {
      setActivePresetId(null);
    }
  }, []);

  const handleUpdateMonthlyBudget = useCallback((nextBudget: number) => {
    setBusinessProfile((prev) => ({
      ...prev,
      monthlyBudget: nextBudget,
    }));
  }, []);

  const handleGenerateBrandDNA = useCallback(async () => {
    brandDnaAbortRef.current?.abort();
    const controller = new AbortController();
    brandDnaAbortRef.current = controller;
    const token = brandDnaGuardRef.current.next();

    setIsGenerating(true);
    setGenerationNotice(null);
    try {
      const result = await generateBrandDNA(
        businessProfile,
        language,
        controller.signal
      );
      if (!brandDnaGuardRef.current.isCurrent(token)) return;
      setBrandDNA(result.brandDNA);
      if (result.usedFallback && result.notice) {
        setGenerationNotice(result.notice);
      }
    } finally {
      if (brandDnaGuardRef.current.isCurrent(token)) {
        setIsGenerating(false);
      }
    }
  }, [businessProfile, language]);

  const handleUgcUpdated = useCallback((snapshot: UgcReportSnapshot) => {
    latestUgcRef.current = snapshot;
  }, []);

  const handlePlanUpdated = useCallback((plan: CampaignPlan) => {
    latestPlanRef.current = plan;
  }, []);

  const handleAnalyticsUpdated = useCallback((snapshot: AnalyticsReportSnapshot) => {
    latestAnalyticsRef.current = snapshot;
  }, []);

  const handleExportFullReport = useCallback(() => {
    const ugcSnapshot =
      latestUgcRef.current ??
      (() => {
        const fallbackCreative = buildInitialUgcCreative(
          businessProfile,
          brandDNA,
          businessProfile.keyOffer ||
            brandDNA?.coreUSP ||
            `${businessProfile.businessName} ${businessProfile.primaryGoal}`,
          15,
          language
        );
        return {
          creative: fallbackCreative,
          selectedHookId: fallbackCreative.hooks[0]?.id || 'hook-1',
        };
      })();

    const campaignPlan =
      latestPlanRef.current ??
      buildInitialCampaignPlan(
        businessProfile,
        brandDNA,
        mapGoalToObjective(businessProfile.primaryGoal),
        7,
        language
      );

    const analyticsSnapshot =
      latestAnalyticsRef.current ??
      (() => {
        const rows = buildSampleCampaignRows(businessProfile);
        const summary = computeAnalyticsSummary(rows);
        const hookComparison = computeHookComparison(rows);
        const diagnostics = buildInitialGrowthDiagnostics(
          businessProfile,
          brandDNA,
          summary,
          hookComparison,
          language
        );
        return { summary, hookComparison, diagnostics };
      })();

    const markdown = compileFullGrowthReportMarkdown({
      profile: businessProfile,
      brandDNA,
      language,
      ugcCreative: ugcSnapshot.creative,
      selectedHookId: ugcSnapshot.selectedHookId,
      campaignPlan,
      analyticsSummary: analyticsSnapshot.summary,
      hookComparison: analyticsSnapshot.hookComparison,
      diagnostics: analyticsSnapshot.diagnostics,
    });

    downloadMarkdownFile(
      buildGrowthReportFilename(businessProfile.businessName),
      markdown
    );
  }, [businessProfile, brandDNA, language]);

  const handleOpenMobileMenu = useCallback(() => setMobileMenuOpen(true), []);
  const handleCloseMobileMenu = useCallback(() => setMobileMenuOpen(false), []);

  const activeModuleTitle = useMemo(
    () => UI_COPY[language].pageTitles[activeTab],
    [language, activeTab]
  );

  return (
    <div className="min-h-screen flex bg-[#F8FAFC] text-[#0F172A]">
      {/* Keyboard-Accessible Skip Navigation Link */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:rounded-lg focus:bg-[#4F46E5] focus:text-white focus:text-[13px] focus:font-semibold focus:shadow-lg focus:outline-none focus:ring-2 focus:ring-white"
      >
        Skip to main content
      </a>

      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        businessProfile={businessProfile}
        language={language}
        hasBrandDNA={Boolean(brandDNA)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={handleCloseMobileMenu}
        onExportFullReport={handleExportFullReport}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <Header
          activeTab={activeTab}
          language={language}
          onChangeLanguage={setLanguage}
          activePresetId={activePresetId}
          onSelectPreset={handleSelectPreset}
          onOpenMobileMenu={handleOpenMobileMenu}
        />

        <main
          id="main-content"
          tabIndex={-1}
          role="tabpanel"
          aria-labelledby={`tab-${activeTab}`}
          className="flex-1 p-4 sm:p-6 max-w-[1440px] w-full mx-auto focus:outline-none"
        >
          <ErrorBoundary resetKey={activeTab} moduleLabel={activeModuleTitle}>
            <Suspense fallback={<WorkspaceLoadingSkeleton />}>
              {activeTab === 'brand-dna' && (
                <BrandDnaHub
                  profile={businessProfile}
                  onUpdateProfile={handleUpdateProfile}
                  brandDNA={brandDNA}
                  isGenerating={isGenerating}
                  generationNotice={generationNotice}
                  onGenerateBrandDNA={handleGenerateBrandDNA}
                  language={language}
                  onNavigateTab={setActiveTab}
                />
              )}

              {activeTab === 'ugc-studio' && (
                <UgcReelStudio
                  profile={businessProfile}
                  brandDNA={brandDNA}
                  language={language}
                  ugcHandoff={ugcHandoff}
                  onClearHandoff={handleClearHandoff}
                  onCreativeUpdated={handleUgcUpdated}
                />
              )}

              {activeTab === 'campaign-planner' && (
                <CampaignPlanner
                  profile={businessProfile}
                  brandDNA={brandDNA}
                  language={language}
                  onUpdateMonthlyBudget={handleUpdateMonthlyBudget}
                  onBuildInUgcStudio={handleSendToUgcStudio}
                  onPlanUpdated={handlePlanUpdated}
                />
              )}

              {activeTab === 'campaign-analytics' && (
                <CampaignAnalytics
                  profile={businessProfile}
                  brandDNA={brandDNA}
                  language={language}
                  onSendToUgcStudio={handleSendToUgcStudio}
                  onAnalyticsUpdated={handleAnalyticsUpdated}
                />
              )}
            </Suspense>
          </ErrorBoundary>
        </main>
      </div>
    </div>
  );
}
