import { memo } from 'react';
import { Check, ListChecks } from 'lucide-react';
import type { UgcScene } from '../../types';

interface TeleprompterShotChecklistProps {
  scenes: UgcScene[];
  hookText: string;
  checkedIds: Record<string, boolean>;
  fullWidth: boolean;
  onToggleChecked: (id: string) => void;
}

export const TeleprompterShotChecklist = memo(function TeleprompterShotChecklist({
  scenes,
  hookText,
  checkedIds,
  fullWidth,
  onToggleChecked,
}: TeleprompterShotChecklistProps) {
  const completedCount = scenes.filter((s) => checkedIds[s.id]).length;

  return (
    <section
      className={`${
        fullWidth ? 'col-span-12' : 'col-span-12 lg:col-span-5'
      } bg-[#FFFFFF] border border-[#E2E8F0] rounded-2xl p-5 flex flex-col gap-4`}
    >
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#E2E8F0]">
        <div className="flex items-center gap-2">
          <ListChecks className="w-4 h-4 text-[#4F46E5]" />
          <h3 className="text-[14px] font-semibold text-[#0F172A]">
            Shot-by-Shot Camera Checklist
          </h3>
        </div>
        <span className="px-2.5 py-0.5 rounded-full bg-[#ECFDF5] text-[#065F46] font-mono text-[11px] font-semibold tabular-nums">
          {completedCount}/{scenes.length} shot
        </span>
      </div>

      <div className="flex flex-col gap-3">
        {scenes.map((scene, idx) => {
          const isDone = Boolean(checkedIds[scene.id]);
          return (
            <button
              key={scene.id}
              type="button"
              onClick={() => onToggleChecked(scene.id)}
              className={`w-full text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                isDone
                  ? 'bg-[#ECFDF5]/60 border-[#10B981]/40'
                  : 'bg-[#F8FAFC] border-[#E2E8F0] hover:border-[#4F46E5]'
              }`}
            >
              <div className="flex items-start gap-3">
                <span
                  className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 mt-0.5 ${
                    isDone
                      ? 'bg-[#10B981] border-[#10B981] text-white'
                      : 'bg-[#FFFFFF] border-[#CBD5E1]'
                  }`}
                >
                  {isDone && <Check className="w-3.5 h-3.5" />}
                </span>
                <div className="flex-1 min-w-0 flex flex-col gap-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[13px] font-semibold text-[#0F172A]">
                      Shot {idx + 1} · {scene.title}
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-[#EEF2FF] text-[#4F46E5] font-mono text-[11px] font-semibold tabular-nums shrink-0">
                      {scene.timeRange}
                    </span>
                  </div>
                  <p className="text-[12px] font-medium text-[#047857] bg-[#ECFDF5] px-2.5 py-1.5 rounded-lg">
                    Angle: {scene.cameraAngle}
                  </p>
                  <p className="text-[12px] text-[#475569] leading-[18px]">
                    <strong className="text-[#0F172A]">Say:</strong>{' '}
                    {idx === 0 ? hookText : scene.spokenLine}
                  </p>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
});
