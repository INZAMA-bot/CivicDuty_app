import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { 
  Building2, 
  MapPin, 
  ShieldCheck, 
  Users, 
  TrendingUp, 
  Send, 
  FileText, 
  AlertTriangle, 
  CheckCircle2, 
  Clock, 
  Radio, 
  Layers, 
  Landmark, 
  ArrowLeft,
  ChevronRight,
  Download,
  Filter,
  Check,
  Search,
  Activity,
  Award,
  AlertCircle,
  X,
  FileCheck,
  ExternalLink,
  ShieldAlert,
  Server,
  Zap,
  PhoneCall,
  Sliders,
  Plus,
  UserPlus,
  Rocket,
  Key,
  Phone,
  Scale,
} from 'lucide-react';
import { TrafficLightLogo } from '../components/TrafficLightLogo';
import { saveCircularNotificationToCloud } from '../services/firestoreSync';
import { CountrySelector } from '../components/CountrySelector';
import { getNationalRolloutArrangements } from '../data/tiers';
import { getRolloutNodesForCountry, RolloutDistrictNode } from '../data/nationalRolloutNodes';
import { CountryCode, TeamMember } from '../types';
import { RolloutSupervisionStructure } from '../components/RolloutSupervisionStructure';
import { SovereignBatchCommissioning } from '../components/SovereignBatchCommissioning';
import { getMinistriesForCountry } from '../data/countryMinistries';
import { getCountryGovernanceSchema } from '../data/countryGovernance';
import { getCountryDesksProfile } from '../data/countryDesks';
import { getPsMinistryInfo } from '../utils/helpers';
import { SearchableSelect } from '../components/SearchableSelect';

