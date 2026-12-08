import { memo, useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Menu, Store } from 'lucide-react';
import type { DemoPreset, Language, TabId } from '../types';
import { DEMO_PRESETS, LANGUAGE_OPTIONS, UI_COPY } from '../data/presets';
import { formatINR } from '../utils/analytics';

interface HeaderProps {
  activeTab: TabId;
  language: Language;
  onChangeLanguage: (lang: Language) => void;
  activePresetId: string | null;
  onSelectPreset: (preset: DemoPreset) => void;
  onOpenMobileMenu: () => void;
}

export const Header = memo(function Header({
  activeTab,
  language,
  onChangeLanguage,
  activePresetId,
  onSelectPreset,
  onOpenMobileMenu,
}: HeaderProps) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const copy = UI_COPY[language];

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    }
    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  return (
    <header className="h-16 bg-[#FFFFFF] border-b border-[#E2E8F0] px-4 sm:px-6 flex items-center justify-between gap-4 shrink-0 sticky top-0 z-30">
      {/* Left: Mobile Menu + Active Tab Title */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="lg:hidden p-2 rounded-lg border border-[#E2E8F0] text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F172A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5]"
        >
          <Menu className="w-4 h-4" />
        </button>
        <h1 className="text-[18px] sm:text-[20px] font-semibold text-[#0F172A] tracking-[-0.2px] truncate">
          {copy.pageTitles[activeTab]}
        </h1>
      </div>

      {/* Right: Global Language Switcher + Load Demo Business Selector */}
      <div className="flex items-center gap-3 sm:gap-4 shrink-0">
        {/* Language Toggle Pills */}
        <div
          role="tablist"
          aria-label="Global language selector"
          className="hidden md:inline-flex items-center p-1 rounded-xl bg-[#F1F5F9] border border-[#E2E8F0] gap-1"
        >
          {LANGUAGE_OPTIONS.map((option) => {
            const selected = language === option.id;
            return (
              <button
                key={option.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => onChangeLanguage(option.id)}
                className={`px-3 py-1 rounded-lg text-[12px] font-semibold transition-colors duration-150 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5] cursor-pointer ${
                  selected
                    ? 'bg-[#FFFFFF] text-[#4F46E5] border border-[#E2E8F0] shadow-[0_1px_2px_rgba(15,23,42,0.04)]'
                    : 'text-[#475569] border border-transparent hover:text-[#0F172A]'
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>

        {/* Mobile compact language select */}
        <select
          aria-label="Select language"
          value={language}
          onChange={(e) => onChangeLanguage(e.target.value as Language)}
          className="md:hidden px-2.5 py-1.5 rounded-lg bg-[#F1F5F9] border border-[#E2E8F0] text-[12px] font-semibold text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]"
        >
          {LANGUAGE_OPTIONS.map((option) => (
            <option key={option.id} value={option.id}>
              {option.label}
            </option>
          ))}
        </select>

        {/* Load Demo Business Dropdown */}
        <div className="relative" ref={menuRef}>
          <button
            type="button"
            onClick={() => setDropdownOpen((prev) => !prev)}
            aria-expanded={dropdownOpen}
            aria-haspopup="menu"
            className="inline-flex items-center justify-center gap-2 px-3.5 sm:px-4 py-2 rounded-lg bg-[#4F46E5] hover:bg-[#4338CA] text-white text-[13px] sm:text-[14px] font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5] focus-visible:ring-offset-2 whitespace-nowrap cursor-pointer"
          >
            <Store className="w-4 h-4 shrink-0" />
            <span>{copy.loadDemoButton}</span>
            <ChevronDown
              className={`w-4 h-4 shrink-0 transition-transform duration-150 ${
                dropdownOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {dropdownOpen && (
            <div
              role="menu"
              className="absolute right-0 mt-2 w-[340px] max-w-[calc(100vw-2rem)] bg-[#FFFFFF] border border-[#E2E8F0] rounded-2xl shadow-lg p-2 z-50"
            >
              <div className="px-3 py-2 border-b border-[#E2E8F0] mb-1">
                <p className="text-[12px] font-semibold text-[#0F172A]">
                  {copy.demoMenuTitle}
                </p>
                <p className="text-[11px] text-[#64748B] mt-0.5">
                  Instant preloaded profile, branded visuals &amp; Brand DNA
                </p>
              </div>
              <div className="flex flex-col gap-1">
                {DEMO_PRESETS.map((preset) => {
                  const isSelected = activePresetId === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        onSelectPreset(preset);
                        setDropdownOpen(false);
                      }}
                      className={`w-full text-left p-3 rounded-xl transition-colors duration-150 cursor-pointer border ${
                        isSelected
                          ? 'bg-[#EEF2FF] border-[#4F46E5]/30'
                          : 'bg-transparent border-transparent hover:bg-[#F8FAFC] hover:border-[#E2E8F0]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-[14px] font-semibold text-[#0F172A] truncate">
                              {preset.profile.businessName}
                            </span>
                            <span className="text-[11px] font-semibold text-[#475569] bg-[#F1F5F9] px-2 py-0.5 rounded-full shrink-0">
                              {preset.badgeLocation}
                            </span>
                          </div>
                          <p className="text-[12px] text-[#475569] mt-1">
                            {preset.profile.category} · Goal: {preset.profile.primaryGoal}
                          </p>
                          <p className="text-[12px] font-mono font-medium text-[#047857] mt-1 tabular-nums">
                            {formatINR(preset.profile.monthlyBudget)}/mo budget
                          </p>
                        </div>
                        {isSelected && (
                          <span className="w-5 h-5 rounded-full bg-[#4F46E5] text-white flex items-center justify-center shrink-0 mt-0.5">
                            <Check className="w-3 h-3" />
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
});
