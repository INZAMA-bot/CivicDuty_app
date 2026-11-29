import React from 'react';
import { Layers } from 'lucide-react';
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
      title: t('citizenSpeaks') || 'Citizen SPEAKS',
      detail: govEnabled
        ? (t('loopSpeaks') || 'Report an issue or praise good service')
        : (t('loopSpeaks') || 'Rate a local business, report a service issue, or praise staff'),
    },
    {
      num: 2,
      title: t('officeServes') || (govEnabled ? 'Office / Provider SERVES' : 'Service Provider SERVES'),
      detail: t('loopServes') || 'The responsible team responds and takes action',
    },
    {
      num: 3,
      title: t('loopProof') || 'Uploads PROOF',
      detail: govEnabled
        ? 'Photos or official updates are posted publicly'
        : 'Photos or verified service updates are posted publicly',
    },
    {
      num: 4,
      title: t('citizenBeHeard') || 'Citizen confirms HEARD',
      detail: t('loopHeard') || 'You and neighbors confirm the outcome',
    },
    {
      num: 5,
      title: t('loopResolved') || 'Resolved',
      detail: t('resolved') || 'Closed or commended on the public record',
    },
  ];

  return (
    <div
      className={`p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] space-y-3 shadow-2xs ${className}`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 sm:gap-2 font-mono text-xs uppercase tracking-wider text-slate-600 dark:text-slate-400">
        <div className="flex items-center gap-2 min-w-0">
          <Layers className="text-emerald-600 dark:text-emerald-400 shrink-0" size={16} />
          <span className="font-semibold text-slate-700 dark:text-slate-300 leading-snug">
            {t('howCivicDutyWorks') || 'How CivicDuty Works'}
          </span>
        </div>
        <span className="text-[11px] font-mono font-semibold text-emerald-700 dark:text-emerald-400 sm:shrink-0">
          {t('motto') || 'Speak · Serve · Be Heard'}
        </span>
      </div>

      <div className="space-y-2">
        {steps.map((s) => {
          const isResolved = s.num === 5;
          return (
            <div
              key={s.num}
              className={`px-3.5 py-2.5 rounded-xl border flex items-center gap-3 transition-colors ${
                isResolved
                  ? 'bg-[#eaf7ee] dark:bg-emerald-950/30 border-[#bbf0cb] dark:border-emerald-800/60 text-emerald-800 dark:text-emerald-300'
                  : 'bg-white dark:bg-[#0e1116] border-[#e3e6ea] dark:border-[#262b36] text-slate-800 dark:text-slate-200'
              }`}
            >
              <div
                className={`w-6 h-6 rounded-md font-mono text-xs font-bold tabular-nums flex items-center justify-center shrink-0 ${
                  isResolved
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                }`}
              >
                {s.num}
              </div>
              <div className="min-w-0 flex flex-col sm:flex-row sm:items-center sm:gap-2">
                <span className="text-xs sm:text-[13px] font-mono font-bold tracking-tight">
                  {s.title}
                </span>
                <span className="hidden sm:inline text-slate-300 dark:text-slate-700" aria-hidden="true">
                  ·
                </span>
                <span
                  className={`text-[11.5px] sm:text-xs ${
                    isResolved
                      ? 'text-emerald-700 dark:text-emerald-300/90 font-medium'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {s.detail}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

