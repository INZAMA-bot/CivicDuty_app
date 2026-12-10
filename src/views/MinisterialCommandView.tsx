import React, { useState, useMemo, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { ViewType, MinisterialDirective, CountryCode } from '../types';
import { getCountryGovernanceSchema } from '../data/countryGovernance';
import { getPsMinistryInfo } from '../utils/helpers';
import { TERRITORY } from '../data/countries';
import { SearchableSelect } from '../components/SearchableSelect';
import {
  ShieldAlert,
  ShieldCheck,
  Building2,
  Users,
  Search,
  Filter,
  ArrowUpRight,
  ChevronRight,
  FileText,
  AlertTriangle,
  Lock,
  Unlock,
  CheckCircle2,
  Clock,
  Award,
  Zap,
  Radio,
  FileCheck2,
  Send,
  Eye,
  RefreshCw,
  ExternalLink,
  Info,
  Scale,
  Briefcase,
  Layers,
  MapPin,
  History,
  Download,
} from 'lucide-react';
import { downloadForensicAuditPdf } from '../services/forensicPdfService';

export const MinisterialCommandView: React.FC = () => {
  const {
    user,
    selectedCountry,
    go,
    toast,
    logAudit,
    ministerialDirectives,
    issueMinisterialDirective,
    enrolledSectorMinisters,
    officialQueries,
    directLoginWithGovCode,
  } = useApp();

  const activeCountry = (user?.country || selectedCountry || 'UG') as CountryCode;
  const isUg = activeCountry === 'UG';
  const gov = useMemo(() => getCountryGovernanceSchema(activeCountry), [activeCountry]);

  const psInfo = useMemo(() => getPsMinistryInfo(user), [user]);
  const isStrictLineMinister = Boolean(
    psInfo.ministryId && !psInfo.isMoLG && !psInfo.isNationalSuperadmin
  );

  // In Uganda, Cabinet & State Ministers (Hon. Balaam Barugahara & Hon. Justine Nameere) oversee the MoLG portfolio (Vote 011),
  // executing through PS MoLG (Ben Kumumanya) on local government units while escalating cross-MDA cases to PS OPM (Dunstan Balaba, Vote 003).
  const portfolioMinistry = isStrictLineMinister
    ? psInfo.ministryName
    : isUg
    ? 'Ministry of Local Government (MoLG)'
    : gov.superadminMinistry;
  const portfolioMinistryShort = isStrictLineMinister
    ? psInfo.shortTitle
    : isUg
    ? 'MoLG'
    : gov.superadminMinistryShort;
  const portfolioVoteLabel = isStrictLineMinister
    ? 'Sector Vote'
    : isUg
    ? 'Vote 011'
    : gov.superadminVoteLabel;
  const portfolioPsTitle = isStrictLineMinister
    ? psInfo.officerTitle
    : isUg
    ? 'Permanent Secretary, Ministry of Local Government (PS MoLG)'
    : gov.superadminTitle;
  const portfolioPsHolder = isUg && !isStrictLineMinister ? 'Ben Kumumanya' : gov.superadminHolder;
  const portfolioCabinetMinister = isStrictLineMinister
    ? user?.officer_name || user?.name || `Hon. Cabinet Minister (${psInfo.shortTitle})`
    : isUg
    ? 'Hon. Balaam Barugahara Ateenyi'
    : gov.cabinetMinisterName;
  const portfolioStateMinister = isUg ? 'Hon. Justine Nameere' : gov.stateMinisterName;
  const portfolioConstitutionalBasis = isUg
    ? 'Article 174 & Local Governments Act Cap. 243'
    : gov.constitutionalAuthority;

  // Active Minister Profile selection
  const isStateMinDefault =
    Boolean(user?.officer_name?.includes('Nameere')) ||
    user?.deskCode?.includes('STATE-MIN') ||
    user?.scope === 'STATE-MIN';
  const [selectedMinister, setSelectedMinister] = useState<'cabinet' | 'state'>(
    isStateMinDefault ? 'state' : 'cabinet'
  );

  const [activeTab, setActiveTab] = useState<'taskforce' | 'directives' | 'cabinet_roster' | 'whistleblower' | 'constitution'>('taskforce');

  // Fast taskforce dispatch form
  const [targetDistrict, setTargetDistrict] = useState(
    gov.sampleJurisdictions[0] || `${gov.countryName} Capital Authority`
  );
  const [directiveCategory, setDirectiveCategory] = useState<MinisterialDirective['directiveType']>('anti_extortion_taskforce');
  const [directiveSubject, setDirectiveSubject] = useState('');
  const [instructions, setInstructions] = useState('');
  const [psRequirement, setPsRequirement] = useState(
    isUg
      ? 'Freeze unauthorized municipal sub-account and demand financial books within 48 hours.'
      : `Freeze unauthorized ${gov.tier3UnitLabel.toLowerCase()} sub-account under ${gov.fiscalAct} and demand financial books within 48 hours.`
  );
  const [iggRequirement, setIggRequirement] = useState(
    isUg
      ? 'Issue formal summons to ringleaders and interdict implicated Town Agents.'
      : `Issue formal summons via ${gov.ombudsman.shortName} and suspend implicated ${gov.tier1Short} officers.`
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    setTargetDistrict(gov.sampleJurisdictions[0] || `${gov.countryName} Capital Authority`);
    setPsRequirement(
      isUg
        ? 'Freeze unauthorized municipal sub-account and demand financial books within 48 hours.'
        : `Freeze unauthorized ${gov.tier3UnitLabel.toLowerCase()} sub-account under ${gov.fiscalAct} and demand financial books within 48 hours.`
    );
    setIggRequirement(
      isUg
        ? 'Issue formal summons to ringleaders and interdict implicated Town Agents.'
        : `Issue formal summons via ${gov.ombudsman.shortName} and suspend implicated ${gov.tier1Short} officers.`
    );
  }, [activeCountry, isUg, gov]);

  // Search and filter for directives
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<string>('all');

  // Guardrail modal
  const [guardrailModalOpen, setGuardrailModalOpen] = useState(false);
  const [guardrailActionName, setGuardrailActionName] = useState('');

  const cabinetDeskCode = isUg
    ? 'UG-MOLG-CABINET-MIN'
    : `${gov.codePrefix}-${gov.superadminDeptId.toUpperCase()}-CABINET-MIN`;
  const stateDeskCode = isUg
    ? 'UG-MOLG-STATE-MIN'
    : `${gov.codePrefix}-${gov.superadminDeptId.toUpperCase()}-STATE-MIN`;

  const ministerInfo = useMemo(() => {
    if (selectedMinister === 'cabinet') {
      return {
        name: portfolioCabinetMinister,
        title: `Cabinet Minister — ${portfolioMinistry}`,
        code: cabinetDeskCode,
        mandateType: 'cabinet_minister_policy' as const,
        term: isUg ? '26 May 2026 – Present (Cabinet Reshuffle)' : `Active Executive Mandate (${gov.countryName})`,
        roleLabel: 'Apex Political Command & Anti-Corruption Oversight',
        mandateSummary: isUg
          ? 'Fearless eradication of extortion cartels across all 146 districts & 10 cities (+ KCCA), illegal market stall fees, and unauthorized boda-boda levies. Routes administrative enforcement through PS MoLG (Vote 011) and escalates cross-MDA bottlenecks to PS OPM (Vote 003).'
          : `Executive policy oversight eliminating illegal levies and extortion across all ${gov.tier3Plural.toLowerCase()} and ${gov.tier1Plural.toLowerCase()} in ${gov.countryName}. Direct coordination with Frontline Scouts and Cabinet.`,
        badgeColor: 'bg-emerald-600 text-white',
        borderTheme: 'border-emerald-500/50',
      };
    } else {
      return {
        name: portfolioStateMinister,
        title: `Minister of State / Deputy Minister — ${portfolioMinistry}`,
        code: stateDeskCode,
        mandateType: 'state_minister_grassroots' as const,
        term: isUg ? '26 May 2026 – Present (Cabinet Reshuffle)' : `Active Executive Mandate (${gov.countryName})`,
        roleLabel: `Grassroots Vigilance & ${gov.fiscalProgramName} Integrity Ombudsman`,
        mandateSummary: isUg
          ? 'Unannounced spot-checks on Sub-County Town Agents, Parish Chiefs, and PDM Sacco disbursement books to catch ghost beneficiaries, extortion rings, and stolen youth seed capital.'
          : `Unannounced spot-checks on ${gov.tier2Plural}, ${gov.tier1Plural}, and ${gov.fiscalProgramName} disbursement ledgers across ${gov.countryName} to eliminate ghost beneficiaries and extortion rings.`,
        badgeColor: 'bg-purple-600 text-white',
        borderTheme: 'border-purple-500/50',
      };
    }
  }, [selectedMinister, gov, isUg, cabinetDeskCode, stateDeskCode, portfolioCabinetMinister, portfolioStateMinister, portfolioMinistry]);

  const handleDispatchDirective = (e: React.FormEvent) => {
    e.preventDefault();
    if (!directiveSubject.trim()) {
      toast('Please provide a subject for the Ministerial Directive', 'amber');
      return;
    }
    setIsSubmitting(true);
    setTimeout(() => {
      issueMinisterialDirective({
        ministerName: ministerInfo.name,
        ministerTitle: ministerInfo.title,
        ministerDeskCode: ministerInfo.code,
        mandateType: ministerInfo.mandateType,
        subject: directiveSubject,
        directiveType: directiveCategory,
        targetScope: 'district',
        targetJurisdiction: targetDistrict,
        statutoryBasis: gov.cabinetMandateCitation,
        executiveInstructions:
          instructions || `Immediate field inspection and political inquiry into reported irregularities in ${targetDistrict}.`,
        psActionRequired: psRequirement,
        iggActionRequired: iggRequirement,
      });

      setDirectiveSubject('');
      setInstructions('');
      setIsSubmitting(false);
      setActiveTab('directives');
    }, 400);
  };

  const filteredDirectives = useMemo(() => {
    return ministerialDirectives.filter((d) => {
      const matchSearch =
        d.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
        d.targetJurisdiction.toLowerCase().includes(searchQuery.toLowerCase()) ||
        d.directiveRef.toLowerCase().includes(searchQuery.toLowerCase()) ||
        d.ministerName.toLowerCase().includes(searchQuery.toLowerCase());
      const matchType = filterType === 'all' || d.directiveType === filterType;
      return matchSearch && matchType;
    });
  }, [ministerialDirectives, searchQuery, filterType]);

  const triggerConstitutionalGuardrail = (actionName: string) => {
    setGuardrailActionName(actionName);
    setGuardrailModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-[#f8f9fa] dark:bg-[#0e1116] text-slate-900 dark:text-slate-100 p-3 sm:p-6 space-y-6">
      {/* Top Ministerial Ribbon */}
      <div className="bg-gradient-to-r from-emerald-950 via-slate-900 to-[#12161f] text-white p-5 sm:p-7 rounded-3xl border border-emerald-500/30 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2.5 flex-wrap">
              <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-black uppercase tracking-wider border border-emerald-500/40 flex items-center gap-1.5">
                <Scale className="w-3.5 h-3.5 text-emerald-400" />
                Ministerial Leadership Desk · {gov.countryName}
              </span>
              <span className="text-xs font-mono text-emerald-300/80 bg-slate-900/60 px-2.5 py-0.5 rounded-md border border-slate-700">
                {gov.constitutionalAuthority}
              </span>
              {isUg && (
                <span className="text-xs font-mono text-amber-300/90 bg-amber-950/40 px-2.5 py-0.5 rounded-md border border-amber-600/30">
                  May 26, 2026 Cabinet Reshuffle Mandate
                </span>
              )}
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white flex items-center gap-2">
              <span>Cabinet Minister &amp; Anti-Corruption Oversight</span>
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-3xl leading-relaxed">
              Executive policy desk of the {portfolioMinistry}. Set policy, deploy rapid anti-extortion taskforces, protect {gov.fiscalProgramName} funds, and send official directives directly to {portfolioPsTitle}{isUg ? `, ${gov.superadminTitle} (Cross-MDA M&E),` : ''} and {gov.ombudsman.name}.
            </p>
          </div>

          {/* Quick Desk Navigation */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
            {isStrictLineMinister ? (
              <button
                onClick={() => go('ps_executive_desk')}
                className="inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-900/70 hover:bg-emerald-800/80 text-emerald-100 text-xs font-bold border border-emerald-600/50 transition-colors shadow-sm cursor-pointer"
                title={`View ${portfolioMinistryShort} Executive Desk`}
              >
                <Building2 className="w-4 h-4 text-emerald-300" />
                <span>{portfolioMinistryShort} Desk</span>
              </button>
            ) : (
              <>
                {isUg && (
                  <button
                    onClick={() => go('ps_molg_rollout')}
                    className="inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-900/70 hover:bg-emerald-800/80 text-emerald-100 text-xs font-bold border border-emerald-600/50 transition-colors shadow-sm cursor-pointer"
                    title="View MoLG Local Government Command (Vote 011)"
                  >
                    <Building2 className="w-4 h-4 text-emerald-300" />
                    <span>{portfolioMinistryShort} Desk ({portfolioVoteLabel})</span>
                  </button>
                )}
                <button
                  onClick={() => go('opm_command')}
                  className="inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold border border-slate-600 transition-colors shadow-sm cursor-pointer"
                  title="View OPM National Superadmin & Cross-MDA M&E Console"
                >
                  <Building2 className="w-4 h-4 text-emerald-400" />
                  <span>{gov.superadminMinistryShort} Superadmin ({gov.superadminVoteLabel})</span>
                </button>
              </>
            )}
            <button
              onClick={() => go('gov_audit')}
              className="inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl bg-rose-950/60 hover:bg-rose-900/60 text-rose-200 text-xs font-bold border border-rose-800/60 transition-colors shadow-sm"
              title={`Open ${gov.ombudsman.name} Portal`}
            >
              <ShieldAlert className="w-4 h-4 text-rose-400" />
              <span>{gov.ombudsman.shortName} Portal ({gov.ombudsman.headName})</span>
            </button>
          </div>
        </div>

        {/* Active Minister Selection Bar */}
        <div className="mt-6 pt-5 border-t border-slate-800/80 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Active Minister:</span>
            <button
              onClick={() => {
                setSelectedMinister('cabinet');
                if (isUg) directLoginWithGovCode('UG-MOLG-CABINET-MIN');
              }}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-black transition-all flex items-center gap-2 ${
                selectedMinister === 'cabinet'
                  ? 'bg-emerald-600 text-white shadow-md ring-2 ring-emerald-400/50'
                  : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700 border border-slate-700'
              }`}
            >
              <div className="w-2 h-2 rounded-full bg-emerald-300" />
              <span>{portfolioCabinetMinister} (Cabinet Minister)</span>
            </button>

            <button
              onClick={() => {
                setSelectedMinister('state');
                if (isUg) directLoginWithGovCode('UG-MOLG-STATE-MIN');
              }}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-black transition-all flex items-center gap-2 ${
                selectedMinister === 'state'
                  ? 'bg-purple-600 text-white shadow-md ring-2 ring-purple-400/50'
                  : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700 border border-slate-700'
              }`}
            >
              <div className="w-2 h-2 rounded-full bg-purple-300" />
              <span>{portfolioStateMinister} ({isUg ? 'State Minister' : 'Deputy Minister'})</span>
            </button>
          </div>

          <div className="flex items-center gap-2 text-xs font-mono text-emerald-400/90">
            <span>Access Code:</span>
            <code className="bg-black/60 px-2 py-0.5 rounded border border-emerald-500/30 font-bold">
              {ministerInfo.code}
            </code>
          </div>
        </div>
      </div>

      {/* Clear Roles & Guardrails Bar */}
      <div className="bg-amber-50 dark:bg-amber-950/25 border border-amber-500/40 p-4 rounded-xl text-xs space-y-2 text-amber-900 dark:text-amber-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 font-black text-amber-800 dark:text-amber-300 text-sm">
            <Scale className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
            <span>Clear Roles &amp; Guardrails ({gov.cabinetMandateCitation})</span>
          </div>
          <button
            onClick={() => setActiveTab('constitution')}
            className="text-[11px] font-bold underline hover:text-amber-600 dark:hover:text-amber-100"
          >
            Review Responsibilities Matrix &rarr;
          </button>
        </div>
        <p className="leading-relaxed text-slate-700 dark:text-slate-300">
          <strong>Ministers hold Policy &amp; Oversight Authority</strong>: Setting policy, defending budgets in Parliament, dispatching anti-extortion taskforces, and issuing formal ministerial directives.
          <strong> {portfolioPsTitle} holds Financial &amp; Administrative Authority</strong>: Sole signatory for {portfolioVoteLabel} payment approvals, fund releases, contract approvals, and local government disciplinary actions under {gov.fiscalAct}.{isUg ? ` Cross-MDA and central utility escalations route upward to ${gov.superadminTitle} (${gov.superadminVoteLabel}).` : ''}
          Directives issued from this desk automatically go to the {portfolioMinistryShort} Lead Officer{isUg ? `, ${gov.superadminMinistryShort} National M&E,` : ''} and {gov.ombudsman.shortName} queues.
        </p>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 overflow-x-auto pb-1">
        {[
          { id: 'taskforce', label: 'Anti-Extortion & Taskforces', icon: Zap, count: 0 },
          { id: 'directives', label: 'Ministerial Directives Log', icon: FileText, count: ministerialDirectives.length },
          { id: 'cabinet_roster', label: 'Cabinet Ministers Roster', icon: Users, count: enrolledSectorMinisters.length },
          { id: 'whistleblower', label: 'Grassroots Whistleblower Reports', icon: Radio, count: officialQueries.length },
          { id: 'constitution', label: 'Roles Matrix', icon: Scale, count: 0 },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-3.5 py-2 rounded-t-xl text-xs font-bold transition-all flex items-center gap-2 shrink-0 cursor-pointer ${
                isActive
                  ? 'bg-white dark:bg-[#161a22] text-emerald-600 dark:text-emerald-400 border-t-2 border-emerald-500 shadow-sm'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
              {tab.count > 0 && (
                <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-mono">
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* TAB 1: ANTI-EXTORTION & FIELD TASKFORCES DISPATCH */}
      {activeTab === 'taskforce' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Dispatch Form */}
          <div className="lg:col-span-2 bg-white dark:bg-[#161a22] rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <div className="border-b border-slate-200 dark:border-slate-800 pb-3">
              <span className="text-[10px] font-mono uppercase tracking-wider text-emerald-600 dark:text-emerald-400 font-bold">
                Ministerial Executive Action
              </span>
              <h2 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
                <span>Issue Ministerial Directive</span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Issues an official directive with a tamper-proof audit record and sends follow-ups directly to {portfolioPsTitle} (Administrative){isUg ? `, ${gov.superadminTitle} (Cross-MDA M&E),` : ''} and {gov.ombudsman.shortName} (Independent Oversight).
              </p>
            </div>

            <form onSubmit={handleDispatchDirective} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Promulgating Minister
                  </label>
                  <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700 text-xs font-bold flex items-center justify-between">
                    <span>{ministerInfo.name}</span>
                    <span className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400">{ministerInfo.code}</span>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Target {gov.tier3UnitLabel} / Jurisdiction
                  </label>
                  <SearchableSelect
                    value={targetDistrict}
                    onChange={(val) => setTargetDistrict(val)}
                    placeholder={`Select ${gov.tier3UnitLabel}...`}
                    searchPlaceholder={`Search all ${gov.tier3Plural.toLowerCase()}...`}
                    allowCustom
                    customLabelPrefix="Target custom jurisdiction:"
                    options={Array.from(
                      new Set([
                        ...(TERRITORY[activeCountry] || []).map((d) => d.name),
                        ...gov.sampleJurisdictions,
                      ])
                    ).map((jur) => {
                      const matchedNode = (TERRITORY[activeCountry] || []).find((d) => d.name === jur);
                      return {
                        value: jur,
                        label: jur,
                        sublabel: matchedNode?.region || undefined,
                      };
                    })}
                    triggerClassName="!rounded-xl !p-2.5 !bg-slate-50 dark:!bg-slate-900/60"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Directive Type &amp; Priority
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {[
                    { id: 'anti_extortion_taskforce', label: 'Anti-Extortion Taskforce' },
                    { id: 'surprise_field_audit', label: 'Surprise Field Inspection' },
                    { id: 'pdm_ringfence', label: `${gov.fiscalProgramName} Ringfencing` },
                    { id: 'policy_circular', label: 'Ministerial Policy Circular' },
                    { id: 'public_hearing', label: isUg ? 'Boda / Market Hearing' : 'Transit / Market Hearing' },
                  ].map((t) => (
                    <button
                      type="button"
                      key={t.id}
                      onClick={() => setDirectiveCategory(t.id as any)}
                      className={`p-2 rounded-xl text-xs font-bold text-left transition-all border ${
                        directiveCategory === t.id
                          ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500 text-emerald-800 dark:text-emerald-300 ring-1 ring-emerald-500'
                          : 'bg-slate-50 dark:bg-slate-900/60 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Directive Subject / Focus Area
                </label>
                <input
                  type="text"
                  value={directiveSubject}
                  onChange={(e) => setDirectiveSubject(e.target.value)}
                  placeholder={`e.g. Immediate Dismantling of Unofficial ${isUg ? 'Boda-Boda Stage' : 'Municipal Transport'} Taxing Syndicates`}
                  className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-slate-100 font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Instructions to Field Scouts &amp; Municipal Staff
                </label>
                <textarea
                  value={instructions}
                  onChange={(e) => setInstructions(e.target.value)}
                  rows={2}
                  placeholder={`Provide clear steps for taskforce officers or ${gov.tier1Short.toLowerCase()} monitors...`}
                  className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-slate-100 font-medium"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 p-3 rounded-xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800">
                <div>
                  <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800 dark:text-slate-200 mb-1">
                    <Building2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Action Required by {portfolioMinistryShort} ({portfolioVoteLabel})</span>
                  </div>
                  <input
                    type="text"
                    value={psRequirement}
                    onChange={(e) => setPsRequirement(e.target.value)}
                    className="w-full p-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[11px] text-slate-900 dark:text-slate-100"
                  />
                  <span className="text-[10px] text-slate-500">Sent to {portfolioPsHolder}{isUg ? ` (with copy to ${gov.superadminHolder} · ${gov.superadminMinistryShort})` : ''}</span>
                </div>

                <div>
                  <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800 dark:text-slate-200 mb-1">
                    <ShieldAlert className="w-3.5 h-3.5 text-rose-600" />
                    <span>Escalation Notice to {gov.ombudsman.shortName}</span>
                  </div>
                  <input
                    type="text"
                    value={iggRequirement}
                    onChange={(e) => setIggRequirement(e.target.value)}
                    className="w-full p-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[11px] text-slate-900 dark:text-slate-100"
                  />
                  <span className="text-[10px] text-slate-500">Sent to {gov.ombudsman.headName}</span>
                </div>
              </div>

              <div className="pt-2 flex items-center justify-between">
                <div className="text-[11px] text-slate-500 flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Records Tamper-Proof Verification Seal</span>
                </div>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-2 transition-all shadow-md cursor-pointer disabled:opacity-50"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{isSubmitting ? 'Promulgating...' : 'Dispatch Ministerial Directive'}</span>
                </button>
              </div>
            </form>
          </div>

          {/* Quick Actions & Constitutional Boundary Testing */}
          <div className="space-y-4">
            {/* Minister Profile Card */}
            <div className={`p-5 rounded-2xl bg-white dark:bg-[#161a22] border-2 ${ministerInfo.borderTheme} shadow-sm space-y-3`}>
              <div className="flex items-center justify-between">
                <span className={`px-2.5 py-0.5 rounded text-[10px] font-black uppercase tracking-wider ${ministerInfo.badgeColor}`}>
                  {ministerInfo.title.includes('Cabinet') ? 'Cabinet Minister' : 'Minister of State'}
                </span>
                <span className="text-[11px] font-mono text-slate-500">
                  {isUg ? (selectedMinister === 'cabinet' ? 'Art. 111' : 'Art. 117') : gov.countryCode}
                </span>
              </div>
              <h3 className="text-base font-black text-slate-900 dark:text-white">
                {ministerInfo.name}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {ministerInfo.mandateSummary}
              </p>
              <div className="pt-2 border-t border-slate-200 dark:border-slate-800 text-[11px] font-mono text-slate-500 flex items-center justify-between">
                <span>Desk Code:</span>
                <span className="font-bold text-slate-900 dark:text-white">{ministerInfo.code}</span>
              </div>
            </div>

            {/* Test Constitutional Boundary Guardrails */}
            <div className="p-4 rounded-2xl bg-slate-900 text-white space-y-3 border border-slate-800">
              <div className="flex items-center gap-2 text-xs font-bold text-amber-400">
                <Scale className="w-4 h-4" />
                <span>Test Role Guardrails</span>
              </div>
              <p className="text-[11.5px] text-slate-300 leading-relaxed">
                Under {gov.fiscalAct}, political ministers cannot sign payment approvals, release treasury funds, or hire and transfer civil service staff directly. Click below to test the guardrail:
              </p>

              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => triggerConstitutionalGuardrail(`Direct ${portfolioVoteLabel} Treasury Disbursement`)}
                  className="w-full text-left p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 flex items-center justify-between border border-slate-700 transition-colors"
                >
                  <span>Attempt {portfolioVoteLabel} Cash Release</span>
                  <Lock className="w-3.5 h-3.5 text-amber-400" />
                </button>
                <button
                  type="button"
                  onClick={() => triggerConstitutionalGuardrail(`Direct Appointment / Transfer of ${gov.tier3Short}`)}
                  className="w-full text-left p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 flex items-center justify-between border border-slate-700 transition-colors"
                >
                  <span>Attempt Civil Service {gov.tier3Short} Transfer</span>
                  <Lock className="w-3.5 h-3.5 text-amber-400" />
                </button>
              </div>
            </div>

            {/* Institutional Continuity Note */}
            {isUg ? (
              <div className="p-4 rounded-2xl bg-white dark:bg-[#161a22] border border-slate-200 dark:border-slate-800 text-xs space-y-2">
                <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider">
                  Institutional Continuity
                </span>
                <div className="font-bold text-slate-900 dark:text-white">
                  Hon. Raphael Magyezi Handover
                </div>
                <p className="text-slate-600 dark:text-slate-400 text-[11px] leading-relaxed">
                  Former Minister Raphael Magyezi served from Dec 2019 to May 2026. His directive that outgoing local council terms ended 12 May 2026 is preserved in the official archive. Hon. Balaam and Hon. Justine Nameere formally assumed office on 26 May 2026.
                </p>
              </div>
            ) : (
              <div className="p-4 rounded-2xl bg-white dark:bg-[#161a22] border border-slate-200 dark:border-slate-800 text-xs space-y-2">
                <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider">
                  Official Record Archive
                </span>
                <div className="font-bold text-slate-900 dark:text-white">
                  {gov.countryName} Administrative Separation Archive
                </div>
                <p className="text-slate-600 dark:text-slate-400 text-[11px] leading-relaxed">
                  All policy circulars issued by {portfolioCabinetMinister} and financial actions by {portfolioPsHolder} ({portfolioVoteLabel}) are permanently logged for {gov.ombudsman.shortName} review.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: MINISTERIAL DIRECTIVES LOG */}
      {activeTab === 'directives' && (
        <div className="bg-white dark:bg-[#161a22] rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-3">
            <div>
              <span className="text-[10px] font-mono uppercase tracking-wider text-emerald-600 dark:text-emerald-400 font-bold">
                Issued Directives Log
              </span>
              <h2 className="text-lg font-black text-slate-900 dark:text-white">
                Active Ministerial Directives ({filteredDirectives.length})
              </h2>
            </div>

            {/* Search and Filters */}
            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-400" />
                <input
                  type="text"
                  placeholder="Filter directives..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-8 pr-3 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-slate-100"
                />
              </div>

              <SearchableSelect
                ariaLabel="Filter directive type"
                searchPlaceholder="Search directive type..."
                value={filterType}
                onChange={setFilterType}
                className="min-w-[180px]"
                triggerClassName="p-1.5 rounded-xl bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700"
                options={[
                  { value: 'all', label: 'All Types' },
                  { value: 'anti_extortion_taskforce', label: 'Anti-Extortion' },
                  { value: 'surprise_field_audit', label: 'Field Audits' },
                  { value: 'pdm_ringfence', label: `${gov.fiscalProgramName} Ringfence` },
                ]}
              />
            </div>
          </div>

          <div className="space-y-3">
            {filteredDirectives.map((d) => (
              <div
                key={d.id}
                className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40 space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200/60 dark:border-slate-800/60 pb-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono text-xs font-black text-emerald-700 dark:text-emerald-400">
                      {d.directiveRef}
                    </span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200">
                      {d.targetJurisdiction}
                    </span>
                    <span className="text-[10px] font-mono text-slate-400">
                      {new Date(d.issuedAt).toLocaleDateString()}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                        d.status === 'in_execution'
                          ? 'bg-amber-500/20 text-amber-700 dark:text-amber-300 border border-amber-500/40'
                          : d.status === 'ps_acknowledged'
                          ? 'bg-blue-500/20 text-blue-700 dark:text-blue-300 border border-blue-500/40'
                          : 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-500/40'
                      }`}
                    >
                      {d.status.replace(/_/g, ' ')}
                    </span>

                    <button
                      type="button"
                      onClick={() => {
                        downloadForensicAuditPdf({
                          country: activeCountry,
                          district: activeCountry,
                          auditorCode: d.ministerDeskCode,
                          targetScope: d.targetJurisdiction,
                        });
                        toast(`Official PDF Report generated for ${d.directiveRef}`, 'emerald');
                      }}
                      className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-bold flex items-center gap-1 transition-colors"
                    >
                      <Download className="w-3 h-3" />
                      <span>PDF Report</span>
                    </button>
                  </div>
                </div>

                <div>
                  <h4 className="text-sm font-black text-slate-900 dark:text-white leading-snug">
                    {d.subject}
                  </h4>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                    <strong>Instructions:</strong> {d.executiveInstructions}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs pt-1">
                  <div className="p-2 rounded-lg bg-emerald-50/60 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800/40">
                    <span className="text-[10px] font-bold text-emerald-800 dark:text-emerald-300 block mb-0.5">
                      Action Required by {portfolioMinistryShort} Lead Officer:
                    </span>
                    <span className="text-slate-700 dark:text-slate-300 text-[11px]">{d.psActionRequired}</span>
                  </div>

                  <div className="p-2 rounded-lg bg-rose-50/60 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-800/40">
                    <span className="text-[10px] font-bold text-rose-800 dark:text-rose-300 block mb-0.5">
                      Escalation Notice to {gov.ombudsman.shortName}:
                    </span>
                    <span className="text-slate-700 dark:text-slate-300 text-[11px]">{d.iggActionRequired}</span>
                  </div>
                </div>

                {/* Submitted Milestone Compliance Reports */}
                {d.complianceReports && d.complianceReports.length > 0 && (
                  <div className="mt-2.5 p-3 rounded-xl bg-purple-500/10 dark:bg-purple-950/30 border border-purple-500/30 space-y-2">
                    <div className="flex items-center justify-between text-[10px] font-mono font-bold text-purple-900 dark:text-purple-300">
                      <span className="flex items-center gap-1.5 uppercase tracking-wider">
                        <FileCheck2 size={13} className="text-purple-600 dark:text-purple-400" />
                        <span>Milestone Compliance Log ({d.complianceReports.length})</span>
                      </span>
                      <span className="text-emerald-700 dark:text-emerald-400">
                        Two-Way Verification Active
                      </span>
                    </div>

                    <div className="space-y-2">
                      {d.complianceReports.map((report) => (
                        <div
                          key={report.id}
                          className="p-2.5 rounded-lg bg-white dark:bg-[#161a22] border border-slate-200 dark:border-slate-800 space-y-1 text-xs"
                        >
                          <div className="flex items-center justify-between flex-wrap gap-1 text-[10px] font-mono">
                            <span className="font-bold text-slate-900 dark:text-white">
                              {report.submittedBy} · {report.officerTitle} ({report.departmentOrDistrict})
                            </span>
                            <span
                              className={`px-2 py-0.2 rounded font-bold uppercase ${
                                report.status === 'compliant'
                                  ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300'
                                  : report.status === 'escalated_to_igg'
                                  ? 'bg-rose-100 dark:bg-rose-950 text-rose-800 dark:text-rose-300'
                                  : 'bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300'
                              }`}
                            >
                              {report.status.replace(/_/g, ' ')}
                            </span>
                          </div>
                          <p className="text-slate-700 dark:text-slate-300 text-[11px] leading-relaxed">
                            {report.reportStatement}
                          </p>
                          <div className="flex items-center justify-between pt-1 border-t border-slate-100 dark:border-slate-800/60 text-[9.5px] font-mono text-slate-500">
                            <span>Filed: {new Date(report.submittedAt).toLocaleString()}</span>
                            <span className="font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                              <CheckCircle2 size={10} /> Seal: {report.auditHash}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {d.auditSealSha256 && (
                  <div className="text-[10px] font-mono text-slate-400 dark:text-slate-500 flex items-start gap-1.5 pt-1 break-all">
                    <Lock className="w-3 h-3 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                    <span>Verification Seal (SHA-256): {d.auditSealSha256}</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: CABINET ROSTER & SISTER LINE MINISTRIES */}
      {activeTab === 'cabinet_roster' && (
        <div className="bg-white dark:bg-[#161a22] rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-3">
            <div>
              <span className="text-[10px] font-mono uppercase tracking-wider text-emerald-600 dark:text-emerald-400 font-bold">
                Inter-Ministerial Cabinet Liaison
              </span>
              <h2 className="text-lg font-black text-slate-900 dark:text-white">
                Government of {gov.countryName} Cabinet Roster ({enrolledSectorMinisters.length})
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                All ministers in sister ministries are onboarded through their respective Permanent Secretaries to keep clear financial accountability.
              </p>
            </div>

            {!isStrictLineMinister && (
              <button
                onClick={() => go(psInfo.isNationalSuperadmin ? 'opm_command' : 'ps_molg_rollout')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors cursor-pointer"
              >
                <Building2 className="w-3.5 h-3.5" />
                <span>Enroll New Minister via PS Console</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {enrolledSectorMinisters.map((m) => (
              <div
                key={m.id}
                className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/40 flex flex-col justify-between space-y-3"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span
                      className={`text-[9.5px] font-mono font-bold px-2 py-0.5 rounded uppercase tracking-wider ${
                        m.rank === 'cabinet_minister'
                          ? 'bg-emerald-600 text-white'
                          : 'bg-purple-600 text-white'
                      }`}
                    >
                      {m.rank === 'cabinet_minister' ? 'Cabinet Minister' : 'State Minister'}
                    </span>
                    <span className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400 font-bold">
                      {m.deskCode}
                    </span>
                  </div>

                  <h4 className="text-sm font-black text-slate-900 dark:text-white leading-snug">
                    {m.ministerName}
                  </h4>
                  <div className="text-[11px] font-bold text-slate-700 dark:text-slate-300">
                    {m.portfolio}
                  </div>
                  <div className="text-[10.5px] text-slate-500 dark:text-slate-400">
                    {m.ministryName}
                  </div>
                  <p className="text-[11px] text-slate-600 dark:text-slate-300 pt-1 leading-relaxed">
                    <strong>Focus:</strong> {m.policyFocus}
                  </p>
                </div>

                <div className="pt-2 border-t border-slate-200 dark:border-slate-800 text-[10px] text-slate-500 space-y-1">
                  <div className="flex items-center justify-between">
                    <span>Enrolled By:</span>
                    <span className="font-semibold text-slate-700 dark:text-slate-300">{m.invitedBy}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Status:</span>
                    <span className="font-bold text-emerald-600 dark:text-emerald-400 uppercase">{m.status.replace(/_/g, ' ')}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: GRASSROOTS CITIZEN WHISTLEBLOWER TELEMETRY */}
      {activeTab === 'whistleblower' && (
        <div className="bg-white dark:bg-[#161a22] rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <div className="border-b border-slate-200 dark:border-slate-800 pb-3">
            <span className="text-[10px] font-mono uppercase tracking-wider text-rose-600 dark:text-rose-400 font-bold">
              Citizen Frontline Reports
            </span>
            <h2 className="text-lg font-black text-slate-900 dark:text-white">
              Official Follow-Ups &amp; Citizen Reports ({officialQueries.length})
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Grassroots reports and official follow-ups escalating from {gov.tier1Plural}, Frontline Scouts, and {gov.tier3Plural} across {gov.countryName}.
            </p>
          </div>

          <div className="space-y-3">
            {officialQueries.slice(0, 8).map((q) => (
              <div
                key={q.id}
                className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40 flex flex-col md:flex-row md:items-center justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-mono font-bold text-slate-900 dark:text-slate-100">
                      {q.queryRef}
                    </span>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-slate-200 dark:bg-slate-800 font-bold text-slate-700 dark:text-slate-300">
                      {q.targetUnit}
                    </span>
                    <span className="text-[10px] text-slate-500">
                      Issuer: {q.issuerName}
                    </span>
                  </div>
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                    {q.subject}
                  </h4>
                  <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-snug break-words">
                    {q.grounds}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => {
                      setTargetDistrict(q.targetUnit);
                      setDirectiveSubject(`Intervention regarding ${q.subject}`);
                      setActiveTab('taskforce');
                      toast(`Prefilled taskforce dispatch for ${q.targetUnit}`, 'emerald');
                    }}
                    className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors"
                  >
                    Issue Directive
                  </button>
                  <button
                    onClick={() => go('gov_audit')}
                    className="px-3 py-1.5 rounded-lg bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs font-bold hover:bg-slate-300 dark:hover:bg-slate-700 transition-colors"
                  >
                    View in {gov.ombudsman.shortName}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 5: CONSTITUTIONAL SEPARATION MATRIX */}
      {activeTab === 'constitution' && (
        <div className="bg-white dark:bg-[#161a22] rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
          <div className="border-b border-slate-200 dark:border-slate-800 pb-3">
            <span className="text-[10px] font-mono uppercase tracking-wider text-emerald-600 dark:text-emerald-400 font-bold">
              Role Responsibilities
            </span>
            <h2 className="text-lg font-black text-slate-900 dark:text-white">
              Division of Responsibilities in {gov.countryName}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Clear separation between Cabinet Ministers ({portfolioMinistryShort}), {portfolioPsTitle}{isUg ? `, ${gov.superadminTitle} (National Superadmin · ${gov.superadminVoteLabel}),` : ','} and {gov.ombudsman.name}.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                  <th className="py-2.5 px-3 font-bold">Dimension</th>
                  <th className="py-2.5 px-3 font-bold text-emerald-600 dark:text-emerald-400">
                    Cabinet Ministers ({portfolioCabinetMinister} &amp; {portfolioStateMinister})
                  </th>
                  <th className="py-2.5 px-3 font-bold text-blue-600 dark:text-blue-400">
                    {portfolioPsTitle} ({portfolioPsHolder})
                  </th>
                  <th className="py-2.5 px-3 font-bold text-rose-600 dark:text-rose-400">
                    {gov.ombudsman.shortName} ({gov.ombudsman.headName})
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/60 dark:divide-slate-800/60 text-slate-700 dark:text-slate-300">
                <tr>
                  <td className="py-3 px-3 font-bold">Mandate Basis</td>
                  <td className="py-3 px-3"><strong>{gov.cabinetMandateCitation}</strong> (Policy &amp; Public Direction)</td>
                  <td className="py-3 px-3"><strong>{portfolioConstitutionalBasis}</strong> ({portfolioVoteLabel} Lead Officer){isUg ? ` · Coordinates with ${gov.superadminTitle} (${gov.superadminVoteLabel})` : ''}</td>
                  <td className="py-3 px-3"><strong>{gov.ombudsman.constitutionalBasis}</strong> (Independent Watchdog)</td>
                </tr>
                <tr>
                  <td className="py-3 px-3 font-bold">Financial Authority</td>
                  <td className="py-3 px-3 text-rose-600 dark:text-rose-400 font-bold">NO direct payment signing or cash release (Blocked under {gov.fiscalAct})</td>
                  <td className="py-3 px-3 text-emerald-600 dark:text-emerald-400 font-bold">SOLE legal signatory for {portfolioVoteLabel} approvals, {gov.fiscalProgramName} local releases, and procurements</td>
                  <td className="py-3 px-3">Can order account freezes under {gov.ombudsman.shortName} oversight powers</td>
                </tr>
                <tr>
                  <td className="py-3 px-3 font-bold">Civil Service Oversight</td>
                  <td className="py-3 px-3">No direct hire/fire powers (Managed by Public Service Commission)</td>
                  <td className="py-3 px-3">Supervises {gov.tier3Plural}, {gov.tier2Plural}, {gov.tier1Plural}; escalates cross-MDA utility bottlenecks to {gov.superadminTitle}</td>
                  <td className="py-3 px-3">Can recommend or order suspension and prosecution of officials</td>
                </tr>
                <tr>
                  <td className="py-3 px-3 font-bold">CivicDuty Actions</td>
                  <td className="py-3 px-3">Issue Directives, Dispatch Taskforces, Review Whistleblower Reports</td>
                  <td className="py-3 px-3">Approve Local Gov Compliance, Track {gov.tier3Short} Response Targets, Coordinate Bilateral Escalations with {gov.superadminMinistryShort}</td>
                  <td className="py-3 px-3">Issue Formal Summons, Investigate Extortion, Audit Asset Declarations</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ROLE GUARDRAIL INTERACTIVE MODAL */}
      {guardrailModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white dark:bg-[#161a22] border-2 border-amber-500 rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-2xl bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
                <Lock className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                  Role Guardrail Active
                </span>
                <h3 className="text-lg font-black text-slate-900 dark:text-white">
                  Action Restricted: {guardrailActionName}
                </h3>
              </div>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Under <strong>{portfolioConstitutionalBasis}</strong> and <strong>{gov.fiscalAct}</strong>, direct execution of treasury approvals, {portfolioVoteLabel} fund releases, and civil service staffing actions are reserved for the <strong>{portfolioPsTitle}</strong>.
            </p>

            <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-xs text-amber-900 dark:text-amber-200 space-y-1">
              <span className="font-bold">Proper Ministerial Action:</span>
              <p>
                As a Cabinet Minister, you can issue a <strong>Ministerial Directive</strong> instructing the Permanent Secretary to freeze funds or open a formal review.
              </p>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setGuardrailModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs font-bold hover:bg-slate-300 dark:hover:bg-slate-700 transition-colors"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  setGuardrailModalOpen(false);
                  setActiveTab('taskforce');
                  setDirectiveSubject(`Official Directive on ${guardrailActionName}`);
                  toast('Opened Ministerial Directive form', 'emerald');
                }}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors"
              >
                Issue Official Directive
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
