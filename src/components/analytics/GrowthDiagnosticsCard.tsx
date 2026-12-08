import { memo } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BrainCircuit,
  Loader2,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import type { GrowthDiagnosticsReport } from '../../types';

interface GrowthDiagnosticsCardProps {
  diagnostics: GrowthDiagnosticsReport;
  hasRows: boolean;
  isRunningDiagnostics: boolean;
  diagnosticsNotice: string | null;
  onRunDiagnostics: () => void;
  onFixWeakHook: () => void;
}

export const GrowthDiagnosticsCard = memo(function GrowthDiagnosticsCard({
  diagnostics,
  hasRows,
  isRunningDiagnostics,
  diagnosticsNotice,
  onRunDiagnostics,
  onFixWeakHook,
}: GrowthDiagnosticsCardProps) {
  return (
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
          onClick={onRunDiagnostics}
          disabled={isRunningDiagnostics || !hasRows}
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
            onClick={onRunDiagnostics}
            disabled={isRunningDiagnostics}
            className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#92400E] hover:underline shrink-0 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Retry</span>
          </button>
        </div>
      )}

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

      <footer className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#E2E8F0]">
        <span className="text-[13px] font-medium text-[#475569] tabular-nums">
          {diagnostics.projectedMonthlyLiftSummary}
        </span>
        <button
          type="button"
          onClick={onFixWeakHook}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#4F46E5] hover:bg-[#4338CA] text-white text-[13px] font-semibold transition-colors whitespace-nowrap cursor-pointer"
        >
          <span>Fix Weak Hook in UGC Studio</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </footer>
    </article>
  );
});
