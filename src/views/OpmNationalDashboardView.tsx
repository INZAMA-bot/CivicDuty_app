import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { COUNTRIES, allDepts } from '../data/countries';
import { getMinistriesForCountry, MinistryProfile } from '../data/countryMinistries';
import { getCountryGovernanceSchema } from '../data/countryGovernance';
import { getNationalRolloutArrangements } from '../data/tiers';
import { getRolloutNodesForCountry } from '../data/nationalRolloutNodes';
import { getPsMinistryInfo } from '../utils/helpers';
import { CountryCode } from '../types';
import { TrafficLightLogo } from '../components/TrafficLightLogo';
import { SovereignBatchCommissioning } from '../components/SovereignBatchCommissioning';
import { SearchableSelect } from '../components/SearchableSelect';
import {
  Landmark,
  Building2,
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
  CheckCircle2,
  Users,
  Send,
  FileText,
  Download,
  Search,
  Lock,
  Radio,
  ArrowLeft,
  ChevronRight,
  Zap,
  Scale,
  Calendar,
  MapPin,
  X,
  Plus,
  Activity,
  ExternalLink,
  Layers,
} from 'lucide-react';

interface CrossMdaEscalation {
  id: string;
  title: string;
  location: string;
  involvedMdas: string[];
  leadMda: string;
  priority: 'CRITICAL' | 'HIGH' | 'ELEVATED';
  status: 'Open Escalation' | 'Joint Taskforce Active' | 'PS/ST Fiscal Flagged' | 'Resolved';
  slaRemainingHours: number;
  citizenReportsCount: number;
}

interface BarazaSession {
  id: string;
  region: string;
  venue: string;
  dateLabel: string;
  focusTopic: string;
  participatingMdas: string;
  citizenAttendance: number;
  commitmentsLogged: number;
  status: 'Scheduled' | 'Communiqué Published' | 'Follow-Up Open';
}

