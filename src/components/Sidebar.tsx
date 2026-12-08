import { memo, useEffect } from 'react';
import {
  BarChart3,
  CalendarRange,
  Clapperboard,
  Download,
  Fingerprint,
  Sparkles,
  X,
} from 'lucide-react';
import type { BusinessProfile, Language, TabId } from '../types';
import { UI_COPY } from '../data/presets';
import { formatINR } from '../utils/analytics';

interface SidebarProps {
  activeTab: TabId;
  onSelectTab: (tab: TabId) => void;
  businessProfile: BusinessProfile;
  language: Language;
  hasBrandDNA: boolean;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onExportFullReport: () => void;
}

export const Sidebar = memo(function Sidebar({
  activeTab,
  onSelectTab,
  businessProfile,
  language,
  hasBrandDNA,
  mobileOpen,
  onCloseMobile,
  onExportFullReport,
}: SidebarProps) {
  const copy = UI_COPY[language];
  const shortCity =
    businessProfile.cityArea.split(',').pop()?.trim() || businessProfile.cityArea || 'India';

  useEffect(() => {
    if (!mobileOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onCloseMobile();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileOpen, onCloseMobile]);

  const navItems: Array<{
    id: TabId;
    label: string;
    icon: typeof Fingerprint;
  }> = [
    { id: 'brand-dna', label: copy.nav.brandDna, icon: Fingerprint },
    { id: 'ugc-studio', label: copy.nav.ugcStudio, icon: Clapperboard },
    { id: 'campaign-planner', label: copy.nav.campaignPlanner, icon: CalendarRange },
    { id: 'campaign-analytics', label: copy.nav.campaignAnalytics, icon: BarChart3 },
  ];

  const handleNavClick = (tab: TabId) => {
    onSelectTab(tab);
    onCloseMobile();
  };

  const sidebarContent = (
    <aside className="w-60 shrink-0 h-full min-h-screen bg-[#FFFFFF] border-r border-[#E2E8F0] flex flex-col justify-between p-4 select-none">
      <div className="flex flex-col gap-6">
        {/* Brand Logo Lockup */}
        <div className="flex items-start justify-between gap-2 px-1.5 pt-1">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-[#4F46E5] text-white flex items-center justify-center shrink-0 shadow-[0_1px_2px_rgba(79,70,229,0.25)]">
              <Sparkles className="w-5 h-5" strokeWidth={2} />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-[16px] font-semibold text-[#0F172A] leading-tight tracking-[-0.1px] truncate">
                MarketLens AI
              </span>
              <span className="text-[11px] font-medium text-[#64748B] leading-[14px] mt-0.5 line-clamp-2">
                {copy.brandSubtitle}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="lg:hidden p-1.5 rounded-lg text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F172A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Active Business Pill Badge */}
        <div
          className="px-3 py-2.5 rounded-xl bg-[#F1F5F9] border border-[#E2E8F0] flex items-center gap-2.5"
          title={`${businessProfile.businessName} • ${businessProfile.cityArea}`}
        >
          <span
            aria-label="Active workspace"
            className="inline-block w-2 h-2 rounded-full bg-[#10B981] shrink-0"
          />
          <span className="text-[12px] font-semibold text-[#0F172A] truncate">
            {businessProfile.businessName || 'Untitled Business'} • {shortCity}
          </span>
        </div>

        {/* 4 Navigation Items with ARIA Tab Semantics */}
        <nav aria-label="Primary navigation">
          <div
            role="tablist"
            aria-orientation="vertical"
            aria-label="Workspace modules"
            className="flex flex-col gap-1"
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  id={`tab-${item.id}`}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-controls="main-content"
                  onClick={() => handleNavClick(item.id)}
                  className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl text-left text-[14px] font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5] focus-visible:ring-offset-1 cursor-pointer ${
                    isActive
                      ? 'bg-[#EEF2FF] text-[#4F46E5]'
                      : 'text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F172A]'
                  }`}
                >
                  <Icon
                    className={`w-[18px] h-[18px] shrink-0 ${
                      isActive ? 'text-[#4F46E5]' : 'text-[#64748B]'
                    }`}
                    strokeWidth={isActive ? 2.2 : 1.9}
                  />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </div>
        </nav>
      </div>

      {/* Sidebar Footer Context Card + 1-Click Full Growth Report Export */}
      <div className="flex flex-col gap-2.5">
        <div className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex flex-col gap-1">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[12px] font-semibold text-[#0F172A] truncate">
              {businessProfile.primaryGoal || 'Growth Campaign'}
            </span>
            {hasBrandDNA && (
              <span className="text-[11px] font-semibold text-[#065F46] bg-[#ECFDF5] px-2 py-0.5 rounded-full shrink-0">
                DNA Ready
              </span>
            )}
          </div>
          <span className="text-[12px] text-[#475569] tabular-nums truncate">
            {formatINR(businessProfile.monthlyBudget)}/mo • {shortCity}
          </span>
        </div>

        <button
          type="button"
          onClick={onExportFullReport}
          className="w-full inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-[#FFFFFF] border border-[#E2E8F0] hover:border-[#4F46E5] hover:bg-[#EEF2FF]/60 text-[#0F172A] hover:text-[#4F46E5] text-[12px] font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5]"
          title="Download Brand DNA, UGC Script, 7-Day Sprint, KPI Scorecard & AI Coach Plan as Markdown"
        >
          <Download className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">Export Full Growth Report (.md)</span>
        </button>
      </div>
    </aside>
  );

  return (
    <>
      {/* Desktop persistent 240px sidebar */}
      <div className="hidden lg:block w-60 shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </div>

      {/* Mobile slide-over sidebar */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation menu"
        >
          <div
            className="fixed inset-0 bg-[#0F172A]/40 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full">{sidebarContent}</div>
        </div>
      )}
    </>
  );
});
