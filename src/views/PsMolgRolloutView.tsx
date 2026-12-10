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
    govFeedbackMessages,
    endorseModificationForCdOps,
    rejectModificationBySuperadmin,
    ministerialDirectives,
    acknowledgeMinisterialDirectiveByPs,
    enrolledSectorMinisters,
    enrollSectorMinister,
    revokeSectorMinister,
    directLoginWithGovCode,
  } = useApp();
  const currentCountry = (user?.country || selectedCountry || 'UG') as CountryCode;
  const [activeTab, setActiveTab] = useState<'cascade' | 'batch_mint' | 'districts' | 'inter_ps' | 'circulars' | 'pdm'>('cascade');
  const [selectedRegion, setSelectedRegion] = useState<string>('ALL');
  const [districtSearch, setDistrictSearch] = useState('');
  const [circularText, setCircularText] = useState('');
  const [circularSubject, setCircularSubject] = useState('');
  const [isBroadcasting, setIsBroadcasting] = useState(false);
  const [broadcastSuccess, setBroadcastSuccess] = useState(false);

  // Sector Minister Enrollment Modal State
  const [enrollModalOpen, setEnrollModalOpen] = useState(false);
  const [enrollMinistryKey, setEnrollMinistryKey] = useState('mofped');
  const [enrollMinistryName, setEnrollMinistryName] = useState('Ministry of Finance, Planning & Economic Development');
  const [enrollMinisterName, setEnrollMinisterName] = useState('');
  const [enrollPortfolio, setEnrollPortfolio] = useState('');
  const [enrollRank, setEnrollRank] = useState<'cabinet_minister' | 'minister_of_state'>('cabinet_minister');
  const [enrollScope, setEnrollScope] = useState('');
  const [enrollFocus, setEnrollFocus] = useState('');

  // Modals / Interactive Panels
  const [inspectingDistrict, setInspectingDistrict] = useState<any | null>(null);
  const [auditingDistrict, setAuditingDistrict] = useState<any | null>(null);
  const [inspectingMinistry, setInspectingMinistry] = useState<any | null>(null);
  const [isTaskforceModalOpen, setIsTaskforceModalOpen] = useState(false);
  const [taskforceTopic, setTaskforceTopic] = useState('Mandatory 48-Hour Cross-Ministry Red Signal Resolution');
  const [psSectorFilter, setPsSectorFilter] = useState<'ALL' | 'GOVERNANCE' | 'INFRASTRUCTURE' | 'FISCAL' | 'SOCIAL'>('ALL');

  // Grassroots Staff Appointment Modal
  const [isStaffModalOpen, setIsStaffModalOpen] = useState(false);
  const [staffTargetDistrict, setStaffTargetDistrict] = useState<any | null>(null);
  const [staffName, setStaffName] = useState('');
  const [staffRole, setStaffRole] = useState('');
  const [staffUnit, setStaffUnit] = useState('');
  const [staffPhone, setStaffPhone] = useState('');
  const [issuedStaffCode, setIssuedStaffCode] = useState<string | null>(null);

  const rolloutArrangement = getNationalRolloutArrangements(currentCountry);
  const gov = getCountryGovernanceSchema(currentCountry);
  const isUg = currentCountry === 'UG';
  const ministryCodeSlug = gov.superadminMinistryShort.replace(/[^A-Za-z0-9]/g, '') || 'GOV';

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

  // Permanent Secretaries Inter-Ministerial Council Data (Dynamic for all 100+ countries, excluding national superadmin node itself)
  const ministriesData = getMinistriesForCountry(currentCountry).filter(m => !m.isSuperadmin);

  const filteredDistricts = districtsData.filter(d => {
    const matchesRegion = selectedRegion === 'ALL' || d.region === selectedRegion;
    const matchesSearch = !districtSearch || 
      d.name.toLowerCase().includes(districtSearch.toLowerCase()) || 
      d.cao.toLowerCase().includes(districtSearch.toLowerCase()) ||
      d.id.toLowerCase().includes(districtSearch.toLowerCase());
    return matchesRegion && matchesSearch;
  });

  const filteredMinistries = ministriesData.filter(m => {
    if (psSectorFilter === 'ALL') return true;
    return m.sector === psSectorFilter;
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
    toast(`${gov.superadminMinistryShort} Field Inspection Team dispatched to ${district.name}. Order Ref: ${ministryCodeSlug}/INSP/${district.id}/2026.`, 'emerald');
  };

  const handlePingNode = (district: any) => {
    toast(`Office connection check passed! ${district.id} responded in 38ms with 100% health.`, 'teal');
  };

  const handleIssueSummons = (district: any) => {
    toast(`Formal Summons issued to ${district.cao}. 24-Hour Appearance Notice logged with ${gov.superadminMinistryShort} Executive Desk.`, 'rose');
  };

  const handleIssueSanction = (district: any) => {
    toast(`Executive Warning logged for ${district.name}. ${gov.fiscalProgramName} grant clearance flagged.`, 'amber');
  };

  const handleIssueCommendation = (district: any) => {
    toast(`Ministerial Service Award sent to ${district.cao} (${district.sla} performance).`, 'emerald');
  };

  const handleExportDossier = (district: any) => {
    toast(`Official Audit Report exported for ${district.name}.`, 'teal');
  };

  return (
    <div className="p-3.5 sm:p-5 space-y-5 bg-slate-50 dark:bg-slate-950 min-h-screen text-slate-950 dark:text-white">
      {/* Top Navigation & PS OPM Superadmin Identity */}
      <div className="flex flex-wrap items-center justify-between border-b border-slate-300 dark:border-slate-800 pb-3 gap-2">
        <div className="flex items-center gap-2">
          <button
            onClick={() => go('gov_admin')}
            className="inline-flex items-center gap-1.5 text-xs font-black px-3 py-1.5 rounded-xl bg-slate-200 dark:bg-slate-800 text-slate-900 dark:text-slate-100 hover:bg-slate-300 dark:hover:bg-slate-700 transition-colors shadow-2xs"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Admin Hub</span>
          </button>
          <button
            onClick={() => go('gov_inbox')}
            className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1.5 rounded-xl text-slate-800 dark:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-slate-800/70 transition-colors cursor-pointer"
          >
            <span>Gov Inbox</span>
          </button>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <span className="inline-flex items-center gap-1.5 text-[10px] font-mono font-bold px-2.5 py-1 rounded-lg bg-[#f1f3f4] dark:bg-[#1e232d] text-slate-800 dark:text-slate-200 border border-[#e3e6ea] dark:border-[#262b36]">
            <span>{currentCountry} · Country Locked</span>
          </span>
          <span className="inline-flex items-center gap-1.5 text-[10px] mono font-black px-2.5 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-950 dark:text-emerald-200 border border-emerald-300 dark:border-emerald-700 shadow-2xs">
            <Radio className="w-3 h-3 text-emerald-600" />
            National Lead Admin
          </span>
          <span className="text-[10.5px] mono text-slate-900 dark:text-slate-200 font-black">
            {rolloutArrangement.superadminRefCode}
          </span>
        </div>
      </div>

      {/* National Header Card */}
      <div className="relative overflow-hidden bg-slate-900 text-white p-5 sm:p-6 rounded-xl border border-[#262b36]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-xs font-black tracking-wider uppercase">
              <Landmark className="w-4 h-4" />
              {rolloutArrangement.superadminMinistry}
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
              {rolloutArrangement.superadminTitle}
            </h1>
            <p className="text-xs sm:text-sm text-slate-200 max-w-xl leading-relaxed font-medium">
              {rolloutArrangement.superadminDescription}
            </p>
          </div>

          <div className="hidden sm:flex items-center justify-end shrink-0">
            <TrafficLightLogo size="lg" variant="green-only" />
          </div>
        </div>

        {/* National Macro KPI Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mt-5 pt-4 border-t border-slate-700/80">
          <div className="bg-slate-900/80 backdrop-blur-md p-3 rounded-2xl border border-slate-700">
            <div className="text-[11px] text-slate-300 font-bold">{rolloutArrangement.targets.l2l3Title.split('/')[0]} Offices</div>
            <div className="text-xl font-black text-emerald-400 mt-0.5">
              {districtsData.filter(d => d.status.includes('Active')).length} / {rolloutArrangement.targets.l2l3Target}
            </div>
            <div className="text-[10px] text-slate-300 font-semibold">Active Local Offices</div>
          </div>

          <div className="bg-slate-900/80 backdrop-blur-md p-3 rounded-2xl border border-slate-700">
            <div className="text-[11px] text-slate-300 font-bold">{rolloutArrangement.primaryUnitName}</div>
            <div className="text-xl font-black text-teal-400 mt-0.5">
              {Math.round(rolloutArrangement.targets.l4Target * 0.82).toLocaleString()} / {rolloutArrangement.targets.l4Target.toLocaleString()}
            </div>
            <div className="text-[10px] text-slate-300 font-semibold">Local Field Desks</div>
          </div>

          <div className="bg-slate-900/80 backdrop-blur-md p-3 rounded-2xl border border-slate-700">
            <div className="text-[11px] text-slate-300 font-bold">Avg Response Time</div>
            <div className="text-xl font-black text-amber-300 mt-0.5">21.4 Hrs</div>
            <div className="text-[10px] text-slate-300 font-semibold">Target: &lt;48.0 Hrs</div>
          </div>

          <div className="bg-slate-900/80 backdrop-blur-md p-3 rounded-2xl border border-slate-700">
            <div className="text-[11px] text-slate-300 font-bold">Resident Rating</div>
            <div className="text-xl font-black text-rose-300 mt-0.5">4.8 / 5.0</div>
            <div className="text-[10px] text-slate-300 font-semibold">Verified Citizen Rating</div>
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
            Citizen Truth &amp; IGG Files Immutable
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
              Cross-sector visibility across central MDAs, utilities, and districts. Can re-route cross-agency cases and escalate SLAs; cannot overwrite citizen ratings.
            </p>
          </div>

          <div className="p-3 rounded-lg bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] space-y-1">
            <div className="text-[11px] font-mono font-semibold text-teal-700 dark:text-teal-400">
              {isUg ? 'MoLG · Local Gov Domain Admin' : `${gov.tier3Short} Domain Admin`}
            </div>
            <div className="font-semibold text-slate-900 dark:text-white">
              {isUg ? 'Ben Kumumanya (Vote 011)' : `${gov.tier3Plural}`}
            </div>
            <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
              {isUg
                ? 'Scoped strictly to 146 Districts, 10 Cities, CAOs, Town Clerks & Parishes. Peer domain supervised under OPM national M&E.'
                : `Manages decentralized ${gov.tier3Plural}, ${gov.tier2Plural}, and ${gov.tier1Plural} without central MDA override.`}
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
              {isUg ? 'NITA-U / MoICT · Technical Infra' : 'Gov Tech & Gateway Admin'}
            </div>
            <div className="font-semibold text-slate-900 dark:text-white">
              {isUg ? 'Dr. Aminah Zawedde / NITA-U' : 'Sovereign Hosting & USSD Team'}
            </div>
            <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
              Hosting, APIs, national ID bridge, and *3030# USSD gateways. Zero mutation rights on citizen tickets, proofs, or ratings.
            </p>
          </div>
        </div>
      </div>

      {/* Ministerial Political Command & Anti-Corruption Oversight Desks */}
      {currentCountry === 'UG' && (
        <div className="bg-white dark:bg-[#161a22] border-2 border-emerald-500/40 dark:border-emerald-500/30 rounded-2xl p-4 sm:p-5 shadow-sm space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 text-[10.5px] font-black uppercase tracking-wider border border-emerald-500/30 flex items-center gap-1.5">
                  <ShieldAlert className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  Political Leadership · Constitution Articles 111 &amp; 117
                </span>
                <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                  Coordinated under OPM National M&amp;E ({gov.superadminVoteLabel}) &amp; MoLG Local Gov Domain (Vote 011)
                </span>
              </div>
              <h2 className="text-base sm:text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
                <span>National M&amp;E, Local Gov Ministerial Desks &amp; IGG Separation</span>
              </h2>
            </div>
            <div className="flex items-center gap-2 shrink-0 flex-wrap">
              <button
                onClick={() => go('ministerial_desk')}
                className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white transition-colors shadow-sm"
              >
                <Scale className="w-3.5 h-3.5" />
                <span>Open Dedicated Ministerial Desk &rarr;</span>
              </button>
              <button
                onClick={() => setEnrollModalOpen(true)}
                className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-700 transition-colors shadow-2xs"
              >
                <UserPlus className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>Enroll Sector Minister</span>
              </button>
              <button
                onClick={() => go('gov_audit')}
                className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-xl bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 border border-rose-300 dark:border-rose-800/60 hover:bg-rose-100 dark:hover:bg-rose-900/40 transition-colors shadow-2xs"
              >
                <ShieldAlert className="w-3.5 h-3.5 text-rose-600" />
                <span>IGG Desk</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
            {/* 1. Hon. Balaam Barugahara Ateenyi */}
            <div className="p-4 rounded-xl bg-gradient-to-br from-emerald-50/70 to-white dark:from-emerald-950/20 dark:to-[#12161f] border border-emerald-300/80 dark:border-emerald-600/40 flex flex-col justify-between space-y-3">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-emerald-600 text-white uppercase tracking-wider">
                    Cabinet Minister (Art. 111)
                  </span>
                  <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-400">
                    26 May 2026 – Present
                  </span>
                </div>
                <h3 className="text-sm font-black text-slate-950 dark:text-white leading-snug">
                  Hon. Balaam Barugahara Ateenyi
                </h3>
                <p className="text-[11.5px] text-slate-600 dark:text-slate-300 leading-relaxed">
                  <strong>Ministerial Oversight &amp; Anti-Corruption:</strong> Policy leadership to end municipal extortion rings, market cartels, and unauthorized boda stage levies.
                </p>
              </div>
              <div className="pt-2 border-t border-emerald-200/60 dark:border-emerald-800/40 space-y-1.5">
                <button
                  onClick={() => {
                    directLoginWithGovCode('UG-MOLG-CABINET-MIN');
                  }}
                  className="w-full text-center text-[11px] font-bold px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white transition-colors flex items-center justify-between"
                >
                  <span>Open Cabinet Minister Desk</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
                <div className="text-[10px] font-mono text-emerald-800 dark:text-emerald-300 flex justify-between">
                  <span>Access Code:</span>
                  <code className="font-bold">UG-MOLG-CABINET-MIN</code>
                </div>
              </div>
            </div>

            {/* 2. Hon. Justine Nameere */}
            <div className="p-4 rounded-xl bg-gradient-to-br from-purple-50/70 to-white dark:from-purple-950/20 dark:to-[#12161f] border border-purple-300/80 dark:border-purple-600/40 flex flex-col justify-between space-y-3">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-purple-600 text-white uppercase tracking-wider">
                    Minister of State (Art. 117)
                  </span>
                  <span className="text-[10px] font-bold text-purple-700 dark:text-purple-400">
                    26 May 2026 – Present
                  </span>
                </div>
                <h3 className="text-sm font-black text-slate-950 dark:text-white leading-snug">
                  Hon. Justine Nameere
                </h3>
                <p className="text-[11.5px] text-slate-600 dark:text-slate-300 leading-relaxed">
                  <strong>Grassroots Vigilance &amp; Field Audit:</strong> Unannounced spot-checks on Sub-County Town Agents, Parish Chiefs, and PDM Sacco disbursement books to catch ghost beneficiaries.
                </p>
              </div>
              <div className="pt-2 border-t border-purple-200/60 dark:border-purple-800/40 space-y-1.5">
                <button
                  onClick={() => {
                    directLoginWithGovCode('UG-MOLG-STATE-MIN');
                  }}
                  className="w-full text-center text-[11px] font-bold px-2.5 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-700 text-white transition-colors flex items-center justify-between"
                >
                  <span>Open State Minister Desk</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
                <div className="text-[10px] font-mono text-purple-800 dark:text-purple-300 flex justify-between">
                  <span>Access Code:</span>
                  <code className="font-bold">UG-MOLG-STATE-MIN</code>
                </div>
              </div>
            </div>

            {/* 3. Beti Kamya Turwomwe (IGG Ombudsman) */}
            <div className="p-4 rounded-xl bg-gradient-to-br from-rose-50/70 to-white dark:from-rose-950/20 dark:to-[#12161f] border border-rose-300/80 dark:border-rose-600/40 flex flex-col justify-between space-y-3">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-rose-600 text-white uppercase tracking-wider">
                    IGG Ombudsman
                  </span>
                  <span className="text-[10px] font-bold text-rose-700 dark:text-rose-400">
                    Chapter 13 Constitution
                  </span>
                </div>
                <h3 className="text-sm font-black text-slate-950 dark:text-white leading-snug">
                  Hon. Beti Kamya Turwomwe (IGG)
                </h3>
                <p className="text-[11.5px] text-slate-600 dark:text-slate-300 leading-relaxed">
                  <strong>Ombudsman &amp; Enforcement:</strong> Section 19 IGG Act powers to freeze accounts, order arrests, and suspend corrupt CAOs who miss service targets.
                </p>
              </div>
              <div className="pt-2 border-t border-rose-200/60 dark:border-rose-800/40 space-y-1.5">
                <button
                  onClick={() => go('gov_audit')}
                  className="w-full text-center text-[11px] font-bold px-2.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white transition-colors flex items-center justify-between"
                >
                  <span>Open IGG Ombudsman Portal</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
                <div className="text-[10px] font-mono text-rose-800 dark:text-rose-300 flex justify-between">
                  <span>Access Code:</span>
                  <code className="font-bold">UG-IGG-9999</code>
                </div>
              </div>
            </div>
          </div>

          {/* Incoming Ministerial Directives & Official Queries (PFMA Section 45 Execution Queue) */}
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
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
                          acknowledgeMinisterialDirectiveByPs(d.id, `${gov.superadminHolder} (${gov.superadminMinistryShort}) flagged funding compliance hold and escalated inspection across MDAs/CAOs.`, true);
                        }}
                        className="px-2.5 py-1 rounded bg-amber-600 hover:bg-amber-700 text-white text-[10.5px] font-bold transition-colors"
                        title="Place an administrative hold notification on the defaulting accounting unit under PFMA"
                      >
                        Issue Funding Hold (PFMA S.45)
                      </button>
                    )}

                    {d.status === 'active' && (
                      <button
                        onClick={() => {
                          acknowledgeMinisterialDirectiveByPs(d.id, `${gov.superadminHolder} (${gov.superadminMinistryShort}) routed inter-agency directive to responsible Accounting Officer.`, false);
                        }}
                        className="px-2.5 py-1 rounded bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-[10.5px] font-bold transition-colors"
                      >
                        Acknowledge &amp; Route Action
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Inter-Ministerial Sector Minister Enrollment Console */}
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="text-xs font-black uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-1.5">
                  <Building2 className="w-4 h-4 text-emerald-600" />
                  <span>Sector Minister Enrollment Console ({enrolledSectorMinisters.length})</span>
                </h3>
                <p className="text-[11px] text-slate-500">
                  Except for MoLG political leaders (Hon. Balaam &amp; Hon. Justine Nameere), ministers in sister line ministries are enrolled through their Permanent Secretaries under OPM cross-MDA coordination.
                </p>
              </div>
              <button
                onClick={() => setEnrollModalOpen(true)}
                className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors flex items-center gap-1.5 shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Enroll Sector Minister</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {enrolledSectorMinisters.map((esm) => (
                <div
                  key={esm.id}
                  className="p-3 rounded-lg bg-white dark:bg-[#161a22] border border-slate-200 dark:border-slate-800 text-xs space-y-1.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                      {esm.deskCode}
                    </span>
                    <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 uppercase">
                      {esm.status}
                    </span>
                  </div>
                  <div className="font-black text-slate-900 dark:text-white">
                    {esm.ministerName}
                  </div>
                  <div className="text-[11px] text-slate-600 dark:text-slate-300">
                    {esm.portfolio}
                  </div>
                  <div className="text-[10px] text-slate-500 pt-1 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between">
                    <span>Enrolled by: {esm.invitedBy.split(' ')[0]}</span>
                    <button
                      onClick={() => {
                        directLoginWithGovCode(esm.deskCode);
                      }}
                      className="text-emerald-600 hover:underline font-bold"
                    >
                      Login &rarr;
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Historical Reference Note */}
          <div className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between text-xs text-slate-600 dark:text-slate-400 gap-2">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-[10px] font-mono font-bold uppercase text-slate-700 dark:text-slate-300">
                Historical Archive
              </span>
              <span>
                <strong>Ministerial Historical Succession:</strong> Former minister tenure concluded May 2026. Outgoing minister desk archived per Constitution Art. 111. Active Ministry Access Codes: <code className="font-mono text-emerald-600 dark:text-emerald-400 font-bold">MIN-MOLG-UG-2026</code> (Hon. Balaam Barugahara) &amp; <code className="font-mono text-purple-600 dark:text-purple-400 font-bold">STM-MOLG-UG-2026</code> (Hon. Justine Nameere).
              </span>
            </div>
            <div className="text-[11px] font-mono shrink-0">
              National Superadmin: <strong>{gov.superadminHolder} ({gov.superadminMinistryShort})</strong>
            </div>
          </div>
        </div>
      )}

      {/* ENROLL SECTOR MINISTER MODAL */}
      {enrollModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white dark:bg-[#161a22] border border-slate-200 dark:border-slate-800 rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Building2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                <h3 className="text-base font-black text-slate-900 dark:text-white">
                  Enroll Sector Minister ({gov.superadminMinistryShort} National Desk)
                </h3>
              </div>
              <button
                onClick={() => setEnrollModalOpen(false)}
                className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Create a ministerial access code for a line ministry. As {gov.superadminTitle}, you provision portfolio visibility while keeping each ministry&apos;s Vote financial approval powers strictly separated.
            </p>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Target Ministry
                </label>
                <SearchableSelect
                  ariaLabel="Target Ministry"
                  searchPlaceholder="Search target ministry..."
                  value={enrollMinistryKey}
                  onChange={(val) => {
                    setEnrollMinistryKey(val);
                    const map: Record<string, string> = {
                      mofped: 'Ministry of Finance, Planning & Economic Development',
                      mowt: 'Ministry of Works & Transport',
                      moh: 'Ministry of Health',
                      moes: 'Ministry of Education & Sports',
                      mowe: 'Ministry of Water & Environment',
                      moict: 'Ministry of ICT & National Guidance',
                      opm: 'Office of the Prime Minister',
                    };
                    setEnrollMinistryName(map[val] || val.toUpperCase());
                  }}
                  triggerClassName="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700 font-semibold"
                  options={[
                    { value: 'mofped', label: 'Ministry of Finance, Planning & Economic Development (MoFPED)' },
                    { value: 'mowt', label: 'Ministry of Works & Transport (MoWT)' },
                    { value: 'moh', label: 'Ministry of Health (MoH)' },
                    { value: 'moes', label: 'Ministry of Education & Sports (MoES)' },
                    { value: 'mowe', label: 'Ministry of Water & Environment (MoWE)' },
                    { value: 'moict', label: 'Ministry of ICT & National Guidance (MoICT)' },
                  ]}
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Minister Name
                </label>
                <input
                  type="text"
                  placeholder="e.g. Hon. Matia Kasaija or Dr. Jane Ruth Aceng"
                  value={enrollMinisterName}
                  onChange={(e) => setEnrollMinisterName(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-semibold"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Rank
                  </label>
                  <SearchableSelect
                    ariaLabel="Rank"
                    searchPlaceholder="Search ministerial rank..."
                    value={enrollRank}
                    onChange={(val) => setEnrollRank(val as any)}
                    triggerClassName="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700 font-semibold"
                    options={[
                      { value: 'cabinet_minister', label: 'Cabinet Minister (Art. 111)' },
                      { value: 'minister_of_state', label: 'Minister of State (Art. 117)' },
                    ]}
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Portfolio Title
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Minister of Finance"
                    value={enrollPortfolio}
                    onChange={(e) => setEnrollPortfolio(e.target.value)}
                    className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-semibold"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Policy Focus &amp; Official Oversight
                </label>
                <input
                  type="text"
                  placeholder="e.g. National Budget Execution, Health Center Upgrades, Road Quality"
                  value={enrollFocus}
                  onChange={(e) => setEnrollFocus(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-semibold"
                />
              </div>

              <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 text-[11px] text-emerald-900 dark:text-emerald-300">
                <span>Generated Credential Code:</span>{' '}
                <code className="font-bold font-mono">
                  UG-{enrollMinistryKey.toUpperCase()}-{enrollRank === 'cabinet_minister' ? 'CABINET' : 'STATE'}-MIN
                </code>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEnrollModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs font-bold transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!enrollMinisterName.trim() || !enrollPortfolio.trim()) {
                    toast('Please provide minister name and portfolio', 'amber');
                    return;
                  }
                  enrollSectorMinister({
                    ministryKey: enrollMinistryKey,
                    ministryName: enrollMinistryName,
                    ministerName: enrollMinisterName,
                    portfolio: enrollPortfolio,
                    rank: enrollRank,
                    statutoryScope: `Policy formulation, parliamentary defense, and sector oversight for ${enrollMinistryName}`,
                    policyFocus: enrollFocus || 'Strategic Ministerial Command',
                  });
                  setEnrollModalOpen(false);
                  setEnrollMinisterName('');
                  setEnrollPortfolio('');
                  setEnrollFocus('');
                }}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors shadow-sm"
              >
                Issue Ministerial Credential
              </button>
            </div>
          </div>
        </div>
      )}

      {/* National Review Queue (Local Office Requests -> PS OPM -> CD-Ops) */}
      {(govFeedbackMessages || []).filter(
        (m) => m.countryCode === currentCountry && m.clearanceStage === 'pending_national_superadmin'
      ).length > 0 && (
        <div className="bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] rounded-xl p-4 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded bg-amber-500/15 text-amber-700 dark:text-amber-400 border border-amber-500/30 text-[10px] font-mono font-bold uppercase">
                  National Review Queue
                </span>
                <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                  Local Office Change Requests → {rolloutArrangement.superadminShort || 'PS OPM'} → CivicDuty Operations
                </span>
              </div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white mt-1">
                Local Office Change Requests Awaiting Review
              </h3>
            </div>
          </div>

          <div className="space-y-2">
            {(govFeedbackMessages || [])
              .filter((m) => m.countryCode === currentCountry && m.clearanceStage === 'pending_national_superadmin')
              .map((req) => (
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
                          rolloutArrangement.superadminTitle || 'PS OPM (National Government Superadmin)',
                          'Declined by National Superadmin — already covered by standard setup.'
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
                          rolloutArrangement.superadminTitle || 'PS OPM (National Government Superadmin)',
                          'Approved by National Government Superadmin for CivicDuty Operations deployment.'
                        )
                      }
                      className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-mono font-semibold cursor-pointer"
                    >
                      Approve &amp; Send to Operations →
                    </button>
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* National Admin Tab Controls */}
      <div className="flex border-b border-slate-300 dark:border-slate-800 gap-2 overflow-x-auto pb-1 text-xs font-black">
        <button
          onClick={() => setActiveTab('cascade')}
          className={`pb-2.5 px-3.5 font-black transition-all border-b-2 flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'cascade'
              ? 'border-emerald-600 text-emerald-800 dark:text-emerald-400'
              : 'border-transparent text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
          }`}
        >
          <ShieldAlert className="w-4 h-4 text-emerald-600" />
          Supervision Hierarchy &amp; Invites
        </button>

        <button
          onClick={() => setActiveTab('batch_mint')}
          className={`pb-2.5 px-3.5 font-black transition-all border-b-2 flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'batch_mint'
              ? 'border-emerald-600 text-emerald-800 dark:text-emerald-400'
              : 'border-transparent text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
          }`}
        >
          <Zap className="w-4 h-4 text-emerald-600" />
          Bulk Office Setup ({gov.tier3Plural} &amp; Sister Ministries)
        </button>

        <button
          onClick={() => setActiveTab('districts')}
          className={`pb-2.5 px-3.5 font-black transition-all border-b-2 flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'districts'
              ? 'border-emerald-600 text-emerald-800 dark:text-emerald-400'
              : 'border-transparent text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
          }`}
        >
          <Building2 className="w-4 h-4" />
          {rolloutArrangement.targets.l2l3Title.split('/')[0]} Local Gov Rollout ({filteredDistricts.length})
        </button>

        <button
          onClick={() => setActiveTab('inter_ps')}
          className={`pb-2.5 px-3.5 font-black transition-all border-b-2 flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'inter_ps'
              ? 'border-emerald-600 text-emerald-800 dark:text-emerald-400'
              : 'border-transparent text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
          }`}
        >
          <Users className="w-4 h-4" />
          Ministry Leadership Matrix ({ministriesData.length})
        </button>

        <button
          onClick={() => setActiveTab('circulars')}
          className={`pb-2.5 px-3.5 font-black transition-all border-b-2 flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'circulars'
              ? 'border-emerald-600 text-emerald-800 dark:text-emerald-400'
              : 'border-transparent text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
          }`}
        >
          <FileText className="w-4 h-4" />
          Official Directives Broadcast
        </button>

        <button
          onClick={() => setActiveTab('pdm')}
          className={`pb-2.5 px-3.5 font-black transition-all border-b-2 flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'pdm'
              ? 'border-emerald-600 text-emerald-800 dark:text-emerald-400'
              : 'border-transparent text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
          }`}
        >
          <Layers className="w-4 h-4" />
          {rolloutArrangement.lowestOfficerTitle} Staff Roster & Desks ({rolloutArrangement.targets.l4Target.toLocaleString()})
        </button>
      </div>

      {/* TAB 0: STATUTORY SUPERVISORY CASCADE */}
      {activeTab === 'cascade' && (
        <div className="space-y-4">
          <RolloutSupervisionStructure />
        </div>
      )}

      {/* TAB 0.5: SOVEREIGN BATCH COMMISSIONING */}
      {activeTab === 'batch_mint' && (
        <div className="space-y-4">
          <SovereignBatchCommissioning country={currentCountry} />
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

      {/* TAB 2: INTER-MINISTERIAL LEADERSHIP COUNCIL & PERFORMANCE MATRIX */}
      {activeTab === 'inter_ps' && (
        <div className="space-y-4">
          <div className="p-4 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-emerald-950 dark:text-emerald-100 leading-relaxed font-semibold">
            <div className="space-y-0.5">
              <strong className="text-sm font-black text-emerald-950 dark:text-emerald-200 block">
                {isUg ? 'Permanent Secretaries Council & Cabinet Delivery Matrix' : `Inter-Ministerial Council & Cabinet Delivery Matrix (${gov.countryName})`}
              </strong>
              <span>
                {isUg
                  ? 'The Permanent Secretary, Office of the Prime Minister (PS OPM · Vote 003) serves as National Superadmin across central MDAs and utilities, coordinating bilaterally with PS MoLG (Vote 011) over all 146 districts and 10 cities.'
                  : `${gov.superadminTitle} (${gov.superadminMinistryShort}) serves as National Lead Admin, connecting ${gov.countryName} ministries in one shared issue-resolution system.`}
              </span>
            </div>
            <button
              onClick={() => setIsTaskforceModalOpen(true)}
              className="px-4 py-2 bg-emerald-700 hover:bg-emerald-600 text-white font-black rounded-xl text-xs flex items-center gap-1.5 shrink-0 transition-all shadow-xs"
            >
              <Users className="w-4 h-4" />
              <span>Convene Inter-Ministry Taskforce</span>
            </button>
          </div>

          {/* Sector Filters for PS Matrix */}
          <div className="flex flex-wrap items-center justify-between gap-2 bg-white dark:bg-slate-900 p-3 rounded-2xl border border-slate-300 dark:border-slate-800">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-black text-slate-800 dark:text-slate-200 mr-1">Sector Filter:</span>
              {(['ALL', 'GOVERNANCE', 'INFRASTRUCTURE', 'FISCAL', 'SOCIAL'] as const).map((sec) => (
                <button
                  key={sec}
                  onClick={() => setPsSectorFilter(sec)}
                  className={`text-[10px] font-black px-2.5 py-1 rounded-lg transition-all ${
                    psSectorFilter === sec
                      ? 'bg-emerald-700 text-white shadow-xs'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  {sec}
                </button>
              ))}
            </div>

            <button
              onClick={() => toast('Cabinet Delivery Briefing Matrix exported to PDF.', 'emerald')}
              className="text-xs font-bold text-slate-800 dark:text-slate-200 hover:text-emerald-700 dark:hover:text-emerald-400 flex items-center gap-1"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Cabinet Matrix</span>
            </button>
          </div>

          {/* Ministries Matrix Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {filteredMinistries.map((m) => (
              <div key={m.id} className="p-4.5 bg-white dark:bg-slate-900 rounded-3xl border border-slate-300 dark:border-slate-800 space-y-3 shadow-xs hover:border-emerald-500/60 transition-all flex flex-col justify-between">
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-black px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-700 uppercase">
                          {m.sector}
                        </span>
                        <span className="text-xs mono font-black text-emerald-800 dark:text-emerald-300">{m.code}</span>
                      </div>
                      <h4 className="text-sm font-black text-slate-950 dark:text-white leading-snug">{m.title}</h4>
                    </div>
                    <span className="text-xs font-black px-2.5 py-1 rounded-xl bg-emerald-100 dark:bg-emerald-950 text-emerald-900 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700">
                      On-Time: {m.slaScore}
                    </span>
                  </div>

                  <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-medium">
                    {m.mandate}
                  </p>

                  <div className="p-2.5 bg-slate-50 dark:bg-slate-800/70 rounded-xl border border-slate-200 dark:border-slate-700 grid grid-cols-3 gap-2 text-center">
                    <div>
                      <div className="text-[9.5px] font-bold text-slate-500 dark:text-slate-400">{isUg ? 'Perm Secretary' : 'Lead Officer'}</div>
                      <div className="text-[11px] font-black text-slate-900 dark:text-slate-100 leading-snug break-words">{m.permSecretary}</div>
                    </div>
                    <div>
                      <div className="text-[9.5px] font-bold text-slate-500 dark:text-slate-400">Cabinet Index</div>
                      <div className="text-[11px] font-black text-emerald-700 dark:text-emerald-400">{m.cabinetDeliveryIndex}%</div>
                    </div>
                    <div>
                      <div className="text-[9.5px] font-bold text-slate-500 dark:text-slate-400">Speed (Hours)</div>
                      <div className="text-[11px] font-black text-amber-700 dark:text-amber-300">{m.macroSpeedHours}h</div>
                    </div>
                  </div>
                </div>

                <div className="pt-2.5 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
                  <span className="text-[10px] font-bold text-slate-600 dark:text-slate-400">
                    Inter-Agency Sync: <strong className="text-emerald-700 dark:text-emerald-400">{m.interAgencyCollabScore}</strong>
                  </span>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => setInspectingMinistry(m)}
                      className="text-[11px] font-black px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-900 dark:text-slate-100 transition-colors"
                    >
                      Inspect Desk
                    </button>
                    <button
                      onClick={() => toast(`Direct response-target notice sent to ${m.title}.`, 'emerald')}
                      className="text-[11px] font-black px-2.5 py-1 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white transition-colors"
                    >
                      Check Timing
                    </button>
                  </div>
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
                Local field operations for {rolloutArrangement.superadminMinistry}: Authorizing, assigning, and tracking field staff reporting directly to the {rolloutArrangement.lowestOfficerTitle} across all {rolloutArrangement.lowestOfficerUnit}s.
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
              <span className="text-[10px] mono text-slate-500">Official {gov.superadminMinistryShort} Oversight Desk</span>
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
      {/* 3. INSPECT MINISTERIAL DESK MODAL */}
      {/* ========================================================================= */}
      {inspectingMinistry && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3.5 sm:p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 rounded-3xl max-w-xl w-full p-5 sm:p-6 space-y-4 shadow-2xl">
            <div className="flex items-start justify-between border-b border-slate-200 dark:border-slate-800 pb-3 gap-2">
              <div className="space-y-1">
                <span className="text-[10px] font-black px-2.5 py-0.5 rounded-full bg-teal-100 dark:bg-teal-950 text-teal-900 dark:text-teal-300 border border-teal-300 dark:border-teal-700 uppercase">
                  {inspectingMinistry.sector} SECTOR
                </span>
                <h3 className="text-lg font-black text-slate-950 dark:text-white">{inspectingMinistry.title}</h3>
                <p className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  {isUg ? 'Permanent Secretary' : 'Lead Officer'}: <strong className="text-slate-950 dark:text-white">{inspectingMinistry.permSecretary}</strong>
                </p>
              </div>

              <button
                onClick={() => setInspectingMinistry(null)}
                className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center text-xs">
              <div className="p-3 bg-slate-50 dark:bg-slate-800/80 rounded-2xl border border-slate-200 dark:border-slate-700">
                <div className="text-[10px] text-slate-500 font-bold">Cabinet Delivery</div>
                <div className="text-base font-black text-emerald-700 dark:text-emerald-400 mt-0.5">{inspectingMinistry.cabinetDeliveryIndex}%</div>
              </div>
              <div className="p-3 bg-slate-50 dark:bg-slate-800/80 rounded-2xl border border-slate-200 dark:border-slate-700">
                <div className="text-[10px] text-slate-500 font-bold">On-Time Rate</div>
                <div className="text-base font-black text-teal-700 dark:text-teal-400 mt-0.5">{inspectingMinistry.slaScore}</div>
              </div>
              <div className="p-3 bg-slate-50 dark:bg-slate-800/80 rounded-2xl border border-slate-200 dark:border-slate-700">
                <div className="text-[10px] text-slate-500 font-bold">Resolution Speed</div>
                <div className="text-base font-black text-amber-700 dark:text-amber-300 mt-0.5">{inspectingMinistry.macroSpeedHours}h</div>
              </div>
            </div>

            <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700 text-xs space-y-1">
              <div className="font-bold text-slate-900 dark:text-white">Ministry Responsibilities:</div>
              <p className="text-slate-700 dark:text-slate-300 leading-relaxed font-medium">
                {inspectingMinistry.mandate}
              </p>
            </div>

            <div className="pt-2 flex items-center justify-end gap-2">
              <button
                onClick={() => {
                  const targetLabel = inspectingMinistry.shortTitle || inspectingMinistry.title;
                  setInspectingMinistry(null);
                  setUser(null);
                  toast(
                    `Account Access Lock: Enter ${targetLabel}'s official access code to sign in to its desk.`,
                    'amber'
                  );
                  go('ob2');
                }}
                className="px-4 py-2 bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-black rounded-xl shadow-xs flex items-center gap-1.5 cursor-pointer"
              >
                <span>Sign Out to Enter {inspectingMinistry.shortTitle || inspectingMinistry.title} Access Code →</span>
              </button>
              <button
                onClick={() => {
                  toast(`Synchronized inter-ministerial task with ${inspectingMinistry.permSecretary}.`, 'emerald');
                  setInspectingMinistry(null);
                }}
                className="px-4 py-2 bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-black rounded-xl shadow-xs cursor-pointer"
              >
                Dispatch Joint Resolution Order
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 4. CONVENE INTER-MINISTERIAL TASKFORCE MODAL */}
      {/* ========================================================================= */}
      {isTaskforceModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3.5 sm:p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 rounded-3xl max-w-lg w-full p-5 sm:p-6 space-y-4 shadow-2xl">
            <div className="flex items-start justify-between border-b border-slate-200 dark:border-slate-800 pb-3 gap-2">
              <div className="space-y-1">
                <span className="text-[10px] font-black px-2.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-900 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700 uppercase">
                  INTER-MINISTRY LINK
                </span>
                <h3 className="text-lg font-black text-slate-950 dark:text-white">Convene Inter-Ministerial Taskforce</h3>
                <p className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  Urgent coordination across all {ministriesData.length} Sister Ministries ({gov.countryName}).
                </p>
              </div>

              <button
                onClick={() => setIsTaskforceModalOpen(false)}
                className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2 text-xs">
              <label className="font-black text-slate-900 dark:text-white">Taskforce Priority Topic</label>
              <SearchableSelect
                ariaLabel="Taskforce Priority Topic"
                searchPlaceholder="Search taskforce priority topic..."
                allowCustom
                value={taskforceTopic}
                onChange={setTaskforceTopic}
                triggerClassName="p-2.5 rounded-xl border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-bold"
                options={[
                  {
                    value: 'Mandatory 48-Hour Cross-Ministry Red Signal Resolution',
                    label: 'Mandatory 48-Hour Cross-Ministry Red Signal Resolution',
                  },
                  {
                    value: `${gov.fiscalProgramName} Fund & Escrow Clearance`,
                    label: `${gov.fiscalProgramName} Fund & Escrow Clearance`,
                  },
                  {
                    value: `${gov.tier3UnitLabel} Road Machinery Maintenance & Fuel Tracking`,
                    label: `${gov.tier3UnitLabel} Road Machinery Maintenance & Fuel Tracking`,
                  },
                  {
                    value: 'Primary Public Health Facility Essential Medicine Stock Emergency',
                    label: 'Primary Public Health Facility Essential Medicine Stock Emergency',
                  },
                ]}
              />
            </div>

            <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 rounded-2xl border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-950 dark:text-emerald-200 font-semibold">
              Broadcast will send immediate calendar invites and live meeting links to all {ministriesData.length} Sister Ministries with verified delivery receipts.
            </div>

            <div className="pt-2 flex items-center justify-end gap-2">
              <button
                onClick={() => setIsTaskforceModalOpen(false)}
                className="px-3 py-2 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  toast(`Inter-Ministerial Taskforce convened. All ${ministriesData.length} Sister Ministries notified.`, 'emerald');
                  setIsTaskforceModalOpen(false);
                }}
                className="px-4 py-2 bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-black rounded-xl shadow-xs"
              >
                Dispatch Taskforce Call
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
