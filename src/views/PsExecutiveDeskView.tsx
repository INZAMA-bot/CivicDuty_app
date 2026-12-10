import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { COUNTRIES, allDepts } from '../data/countries';
import {
  getMinistriesForCountry,
  MinistryProfile,
  MinistrySector
} from '../data/countryMinistries';
import { CountryCode } from '../types';
import { getPsMinistryInfo } from '../utils/helpers';
import { getCountryGovernanceSchema } from '../data/countryGovernance';
import {
  Building2,
  Landmark,
  Truck,
  Activity,
  GraduationCap,
  Droplets,
  Radio,
  ShieldCheck,
  ArrowLeft,
  Search,
  Download,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Send,
  Users,
  AlertCircle,
  FileText,
  Sliders,
  ExternalLink,
  ChevronRight,
  ShieldAlert,
  Fuel,
  MapPin,
  Check,
  X,
  RefreshCw,
  Lock,
  UserPlus,
  HelpCircle,
  Compass,
  Eye,
} from 'lucide-react';
import { SearchableSelect } from '../components/SearchableSelect';
import { TrafficLightLogo } from '../components/TrafficLightLogo';

export const PsExecutiveDeskView: React.FC = () => {
  const {
    user,
    setUser,
    go,
    toast,
    logAudit,
    selectedCountry,
    setSelectedCountry,
    selectedMinistryId,
    setSelectedMinistryId,
    setActiveDept,
    setActiveDeptCountry,
  } = useApp();

  // Strictly lock to the official's commissioned country
  const currentCountry = (user?.country || selectedCountry || 'UG') as CountryCode;
  const isUg = currentCountry === 'UG';
  const countryMeta = COUNTRIES[currentCountry] || COUNTRIES.UG;
  const gov = useMemo(() => getCountryGovernanceSchema(currentCountry), [currentCountry]);
  const psInfo = useMemo(() => getPsMinistryInfo(user), [user]);
  const isMinisterReadOnly = Boolean(
    user?.role === 'read_only' ||
      user?.real_title_short?.toUpperCase().includes('MINISTER') ||
      user?.role_label?.toUpperCase().includes('MINISTER')
  );
  const isPureLinePs =
    (psInfo.isPs && !psInfo.isNationalSuperadmin && !psInfo.isMoLG) ||
    isMinisterReadOnly;
  const showCabinetLeagueTab = psInfo.isNationalSuperadmin && !psInfo.isMoLG && !isMinisterReadOnly;
  const [showApexExplainer, setShowApexExplainer] = useState<boolean>(false);
  const [sectorFilter, setSectorFilter] = useState<'ALL' | MinistrySector>('ALL');
  const [activeTab, setActiveTab] = useState<'desk_operations' | 'cabinet_league' | 'supervised_units' | 'circulars' | 'inter_ps'>('desk_operations');
  const [searchQuery, setSearchQuery] = useState('');

  // Domain-specific state toggles
  const [frozenDistricts, setFrozenDistricts] = useState<Record<string, boolean>>({});
  const [dispatchedMechanics, setDispatchedMechanics] = useState<Record<string, boolean>>({});
  const [inspectedFacilities, setInspectedFacilities] = useState<Record<string, boolean>>({});
  const [dispatchedInspections, setDispatchedInspections] = useState<Record<string, boolean>>({});
  const [sanctionModalOpen, setSanctionModalOpen] = useState(false);
  const [selectedDistrictForSanction, setSelectedDistrictForSanction] = useState<string | null>(null);
  const [referralModalOpen, setReferralModalOpen] = useState(false);
  const [referralTargetMinistry, setReferralTargetMinistry] = useState<string>('');
  const [referralSubject, setReferralSubject] = useState('');

  // Fetch all ministries for current country
  const allCountryMinistries = useMemo(() => {
    return getMinistriesForCountry(currentCountry);
  }, [currentCountry]);

  // Line & domain ministries for inter-PS referrals (excluding national superadmin node itself)
  const lineMinistries = useMemo(() => {
    const superDept = gov.superadminDeptId.toLowerCase();
    return allCountryMinistries.filter(
      (m) =>
        !m.isSuperadmin &&
        m.shortTitle.toLowerCase() !== superDept
    );
  }, [allCountryMinistries, gov.superadminDeptId]);

  // Strictly lock every PS and Minister to their own authenticated Ministry warrant
  const activeMinistry: MinistryProfile = useMemo(() => {
    const userScope = (user?.scope || '').toUpperCase();
    const userDept = (user?.dept || '').toLowerCase();
    const targetId = psInfo.ministryId || (userScope.startsWith('PS-') ? userScope : selectedMinistryId);
    const superDept = gov.superadminDeptId.toLowerCase();

    // If user belongs explicitly to the country's National Superadmin ministry (e.g. OPM in Uganda), retrieve its profile
    if (userDept === superDept || psInfo.isNationalSuperadmin) {
      const superProfile = allCountryMinistries.find(
        (m) =>
          m.isSuperadmin ||
          m.shortTitle.toLowerCase() === superDept
      );
      if (superProfile) return superProfile;
    }

    if (targetId) {
      const own = allCountryMinistries.find(
        (m) =>
          m.id.toUpperCase() === targetId.toUpperCase() ||
          m.code.toUpperCase() === targetId.toUpperCase() ||
          m.shortTitle.toLowerCase() === (psInfo.shortTitle || userDept).toLowerCase()
      );
      if (own) return own;
    }
    if (userDept) {
      const byDept = allCountryMinistries.find((m) => m.shortTitle.toLowerCase() === userDept);
      if (byDept) return byDept;
    }
    return (
      lineMinistries[0] ||
      allCountryMinistries[0]
    );
  }, [allCountryMinistries, lineMinistries, selectedMinistryId, currentCountry, psInfo, user, gov.superadminDeptId]);

  const scopedMinistryDepts = useMemo(() => {
    const all = allDepts(currentCountry);
    const mShort = activeMinistry.shortTitle.toLowerCase();
    const mTitle = activeMinistry.title.toLowerCase();
    return all.filter((d) => {
      const dMin = (d.ministry || '').toLowerCase();
      const dFull = (d.full || '').toLowerCase();
      const dId = d.id.toLowerCase();
      if (mShort === 'mowt' && (dId.includes('unra') || dId.includes('works') || dId.includes('kura') || dId.includes('ferma') || dMin.includes('works') || dMin.includes('transport'))) return true;
      if (mShort === 'moh' && (dId.includes('nms') || dId.includes('health') || dId.includes('moh') || dMin.includes('health'))) return true;
      if (mShort === 'mowe' && (dId.includes('nwsc') || dId.includes('water') || dId.includes('nema') || dMin.includes('water'))) return true;
      if (mShort === 'mofped' && (dId.includes('ura') || dId.includes('kra') || dId.includes('firs') || dMin.includes('finance') || dMin.includes('treasury'))) return true;
      if (mShort === 'moes' && (dId.includes('uneb') || dId.includes('educ') || dMin.includes('education'))) return true;
      if (mShort === 'moict' && (dId.includes('ucc') || dId.includes('nita') || dId.includes('ict') || dMin.includes('ict') || dMin.includes('communications'))) return true;
      if (mShort === 'memd' && (dId.includes('era') || dId.includes('umeme') || dId.includes('uedcl') || dMin.includes('energy'))) return true;
      if (mShort === 'maaif' && (dId.includes('naads') || dId.includes('agric') || dMin.includes('agric'))) return true;
      return dMin.includes(mShort) || dMin.includes(mTitle) || dFull.includes(mShort);
    });
  }, [currentCountry, activeMinistry]);

  const handleRequireAccessCodeForOtherAccount = (targetLabel?: string) => {
    toast(
      targetLabel
        ? `Account Access Lock: Enter the official access code for ${targetLabel} to access that account.`
        : 'Account Access Lock: Each account is restricted to its own access code.',
      'amber'
    );
    setUser(null);
    go('ob2');
  };

  const toggleBudgetFreeze = (district: string) => {
    if (isMinisterReadOnly) {
      logAudit(
        'minister_policy_advisory_flag',
        district,
        `Cabinet Minister flagged ${district} to Permanent Secretary (${activeMinistry.permSecretary}) for ${gov.fiscalAct} review. Direct accounting execution reserved for PS.`,
        currentCountry
      );
      toast(
        `[READ-ONLY MINISTER VIEW] Policy note sent to PS (${activeMinistry.permSecretary}) to review action on ${district}.`,
        'amber'
      );
      return;
    }
    const isNowFrozen = !frozenDistricts[district];
    setFrozenDistricts((prev) => ({
      ...prev,
      [district]: isNowFrozen,
    }));

    if (isNowFrozen) {
      logAudit(
        'ps_statutory_budget_freeze',
        district,
        `${gov.fiscalAct} Budget Freeze invoked on ${district} by ${activeMinistry.permSecretary} (${activeMinistry.shortTitle}) due to unresolved service backlog.`,
        currentCountry
      );
      toast(`[BUDGET HOLD ACTIVE] Q3 release for ${district} paused until audit clearance.`, 'red');
    } else {
      logAudit(
        'ps_budget_freeze_lifted',
        district,
        `${gov.fiscalAct} Budget Freeze lifted on ${district} by ${activeMinistry.permSecretary} following compliance review.`,
        currentCountry
      );
      toast(`Sanctions lifted for ${district}. Normal exchequer releases restored.`, 'emerald');
    }
  };

  const handleDispatchMechanic = (pointId: string, subCounty: string) => {
    if (isMinisterReadOnly) {
      logAudit(
        'minister_policy_advisory_flag',
        pointId,
        `Cabinet Minister flagged borehole ${pointId} (${subCounty}) for priority PS operational dispatch.`,
        currentCountry
      );
      toast(
        `[READ-ONLY MINISTER VIEW] Priority policy note logged for PS (${activeMinistry.permSecretary}) on ${pointId}.`,
        'amber'
      );
      return;
    }
    setDispatchedMechanics((prev) => ({ ...prev, [pointId]: true }));
    logAudit(
      'water_mechanic_dispatched',
      pointId,
      `Regional Handpump Mechanics & Spares Brigade dispatched to ${pointId} (${subCounty}) by ${activeMinistry.permSecretary}.`,
      currentCountry
    );
    toast(`Rapid Borehole Mechanics Brigade dispatched to ${pointId}!`, 'emerald');
  };

  const handleDispatchDrugSquad = (facility: string) => {
    if (isMinisterReadOnly) {
      logAudit(
        'minister_policy_advisory_flag',
        facility,
        `Cabinet Minister flagged ${facility} to Permanent Secretary (${activeMinistry.permSecretary}) for Drug Verification Squad dispatch.`,
        currentCountry
      );
      toast(
        `[READ-ONLY MINISTER VIEW] Policy note sent to PS (${activeMinistry.permSecretary}) to audit ${facility}.`,
        'amber'
      );
      return;
    }
    setInspectedFacilities((prev) => ({ ...prev, [facility]: true }));
    logAudit(
      'moh_flying_squad_dispatched',
      facility,
      `Special Drug Verification Flying Squad dispatched to ${facility} by ${activeMinistry.permSecretary}.`,
      currentCountry
    );
    toast(`Special Drug Verification Squad dispatched to ${facility}!`, 'emerald');
  };

  const handleInterMinisterialReferral = (e: React.FormEvent) => {
    e.preventDefault();
    if (!referralTargetMinistry) {
      toast('Select the destination sister ministry', 'amber');
      return;
    }
    const target = lineMinistries.find((m) => m.id === referralTargetMinistry);
    logAudit(
      'inter_ps_referral',
      target?.shortTitle || 'Sister Ministry',
      `Inter-Ministerial Case Referral from ${activeMinistry.shortTitle} to ${target?.shortTitle}: ${referralSubject || 'Statutory Cross-Agency Resolution'}`,
      currentCountry
    );
    setReferralModalOpen(false);
    setReferralSubject('');
    toast(`48h referral sent to ${target?.title}!`, 'emerald');
  };

  const getSectorIcon = (iconName: string) => {
    switch (iconName) {
      case 'Landmark':
        return <Landmark className="w-5 h-5" />;
      case 'Truck':
        return <Truck className="w-5 h-5" />;
      case 'Activity':
        return <Activity className="w-5 h-5" />;
      case 'GraduationCap':
        return <GraduationCap className="w-5 h-5" />;
      case 'Droplets':
        return <Droplets className="w-5 h-5" />;
      case 'Radio':
        return <Radio className="w-5 h-5" />;
      case 'ShieldCheck':
        return <ShieldCheck className="w-5 h-5" />;
      default:
        return <Building2 className="w-5 h-5" />;
    }
  };

  return (
    <div className="min-h-screen bg-[#f8f9fa] dark:bg-[#0e1116] text-slate-900 dark:text-slate-100 pb-20 animate-fade-in font-sans">
      {/* EXECUTIVE HEADER */}
      <div className="bg-white dark:bg-[#161a22] border-b border-[#e3e6ea] dark:border-[#262b36] sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 py-3 sm:py-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Left Title & Back Nav */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => go('gov_inbox')}
              className="p-2 rounded-lg bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] hover:border-slate-400 text-slate-700 dark:text-slate-300 transition-colors cursor-pointer"
              title="Return to Government Workspace"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>

            <div className="space-y-0.5">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-2 py-0.5 rounded bg-[#f1f3f4] dark:bg-[#1e232d] border border-[#e3e6ea] dark:border-[#262b36] text-[10px] font-mono font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1">
                  <Lock className="w-2.5 h-2.5 text-emerald-600 dark:text-emerald-400" />
                  <span>{currentCountry} · {COUNTRIES[currentCountry]?.name}</span>
                </span>
                <span className="text-[10px] font-mono font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20">
                  {isMinisterReadOnly
                    ? 'Cabinet Minister · View-Only Oversight'
                    : 'Executive Line Ministry Desk'}
                </span>
                <span className="text-xs font-mono font-semibold text-slate-500 dark:text-slate-400">
                  {activeMinistry.code}
                </span>
              </div>
              <h1 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
                {activeMinistry.title}
              </h1>
            </div>
          </div>

          {/* Right Controls: Strict Jurisdiction Actions (Warrant Lock Badge, Invite Minister, Ministry Admin, Inter-PS Query) */}
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`text-[11px] font-mono font-semibold px-2.5 py-1.5 rounded-lg flex items-center gap-1.5 border ${
                isMinisterReadOnly
                  ? 'bg-amber-500/10 border-amber-500/30 text-amber-700 dark:text-amber-300'
                  : 'bg-emerald-500/10 border-emerald-500/25 text-emerald-700 dark:text-emerald-400'
              }`}
              title="Account Lock: Tied to your verified access code and assigned ministry"
            >
              <Lock className="w-3 h-3" />
              <span>
                {isMinisterReadOnly
                  ? `Access Locked: Minister (View-Only) · ${activeMinistry.shortTitle}`
                  : `Access Locked: PS Lead Officer · ${activeMinistry.shortTitle}`}
              </span>
            </span>

            {!isMinisterReadOnly && (
              <button
                onClick={() => go('gov_team')}
                className="text-xs font-mono font-semibold px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>Invite Minister &amp; Team</span>
              </button>
            )}

            {!isMinisterReadOnly && (
              <button
                onClick={() => go('gov_admin')}
                className="text-xs font-mono font-semibold px-3 py-1.5 bg-[#f8f9fa] dark:bg-[#0e1116] hover:border-slate-400 text-slate-800 dark:text-slate-200 rounded-lg flex items-center gap-1.5 transition-colors border border-[#e3e6ea] dark:border-[#262b36] cursor-pointer"
              >
                <Building2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>Ministry Admin</span>
              </button>
            )}

            <button
              onClick={() => setReferralModalOpen(true)}
              className="text-xs font-mono font-semibold px-3 py-1.5 bg-[#f8f9fa] dark:bg-[#0e1116] hover:border-slate-400 text-slate-800 dark:text-slate-200 rounded-lg flex items-center gap-1.5 transition-colors border border-[#e3e6ea] dark:border-[#262b36] cursor-pointer"
            >
              <Send className="w-3.5 h-3.5 text-amber-500" />
              <span>48h Inter-Ministry Referral</span>
            </button>

            <button
              onClick={() => setShowApexExplainer((prev) => !prev)}
              className="text-xs font-mono font-semibold px-2.5 py-1.5 bg-[#f8f9fa] dark:bg-[#0e1116] hover:border-emerald-500 text-emerald-700 dark:text-emerald-400 rounded-lg flex items-center gap-1 transition-colors border border-[#e3e6ea] dark:border-[#262b36] cursor-pointer"
              title="Show or hide Ministry Desk guide"
            >
              <HelpCircle className="w-3.5 h-3.5" />
              <span>How This Desk Works</span>
            </button>
          </div>
        </div>
      </div>

      {/* MAIN CONTAINER */}
      <div className="max-w-7xl mx-auto px-4 py-5 space-y-4">
        {/* CABINET MINISTER READ-ONLY EXECUTIVE OVERSIGHT BANNER (Visible when mounted as Minister) */}
        {isMinisterReadOnly && (
          <div className="p-4 rounded-xl bg-white dark:bg-[#161a22] border border-amber-500/40 space-y-2.5 animate-fade-in">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-[10.5px] font-mono font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400">
                  <Eye className="w-3.5 h-3.5" />
                  <span>Cabinet Minister View-Only Oversight · {gov.fiscalAct}</span>
                </div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Political Head &amp; Policy Oversight View ({user?.name || `Hon. Cabinet Minister — ${activeMinistry.shortTitle}`})
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  Under public finance rules ({gov.fiscalAct}), <strong>Cabinet Ministers &amp; Ministers of State</strong> hold <strong>View-Only Oversight</strong> over operational spending records. You are locked to <strong>{activeMinistry.title} ({countryMeta.name})</strong> and can inspect live sector metrics, ministry response rankings, and tamper-proof audit logs, or send <strong>Policy Notes</strong> to the Permanent Secretary (<strong>{activeMinistry.permSecretary}</strong>).
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => handleRequireAccessCodeForOtherAccount(`Permanent Secretary (${activeMinistry.shortTitle})`)}
                  className="px-3 py-2 rounded-lg bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] text-slate-800 dark:text-slate-200 text-xs font-mono font-semibold cursor-pointer hover:border-slate-400 transition-colors flex items-center gap-1.5"
                >
                  <Lock className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                  <span>Sign Out to Enter Another Access Code →</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* APEX ARCHITECTURE EXPLAINER BANNER: SCOPED CLEANLY TO THE ACTIVE DESK */}
        {showApexExplainer && (
          <div className="p-4 sm:p-5 bg-white dark:bg-[#161a22] rounded-xl border border-[#e3e6ea] dark:border-[#262b36] space-y-3.5">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="text-[10px] font-mono uppercase tracking-wider text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1.5">
                  <Compass className="w-3.5 h-3.5" />
                  <span>Ministry Guide · {activeMinistry.shortTitle} Executive Desk</span>
                </div>
                <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                  {isPureLinePs
                    ? `How the ${activeMinistry.title} Executive Desk Works`
                    : `Who This Desk Is For & Constitutional Mandate (${activeMinistry.shortTitle})`}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowApexExplainer(false)}
                className="text-xs font-mono text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
              >
                Hide
              </button>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              {isPureLinePs ? (
                <>
                  This executive workspace is strictly scoped to <strong>{activeMinistry.title}</strong> ({countryMeta.name}). Unrelated ministries, district local-government rollout controls, and national cross-MDA superadmin controls are excluded from this console.
                </>
              ) : (
                <>
                  In {countryMeta.name}&apos;s public service setup, accountability is cleanly separated between National Cross-MDA M&amp;E ({gov.superadminTitle}) and Domain Ministries. <strong>This Executive Desk is isolated to {activeMinistry.title}.</strong>
                </>
              )}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs">
              <div className="p-3 rounded-lg bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] space-y-1">
                <div className="text-[10px] font-mono font-bold text-emerald-600 dark:text-emerald-400 uppercase">
                  1 · Jurisdiction Lock
                </div>
                <div className="font-semibold text-slate-900 dark:text-white">
                  {activeMinistry.shortTitle} PS &amp; Cabinet Minister
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                  Strictly locked to {activeMinistry.title} ({countryMeta.name}). Other ministries and countries never appear.
                </p>
              </div>

              <div className="p-3 rounded-lg bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] space-y-1">
                <div className="text-[10px] font-mono font-bold text-emerald-600 dark:text-emerald-400 uppercase">
                  2 · Live Sector Tracking
                </div>
                <div className="font-semibold text-slate-900 dark:text-white">
                  {activeMinistry.uniqueFeatureBadge}
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                  Monitors {activeMinistry.shortTitle}-specific facilities, field deployments, contracts, and citizen verification.
                </p>
              </div>

              <div className="p-3 rounded-lg bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] space-y-1">
                <div className="text-[10px] font-mono font-bold text-emerald-600 dark:text-emerald-400 uppercase">
                  3 · Cabinet &amp; Team Invites
                </div>
                <div className="font-semibold text-slate-900 dark:text-white">
                  Invite Your Minister &amp; Directors
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                  Via <strong>Ministry Admin</strong> &amp; <strong>Team</strong>, the PS invites the sector Cabinet Minister (View-Only Oversight), State Ministers, and Directors.
                </p>
              </div>

              <div className="p-3 rounded-lg bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] space-y-1">
                <div className="text-[10px] font-mono font-bold text-emerald-600 dark:text-emerald-400 uppercase">
                  4 · Directives &amp; Referrals
                </div>
                <div className="font-semibold text-slate-900 dark:text-white">
                  48h Cross-Ministry Link
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                  Issue directives inside {activeMinistry.shortTitle} or dispatch formal 48-hour bilateral referrals when cases span sister agencies.
                </p>
              </div>
            </div>
          </div>
        )}
        {/* EXECUTIVE PROFILE & STATUTORY MANDATE BANNER */}
        <div className="p-4 sm:p-5 bg-white dark:bg-[#161a22] rounded-xl border border-[#e3e6ea] dark:border-[#262b36] relative overflow-hidden">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 relative z-10">
            <div className="space-y-2 max-w-3xl">
              <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
                <span className="text-emerald-600 dark:text-emerald-400 font-semibold uppercase">
                  {activeMinistry.uniqueFeatureBadge}
                </span>
                <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
                <span className="text-slate-600 dark:text-slate-400">
                  Lead Officer (PS): <strong className="text-slate-900 dark:text-white">{activeMinistry.permSecretary}</strong> ({activeMinistry.roleTitle})
                </span>
              </div>

              <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white tracking-tight">
                {activeMinistry.uniqueFeatureName}
              </h2>

              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                {activeMinistry.uniqueFeatureDesc}
              </p>

              <div className="flex flex-wrap items-center gap-3 text-[11px] font-mono text-slate-500 dark:text-slate-400 pt-0.5">
                <span>Governing Law: <strong className="text-slate-900 dark:text-slate-200">{activeMinistry.statutoryAct}</strong></span>
                <span aria-hidden="true">·</span>
                <span>Inter-Agency Sync: <strong className="text-emerald-600 dark:text-emerald-400">{activeMinistry.interAgencyCollabScore}</strong></span>
                <span aria-hidden="true">·</span>
                <span>Risk Index: <strong className="text-emerald-600 dark:text-emerald-400">{activeMinistry.risk}</strong></span>
              </div>
            </div>

            {/* Micro KPI Cluster */}
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-2.5 shrink-0">
              <div className="p-3 bg-[#f8f9fa] dark:bg-[#0e1116] rounded-xl border border-[#e3e6ea] dark:border-[#262b36] min-w-[120px]">
                <div className="text-[10px] font-mono text-slate-500 uppercase">Cabinet Delivery</div>
                <div className="text-lg font-bold font-mono text-emerald-600 dark:text-emerald-400 mt-0.5">{activeMinistry.cabinetDeliveryIndex}%</div>
                <div className="text-[9.5px] font-mono text-slate-500">Benchmark Met</div>
              </div>

              <div className="p-3 bg-[#f8f9fa] dark:bg-[#0e1116] rounded-xl border border-[#e3e6ea] dark:border-[#262b36] min-w-[120px]">
                <div className="text-[10px] font-mono text-slate-500 uppercase">Response Target</div>
                <div className="text-lg font-bold font-mono text-emerald-600 dark:text-emerald-400 mt-0.5">{activeMinistry.slaScore}</div>
                <div className="text-[9.5px] font-mono text-slate-500">Speed: {activeMinistry.macroSpeedHours}h</div>
              </div>

              <div className="p-3 bg-[#f8f9fa] dark:bg-[#0e1116] rounded-xl border border-[#e3e6ea] dark:border-[#262b36] min-w-[120px]">
                <div className="text-[10px] font-mono text-slate-500 uppercase">Active Cases</div>
                <div className="text-lg font-bold font-mono text-amber-600 dark:text-amber-400 mt-0.5">{activeMinistry.activeCases}</div>
                <div className="text-[9.5px] font-mono text-slate-500">In Sector Queue</div>
              </div>

              <div className="p-3 bg-[#f8f9fa] dark:bg-[#0e1116] rounded-xl border border-[#e3e6ea] dark:border-[#262b36] min-w-[120px]">
                <div className="text-[10px] font-mono text-slate-500 uppercase">Proof Verified</div>
                <div className="text-lg font-bold font-mono text-emerald-600 dark:text-emerald-400 mt-0.5">{activeMinistry.resolvedCases}</div>
                <div className="text-[9.5px] font-mono text-slate-500">Resident Confirmed</div>
              </div>
            </div>
          </div>
        </div>

        {/* TABS CONTROLLER */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e3e6ea] dark:border-[#262b36] pb-2">
          <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none">
            <button
              onClick={() => setActiveTab('desk_operations')}
              className={`text-xs font-mono font-semibold px-3.5 py-2 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer border ${
                activeTab === 'desk_operations'
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'bg-white dark:bg-[#161a22] text-slate-700 dark:text-slate-300 border-[#e3e6ea] dark:border-[#262b36] hover:border-slate-400'
              }`}
            >
              <Sliders className="w-3.5 h-3.5" />
              <span>Sector Operations &amp; Live Tracking</span>
            </button>

            {showCabinetLeagueTab ? (
              <button
                onClick={() => setActiveTab('cabinet_league')}
                className={`text-xs font-mono font-semibold px-3.5 py-2 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer border ${
                  activeTab === 'cabinet_league'
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-white dark:bg-[#161a22] text-slate-700 dark:text-slate-300 border-[#e3e6ea] dark:border-[#262b36] hover:border-slate-400'
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Cabinet Delivery Rankings</span>
              </button>
            ) : (
              <button
                onClick={() => setActiveTab('supervised_units')}
                className={`text-xs font-mono font-semibold px-3.5 py-2 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer border ${
                  activeTab === 'supervised_units'
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-white dark:bg-[#161a22] text-slate-700 dark:text-slate-300 border-[#e3e6ea] dark:border-[#262b36] hover:border-slate-400'
                }`}
              >
                <Building2 className="w-3.5 h-3.5" />
                <span>Supervised Agencies &amp; Units ({scopedMinistryDepts.length})</span>
              </button>
            )}

            <button
              onClick={() => setActiveTab('circulars')}
              className={`text-xs font-mono font-semibold px-3.5 py-2 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer border ${
                activeTab === 'circulars'
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'bg-white dark:bg-[#161a22] text-slate-700 dark:text-slate-300 border-[#e3e6ea] dark:border-[#262b36] hover:border-slate-400'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>
                {isMinisterReadOnly
                  ? 'Ministerial Policy Notes'
                  : 'Ministry Directives & Circulars'}
              </span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => toast(`Sector report exported for Cabinet review.`, 'emerald')}
              className="text-xs font-mono font-semibold px-3 py-1.5 bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] hover:border-slate-400 text-slate-800 dark:text-slate-200 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Cabinet Brief</span>
            </button>
          </div>
        </div>

        {/* TAB 1: DOMAIN OPERATIONS & TELEMETRY */}
        {activeTab === 'desk_operations' && (
          <div className="space-y-4">
            {/* SECTOR 1: FISCAL / MOFPED (TREASURY) */}
            {activeMinistry.sector === 'FISCAL' && (
              <div className="space-y-4">
                <div className="p-4 bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                  <div className="space-y-0.5">
                    <strong className="text-sm font-bold text-slate-900 dark:text-white block">
                      {gov.fiscalAct} — Budget Hold &amp; {gov.fiscalGrantName}
                    </strong>
                    <span className="text-slate-600 dark:text-slate-400">
                      Compare unresolved resident issues with unspent {gov.tier3UnitLabel.toLowerCase()} treasury balances. The Permanent Secretary / Secretary to the Treasury can pause quarterly releases for local offices with unresolved backlogs.
                    </span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-[10.5px] font-mono font-semibold text-amber-600 dark:text-amber-400">
                      TSA Connected
                    </span>
                  </div>
                </div>

                {/* Grants Table */}
                <div className="bg-white dark:bg-[#161a22] rounded-xl border border-[#e3e6ea] dark:border-[#262b36] overflow-hidden">
                  <div className="p-4 border-b border-[#e3e6ea] dark:border-[#262b36] flex items-center justify-between">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                      {gov.tier3UnitLabel} Treasury Accounts vs. Open Issue Count
                    </h3>
                    <span className="text-xs font-mono text-slate-500">Live TSA Data Sync</span>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-[#f8f9fa] dark:bg-[#0e1116] text-[10px] font-mono uppercase text-slate-500 dark:text-slate-400 border-b border-[#e3e6ea] dark:border-[#262b36]">
                        <tr>
                          <th className="py-3 px-4">{gov.tier3UnitLabel} Office</th>
                          <th className="py-3 px-4">Quarterly Allocation</th>
                          <th className="py-3 px-4">Disbursed (TSA)</th>
                          <th className="py-3 px-4">Unspent Balance</th>
                          <th className="py-3 px-4">Unresolved Complaints</th>
                          <th className="py-3 px-4">Budget Status</th>
                          <th className="py-3 px-4 text-right">
                            {isMinisterReadOnly ? 'Ministerial Flag (View-Only)' : 'Funding Action'}
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#e3e6ea] dark:divide-[#262b36]">
                        {(activeMinistry.fiscalGrants || []).map((row) => {
                          const isFrozen = frozenDistricts[row.district];
                          return (
                            <tr key={row.district} className="hover:bg-[#f8f9fa] dark:hover:bg-[#0e1116] transition-colors">
                              <td className="py-3 px-4 font-semibold text-slate-900 dark:text-white">
                                {row.district}
                              </td>
                              <td className="py-3 px-4 font-mono">{row.quarterAllocation}</td>
                              <td className="py-3 px-4 font-mono text-emerald-600 dark:text-emerald-400">{row.amountDisbursed}</td>
                              <td className="py-3 px-4 font-mono text-amber-600 dark:text-amber-400">{row.unspentBalance}</td>
                              <td className="py-3 px-4 font-mono font-semibold">
                                <span className={row.unresolvedComplaints > 20 ? 'text-rose-600 dark:text-rose-400' : 'text-slate-700 dark:text-slate-300'}>
                                  {row.unresolvedComplaints} open
                                </span>
                              </td>
                              <td className="py-3 px-4 font-mono text-[10px] font-semibold">
                                {isFrozen ? (
                                  <span className="text-rose-600 dark:text-rose-400">
                                    PAUSED (HOLD)
                                  </span>
                                ) : row.unresolvedComplaints > 30 ? (
                                  <span className="text-amber-600 dark:text-amber-400">
                                    UNDER REVIEW
                                  </span>
                                ) : (
                                  <span className="text-emerald-600 dark:text-emerald-400">
                                    NORMAL
                                  </span>
                                )}
                              </td>
                              <td className="py-3 px-4 text-right">
                                <button
                                  onClick={() => toggleBudgetFreeze(row.district)}
                                  className={`text-[10.5px] font-mono font-semibold px-2.5 py-1 rounded-lg transition-colors cursor-pointer ${
                                    isMinisterReadOnly
                                      ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30'
                                      : isFrozen
                                      ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                                      : 'bg-rose-600 hover:bg-rose-700 text-white'
                                  }`}
                                >
                                  {isMinisterReadOnly
                                    ? 'View-Only · Flag PS'
                                    : isFrozen
                                    ? 'Lift Freeze'
                                    : 'Freeze Disbursal'}
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* SECTOR 2: INFRASTRUCTURE / MOWT (WORKS & TRANSPORT) */}
            {activeMinistry.sector === 'INFRASTRUCTURE' && (
              <div className="space-y-4">
                <div className="p-4 bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                  <div className="space-y-0.5">
                    <strong className="text-sm font-bold text-slate-900 dark:text-white block">
                      {gov.tier3UnitLabel} Road Unit Heavy Equipment Tracking &amp; Fuel Auditing
                    </strong>
                    <span className="text-slate-600 dark:text-slate-400">
                      Live tracking across public motor graders and excavators in {countryMeta.name}. Prevents unauthorized private hiring, tracks engine hours vs. graded kilometers, and logs fuel allocations.
                    </span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-[10.5px] font-mono font-semibold text-emerald-600 dark:text-emerald-400">
                      {isUg ? '146 Units Tracked' : `${countryMeta.name} Fleet Live`}
                    </span>
                  </div>
                </div>

                {/* Road Equipment Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {(activeMinistry.roadEquipment || []).map((eq) => (
                    <div
                      key={eq.unitId}
                      className="p-4 bg-white dark:bg-[#161a22] rounded-xl border border-[#e3e6ea] dark:border-[#262b36] space-y-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="text-[10px] font-mono uppercase text-slate-500 dark:text-slate-400">
                            {eq.district}
                          </div>
                          <h4 className="text-sm font-bold text-slate-900 dark:text-white leading-tight">
                            {eq.model}
                          </h4>
                          <span className="text-[10px] font-mono text-slate-500">
                            {eq.unitId}
                          </span>
                        </div>
                        <span
                          className={`text-[10px] font-mono font-semibold uppercase ${
                            eq.status === 'ACTIVE'
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : eq.status === 'GEOFENCE_ALERT'
                              ? 'text-rose-600 dark:text-rose-400'
                              : 'text-amber-600 dark:text-amber-400'
                          }`}
                        >
                          {eq.status.replace('_', ' ')}
                        </span>
                      </div>

                      <div className="grid grid-cols-3 gap-2 p-2.5 bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] rounded-lg text-center text-xs">
                        <div>
                          <div className="text-[9.5px] font-mono text-slate-500">Engine Hrs</div>
                          <div className="font-mono font-bold text-slate-900 dark:text-white">{eq.operatingHours}h</div>
                        </div>
                        <div>
                          <div className="text-[9.5px] font-mono text-slate-500">Fuel Used</div>
                          <div className="font-mono font-bold text-slate-900 dark:text-white">{eq.fuelUsedLiters}L</div>
                        </div>
                        <div>
                          <div className="text-[9.5px] font-mono text-slate-500">Graded Km</div>
                          <div className="font-mono font-bold text-emerald-600 dark:text-emerald-400">{eq.gradedKilometers} km</div>
                        </div>
                      </div>

                      <div className="text-[11px] text-slate-600 dark:text-slate-400 space-y-1">
                        <div className="flex items-start gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-rose-500 shrink-0 mt-0.5" />
                          <span className="leading-snug break-words">{eq.lastGpsLocation}</span>
                        </div>
                        <div className="flex items-start gap-1.5">
                          <Truck className="w-3.5 h-3.5 text-slate-500 shrink-0 mt-0.5" />
                          <span className="leading-snug break-words">{eq.assignedOperator}</span>
                        </div>
                      </div>

                      <div className="pt-2 border-t border-[#e3e6ea] dark:border-[#262b36] flex items-center justify-between gap-2">
                        <button
                          onClick={() => toast(`Audit ping sent to GPS tracker on ${eq.unitId}. Engine diagnostics normal.`, 'emerald')}
                          className="text-[10.5px] font-mono font-semibold px-2.5 py-1 rounded-lg bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] text-slate-800 dark:text-slate-200 cursor-pointer"
                        >
                          Ping GPS Unit
                        </button>
                        <button
                          onClick={() => {
                            if (isMinisterReadOnly) {
                              toast(
                                `[READ-ONLY MINISTER VIEW] Policy note sent to PS (${activeMinistry.permSecretary}) for ${eq.district} Road Unit.`,
                                'amber'
                              );
                            } else {
                              toast(`Dispatch order issued for ${eq.district} Road Maintenance crew.`, 'emerald');
                            }
                          }}
                          className={`text-[10.5px] font-mono font-semibold px-2.5 py-1 rounded-lg cursor-pointer ${
                            isMinisterReadOnly
                              ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30'
                              : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                          }`}
                        >
                          {isMinisterReadOnly ? 'View-Only · Flag PS' : 'Assign Stretch'}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* SECTOR 3: HEALTH / MOH */}
            {activeMinistry.sector === 'HEALTH' && (
              <div className="space-y-4">
                <div className="p-4 bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                  <div className="space-y-0.5">
                    <strong className="text-sm font-bold text-slate-900 dark:text-white block">
                      {isUg
                        ? 'National Medical Stores (NMS) Stock-Out Verification & Drug Diversion Audit'
                        : `${countryMeta.name} Central Medical Supply Verification & Drug Diversion Audit`}
                    </strong>
                    <span className="text-slate-600 dark:text-slate-400">
                      When citizens report &ldquo;no medicines&rdquo; at public health centers in {countryMeta.name}, cross-reference facility inventory with official central delivery manifests to immediately identify drug theft or unauthorized charging.
                    </span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-[10.5px] font-mono font-semibold text-emerald-600 dark:text-emerald-400">
                      {isUg ? 'NMS Manifest Connected' : 'Supply Manifest Connected'}
                    </span>
                  </div>
                </div>

                {/* Health Units Table */}
                <div className="bg-white dark:bg-[#161a22] rounded-xl border border-[#e3e6ea] dark:border-[#262b36] overflow-hidden">
                  <div className="p-4 border-b border-[#e3e6ea] dark:border-[#262b36] flex items-center justify-between">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                      Frontline Medicine Availability &amp; Stock-Out Triage
                    </h3>
                    <span className="text-xs font-mono text-slate-500">Live Health Centre Audits</span>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-[#f8f9fa] dark:bg-[#0e1116] text-[10px] font-mono uppercase text-slate-500 dark:text-slate-400 border-b border-[#e3e6ea] dark:border-[#262b36]">
                        <tr>
                          <th className="py-3 px-4">Facility &amp; {gov.tier3UnitLabel}</th>
                          <th className="py-3 px-4">Drug Category</th>
                          <th className="py-3 px-4">Stock Status</th>
                          <th className="py-3 px-4">{isUg ? 'Last NMS Delivery' : 'Last Central Delivery'}</th>
                          <th className="py-3 px-4">Citizen Reports</th>
                          <th className="py-3 px-4">Investigation Status</th>
                          <th className="py-3 px-4 text-right">Office Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#e3e6ea] dark:divide-[#262b36]">
                        {(activeMinistry.drugAlerts || []).map((d) => {
                          const isInspected = inspectedFacilities[d.facilityName];
                          return (
                            <tr key={d.facilityName} className="hover:bg-[#f8f9fa] dark:hover:bg-[#0e1116] transition-colors">
                              <td className="py-3 px-4">
                                <div className="font-semibold text-slate-900 dark:text-white">{d.facilityName}</div>
                                <div className="text-[10px] font-mono text-slate-500">{d.level} · {d.district}</div>
                              </td>
                              <td className="py-3 px-4">{d.drugCategory}</td>
                              <td className="py-3 px-4 font-mono text-[10px] font-semibold">
                                <span
                                  className={
                                    d.stockStatus === 'ADEQUATE'
                                      ? 'text-emerald-600 dark:text-emerald-400'
                                      : d.stockStatus === 'CRITICAL_LOW'
                                      ? 'text-amber-600 dark:text-amber-400'
                                      : 'text-rose-600 dark:text-rose-400'
                                  }
                                >
                                  {d.stockStatus.replace('_', ' ')}
                                </span>
                              </td>
                              <td className="py-3 px-4 font-mono">{d.lastDeliveryBatch}</td>
                              <td className="py-3 px-4 font-mono font-semibold text-rose-600 dark:text-rose-400">
                                {d.citizenReportsCount} alerts
                              </td>
                              <td className="py-3 px-4 font-mono text-[10px]">
                                {isInspected ? (
                                  <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                                    SQUAD EN ROUTE
                                  </span>
                                ) : (
                                  <span className="text-slate-600 dark:text-slate-400">
                                    {d.investigationStatus.replace('_', ' ')}
                                  </span>
                                )}
                              </td>
                              <td className="py-3 px-4 text-right">
                                <button
                                  onClick={() => handleDispatchDrugSquad(d.facilityName)}
                                  className={`text-[10.5px] font-mono font-semibold px-2.5 py-1 rounded-lg cursor-pointer ${
                                    isMinisterReadOnly
                                      ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30'
                                      : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                                  }`}
                                >
                                  {isMinisterReadOnly
                                    ? 'View-Only · Flag PS'
                                    : isInspected
                                    ? 'Track Squad'
                                    : 'Dispatch Squad'}
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* SECTOR 4: EDUCATION / MOES */}
            {activeMinistry.sector === 'EDUCATION' && (
              <div className="space-y-4">
                <div className="p-4 bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                  <div className="space-y-0.5">
                    <strong className="text-sm font-bold text-slate-900 dark:text-white block">
                      {isUg
                        ? 'Universal Primary (UPE) & Secondary (USE) Capitation & Safety Hazard Radar'
                        : `${countryMeta.name} Public Primary & Secondary Capitation & Safety Hazard Radar`}
                    </strong>
                    <span className="text-slate-600 dark:text-slate-400">
                      Enforce strict prohibition against unauthorized school fees, track teacher payroll attendance, and prioritize emergency renovations for condemned classroom roofs and sanitation facilities.
                    </span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-[10.5px] font-mono font-semibold text-emerald-600 dark:text-emerald-400">
                      Capitation Disbursed
                    </span>
                  </div>
                </div>

                <div className="bg-white dark:bg-[#161a22] rounded-xl border border-[#e3e6ea] dark:border-[#262b36] overflow-hidden">
                  <div className="p-4 border-b border-[#e3e6ea] dark:border-[#262b36] flex items-center justify-between">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                      Public School Integrity &amp; Hazard Inspection Roster
                    </h3>
                    <span className="text-xs font-mono text-slate-500">Live School Census</span>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-[#f8f9fa] dark:bg-[#0e1116] text-[10px] font-mono uppercase text-slate-500 dark:text-slate-400 border-b border-[#e3e6ea] dark:border-[#262b36]">
                        <tr>
                          <th className="py-3 px-4">School &amp; {gov.tier3UnitLabel}</th>
                          <th className="py-3 px-4">Level</th>
                          <th className="py-3 px-4">Capitation Disbursed</th>
                          <th className="py-3 px-4">Illegal Fees Flag</th>
                          <th className="py-3 px-4">Structural Hazard</th>
                          <th className="py-3 px-4">Teacher Attendance</th>
                          <th className="py-3 px-4 text-right">Inspector Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#e3e6ea] dark:divide-[#262b36]">
                        {(activeMinistry.schoolAudits || []).map((s) => (
                          <tr key={s.schoolName} className="hover:bg-[#f8f9fa] dark:hover:bg-[#0e1116] transition-colors">
                            <td className="py-3 px-4 font-semibold text-slate-900 dark:text-white">
                              <div>{s.schoolName}</div>
                              <div className="text-[10px] font-mono text-slate-500 font-normal">{s.district}</div>
                            </td>
                            <td className="py-3 px-4">{s.level}</td>
                            <td className="py-3 px-4 font-mono font-semibold text-emerald-600 dark:text-emerald-400">{s.capitationGrantDisbursed}</td>
                            <td className="py-3 px-4 font-mono text-[10px] font-semibold">
                              {s.illegalFeesReported ? (
                                <span className="text-rose-600 dark:text-rose-400">
                                  ILLEGAL FEES FLAGGED
                                </span>
                              ) : (
                                <span className="text-emerald-600 dark:text-emerald-400">
                                  COMPLIANT
                                </span>
                              )}
                            </td>
                            <td className="py-3 px-4 font-mono text-[10px]">
                              <span
                                className={
                                  s.hazardRisk === 'SAFE'
                                    ? 'text-slate-600 dark:text-slate-400'
                                    : 'text-rose-600 dark:text-rose-400 font-semibold'
                                }
                              >
                                {s.hazardRisk.replace('_', ' ')}
                              </span>
                            </td>
                            <td className="py-3 px-4 font-mono font-semibold">
                              <span className={s.teacherAttendanceRate < 80 ? 'text-rose-600' : 'text-emerald-600'}>
                                {s.teacherAttendanceRate}%
                              </span>
                            </td>
                            <td className="py-3 px-4 text-right">
                              <button
                                onClick={() =>
                                  toast(
                                    isMinisterReadOnly
                                      ? `[READ-ONLY MINISTER VIEW] Policy note sent to PS for ${s.schoolName}.`
                                      : `Official notice sent to Head Teacher of ${s.schoolName}.`,
                                    isMinisterReadOnly ? 'amber' : 'emerald'
                                  )
                                }
                                className={`text-[10.5px] font-mono font-semibold px-2.5 py-1 rounded-lg cursor-pointer ${
                                  isMinisterReadOnly
                                    ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30'
                                    : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                                }`}
                              >
                                {isMinisterReadOnly ? 'View-Only · Flag PS' : 'Issue Query'}
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* SECTOR 5: WATER & ENVIRONMENT / MOWE */}
            {activeMinistry.sector === 'WATER_ENVIRONMENT' && (
              <div className="space-y-4">
                <div className="p-4 bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                  <div className="space-y-0.5">
                    <strong className="text-sm font-bold text-slate-900 dark:text-white block">
                      Rural Borehole Tracking &amp; Wetland Encroachment Rapid Response Unit
                    </strong>
                    <span className="text-slate-600 dark:text-slate-400">
                      Track rural water point downtime and dispatch area mechanics with replacement parts within 48 hours. Monitor illegal backfilling of gazetted ecological wetlands.
                    </span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-[10.5px] font-mono font-semibold text-emerald-600 dark:text-emerald-400">
                      Boreholes Live
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {(activeMinistry.boreholeTelemetry || []).map((b) => {
                    const isDispatched = dispatchedMechanics[b.pointId];
                    return (
                      <div
                        key={b.pointId}
                        className="p-4 bg-white dark:bg-[#161a22] rounded-xl border border-[#e3e6ea] dark:border-[#262b36] space-y-3"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="text-[10px] font-mono uppercase text-slate-500 dark:text-slate-400">
                              {b.subCounty} · {b.district}
                            </div>
                            <h4 className="text-sm font-bold text-slate-900 dark:text-white leading-tight">
                              {b.waterType}
                            </h4>
                            <span className="text-[10px] font-mono text-slate-500">
                              {b.pointId}
                            </span>
                          </div>
                          <span
                            className={`text-[10px] font-mono font-semibold uppercase ${
                              b.status === 'FUNCTIONAL'
                                ? 'text-emerald-600 dark:text-emerald-400'
                                : 'text-rose-600 dark:text-rose-400'
                            }`}
                          >
                            {b.status.replace('_', ' ')}
                          </span>
                        </div>

                        <div className="grid grid-cols-2 gap-2 p-2.5 bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] rounded-lg text-center text-xs">
                          <div>
                            <div className="text-[9.5px] font-mono text-slate-500">Days Offline</div>
                            <div className="font-mono font-bold text-rose-600 dark:text-rose-400">
                              {b.daysDowntime} days
                            </div>
                          </div>
                          <div>
                            <div className="text-[9.5px] font-mono text-slate-500">Households</div>
                            <div className="font-mono font-bold text-slate-900 dark:text-white">
                              {b.beneficiaryHouseholds}
                            </div>
                          </div>
                        </div>

                        <div className="pt-2 border-t border-[#e3e6ea] dark:border-[#262b36] flex items-center justify-between">
                          <span className="text-[10px] font-mono text-slate-500">
                            {isDispatched ? 'Mechanic En Route' : 'Status: Ready'}
                          </span>
                          <button
                            onClick={() => handleDispatchMechanic(b.pointId, b.subCounty)}
                            className={`text-[10.5px] font-mono font-semibold px-2.5 py-1 rounded-lg cursor-pointer ${
                              isMinisterReadOnly
                                ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30'
                                : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                            }`}
                          >
                            {isMinisterReadOnly
                              ? 'View-Only · Flag PS'
                              : isDispatched
                              ? 'Track Mechanic'
                              : 'Dispatch Spares & Crew'}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* SECTOR 6: ICT & DIGITAL / MOICT */}
            {activeMinistry.sector === 'ICT_DIGITAL' && (
              <div className="space-y-4">
                <div className="p-4 bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                  <div className="space-y-0.5">
                    <strong className="text-sm font-bold text-slate-900 dark:text-white block">
                      National USSD Gateway (*3030#) &amp; Telecom Carrier Offline Tracking
                    </strong>
                    <span className="text-slate-600 dark:text-slate-400">
                      Live tracking across telecom carriers ensuring residents without internet can dial *3030# to report issues and reach their district lead officers.
                    </span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-[10.5px] font-mono font-semibold text-emerald-600 dark:text-emerald-400">
                      99.98% Gateway Uptime
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {(activeMinistry.ussdGateways || []).map((gw) => (
                    <div
                      key={gw.gatewayCode}
                      className="p-4 bg-white dark:bg-[#161a22] rounded-xl border border-[#e3e6ea] dark:border-[#262b36] space-y-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h4 className="text-sm font-bold text-slate-900 dark:text-white leading-tight">
                            {gw.carrier}
                          </h4>
                          <span className="text-xs font-mono font-semibold text-emerald-600 dark:text-emerald-400">
                            {gw.gatewayCode}
                          </span>
                        </div>
                        <span className="text-[10px] font-mono font-semibold uppercase text-emerald-600 dark:text-emerald-400">
                          {gw.status}
                        </span>
                      </div>

                      <div className="grid grid-cols-3 gap-2 p-2.5 bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] rounded-lg text-center text-xs">
                        <div>
                          <div className="text-[9.5px] font-mono text-slate-500">Uptime</div>
                          <div className="font-mono font-bold text-emerald-600 dark:text-emerald-400">{gw.uptimePercent}%</div>
                        </div>
                        <div>
                          <div className="text-[9.5px] font-mono text-slate-500">Avg Latency</div>
                          <div className="font-mono font-bold text-slate-900 dark:text-white">{gw.avgLatencyMs}ms</div>
                        </div>
                        <div>
                          <div className="text-[9.5px] font-mono text-slate-500">Rate / Min</div>
                          <div className="font-mono font-bold text-slate-900 dark:text-white">{gw.throughputPerMin} sms</div>
                        </div>
                      </div>

                      <div className="pt-2 border-t border-[#e3e6ea] dark:border-[#262b36] flex items-center justify-between">
                        <span className="text-[10px] font-mono text-slate-500">
                          Data Protection Compliance: 100%
                        </span>
                        <button
                          onClick={() => toast(`Simulated USSD test packet pinged to ${gw.carrier}. Latency: ${gw.avgLatencyMs}ms.`, 'emerald')}
                          className="text-[10.5px] font-mono font-semibold px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer"
                        >
                          Ping Gateway
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* SECTOR 6B: LOCAL GOVERNMENT DOMAIN / MOLG (VOTE 011) & BILATERAL OPM COORDINATION */}
            {activeMinistry.sector === 'GOVERNANCE' && !activeMinistry.isSuperadmin && (
              <div className="space-y-4">
                <div className="p-4 bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                  <div className="space-y-0.5">
                    <strong className="text-sm font-bold text-slate-900 dark:text-white block">
                      {isUg
                        ? 'MoLG Local Government Domain & Bilateral OPM Coordination (Vote 011 · Local Governments Act Cap. 243)'
                        : `${activeMinistry.title} — Decentralized Local Government Supervision & National M&E Coordination`}
                    </strong>
                    <span className="text-slate-600 dark:text-slate-400">
                      {isUg
                        ? 'PS MoLG (Ben Kumumanya) acts as Accounting Officer for Vote 011 and supervises 146 District CAOs, 10 Cities + KCCA Town Clerks, Sub-Counties (SAS), and 10,595 Parishes (PDM Pillar VII), coordinating upward and bilaterally with PS OPM (Dunstan Balaba · Vote 003) on cross-MDA utilities and Baraza M&E.'
                        : `Supervises ${gov.tier3Plural}, ${gov.tier2Plural}, and ${gov.tier1Plural}, while escalating cross-MDA utility bottlenecks to ${gov.superadminTitle}.`}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-[10.5px] font-mono font-semibold text-emerald-600 dark:text-emerald-400">
                      {isUg ? 'Vote 011 ↔ OPM Vote 003 Sync' : 'Domain Admin Active'}
                    </span>
                  </div>
                </div>

                {/* 3-Column PS MoLG <-> PS OPM Coordination Matrix */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                  <div className="p-3.5 rounded-xl bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] space-y-1">
                    <div className="text-[10px] font-mono font-bold uppercase text-emerald-600 dark:text-emerald-400">
                      1 · Downward Local Gov Command
                    </div>
                    <div className="font-bold text-slate-900 dark:text-white">
                      {isUg ? '146 CAOs, 10 Cities + KCCA & 10,595 Parishes' : `${gov.tier3Plural}, ${gov.tier2Plural} & ${gov.tier1Plural}`}
                    </div>
                    <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                      Enforces council compliance, District &amp; Urban Inspection directives, Sub-County (SAS) field turnaround, and {gov.fiscalProgramName} parish ledger verification.
                    </p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] space-y-1">
                    <div className="text-[10px] font-mono font-bold uppercase text-amber-600 dark:text-amber-400">
                      2 · Upward &amp; Bilateral Coordination → {gov.superadminMinistryShort}
                    </div>
                    <div className="font-bold text-slate-900 dark:text-white">
                      {isUg ? 'PS MoLG ↔ PS OPM (Dunstan Balaba · Vote 003)' : `${gov.superadminTitle}`}
                    </div>
                    <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                      {isUg
                        ? 'When local tickets involve central agencies (NWSC water, UEDCL power, UNRA trunk roads, NMS/MoH medicines) or MoFPED PFMA S.45 / DDEG grant holds, PS MoLG escalates bilaterally to PS OPM.'
                        : `Escalates cross-agency utility dependencies and statutory fiscal holds to ${gov.superadminTitle} for national inter-ministerial action.`}
                    </p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] space-y-1">
                    <div className="text-[10px] font-mono font-bold uppercase text-rose-600 dark:text-rose-400">
                      3 · Joint Baraza &amp; {gov.ombudsman.shortName} Escalation
                    </div>
                    <div className="font-bold text-slate-900 dark:text-white">
                      {isUg ? 'OPM Baraza M&E + IGG Chapter 13 Custody' : `National M&E + ${gov.ombudsman.shortName}`}
                    </div>
                    <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                      All District LGMSD assessments, Baraza citizen feedback, and MoLG inspection audits feed OPM national M&amp;E while corruption seals remain immutable in {gov.ombudsman.shortName}.
                    </p>
                  </div>
                </div>

                {/* District CAOs & City Town Clerks Compliance Table */}
                <div className="bg-white dark:bg-[#161a22] rounded-xl border border-[#e3e6ea] dark:border-[#262b36] overflow-hidden">
                  <div className="p-4 border-b border-[#e3e6ea] dark:border-[#262b36] flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                        {isUg ? 'District CAOs & City Town Clerks Compliance Roster' : `${gov.tier3Plural} & Municipal Accounting Compliance Roster`}
                      </h3>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        Dispatch MoLG District/Urban Inspections locally or escalate cross-MDA utility bottlenecks to {gov.superadminMinistryShort} ({gov.superadminVoteLabel}).
                      </p>
                    </div>
                    <span className="text-xs font-mono text-slate-500">
                      {isUg ? 'Cap. 243 Supervision Live' : 'Local Gov Supervision Live'}
                    </span>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-[#f8f9fa] dark:bg-[#0e1116] text-[10px] font-mono uppercase text-slate-500 dark:text-slate-400 border-b border-[#e3e6ea] dark:border-[#262b36]">
                        <tr>
                          <th className="py-3 px-4">Local Government Unit</th>
                          <th className="py-3 px-4">Accounting Officer</th>
                          <th className="py-3 px-4">48h SLA Rate</th>
                          <th className="py-3 px-4">Cross-MDA Dependency</th>
                          <th className="py-3 px-4 text-right">Domain &amp; OPM Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#e3e6ea] dark:divide-[#262b36]">
                        {(isUg
                          ? [
                              { unit: 'Wakiso District LG', officer: 'CAO Alfred Malinga', sla: '91%', dependency: 'UNRA Feeder / NWSC Water', openCrossMda: 4 },
                              { unit: 'KCCA (Kampala Capital City)', officer: 'ED / Town Clerk Office', sla: '94%', dependency: 'UEDCL Grid & Drainage Trunk', openCrossMda: 6 },
                              { unit: 'Gulu City Council', officer: 'Town Clerk Innocent Asaba', sla: '89%', dependency: 'NMS Hospital Stock / NWSC', openCrossMda: 2 },
                              { unit: 'Mbarara City Council', officer: 'Town Clerk Assy Abireebe', sla: '93%', dependency: 'MoWT Solar Streetlight Spares', openCrossMda: 1 },
                              { unit: 'Arua City Council', officer: 'Town Clerk David Kyasanku', sla: '86%', dependency: 'UEDCL / Rural Borehole Pumps', openCrossMda: 3 },
                              { unit: 'Jinja City Council', officer: 'Town Clerk Edward Lwanga', sla: '90%', dependency: 'Industrial Waste / NWSC Mains', openCrossMda: 2 },
                            ]
                          : (gov.sampleJurisdictions || []).slice(0, 5).map((jur, idx) => ({
                              unit: jur,
                              officer: `${gov.tier3Short} Accounting Officer`,
                              sla: `${88 + (idx % 7)}%`,
                              dependency: 'National Water / Grid / Trunk Roads',
                              openCrossMda: (idx % 4) + 1,
                            }))
                        ).map((row) => {
                          const isDispatched = Boolean(dispatchedInspections[row.unit]);
                          return (
                            <tr key={row.unit} className="hover:bg-[#f8f9fa] dark:hover:bg-[#0e1116] transition-colors">
                              <td className="py-3 px-4 font-semibold text-slate-900 dark:text-white">{row.unit}</td>
                              <td className="py-3 px-4 font-mono text-slate-600 dark:text-slate-300">{row.officer}</td>
                              <td className="py-3 px-4 font-mono font-bold text-emerald-600 dark:text-emerald-400">{row.sla}</td>
                              <td className="py-3 px-4 text-slate-600 dark:text-slate-400">
                                <div>{row.dependency}</div>
                                <div className="text-[10px] font-mono text-amber-600 dark:text-amber-400">
                                  {row.openCrossMda} cross-MDA cases
                                </div>
                              </td>
                              <td className="py-3 px-4 text-right">
                                <div className="inline-flex items-center gap-1.5 flex-wrap justify-end">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      if (isMinisterReadOnly) {
                                        logAudit(
                                          'minister_policy_advisory_flag',
                                          row.unit,
                                          `Cabinet Minister flagged ${row.unit} to ${activeMinistry.permSecretary} for District/Urban Inspection.`,
                                          currentCountry
                                        );
                                        toast(`[READ-ONLY MINISTER VIEW] Policy note sent to PS (${activeMinistry.permSecretary}) for ${row.unit}.`, 'amber');
                                        return;
                                      }
                                      setDispatchedInspections((prev) => ({ ...prev, [row.unit]: true }));
                                      logAudit(
                                        'molg_inspection_dispatched',
                                        row.unit,
                                        `Local Gov District/Urban Inspection team dispatched to ${row.unit} (${row.officer}) by ${activeMinistry.permSecretary}.`,
                                        currentCountry
                                      );
                                      toast(`MoLG Inspection team dispatched to ${row.unit}.`, 'emerald');
                                    }}
                                    className={`text-[10.5px] font-mono font-semibold px-2.5 py-1 rounded-lg cursor-pointer ${
                                      isMinisterReadOnly
                                        ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30'
                                        : isDispatched
                                        ? 'bg-emerald-700 text-white'
                                        : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                                    }`}
                                  >
                                    {isMinisterReadOnly
                                      ? 'View-Only · Flag PS'
                                      : isDispatched
                                      ? 'Inspection En Route'
                                      : 'Dispatch Inspection'}
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() => {
                                      logAudit(
                                        'molg_opm_cross_mda_escalation',
                                        row.unit,
                                        `${activeMinistry.permSecretary} (${activeMinistry.shortTitle}) escalated ${row.dependency} bottleneck in ${row.unit} bilaterally to ${gov.superadminTitle} (${gov.superadminHolder}).`,
                                        currentCountry
                                      );
                                      toast(`Cross-MDA escalation logged to ${gov.superadminTitle} (${gov.superadminHolder}) for ${row.unit}.`, 'amber');
                                    }}
                                    className="text-[10.5px] font-mono font-semibold px-2.5 py-1 rounded-lg bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] hover:border-amber-500 text-slate-800 dark:text-slate-200 cursor-pointer"
                                  >
                                    Escalate Cross-MDA → {gov.superadminMinistryShort}
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* SECTOR 7: CABINET DELIVERY / OPM (Strictly restricted to National Superadmin only) */}
            {!isPureLinePs && (activeMinistry.sector === 'CABINET_DELIVERY' || (activeMinistry.sector === 'GOVERNANCE' && activeMinistry.isSuperadmin)) && (
              <div className="space-y-4">
                <div className="p-4 bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                  <div className="space-y-0.5">
                    <strong className="text-sm font-bold text-slate-900 dark:text-white block">
                      Leader of Government Business &amp; Cabinet Delivery League Table
                    </strong>
                    <span className="text-slate-600 dark:text-slate-400">
                      The Office of the Prime Minister / Cabinet Secretariat monitors cross-ministry performance agreements and resolves delays between agencies with 48-hour directives.
                    </span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-[10.5px] font-mono font-semibold text-emerald-600 dark:text-emerald-400">
                      Cabinet Authority Active
                    </span>
                  </div>
                </div>

                <div className="bg-white dark:bg-[#161a22] rounded-xl border border-[#e3e6ea] dark:border-[#262b36] overflow-hidden">
                  <div className="p-4 border-b border-[#e3e6ea] dark:border-[#262b36] flex items-center justify-between">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                      Cabinet Delivery Rankings
                    </h3>
                    <span className="text-xs font-mono text-slate-500">Official Civil Service Rankings</span>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-[#f8f9fa] dark:bg-[#0e1116] text-[10px] font-mono uppercase text-slate-500 dark:text-slate-400 border-b border-[#e3e6ea] dark:border-[#262b36]">
                        <tr>
                          <th className="py-3 px-4">Rank</th>
                          <th className="py-3 px-4">Ministry &amp; Lead Officer</th>
                          <th className="py-3 px-4">Cabinet Delivery Index</th>
                          <th className="py-3 px-4">On-Time Rate</th>
                          <th className="py-3 px-4">Inter-Agency Collab</th>
                          <th className="py-3 px-4">Pending Inquiries</th>
                          <th className="py-3 px-4 text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#e3e6ea] dark:divide-[#262b36]">
                        {(activeMinistry.cabinetDelivery || []).map((c) => (
                          <tr key={c.ministryName} className="hover:bg-[#f8f9fa] dark:hover:bg-[#0e1116] transition-colors">
                            <td className="py-3 px-4 font-mono font-bold text-emerald-600 dark:text-emerald-400">
                              #{c.statutoryRank}
                            </td>
                            <td className="py-3 px-4 font-semibold text-slate-900 dark:text-white">
                              <div>{c.ministryName}</div>
                              <div className="text-[10px] font-mono text-slate-500 font-normal">{c.psName}</div>
                            </td>
                            <td className="py-3 px-4 font-mono font-bold text-emerald-600 dark:text-emerald-400">
                              {c.deliveryIndex}%
                            </td>
                            <td className="py-3 px-4 font-mono">{c.slaAdherence}%</td>
                            <td className="py-3 px-4 font-mono">{c.interAgencySync}%</td>
                            <td className="py-3 px-4 font-mono font-semibold text-amber-600 dark:text-amber-400">
                              {c.pendingInquiries} open
                            </td>
                            <td className="py-3 px-4 text-right">
                              <button
                                onClick={() => toast(`Cabinet performance review scheduled for ${c.ministryName}.`, 'emerald')}
                                className="text-[10.5px] font-mono font-semibold px-2.5 py-1 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 cursor-pointer"
                              >
                                Summon Review
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 2A: CABINET DELIVERY LEAGUE TABLE (OPM National Superadmin Only) */}
        {activeTab === 'cabinet_league' && showCabinetLeagueTab && (
          <div className="space-y-4">
            <div className="bg-white dark:bg-[#161a22] rounded-xl border border-[#e3e6ea] dark:border-[#262b36] p-4 sm:p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                    National Inter-Ministerial League Table ({COUNTRIES[currentCountry]?.name || currentCountry})
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                    Combined issue resolution performance, on-time response rates, and cross-agency coordination.
                  </p>
                </div>
                <button
                  onClick={() => toast(`Ministry rankings exported for Cabinet meeting.`, 'emerald')}
                  className="text-xs font-mono font-semibold px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg flex items-center gap-1.5 self-start cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export Rankings</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {lineMinistries.map((m, idx) => (
                  <div
                    key={m.id}
                    className={`p-4 rounded-xl border space-y-3 transition-all ${
                      m.id === activeMinistry.id
                        ? 'bg-white dark:bg-[#161a22] border-emerald-500/60'
                        : 'bg-[#f8f9fa] dark:bg-[#0e1116] border-[#e3e6ea] dark:border-[#262b36]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="space-y-0.5">
                        <span className="text-[10px] font-mono font-semibold text-emerald-600 dark:text-emerald-400">
                          RANK #{idx + 1}
                        </span>
                        <h4 className="text-sm font-bold text-slate-900 dark:text-white leading-tight">
                          {m.shortTitle}
                        </h4>
                        <div className="text-[10px] font-mono text-slate-500 leading-snug break-words">{m.permSecretary}</div>
                      </div>
                      <div className="text-right">
                        <div className="text-base font-bold font-mono text-emerald-600 dark:text-emerald-400">
                          {m.cabinetDeliveryIndex}%
                        </div>
                        <div className="text-[9.5px] font-mono text-slate-500">Delivery Index</div>
                      </div>
                    </div>

                    <div className="p-2 bg-white dark:bg-[#161a22] rounded-lg border border-[#e3e6ea] dark:border-[#262b36] grid grid-cols-3 gap-1 text-center text-xs">
                      <div>
                        <div className="text-[9.5px] font-mono text-slate-500">On-Time</div>
                        <div className="font-mono font-bold">{m.slaScore}</div>
                      </div>
                      <div>
                        <div className="text-[9.5px] font-mono text-slate-500">Speed</div>
                        <div className="font-mono font-bold">{m.macroSpeedHours}h</div>
                      </div>
                      <div>
                        <div className="text-[9.5px] font-mono text-slate-500">Sync</div>
                        <div className="font-mono font-bold text-emerald-600 dark:text-emerald-400">{m.interAgencyCollabScore}</div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <span className="text-[10px] font-mono text-slate-500">{m.activeCases} active cases</span>
                      {m.id === activeMinistry.id ? (
                        <span className="text-[10px] font-mono font-semibold px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20">
                          Active Ministry
                        </span>
                      ) : (
                        <button
                          onClick={() => {
                            setReferralTargetMinistry(m.id);
                            setReferralModalOpen(true);
                          }}
                          className="text-[10.5px] font-mono font-semibold px-2.5 py-1 rounded-lg bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] text-slate-700 dark:text-slate-300 hover:border-amber-500 cursor-pointer"
                          title="Cross-ministry access is restricted. Send a 48h referral instead."
                        >
                          48h Referral →
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2B: SUPERVISED AGENCIES & UNITS (Scoped Strictly to Active Ministry) */}
        {activeTab === 'supervised_units' && (
          <div className="space-y-4">
            <div className="bg-white dark:bg-[#161a22] rounded-xl border border-[#e3e6ea] dark:border-[#262b36] p-4 sm:p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                    {activeMinistry.title} — Supervised Agencies &amp; Statutory Units
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                    Public entities, authorities, and service desks operating under {activeMinistry.shortTitle} Vote supervision. Cross-ministry cases require a formal 48h bilateral referral.
                  </p>
                </div>
                <button
                  onClick={() => setReferralModalOpen(true)}
                  className="text-xs font-mono font-semibold px-3.5 py-1.5 bg-amber-500/10 border border-amber-500/30 text-amber-700 dark:text-amber-300 rounded-lg flex items-center gap-1.5 self-start cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>48h Inter-Ministry Referral</span>
                </button>
              </div>

              {scopedMinistryDepts.length === 0 ? (
                <div className="p-4 rounded-xl bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] text-xs font-mono text-slate-500">
                  All policy, inspection, and accounting functions are managed directly through {activeMinistry.title} headquarters directorates.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {scopedMinistryDepts.map((dept) => (
                    <div
                      key={dept.id}
                      className="p-4 rounded-xl border border-[#e3e6ea] dark:border-[#262b36] bg-[#f8f9fa] dark:bg-[#0e1116] flex flex-col justify-between gap-3"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[10px] font-mono font-bold uppercase text-emerald-600 dark:text-emerald-400">
                            {activeMinistry.shortTitle} Statutory Unit
                          </span>
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-700 dark:text-emerald-400">
                            Active
                          </span>
                        </div>
                        <h4 className="text-sm font-bold text-slate-900 dark:text-white">{dept.name}</h4>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">{dept.full}</p>
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-[#e3e6ea] dark:border-[#262b36]">
                        <span className="text-[10px] font-mono text-slate-500">{dept.head_title || 'Accounting Officer'}</span>
                        <button
                          type="button"
                          onClick={() => {
                            setActiveDept(dept.id);
                            setActiveDeptCountry(currentCountry);
                            go('dept_wall');
                          }}
                          className="text-[10.5px] font-mono font-semibold px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer"
                        >
                          Inspect Public Wall →
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: MINISTERIAL CIRCULARS / POLICY ADVISORIES */}
        {activeTab === 'circulars' && (
          <div className="space-y-4">
            <div className="bg-white dark:bg-[#161a22] rounded-xl border border-[#e3e6ea] dark:border-[#262b36] p-4 sm:p-5 space-y-4">
              <div>
                <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                  {isMinisterReadOnly
                    ? `Send Ministerial Policy Note to Permanent Secretary — ${activeMinistry.title}`
                    : `Send Official Ministry Directive — ${activeMinistry.title}`}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                  {isMinisterReadOnly
                    ? `As Cabinet Minister / Political Head, send a formal Policy Note to ${activeMinistry.permSecretary} (Lead Officer) for official action.`
                    : `Official directives issued by the Permanent Secretary are delivered directly to all directors, district department heads, and field staff.`}
                </p>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  logAudit(
                    isMinisterReadOnly ? 'minister_policy_advisory_issued' : 'ministerial_circular_issued',
                    activeMinistry.shortTitle,
                    isMinisterReadOnly
                      ? `Cabinet Minister Policy Advisory submitted to ${activeMinistry.permSecretary} (${activeMinistry.shortTitle})`
                      : `Ministerial circular broadcast to all ${activeMinistry.shortTitle} departmental heads by ${activeMinistry.permSecretary}`,
                    currentCountry
                  );
                  toast(
                    isMinisterReadOnly
                      ? `Policy note delivered to ${activeMinistry.permSecretary} (Lead Officer)!`
                      : `Official directive sent to all ${activeMinistry.shortTitle} officers!`,
                    'emerald'
                  );
                }}
                className="space-y-3"
              >
                <div>
                  <label className="text-[10.5px] font-mono uppercase tracking-wider font-semibold text-slate-600 dark:text-slate-300 block mb-1">
                    {isMinisterReadOnly ? 'Policy Note Subject' : 'Directive Subject / Reference'}
                  </label>
                  <input
                    type="text"
                    required
                    placeholder={`e.g. MINISTRY DIRECTIVE NO. 04 OF 2026 — 48H RESPONSE TARGET ON ${activeMinistry.shortTitle.toUpperCase()} WORKS`}
                    className="w-full bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] rounded-lg px-3.5 py-2 text-xs font-mono text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="text-[10.5px] font-mono uppercase tracking-wider font-semibold text-slate-600 dark:text-slate-300 block mb-1">
                    Directive Details
                  </label>
                  <textarea
                    rows={4}
                    required
                    placeholder="Enter the policy instructions or official guidance..."
                    className="w-full bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] rounded-lg p-3.5 text-xs leading-relaxed text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div className="flex items-center justify-between pt-2">
                  <span className="text-[11px] font-mono text-slate-500">
                    Signed &amp; Authorized by:{' '}
                    <strong className="text-slate-900 dark:text-white">
                      {isMinisterReadOnly ? user?.name || 'Hon. Cabinet Minister' : activeMinistry.permSecretary}
                    </strong>
                  </span>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-mono font-semibold rounded-lg text-xs flex items-center gap-1.5 cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>
                      {isMinisterReadOnly ? 'Send Policy Note to PS' : 'Send Ministry Directive'}
                    </span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>

      {/* REFERRAL TO SISTER MINISTRY MODAL */}
      {referralModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#161a22] rounded-xl border border-[#e3e6ea] dark:border-[#262b36] max-w-lg w-full p-5 sm:p-6 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-[10px] font-mono font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                  Inter-Ministry Link
                </span>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  48-Hour Cross-Ministry Inquiry
                </h3>
              </div>
              <button
                onClick={() => setReferralModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Sends an official cross-ministry inquiry from <strong>{activeMinistry.title}</strong> to a sister ministry with an automatic 48-hour response timer.
            </p>

            <form onSubmit={handleInterMinisterialReferral} className="space-y-3.5">
              <div>
                <label className="text-[10.5px] font-mono uppercase tracking-wider font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  Destination Ministry
                </label>
                <SearchableSelect
                  ariaLabel="Destination Ministry"
                  placeholder="Select Sister Ministry..."
                  searchPlaceholder="Search ministry or Permanent Secretary..."
                  value={referralTargetMinistry}
                  onChange={setReferralTargetMinistry}
                  triggerClassName="bg-[#f8f9fa] dark:bg-[#0e1116] rounded-lg px-3 py-2 font-mono"
                  options={lineMinistries
                    .filter((m) => m.id !== activeMinistry.id)
                    .map((m) => ({
                      value: m.id,
                      label: m.title,
                      sublabel: m.permSecretary,
                      keywords: `${m.title} ${m.permSecretary} ${m.id}`,
                    }))}
                />
              </div>

              <div>
                <label className="text-[10.5px] font-mono uppercase tracking-wider font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  Subject &amp; Reason
                </label>
                <input
                  type="text"
                  value={referralSubject}
                  onChange={(e) => setReferralSubject(e.target.value)}
                  placeholder={`e.g. Drainage overflow affecting public water supply in ${gov.sampleJurisdictions[0] || countryMeta.name}`}
                  required
                  className="w-full bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] rounded-lg px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setReferralModalOpen(false)}
                  className="px-3.5 py-1.5 text-xs font-mono font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-mono font-semibold text-xs rounded-lg cursor-pointer"
                >
                  Send Referral
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
