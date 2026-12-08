import { memo } from 'react';
import type { ChangeEvent, FormEvent, RefObject } from 'react';
import {
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Database,
  Download,
  Plus,
  Upload,
  X,
} from 'lucide-react';
import type { BusinessProfile, HookVariant } from '../../types';

export interface ManualEntryDraft {
  date: string;
  hook: HookVariant;
  spend: string;
  impressions: string;
  retention: string;
  clicks: string;
  leads: string;
  orders: string;
  revenue: string;
}

interface AnalyticsToolbarProps {
  profile: BusinessProfile;
  rowCount: number;
  dayCount: number;
  dataSourceLabel: string;
  dataAlert: { type: 'error' | 'success'; messages: string[] } | null;
  showManualForm: boolean;
  showDataLog: boolean;
  manualDraft: ManualEntryDraft;
  manualFormError: string | null;
  csvInputRef: RefObject<HTMLInputElement | null>;
  onLoadSampleData: () => void;
  onToggleManualForm: () => void;
  onCloseManualForm: () => void;
  onCsvFileChange: (e: ChangeEvent<HTMLInputElement>) => void;
  onDownloadSampleCsv: () => void;
  onDismissAlert: () => void;
  onUpdateManualField: <K extends keyof ManualEntryDraft>(
    field: K,
    value: ManualEntryDraft[K]
  ) => void;
  onSubmitManualRow: (e: FormEvent) => void;
  onToggleDataLog: () => void;
  children?: React.ReactNode;
}

export const AnalyticsToolbar = memo(function AnalyticsToolbar({
  profile,
  rowCount,
  dayCount,
  dataSourceLabel,
  dataAlert,
  showManualForm,
  showDataLog,
  manualDraft,
  manualFormError,
  csvInputRef,
  onLoadSampleData,
  onToggleManualForm,
  onCloseManualForm,
  onCsvFileChange,
  onDownloadSampleCsv,
  onDismissAlert,
  onUpdateManualField,
  onSubmitManualRow,
  onToggleDataLog,
  children,
}: AnalyticsToolbarProps) {
  return (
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
                {rowCount} rows · {dayCount} days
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

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onLoadSampleData}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#4F46E5] hover:bg-[#4338CA] text-white text-[13px] font-semibold transition-colors whitespace-nowrap cursor-pointer"
          >
            <Database className="w-4 h-4" />
            <span>Load Sample Campaign Results</span>
          </button>

          <button
            type="button"
            onClick={onToggleManualForm}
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
            onChange={onCsvFileChange}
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
            onClick={onDownloadSampleCsv}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#FFFFFF] border border-[#E2E8F0] hover:bg-[#F8FAFC] text-[#475569] hover:text-[#0F172A] text-[13px] font-semibold transition-colors whitespace-nowrap cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Download Sample CSV</span>
          </button>
        </div>
      </div>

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
            onClick={onDismissAlert}
            aria-label="Dismiss notification"
            className="shrink-0 opacity-75 hover:opacity-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {showManualForm && (
        <form
          onSubmit={onSubmitManualRow}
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
              onClick={onCloseManualForm}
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
              <label htmlFor="manual-date" className="text-[11px] font-semibold text-[#475569]">
                Date
              </label>
              <input
                id="manual-date"
                type="date"
                value={manualDraft.date}
                onChange={(e) => onUpdateManualField('date', e.target.value)}
                className="px-3 py-2 rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] text-[13px] text-[#0F172A] focus:outline-none focus:border-[#4F46E5]"
                required
              />
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="manual-hook" className="text-[11px] font-semibold text-[#475569]">
                Hook Variant
              </label>
              <select
                id="manual-hook"
                value={manualDraft.hook}
                onChange={(e) =>
                  onUpdateManualField('hook', e.target.value as HookVariant)
                }
                className="px-3 py-2 rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] text-[13px] text-[#0F172A] focus:outline-none focus:border-[#4F46E5]"
              >
                <option value="Hook A">Hook A</option>
                <option value="Hook B">Hook B</option>
              </select>
            </div>

            {(
              [
                ['spend', 'Spend (₹)', 'any', undefined],
                ['impressions', 'Impressions', '1', undefined],
                ['retention', '3-Sec Retention %', '0.1', 100],
                ['clicks', 'Reel Link Clicks', '1', undefined],
                ['leads', 'WhatsApp Leads', '1', undefined],
                ['orders', 'Completed Orders', '1', undefined],
                ['revenue', 'Revenue (₹)', 'any', undefined],
              ] as const
            ).map(([field, label, step, max]) => (
              <div key={field} className="flex flex-col gap-1">
                <label
                  htmlFor={`manual-${field}`}
                  className="text-[11px] font-semibold text-[#475569]"
                >
                  {label}
                </label>
                <input
                  id={`manual-${field}`}
                  type="number"
                  min={0}
                  max={max}
                  step={step}
                  value={manualDraft[field]}
                  onChange={(e) => onUpdateManualField(field, e.target.value)}
                  className="px-3 py-2 rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] text-[13px] font-mono tabular-nums text-[#0F172A] focus:outline-none focus:border-[#4F46E5]"
                  required
                />
              </div>
            ))}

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

      <div className="pt-2 border-t border-[#E2E8F0] flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onToggleDataLog}
          className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#475569] hover:text-[#4F46E5] transition-colors cursor-pointer"
        >
          {showDataLog ? (
            <ChevronUp className="w-4 h-4" />
          ) : (
            <ChevronDown className="w-4 h-4" />
          )}
          <span>
            {showDataLog ? 'Hide' : 'Inspect'} Campaign Results Table ({rowCount} rows)
          </span>
        </button>
        <span className="text-[11px] text-[#64748B] hidden sm:inline">
          CSV columns: Date, Hook Variant, Spend, Impressions, 3-Sec Retention %, Reel Link Clicks, WhatsApp Leads, Completed Orders, Revenue
        </span>
      </div>

      {children}
    </section>
  );
});
