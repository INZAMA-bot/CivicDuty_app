import React, { useState, useMemo, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { GOV_CODES } from '../data/tiers';
import { COUNTRIES } from '../data/countries';
import { getCountryDesksProfile, EscalationTierItem, AccountingDeskPreset } from '../data/countryDesks';
import { getCountryGovernanceSchema } from '../data/countryGovernance';
import { findBranchByCode } from '../data/enterpriseBranches';
import { getPsMinistryInfo, isMinisterSession } from '../utils/helpers';
import {
  KeyRound,
  Building,
  ShieldCheck,
  ArrowRight,
  Lock,
  Landmark,
  Search,
  ChevronRight,
  ChevronDown,
  Layers,
  Handshake,
  GraduationCap,
  UtensilsCrossed,
  HeartPulse,
  Bus,
  Zap,
  Building2,
  CheckCircle2,
  X,
  Users,
  AlertTriangle,
} from 'lucide-react';
import { UserSession } from '../types';

export const GovLoginView: React.FC = () => {
  const {
    user,
    setUser,
    go,
    toast,
    logAudit,
    teamMembers,
    invites,
    customGovCodes,
    setActiveDeptCountry,
    setSelectedMinistryId,
    showDemos,
    selectedCountry: ctxSelectedCountry,
    setSelectedCountry: setCtxSelectedCountry,
    getCountrySectorMode,
    isGovEnabled,
  } = useApp();

  const selectedCountry = ctxSelectedCountry || user?.country || 'UG';
  const setSelectedCountry = (code: string) => {
    setCtxSelectedCountry(code as any);
  };
  const [countrySearch, setCountrySearch] = useState('');
  const [showCountryPicker, setShowCountryPicker] = useState(false);

  const sectorMode = getCountrySectorMode(selectedCountry as any);
  const govEnabled = isGovEnabled(selectedCountry as any);

  // Track which escalation tier or specialized desk is currently selected
  const [selectedDeskKey, setSelectedDeskKey] = useState<string>('rank-2');
  // Per-desk access code state so multiple desks have their own independent input
  const [deskCodes, setDeskCodes] = useState<Record<string, string>>({});
  // Universal / Manual Access Code fallback
  const [manualCode, setManualCode] = useState('');
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState<'hierarchy' | 'team_roster' | 'ministries' | 'providers' | 'manual'>(() =>
    isGovEnabled((ctxSelectedCountry || user?.country || 'UG') as any) ? 'hierarchy' : 'providers'
  );
  const [providerSearch, setProviderSearch] = useState('');
  const [providerCategory, setProviderCategory] = useState<string>('all');

  useEffect(() => {
    if (!govEnabled && ['hierarchy', 'team_roster', 'ministries'].includes(activeTab)) {
      setActiveTab('providers');
    } else if (!showDemos && activeTab === 'team_roster') {
      setActiveTab(govEnabled ? 'hierarchy' : 'providers');
    }
  }, [govEnabled, selectedCountry, showDemos, activeTab]);

  const profile = useMemo(() => getCountryDesksProfile(selectedCountry), [selectedCountry]);
  const gov = useMemo(() => getCountryGovernanceSchema(selectedCountry), [selectedCountry]);

  const countryList = useMemo(
    () =>
      Object.entries(COUNTRIES).map(([code, info]) => ({
        code,
        name: info?.name || code,
        flag: info?.flag || code,
      })),
    []
  );

  const filteredCountries = useMemo(() => {
    const q = countrySearch.trim().toLowerCase();
    if (!q) return countryList;
    return countryList.filter(
      (c) => c.name.toLowerCase().includes(q) || c.code.toLowerCase().includes(q)
    );
  }, [countrySearch, countryList]);

  const authenticateWithCode = (rawCode: string, expectedCodeForDesk?: string, deskTitle?: string) => {
    const clean = (rawCode || '').trim().toUpperCase();
    if (!clean) {
      setError('Please enter the official access code for this desk.');
      return;
    }

    if (expectedCodeForDesk && clean !== expectedCodeForDesk.toUpperCase()) {
      setError(
        showDemos
          ? `Wrong Code: Access code "${clean}" does not match ${deskTitle || 'selected desk'}. Each account uses its own specific code (${expectedCodeForDesk}).`
          : `Wrong Code: Invalid access code "${clean}" for ${deskTitle || 'selected desk'}. Check the exact code for this account.`
      );
      return;
    }

    // Ensure profile codes for selectedCountry are registered in GOV_CODES
    getCountryDesksProfile(selectedCountry);

    // 1. Check dynamic teamMembers
    const dynamicMember = teamMembers?.find((m) => m.code?.toUpperCase() === clean);
    if (dynamicMember) {
      const mCountry = (dynamicMember as any).country || selectedCountry;
      if (mCountry !== selectedCountry) {
        setError(
          `Wrong Country: Code "${clean}" belongs to ${COUNTRIES[mCountry as any]?.name || mCountry}. Switch to ${COUNTRIES[mCountry as any]?.name || mCountry} or enter a code for ${COUNTRIES[selectedCountry as any]?.name || selectedCountry}.`
        );
        return;
      }
      if (!isGovEnabled(mCountry as any) && dynamicMember.role !== 'read_only') {
        const modeText = getCountrySectorMode(mCountry as any) === 'gov_lapsed' ? 'pending annual subscription renewal' : 'operating in Private Sector Only (B2B) mode';
        setError(
          `Government Desks Offline: ${COUNTRIES[mCountry as any]?.name || mCountry} is currently ${modeText}. Switch to Registered Service Desks or renew via the Partnership Hub.`
        );
        return;
      }
      const newUser: UserSession = {
        id: 'gov_' + Date.now(),
        name: dynamicMember.name,
        country: mCountry,
        role: dynamicMember.role as any,
        role_label: dynamicMember.role_label,
        real_title_short: (dynamicMember as any).real_title_short || dynamicMember.role_label,
        dept: dynamicMember.dept,
        scope: dynamicMember.scope,
        scope_label: dynamicMember.scope,
        entity_type: 'government',
        hierarchy_level: (dynamicMember as any).hierarchy_level,
        is_admin: dynamicMember.role === 'node_admin' || dynamicMember.role === 'platform_admin',
      };
      setError('');
      setUser(newUser);
      setCtxSelectedCountry(mCountry as any);
      setActiveDeptCountry(mCountry);
      logAudit('gov_login', dynamicMember.dept, `${dynamicMember.name} signed in via code ${clean}`);
      toast(`Authenticated: ${dynamicMember.name}`, 'emerald');
      go('gov_inbox');
      return;
    }

    // 1b. Check if clean is a Branch Access Code (Nationwide Superadmin Branch Network)
    const branchMatch = findBranchByCode(clean);
    let match: any = branchMatch
      ? {
          country: branchMatch.country,
          dept: branchMatch.deptId,
          scope: branchMatch.accessCode.toLowerCase(),
          role: 'node_admin',
          is_admin: true,
          is_superadmin: false,
          is_branch_manager: true,
          role_label: `Branch Manager · ${branchMatch.name}`,
          organization_name: `${branchMatch.brandName} (${branchMatch.name})`,
          officer_name: branchMatch.managerName || 'Branch Manager',
          branch_id: branchMatch.id,
          branch_name: branchMatch.name,
          branch_district: branchMatch.district,
          branch_subcounty: branchMatch.subcounty,
          branch_parish: branchMatch.parish,
          entity_type: 'non_government_entity',
          entity_category: 'food_dining',
          is_utility: true,
          duty_station: `${branchMatch.parish}, ${branchMatch.district}`,
          contact_phone: branchMatch.managerPhone,
        }
      : GOV_CODES[clean] || (customGovCodes ? customGovCodes[clean] : undefined);
    if (!match) {
      for (const c of countryList) {
        const pProf = getCountryDesksProfile(c.code);
        if (GOV_CODES[clean]) {
          match = GOV_CODES[clean];
          break;
        }
        const provMatch = pProf.verifiedProviders?.find((p) => p.code === clean);
        if (provMatch) {
          match = {
            country: c.code,
            dept: provMatch.deptId || provMatch.code.toLowerCase().replace(/[^a-z0-9]/g, '_'),
            scope: provMatch.code.toLowerCase(),
            role: 'node_admin',
            is_admin: true,
            role_label: provMatch.roleLabel,
            organization_name: provMatch.orgName,
            officer_name: provMatch.officerName,
            entity_type: 'non_government_entity',
            entity_category: provMatch.category,
            is_utility: true,
          };
          break;
        }
      }
    }

    if (match) {
      const targetCountry = match.country || selectedCountry;
      if (targetCountry !== selectedCountry) {
        setError(
          `Wrong Country: Code "${clean}" belongs to ${COUNTRIES[targetCountry as any]?.name || targetCountry}. Switch country to ${COUNTRIES[targetCountry as any]?.name || targetCountry} or enter a code for ${COUNTRIES[selectedCountry as any]?.name || selectedCountry}.`
        );
        return;
      }
      const isPrivateDeskLogin = match.entity_type === 'non_government_entity';
      const isReadOnlyAudit =
        clean.startsWith('AUDIT-RO-') ||
        match.targetView === 'gov_audit' ||
        match.role === 'read_only';
      if (!isPrivateDeskLogin && !isReadOnlyAudit && !isGovEnabled(targetCountry as any)) {
        const modeText =
          getCountrySectorMode(targetCountry as any) === 'gov_lapsed'
            ? 'pending annual national subscription renewal'
            : 'operating in Private Sector Only (B2B) mode';
        setError(
          `Government Desk Offline: ${COUNTRIES[targetCountry as any]?.name || targetCountry} is currently ${modeText}. Private Service Desks & Read-Only Statutory Audit passes (AUDIT-RO-*) remain open.`
        );
        return;
      }
      const labelStr = match.organization_name || match.role_label || match.label || deskTitle || 'Government Desk';
      const shortStr = match.real_title_short || match.role_label || match.label || 'GOV';
      const newUser: UserSession = {
        id: 'gov_' + Date.now(),
        name: `${match.officer_name || labelStr} (${match.scope_label || match.scope || targetCountry})`,
        country: targetCountry,
        role: match.role || 'node_admin',
        role_label: match.role_label || labelStr,
        real_title_short: shortStr,
        dept: match.dept || 'molg',
        scope: match.scope || targetCountry,
        deskCode: clean,
        scope_label: match.scope_label || match.scope || targetCountry,
        entity_type: match.entity_type === 'non_government_entity' ? 'non_government_entity' : 'government',
        entity_category: match.entity_category,
        organization_name: match.organization_name,
        officer_name: match.officer_name,
        hierarchy_level: match.hierarchy_level,
        escalation_rank: match.escalation_rank,
        is_admin: match.role === 'platform_admin' || match.role === 'node_admin' || Boolean(match.is_admin),
        is_utility: Boolean(match.is_utility),
      };

      setError('');
      setUser(newUser);
      setCtxSelectedCountry(targetCountry as any);
      setActiveDeptCountry(targetCountry);
      logAudit('gov_login', newUser.dept || 'gov', `${labelStr} signed in via code ${clean}`);
      toast(`Authenticated: ${labelStr}`, 'emerald');

      // Check if this is a Read-Only External Auditor Subpoena Token (e.g. AUDIT-RO-UG-2026) or Constitutional Ombudsman Desk
      if (
        clean.startsWith('AUDIT-RO-') ||
        match.targetView === 'gov_audit' ||
        clean.endsWith('-9999') ||
        clean.includes('IGG') ||
        clean.includes('OMBUDSMAN') ||
        clean.includes('EACC') ||
        clean.includes('CHRAJ') ||
        clean.includes('PCCB') ||
        clean.includes('PPSA') ||
        clean.includes('LOKPAL') ||
        newUser.dept === 'igg'
      ) {
        go('gov_audit');
        return;
      }

      const isMinisterLogin = isMinisterSession({
        ...newUser,
        is_superadmin: Boolean(match.is_superadmin),
      });

      const psCheck = getPsMinistryInfo({
        ...newUser,
        is_superadmin: Boolean(match.is_superadmin),
      });
      if (psCheck.isNationalSuperadmin && !psCheck.isMoLG && !isMinisterLogin) {
        setSelectedMinistryId(psCheck.ministryId || (targetCountry === 'UG' ? 'PS-OPM' : `PS-${targetCountry}-CABINET`));
        go('opm_command');
      } else if (psCheck.isMoLG && !isMinisterLogin) {
        setSelectedMinistryId(psCheck.ministryId || gov.localGovMinistryId);
        go('ps_molg_rollout');
      } else if (
        (psCheck.isPs && psCheck.ministryId) ||
        isMinisterLogin
      ) {
        setSelectedMinistryId(psCheck.ministryId || (clean.includes('OPM') ? 'PS-OPM' : clean.includes('MOLG') ? gov.localGovMinistryId : `PS-${targetCountry}-WORKS`));
        go('ps_executive_desk');
      } else {
        go('gov_inbox');
      }
      return;
    }

    // 2B. Check commissioned invites & Cabinet Minister / State Minister Warrant Codes (MIN-* / STM-*)
    const matchedInvite = invites?.find((inv) => inv.code?.toUpperCase() === clean);
    if (matchedInvite || clean.startsWith('MIN-') || clean.startsWith('STM-')) {
      const codeParts = clean.split('-');
      const codeCountry = codeParts.find((seg, idx) => idx >= 1 && Boolean(COUNTRIES[seg as any]));
      const targetCountry = (matchedInvite?.country || codeCountry || selectedCountry) as any;
      if (targetCountry !== selectedCountry) {
        setError(
          `Wrong Country: Code "${clean}" belongs to ${COUNTRIES[targetCountry]?.name || targetCountry}. Switch country or use a code for ${COUNTRIES[selectedCountry as any]?.name || selectedCountry}.`
        );
        return;
      }
      if (!isGovEnabled(targetCountry as any) && matchedInvite?.role !== 'read_only' && !clean.startsWith('MIN-') && !clean.startsWith('STM-')) {
        setError(
          `Government Desk Offline: ${COUNTRIES[targetCountry]?.name || targetCountry} is operating in Private Sector Only mode until its national subscription activates.`
        );
        return;
      }

      const isStateMin = clean.startsWith('STM-') || matchedInvite?.title?.toUpperCase().includes('STATE');
      const isMinister = isMinisterSession({
        code: clean,
        role: matchedInvite?.role,
        role_label: matchedInvite?.title,
      });

      // Extract ministry code if present in MIN-MOWT-UG-2026 or MIN-UG-MOWT-2026 or MIN-WORKS-KE-2026
      const minToken = codeParts.find((seg, idx) => idx >= 1 && seg !== '2026' && !COUNTRIES[seg as any]);
      const minSegment = minToken
        ? targetCountry === 'UG'
          ? `PS-${minToken}`
          : `PS-${targetCountry}-${minToken}`
        : targetCountry === 'UG'
        ? 'PS-MOWT'
        : `PS-${targetCountry}-WORKS`;
      const boundMinistryId = matchedInvite?.scope?.startsWith('PS-') ? matchedInvite.scope : minSegment;
      const boundDept = matchedInvite?.dept || (minToken ? minToken.toLowerCase() : 'works');

      const roleTitle =
        matchedInvite?.title ||
        (isStateMin
          ? `Minister of State — ${boundDept.toUpperCase()} (${COUNTRIES[targetCountry]?.name || targetCountry})`
          : `Cabinet Minister — ${boundDept.toUpperCase()} (${COUNTRIES[targetCountry]?.name || targetCountry})`);
      const officialName =
        matchedInvite?.name ||
        (isStateMin ? 'Hon. Minister of State' : 'Hon. Cabinet Minister');

      const ministerSession: UserSession = {
        id: 'gov_min_' + Date.now(),
        name: `${officialName} (${roleTitle})`,
        country: targetCountry,
        role: isMinister ? 'read_only' : (matchedInvite?.role as any) || 'node_admin',
        role_label: isMinister
          ? `${roleTitle} · Read-Only Executive Oversight (PFMA)`
          : roleTitle,
        real_title_short: isMinister
          ? isStateMin
            ? 'STATE MINISTER (RO)'
            : 'CABINET MINISTER (RO)'
          : 'OFFICIAL',
        dept: boundDept,
        scope: boundMinistryId,
        scope_label: `${matchedInvite?.duty_station || 'Ministry of Works & Transport'} (${
          isMinister ? 'Read-Only Executive Warrant' : 'Active Warrant'
        })`,
        entity_type: 'government',
        is_admin: !isMinister,
      };

      setError('');
      setUser(ministerSession);
      setCtxSelectedCountry(targetCountry);
      setActiveDeptCountry(targetCountry);
      setSelectedMinistryId(boundMinistryId);
      logAudit(
        'minister_ro_login',
        ministerSession.dept || 'mowt',
        `${officialName} signed in via warrant code ${clean} (${ministerSession.role === 'read_only' ? 'Read-Only Executive Oversight' : 'Active'})`
      );
      toast(
        isMinister
          ? `Authenticated: ${officialName} · Read-Only Executive Oversight (PFMA)`
          : `Authenticated: ${officialName}`,
        'emerald'
      );
      go(isMinister ? 'ps_executive_desk' : 'gov_inbox');
      return;
    }

    // 3. Support instant Read-Only External Auditor Passcode pattern (AUDIT-RO-<COUNTRY>-2026)
    if (clean.startsWith('AUDIT-RO-')) {
      const parts = clean.split('-');
      const tokenCountry = parts[2] && COUNTRIES[parts[2] as any] ? parts[2] : selectedCountry;
      if (tokenCountry !== selectedCountry) {
        setError(
          `Wrong Country: Auditor code "${clean}" belongs to ${COUNTRIES[tokenCountry as any]?.name || tokenCountry}.`
        );
        return;
      }
      const roUser: UserSession = {
        id: 'auditor_ro_' + Date.now(),
        name: `External Statutory Auditor (${tokenCountry} Read-Only Pass)`,
        country: tokenCountry as any,
        role: 'read_only',
        role_label: 'Auditor General / IGG Read-Only Inspector',
        real_title_short: 'EXT-AUDITOR (RO)',
        dept: 'igg',
        scope: tokenCountry,
        scope_label: `${COUNTRIES[tokenCountry as any]?.name || tokenCountry} Read-Only Audit Scope`,
        entity_type: 'government',
        is_admin: false,
      };
      setError('');
      setUser(roUser);
      setCtxSelectedCountry(tokenCountry as any);
      setActiveDeptCountry(tokenCountry as any);
      logAudit('external_auditor_ro_login', 'AUDIT-LEDGER', `Read-only external auditor authenticated via token ${clean}`);
      toast('Authenticated: Read-Only External Auditor Token · Opening 5-Page Audit Suite', 'emerald');
      go('gov_audit');
      return;
    }

    setError(
      expectedCodeForDesk && showDemos
        ? `Invalid access code "${clean}". Tap "Auto-fill: ${expectedCodeForDesk}" to test this desk.`
        : 'Invalid access code. Select your desk from the Government Tiers above or check your issued code.'
    );
  };

  return (
    <div className="animate-fade-in px-3.5 sm:px-5 pt-4 pb-16 max-w-2xl mx-auto space-y-4 text-slate-900 dark:text-slate-100">
      {/* Main Studio Card */}
      <div className="bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] rounded-xl overflow-hidden">
        {/* Top Studio Header Bar — Unobstructed Full-Width Title + Separated Partnership Hub Action Strip */}
        <div className="px-4 py-3.5 border-b border-[#e3e6ea] dark:border-[#262b36] bg-[#f8f9fa] dark:bg-[#0e1116] space-y-3">
          <div className="flex items-start justify-between gap-2.5">
            <div className="flex items-start gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/25 flex items-center justify-center text-amber-600 dark:text-amber-400 shrink-0 mt-0.5">
                <Landmark size={16} strokeWidth={1.75} />
              </div>
              <div className="min-w-0">
                <h1 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white tracking-tight leading-snug">
                  Official &amp; Service Desk Sign-In
                </h1>
                <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400 mt-0.5 leading-normal">
                  Pick your country · Choose your desk · Enter access code
                </p>
              </div>
            </div>

            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20 text-[9.5px] font-mono font-semibold shrink-0">
              <Lock size={10} />
              <span>Verified Access</span>
            </span>
          </div>

          {/* Separated Partnership Hub & Bilateral Gateway Strip */}
          <div className="pt-2.5 border-t border-[#e3e6ea] dark:border-[#262b36] flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="text-[10.5px] font-mono font-semibold text-slate-700 dark:text-slate-300">
                Government Partnership &amp; Requests
              </div>
              <div className="text-[10px] font-mono text-slate-500 dark:text-slate-400">
                Official CivicDuty coordination &amp; desk change requests
              </div>
            </div>

            <button
              type="button"
              onClick={() => go('gov_partnership')}
              className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[10.5px] font-mono font-semibold flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer"
              title="Open Government Partnership & Bilateral Communication Hub"
            >
              <Handshake size={12} strokeWidth={1.75} />
              <span>Partnership Hub</span>
              <ArrowRight size={11} />
            </button>
          </div>
        </div>

        <div className="p-4 space-y-4">
          {/* STEP 1: Country / Sovereign Jurisdiction Selector */}
          <div className="p-3.5 rounded-xl bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <label className="text-[10.5px] font-mono font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                1. Choose Country
              </label>
              <button
                type="button"
                onClick={() => setShowCountryPicker(!showCountryPicker)}
                className="text-[11px] font-mono font-semibold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1 cursor-pointer"
              >
                <span>{showCountryPicker ? 'Close List' : `All ${countryList.length} Countries`}</span>
                <ChevronDown
                  size={12}
                  className={showCountryPicker ? 'rotate-180 transition-transform' : 'transition-transform'}
                />
              </button>
            </div>

            {/* Active Country Summary Banner */}
            <div
              onClick={() => setShowCountryPicker(!showCountryPicker)}
              className="p-2.5 rounded-lg bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] hover:border-emerald-500/50 flex items-center justify-between gap-2 cursor-pointer transition-colors"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="px-2 py-1 rounded bg-emerald-500/10 border border-emerald-500/25 text-emerald-700 dark:text-emerald-400 font-mono text-xs font-bold shrink-0">
                  {profile.countryCode}
                </span>
                <div className="min-w-0">
                  <div className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white leading-snug">
                    {profile.countryName}
                  </div>
                  <div className="text-[10px] font-mono text-slate-500 dark:text-slate-400 leading-snug">
                    {profile.statutoryFramework}
                  </div>
                </div>
              </div>
              <span className="text-[10px] font-mono font-semibold text-slate-500 dark:text-slate-400 shrink-0">
                Change ▾
              </span>
            </div>

            {/* Quick Jurisdiction Switcher Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none pt-0.5">
              {['UG', 'NL', 'KE', 'TZ', 'RW', 'NG', 'ZA', 'GH', 'GB', 'US'].map((code) => {
                const c = COUNTRIES[code];
                if (!c) return null;
                const isSel = selectedCountry === code;
                return (
                  <button
                    key={code}
                    type="button"
                    onClick={() => {
                      setSelectedCountry(code);
                      setError('');
                    }}
                    className={`px-2.5 py-1 rounded-lg text-[10.5px] font-mono font-semibold whitespace-nowrap border transition-colors cursor-pointer ${
                      isSel
                        ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-950 border-slate-900 dark:border-white'
                        : 'bg-white dark:bg-[#161a22] text-slate-600 dark:text-slate-300 border-[#e3e6ea] dark:border-[#262b36] hover:border-slate-400'
                    }`}
                  >
                    {code} · {c.name}
                  </button>
                );
              })}
            </div>

            {/* Expandable Full Country Search Picker */}
            {showCountryPicker && (
              <div className="pt-2 border-t border-[#e3e6ea] dark:border-[#262b36] space-y-2 animate-fade-in">
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36]">
                  <Search size={13} className="text-slate-400 shrink-0" />
                  <input
                    type="text"
                    value={countrySearch}
                    onChange={(e) => setCountrySearch(e.target.value)}
                    placeholder="Search any country by name or ISO code..."
                    className="w-full text-xs bg-transparent text-slate-900 dark:text-white focus:outline-none"
                  />
                </div>
                <div className="max-h-44 overflow-y-auto grid grid-cols-1 sm:grid-cols-3 gap-1.5 pr-1">
                  {filteredCountries.map((c) => (
                    <button
                      key={c.code}
                      type="button"
                      onClick={() => {
                        setSelectedCountry(c.code);
                        setShowCountryPicker(false);
                        setError('');
                      }}
                      className={`px-2.5 py-1.5 rounded-lg text-left text-[11px] font-mono leading-snug border transition-colors cursor-pointer ${
                        selectedCountry === c.code
                          ? 'bg-emerald-600 text-white border-emerald-700 font-bold'
                          : 'bg-white dark:bg-[#161a22] text-slate-700 dark:text-slate-300 border-[#e3e6ea] dark:border-[#262b36] hover:border-emerald-500/50'
                      }`}
                    >
                      <span className="font-bold">{c.code}</span> · {c.name}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* B2G / B2B Sector Mode Banner when Government Accountability is Offline or Lapsed */}
          {!govEnabled && (
            <div
              className={`p-3.5 rounded-xl border space-y-2.5 ${
                sectorMode === 'gov_lapsed'
                  ? 'bg-amber-500/10 border-amber-500/35 text-amber-900 dark:text-amber-200'
                  : 'bg-indigo-500/10 border-indigo-500/35 text-indigo-900 dark:text-indigo-200'
              }`}
            >
              <div className="flex items-start gap-2.5">
                <AlertTriangle size={16} className="shrink-0 mt-0.5" />
                <div className="min-w-0 space-y-1">
                  <div className="text-xs sm:text-sm font-bold leading-snug">
                    {sectorMode === 'gov_lapsed'
                      ? `Government Subscription Pending Annual Renewal (${profile.countryName})`
                      : `Private Sector Only Mode Active in ${profile.countryName}`}
                  </div>
                  <p className="text-[11px] leading-relaxed opacity-90">
                    {sectorMode === 'gov_lapsed'
                      ? 'Official government desk actions are paused pending annual renewal. Historical verification seals remain inspectable via Read-Only Audit, and Private Service Desks remain active.'
                      : `Public agency accountability is currently switched off in ${profile.countryName} until the government subscribes. Citizens and local businesses continue using Private Service Desks below.`}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={() => setActiveTab('providers')}
                  className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-mono font-semibold cursor-pointer"
                >
                  Open Private Service Desks
                </button>
                <button
                  type="button"
                  onClick={() => go('gov_partnership')}
                  className="px-3 py-1.5 rounded-lg bg-white dark:bg-[#161a22] border border-current/25 text-[11px] font-mono font-semibold cursor-pointer"
                >
                  {sectorMode === 'gov_lapsed' ? 'Renew Subscription →' : 'Gov Partnership Hub →'}
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: Mode Tabs (5-Tier Escalation Hierarchy vs Sectoral Ministry Desks vs Direct Code) */}
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <label className="text-[10.5px] font-mono font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                2. Pick Your {govEnabled ? 'Office or Business Desk' : 'Service Provider Desk'} &amp; Enter Code
              </label>
              <span className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400 font-semibold">
                {profile.countryName} Directory
              </span>
            </div>

            <div className="flex border-b border-[#e3e6ea] dark:border-[#262b36] bg-[#f8f9fa] dark:bg-[#0e1116] rounded-t-xl overflow-x-auto scrollbar-none">
              {[
                ...(govEnabled
                  ? [
                      { id: 'hierarchy', label: 'Government Tiers (5 Levels)', icon: Layers },
                      ...(showDemos ? [{ id: 'team_roster', label: 'Sample Role Roster (12 Desks)', icon: Users }] : []),
                      {
                        id: 'ministries',
                        label: `Ministries & Senior Offices (${profile.accountingDesks.length})`,
                        icon: Building,
                      },
                    ]
                  : []),
                {
                  id: 'providers',
                  label: `Registered Service Desks (${profile.verifiedProviders?.length || 0})`,
                  icon: ShieldCheck,
                },
                { id: 'manual', label: govEnabled ? 'Direct Code Entry' : 'Provider / Audit Code', icon: KeyRound },
              ].map((t) => {
                const Icon = t.icon;
                const active = activeTab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(t.id as any);
                      setError('');
                    }}
                    className={`flex-1 py-2.5 px-3 text-[11px] font-mono font-semibold flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer ${
                      active
                        ? 'text-emerald-700 dark:text-emerald-400 border-b-2 border-emerald-600 bg-white dark:bg-[#161a22]'
                        : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <Icon size={12} />
                    <span>{t.label}</span>
                  </button>
                );
              })}
            </div>

            {error && (
              <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-400 text-xs font-mono">
                {error}
              </div>
            )}

            {/* TAB 1: Interactive 5-Tier Escalation Hierarchy (Tap Desk -> Enter Access Code -> Sign In) */}
            {activeTab === 'hierarchy' && (
              <div className="space-y-2.5">
                {profile.escalationLadder.map((tier: EscalationTierItem) => {
                  const itemKey = `rank-${tier.rank}`;
                  const isExpanded = selectedDeskKey === itemKey;
                  const codeVal = deskCodes[itemKey] ?? '';

                  return (
                    <div
                      key={itemKey}
                      className={`rounded-xl border transition-all overflow-hidden ${
                        isExpanded
                          ? 'bg-white dark:bg-[#161a22] border-emerald-500/60 shadow-xs'
                          : 'bg-[#f8f9fa] dark:bg-[#0e1116] border-[#e3e6ea] dark:border-[#262b36] hover:border-slate-400 dark:hover:border-slate-600'
                      }`}
                    >
                      {/* Tappable Escalation Tier Header */}
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedDeskKey(isExpanded ? '' : itemKey);
                          setError('');
                        }}
                        className="w-full p-3.5 text-left flex items-start justify-between gap-3 cursor-pointer"
                      >
                        <div className="flex items-start gap-3 min-w-0">
                          <div
                            className={`w-7 h-7 rounded-lg font-mono text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 border ${
                              isExpanded
                                ? 'bg-emerald-600 text-white border-emerald-700'
                                : 'bg-white dark:bg-[#161a22] text-slate-700 dark:text-slate-200 border-[#e3e6ea] dark:border-[#262b36]'
                            }`}
                          >
                            {tier.rank}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                                {tier.title}
                              </span>
                              <span className="text-[9.5px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20 font-semibold">
                                {tier.badge}
                              </span>
                            </div>
                            <div className="text-[11px] font-mono text-slate-600 dark:text-slate-300 mt-0.5">
                              {tier.roleLabel}
                            </div>
                            {tier.secondaryDesk && (
                              <div className="text-[11px] font-mono text-indigo-700 dark:text-indigo-300 mt-0.5">
                                {tier.secondaryDesk.roleLabel}
                              </div>
                            )}
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-snug">
                              {tier.subtitle}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-1 text-[10px] font-mono font-semibold text-emerald-600 dark:text-emerald-400 shrink-0 mt-1">
                          <span>{isExpanded ? 'Selected' : 'Open'}</span>
                          <ChevronRight
                            size={14}
                            className={isExpanded ? 'rotate-90 transition-transform' : 'transition-transform'}
                          />
                        </div>
                      </button>

                      {/* Inline Desk-Specific Access Code Entry Drawer */}
                      {isExpanded && (
                        <div className="px-3.5 pb-3.5 pt-2.5 border-t border-[#e3e6ea] dark:border-[#262b36] bg-[#f8f9fa] dark:bg-[#0e1116] space-y-3 animate-fade-in">
                          <div className="space-y-2">
                            <div className="flex items-center justify-between gap-2 flex-wrap">
                              <label className="text-[10px] font-mono uppercase tracking-wider font-bold text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                                <KeyRound size={12} className="text-emerald-600 dark:text-emerald-400" />
                                <span>
                                  {tier.secondaryDesk ? `4A · Enter ${tier.roleLabel.replace(/^4A · /, '')} Code` : `Enter ${tier.badge} Access Code`}
                                </span>
                              </label>
                              {showDemos && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setDeskCodes((prev) => ({ ...prev, [itemKey]: tier.sampleCode }));
                                    setError('');
                                  }}
                                  className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 border border-emerald-500/25 cursor-pointer"
                                >
                                  Auto-fill: {tier.sampleCode}
                                </button>
                              )}
                            </div>

                            <div className="flex flex-col sm:flex-row gap-2">
                              <input
                                type="text"
                                value={codeVal}
                                onChange={(e) => {
                                  setDeskCodes((prev) => ({ ...prev, [itemKey]: e.target.value }));
                                  setError('');
                                }}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') {
                                    authenticateWithCode(
                                      codeVal || (showDemos ? tier.sampleCode : ''),
                                      tier.sampleCode,
                                      tier.title
                                    );
                                  }
                                }}
                                placeholder={showDemos ? `e.g. ${tier.sampleCode}` : 'Enter official desk access code...'}
                                className="flex-1 px-3 py-2 rounded-lg bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] text-xs font-mono font-bold uppercase tracking-wider text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
                              />
                              <button
                                type="button"
                                onClick={() =>
                                  authenticateWithCode(codeVal, tier.sampleCode, tier.title)
                                }
                                className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer shrink-0"
                              >
                                <span>Sign In</span>
                                <ArrowRight size={13} />
                              </button>
                            </div>
                          </div>

                          {tier.secondaryDesk && (() => {
                            const secDesk = tier.secondaryDesk;
                            const secKey = `${itemKey}-sec`;
                            const secCodeVal = deskCodes[secKey] ?? '';
                            return (
                              <div className="pt-2.5 border-t border-[#e3e6ea] dark:border-[#262b36] space-y-2">
                                <div className="flex items-center justify-between gap-2 flex-wrap">
                                  <label className="text-[10px] font-mono uppercase tracking-wider font-bold text-indigo-700 dark:text-indigo-300 flex items-center gap-1.5">
                                    <KeyRound size={12} className="text-indigo-600 dark:text-indigo-400" />
                                    <span>{secDesk.title} ({secDesk.badge})</span>
                                  </label>
                                  {showDemos && (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setDeskCodes((prev) => ({ ...prev, [secKey]: secDesk.sampleCode }));
                                        setError('');
                                      }}
                                      className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 border border-indigo-500/25 cursor-pointer"
                                    >
                                      Auto-fill: {secDesk.sampleCode}
                                    </button>
                                  )}
                                </div>

                                <div className="flex flex-col sm:flex-row gap-2">
                                  <input
                                    type="text"
                                    value={secCodeVal}
                                    onChange={(e) => {
                                      setDeskCodes((prev) => ({ ...prev, [secKey]: e.target.value }));
                                      setError('');
                                    }}
                                    onKeyDown={(e) => {
                                      if (e.key === 'Enter') {
                                        authenticateWithCode(
                                          secCodeVal || (showDemos ? secDesk.sampleCode : ''),
                                          secDesk.sampleCode,
                                          secDesk.title
                                        );
                                      }
                                    }}
                                    placeholder={showDemos ? `e.g. ${secDesk.sampleCode}` : 'Enter statutory utility access code...'}
                                    className="flex-1 px-3 py-2 rounded-lg bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] text-xs font-mono font-bold uppercase tracking-wider text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                                  />
                                  <button
                                    type="button"
                                    onClick={() =>
                                      authenticateWithCode(secCodeVal, secDesk.sampleCode, secDesk.title)
                                    }
                                    className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer shrink-0"
                                  >
                                    <span>Sign In</span>
                                    <ArrowRight size={13} />
                                  </button>
                                </div>
                              </div>
                            );
                          })()}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* TAB 1B: Complete Statutory Team Simulation Roster (12 Active Roles — Demo Mode Only) */}
            {activeTab === 'team_roster' && showDemos && (
              <div className="space-y-3 animate-fade-in">
                <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-800 dark:text-emerald-300 text-xs font-mono space-y-1">
                  <div className="font-bold flex items-center gap-1.5">
                    <ShieldCheck size={14} className="text-emerald-600" />
                    <span>Sample Role Roster · Try Any Role Level</span>
                  </div>
                  <p className="text-[11px] text-slate-600 dark:text-slate-300 font-sans">
                    Experience real interactions from grassroots village leadership to apex Permanent Secretary. Click any desk below to instantly experience their duties, notices, baraza broadcasts, and escalation chains.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {(selectedCountry === 'UG'
                    ? [
                        {
                          code: 'LC1-CHAIR-01',
                          title: 'LC1 Village Chairperson',
                          official: 'Kigozi Lawrence (LC1 Chairperson, Nakasero Village)',
                          tier: 'Tier 1 Grassroots',
                          badge: 'Village Leadership',
                          role: 'spokesperson',
                          desc: 'Frontline village baraza, community dispute resolution, local emergency notices & citizen identity verification.',
                          border: 'border-amber-400/50 dark:border-amber-500/40 bg-amber-500/5',
                        },
                        {
                          code: 'PARISH-CHIEF-01',
                          title: 'Parish Chief / Ward Agent',
                          official: 'Namyalo Christine (Parish Chief & PDM Registrar, Nakasero Parish)',
                          tier: 'Tier 1 Grassroots',
                          badge: 'Statutory Accounting Officer',
                          role: 'spokesperson',
                          desc: 'Lowest statutory accounting officer (PFMA S.45), PDM SACCO enterprise approvals, parish baraza & frontline ticket escalation.',
                          border: 'border-emerald-500/50 dark:border-emerald-400/40 bg-emerald-500/5',
                        },
                        {
                          code: 'VHT-COORD-01',
                          title: 'Village Health Team (VHT) Coordinator',
                          official: 'Dr. Nabukalu Sarah (VHT Coordinator)',
                          tier: 'Tier 1 Grassroots',
                          badge: 'Grassroots Health',
                          role: 'spokesperson',
                          desc: 'Household health surveys, clinic medicine stockouts, immunization campaigns & frontline disease alert reporting.',
                          border: 'border-rose-400/50 dark:border-rose-500/40 bg-rose-500/5',
                        },
                        {
                          code: 'PARISH-WOMEN-01',
                          title: 'Parish Youth & Women Representative',
                          official: 'Akello Harriet (Youth & Women Representative)',
                          tier: 'Tier 1 Grassroots',
                          badge: 'Affirmative Action Lead',
                          role: 'spokesperson',
                          desc: 'Affirmative action advocacy, women enterprise empowerment, youth skill vouchers & grassroots civic monitoring.',
                          border: 'border-purple-400/50 dark:border-purple-500/40 bg-purple-500/5',
                        },
                        {
                          code: 'CDO-OFFICER-01',
                          title: 'Community Development Officer (CDO)',
                          official: 'Mugisha Robert (Community Development Officer)',
                          tier: 'Tier 2 Sub-County',
                          badge: 'Community Services Lead',
                          role: 'spokesperson',
                          desc: 'Sub-county social mobilization, registered SACCO audits, community labour schemes & grassroots dispute arbitration.',
                          border: 'border-blue-400/50 dark:border-blue-500/40 bg-blue-500/5',
                        },
                        {
                          code: 'TOWN-CLERK-01',
                          title: 'Division Town Clerk / Sub-County Chief',
                          official: 'Kavuma David (Division Town Clerk)',
                          tier: 'Tier 2 Sub-County',
                          badge: 'LLG Statutory Accounting Officer',
                          role: 'node_admin',
                          desc: 'Lower Local Government (LLG) administration, sub-county works supervision, town council revenues & frontline budget oversight.',
                          border: 'border-cyan-400/50 dark:border-cyan-500/40 bg-cyan-500/5',
                        },
                        {
                          code: 'LC3-CHAIR-01',
                          title: 'LC3 Sub-County Chairperson',
                          official: 'Hon. Ssempijja Ronald (LC3 Chairperson)',
                          tier: 'Tier 2 Sub-County',
                          badge: 'Sub-County Political Executive',
                          role: 'spokesperson',
                          desc: 'Sub-county political head, council baraza presiding officer, citizen service complaints & feeder road inspection.',
                          border: 'border-indigo-400/50 dark:border-indigo-500/40 bg-indigo-500/5',
                        },
                        {
                          code: 'RDC-SECURITY-01',
                          title: 'Resident District Commissioner (RDC)',
                          official: 'Col. Fred Mwesigwa (RDC District Security & Central Oversight)',
                          tier: 'Tier 3 Statutory Oversight',
                          badge: 'Presidency Security (Read-Only)',
                          role: 'read_only',
                          desc: 'Presidential central government representative, district security committee chair, PDM fund monitoring & anti-corruption audit oversight.',
                          border: 'border-red-400/50 dark:border-red-500/40 bg-red-500/5',
                        },
                        {
                          code: 'LC5-CHAIR-01',
                          title: 'LC5 District Chairperson',
                          official: 'Hon. Matovu Patrick (LC5 District Chairperson)',
                          tier: 'Tier 3 District',
                          badge: 'District Political Executive Head',
                          role: 'spokesperson',
                          desc: 'Higher Local Government (HLG) political leadership, district council policy, state-of-district address & civic governance.',
                          border: 'border-violet-400/50 dark:border-violet-500/40 bg-violet-500/5',
                        },
                        {
                          code: 'DISTRICT-CAO-01',
                          title: 'Chief Administrative Officer (CAO)',
                          official: 'Bwambale Godfrey (CAO Wakiso / District Administration)',
                          tier: 'Tier 3 District',
                          badge: 'HLG Statutory Accounting Officer',
                          role: 'node_admin',
                          desc: 'Head of public service in the district, vote controller, statutory tender awarder, accounting officer for all district allocations.',
                          border: 'border-teal-400/50 dark:border-teal-500/40 bg-teal-500/5',
                        },
                        {
                          code: 'DISTRICT-PRO-01',
                          title: 'District Communications Officer & PRO',
                          official: 'Atuhaire Brenda (District PRO & Media Desk)',
                          tier: 'Tier 3 District',
                          badge: 'Media Desk & Public Relations',
                          role: 'spokesperson',
                          desc: 'Official government spokesperson, citizen radio & digital press releases, public announcements & verified media advisories.',
                          border: 'border-sky-400/50 dark:border-sky-500/40 bg-sky-500/5',
                        },
                        {
                          code: 'PS-MOLG-01',
                          title: 'Permanent Secretary, MoLG',
                          official: 'Ben Kumumanya (Local Gov Domain Admin · Vote 011)',
                          tier: 'Tier 4/5 Local Gov Domain',
                          badge: 'Local Gov Domain Admin',
                          role: 'node_admin',
                          desc: 'Ministry of Local Government Vote 011: scoped strictly to 146 Districts, 10 Cities, CAOs, Town Clerks & Parishes under OPM M&E.',
                          border: 'border-teal-500/60 dark:border-teal-400/50 bg-teal-500/5',
                        },
                        {
                          code: 'NITA-TECH-01',
                          title: 'NITA-U / MoICT Infra Admin',
                          official: 'Dr. Hatwib Mugasa (ED NITA-U · Gateways & Hosting)',
                          tier: 'Technical Infra Layer',
                          badge: 'Zero Case-Mutation',
                          role: 'read_only',
                          desc: 'Manages sovereign hosting, *3030# USSD trunks, and government API bridges without rights to edit or delete citizen records.',
                          border: 'border-slate-300 dark:border-slate-700 bg-slate-500/5',
                        },
                        {
                          code: 'PS-OPM-01',
                          title: 'Permanent Secretary, OPM',
                          official: 'Dunstan Balaba (National Gov Superadmin · Vote 003)',
                          tier: 'Tier 5 National Apex',
                          badge: 'National Government Superadmin',
                          role: 'platform_admin',
                          desc: 'Office of the Prime Minister (Article 108A): Cross-MDA M&E across NWSC, UEDCL, UNRA, MoH, Police & Districts, plus Baraza accountability.',
                          border: 'border-emerald-600 dark:border-emerald-400 bg-emerald-500/10 ring-1 ring-emerald-500/30',
                        },
                      ]
                    : [
                        ...profile.escalationLadder.flatMap((tier: EscalationTierItem, tIdx: number) => {
                          const cards = [
                            {
                              code: tier.sampleCode,
                              title: tier.title,
                              official: tier.rank === 5 ? `${gov.superadminHolder} (${gov.superadminVoteLabel})` : tier.rank === 4 ? `${gov.localGovHolder} (${gov.localGovVoteLabel})` : tier.subtitle,
                              tier: tier.rank === 5 ? `Tier 5 · National Apex (${gov.countryName})` : tier.rank === 4 ? `Tier 4A · Local Gov Domain (${gov.localGovMinistryShort})` : `Tier ${tier.rank} · ${gov.countryName}`,
                              badge: tier.rank === 5 ? 'National Government Superadmin' : tier.rank === 4 ? 'Local Gov Domain Admin' : tier.badge,
                              role: tier.rank === 5 ? 'platform_admin' : tier.rank >= 2 ? 'node_admin' : 'spokesperson',
                              desc: `${tier.roleLabel} · ${tier.subtitle} (${gov.countryName})`,
                              border:
                                tIdx === profile.escalationLadder.length - 1
                                  ? 'border-emerald-600 dark:border-emerald-400 bg-emerald-500/10 ring-1 ring-emerald-500/30'
                                  : tier.rank === 4
                                  ? 'border-teal-500/60 dark:border-teal-400/50 bg-teal-500/5'
                                  : 'border-[#e3e6ea] dark:border-[#262b36] bg-[#f8f9fa] dark:bg-[#0e1116]',
                            },
                          ];
                          if (tier.secondaryDesk) {
                            cards.push({
                              code: tier.secondaryDesk.sampleCode,
                              title: tier.secondaryDesk.title,
                              official: tier.secondaryDesk.roleLabel,
                              tier: `Tier 4B · Statutory Utility (${gov.countryName})`,
                              badge: tier.secondaryDesk.badge,
                              role: 'node_admin',
                              desc: `${tier.secondaryDesk.subtitle} — Statutory service utility SLA desk monitored by ${gov.superadminMinistryShort}.`,
                              border: 'border-indigo-400/50 dark:border-indigo-500/40 bg-indigo-500/5',
                            });
                          }
                          return cards;
                        }),
                        {
                          code: gov.techInfraCode,
                          title: `${gov.techInfraAgency} Infra Admin`,
                          official: `${gov.techInfraHolder} (Gateways & Hosting)`,
                          tier: 'Technical Infra Layer',
                          badge: 'Zero Case-Mutation',
                          role: 'read_only',
                          desc: `Manages sovereign digital gateways, citizen USSD/SMS trunks, and API infrastructure in ${gov.countryName} without rights to edit or delete citizen tickets.`,
                          border: 'border-slate-300 dark:border-slate-700 bg-slate-500/5',
                        },
                        {
                          code:
                            profile.accountingDesks.find((d) =>
                              /WATCHDOG|OMBUDSMAN|PUBLIC PROTECTOR/i.test(d.badge)
                            )?.code || `${gov.codePrefix}-OMBUDSMAN-9999`,
                          title: `${gov.ombudsman.shortName} Constitutional Watchdog`,
                          official: `${gov.ombudsman.headName} (${gov.ombudsman.shortName})`,
                          tier: `Independent Ch./Art. Oversight`,
                          badge: `${gov.ombudsman.shortName} Compliance`,
                          role: 'read_only',
                          desc: `Audits capital projects, anti-corruption referrals, and whistleblower dossiers under ${gov.ombudsman.constitutionalBasis}.`,
                          border: 'border-rose-400/50 dark:border-rose-500/40 bg-rose-500/5',
                        },
                      ]
                  ).map((officer) => (
                    <div
                      key={officer.code}
                      className={`p-3.5 rounded-xl border ${officer.border} flex flex-col justify-between gap-2.5 text-left transition-all hover:shadow-xs`}
                    >
                      <div className="space-y-1">
                        <div className="flex items-center justify-between gap-1.5 flex-wrap">
                          <span className="text-[10px] font-mono font-bold uppercase text-slate-500 dark:text-slate-400">
                            {officer.tier}
                          </span>
                          <span className="text-[9.5px] font-mono px-1.5 py-0.5 rounded bg-white dark:bg-black/40 border border-[#e3e6ea] dark:border-[#262b36] font-semibold text-slate-700 dark:text-slate-300">
                            {officer.badge}
                          </span>
                        </div>
                        <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                          {officer.title}
                        </h4>
                        <div className="text-[11px] font-mono font-semibold text-emerald-700 dark:text-emerald-400 leading-snug">
                          {officer.official}
                        </div>
                        <p className="text-[10.5px] text-slate-600 dark:text-slate-300 leading-relaxed">
                          {officer.desc}
                        </p>
                      </div>

                      <div className="pt-2 border-t border-slate-200/60 dark:border-slate-800 flex items-center justify-between gap-2">
                        <span className="text-[10px] font-mono font-bold text-slate-700 dark:text-slate-300 bg-white dark:bg-black/30 px-2 py-0.5 rounded border border-slate-200 dark:border-slate-800">
                          {officer.code}
                        </span>

                        <button
                          type="button"
                          onClick={() => authenticateWithCode(officer.code, officer.code, officer.title)}
                          className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-950 text-[10.5px] font-mono font-bold flex items-center gap-1 transition-colors cursor-pointer"
                        >
                          <span>Open Desk</span>
                          <ArrowRight size={11} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 2: Specialized Ministry & Sector Accounting Desks for Selected Country */}
            {activeTab === 'ministries' && (
              <div className="space-y-2.5">
                {/* Featured: Cabinet Minister & Minister of State (Read-Only Executive Oversight) */}
                {(() => {
                  const minSampleCode = selectedCountry === 'UG' ? 'MIN-MOWT-UG-2026' : `MIN-WORKS-${selectedCountry}-2026`;
                  const minKey = `min-cabinet-${selectedCountry}`;
                  const isMinExpanded = selectedDeskKey === minKey;
                  const minCodeVal = deskCodes[minKey] ?? '';
                  return (
                    <div
                      className={`rounded-xl border transition-all overflow-hidden ${
                        isMinExpanded
                          ? 'bg-white dark:bg-[#161a22] border-amber-500/60'
                          : 'bg-[#f8f9fa] dark:bg-[#0e1116] border-[#e3e6ea] dark:border-[#262b36]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedDeskKey(isMinExpanded ? '' : minKey);
                          setError('');
                        }}
                        className="w-full p-3.5 text-left flex items-start justify-between gap-3 cursor-pointer"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                              Cabinet Minister &amp; State Ministers (Executive Policy Oversight)
                            </span>
                            <span className="text-[9.5px] font-mono px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/20 font-semibold">
                              READ-ONLY EXECUTIVE (PFMA)
                            </span>
                          </div>
                          <div className="text-[11px] font-mono text-slate-600 dark:text-slate-300 mt-0.5">
                            Commissioned by Permanent Secretary · Inspects Apex Telemetry, League Tables &amp; Audit Ledgers in Read-Only Mode
                          </div>
                        </div>
                        <ChevronRight
                          size={15}
                          className={`text-slate-400 shrink-0 mt-1 transition-transform ${
                            isMinExpanded ? 'rotate-90 text-amber-500' : ''
                          }`}
                        />
                      </button>

                      {isMinExpanded && (
                        <div className="px-3.5 pb-3.5 pt-2.5 border-t border-[#e3e6ea] dark:border-[#262b36] bg-[#f8f9fa] dark:bg-[#0e1116] space-y-2.5 animate-fade-in">
                          <div className="flex items-center justify-between gap-2 flex-wrap">
                            <span className="text-[10px] font-mono uppercase font-bold text-slate-600 dark:text-slate-300">
                              Ministerial Warrant Code (Issued by Permanent Secretary)
                            </span>
                            {showDemos && (
                              <button
                                type="button"
                                onClick={() => {
                                  setDeskCodes((prev) => ({ ...prev, [minKey]: minSampleCode }));
                                  setError('');
                                }}
                                className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/25 cursor-pointer"
                              >
                                Auto-fill: {minSampleCode}
                              </button>
                            )}
                          </div>
                          <div className="flex flex-col sm:flex-row gap-2">
                            <input
                              type="text"
                              value={minCodeVal}
                              onChange={(e) => {
                                setDeskCodes((prev) => ({ ...prev, [minKey]: e.target.value }));
                                setError('');
                              }}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  authenticateWithCode(
                                    minCodeVal || (showDemos ? minSampleCode : ''),
                                    minSampleCode,
                                    'Cabinet Minister Desk'
                                  );
                                }
                              }}
                              placeholder={showDemos ? `Enter ${minSampleCode}` : 'Enter PS-issued Minister Warrant Code...'}
                              className="flex-1 px-3 py-2 rounded-lg bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] text-xs font-mono font-bold uppercase tracking-wider text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                authenticateWithCode(minCodeVal, minSampleCode, 'Cabinet Minister Desk')
                              }
                              className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
                            >
                              <span>Sign In (Read-Only)</span>
                              <ArrowRight size={13} />
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })()}

                {profile.accountingDesks.map((desk: AccountingDeskPreset) => {
                  const deskKey = `min-${desk.code}`;
                  const isExpanded = selectedDeskKey === deskKey;
                  const codeVal = deskCodes[deskKey] ?? '';

                  return (
                    <div
                      key={desk.code}
                      className={`rounded-xl border transition-all overflow-hidden ${
                        isExpanded
                          ? 'bg-white dark:bg-[#161a22] border-emerald-500/60'
                          : 'bg-[#f8f9fa] dark:bg-[#0e1116] border-[#e3e6ea] dark:border-[#262b36]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedDeskKey(isExpanded ? '' : deskKey);
                          setError('');
                        }}
                        className="w-full p-3.5 text-left flex items-start justify-between gap-3 cursor-pointer"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                              {desk.title}
                            </span>
                            <span className="text-[9.5px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20 font-semibold">
                              {desk.badge}
                            </span>
                          </div>
                          <div className="text-[11px] font-mono text-slate-600 dark:text-slate-300 mt-0.5">
                            {desk.deptName} · {desk.role}
                          </div>
                        </div>
                        <ChevronRight
                          size={15}
                          className={`text-slate-400 shrink-0 mt-1 transition-transform ${
                            isExpanded ? 'rotate-90 text-emerald-600' : ''
                          }`}
                        />
                      </button>

                      {isExpanded && (
                        <div className="px-3.5 pb-3.5 pt-2.5 border-t border-[#e3e6ea] dark:border-[#262b36] bg-[#f8f9fa] dark:bg-[#0e1116] space-y-2.5 animate-fade-in">
                          <div className="flex items-center justify-between gap-2 flex-wrap">
                            <span className="text-[10px] font-mono uppercase font-bold text-slate-600 dark:text-slate-300">
                              Desk Access Code ({desk.badge})
                            </span>
                            {showDemos && (
                              <button
                                type="button"
                                onClick={() => {
                                  setDeskCodes((prev) => ({ ...prev, [deskKey]: desk.code }));
                                  setError('');
                                }}
                                className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/25 cursor-pointer"
                              >
                                Auto-fill: {desk.code}
                              </button>
                            )}
                          </div>
                          <div className="flex flex-col sm:flex-row gap-2">
                            <input
                              type="text"
                              value={codeVal}
                              onChange={(e) => {
                                setDeskCodes((prev) => ({ ...prev, [deskKey]: e.target.value }));
                                setError('');
                              }}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  authenticateWithCode(
                                    codeVal || (showDemos ? desk.code : ''),
                                    desk.code,
                                    desk.title
                                  );
                                }
                              }}
                              placeholder={showDemos ? `Enter ${desk.code}` : 'Enter official desk access code...'}
                              className="flex-1 px-3 py-2 rounded-lg bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] text-xs font-mono font-bold uppercase tracking-wider text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
                            />
                            <button
                              type="button"
                              onClick={() => authenticateWithCode(codeVal, desk.code, desk.title)}
                              className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
                            >
                              <span>Sign In</span>
                              <ArrowRight size={13} />
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* TAB: Private Provider Desks (Gayaza High, Namagunga, Café Javas, NWSC, Mulago Hospital, etc.) */}
            {activeTab === 'providers' && (
              <div className="space-y-3 animate-fade-in">
                {/* Header & Category Filter Strip */}
                <div className="p-3.5 rounded-xl bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] space-y-3">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div>
                      <div className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                        <Building2 size={13} className="text-emerald-600 dark:text-emerald-400" />
                        <span>Private Provider &amp; Statutory Utility Desks ({profile.countryName})</span>
                      </div>
                      <p className="text-[10.5px] text-slate-500 dark:text-slate-400 mt-0.5">
                        Operational ticket queues for accredited schools, clinics, dining, utilities, and transport operators.
                      </p>
                    </div>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/25 font-semibold">
                      {profile.verifiedProviders?.length || 0} Registered Desks
                    </span>
                  </div>

                  {/* Search and Category filter */}
                  <div className="space-y-2 pt-1 border-t border-[#e3e6ea] dark:border-[#262b36]">
                    <div className="relative flex items-center">
                      <Search size={13} className="absolute left-3 text-slate-400 pointer-events-none" />
                      <input
                        type="text"
                        value={providerSearch}
                        onChange={(e) => setProviderSearch(e.target.value)}
                        placeholder={`Search ${profile.countryName} schools (Gayaza, Namagunga), dining (Café Javas), utilities (NWSC)...`}
                        className="w-full bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] rounded-lg pl-8 pr-8 py-2 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-emerald-500"
                      />
                      {providerSearch && (
                        <button
                          type="button"
                          onClick={() => setProviderSearch('')}
                          className="absolute right-2.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                        >
                          <X size={13} />
                        </button>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
                      {[
                        { id: 'all', label: 'All Desks' },
                        { id: 'education', label: 'Schools & Unis' },
                        { id: 'food_dining', label: 'Food & Dining' },
                        { id: 'health', label: 'Hospitals & Clinics' },
                        { id: 'private_utility_telecom', label: 'Utilities & Telecom' },
                        { id: 'banking_finance', label: 'Banks & SACCOs' },
                        { id: 'transport_cooperative', label: 'Transit & Boda' },
                        { id: 'private_contractor', label: 'Contractors' },
                        { id: 'ngo_civil_society', label: 'NGOs & CSOs' },
                      ].map((cat) => {
                        const isSel = providerCategory === cat.id;
                        return (
                          <button
                            key={cat.id}
                            type="button"
                            onClick={() => setProviderCategory(cat.id)}
                            className={`px-2.5 py-1 rounded-lg text-[10px] font-mono font-semibold whitespace-nowrap transition-colors border cursor-pointer ${
                              isSel
                                ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-950 border-slate-900 dark:border-white'
                                : 'bg-[#f8f9fa] dark:bg-[#0e1116] text-slate-600 dark:text-slate-400 border-[#e3e6ea] dark:border-[#262b36] hover:border-slate-400'
                            }`}
                          >
                            {cat.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Provider List */}
                <div className="space-y-2.5">
                  {(profile.verifiedProviders || [])
                    .filter((p) => {
                      if (providerCategory !== 'all' && p.category !== providerCategory) return false;
                      if (providerSearch.trim()) {
                        const q = providerSearch.toLowerCase();
                        return (
                          p.code.toLowerCase().includes(q) ||
                          p.orgName.toLowerCase().includes(q) ||
                          (p.officerName || '').toLowerCase().includes(q) ||
                          (p.roleLabel || '').toLowerCase().includes(q) ||
                          (p.categoryLabel || '').toLowerCase().includes(q)
                        );
                      }
                      return true;
                    })
                    .map((item) => {
                      const deskKey = `prov-${item.code}`;
                      const isExpanded = selectedDeskKey === deskKey;
                      const codeVal = deskCodes[deskKey] ?? '';

                      return (
                        <div
                          key={item.code}
                          className={`rounded-xl border transition-all overflow-hidden ${
                            isExpanded
                              ? 'bg-white dark:bg-[#161a22] border-emerald-500/60 shadow-xs'
                              : 'bg-[#f8f9fa] dark:bg-[#0e1116] border-[#e3e6ea] dark:border-[#262b36] hover:border-slate-400'
                          }`}
                        >
                          <div className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div className="min-w-0 space-y-1">
                              <div className="flex items-center gap-2 flex-wrap">
                                {showDemos && (
                                  <span className="font-mono text-xs font-bold text-emerald-700 dark:text-emerald-400">
                                    {item.code}
                                  </span>
                                )}
                                <span className="text-[9.5px] font-mono px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold">
                                  {item.categoryLabel || item.category}
                                </span>
                                {item.qualityAudit && (
                                  <span className="text-[9.5px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20 font-semibold">
                                    {item.qualityAudit}
                                  </span>
                                )}
                              </div>
                              <div className="text-sm font-bold text-slate-900 dark:text-white">
                                {item.orgName}
                              </div>
                              <div className="text-[11px] font-mono text-slate-600 dark:text-slate-400">
                                {item.officerName} · {item.roleLabel} · {item.slaHours}h SLA
                              </div>
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                              {showDemos ? (
                                <button
                                  type="button"
                                  onClick={() => authenticateWithCode(item.code, item.code, item.orgName)}
                                  className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-mono font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                                  title={`Auto-fill code and mount ${item.orgName} desk`}
                                >
                                  <span>Open Desk</span>
                                  <ArrowRight size={12} />
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setSelectedDeskKey(isExpanded ? '' : deskKey)}
                                  className="px-3 py-1.5 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-950 text-[11px] font-mono font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                                >
                                  <KeyRound size={12} />
                                  <span>Enter Code</span>
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => setSelectedDeskKey(isExpanded ? '' : deskKey)}
                                className="p-1.5 rounded-lg bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] text-slate-500 hover:text-slate-800 dark:hover:text-white cursor-pointer"
                                title="Toggle manual code input"
                              >
                                <ChevronRight
                                  size={14}
                                  className={`transition-transform ${isExpanded ? 'rotate-90 text-emerald-600' : ''}`}
                                />
                              </button>
                            </div>
                          </div>

                          {isExpanded && (
                            <div className="px-3.5 pb-3.5 pt-2 border-t border-[#e3e6ea] dark:border-[#262b36] bg-[#f8f9fa] dark:bg-[#0e1116] space-y-2">
                              <div className="flex items-center justify-between gap-2 text-[10px] font-mono text-slate-500 dark:text-slate-400">
                                <span>Official Access Code for {item.orgName}</span>
                                {showDemos && (
                                  <span className="font-bold text-emerald-700 dark:text-emerald-400">{item.code}</span>
                                )}
                              </div>
                              <div className="flex gap-2">
                                <input
                                  type="text"
                                  value={codeVal}
                                  onChange={(e) => {
                                    setDeskCodes((prev) => ({ ...prev, [deskKey]: e.target.value }));
                                    setError('');
                                  }}
                                  placeholder={showDemos ? `Enter ${item.code}` : 'Enter official desk access code...'}
                                  className="flex-1 px-3 py-1.5 rounded-lg bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] text-xs font-mono font-bold uppercase tracking-wider text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                      authenticateWithCode(codeVal || (showDemos ? item.code : ''), item.code, item.orgName);
                                    }
                                  }}
                                />
                                <button
                                  type="button"
                                  onClick={() => authenticateWithCode(codeVal || (showDemos ? item.code : ''), item.code, item.orgName)}
                                  className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer shrink-0"
                                >
                                  Sign In
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                </div>
              </div>
            )}

            {/* TAB 3: Universal Direct Access Code Input */}
            {activeTab === 'manual' && (
              <div className="p-4 rounded-xl bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] space-y-3">
                <label className="block text-[10.5px] font-mono uppercase tracking-wider font-bold text-slate-600 dark:text-slate-300">
                  Enter Any Issued Officer or Executive Access Code
                </label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={manualCode}
                    onChange={(e) => {
                      setManualCode(e.target.value);
                      setError('');
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        authenticateWithCode(manualCode);
                      }
                    }}
                    placeholder={showDemos ? (profile.samplePlaceholder || 'e.g. UG-CAO-KAMPALA') : 'Enter official officer or desk access code...'}
                    className="flex-1 px-3.5 py-2.5 rounded-lg bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] text-xs font-mono font-bold uppercase tracking-wider text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
                  />
                  <button
                    type="button"
                    onClick={() => authenticateWithCode(manualCode)}
                    className="px-4 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
                  >
                    <span>Sign In</span>
                    <ArrowRight size={14} />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer Switchers: Sovereign Partnership Hub & Service Provider Gateway */}
        <div className="px-4 py-3 border-t border-[#e3e6ea] dark:border-[#262b36] bg-[#f8f9fa] dark:bg-[#0e1116] space-y-2.5">
          {/* Immediate Government Representative -> CivicDuty Partnership Hub Banner */}
          <div className="p-3 rounded-xl bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div className="min-w-0">
              <div className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                <Handshake size={13} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>National Government or Ministry Representative?</span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                Communicate directly with CivicDuty, review sovereign MOUs, or initiate national rollout onboarding.
              </p>
            </div>
            <button
              type="button"
              onClick={() => go('gov_partnership')}
              className="px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5 shrink-0 cursor-pointer transition-colors"
            >
              <Handshake size={13} />
              <span>Open Partnership Hub →</span>
            </button>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1">
            <span className="text-[11px] text-slate-500 dark:text-slate-400">
              Operating a Utility, Bank, Telecom, Hospital, or NGO Desk?
            </span>
            <button
              type="button"
              onClick={() => go('entity')}
              className="text-xs font-mono font-semibold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1 cursor-pointer"
            >
              <ShieldCheck size={13} />
              <span>Open Business &amp; Service Desk Sign-In →</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
