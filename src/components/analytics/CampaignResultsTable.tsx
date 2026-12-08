import { memo } from 'react';
import { Trash2 } from 'lucide-react';
import type { CampaignResultRow } from '../../types';
import { formatINR, formatIndianNumber } from '../../utils/analytics';

interface CampaignResultsTableProps {
  rows: CampaignResultRow[];
  onDeleteRow: (rowId: string) => void;
}

export const CampaignResultsTable = memo(function CampaignResultsTable({
  rows,
  onDeleteRow,
}: CampaignResultsTableProps) {
  return (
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
                  onClick={() => onDeleteRow(r.id)}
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
              <td colSpan={10} className="py-6 text-center text-[#64748B]">
                No campaign rows yet. Click &ldquo;Load Sample Campaign Results&rdquo; or upload a CSV.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
});
