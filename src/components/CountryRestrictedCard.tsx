import React from 'react';
import { Lock, ArrowLeft, LogOut } from 'lucide-react';
import { CountryCode } from '../types';
import { COUNTRIES } from '../data/countries';
import { useApp } from '../context/AppContext';

interface CountryRestrictedCardProps {
  targetCountry: CountryCode;
  resourceLabel?: string;
}

export const CountryRestrictedCard: React.FC<CountryRestrictedCardProps> = ({
  targetCountry,
  resourceLabel = 'content',
}) => {
  const { user, selectedCountry, go, signOutToCountryGate, t } = useApp();
  const homeCode = (user?.country || selectedCountry || 'UG') as CountryCode;
  const homeCountry = COUNTRIES[homeCode];
  const foreignCountry = COUNTRIES[targetCountry];

  return (
    <div className="max-w-xl mx-auto my-8 p-6 rounded-2xl bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] shadow-xs space-y-4">
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800/60 flex items-center justify-center shrink-0 text-amber-700 dark:text-amber-300">
          <Lock size={18} />
        </div>
        <div className="space-y-1 min-w-0">
          <p className="text-[10px] font-mono font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400">
            {homeCountry?.flag} {homeCountry?.name || homeCode} ({homeCode}) · {t('lockedCountry')}
          </p>
          <h2 className="text-base font-bold text-slate-900 dark:text-white leading-snug">
            {t('countryLockTitle')}
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            This {resourceLabel} belongs to{' '}
            <span className="font-semibold text-slate-900 dark:text-white">
              {foreignCountry?.flag} {foreignCountry?.name || targetCountry} ({targetCountry})
            </span>
            . {t('countryLockDesc')}
          </p>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
        <button
          type="button"
          onClick={() => go('feed')}
          className="flex-1 px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <ArrowLeft size={14} />
          <span>Back to {homeCountry?.name || homeCode}</span>
        </button>
        <button
          type="button"
          onClick={() => signOutToCountryGate(targetCountry, 'ob1')}
          className="flex-1 px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <LogOut size={14} />
          <span>
            {t('signOutAndSwitchTo')} {foreignCountry?.name || targetCountry}
          </span>
        </button>
      </div>
    </div>
  );
};
