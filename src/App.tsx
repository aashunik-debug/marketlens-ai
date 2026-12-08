import { useEffect, useState } from 'react';
import type {
  BrandDNA,
  BusinessProfile,
  CampaignPreviewMetrics,
  DemoPreset,
  Language,
  TabId,
  UgcHandoff,
} from './types';
import { DEMO_PRESETS } from './data/presets';
import { generateBrandDNA } from './services/geminiService';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { BrandDnaHub } from './components/BrandDnaHub';
import { UgcReelStudio } from './components/UgcReelStudio';
import { CampaignPlanner } from './components/CampaignPlanner';
import { CampaignAnalytics } from './components/CampaignAnalytics';

const STORAGE_KEYS = {
  profile: 'marketlens_ai_business_profile_v1',
  brandDNA: 'marketlens_ai_brand_dna_v1',
  language: 'marketlens_ai_language_v1',
  presetId: 'marketlens_ai_preset_id_v1',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export default function App() {
  const defaultPreset = DEMO_PRESETS[0];

  const [activeTab, setActiveTab] = useState<TabId>('brand-dna');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [language, setLanguage] = useState<Language>(() =>
    readStorage<Language>(STORAGE_KEYS.language, 'en')
  );

  const [activePresetId, setActivePresetId] = useState<string | null>(() =>
    readStorage<string | null>(STORAGE_KEYS.presetId, defaultPreset.id)
  );

  const [businessProfile, setBusinessProfile] = useState<BusinessProfile>(() =>
    readStorage<BusinessProfile>(STORAGE_KEYS.profile, defaultPreset.profile)
  );

  const [brandDNA, setBrandDNA] = useState<BrandDNA | null>(() =>
    readStorage<BrandDNA | null>(STORAGE_KEYS.brandDNA, defaultPreset.initialBrandDNA)
  );

  const [isGenerating, setIsGenerating] = useState(false);
  const [generationNotice, setGenerationNotice] = useState<string | null>(null);
  const [ugcHandoff, setUgcHandoff] = useState<UgcHandoff | null>(null);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.profile, businessProfile);
  }, [businessProfile]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.brandDNA, brandDNA);
  }, [brandDNA]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.language, language);
  }, [language]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.presetId, activePresetId);
  }, [activePresetId]);

  const handleSelectPreset = (preset: DemoPreset) => {
    setActivePresetId(preset.id);
    setBusinessProfile(preset.profile);
    setBrandDNA(preset.initialBrandDNA);
    setGenerationNotice(null);
    setUgcHandoff(null);
  };

  const handleSendToUgcStudio = (
    topic: string,
    angle: string | undefined,
    sourceLabel: string
  ) => {
    setUgcHandoff({ topic, angle, sourceLabel, triggerId: Date.now() });
    setActiveTab('ugc-studio');
  };

  const handleUpdateProfile = (next: BusinessProfile) => {
    setBusinessProfile(next);
    const matchingPreset = DEMO_PRESETS.find((p) => p.id === next.id);
    if (
      matchingPreset &&
      matchingPreset.profile.businessName !== next.businessName
    ) {
      setActivePresetId(null);
    }
  };

  const handleGenerateBrandDNA = async () => {
    setIsGenerating(true);
    setGenerationNotice(null);
    try {
      const result = await generateBrandDNA(businessProfile, language);
      setBrandDNA(result.brandDNA);
      if (result.usedFallback && result.notice) {
        setGenerationNotice(result.notice);
      }
    } finally {
      setIsGenerating(false);
    }
  };

  const activePreset =
    DEMO_PRESETS.find((p) => p.id === activePresetId) ?? defaultPreset;

  const derivedMetrics: CampaignPreviewMetrics =
    activePresetId === activePreset.id
      ? activePreset.previewMetrics
      : {
          spend: businessProfile.monthlyBudget || 8000,
          revenue: Math.round((businessProfile.monthlyBudget || 8000) * 3.8),
          roas: 3.8,
          cpl: 62,
          leads: Math.max(12, Math.round((businessProfile.monthlyBudget || 8000) / 62)),
          orders: Math.max(6, Math.round((businessProfile.monthlyBudget || 8000) / 145)),
          impressions: Math.round((businessProfile.monthlyBudget || 8000) * 5.2),
          clicks: Math.round((businessProfile.monthlyBudget || 8000) * 0.31),
        };

  return (
    <div className="min-h-screen flex bg-[#F8FAFC] text-[#0F172A]">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        businessProfile={businessProfile}
        language={language}
        hasBrandDNA={Boolean(brandDNA)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <Header
          activeTab={activeTab}
          language={language}
          onChangeLanguage={setLanguage}
          activePresetId={activePresetId}
          onSelectPreset={handleSelectPreset}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
        />

        <main className="flex-1 p-4 sm:p-6 max-w-[1440px] w-full mx-auto">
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
              onClearHandoff={() => setUgcHandoff(null)}
            />
          )}

          {activeTab === 'campaign-planner' && (
            <CampaignPlanner
              profile={businessProfile}
              brandDNA={brandDNA}
              language={language}
              onUpdateMonthlyBudget={(nextBudget) =>
                handleUpdateProfile({
                  ...businessProfile,
                  monthlyBudget: nextBudget,
                })
              }
              onBuildInUgcStudio={handleSendToUgcStudio}
            />
          )}

          {activeTab === 'campaign-analytics' && (
            <CampaignAnalytics
              profile={businessProfile}
              brandDNA={brandDNA}
              metrics={derivedMetrics}
              onNavigateTab={setActiveTab}
              onFixWeakHook={(weakTopic) =>
                handleSendToUgcStudio(
                  weakTopic,
                  undefined,
                  'Campaign Analytics • Weak Hook Fix'
                )
              }
            />
          )}
        </main>
      </div>
    </div>
  );
}