export const OpmNationalDashboardView: React.FC = () => {
  const {
    user,
    setUser,
    go,
    toast,
    selectedCountry,
    logAudit,
    posts,
    govFeedbackMessages,
    endorseModificationForCdOps,
    rejectModificationBySuperadmin,
    ministerialDirectives,
    acknowledgeMinisterialDirectiveByPs,
    setActiveDept,
    setActiveDeptCountry,
  } = useApp();

  const currentCountry = (user?.country || selectedCountry || 'UG') as CountryCode;
  const isUg = currentCountry === 'UG';
  const countryMeta = COUNTRIES[currentCountry] || COUNTRIES.UG;
  const gov = useMemo(() => getCountryGovernanceSchema(currentCountry), [currentCountry]);
  const rolloutArrangement = useMemo(() => getNationalRolloutArrangements(currentCountry), [currentCountry]);
  const psInfo = useMemo(() => getPsMinistryInfo(user), [user]);

  const isAuthorizedOpm =
    psInfo.isNationalSuperadmin ||
    user?.role === 'platform_admin' ||
    Boolean(user?.is_superadmin);

  // Enforce strict jurisdictional isolation if a non-Superadmin (e.g. PS MoLG or Line PS) navigates here
  if (!isAuthorizedOpm) {
    return (
      <div className="px-4 py-8 max-w-2xl mx-auto animate-fade-in">
        <div className="bg-white dark:bg-[#161a22] p-6 rounded-xl border border-[#e3e6ea] dark:border-[#262b36] space-y-4">
          <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
            <Lock size={14} />
            <span>National Superadmin Scope Lock</span>
          </div>
          <h1 className="text-lg font-bold text-slate-900 dark:text-white">
            {gov.superadminMinistryShort} National Cross-MDA Command Restricted
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            This National Coordination &amp; Cross-MDA M&amp;E Console is reserved exclusively for{' '}
            <strong>{gov.superadminTitle} ({gov.superadminVoteLabel})</strong>. Your active credential is locked to{' '}
            <strong>{psInfo.ministryName || user?.scope_label || 'your assigned desk'}</strong>.
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="button"
              onClick={() =>
                go(psInfo.isMoLG ? 'ps_molg_rollout' : psInfo.isPs ? 'ps_executive_desk' : 'gov_inbox')
              }
              className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-mono font-semibold cursor-pointer"
            >
              Return to My Authorized Desk →
            </button>
          </div>
        </div>
      </div>
    );
  }

  const [activeTab, setActiveTab] = useState<
    'mda_matrix' | 'cross_mda' | 'baraza' | 'mda_onboarding' | 'cabinet_briefs'
  >('mda_matrix');
  const [sectorFilter, setSectorFilter] = useState<string>('ALL');
  const [mdaSearch, setMdaSearch] = useState('');
  const [inspectingMinistry, setInspectingMinistry] = useState<MinistryProfile | null>(null);
  const [isTaskforceModalOpen, setIsTaskforceModalOpen] = useState(false);
  const [taskforceTopic, setTaskforceTopic] = useState(
    'Mandatory 48-Hour Cross-MDA Red Signal Joint Resolution'
  );
  const [taskforceMdas, setTaskforceMdas] = useState<string[]>(
    isUg ? ['NWSC', 'MoWT', 'KCCA / MoLG'] : ['Water Utility', 'Works', 'Local Gov']
  );

  const centralMinistries = useMemo(
    () => getMinistriesForCountry(currentCountry).filter((m) => !m.isSuperadmin),
    [currentCountry]
  );

  const localGovSummary = useMemo(() => {
    const nodes = getRolloutNodesForCountry(currentCountry);
    const activeCount = nodes.filter((n) => n.status.toLowerCase().includes('active')).length;
    return {
      totalUnits: rolloutArrangement.targets.l2l3Target || nodes.length,
      activeSample: activeCount,
      parishesTarget: rolloutArrangement.targets.l4Target || (isUg ? 10595 : 1000),
      avgSla: '91.8%',
      molgMinistry: centralMinistries.find(
        (m) =>
          m.id === gov.localGovMinistryId ||
          m.id === 'PS-MOLG' ||
          m.shortTitle.toLowerCase() === gov.localGovMinistryShort.toLowerCase() ||
          m.sector === 'GOVERNANCE'
      ),
    };
  }, [currentCountry, isUg, rolloutArrangement, centralMinistries, gov.localGovMinistryId, gov.localGovMinistryShort]);

  const statutoryAgencies = useMemo(() => {
    const depts = allDepts(currentCountry);
    return depts.filter(
      (d) =>
        d.category === 'private_utility_telecom' ||
        (d.sector || '').toLowerCase().includes('utility') ||
        ['nwsc', 'unra', 'umeme', 'uedcl', 'ura', 'nms', 'upf', 'police', 'kcca', 'nema', 'nita'].some((kw) =>
          `${d.id} ${d.name} ${d.full}`.toLowerCase().includes(kw)
        )
    );
  }, [currentCountry]);

  const filteredMinistries = useMemo(() => {
    return centralMinistries.filter((m) => {
      const matchesSector = sectorFilter === 'ALL' || m.sector === sectorFilter;
      const q = mdaSearch.trim().toLowerCase();
      const matchesQuery =
        !q ||
        m.title.toLowerCase().includes(q) ||
        m.shortTitle.toLowerCase().includes(q) ||
        m.permSecretary.toLowerCase().includes(q) ||
        m.mandate.toLowerCase().includes(q);
      return matchesSector && matchesQuery;
    });
  }, [centralMinistries, sectorFilter, mdaSearch]);

  const [escalations, setEscalations] = useState<CrossMdaEscalation[]>(() =>
    isUg
      ? [
          {
            id: 'OPM-ESC-2026-041',
            title: 'Burst NWSC Trunk Water Main Damaging Kampala-Entebbe Road & Flooding Makindye Health IV',
            location: 'Kampala / Wakiso Corridor',
            involvedMdas: ['NWSC (Water)', 'UNRA / MoWT (Roads)', 'MoH (Health)', 'MoLG / KCCA'],
            leadMda: 'NWSC + MoWT',
            priority: 'CRITICAL',
            status: 'Joint Taskforce Active',
            slaRemainingHours: 14,
            citizenReportsCount: 84,
          },
          {
            id: 'OPM-ESC-2026-039',
            title: 'Regional Referral Hospital Drug Stock-Out & UEDCL Transformer Outage',
            location: 'Gulu Regional Referral / Northern Region',
            involvedMdas: ['MoH (Health)', 'NMS (Medical Stores)', 'UEDCL (Power)'],
            leadMda: 'MoH + NMS',
            priority: 'HIGH',
            status: 'Open Escalation',
            slaRemainingHours: 22,
            citizenReportsCount: 51,
          },
          {
            id: 'OPM-ESC-2026-035',
            title: 'Unreconciled PDM / DDEG Grant Backlog Flagged by MoLG District Inspection',
            location: 'Eastern Region Local Governments',
            involvedMdas: ['MoLG (Vote 011)', 'MoFPED (PS/ST Vote 008)', 'IGG Liaison'],
            leadMda: 'MoLG + MoFPED',
            priority: 'ELEVATED',
            status: 'PS/ST Fiscal Flagged',
            slaRemainingHours: 36,
            citizenReportsCount: 29,
          },
        ]
      : [
          {
            id: `${currentCountry}-ESC-01`,
            title: `Cross-Agency Utility Water & Trunk Road Disruption (${countryMeta.name})`,
            location: gov.sampleJurisdictions[0] || countryMeta.name,
            involvedMdas: ['Water Utility', 'Works & Transport', 'Local Gov'],
            leadMda: 'Works + Water',
            priority: 'CRITICAL',
            status: 'Joint Taskforce Active',
            slaRemainingHours: 18,
            citizenReportsCount: 42,
          },
          {
            id: `${currentCountry}-ESC-02`,
            title: `Public Hospital Supply Chain & Grid Power Backlogs (${countryMeta.name})`,
            location: gov.sampleJurisdictions[1] || countryMeta.name,
            involvedMdas: ['Ministry of Health', 'National Power Grid'],
            leadMda: 'Health + Energy',
            priority: 'HIGH',
            status: 'Open Escalation',
            slaRemainingHours: 28,
            citizenReportsCount: 27,
          },
        ]
  );

  const [barazaSessions, setBarazaSessions] = useState<BarazaSession[]>(() =>
    isUg
      ? [
          {
            id: 'BRZ-2026-WEST-01',
            region: 'Western Region · Mbarara City & Isingiro',
            venue: 'Kamukuzi Community Grounds (OPM Baraza Desk)',
            dateLabel: '14 Dec 2026 · 10:00 EAT',
            focusTopic: 'Rural Water Points, Feeder Road Grading & Health Centre III Drug Deliveries',
            participatingMdas: 'OPM M&E, MoWE, MoWT, MoH, MoLG',
            citizenAttendance: 620,
            commitmentsLogged: 14,
            status: 'Scheduled',
          },
          {
            id: 'BRZ-2026-NORTH-02',
            region: 'Northern Region · Gulu City & Omoro',
            venue: 'Kaunda Grounds Baraza Forum',
            dateLabel: '04 Dec 2026 · Completed',
            focusTopic: 'UEDCL Grid Extensions, School Capitation Transparency & PDM SACCO Disbursements',
            participatingMdas: 'OPM Baraza Unit, UEDCL, MoES, MoLG',
            citizenAttendance: 890,
            commitmentsLogged: 19,
            status: 'Communiqué Published',
          },
          {
            id: 'BRZ-2026-EAST-03',
            region: 'Eastern Region · Mbale City & Bududa',
            venue: 'Mbale Cricket Grounds',
            dateLabel: '28 Nov 2026 · Follow-Up',
            focusTopic: 'Landslide Emergency Roads, UNRA Bridges & NMS Cold-Chain Stock Verification',
            participatingMdas: 'OPM Disaster & M&E, UNRA, NMS, MoLG',
            citizenAttendance: 740,
            commitmentsLogged: 11,
            status: 'Follow-Up Open',
          },
        ]
      : [
          {
            id: `BRZ-${currentCountry}-01`,
            region: `${gov.regions[0] || countryMeta.name} · Regional Forum`,
            venue: `${gov.sampleJurisdictions[0] || countryMeta.name} Public Grounds`,
            dateLabel: 'Upcoming Session',
            focusTopic: 'Cross-MDA Public Service Delivery & Citizen Accountability Hearing',
            participatingMdas: `${gov.superadminMinistryShort}, Health, Works, Water, Local Gov`,
            citizenAttendance: 480,
            commitmentsLogged: 9,
            status: 'Scheduled',
          },
        ]
  );

  const [barazaRegion, setBarazaRegion] = useState(gov.regions[0] || 'Central Region');
  const [barazaVenue, setBarazaVenue] = useState('');
  const [barazaTopic, setBarazaTopic] = useState('');
  const [barazaMdas, setBarazaMdas] = useState(
    isUg
      ? 'OPM M&E, MoH, MoWT, NWSC, MoLG'
      : `${gov.superadminMinistryShort}, Health, Works, ${gov.localGovMinistryShort}`
  );

  const pendingSuperadminReviews = (govFeedbackMessages || []).filter(
    (m) => m.countryCode === currentCountry && m.clearanceStage === 'pending_national_superadmin'
  );

  const countryPostsCount = useMemo(
    () => posts.filter((p) => (p.country || 'UG') === currentCountry).length,
    [posts, currentCountry]
  );

  const handleScheduleBaraza = (e: React.FormEvent) => {
    e.preventDefault();
    if (!barazaVenue.trim() || !barazaTopic.trim()) {
      toast(`Enter the ${gov.civicForumName} venue and citizen accountability topic.`, 'amber');
      return;
    }
    const newSession: BarazaSession = {
      id: `BRZ-${Date.now().toString().slice(-5)}`,
      region: barazaRegion,
      venue: barazaVenue.trim(),
      dateLabel: 'Scheduled · Notice Sent',
      focusTopic: barazaTopic.trim(),
      participatingMdas: barazaMdas.trim() || `${gov.superadminMinistryShort} M&E + Sector MDAs`,
      citizenAttendance: 0,
      commitmentsLogged: 0,
      status: 'Scheduled',
    };
    setBarazaSessions((prev) => [newSession, ...prev]);
    logAudit(
      'opm_baraza_scheduled',
      newSession.id,
      `${gov.superadminMinistryShort} ${gov.civicForumName} scheduled in ${barazaRegion} (${barazaVenue.trim()}) on "${barazaTopic.trim()}" with ${barazaMdas}.`,
      currentCountry
    );
    setBarazaVenue('');
    setBarazaTopic('');
    toast(`${gov.civicForumName} scheduled and MDA summons dispatched to ${barazaMdas}.`, 'emerald');
  };

  const handleConveneTaskforce = (e: React.FormEvent) => {
    e.preventDefault();
    const created: CrossMdaEscalation = {
      id: `${isUg ? 'OPM' : gov.superadminMinistryShort.replace(/[^A-Za-z0-9]/g, '')}-TF-${Date.now().toString().slice(-4)}`,
      title: taskforceTopic,
      location: `${countryMeta.name} Cross-Jurisdictional`,
      involvedMdas: taskforceMdas.length > 0 ? taskforceMdas : ['Central MDAs'],
      leadMda: taskforceMdas[0] || gov.superadminMinistryShort,
      priority: 'CRITICAL',
      status: 'Joint Taskforce Active',
      slaRemainingHours: 48,
      citizenReportsCount: 18,
    };
    setEscalations((prev) => [created, ...prev]);
    logAudit(
      'opm_joint_taskforce_convened',
      created.id,
      `${gov.superadminMinistryShort} convened Joint 48h Cross-MDA Taskforce (${created.involvedMdas.join(', ')}): ${taskforceTopic}.`,
      currentCountry
    );
    setIsTaskforceModalOpen(false);
    setActiveTab('cross_mda');
    toast(`48h Joint Cross-MDA Taskforce convened (${created.id}).`, 'emerald');
  };

  return (
    <div className="p-3.5 sm:p-5 space-y-5 bg-[#f8f9fa] dark:bg-[#0e1116] min-h-screen text-slate-900 dark:text-slate-100 animate-fade-in">
      {/* Top Action Ribbon */}
      <div className="flex flex-wrap items-center justify-between border-b border-[#e3e6ea] dark:border-[#262b36] pb-3 gap-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => go('gov_admin')}
            className="inline-flex items-center gap-1.5 text-xs font-mono font-bold px-3 py-1.5 rounded-lg bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] hover:border-emerald-500 text-slate-800 dark:text-slate-200 cursor-pointer"
          >
            <ArrowLeft size={13} />
            <span>Superadmin Console</span>
          </button>
          <button
            type="button"
            onClick={() => go('gov_inbox')}
            className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold px-2.5 py-1.5 rounded-lg text-slate-700 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800/60 cursor-pointer"
          >
            <span>Gov Inbox</span>
          </button>
          <button
            type="button"
            onClick={() => go('gov_audit')}
            className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold px-2.5 py-1.5 rounded-lg text-rose-700 dark:text-rose-400 hover:bg-rose-500/10 cursor-pointer"
          >
            <ShieldAlert size={13} />
            <span>{gov.ombudsman.shortName} Audit Ledger</span>
          </button>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <span className="inline-flex items-center gap-1.5 text-[10px] font-mono font-bold px-2.5 py-1 rounded-lg bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] text-slate-700 dark:text-slate-300">
            <Lock size={11} className="text-emerald-600 dark:text-emerald-400" />
            <span>{currentCountry} · {countryMeta.name}</span>
          </span>
          <span className="inline-flex items-center gap-1.5 text-[10px] font-mono font-bold px-2.5 py-1 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-800 dark:text-emerald-300">
            <Radio size={11} className="text-emerald-600 dark:text-emerald-400" />
            <span>{isUg ? 'OPM National Superadmin · Art. 108A' : `${gov.superadminMinistryShort} National Superadmin`}</span>
          </span>
          <span className="text-[10.5px] font-mono font-bold text-slate-500 dark:text-slate-400">
            {gov.superadminVoteLabel}
          </span>
        </div>
      </div>

      {/* OPM Constitutional Command Header */}
      <div className="bg-slate-900 text-white p-5 sm:p-6 rounded-xl border border-[#262b36] space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-[11px] font-mono font-bold uppercase tracking-wider">
              <Landmark size={14} />
              <span>
                {isUg
                  ? 'Office of the Prime Minister (OPM) · Directorate of Monitoring & Evaluation'
                  : `${gov.superadminMinistry} · National M&E Directorate`}
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white">
              {isUg
                ? 'National Cross-MDA, Utilities & Baraza Command (PS OPM)'
                : `${gov.superadminTitle} — National Cross-MDA Command`}
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-3xl leading-relaxed">
              {isUg
                ? 'Constitutional coordination under Article 108A (Dunstan Balaba · Vote 003). Monitors all Central Ministries, National Utilities (NWSC, UEDCL, UNRA, NMS, URA, Police), and Baraza accountability forums — while Local Government CAOs & 10,595 Parishes operate under PS MoLG (Vote 011).'
                : `Coordinates central Ministries, statutory public utilities, and national Baraza accountability under ${gov.constitutionalAuthority}.`}
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setIsTaskforceModalOpen(true)}
              className="px-4 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <Zap size={14} />
              <span>Convene Cross-MDA Taskforce</span>
            </button>
            <div className="hidden sm:block">
              <TrafficLightLogo size="lg" variant="green-only" />
            </div>
          </div>
        </div>

        {/* OPM Macro M&E Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-4 border-t border-slate-800">
          <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
            <div className="text-[10.5px] font-mono uppercase text-slate-400">Central Line Ministries</div>
            <div className="text-xl font-black font-mono text-emerald-400 mt-0.5">
              {centralMinistries.length} Supervised
            </div>
            <div className="text-[10px] text-slate-400">
              {isUg
                ? 'Includes MoLG, MoFPED, MoH, MoWT'
                : `Includes ${gov.localGovMinistryShort}, ${gov.treasuryMinistryShort}, Health, Works`}
            </div>
          </div>

          <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
            <div className="text-[10.5px] font-mono uppercase text-slate-400">Statutory Utilities &amp; MDAs</div>
            <div className="text-xl font-black font-mono text-teal-400 mt-0.5">
              {statutoryAgencies.length} Live Bodies
            </div>
            <div className="text-[10px] text-slate-400">
              {isUg
                ? 'NWSC · UEDCL · UNRA · NMS · URA'
                : `${gov.utilityAgency.waterName.split('(')[0].trim()} · ${gov.utilityAgency.powerName.split('(')[0].trim()} · ${gov.utilityAgency.roadsName.split('(')[0].trim()} · ${gov.utilityAgency.revenueName.split('(')[0].trim()}`}
            </div>
          </div>

          <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
            <div className="text-[10.5px] font-mono uppercase text-slate-400">Cross-MDA Escalations</div>
            <div className="text-xl font-black font-mono text-amber-300 mt-0.5">
              {escalations.filter((e) => e.status !== 'Resolved').length} Active
            </div>
            <div className="text-[10px] text-slate-400">Multi-agency 48h SLA enforcement</div>
          </div>

          <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
            <div className="text-[10.5px] font-mono uppercase text-slate-400">
              {isUg ? 'National Baraza & Reports' : `${gov.civicForumName} & Reports`}
            </div>
            <div className="text-xl font-black font-mono text-white mt-0.5">
              {barazaSessions.length} Forums · {countryPostsCount} Cases
            </div>
            <div className="text-[10px] text-slate-400">Citizen truth immutable under {gov.ombudsman.shortName}</div>
          </div>
        </div>
      </div>

      {/* Separation-of-Powers Boundary Strip */}
      <div className="bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] rounded-xl p-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
        <div className="p-3 rounded-lg bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] space-y-1">
          <div className="text-[10px] font-mono font-bold uppercase text-emerald-700 dark:text-emerald-400">
            {gov.superadminMinistryShort} · {gov.superadminVoteLabel} (National M&amp;E)
          </div>
          <div className="font-bold text-slate-900 dark:text-white">{gov.superadminHolder}</div>
          <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-snug">
            {isUg
              ? 'Coordinates all Central MDAs & Utilities, convenes Joint Taskforces & Barazas, and oversees MoLG at national M&E level.'
              : `Coordinates all Central MDAs & Utilities, convenes Joint Taskforces & ${gov.civicForumName}s, and oversees ${gov.localGovMinistryShort} at national M&E level.`}
          </p>
        </div>

        <div className="p-3 rounded-lg bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] space-y-1">
          <div className="text-[10px] font-mono font-bold uppercase text-teal-700 dark:text-teal-400">
            {gov.localGovMinistryShort} · {gov.localGovVoteLabel} (Local Gov Domain)
          </div>
          <div className="font-bold text-slate-900 dark:text-white">
            {isUg ? 'Ben Kumumanya (Cap. 243)' : `${gov.localGovHolder} (${gov.localGovLawCitation})`}
          </div>
          <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-snug">
            {isUg
              ? 'Handles 146 District CAOs, City Clerks, Sub-Counties & 10,595 Parish Chiefs directly; reports summary Local Gov M&E up to OPM.'
              : `Handles ${gov.tier3Plural}, ${gov.tier2Plural} & ${gov.tier1Plural} directly; reports summary Local Gov M&E up to ${gov.superadminMinistryShort}.`}
          </p>
        </div>

        <div className="p-3 rounded-lg bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] space-y-1">
          <div className="text-[10px] font-mono font-bold uppercase text-amber-700 dark:text-amber-400">
            {gov.treasuryMinistryShort} · {gov.treasuryVoteLabel} ({gov.fiscalAct})
          </div>
          <div className="font-bold text-slate-900 dark:text-white">
            {gov.treasuryHolder}
          </div>
          <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-snug">
            Designates all MDA &amp; LG Accounting Officers and executes statutory Treasury/TSA budget holds flagged by {gov.superadminMinistryShort} M&amp;E.
          </p>
        </div>

        <div className="p-3 rounded-lg bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] space-y-1">
          <div className="text-[10px] font-mono font-bold uppercase text-rose-700 dark:text-rose-400">
            {gov.ombudsman.shortName} · {gov.ombudsman.constitutionalBasis}
          </div>
          <div className="font-bold text-slate-900 dark:text-white">{gov.ombudsman.headName}</div>
          <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-snug">
            Independent custody over citizen ratings &amp; anti-corruption SHA-256 seals; immune from executive alteration.
          </p>
        </div>
      </div>

      {/* Pending National Review Queue (from Subordinate Desks -> OPM -> CivicDuty Ops) */}
      {pendingSuperadminReviews.length > 0 && (
        <div className="bg-white dark:bg-[#161a22] border border-amber-500/40 rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div>
              <span className="px-2 py-0.5 rounded bg-amber-500/15 text-amber-700 dark:text-amber-400 border border-amber-500/30 text-[10px] font-mono font-bold uppercase">
                {gov.superadminMinistryShort} National Review Queue ({pendingSuperadminReviews.length})
              </span>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white mt-1">
                MDA &amp; Local Office Change Requests Awaiting National Approval
              </h3>
            </div>
          </div>

          <div className="space-y-2">
            {pendingSuperadminReviews.map((req) => (
              <div
                key={req.id}
                className="p-3 rounded-xl bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-bold text-slate-900 dark:text-white">{req.subject}</span>
                    <span className="text-[9.5px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20 font-semibold">
                      {req.senderTitle}
                    </span>
                  </div>
                  <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 mt-0.5">
                    Submitted by {req.senderOfficer} · {req.senderMinistry} ({req.timestamp})
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-snug">{req.message}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      rejectModificationBySuperadmin(
                        req.id,
                        gov.superadminTitle,
                        `Declined by ${gov.superadminMinistryShort} M&E — already covered by standard MDA configuration.`
                      )
                    }
                    className="px-3 py-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 text-xs font-mono font-semibold cursor-pointer"
                  >
                    Reject
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      endorseModificationForCdOps(
                        req.id,
                        gov.superadminTitle,
                        `Approved by ${gov.superadminMinistryShort} National Superadmin for CivicDuty Operations rollout.`
                      )
                    }
                    className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-mono font-semibold cursor-pointer"
                  >
                    Approve &amp; Forward →
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* OPM Primary Navigation Tabs */}
      <div className="flex border-b border-[#e3e6ea] dark:border-[#262b36] gap-2 overflow-x-auto pb-1 text-xs font-mono font-bold">
        {[
          {
            id: 'mda_matrix' as const,
            label: `All-MDA & Agency M&E (${centralMinistries.length + statutoryAgencies.length})`,
            icon: Building2,
          },
          {
            id: 'cross_mda' as const,
            label: `Cross-MDA Escalations (${escalations.length})`,
            icon: AlertTriangle,
          },
          {
            id: 'baraza' as const,
            label: isUg ? `National Baraza Forums (${barazaSessions.length})` : `National ${gov.civicForumName}s (${barazaSessions.length})`,
            icon: Users,
          },
          {
            id: 'mda_onboarding' as const,
            label: 'Central MDA & Agency Setup (Tiers 4–5)',
            icon: Zap,
          },
          {
            id: 'cabinet_briefs' as const,
            label: `Cabinet League Table & Briefs (${ministerialDirectives.length})`,
            icon: Scale,
          },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`pb-2.5 px-3.5 transition-all border-b-2 flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                active
                  ? 'border-emerald-600 text-emerald-700 dark:text-emerald-400'
                  : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Icon size={14} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: ALL-MDA & PARASTATAL M&E MATRIX */}
      {activeTab === 'mda_matrix' && (
        <div className="space-y-5">
          {/* Aggregated Local Government Rollup fed from PS MoLG / Local Gov Domain Admin */}
          <div className="p-4 sm:p-5 rounded-xl bg-white dark:bg-[#161a22] border border-teal-500/40 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-1 max-w-3xl">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-2 py-0.5 rounded bg-teal-500/15 text-teal-700 dark:text-teal-300 border border-teal-500/30 text-[10px] font-mono font-bold uppercase">
                  Aggregated Local Gov M&amp;E Feed (From {gov.localGovMinistryShort} {gov.localGovVoteLabel})
                </span>
                <span className="text-[10.5px] font-mono text-slate-500">
                  Supervised Summary Only · {gov.tier3Label} HR Delegated to {gov.localGovTitle}
                </span>
              </div>
              <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                {isUg
                  ? 'Local Government Macro Rollup: 146 Districts, 10 Cities & 10,595 Parishes'
                  : `${gov.tier3Plural} Macro M&E Rollup (${countryMeta.name})`}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                {gov.superadminMinistryShort} monitors macro Local Government SLA compliance ({localGovSummary.avgSla} 48h average across{' '}
                {localGovSummary.totalUnits} {gov.tier3Plural.toLowerCase()} &amp; {localGovSummary.parishesTarget.toLocaleString()}{' '}
                {gov.tier1Plural.toLowerCase()}) and resolves central utility bottlenecks escalated by {gov.localGovTitle}.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <div className="px-3 py-2 rounded-lg bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] text-center">
                <div className="text-[9.5px] font-mono uppercase text-slate-500">LG 48h Avg</div>
                <div className="text-sm font-black font-mono text-emerald-600 dark:text-emerald-400">
                  {localGovSummary.avgSla}
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  logAudit(
                    'opm_molg_me_note',
                    gov.localGovMinistryId,
                    `${gov.superadminMinistryShort} M&E requested quarterly Local Gov compliance update from ${gov.localGovTitle} (${localGovSummary.molgMinistry?.permSecretary || gov.localGovHolder}).`,
                    currentCountry
                  );
                  toast(`M&E alignment note dispatched to ${gov.localGovTitle} (${gov.localGovVoteLabel}).`, 'emerald');
                }}
                className="px-3.5 py-2 rounded-lg bg-teal-700 hover:bg-teal-600 text-white text-xs font-mono font-semibold cursor-pointer"
              >
                Send M&amp;E Note to {gov.localGovTitle} →
              </button>
            </div>
          </div>

          {/* Search & Sector Filter */}
          <div className="p-3.5 rounded-xl bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={mdaSearch}
                onChange={(e) => setMdaSearch(e.target.value)}
                placeholder="Search Central Ministry, Permanent Secretary, or Mandate..."
                className="w-full pl-9 pr-3 py-1.5 rounded-lg bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] text-xs font-mono text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              {['ALL', 'GOVERNANCE', 'FISCAL', 'INFRASTRUCTURE', 'HEALTH', 'EDUCATION', 'WATER_ENVIRONMENT', 'ICT_DIGITAL'].map(
                (sec) => (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => setSectorFilter(sec)}
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold cursor-pointer border transition-colors ${
                      sectorFilter === sec
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : 'bg-[#f8f9fa] dark:bg-[#0e1116] text-slate-700 dark:text-slate-300 border-[#e3e6ea] dark:border-[#262b36]'
                    }`}
                  >
                    {sec.replace('_', ' ')}
                  </button>
                )
              )}
            </div>
          </div>

          {/* Central Ministries Grid */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                Central Ministries &amp; Permanent Secretaries ({filteredMinistries.length})
              </h3>
              <span className="text-[11px] font-mono text-slate-500">
                Supervised by {gov.superadminMinistryShort} Directorate of Monitoring &amp; Evaluation
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {filteredMinistries.map((m) => (
                <div
                  key={m.id}
                  className="p-4 rounded-xl bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] hover:border-emerald-500/50 transition-colors flex flex-col justify-between gap-3"
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-[#f1f3f4] dark:bg-[#1e232d] text-slate-700 dark:text-slate-300">
                            {m.sector}
                          </span>
                          <span className="text-[11px] font-mono font-bold text-emerald-700 dark:text-emerald-400">
                            {m.code}
                          </span>
                        </div>
                        <h4 className="text-sm font-bold text-slate-900 dark:text-white mt-1">{m.title}</h4>
                      </div>
                      <span className="text-[11px] font-mono font-bold px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/25 shrink-0">
                        SLA {m.slaScore}
                      </span>
                    </div>

                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{m.mandate}</p>

                    <div className="grid grid-cols-3 gap-2 p-2.5 rounded-lg bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] text-center">
                      <div>
                        <div className="text-[9.5px] font-mono text-slate-500">Permanent Secretary</div>
                        <div className="text-[11px] font-bold text-slate-900 dark:text-white break-words">
                          {m.permSecretary}
                        </div>
                      </div>
                      <div>
                        <div className="text-[9.5px] font-mono text-slate-500">Delivery Index</div>
                        <div className="text-[11px] font-mono font-bold text-emerald-600 dark:text-emerald-400">
                          {m.cabinetDeliveryIndex}%
                        </div>
                      </div>
                      <div>
                        <div className="text-[9.5px] font-mono text-slate-500">Avg Turnaround</div>
                        <div className="text-[11px] font-mono font-bold text-amber-600 dark:text-amber-400">
                          {m.macroSpeedHours}h
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-[#e3e6ea] dark:border-[#262b36] flex items-center justify-between gap-2">
                    <span className="text-[10.5px] font-mono text-slate-500">
                      Open Cases: <strong className="text-slate-900 dark:text-white">{m.activeCases}</strong>
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setInspectingMinistry(m)}
                        className="px-2.5 py-1 rounded-lg bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] hover:border-slate-400 text-[11px] font-mono font-semibold cursor-pointer"
                      >
                        Inspect MDA
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          logAudit(
                            'opm_sla_bottleneck_flagged',
                            m.id,
                            `${gov.superadminMinistryShort} flagged SLA turnaround review for ${m.title} (${m.permSecretary}).`,
                            currentCountry
                          );
                          toast(`${gov.superadminMinistryShort} M&E SLA review notice sent to ${m.shortTitle}.`, 'amber');
                        }}
                        className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-mono font-semibold cursor-pointer"
                      >
                        Flag M&amp;E Review
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Statutory Authorities & Public Utilities Table */}
          <div className="bg-white dark:bg-[#161a22] rounded-xl border border-[#e3e6ea] dark:border-[#262b36] overflow-hidden">
            <div className="p-4 border-b border-[#e3e6ea] dark:border-[#262b36] flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Statutory Authorities, Utilities &amp; National Agencies ({statutoryAgencies.length})
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Direct {gov.superadminMinistryShort} M&amp;E visibility over central parastatals (water, grid power, highways, medical stores, revenue &amp; policing).
                </p>
              </div>
              <span className="text-[10.5px] font-mono font-semibold text-emerald-600 dark:text-emerald-400">
                National Telemetry Live
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#f8f9fa] dark:bg-[#0e1116] text-[10px] font-mono uppercase text-slate-500 dark:text-slate-400 border-b border-[#e3e6ea] dark:border-[#262b36]">
                  <tr>
                    <th className="py-3 px-4">Agency / Utility</th>
                    <th className="py-3 px-4">Parent Ministry</th>
                    <th className="py-3 px-4">SLA Target</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">{gov.superadminMinistryShort} M&amp;E Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e3e6ea] dark:divide-[#262b36]">
                  {statutoryAgencies.map((ag) => (
                    <tr key={ag.id} className="hover:bg-[#f8f9fa] dark:hover:bg-[#0e1116]">
                      <td className="py-3 px-4">
                        <div className="font-bold text-slate-900 dark:text-white">{ag.name}</div>
                        <div className="text-[10.5px] text-slate-500">{ag.full}</div>
                      </td>
                      <td className="py-3 px-4 font-mono text-slate-600 dark:text-slate-300">
                        {ag.ministry || 'Central Government'}
                      </td>
                      <td className="py-3 px-4 font-mono font-bold text-emerald-600 dark:text-emerald-400">
                        {ag.sla || 48}h SLA
                      </td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 font-mono text-[10px] font-semibold">
                          Connected
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setActiveDept(ag.id);
                              setActiveDeptCountry(currentCountry);
                              go('dept_wall');
                            }}
                            className="px-2.5 py-1 rounded-lg bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] hover:border-emerald-500 text-[10.5px] font-mono font-semibold cursor-pointer inline-flex items-center gap-1"
                          >
                            <ExternalLink size={11} />
                            <span>Public Wall</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              logAudit(
                                'opm_agency_sla_audit',
                                ag.id,
                                `${gov.superadminMinistryShort} M&E issued SLA audit check to ${ag.full} (${ag.name}).`,
                                currentCountry
                              );
                              toast(`Cross-MDA SLA audit notice dispatched to ${ag.name}.`, 'amber');
                            }}
                            className="px-2.5 py-1 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-[10.5px] font-mono font-semibold cursor-pointer"
                          >
                            Audit SLA
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: CROSS-MDA ESCALATIONS & JOINT TASKFORCES */}
      {activeTab === 'cross_mda' && (
        <div className="space-y-4">
          <div className="p-4 bg-white dark:bg-[#161a22] rounded-xl border border-[#e3e6ea] dark:border-[#262b36] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Multi-Jurisdiction Citizen Escalations &amp; Joint Inter-MDA Taskforces
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Only {gov.superadminMinistryShort} holds national authority to compel Central Utilities, Line Ministries, and Local Governments into one joint 48h resolution track.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsTaskforceModalOpen(true)}
              className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer shrink-0"
            >
              <Plus size={14} />
              <span>Convene Joint Taskforce</span>
            </button>
          </div>

          <div className="space-y-3">
            {escalations.map((esc) => (
              <div
                key={esc.id}
                className="p-4 rounded-xl bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] space-y-3"
              >
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-3">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono text-xs font-bold text-emerald-700 dark:text-emerald-400">
                        {esc.id}
                      </span>
                      <span
                        className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded ${
                          esc.priority === 'CRITICAL'
                            ? 'bg-rose-500/15 text-rose-700 dark:text-rose-400'
                            : esc.priority === 'HIGH'
                            ? 'bg-amber-500/15 text-amber-700 dark:text-amber-400'
                            : 'bg-blue-500/15 text-blue-700 dark:text-blue-400'
                        }`}
                      >
                        {esc.priority}
                      </span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#f1f3f4] dark:bg-[#1e232d] text-slate-700 dark:text-slate-300 font-semibold">
                        {esc.status}
                      </span>
                    </div>
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white">{esc.title}</h4>
                    <div className="text-xs text-slate-600 dark:text-slate-400 flex flex-wrap gap-x-3 gap-y-1">
                      <span>Location: <strong>{esc.location}</strong></span>
                      <span>·</span>
                      <span>Lead MDAs: <strong>{esc.leadMda}</strong></span>
                      <span>·</span>
                      <span>Citizen Reports: <strong>{esc.citizenReportsCount}</strong></span>
                    </div>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {esc.involvedMdas.map((m) => (
                        <span
                          key={m}
                          className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-800 dark:text-emerald-300 border border-emerald-500/20"
                        >
                          {m}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="text-left md:text-right shrink-0 space-y-1">
                    <div className="text-[10px] font-mono uppercase text-slate-500">SLA Window</div>
                    <div className="text-sm font-black font-mono text-amber-600 dark:text-amber-400">
                      {esc.slaRemainingHours}h left
                    </div>
                  </div>
                </div>

                <div className="pt-2.5 border-t border-[#e3e6ea] dark:border-[#262b36] flex flex-wrap items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setEscalations((prev) =>
                        prev.map((item) =>
                          item.id === esc.id ? { ...item, status: 'Joint Taskforce Active' } : item
                        )
                      );
                      logAudit(
                        'opm_escalation_taskforce_ordered',
                        esc.id,
                        `${gov.superadminMinistryShort} issued joint 48h execution order to ${esc.involvedMdas.join(', ')} on ${esc.id}.`,
                        currentCountry
                      );
                      toast(`Joint execution order dispatched for ${esc.id}.`, 'emerald');
                    }}
                    className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-mono font-semibold cursor-pointer"
                  >
                    Order Joint Action
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEscalations((prev) =>
                        prev.map((item) =>
                          item.id === esc.id ? { ...item, status: 'PS/ST Fiscal Flagged' } : item
                        )
                      );
                      logAudit(
                        'opm_fiscal_flag_psst',
                        esc.id,
                        `${gov.superadminMinistryShort} referred ${esc.id} (${esc.leadMda}) to ${gov.treasuryHolder} (${gov.treasuryMinistryShort}) for ${gov.fiscalAct} compliance review.`,
                        currentCountry
                      );
                      toast(`Referred ${esc.id} to ${gov.treasuryHolder} (${gov.treasuryMinistryShort}) for fiscal compliance check.`, 'amber');
                    }}
                    className="px-3 py-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 text-amber-800 dark:text-amber-300 border border-amber-500/30 text-[11px] font-mono font-semibold cursor-pointer"
                  >
                    Flag {isUg ? 'PS/ST (MoFPED)' : gov.treasuryMinistryShort}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEscalations((prev) =>
                        prev.map((item) =>
                          item.id === esc.id ? { ...item, status: 'Resolved', slaRemainingHours: 0 } : item
                        )
                      );
                      logAudit('opm_escalation_closed', esc.id, `${gov.superadminMinistryShort} verified cross-MDA closure for ${esc.id}.`, currentCountry);
                      toast(`${esc.id} marked resolved after joint verification.`, 'emerald');
                    }}
                    className="px-3 py-1.5 rounded-lg bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] text-[11px] font-mono font-semibold cursor-pointer"
                  >
                    Verify Closed
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: NATIONAL BARAZA / ACCOUNTABILITY FORUMS */}
      {activeTab === 'baraza' && (
        <div className="space-y-4">
          <form
            onSubmit={handleScheduleBaraza}
            className="p-4 sm:p-5 rounded-xl bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] space-y-3"
          >
            <div>
              <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                {gov.superadminMinistryShort} Citizen Accountability Program
              </div>
              <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white mt-0.5">
                Schedule &amp; Publish {isUg ? 'National Baraza Forum' : `National ${gov.civicForumName}`}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Convene public {gov.civicForumName} hearings uniting Citizens, Central Ministries, Utility Leaders, and {gov.tier3Plural} around verified service commitments.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-2.5">
              <div>
                <label className="text-[10px] font-mono uppercase text-slate-500 font-semibold block mb-1">
                  Region
                </label>
                <SearchableSelect
                  ariaLabel="Baraza Region"
                  value={barazaRegion}
                  onChange={setBarazaRegion}
                  triggerClassName="px-3 py-2 rounded-lg bg-[#f8f9fa] dark:bg-[#0e1116] font-mono"
                  options={(gov.regions.length > 0 ? gov.regions : ['National Capital', 'Central', 'Northern', 'Eastern', 'Western']).map(
                    (r) => ({ value: r, label: r })
                  )}
                />
              </div>

              <div>
                <label className="text-[10px] font-mono uppercase text-slate-500 font-semibold block mb-1">
                  District / Venue *
                </label>
                <input
                  type="text"
                  value={barazaVenue}
                  onChange={(e) => setBarazaVenue(e.target.value)}
                  placeholder={isUg ? 'e.g. Lira City Mayor Gardens' : 'e.g. Central Community Grounds'}
                  className="w-full px-3 py-2 rounded-lg bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] text-xs font-mono text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="text-[10px] font-mono uppercase text-slate-500 font-semibold block mb-1">
                  Summoned MDAs
                </label>
                <input
                  type="text"
                  value={barazaMdas}
                  onChange={(e) => setBarazaMdas(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] text-xs font-mono text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="text-[10px] font-mono uppercase text-slate-500 font-semibold block mb-1">
                  Accountability Topic *
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={barazaTopic}
                    onChange={(e) => setBarazaTopic(e.target.value)}
                    placeholder="e.g. Water, Clinics & Road Funds"
                    className="flex-1 px-3 py-2 rounded-lg bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] text-xs font-mono text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
                  />
                  <button
                    type="submit"
                    className="px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-mono font-bold cursor-pointer shrink-0"
                  >
                    Publish
                  </button>
                </div>
              </div>
            </div>
          </form>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {barazaSessions.map((b) => (
              <div
                key={b.id}
                className="p-4 rounded-xl bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] flex flex-col justify-between gap-3"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-mono font-bold text-emerald-600 dark:text-emerald-400">
                      {b.id}
                    </span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#f1f3f4] dark:bg-[#1e232d] text-slate-700 dark:text-slate-300 font-semibold">
                      {b.status}
                    </span>
                  </div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white">{b.region}</h4>
                  <div className="text-[11px] font-mono text-slate-500 flex items-center gap-1">
                    <MapPin size={11} />
                    <span>{b.venue}</span>
                  </div>
                  <div className="text-[11px] font-mono text-slate-500 flex items-center gap-1">
                    <Calendar size={11} />
                    <span>{b.dateLabel}</span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-snug pt-1">
                    {b.focusTopic}
                  </p>
                  <div className="text-[10.5px] font-mono text-emerald-700 dark:text-emerald-400 pt-1">
                    MDAs: {b.participatingMdas}
                  </div>
                </div>

                <div className="pt-2.5 border-t border-[#e3e6ea] dark:border-[#262b36] flex items-center justify-between gap-2">
                  <span className="text-[10.5px] font-mono text-slate-500">
                    {b.citizenAttendance} citizens · {b.commitmentsLogged} pledges
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setBarazaSessions((prev) =>
                        prev.map((item) =>
                          item.id === b.id ? { ...item, status: 'Communiqué Published' } : item
                        )
                      );
                      logAudit('opm_baraza_communique_published', b.id, `${gov.superadminMinistryShort} published ${gov.civicForumName} communiqué for ${b.region}.`, currentCountry);
                      toast(`${gov.civicForumName} communiqué published for ${b.region}.`, 'emerald');
                    }}
                    className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[10.5px] font-mono font-semibold cursor-pointer"
                  >
                    Publish Communiqué
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: CENTRAL MDA & STATUTORY AGENCY COMMISSIONING (TIERS 4 & 5 ONLY) */}
      {activeTab === 'mda_onboarding' && (
        <div className="space-y-4">
          <SovereignBatchCommissioning country={currentCountry} mode="mda_only" />
        </div>
      )}

      {/* TAB 5: CABINET DELIVERY LEAGUE TABLE, BRIEFS & DIRECTIVES */}
      {activeTab === 'cabinet_briefs' && (
        <div className="space-y-4">
          <div className="bg-white dark:bg-[#161a22] rounded-xl border border-[#e3e6ea] dark:border-[#262b36] overflow-hidden">
            <div className="p-4 border-b border-[#e3e6ea] dark:border-[#262b36] flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  National Inter-Ministerial Delivery League Table ({countryMeta.name})
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {gov.superadminMinistryShort} comparative M&amp;E rankings across all Central Ministries. Only {gov.superadminMinistryShort} may summon joint cabinet delivery reviews.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  logAudit('opm_cabinet_brief_exported', currentCountry, `${gov.superadminMinistryShort} exported National MDA Delivery Brief for Cabinet.`, currentCountry);
                  toast('Cabinet M&E Performance Brief exported.', 'emerald');
                }}
                className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-mono font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                <Download size={13} />
                <span>Export Cabinet Brief</span>
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#f8f9fa] dark:bg-[#0e1116] text-[10px] font-mono uppercase text-slate-500 dark:text-slate-400 border-b border-[#e3e6ea] dark:border-[#262b36]">
                  <tr>
                    <th className="py-3 px-4">Rank</th>
                    <th className="py-3 px-4">Ministry &amp; Accounting Officer</th>
                    <th className="py-3 px-4">Delivery Index</th>
                    <th className="py-3 px-4">On-Time Rate</th>
                    <th className="py-3 px-4">Speed</th>
                    <th className="py-3 px-4">Inter-Agency Sync</th>
                    <th className="py-3 px-4 text-right">{gov.superadminMinistryShort} Oversight</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e3e6ea] dark:divide-[#262b36]">
                  {centralMinistries.map((m, idx) => (
                    <tr key={m.id} className="hover:bg-[#f8f9fa] dark:hover:bg-[#0e1116]">
                      <td className="py-3 px-4 font-mono font-bold text-emerald-600 dark:text-emerald-400">
                        #{idx + 1}
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-bold text-slate-900 dark:text-white">{m.title}</div>
                        <div className="text-[10.5px] font-mono text-slate-500">{m.permSecretary}</div>
                      </td>
                      <td className="py-3 px-4 font-mono font-bold text-emerald-600 dark:text-emerald-400">
                        {m.cabinetDeliveryIndex}%
                      </td>
                      <td className="py-3 px-4 font-mono">{m.slaScore}</td>
                      <td className="py-3 px-4 font-mono">{m.macroSpeedHours}h</td>
                      <td className="py-3 px-4 font-mono">{m.interAgencyCollabScore}</td>
                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => {
                            logAudit('opm_cabinet_review_summoned', m.id, `${gov.superadminMinistryShort} summoned ${m.title} (${m.permSecretary}) for Cabinet Delivery Review.`, currentCountry);
                            toast(`Cabinet Delivery Review summoned for ${m.shortTitle}.`, 'emerald');
                          }}
                          className="px-2.5 py-1 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-[10.5px] font-mono font-semibold cursor-pointer"
                        >
                          Summon Delivery Review
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Incoming Cabinet / Prime Minister Directives Queue */}
          <div className="bg-white dark:bg-[#161a22] rounded-xl border border-[#e3e6ea] dark:border-[#262b36] p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Scale size={15} className="text-emerald-600 dark:text-emerald-400" />
                <span>National Ministerial Directives &amp; Cross-MDA Execution Queue ({ministerialDirectives.length})</span>
              </h3>
            </div>
            <div className="space-y-2.5">
              {ministerialDirectives.map((d) => (
                <div
                  key={d.id}
                  className="p-3 rounded-lg bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs"
                >
                  <div className="space-y-1 max-w-2xl">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono font-bold text-emerald-700 dark:text-emerald-400">{d.directiveRef}</span>
                      <span className="font-semibold text-slate-700 dark:text-slate-300">{d.ministerName}</span>
                      <span className="px-2 py-0.5 rounded text-[9.5px] bg-white dark:bg-[#161a22] font-mono">
                        {d.targetJurisdiction}
                      </span>
                    </div>
                    <div className="font-bold text-slate-900 dark:text-white">{d.subject}</div>
                    <p className="text-[11px] text-slate-600 dark:text-slate-400">{d.psActionRequired}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0 flex-wrap">
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase bg-emerald-500/10 text-emerald-700 dark:text-emerald-400">
                      {d.status.replace(/_/g, ' ')}
                    </span>
                    {d.status === 'active' && (
                      <button
                        type="button"
                        onClick={() =>
                          acknowledgeMinisterialDirectiveByPs(
                            d.id,
                            `${gov.superadminHolder} (${gov.superadminMinistryShort}) routed directive to responsible MDA Accounting Officers.`,
                            false
                          )
                        }
                        className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[10.5px] font-mono font-semibold cursor-pointer"
                      >
                        Route to MDA
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* INSPECT MDA MODAL */}
      {inspectingMinistry && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] rounded-2xl max-w-xl w-full p-5 sm:p-6 space-y-4 shadow-2xl">
            <div className="flex items-start justify-between border-b border-[#e3e6ea] dark:border-[#262b36] pb-3 gap-2">
              <div className="space-y-1">
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 uppercase">
                  {inspectingMinistry.sector} MDA SUPERVISION
                </span>
                <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                  {inspectingMinistry.title}
                </h3>
                <p className="text-xs font-mono text-slate-600 dark:text-slate-300">
                  Accounting Officer: <strong>{inspectingMinistry.permSecretary}</strong>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setInspectingMinistry(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center text-xs">
              <div className="p-3 rounded-xl bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36]">
                <div className="text-[10px] font-mono text-slate-500">Delivery Index</div>
                <div className="text-base font-bold font-mono text-emerald-600 dark:text-emerald-400">
                  {inspectingMinistry.cabinetDeliveryIndex}%
                </div>
              </div>
              <div className="p-3 rounded-xl bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36]">
                <div className="text-[10px] font-mono text-slate-500">On-Time Rate</div>
                <div className="text-base font-bold font-mono text-teal-600 dark:text-teal-400">
                  {inspectingMinistry.slaScore}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36]">
                <div className="text-[10px] font-mono text-slate-500">Speed</div>
                <div className="text-base font-bold font-mono text-amber-600 dark:text-amber-400">
                  {inspectingMinistry.macroSpeedHours}h
                </div>
              </div>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {inspectingMinistry.mandate}
            </p>

            <div className="pt-2 flex flex-wrap items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  const label = inspectingMinistry.shortTitle;
                  setInspectingMinistry(null);
                  setUser(null);
                  toast(`Enter ${label}'s official access code to sign in to its isolated desk.`, 'amber');
                  go('ob2');
                }}
                className="px-3.5 py-2 rounded-lg bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] text-xs font-mono font-semibold cursor-pointer"
              >
                Sign Out to Enter {inspectingMinistry.shortTitle} Code →
              </button>
              <button
                type="button"
                onClick={() => {
                  logAudit(
                    'opm_joint_order_sent',
                    inspectingMinistry.id,
                    `${gov.superadminMinistryShort} issued Joint M&E Resolution Directive to ${inspectingMinistry.permSecretary} (${inspectingMinistry.title}).`,
                    currentCountry
                  );
                  toast(`Joint M&E Directive sent to ${inspectingMinistry.permSecretary}.`, 'emerald');
                  setInspectingMinistry(null);
                }}
                className="px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-mono font-semibold cursor-pointer"
              >
                Send {gov.superadminMinistryShort} M&amp;E Directive
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CONVENE JOINT CROSS-MDA TASKFORCE MODAL */}
      {isTaskforceModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <form
            onSubmit={handleConveneTaskforce}
            className="bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] rounded-2xl max-w-lg w-full p-5 sm:p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-start justify-between border-b border-[#e3e6ea] dark:border-[#262b36] pb-3 gap-2">
              <div>
                <span className="text-[10px] font-mono font-bold uppercase text-emerald-600 dark:text-emerald-400">
                  {gov.superadminMinistryShort} · {gov.constitutionalAuthority} Coordination
                </span>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Convene Joint Inter-MDA Taskforce
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsTaskforceModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10.5px] font-mono uppercase text-slate-500 font-bold block">
                Cross-MDA Taskforce Objective *
              </label>
              <input
                type="text"
                required
                value={taskforceTopic}
                onChange={(e) => setTaskforceTopic(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] text-xs font-mono text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10.5px] font-mono uppercase text-slate-500 font-bold block">
                Participating MDAs &amp; Agencies
              </label>
              <div className="flex flex-wrap gap-1.5">
                {(isUg
                  ? ['NWSC', 'UEDCL', 'UNRA', 'NMS', 'MoH', 'MoWT', 'MoFPED', 'MoLG / KCCA', 'Police']
                  : ['Water Utility', 'Power Grid', 'Works', 'Health', 'Treasury', 'Local Gov']
                ).map((mda) => {
                  const selected = taskforceMdas.includes(mda);
                  return (
                    <button
                      key={mda}
                      type="button"
                      onClick={() =>
                        setTaskforceMdas((prev) =>
                          selected ? prev.filter((x) => x !== mda) : [...prev, mda]
                        )
                      }
                      className={`px-2.5 py-1 rounded-lg text-[10.5px] font-mono font-semibold border cursor-pointer ${
                        selected
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : 'bg-[#f8f9fa] dark:bg-[#0e1116] text-slate-700 dark:text-slate-300 border-[#e3e6ea] dark:border-[#262b36]'
                      }`}
                    >
                      {mda}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsTaskforceModalOpen(false)}
                className="px-3 py-1.5 text-xs font-mono text-slate-500 hover:text-slate-800 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-mono font-bold cursor-pointer"
              >
                Dispatch 48h Joint Order
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
