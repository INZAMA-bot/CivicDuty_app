import React from 'react';
import { Check, Layers } from 'lucide-react';
import { useApp } from '../context/AppContext';

interface StatutoryPipelineCardProps {
  activeStage?: 1 | 2 | 3 | 4 | 5;
  variant?: 'compact' | 'full';
  className?: string;
  isPrivateTrack?: boolean;
  govEnabled?: boolean;
}

export const StatutoryPipelineCard: React.FC<StatutoryPipelineCardProps> = ({
  className = '',
  govEnabled = true,
}) => {
  const { t } = useApp();
  const steps = [
    {
      num: 1,
      title: t('loopSpeaks') || 'Citizen SPEAKS',
      detail: govEnabled
        ? 'Report an issue or praise good service with location & photos'
        : 'Rate a local business, report a service issue, or praise staff',
    },
    {
      num: 2,
      title: t('loopServes') || (govEnabled ? 'Office / Provider SERVES' : 'Service Provider SERVES'),
      detail: govEnabled
        ? 'The responsible office posts a public reply and takes action'
        : 'The business or service team responds and takes action',
    },
    {
      num: 3,
      title: t('loopProof') || 'Proof Required',
      detail: govEnabled
        ? 'Offices must upload a photo, video, or work order before Resolve unlocks'
        : 'Providers must upload a photo, video, or document before Resolve unlocks',
    },
    {
      num: 4,
      title: t('loopHeard') || 'Citizen confirms HEARD',
      detail: 'You confirm whether it was truly fixed — clicking No re-opens it',
    },
    {
      num: 5,
      title: t('loopResolved') || 'Resolved',
      detail: 'Closed permanently on the public record and Civic Score awarded',
    },
  ];

  return (
    <section
      aria-label={t('howCivicDutyWorks') || 'How CivicDuty Works'}
      className={`p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] space-y-3.5 ${className}`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 sm:gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <Layers className="text-emerald-600 dark:text-emerald-400 shrink-0" size={16} strokeWidth={1.75} />
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-200 leading-snug">
            {t('howCivicDutyWorks') || 'How CivicDuty Works'}
          </h2>
        </div>
        <span className="text-[11px] font-mono font-medium text-emerald-700 dark:text-emerald-400 sm:shrink-0">
          {t('motto') || 'Speak. Serve. Be Heard.'}
        </span>
      </div>

      <div className="space-y-2">
        {steps.map((s) => {
          const isResolved = s.num === 5;
          return (
            <div
              key={s.num}
              className={`px-3.5 py-2.5 rounded-xl border flex items-start sm:items-center gap-3 transition-colors duration-150 ${
                isResolved
                  ? 'bg-emerald-50/70 dark:bg-emerald-950/25 border-emerald-200 dark:border-emerald-800/60'
                  : 'bg-[#f8f9fa] dark:bg-[#0e1116] border-[#e3e6ea] dark:border-[#262b36]'
              }`}
            >
              <div
                className={`w-6 h-6 rounded-md font-mono text-[11px] font-bold tabular-nums flex items-center justify-center shrink-0 mt-0.5 sm:mt-0 ${
                  isResolved
                    ? 'bg-emerald-600 text-white'
                    : 'bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] text-slate-600 dark:text-slate-300'
                }`}
              >
                {isResolved ? <Check size={12} strokeWidth={2.75} /> : s.num}
              </div>
              <div className="min-w-0 flex-1 flex flex-col sm:flex-row sm:items-baseline sm:gap-2">
                <span
                  className={`text-[13px] font-semibold tracking-tight shrink-0 ${
                    isResolved
                      ? 'text-emerald-900 dark:text-emerald-200'
                      : 'text-slate-900 dark:text-slate-100'
                  }`}
                >
                  {s.title}
                </span>
                <span className="hidden sm:inline text-slate-300 dark:text-slate-700" aria-hidden="true">
                  ·
                </span>
                <span
                  className={`text-xs leading-relaxed ${
                    isResolved
                      ? 'text-emerald-800/90 dark:text-emerald-300/90 font-medium'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {s.detail}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
