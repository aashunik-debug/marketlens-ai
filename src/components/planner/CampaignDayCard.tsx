import { memo } from 'react';
import {
  ArrowRight,
  Check,
  Clapperboard,
  Clock,
  Copy,
  MapPin,
  MessageCircle,
  Tag,
  Target,
} from 'lucide-react';
import type { CampaignChannel, CampaignDayItem } from '../../types';

function getChannelBadgeStyle(channel: CampaignChannel): {
  pillClass: string;
  Icon: typeof Clapperboard;
} {
  switch (channel) {
    case 'Instagram Reel':
      return {
        pillClass: 'bg-[#EEF2FF] text-[#4F46E5] border border-[#4F46E5]/20',
        Icon: Clapperboard,
      };
    case 'WhatsApp':
      return {
        pillClass: 'bg-[#ECFDF5] text-[#065F46] border border-[#10B981]/25',
        Icon: MessageCircle,
      };
    case 'Google Business':
      return {
        pillClass: 'bg-[#F1F5F9] text-[#0F172A] border border-[#CBD5E1]',
        Icon: MapPin,
      };
    case 'Local Offer':
      return {
        pillClass: 'bg-[#FFFBEB] text-[#92400E] border border-[#F59E0B]/30',
        Icon: Tag,
      };
  }
}

interface CampaignDayCardProps {
  day: CampaignDayItem;
  isCopied: boolean;
  onCopyDay: (day: CampaignDayItem) => void;
  onBuildReel: (day: CampaignDayItem) => void;
}

export const CampaignDayCard = memo(function CampaignDayCard({
  day,
  isCopied,
  onCopyDay,
  onBuildReel,
}: CampaignDayCardProps) {
  const { pillClass, Icon } = getChannelBadgeStyle(day.channel);
  const isReel = day.channel === 'Instagram Reel';

  return (
    <article className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-2xl p-5 flex flex-col gap-3.5 transition-colors hover:border-[#CBD5E1]">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="px-2.5 py-1 rounded-lg bg-[#0F172A] text-white font-mono text-[12px] font-semibold tabular-nums">
            Day {day.dayNumber} · {day.dayLabel}
          </span>
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[12px] font-semibold ${pillClass}`}
          >
            <Icon className="w-3.5 h-3.5" />
            <span>{day.channel}</span>
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-[12px]">
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] font-mono text-[#475569] tabular-nums">
            <Clock className="w-3.5 h-3.5 text-[#64748B]" />
            <span>{day.bestPostingTime}</span>
          </span>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#ECFDF5] text-[#065F46] font-semibold">
            <Target className="w-3.5 h-3.5 text-[#10B981]" />
            <span>{day.targetKpi}</span>
          </span>
        </div>
      </div>

      <div>
        <h3 className="text-[15px] font-semibold text-[#0F172A]">
          {day.contentTheme}
        </h3>
        {isReel && day.reelAngle && (
          <p className="text-[12px] text-[#4F46E5] font-medium mt-0.5">
            Reel Hook Angle: {day.reelAngle}
          </p>
        )}
      </div>

      <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex flex-col gap-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-semibold text-[#64748B]">
            {day.channel === 'WhatsApp'
              ? 'Ready-to-Send WhatsApp Broadcast'
              : day.channel === 'Instagram Reel'
                ? 'Ready-to-Copy Reel Caption'
                : day.channel === 'Google Business'
                  ? 'Google Business Profile Post'
                  : 'Local Offer Promo Copy'}
          </span>
          <button
            type="button"
            onClick={() => onCopyDay(day)}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[12px] font-semibold border transition-colors cursor-pointer ${
              isCopied
                ? 'bg-[#ECFDF5] border-[#10B981]/40 text-[#065F46]'
                : 'bg-[#FFFFFF] border-[#E2E8F0] text-[#0F172A] hover:border-[#4F46E5] hover:text-[#4F46E5]'
            }`}
          >
            {isCopied ? (
              <>
                <Check className="w-3.5 h-3.5 text-[#10B981]" />
                <span>Copied!</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-[#64748B]" />
                <span>Copy</span>
              </>
            )}
          </button>
        </div>
        <p className="text-[13px] text-[#334155] leading-[20px] whitespace-pre-line">
          {day.copyText}
        </p>
      </div>

      {isReel && (
        <div className="pt-1 flex items-center justify-between gap-3">
          <span className="text-[12px] text-[#64748B]">
            Pre-fills topic &amp; creative angle directly in Tab 2
          </span>
          <button
            type="button"
            onClick={() => onBuildReel(day)}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-[#4F46E5] hover:bg-[#4338CA] text-white text-[13px] font-semibold transition-colors whitespace-nowrap cursor-pointer"
          >
            <span>Build in UGC Studio</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </article>
  );
});
