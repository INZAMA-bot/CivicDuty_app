import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { COUNTRIES } from '../data/countries';
import { NoteBox } from '../components/NoteBox';
import { ExecutiveTierAnalytics } from '../components/ExecutiveTierAnalytics';
import { BarChart3, Download, ArrowLeft } from 'lucide-react';
import { CountryCode } from '../types';
import { SearchableSelect } from '../components/SearchableSelect';

import { getPsMinistryInfo } from '../utils/helpers';

export const PsOpmAnalyticsView: React.FC = () => {
  const { user, go } = useApp();
  const [selectedCountry, setSelectedCountry] = useState<CountryCode>(user?.country || 'UG');

  const psInfo = getPsMinistryInfo(user);
  const isPureLinePs = Boolean(psInfo.isPs && !psInfo.isNationalSuperadmin && !psInfo.isMoLG);
  const isAuthorizedExecutive = Boolean(
    user &&
      !isPureLinePs &&
      (psInfo.isNationalSuperadmin || psInfo.isMoLG || user.role === 'platform_admin' || user.role === 'node_admin')
  );

  useEffect(() => {
    if (!user || (user.role !== 'platform_admin' && user.role !== 'node_admin')) {
      go('gov_inbox');
      return;
    }
    if (isPureLinePs) {
      go('ps_executive_desk');
    }
  }, [user, go, isPureLinePs]);

  if (!isAuthorizedExecutive) {
    return (
      <div className="p-6 max-w-md mx-auto mt-10 rounded-2xl bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] text-center space-y-3 shadow-xs">
        <p className="text-xs font-mono text-slate-600 dark:text-slate-300">
          {isPureLinePs
            ? 'Sector-Isolated Console: Central Analytics Restricted to OPM & MoLG'
            : 'Official Supervisory Clearance Required'}
        </p>
        <button
          type="button"
          onClick={() => go(isPureLinePs ? 'ps_executive_desk' : 'ob2')}
          className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-mono font-semibold cursor-pointer"
        >
          {isPureLinePs ? 'Return to Ministry Executive Desk' : 'Go to Official Desk Login'}
        </button>
      </div>
    );
  }

  // Derive default supervisory tier from user's rank
  const userRank = user?.escalation_rank || 1;
  const initialTier = psInfo.isMoLG ? 4 : userRank === 5 ? 5 : userRank === 3 ? 3 : userRank === 2 ? 2 : 1;
  const backTarget = psInfo.isNationalSuperadmin ? 'opm_command' : psInfo.isMoLG ? 'ps_molg_rollout' : 'gov_inbox';
  const effectiveCountry = psInfo.isMoLG ? ((user?.country || 'UG') as CountryCode) : selectedCountry;

  return (
    <div className="p-4 space-y-4 animate-fade-in pb-16 text-slate-800 dark:text-slate-100 max-w-6xl mx-auto">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <button
            onClick={() => go(backTarget)}
            className="text-[10px] mono text-emerald-700 dark:text-emerald-400 hover:underline flex items-center gap-1 font-bold mb-1 cursor-pointer"
          >
            <ArrowLeft size={12} /> {psInfo.isNationalSuperadmin ? 'Back to OPM National Command' : psInfo.isMoLG ? 'Back to MoLG Local Gov Command' : 'Back to Government Workspace'}
          </button>
          <h2 className="text-[22px] font-black text-slate-900 dark:text-white tracking-tight leading-tight">
            {psInfo.isMoLG ? 'MoLG Local Government Tier Analytics' : 'OPM Executive Analytics & Response Metrics'}
          </h2>
          <p className="text-[11px] mono text-slate-600 dark:text-zinc-400 mt-0.5">
            {psInfo.isMoLG
              ? 'Vote 011 · Local Government Scope Only (CAOs, Town Clerks, Sub-Counties & Parishes)'
              : 'Vote 003 National Supervision · Cross-MDA Resolution Speed, Backlog & Response Targets'}
          </p>
        </div>

        {/* Country Selector (National Superadmin / Multi-Country Scope Only) */}
        {!psInfo.isMoLG && (
          <div className="min-w-[200px]">
            <SearchableSelect
              value={selectedCountry}
              onChange={(val) => setSelectedCountry(val as CountryCode)}
              placeholder="Select nation..."
              searchPlaceholder="Search nation or code..."
              options={Object.entries(COUNTRIES).map(([code, c]) => ({
                value: code,
                label: `[${code}] ${c.name}`,
                keywords: `${c.name} ${code}`,
              }))}
              triggerClassName="!rounded-xl !py-1.5 !px-3"
            />
          </div>
        )}
      </div>

      {/* Embedded Comprehensive Executive Tier Analytics Engine */}
      <ExecutiveTierAnalytics
        initialCountry={effectiveCountry}
        initialTier={initialTier}
        initialScope={user?.scope}
        hideSisterMinistries={psInfo.isMoLG}
      />

      <NoteBox
        tone="teal"
        title="Official Escalation & Review Rules"
        text={
          psInfo.isMoLG
            ? 'District CAOs and Municipal Town Clerks exceeding the 48-hour SLA trigger automated MoLG compliance alerts; cross-sector utility or central ministry dependencies escalate to PS OPM.'
            : 'MDAs exceeding the 48-hour response target trigger automatic alerts on the OPM National Command dashboard for inter-ministerial coordination.'
        }
      />
    </div>
  );
};