export const PsMolgRolloutView: React.FC = () => {
  const {
    go,
    toast,
    user,
    setUser,
    selectedCountry,
    setSelectedCountry,
    selectedMinistryId,
    setSelectedMinistryId,
    teamMembers,
    addTeamMember,
    addInvite,
    logAudit,
    ministerialDirectives,
    acknowledgeMinisterialDirectiveByPs,
    directLoginWithGovCode,
  } = useApp();
  const currentCountry = (user?.country || selectedCountry || 'UG') as CountryCode;
  const psInfo = getPsMinistryInfo(user);
  const [activeTab, setActiveTab] = useState<'cascade' | 'batch_mint' | 'districts' | 'opm_escalations' | 'circulars' | 'pdm'>('cascade');
  const [selectedRegion, setSelectedRegion] = useState<string>('ALL');
  const [districtSearch, setDistrictSearch] = useState('');
  const [circularText, setCircularText] = useState('');
  const [circularSubject, setCircularSubject] = useState('');
  const [isBroadcasting, setIsBroadcasting] = useState(false);
  const [broadcastSuccess, setBroadcastSuccess] = useState(false);

  const rolloutArrangement = getNationalRolloutArrangements(currentCountry);
  const gov = getCountryGovernanceSchema(currentCountry);
  const isUg = currentCountry === 'UG';
  const ministryCodeSlug = isUg
    ? 'MOLG'
    : gov.localGovMinistryShort.replace(/[^A-Za-z0-9]/g, '') || 'LOCALGOV';

  // Upward National Cross-MDA Escalation Log State
  const [opmEscalationUnit, setOpmEscalationUnit] = useState(
    isUg ? 'Wakiso District LG' : gov.sampleJurisdictions[0] || `${gov.tier3UnitLabel} HQ`
  );
  const [opmEscalationTargetMda, setOpmEscalationTargetMda] = useState(
    isUg ? 'NWSC (National Water & Sewerage Corp)' : gov.utilityAgency.waterName
  );
  const [opmEscalationSummary, setOpmEscalationSummary] = useState('');
  const [opmEscalations, setOpmEscalations] = useState<Array<{
    id: string;
    ref: string;
    localGovUnit: string;
    targetCentralMda: string;
    summary: string;
    status: string;
    timestamp: string;
  }>>(() =>
    isUg
      ? [
          {
            id: 'esc-ug-1',
            ref: 'MOLG-OPM-ESC-041',
            localGovUnit: 'Wakiso District LG (Kira / Nansana)',
            targetCentralMda: 'UNRA (Trunk Roads) & NWSC (Water Mains)',
            summary: 'Repeated local resident tickets involve national trunk drainage & NWSC main pipe bursts outside District CAO budget scope.',
            status: 'Escalated to PS OPM (Vote 003)',
            timestamp: 'Today · 09:42 EAT',
          },
          {
            id: 'esc-ug-2',
            ref: 'MOLG-OPM-ESC-039',
            localGovUnit: 'Gulu City Council',
            targetCentralMda: 'NMS / Ministry of Health',
            summary: 'City clinic medicine stockout logged via *3030# requires central NMS delivery manifest verification under OPM coordination.',
            status: 'Joint Review Active',
            timestamp: 'Yesterday · 16:15 EAT',
          },
        ]
      : [
          {
            id: `esc-${currentCountry}-1`,
            ref: `${ministryCodeSlug}-ESC-041`,
            localGovUnit: gov.sampleJurisdictions[0] || `${gov.tier3UnitLabel} Authority`,
            targetCentralMda: `${gov.utilityAgency.roadsName} & ${gov.utilityAgency.waterName}`,
            summary: `Repeated local resident tickets involve national trunk roads & main water supply lines outside ${gov.tier3UnitLabel.toLowerCase()} budget scope.`,
            status: `Escalated to ${gov.superadminTitle} (${gov.superadminVoteLabel})`,
            timestamp: 'Today · Live',
          },
          {
            id: `esc-${currentCountry}-2`,
            ref: `${ministryCodeSlug}-ESC-039`,
            localGovUnit: gov.sampleJurisdictions[1] || `${gov.tier3MetroLabel}`,
            targetCentralMda: 'Central Ministry of Health / Medical Supply Chain',
            summary: `Clinic medicine stockout alert requires central supply manifest verification under ${gov.superadminMinistryShort} coordination.`,
            status: 'Joint Review Active',
            timestamp: 'Yesterday',
          },
        ]
  );

  // Modals / Interactive Panels
  const [inspectingDistrict, setInspectingDistrict] = useState<any | null>(null);
  const [auditingDistrict, setAuditingDistrict] = useState<any | null>(null);

  // Grassroots Staff Appointment Modal
  const [isStaffModalOpen, setIsStaffModalOpen] = useState(false);
  const [staffTargetDistrict, setStaffTargetDistrict] = useState<any | null>(null);
  const [staffName, setStaffName] = useState('');
  const [staffRole, setStaffRole] = useState('');
  const [staffUnit, setStaffUnit] = useState('');
  const [staffPhone, setStaffPhone] = useState('');
  const [issuedStaffCode, setIssuedStaffCode] = useState<string | null>(null);

  const handleIssueStaffCredential = (e: React.FormEvent) => {
    e.preventDefault();
    if (!staffName.trim()) {
      toast('Please enter the officer name', 'amber');
      return;
    }
    const roleName = staffRole || rolloutArrangement.lowestOfficerTeamRoles?.[0]?.role || 'Grassroots Field Staff';
    const unitName = staffUnit.trim() || `${staffTargetDistrict?.name || rolloutArrangement.lowestOfficerUnit}`;
    const code = `STAFF-${currentCountry}-${Math.floor(1000 + Math.random() * 9000)}`;

    const newStaff: TeamMember = {
      id: `field-${Date.now()}`,
      name: staffName.trim(),
      email: `${staffName.trim().toLowerCase().replace(/\s+/g, '.')}@gov.${currentCountry.toLowerCase()}`,
      role: 'spokesperson',
      title: `${roleName} (${unitName})`,
      dept: 'molg',
      deptName: `${rolloutArrangement.lowestOfficerTitle} Team`,
      scope: unitName,
      country: currentCountry,
      is_utility: false,
      active: true,
      joined: new Date().toISOString().slice(0, 10),
      points: 100,
      badge: `${rolloutArrangement.lowestOfficerTitle} Staff`,
      joinedAt: new Date().toISOString(),
    };

    addTeamMember(newStaff);
    addInvite({
      code,
      name: staffName.trim(),
      title: roleName,
      role: 'spokesperson',
      scope: unitName,
      dept: 'molg',
      is_utility: false,
      used: false,
      country: currentCountry,
    });

    logAudit(
      'invite_grassroots_staff',
      '—',
      `Appointed ${staffName.trim()} — ${roleName} under ${rolloutArrangement.lowestOfficerTitle} (${unitName})`,
      currentCountry
    );

    setIssuedStaffCode(code);
    toast(`Appointed ${staffName.trim()} under ${rolloutArrangement.lowestOfficerTitle}!`, 'emerald');
  };

  // Dynamic Sovereign Rollout Status Data
  const districtsData = getRolloutNodesForCountry(currentCountry);
  const availableRegions = ['ALL', ...Array.from(new Set(districtsData.map((d) => d.region).filter(Boolean)))];

  const filteredDistricts = districtsData.filter(d => {
    const matchesRegion = selectedRegion === 'ALL' || d.region === selectedRegion;
    const matchesSearch = !districtSearch || 
      d.name.toLowerCase().includes(districtSearch.toLowerCase()) || 
      d.cao.toLowerCase().includes(districtSearch.toLowerCase()) ||
      d.id.toLowerCase().includes(districtSearch.toLowerCase());
    return matchesRegion && matchesSearch;
  });

  const [liveQueue, setLiveQueue] = useState<any[]>([]);
  const [selectedChannels, setSelectedChannels] = useState<string[]>(['sms', 'whatsapp']);

  // Fetch initial queue
  useEffect(() => {
    fetch('/api/notifications/queue')
      .then((res) => res.json())
      .then((data) => {
        if (data.queue) setLiveQueue(data.queue);
      })
      .catch(() => {});
  }, []);

  const handleBroadcastCircular = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!circularSubject || !circularText) {
      toast('Please enter both circular subject and content.', 'amber');
      return;
    }
    setIsBroadcasting(true);

    try {
      const response = await fetch('/api/notifications/dispatch-circular', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          circularRef: `${ministryCodeSlug}/CIRC/${Date.now().toString().slice(-4)}/2026`,
          subject: circularSubject,
          body: circularText,
          channels: selectedChannels,
        }),
      });
      const data = await response.json();
      if (data.success) {
        setIsBroadcasting(false);
        setBroadcastSuccess(true);
        if (data.records) {
          setLiveQueue((prev) => [...data.records, ...prev]);
          // Persist each notification receipt to Cloud Firestore
          data.records.forEach((rec: any) => {
            saveCircularNotificationToCloud(rec).catch(() => {});
          });
        }
        toast(
          `Ministerial Circular dispatched to ${data.dispatchedCount} ${isUg ? 'Parish Chiefs & CAOs' : `${gov.tier1Plural} & ${gov.tier3Plural}`} over ${selectedChannels.join(' & ')}.`,
          'emerald'
        );
        setTimeout(() => {
          setBroadcastSuccess(false);
          setCircularSubject('');
          setCircularText('');
        }, 3500);
      } else {
        throw new Error(data.error || 'Failed to dispatch');
      }
    } catch {
      setIsBroadcasting(false);
      toast('Broadcast saved to local backup queue.', 'emerald');
    }
  };

  const handleDispatchInspection = (district: any) => {
    toast(
      `${isUg ? 'MoLG District/Urban' : `${gov.localGovMinistryShort} ${gov.tier3UnitLabel}`} Inspection Team dispatched to ${district.name}. Order Ref: ${ministryCodeSlug}/INSP/${district.id}/2026.`,
      'emerald'
    );
  };

  const handlePingNode = (district: any) => {
    toast(`Local Government office ping passed! ${district.id} responded in 38ms with 100% health.`, 'teal');
  };

  const handleIssueSummons = (district: any) => {
    toast(
      `Formal Local Gov Summons issued to ${district.cao}. 24-Hour Appearance Notice logged with ${gov.localGovTitle} (${gov.localGovVoteLabel}).`,
      'rose'
    );
  };

  const handleIssueSanction = (district: any) => {
    toast(
      `Local Gov Compliance Warning logged for ${district.name}. ${gov.fiscalProgramName} / ${gov.fiscalGrantName} clearance flagged.`,
      'amber'
    );
  };

  const handleIssueCommendation = (district: any) => {
    toast(
      `${gov.localGovMinistryShort} Local Government Service Award sent to ${district.cao} (${district.sla} performance).`,
      'emerald'
    );
  };

  const handleExportDossier = (district: any) => {
    toast(`Local Government Audit Report exported for ${district.name}.`, 'teal');
  };

  const isAuthorizedMoLG =
    Boolean(user) &&
    (psInfo.isMoLG ||
      psInfo.isNationalSuperadmin ||
      user?.role === 'platform_admin' ||
      user?.dept === 'molg');

  if (!isAuthorizedMoLG) {
    return (
      <div className="px-4 py-10 max-w-2xl mx-auto text-slate-900 dark:text-slate-100">
        <div className="bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] rounded-xl p-6 space-y-3">
          <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
            Local Government Domain Access Lock
          </div>
          <h1 className="text-lg font-bold text-slate-900 dark:text-white">
            Reserved for {gov.localGovTitle} (Local Government Domain Admin)
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            {isUg
              ? 'This console supervises Local Governments (146 Districts, 10 Cities, CAOs, Town Clerks & 10,595 Parish Chiefs) under Vote 011 / Cap. 243.'
              : `This console supervises Local Governments (${gov.tier3Plural}, ${gov.tier2Plural} & ${gov.tier1Plural}) under ${gov.localGovVoteLabel} / ${gov.localGovLawCitation}.`}{' '}
            As <strong>{user?.real_title_short || user?.role_label || 'Ministry Official'}</strong>, your jurisdiction is restricted to your own Ministry desk.
          </p>
          <div className="flex flex-wrap gap-2 pt-2">
            {psInfo.isPs && psInfo.ministryId ? (
              <button
                type="button"
                onClick={() => {
                  setSelectedMinistryId(psInfo.ministryId!);
                  go('ps_executive_desk');
                }}
                className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-mono font-semibold cursor-pointer"
              >
                Open My {psInfo.shortTitle} Executive Desk →
              </button>
            ) : (
              <button
                type="button"
                onClick={() => go('gov_inbox')}
                className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-mono font-semibold cursor-pointer"
              >
                Return to Official Inbox →
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-3.5 sm:p-5 space-y-5 bg-slate-50 dark:bg-slate-950 min-h-screen text-slate-950 dark:text-white">
      {/* Top Navigation & Local Gov Domain Identity */}
      <div className="flex flex-wrap items-center justify-between border-b border-slate-300 dark:border-slate-800 pb-3 gap-2">
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              setSelectedMinistryId(psInfo.ministryId || gov.localGovMinistryId);
              go('ps_executive_desk');
            }}
            className="inline-flex items-center gap-1.5 text-xs font-black px-3 py-1.5 rounded-xl bg-slate-200 dark:bg-slate-800 text-slate-900 dark:text-slate-100 hover:bg-slate-300 dark:hover:bg-slate-700 transition-colors shadow-2xs cursor-pointer"
          >
            <Sliders className="w-3.5 h-3.5 text-emerald-600" />
            <span>{isUg ? 'Vote 011 Operations' : `${gov.localGovVoteLabel} Ops`}</span>
          </button>
          <button
            onClick={() => go('gov_inbox')}
            className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1.5 rounded-xl text-slate-800 dark:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-slate-800/70 transition-colors cursor-pointer"
          >
            <span>Local Gov Inbox</span>
          </button>
          {psInfo.isNationalSuperadmin && (
            <button
              onClick={() => go('opm_command')}
              className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1.5 rounded-xl bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500/20 transition-colors cursor-pointer"
            >
              <span>← Return to {gov.superadminMinistryShort} Cross-MDA Command</span>
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <span className="inline-flex items-center gap-1.5 text-[10px] font-mono font-bold px-2.5 py-1 rounded-lg bg-[#f1f3f4] dark:bg-[#1e232d] text-slate-800 dark:text-slate-200 border border-[#e3e6ea] dark:border-[#262b36]">
            <span>{currentCountry} · Local Gov Scope Locked</span>
          </span>
          <span className="inline-flex items-center gap-1.5 text-[10px] mono font-black px-2.5 py-1 rounded-full bg-teal-100 dark:bg-teal-950 text-teal-950 dark:text-teal-200 border border-teal-300 dark:border-teal-700 shadow-2xs">
            <Radio className="w-3 h-3 text-teal-600" />
            Local Gov Domain Admin ({gov.localGovLawCitation})
          </span>
          <span className="text-[10.5px] mono text-slate-900 dark:text-slate-200 font-black">
            {isUg ? 'PS-MOLG-2026 · Vote 011' : `${gov.localGovVoteLabel} · ${gov.localGovMinistryShort}`}
          </span>
        </div>
      </div>

      {/* Local Gov Header Card */}
      <div className="relative overflow-hidden bg-slate-900 text-white p-5 sm:p-6 rounded-xl border border-[#262b36]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-teal-500/20 border border-teal-400/40 text-teal-300 text-xs font-black tracking-wider uppercase">
              <Landmark className="w-4 h-4" />
              {isUg
                ? 'Ministry of Local Government (MoLG — Vote 011 · Cap. 243)'
                : `${gov.localGovMinistry} (${gov.localGovMinistryShort} — ${gov.localGovVoteLabel} · ${gov.localGovLawCitation})`}
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
              {isUg
                ? 'PS MoLG — Local Government Managerial Console (Ben Kumumanya)'
                : `${gov.localGovTitle} — Local Government Managerial Console (${gov.localGovHolder})`}
            </h1>
            <p className="text-xs sm:text-sm text-slate-200 max-w-2xl leading-relaxed font-medium">
              {isUg
                ? 'Strictly restricted to Local Government administration: supervises 146 District CAOs, 10 Cities + KCCA Town Clerks, Sub-Counties (SAS), and 10,595 Parish Chiefs (PDM Pillar VII). Central Ministries & Statutory Utilities are overseen by PS OPM (Vote 003).'
                : `Strictly scoped to ${gov.tier3Plural}, ${gov.tier2Plural}, and ${gov.tier1Plural}. Central Ministries & Statutory Utilities are overseen by ${gov.superadminTitle} (${gov.superadminVoteLabel}), receiving bilateral escalations.`}
            </p>
          </div>

          <div className="hidden sm:flex items-center justify-end shrink-0">
            <TrafficLightLogo size="lg" variant="green-only" />
          </div>
        </div>

        {/* Local Government Macro KPI Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mt-5 pt-4 border-t border-slate-700/80">
          <div className="bg-slate-900/80 backdrop-blur-md p-3 rounded-2xl border border-slate-700">
            <div className="text-[11px] text-slate-300 font-bold">{isUg ? 'Districts & Cities (CAOs/TCs)' : `${rolloutArrangement.targets.l2l3Title.split('/')[0]} Offices`}</div>
            <div className="text-xl font-black text-emerald-400 mt-0.5">
              {districtsData.filter(d => d.status.includes('Active')).length} / {rolloutArrangement.targets.l2l3Target}
            </div>
            <div className="text-[10px] text-slate-300 font-semibold">Active Local Gov Councils</div>
          </div>

          <div className="bg-slate-900/80 backdrop-blur-md p-3 rounded-2xl border border-slate-700">
            <div className="text-[11px] text-slate-300 font-bold">{isUg ? 'Parish Chiefs & PDM Desks' : rolloutArrangement.primaryUnitName}</div>
            <div className="text-xl font-black text-teal-400 mt-0.5">
              {Math.round(rolloutArrangement.targets.l4Target * 0.82).toLocaleString()} / {rolloutArrangement.targets.l4Target.toLocaleString()}
            </div>
            <div className="text-[10px] text-slate-300 font-semibold">Frontline Local Desks</div>
          </div>

          <div className="bg-slate-900/80 backdrop-blur-md p-3 rounded-2xl border border-slate-700">
            <div className="text-[11px] text-slate-300 font-bold">Local Gov Avg Response</div>
            <div className="text-xl font-black text-amber-300 mt-0.5">21.4 Hrs</div>
            <div className="text-[10px] text-slate-300 font-semibold">Target: &lt;48.0 Hrs</div>
          </div>

          <div className="bg-slate-900/80 backdrop-blur-md p-3 rounded-2xl border border-slate-700">
            <div className="text-[11px] text-slate-300 font-bold">Upward {gov.superadminMinistryShort} Escalations</div>
            <div className="text-xl font-black text-rose-300 mt-0.5">{opmEscalations.length} Active</div>
            <div className="text-[10px] text-slate-300 font-semibold">Central MDA Dependencies</div>
          </div>
        </div>
      </div>

      {/* Sovereign Role & Separation-of-Powers Matrix (Clean AI Studio Grid) */}
      <div className="bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] rounded-xl p-4 sm:p-5 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#e3e6ea] dark:border-[#262b36] pb-3">
          <div>
            <div className="text-[11px] font-mono text-emerald-700 dark:text-emerald-400 font-semibold">
              Constitutional Role Architecture · {gov.countryName}
            </div>
            <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
              National Superadmin Authority &amp; Check-and-Balance Boundaries
            </h2>
          </div>
          <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
            Citizen Truth &amp; {gov.ombudsman.shortName} Files Immutable
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <div className="p-3 rounded-lg bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] space-y-1">
            <div className="text-[11px] font-mono font-semibold text-emerald-700 dark:text-emerald-400">
              {gov.superadminMinistryShort} · National Gov Superadmin
            </div>
            <div className="font-semibold text-slate-900 dark:text-white">
              {gov.superadminHolder} ({gov.superadminVoteLabel})
            </div>
            <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
              Cross-sector visibility across central MDAs, utilities, and {gov.tier3Plural.toLowerCase()}. Can re-route cross-agency cases and escalate SLAs; cannot overwrite citizen ratings.
            </p>
          </div>

          <div className="p-3 rounded-lg bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] space-y-1">
            <div className="text-[11px] font-mono font-semibold text-teal-700 dark:text-teal-400">
              {gov.localGovMinistryShort} · Local Gov Domain Admin
            </div>
            <div className="font-semibold text-slate-900 dark:text-white">
              {gov.localGovHolder} ({gov.localGovVoteLabel})
            </div>
            <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
              {isUg
                ? 'Scoped strictly to 146 Districts, 10 Cities, CAOs, Town Clerks & Parishes. Peer domain supervised under OPM national M&E.'
                : `Manages decentralized ${gov.tier3Plural}, ${gov.tier2Plural}, and ${gov.tier1Plural} without central MDA override. Supervised under ${gov.superadminMinistryShort} national M&E.`}
            </p>
          </div>

          <div className="p-3 rounded-lg bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] space-y-1">
            <div className="text-[11px] font-mono font-semibold text-rose-700 dark:text-rose-400">
              {gov.ombudsman.shortName} · Independent Watchdog
            </div>
            <div className="font-semibold text-slate-900 dark:text-white">
              {gov.ombudsman.headName}
            </div>
            <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
              Constitutional anti-graft custody over corruption reports and SHA-256 evidence seals. Exempt from executive edits or suppression.
            </p>
          </div>

          <div className="p-3 rounded-lg bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] space-y-1">
            <div className="text-[11px] font-mono font-semibold text-slate-700 dark:text-slate-300">
              {gov.techInfraAgency} · Technical Infra
            </div>
            <div className="font-semibold text-slate-900 dark:text-white">
              {gov.techInfraHolder}
            </div>
            <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
              Hosting, APIs, national ID bridge, and {isUg ? '*3030# USSD gateways' : 'civic USSD & web gateways'}. Zero mutation rights on citizen tickets, proofs, or ratings.
            </p>
          </div>
        </div>
      </div>

      {/* Ministerial Political Command & Anti-Corruption Oversight Desks */}
      {(() => {
        const desksProfile = getCountryDesksProfile(currentCountry);
        const watchdogDesk = desksProfile.accountingDesks.find((d) => d.code.includes('9999'));
        const watchdogCode = isUg
          ? 'UG-IGG-9999'
          : watchdogDesk?.code || `${currentCountry}-OMBUDSMAN-9999`;
        const cleanLgSlug = ministryCodeSlug.toUpperCase().slice(0, 8);
        const cabMinCode = isUg ? 'UG-MOLG-CABINET-MIN' : `MIN-${cleanLgSlug}-${currentCountry}-2026`;
        const stateMinCode = isUg ? 'UG-MOLG-STATE-MIN' : `STM-${cleanLgSlug}-${currentCountry}-2026`;

        return (
          <div className="bg-white dark:bg-[#161a22] border-2 border-emerald-500/40 dark:border-emerald-500/30 rounded-2xl p-4 sm:p-5 shadow-sm space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 text-[10.5px] font-black uppercase tracking-wider border border-emerald-500/30 flex items-center gap-1.5">
                    <ShieldAlert className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    {isUg
                      ? 'Political Leadership · Constitution Articles 111 & 117'
                      : `Political Leadership · ${gov.cabinetMandateCitation}`}
                  </span>
                  <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                    Coordinated under {gov.superadminMinistryShort} National M&amp;E ({gov.superadminVoteLabel}) &amp; {gov.localGovMinistryShort} Local Gov Domain ({gov.localGovVoteLabel})
                  </span>
                </div>
                <h2 className="text-base sm:text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
                  <span>
                    National M&amp;E, Local Gov Ministerial Desks &amp; {gov.ombudsman.shortName} Separation
                  </span>
                </h2>
              </div>
              <div className="flex items-center gap-2 shrink-0 flex-wrap">
                <button
                  onClick={() => go('ministerial_desk')}
                  className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white transition-colors shadow-sm cursor-pointer"
                >
                  <Scale className="w-3.5 h-3.5" />
                  <span>Open {gov.localGovMinistryShort} Ministerial Desk &rarr;</span>
                </button>
                <button
                  onClick={() => go('gov_audit')}
                  className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-xl bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 border border-rose-300 dark:border-rose-800/60 hover:bg-rose-100 dark:hover:bg-rose-900/40 transition-colors shadow-2xs cursor-pointer"
                >
                  <ShieldAlert className="w-3.5 h-3.5 text-rose-600" />
                  <span>{gov.ombudsman.shortName} Desk</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
              {/* 1. Cabinet Minister */}
              <div className="p-4 rounded-xl bg-gradient-to-br from-emerald-50/70 to-white dark:from-emerald-950/20 dark:to-[#12161f] border border-emerald-300/80 dark:border-emerald-600/40 flex flex-col justify-between space-y-3">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-emerald-600 text-white uppercase tracking-wider">
                      {isUg ? 'Cabinet Minister (Art. 111)' : 'Cabinet Minister (Oversight)'}
                    </span>
                    <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-400">
                      {isUg ? '26 May 2026 – Present' : `${gov.localGovMinistryShort} Mandate`}
                    </span>
                  </div>
                  <h3 className="text-sm font-black text-slate-950 dark:text-white leading-snug">
                    {isUg ? 'Hon. Balaam Barugahara Ateenyi' : gov.cabinetMinisterName}
                  </h3>
                  <p className="text-[11.5px] text-slate-600 dark:text-slate-300 leading-relaxed">
                    <strong>Ministerial Oversight &amp; Anti-Corruption:</strong>{' '}
                    {isUg
                      ? 'Policy leadership to end municipal extortion rings, market cartels, and unauthorized boda stage levies.'
                      : `Policy leadership to eliminate ${gov.tier3UnitLabel.toLowerCase()} service backlogs, extortion rings, and public tender delays.`}
                  </p>
                </div>
                <div className="pt-2 border-t border-emerald-200/60 dark:border-emerald-800/40 space-y-1.5">
                  <button
                    onClick={() => {
                      directLoginWithGovCode(cabMinCode);
                    }}
                    className="w-full text-center text-[11px] font-bold px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white transition-colors flex items-center justify-between cursor-pointer"
                  >
                    <span>Open Cabinet Minister Desk</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                  <div className="text-[10px] font-mono text-emerald-800 dark:text-emerald-300 flex justify-between">
                    <span>Access Code:</span>
                    <code className="font-bold">{cabMinCode}</code>
                  </div>
                </div>
              </div>

              {/* 2. State / Deputy Minister */}
              <div className="p-4 rounded-xl bg-gradient-to-br from-purple-50/70 to-white dark:from-purple-950/20 dark:to-[#12161f] border border-purple-300/80 dark:border-purple-600/40 flex flex-col justify-between space-y-3">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-purple-600 text-white uppercase tracking-wider">
                      {isUg ? 'Minister of State (Art. 117)' : 'Deputy / State Minister'}
                    </span>
                    <span className="text-[10px] font-bold text-purple-700 dark:text-purple-400">
                      {isUg ? '26 May 2026 – Present' : `${gov.tier1Short} Field Audit`}
                    </span>
                  </div>
                  <h3 className="text-sm font-black text-slate-950 dark:text-white leading-snug">
                    {isUg ? 'Hon. Justine Nameere' : gov.stateMinisterName}
                  </h3>
                  <p className="text-[11.5px] text-slate-600 dark:text-slate-300 leading-relaxed">
                    <strong>Grassroots Vigilance &amp; Field Audit:</strong>{' '}
                    {isUg
                      ? 'Unannounced spot-checks on Sub-County Town Agents, Parish Chiefs, and PDM Sacco disbursement books to catch ghost beneficiaries.'
                      : `Unannounced spot-checks on ${gov.tier2Plural}, ${gov.tier1Plural}, and ${gov.fiscalProgramName} disbursement ledgers.`}
                  </p>
                </div>
                <div className="pt-2 border-t border-purple-200/60 dark:border-purple-800/40 space-y-1.5">
                  <button
                    onClick={() => {
                      directLoginWithGovCode(stateMinCode);
                    }}
                    className="w-full text-center text-[11px] font-bold px-2.5 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-700 text-white transition-colors flex items-center justify-between cursor-pointer"
                  >
                    <span>Open State Minister Desk</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                  <div className="text-[10px] font-mono text-purple-800 dark:text-purple-300 flex justify-between">
                    <span>Access Code:</span>
                    <code className="font-bold">{stateMinCode}</code>
                  </div>
                </div>
              </div>

              {/* 3. Independent Constitutional Ombudsman / Watchdog */}
              <div className="p-4 rounded-xl bg-gradient-to-br from-rose-50/70 to-white dark:from-rose-950/20 dark:to-[#12161f] border border-rose-300/80 dark:border-rose-600/40 flex flex-col justify-between space-y-3">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-rose-600 text-white uppercase tracking-wider">
                      {gov.ombudsman.shortName} Watchdog
                    </span>
                    <span className="text-[10px] font-bold text-rose-700 dark:text-rose-400">
                      {gov.ombudsman.constitutionalBasis}
                    </span>
                  </div>
                  <h3 className="text-sm font-black text-slate-950 dark:text-white leading-snug">
                    {gov.ombudsman.headName}
                  </h3>
                  <p className="text-[11.5px] text-slate-600 dark:text-slate-300 leading-relaxed">
                    <strong>Ombudsman &amp; Enforcement:</strong>{' '}
                    {isUg
                      ? 'Section 19 IGG Act powers to freeze accounts, order arrests, and suspend corrupt CAOs who miss service targets.'
                      : gov.ombudsman.mandateSummary}
                  </p>
                </div>
                <div className="pt-2 border-t border-rose-200/60 dark:border-rose-800/40 space-y-1.5">
                  <button
                    onClick={() => go('gov_audit')}
                    className="w-full text-center text-[11px] font-bold px-2.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white transition-colors flex items-center justify-between cursor-pointer"
                  >
                    <span>Open {gov.ombudsman.shortName} Ombudsman Portal</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                  <div className="text-[10px] font-mono text-rose-800 dark:text-rose-300 flex justify-between">
                    <span>Access Code:</span>
                    <code className="font-bold">{watchdogCode}</code>
                  </div>
                </div>
              </div>
            </div>

            {/* Incoming Ministerial Directives & Official Queries */}
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 space-y-3">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-2">
                  <Scale className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <h3 className="text-xs font-black uppercase tracking-wider text-slate-900 dark:text-white">
                    Incoming Ministerial Directives · {gov.superadminMinistryShort} National Escalation Queue ({ministerialDirectives.length})
                  </h3>
                </div>
                <span className="text-[10px] font-mono text-slate-500">
                  National Coordination: {gov.superadminHolder} ({gov.superadminMinistryShort} {gov.superadminVoteLabel})
                </span>
              </div>

              <div className="space-y-2.5">
                {ministerialDirectives.map((d) => (
                  <div
                    key={d.id}
                    className="p-3 rounded-lg bg-white dark:bg-[#161a22] border border-slate-200 dark:border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs"
                  >
                    <div className="space-y-1 max-w-2xl">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono font-bold text-emerald-700 dark:text-emerald-400">
                          {d.directiveRef}
                        </span>
                        <span className="font-semibold text-slate-700 dark:text-slate-300">
                          {d.ministerName} ({d.ministerTitle.includes('Cabinet') ? 'Cabinet Minister' : 'State Minister'})
                        </span>
                        <span className="px-2 py-0.5 rounded text-[9.5px] bg-slate-100 dark:bg-slate-800 font-mono">
                          {d.targetJurisdiction}
                        </span>
                      </div>
                      <div className="font-bold text-slate-900 dark:text-white">
                        {d.subject}
                      </div>
                      <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-snug break-words">
                        <strong>PS Action Required:</strong> {d.psActionRequired}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 flex-wrap">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                          d.status === 'in_execution'
                            ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300'
                            : d.status === 'ps_acknowledged'
                            ? 'bg-blue-100 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300'
                            : 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300'
                        }`}
                      >
                        {d.status.replace(/_/g, ' ')}
                      </span>

                      {d.status !== 'in_execution' && (
                        <button
                          onClick={() => {
                            acknowledgeMinisterialDirectiveByPs(
                              d.id,
                              `${gov.superadminHolder} (${gov.superadminMinistryShort}) flagged funding compliance hold and escalated inspection across MDAs/${gov.tier3Short}s.`,
                              true
                            );
                          }}
                          className="px-2.5 py-1 rounded bg-amber-600 hover:bg-amber-700 text-white text-[10.5px] font-bold transition-colors cursor-pointer"
                          title={`Place an administrative hold notification on the defaulting accounting unit under ${gov.fiscalAct}`}
                        >
                          Issue Funding Hold ({gov.fiscalAct})
                        </button>
                      )}

                      {d.status === 'active' && (
                        <button
                          onClick={() => {
                            acknowledgeMinisterialDirectiveByPs(
                              d.id,
                              `${gov.superadminHolder} (${gov.superadminMinistryShort}) routed inter-agency directive to responsible Accounting Officer.`,
                              false
                            );
                          }}
                          className="px-2.5 py-1 rounded bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-[10.5px] font-bold transition-colors cursor-pointer"
                        >
                          Acknowledge &amp; Route Action
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Historical Reference Note */}
            <div className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between text-xs text-slate-600 dark:text-slate-400 gap-2">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-[10px] font-mono font-bold uppercase text-slate-700 dark:text-slate-300">
                  {gov.localGovMinistryShort} Political Leadership
                </span>
                <span>
                  <strong>Local Government Ministerial Desks:</strong>{' '}
                  <code className="font-mono text-emerald-600 dark:text-emerald-400 font-bold">{cabMinCode}</code> (
                  {isUg ? 'Hon. Balaam Barugahara' : gov.cabinetMinisterName}) &amp;{' '}
                  <code className="font-mono text-purple-600 dark:text-purple-400 font-bold">{stateMinCode}</code> (
                  {isUg ? 'Hon. Justine Nameere' : gov.stateMinisterName}). Sister ministry enrollments are managed under{' '}
                  {gov.superadminMinistryShort} / each Ministry&apos;s own Permanent Secretary.
                </span>
              </div>
              <div className="text-[11px] font-mono shrink-0">
                Domain Admin: <strong>{gov.localGovHolder} ({gov.localGovTitle} · {gov.localGovVoteLabel})</strong>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Local Gov Admin Tab Controls */}
      <div className="flex border-b border-slate-300 dark:border-slate-800 gap-2 overflow-x-auto pb-1 text-xs font-black">
        <button
          onClick={() => setActiveTab('cascade')}
          className={`pb-2.5 px-3.5 font-black transition-all border-b-2 flex items-center gap-2 whitespace-nowrap cursor-pointer ${
            activeTab === 'cascade'
              ? 'border-emerald-600 text-emerald-800 dark:text-emerald-400'
              : 'border-transparent text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
          }`}
        >
          <ShieldAlert className="w-4 h-4 text-emerald-600" />
          Local Gov Supervision &amp; {isUg ? 'CAOs' : `${gov.tier3Short}s`}
        </button>

        <button
          onClick={() => setActiveTab('batch_mint')}
          className={`pb-2.5 px-3.5 font-black transition-all border-b-2 flex items-center gap-2 whitespace-nowrap cursor-pointer ${
            activeTab === 'batch_mint'
              ? 'border-emerald-600 text-emerald-800 dark:text-emerald-400'
              : 'border-transparent text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
          }`}
        >
          <Zap className="w-4 h-4 text-emerald-600" />
          Bulk Local Gov Setup ({gov.tier3Plural} &amp; {gov.tier2Plural})
        </button>

        <button
          onClick={() => setActiveTab('districts')}
          className={`pb-2.5 px-3.5 font-black transition-all border-b-2 flex items-center gap-2 whitespace-nowrap cursor-pointer ${
            activeTab === 'districts'
              ? 'border-emerald-600 text-emerald-800 dark:text-emerald-400'
              : 'border-transparent text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
          }`}
        >
          <Building2 className="w-4 h-4" />
          {isUg ? '146 Districts & Cities Rollout' : `${rolloutArrangement.targets.l2l3Title.split('/')[0]} Local Gov Rollout`} ({filteredDistricts.length})
        </button>

        <button
          onClick={() => setActiveTab('opm_escalations')}
          className={`pb-2.5 px-3.5 font-black transition-all border-b-2 flex items-center gap-2 whitespace-nowrap cursor-pointer ${
            activeTab === 'opm_escalations'
              ? 'border-amber-600 text-amber-700 dark:text-amber-400'
              : 'border-transparent text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
          }`}
        >
          <ArrowLeft className="w-4 h-4 rotate-180 text-amber-600" />
          {gov.superadminMinistryShort} Cross-MDA Escalations ({opmEscalations.length})
        </button>

        <button
          onClick={() => setActiveTab('circulars')}
          className={`pb-2.5 px-3.5 font-black transition-all border-b-2 flex items-center gap-2 whitespace-nowrap cursor-pointer ${
            activeTab === 'circulars'
              ? 'border-emerald-600 text-emerald-800 dark:text-emerald-400'
              : 'border-transparent text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
          }`}
        >
          <FileText className="w-4 h-4" />
          Local Gov Circulars Broadcast
        </button>

        <button
          onClick={() => setActiveTab('pdm')}
          className={`pb-2.5 px-3.5 font-black transition-all border-b-2 flex items-center gap-2 whitespace-nowrap cursor-pointer ${
            activeTab === 'pdm'
              ? 'border-emerald-600 text-emerald-800 dark:text-emerald-400'
              : 'border-transparent text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
          }`}
        >
          <Layers className="w-4 h-4" />
          {rolloutArrangement.lowestOfficerTitle} &amp; {isUg ? 'PDM' : gov.fiscalProgramName} Staff ({rolloutArrangement.targets.l4Target.toLocaleString()})
        </button>
      </div>

      {/* TAB 0: LOCAL GOVERNMENT SUPERVISORY CASCADE */}
      {activeTab === 'cascade' && (
        <div className="space-y-4">
          <RolloutSupervisionStructure mode="local_gov_only" />
        </div>
      )}

      {/* TAB 0.5: LOCAL GOVERNMENT BATCH COMMISSIONING */}
      {activeTab === 'batch_mint' && (
        <div className="space-y-4">
          <SovereignBatchCommissioning country={currentCountry} mode="local_gov_only" />
        </div>
      )}

      {/* TAB 1: DISTRICT ROLLOUT DIRECTORY */}
      {activeTab === 'districts' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white dark:bg-slate-900 p-3.5 rounded-2xl border border-slate-300 dark:border-slate-800 shadow-xs">
            {/* Search Input */}
            <div className="relative flex-1 max-w-sm">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                placeholder={`Search ${gov.tier3UnitLabel}, City, or ${gov.tier3Short}...`}
                value={districtSearch}
                onChange={(e) => setDistrictSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 text-xs font-bold rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-950 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            {/* Region Filters */}
            <div className="flex flex-wrap gap-1.5 items-center">
              <span className="text-[11px] font-black text-slate-700 dark:text-slate-300 mr-1">Region:</span>
              {availableRegions.map((r) => (
                <button
                  key={r}
                  onClick={() => setSelectedRegion(r)}
                  className={`text-[10px] font-black px-3 py-1 rounded-xl transition-all ${
                    selectedRegion === r
                      ? 'bg-emerald-700 dark:bg-emerald-600 text-white shadow-xs'
                      : 'bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-300 dark:border-slate-800 divide-y divide-slate-200 dark:divide-slate-800 shadow-sm max-h-[500px] overflow-y-auto">
            {filteredDistricts.length === 0 ? (
              <div className="p-8 text-center text-slate-500 font-bold text-xs">
                No local government offices found matching your query.
              </div>
            ) : (
              filteredDistricts.map((d) => (
                <div key={d.id} className="p-4 sm:p-4.5 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
                  <div className="space-y-1.5 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-black text-slate-950 dark:text-white">{d.name}</span>
                      <span className={`text-[9.5px] font-black px-2.5 py-0.5 rounded-full ${
                        d.status === 'Active Live' 
                          ? 'bg-emerald-100 text-emerald-950 dark:bg-emerald-950 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700' 
                          : d.status === 'Rollout Phase 2'
                          ? 'bg-teal-100 text-teal-950 dark:bg-teal-950 dark:text-teal-300 border border-teal-300 dark:border-teal-700'
                          : 'bg-amber-100 text-amber-950 dark:bg-amber-950 dark:text-amber-300 border border-amber-300 dark:border-amber-700'
                      }`}>
                        {d.status}
                      </span>
                      <span className="text-[9.5px] mono font-bold text-slate-600 dark:text-slate-400">[{d.id}]</span>
                    </div>

                    <div className="text-xs text-slate-800 dark:text-slate-200 font-medium flex flex-wrap gap-x-3.5 gap-y-1">
                      <span><strong>Lead Officer:</strong> <span className="font-bold text-slate-950 dark:text-white">{d.cao}</span></span>
                      <span>•</span>
                      <span><strong>Coverage:</strong> <span className="font-bold text-slate-950 dark:text-white">{d.activeNodes}</span></span>
                      <span>•</span>
                      <span><strong>48h On-Time Rate:</strong> <span className="font-black text-emerald-700 dark:text-emerald-400">{d.sla}</span></span>
                      <span>•</span>
                      <span><strong>Rating:</strong> <span className="font-bold text-amber-700 dark:text-amber-300">{d.csatScore}/5.0</span></span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                    <button
                      onClick={() => setInspectingDistrict(d)}
                      className="text-xs font-black px-3.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 transition-all flex items-center gap-1.5 shadow-2xs"
                    >
                      <Activity className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
                      <span>Inspect Office</span>
                    </button>
                    <button
                      onClick={() => setAuditingDistrict(d)}
                      className="text-xs font-black px-3.5 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white transition-all flex items-center gap-1.5 shadow-xs"
                    >
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>Audit {gov.tier3Short}</span>
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 2: UPWARD & BILATERAL OPM CROSS-MDA ESCALATIONS (STRICTLY SCOPED LOCAL GOV BOUNDARY) */}
      {activeTab === 'opm_escalations' && (
        <div className="space-y-4">
          <div className="p-4 bg-amber-50 dark:bg-amber-950/30 border border-amber-300 dark:border-amber-800 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-amber-950 dark:text-amber-100 leading-relaxed font-semibold">
            <div className="space-y-0.5">
              <strong className="text-sm font-black text-amber-950 dark:text-amber-200 block">
                {isUg
                  ? 'Bilateral Cross-MDA Escalations → PS OPM (Dunstan Balaba · Vote 003)'
                  : `Upward Cross-Agency Escalations → ${gov.superadminTitle}`}
              </strong>
              <span>
                {isUg
                  ? 'PS MoLG supervises Local Governments (146 Districts, 10 Cities, CAOs, Town Clerks & Parishes) under Cap. 243. Central agencies (NWSC water mains, UEDCL power grid, UNRA trunk roads, NMS medicines) sit outside Local Gov jurisdiction and are escalated bilaterally to PS OPM (National Superadmin).'
                  : `Escalate central utility or line-ministry bottlenecks affecting ${gov.tier3Plural} directly to ${gov.superadminTitle} for inter-ministerial action.`}
              </span>
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!opmEscalationSummary.trim()) {
                toast('Describe the central MDA dependency blocking local delivery', 'amber');
                return;
              }
              const ref = `${ministryCodeSlug}-ESC-${Math.floor(100 + Math.random() * 899)}`;
              setOpmEscalations((prev) => [
                {
                  id: `esc-${Date.now()}`,
                  ref,
                  localGovUnit: opmEscalationUnit,
                  targetCentralMda: opmEscalationTargetMda,
                  summary: opmEscalationSummary.trim(),
                  status: `Escalated to ${gov.superadminTitle} (${gov.superadminVoteLabel})`,
                  timestamp: 'Just now',
                },
                ...prev,
              ]);
              logAudit(
                'molg_to_opm_escalation',
                ref,
                `${gov.localGovTitle} (${user?.officer_name || gov.localGovHolder}) escalated ${opmEscalationTargetMda} bottleneck in ${opmEscalationUnit} to ${gov.superadminTitle} (${gov.superadminVoteLabel}): ${opmEscalationSummary.trim()}`,
                currentCountry
              );
              setOpmEscalationSummary('');
              toast(`Cross-MDA escalation ${ref} dispatched to ${gov.superadminTitle} (${gov.superadminVoteLabel})!`, 'emerald');
            }}
            className="bg-white dark:bg-slate-900 p-4 sm:p-5 rounded-3xl border border-slate-300 dark:border-slate-800 space-y-3"
          >
            <div className="text-xs font-black uppercase tracking-wider text-slate-900 dark:text-white">
              Log Upward Escalation to {gov.superadminTitle} ({gov.superadminVoteLabel})
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">Affected Local Government</label>
                <SearchableSelect
                  ariaLabel="Affected Local Government"
                  searchPlaceholder={`Search ${gov.tier3UnitLabel.toLowerCase()} or city...`}
                  value={opmEscalationUnit}
                  onChange={setOpmEscalationUnit}
                  triggerClassName="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border-slate-300 dark:border-slate-700 font-bold"
                  options={districtsData.map((d) => ({ value: d.name, label: `${d.name} (${d.cao})` }))}
                />
              </div>
              <div>
                <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">Responsible Central MDA / Utility</label>
                <SearchableSelect
                  ariaLabel="Responsible Central MDA"
                  searchPlaceholder="Search central ministry or utility..."
                  allowCustom
                  value={opmEscalationTargetMda}
                  onChange={setOpmEscalationTargetMda}
                  triggerClassName="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border-slate-300 dark:border-slate-700 font-bold"
                  options={
                    isUg
                      ? [
                          { value: 'NWSC (National Water & Sewerage Corp)', label: 'NWSC — Water Mains & Sewerage' },
                          { value: 'UEDCL / Umeme Distribution Grid', label: 'UEDCL — Power Grid & Transformers' },
                          { value: 'UNRA / Ministry of Works (Trunk Roads)', label: 'UNRA / MoWT — National Trunk Roads' },
                          { value: 'NMS / Ministry of Health (Medicines)', label: 'NMS / MoH — Central Medical Supplies' },
                          { value: 'MoFPED (PFMA S.45 / DDEG Exchequer Release)', label: 'MoFPED — Treasury / DDEG Grant Hold' },
                        ]
                      : [
                          { value: gov.utilityAgency.waterName, label: `${gov.utilityAgency.waterName} — Water Mains & Sanitation` },
                          { value: gov.utilityAgency.powerName, label: `${gov.utilityAgency.powerName} — Power Grid & Substations` },
                          { value: gov.utilityAgency.roadsName, label: `${gov.utilityAgency.roadsName} — National Trunk Roads` },
                          { value: 'Ministry of Health (Central Medical Supply)', label: 'Ministry of Health — Central Medical Supplies' },
                          { value: `${gov.treasuryMinistryShort} (${gov.fiscalAct} / ${gov.fiscalGrantName})`, label: `${gov.treasuryMinistryShort} — Treasury / Grant Release` },
                        ]
                  }
                />
              </div>
            </div>
            <div>
              <label className="font-bold text-slate-700 dark:text-slate-300 text-xs block mb-1">
                Escalation Memo for {gov.superadminTitle}
              </label>
              <textarea
                rows={2}
                value={opmEscalationSummary}
                onChange={(e) => setOpmEscalationSummary(e.target.value)}
                placeholder={`Explain how the central utility/agency backlog impacts ${gov.tier3UnitLabel.toLowerCase()} or ${gov.tier1UnitLabel.toLowerCase()} service delivery...`}
                className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-xs"
              />
            </div>
            <div className="flex justify-end">
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-black flex items-center gap-1.5 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Escalate to {gov.superadminTitle} ({gov.superadminVoteLabel})</span>
              </button>
            </div>
          </form>

          <div className="space-y-2.5">
            {opmEscalations.map((esc) => (
              <div
                key={esc.id}
                className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-300 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono font-black text-amber-700 dark:text-amber-400">{esc.ref}</span>
                    <span className="font-bold text-slate-900 dark:text-white">{esc.localGovUnit}</span>
                    <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-mono text-[10px]">
                      → {esc.targetCentralMda}
                    </span>
                  </div>
                  <p className="text-slate-600 dark:text-slate-300 leading-snug">{esc.summary}</p>
                </div>
                <div className="text-right shrink-0">
                  <div className="px-2.5 py-1 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-700 dark:text-amber-300 font-mono text-[10px] font-bold">
                    {esc.status}
                  </div>
                  <div className="text-[10px] text-slate-400 font-mono mt-1">{esc.timestamp}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: MINISTERIAL CIRCULARS BROADCAST */}
      {activeTab === 'circulars' && (
        <form onSubmit={handleBroadcastCircular} className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-300 dark:border-slate-800 space-y-4 shadow-sm">
          <div className="space-y-1">
            <h3 className="text-base font-black text-slate-950 dark:text-white flex items-center gap-2">
              <Send className="w-4 h-4 text-emerald-600" />
              Direct Official Directive Broadcast
            </h3>
            <p className="text-xs text-slate-700 dark:text-slate-300 font-medium">
              {isUg
                ? 'Send official executive directives to all 146 Chief Administrative Officers (CAOs), City Town Clerks, and Parish Chiefs with verified delivery receipts.'
                : `Send official executive directives across ${gov.countryName} to all ${rolloutArrangement.targets.l2l3Target.toLocaleString()} ${gov.tier3Plural} and ${rolloutArrangement.targets.l4Target.toLocaleString()} ${gov.tier1Plural} with verified delivery receipts.`}
            </p>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-black text-slate-900 dark:text-slate-100">Directive Reference & Subject</label>
            <input
              type="text"
              value={circularSubject}
              onChange={(e) => setCircularSubject(e.target.value)}
              placeholder={`e.g. ${ministryCodeSlug}/ADM/104/2026: Mandatory 48-Hour Citizen Service Standard`}
              className="w-full text-xs p-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-950 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 font-bold"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-black text-slate-900 dark:text-slate-100">Directive Message</label>
            <textarea
              rows={4}
              value={circularText}
              onChange={(e) => setCircularText(e.target.value)}
              placeholder="Enter official instructions, response deadlines, and next steps for local offices that miss targets..."
              className="w-full text-xs p-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-950 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium leading-relaxed"
            />
          </div>

          {/* Channel Selectors */}
          <div className="space-y-1.5">
            <label className="text-xs font-black text-slate-900 dark:text-slate-100">Delivery Channels</label>
            <div className="flex gap-2">
              {[
                { id: 'sms', label: 'GSM SMS Gateway' },
                { id: 'whatsapp', label: 'Official WhatsApp Push' },
                { id: 'ussd_push', label: 'USSD Flash Broadcast' },
              ].map((ch) => (
                <button
                  type="button"
                  key={ch.id}
                  onClick={() =>
                    setSelectedChannels((prev) =>
                      prev.includes(ch.id) ? prev.filter((c) => c !== ch.id) : [...prev, ch.id]
                    )
                  }
                  className={`text-[11px] font-bold px-3 py-1.5 rounded-xl border transition-colors ${
                    selectedChannels.includes(ch.id)
                      ? 'bg-emerald-100 dark:bg-emerald-950/80 border-emerald-500 text-emerald-800 dark:text-emerald-300'
                      : 'bg-slate-100 dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {ch.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between pt-2 gap-2">
            <div className="text-[11px] font-bold text-slate-700 dark:text-slate-300">
              Target Audience:{' '}
              <strong className="text-slate-950 dark:text-white">
                {isUg
                  ? '146 CAOs + 10 City Clerks + 10,595 Parish Chiefs'
                  : `${rolloutArrangement.targets.l2l3Target.toLocaleString()} ${gov.tier3Plural} + ${gov.tier2Plural} + ${rolloutArrangement.targets.l4Target.toLocaleString()} ${gov.tier1Plural}`}
              </strong>
            </div>

            <button
              type="submit"
              disabled={isBroadcasting}
              className="px-5 py-2.5 bg-emerald-700 hover:bg-emerald-600 disabled:opacity-50 text-white text-xs font-black rounded-xl transition-all shadow-xs flex items-center gap-2"
            >
              {isBroadcasting ? (
                <>
                  <Radio className="w-4 h-4" />
                  Broadcasting Nationwide...
                </>
              ) : broadcastSuccess ? (
                <>
                  <Check className="w-4 h-4" />
                  Broadcast Delivered!
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  Broadcast Circular
                </>
              )}
            </button>
          </div>

          {/* Live Dispatched Notification Queue */}
          {liveQueue.length > 0 && (
            <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black uppercase text-slate-800 dark:text-slate-200">
                  Live Dispatch Ledger & Delivery Receipts ({liveQueue.length})
                </span>
                <span className="text-[10px] mono text-emerald-600 dark:text-emerald-400 font-bold">
                  High Delivery Rate (99.8%)
                </span>
              </div>
              <div className="max-h-48 overflow-y-auto space-y-1.5 pr-1">
                {liveQueue.slice(0, 10).map((item, idx) => (
                  <div
                    key={idx}
                    className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-[11px] flex items-center justify-between"
                  >
                    <div>
                      <span className="font-black text-slate-900 dark:text-slate-100">{item.targetChiefName}</span>
                      <span className="text-slate-500 dark:text-slate-400 ml-1.5">
                        ({item.parishName}, {item.targetDistrict})
                      </span>
                      <span className="text-[10px] mono text-slate-400 ml-2">[{item.channel.toUpperCase()}]</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] mono text-slate-500">{item.deliveryLatencyMs || 95}ms</span>
                      <span className="px-2 py-0.5 rounded-md bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 text-[10px] font-bold">
                        Delivered
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </form>
      )}

      {/* TAB 4: LOWEST ACCOUNTING OFFICER & STAFF COMMAND HUB */}
      {activeTab === 'pdm' && (
        <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-300 dark:border-slate-800 space-y-5 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 text-[10.5px] font-black uppercase">
                <ShieldCheck className="w-3.5 h-3.5" />
                Local Field Officer Level
              </div>
              <h3 className="text-base font-black text-slate-950 dark:text-white flex items-center gap-2">
                <Layers className="w-4 h-4 text-teal-600" />
                {rolloutArrangement.lowestOfficerTitle} Staff Roster & Operational Hub ({rolloutArrangement.lowestOfficerUnit})
              </h3>
              <p className="text-xs text-slate-700 dark:text-slate-300 font-medium max-w-3xl">
                Local field operations for {isUg ? 'Ministry of Local Government (MoLG — Vote 011)' : rolloutArrangement.superadminMinistry}: Authorizing, assigning, and tracking field staff reporting directly to the {rolloutArrangement.lowestOfficerTitle} across all {rolloutArrangement.lowestOfficerUnit}s.
              </p>
            </div>

            <button
              onClick={() => {
                setStaffTargetDistrict(districtsData[0] || null);
                setStaffUnit(districtsData[0]?.chiefsRoster[0]?.ward || rolloutArrangement.lowestOfficerUnit);
                setStaffRole(rolloutArrangement.lowestOfficerTeamRoles?.[0]?.role || 'Field Staff');
                setIsStaffModalOpen(true);
              }}
              className="px-4 py-2.5 bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-black rounded-xl transition-all flex items-center gap-2 shrink-0 shadow-sm cursor-pointer"
            >
              <UserPlus className="w-4 h-4" />
              <span>Appoint Grassroots Staff</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="p-3.5 bg-slate-50 dark:bg-slate-800/80 rounded-2xl border border-slate-300 dark:border-slate-700">
              <div className="text-[11px] text-slate-700 dark:text-slate-300 font-bold">{rolloutArrangement.lowestOfficerUnit}s Active</div>
              <div className="text-lg font-black text-emerald-700 dark:text-emerald-400">
                {Math.round(rolloutArrangement.targets.l4Target * 0.82).toLocaleString()} / {rolloutArrangement.targets.l4Target.toLocaleString()}
              </div>
              <div className="text-[10px] text-slate-600 dark:text-slate-400 font-semibold">82.0% Operational Grassroots Desks</div>
            </div>

            <div className="p-3.5 bg-slate-50 dark:bg-slate-800/80 rounded-2xl border border-slate-300 dark:border-slate-700">
              <div className="text-[11px] text-slate-700 dark:text-slate-300 font-bold">Field Inquiries Handled</div>
              <div className="text-lg font-black text-teal-700 dark:text-teal-400">14,290 Cases</div>
              <div className="text-[10px] text-slate-600 dark:text-slate-400 font-semibold">92.3% Resolved at Grassroots Level</div>
            </div>

            <div className="p-3.5 bg-slate-50 dark:bg-slate-800/80 rounded-2xl border border-slate-300 dark:border-slate-700">
              <div className="text-[11px] text-slate-700 dark:text-slate-300 font-bold">Offline USSD / Sync Rate</div>
              <div className="text-lg font-black text-amber-700 dark:text-amber-400">81.4% Direct Uplink</div>
              <div className="text-[10px] text-slate-600 dark:text-slate-400 font-semibold">Live sync to National Hub</div>
            </div>
          </div>

          {/* Local Field Roles Grid */}
          {rolloutArrangement.lowestOfficerTeamRoles && rolloutArrangement.lowestOfficerTeamRoles.length > 0 && (
            <div className="space-y-3 pt-2">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-black uppercase tracking-wider text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-emerald-600" />
                  Field Staff Roles Under {rolloutArrangement.lowestOfficerTitle}
                </h4>
                <span className="text-[11px] font-bold text-slate-500">
                  {rolloutArrangement.lowestOfficerTeamRoles.length} Role Profiles Defined
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {rolloutArrangement.lowestOfficerTeamRoles.map((roleObj, idx) => (
                  <div
                    key={idx}
                    className="p-3 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-2xl flex items-center justify-between gap-3"
                  >
                    <div className="space-y-0.5">
                      <div className="text-xs font-black text-slate-900 dark:text-white flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                        {roleObj.role}
                      </div>
                      <div className="text-[11px] text-slate-600 dark:text-slate-400 font-medium">
                        {roleObj.description}
                      </div>
                    </div>

                    <button
                      onClick={() => {
                        setStaffTargetDistrict(districtsData[0] || null);
                        setStaffRole(roleObj.role);
                        setStaffUnit(districtsData[0]?.chiefsRoster[0]?.ward || rolloutArrangement.lowestOfficerUnit);
                        setIsStaffModalOpen(true);
                      }}
                      className="px-2.5 py-1.5 bg-slate-200 dark:bg-slate-700 hover:bg-emerald-600 hover:text-white text-slate-800 dark:text-slate-200 text-[10.5px] font-black rounded-lg transition-colors shrink-0 cursor-pointer"
                    >
                      + Appoint
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Active Field Personnel Ledger */}
          <div className="space-y-2 pt-2">
            <h4 className="text-xs font-black uppercase tracking-wider text-slate-800 dark:text-slate-200 flex items-center justify-between">
              <span>Live {rolloutArrangement.lowestOfficerTitle} Roster & Live Offices</span>
              <span className="text-[11px] text-emerald-700 dark:text-emerald-400 lowercase font-mono">
                sync active · all stations online
              </span>
            </h4>

            <div className="bg-slate-50 dark:bg-slate-800/80 rounded-2xl border border-slate-200 dark:border-slate-700 divide-y divide-slate-200 dark:divide-slate-700">
              {districtsData.flatMap((d) =>
                (d.chiefsRoster || []).map((chief, cIdx) => (
                  <div key={`${d.id}-${cIdx}`} className="p-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className="font-black text-slate-950 dark:text-white">{chief.name}</span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200">
                          {rolloutArrangement.lowestOfficerTitle}
                        </span>
                        <span className="text-slate-500 dark:text-slate-400">· {chief.ward} ({d.name})</span>
                      </div>
                      <div className="text-[10.5px] text-slate-600 dark:text-slate-400 flex items-center gap-2">
                        <span>Status: <strong className="text-emerald-700 dark:text-emerald-400">{chief.status}</strong></span>
                        <span>•</span>
                        <span>Staff Deployed: <strong>{chief.staffCount || 4} Field Personnel</strong></span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => toast(`Checked live connection for ${chief.name} (${chief.ward})`, 'emerald')}
                        className="px-2.5 py-1 rounded-lg bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 text-[10.5px] font-black text-slate-800 dark:text-slate-200"
                      >
                        Check Status
                      </button>
                      <button
                        onClick={() => {
                          setStaffTargetDistrict(d);
                          setStaffUnit(chief.ward);
                          setIsStaffModalOpen(true);
                        }}
                        className="px-2.5 py-1 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-[10.5px] font-black text-white"
                      >
                        + Add Staff
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="p-4 bg-slate-100 dark:bg-slate-800 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-0.5">
              <div className="text-xs font-black text-slate-950 dark:text-white">
                Download Official {rolloutArrangement.lowestOfficerTitle} Staff Report
              </div>
              <div className="text-[11px] text-slate-700 dark:text-slate-300 font-medium">
                Complete export with officer names, office locations, and administrative signoffs.
              </div>
            </div>
            <button
              onClick={() => toast(`Official ${rolloutArrangement.lowestOfficerTitle} staff report exported successfully.`, 'emerald')}
              className="px-4 py-2 bg-teal-700 hover:bg-teal-600 text-white text-xs font-black rounded-xl transition-colors flex items-center gap-1.5 shrink-0 shadow-xs cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Export CSV</span>
            </button>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 1. INSPECT NODE MODAL / FLYOUT */}
      {/* ========================================================================= */}
      {inspectingDistrict && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3.5 sm:p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-5 sm:p-6 space-y-4 shadow-2xl">
            <div className="flex items-start justify-between border-b border-slate-200 dark:border-slate-800 pb-3 gap-2">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-black px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950 text-emerald-900 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700 uppercase">
                    {inspectingDistrict.region} REGION
                  </span>
                  <span className="text-xs mono font-black text-slate-600 dark:text-slate-400">Office ID: {inspectingDistrict.id}</span>
                </div>
                <h3 className="text-lg sm:text-xl font-black text-slate-950 dark:text-white">{inspectingDistrict.name}</h3>
                <p className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  Lead Officer: <strong className="text-slate-950 dark:text-white">{inspectingDistrict.cao}</strong>
                </p>
              </div>

              <button
                onClick={() => setInspectingDistrict(null)}
                className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* 3-Signal Bar */}
            <div className="grid grid-cols-3 gap-2.5">
              <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-2xl text-center">
                <div className="text-[10px] font-bold text-emerald-800 dark:text-emerald-300">Resolved Green Signals</div>
                <div className="text-lg font-black text-emerald-700 dark:text-emerald-400 mt-0.5">{inspectingDistrict.greenSignals}</div>
                <div className="text-[9px] text-emerald-600 dark:text-emerald-400">Citizen Verified</div>
              </div>
              <div className="p-3 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 rounded-2xl text-center">
                <div className="text-[10px] font-bold text-amber-800 dark:text-amber-300">Active (In Progress)</div>
                <div className="text-lg font-black text-amber-700 dark:text-amber-400 mt-0.5">{inspectingDistrict.amberSignals}</div>
                <div className="text-[9px] text-amber-600 dark:text-amber-400">Within 48h Window</div>
              </div>
              <div className="p-3 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 rounded-2xl text-center">
                <div className="text-[10px] font-bold text-rose-800 dark:text-rose-300">Overdue Red Signals</div>
                <div className="text-lg font-black text-rose-700 dark:text-rose-400 mt-0.5">{inspectingDistrict.redSignals}</div>
                <div className="text-[9px] text-rose-600 dark:text-rose-400">Requires {gov.superadminTitle} Directive</div>
              </div>
            </div>

            {/* Sub-National Divisions Inspection */}
            <div className="space-y-2">
              <h4 className="text-xs font-black uppercase tracking-wider text-slate-800 dark:text-slate-200">
                {gov.tier2UnitLabel} / Municipal Divisions ({inspectingDistrict.subCounties.length})
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {inspectingDistrict.subCounties.map((sc: string, idx: number) => (
                  <span key={idx} className="text-[11px] font-bold px-2.5 py-1 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 inline-flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-emerald-600" />
                    <span>{sc}</span>
                  </span>
                ))}
              </div>
            </div>

            {/* Lowest Accounting Officer & Field Telemetry Roster */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-black uppercase tracking-wider text-slate-800 dark:text-slate-200">
                  {rolloutArrangement.lowestOfficerTitle} Live Status & Field Staff
                </h4>
                <button
                  onClick={() => {
                    setStaffTargetDistrict(inspectingDistrict);
                    setStaffUnit(inspectingDistrict.chiefsRoster[0]?.ward || rolloutArrangement.lowestOfficerUnit);
                    setIsStaffModalOpen(true);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white text-[10px] font-black flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3 h-3" />
                  <span>Appoint Staff</span>
                </button>
              </div>

              <div className="bg-slate-50 dark:bg-slate-800/80 rounded-2xl border border-slate-200 dark:border-slate-700 divide-y divide-slate-200 dark:divide-slate-700">
                {inspectingDistrict.chiefsRoster.map((c: any, idx: number) => (
                  <div key={idx} className="p-2.5 flex items-center justify-between text-xs">
                    <div>
                      <span className="font-black text-slate-950 dark:text-white">{c.name}</span>
                      <span className="text-slate-500 dark:text-slate-400 ml-1.5">({c.ward})</span>
                    </div>
                    <span className="text-[10px] font-black px-2 py-0.5 rounded-md bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300">
                      {c.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Action Bar */}
            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handlePingNode(inspectingDistrict)}
                  className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-black text-slate-900 dark:text-slate-100 flex items-center gap-1.5 transition-colors"
                >
                  <Server className="w-3.5 h-3.5 text-teal-600" />
                  <span>Check Connection</span>
                </button>
                <button
                  onClick={() => handleDispatchInspection(inspectingDistrict)}
                  className="px-3 py-1.5 rounded-xl bg-teal-700 hover:bg-teal-600 text-xs font-black text-white flex items-center gap-1.5 transition-colors"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Dispatch Inspection Team</span>
                </button>
              </div>

              <button
                onClick={() => {
                  setAuditingDistrict(inspectingDistrict);
                  setInspectingDistrict(null);
                }}
                className="px-4 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-xs font-black text-white flex items-center gap-1.5 transition-colors"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Open {gov.tier3Short} Audit Report →</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 2. AUDIT CAO COMPLIANCE SCORECARD MODAL */}
      {/* ========================================================================= */}
      {auditingDistrict && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3.5 sm:p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-5 sm:p-6 space-y-4.5 shadow-2xl">
            <div className="flex items-start justify-between border-b border-slate-200 dark:border-slate-800 pb-3 gap-2">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-black px-2.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-950 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700 uppercase">
                    OFFICIAL AUDIT REPORT
                  </span>
                  <span className="text-xs mono font-black text-slate-600 dark:text-slate-400">{auditingDistrict.id}</span>
                </div>
                <h3 className="text-lg sm:text-xl font-black text-slate-950 dark:text-white">
                  Lead Officer Compliance Audit: {auditingDistrict.cao}
                </h3>
                <p className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  Area: <strong className="text-slate-950 dark:text-white">{auditingDistrict.name}</strong>
                </p>
              </div>

              <button
                onClick={() => setAuditingDistrict(null)}
                className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* 4 Pillars Adherence Matrix */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div className="p-3 bg-slate-50 dark:bg-slate-800/80 rounded-2xl border border-slate-200 dark:border-slate-700 text-center">
                <div className="text-[10px] font-bold text-slate-600 dark:text-slate-400">48h Response Target</div>
                <div className="text-lg font-black text-emerald-700 dark:text-emerald-400 mt-0.5">{auditingDistrict.sla}</div>
                <div className="text-[9px] text-emerald-600 dark:text-emerald-400">Target &gt;90%</div>
              </div>
              <div className="p-3 bg-slate-50 dark:bg-slate-800/80 rounded-2xl border border-slate-200 dark:border-slate-700 text-center">
                <div className="text-[10px] font-bold text-slate-600 dark:text-slate-400">{isUg ? 'PDM Target' : `${gov.tier1Short} Target`}</div>
                <div className="text-lg font-black text-teal-700 dark:text-teal-400 mt-0.5">{auditingDistrict.pdmSaccoClearance}</div>
                <div className="text-[9px] text-teal-600 dark:text-teal-400">{isUg ? 'Parish SACCO Target' : `${gov.tier1UnitLabel} Service Target`}</div>
              </div>
              <div className="p-3 bg-slate-50 dark:bg-slate-800/80 rounded-2xl border border-slate-200 dark:border-slate-700 text-center">
                <div className="text-[10px] font-bold text-slate-600 dark:text-slate-400">Citizen Rating</div>
                <div className="text-lg font-black text-amber-700 dark:text-amber-300 mt-0.5">{auditingDistrict.csatScore}/5.0</div>
                <div className="text-[9px] text-amber-600 dark:text-amber-400">Verified Feedback</div>
              </div>
              <div className="p-3 bg-slate-50 dark:bg-slate-800/80 rounded-2xl border border-slate-200 dark:border-slate-700 text-center">
                <div className="text-[10px] font-bold text-slate-600 dark:text-slate-400">{isUg ? 'DDEG Grant Audit' : 'Fiscal Grant Audit'}</div>
                <div className="text-xs font-black text-slate-900 dark:text-slate-100 mt-1">{auditingDistrict.ddegCompliance}</div>
                <div className="text-[9px] text-slate-500">Treasury Verified</div>
              </div>
            </div>

            {/* Compliance Summary & Log */}
            <div className="p-3.5 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-2 text-xs">
              <div className="font-black text-slate-950 dark:text-white flex items-center gap-1.5">
                <FileCheck className="w-4 h-4 text-emerald-600" />
                <span>Auditor Note to {gov.superadminTitle}</span>
              </div>
              <p className="text-slate-700 dark:text-slate-300 leading-relaxed font-medium">
                The Lead Officer for <strong>{auditingDistrict.name}</strong> maintains an average response speed of <strong>{auditingDistrict.avgResponseHours} hours</strong>, closing {auditingDistrict.casesResolved} out of {auditingDistrict.casesLogged} reported public issues. Total {gov.tier1UnitLabel.toLowerCase()} office coverage is verified at {auditingDistrict.activeNodes}.
              </p>
            </div>

            {/* Official Lead Admin Actions */}
            <div className="space-y-2 pt-1">
              <h4 className="text-xs font-black uppercase tracking-wider text-slate-800 dark:text-slate-200">
                Execute {gov.superadminTitle} Official Actions
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <button
                  onClick={() => handleIssueSummons(auditingDistrict)}
                  className="p-2.5 bg-rose-50 dark:bg-rose-950/50 hover:bg-rose-100 dark:hover:bg-rose-900/60 border border-rose-300 dark:border-rose-800 rounded-xl text-rose-900 dark:text-rose-200 text-xs font-black flex items-center justify-center gap-1.5 transition-colors"
                >
                  <ShieldAlert className="w-3.5 h-3.5 text-rose-600" />
                  <span>Issue Formal Summons</span>
                </button>
                <button
                  onClick={() => handleIssueSanction(auditingDistrict)}
                  className="p-2.5 bg-amber-50 dark:bg-amber-950/50 hover:bg-amber-100 dark:hover:bg-amber-900/60 border border-amber-300 dark:border-amber-800 rounded-xl text-amber-900 dark:text-amber-200 text-xs font-black flex items-center justify-center gap-1.5 transition-colors"
                >
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                  <span>Issue Sanction Warning</span>
                </button>
                <button
                  onClick={() => handleIssueCommendation(auditingDistrict)}
                  className="p-2.5 bg-emerald-50 dark:bg-emerald-950/50 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 border border-emerald-300 dark:border-emerald-800 rounded-xl text-emerald-900 dark:text-emerald-200 text-xs font-black flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Award className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Award Service Praise</span>
                </button>
              </div>
            </div>

            {/* Footer / Export */}
            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <span className="text-[10px] mono text-slate-500">
                Official {gov.localGovMinistryShort} ({gov.localGovVoteLabel}) Local Gov Oversight Desk
              </span>
              <button
                onClick={() => handleExportDossier(auditingDistrict)}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 dark:bg-slate-100 dark:hover:bg-white text-white dark:text-slate-900 text-xs font-black rounded-xl transition-colors flex items-center gap-1.5 shadow-xs"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export Audit Report (PDF)</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 4. APPOINT LOWEST ACCOUNTING OFFICER STAFF MODAL */}
      {/* ========================================================================= */}
      {isStaffModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3.5 sm:p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 rounded-3xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-5 sm:p-6 space-y-4.5 shadow-2xl">
            <div className="flex items-start justify-between border-b border-slate-200 dark:border-slate-800 pb-3 gap-2">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-black px-2.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-950 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700 uppercase">
                    Grassroots Staff Appointment
                  </span>
                  <span className="text-xs mono font-black text-slate-600 dark:text-slate-400">
                    {rolloutArrangement.lowestOfficerUnit}
                  </span>
                </div>
                <h3 className="text-lg sm:text-xl font-black text-slate-950 dark:text-white">
                  Appoint Field Staff Under {rolloutArrangement.lowestOfficerTitle}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 font-medium">
                  {staffTargetDistrict ? `${staffTargetDistrict.name}` : `National Public Infrastructure`}
                </p>
              </div>

              <button
                onClick={() => {
                  setIsStaffModalOpen(false);
                  setIssuedStaffCode(null);
                  setStaffName('');
                  setStaffPhone('');
                }}
                className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {issuedStaffCode ? (
              <div className="p-4 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-800 rounded-2xl space-y-3">
                <div className="flex items-center gap-2 text-emerald-800 dark:text-emerald-300">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                  <span className="font-black text-sm">Access Code Created & Field Access Granted!</span>
                </div>
                <p className="text-xs text-slate-700 dark:text-slate-300">
                  Provide this one-time enrollment code to the appointed officer for login or offline USSD sync:
                </p>
                <div className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-emerald-300 dark:border-emerald-800 flex items-center justify-between">
                  <span className="text-sm font-mono font-black text-emerald-700 dark:text-emerald-400 tracking-wider">
                    {issuedStaffCode}
                  </span>
                  <button
                    onClick={() => {
                      navigator.clipboard?.writeText(issuedStaffCode)?.catch?.(() => {});
                      toast('Access code copied to clipboard', 'emerald');
                    }}
                    className="text-xs font-bold text-slate-700 dark:text-slate-300 hover:text-emerald-600 px-2 py-1 rounded bg-slate-100 dark:bg-slate-800 cursor-pointer"
                  >
                    Copy
                  </button>
                </div>
                <button
                  onClick={() => {
                    setIsStaffModalOpen(false);
                    setIssuedStaffCode(null);
                    setStaffName('');
                    setStaffPhone('');
                  }}
                  className="w-full py-2 bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-black rounded-xl transition-colors cursor-pointer"
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={handleIssueStaffCredential} className="space-y-3.5">
                <div className="space-y-1">
                  <label className="text-xs font-black text-slate-800 dark:text-slate-200">
                    Officer Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={staffName}
                    onChange={(e) => setStaffName(e.target.value)}
                    placeholder="e.g. John Mukasa / Maria Rossi"
                    className="w-full text-xs font-bold px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-950 dark:text-white focus:outline-emerald-600"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-black text-slate-800 dark:text-slate-200">
                    Field Role *
                  </label>
                  <SearchableSelect
                    ariaLabel="Field Role"
                    searchPlaceholder="Search field role..."
                    allowCustom
                    value={staffRole}
                    onChange={setStaffRole}
                    triggerClassName="px-3 py-2 rounded-xl border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-bold"
                    options={[
                      ...(rolloutArrangement.lowestOfficerTeamRoles || []).map((tr) => ({
                        value: tr.role,
                        label: tr.role,
                      })),
                      { value: 'Grassroots Community Liaison', label: 'Grassroots Community Liaison' },
                      { value: 'Field Inspection Officer', label: 'Field Inspection Officer' },
                    ]}
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-black text-slate-800 dark:text-slate-200">
                    Assigned {rolloutArrangement.lowestOfficerUnit} / Office Area
                  </label>
                  <input
                    type="text"
                    value={staffUnit}
                    onChange={(e) => setStaffUnit(e.target.value)}
                    placeholder={`e.g. ${gov.sampleJurisdictions[0] || rolloutArrangement.lowestOfficerUnit} Desk`}
                    className="w-full text-xs font-bold px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-950 dark:text-white focus:outline-emerald-600"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-black text-slate-800 dark:text-slate-200">
                    Official Mobile / USSD Phone Number (Optional)
                  </label>
                  <input
                    type="tel"
                    value={staffPhone}
                    onChange={(e) => setStaffPhone(e.target.value)}
                    placeholder={gov.samplePhone}
                    className="w-full text-xs font-bold px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-950 dark:text-white focus:outline-emerald-600"
                  />
                </div>

                <div className="pt-2 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setIsStaffModalOpen(false)}
                    className="px-3.5 py-2 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-black rounded-xl shadow-xs transition-colors cursor-pointer"
                  >
                    Create Staff Access Code
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
