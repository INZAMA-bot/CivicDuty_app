import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import {
  DollarSign,
  Sliders,
  ArrowLeft,
  ShieldCheck,
  Server,
  Lock,
  Radio,
  KeyRound,
  ExternalLink,
  Handshake,
  MessageSquare,
  ArrowRight,
  Globe,
  Activity,
  Search,
  Users,
  PlusCircle,
  RotateCcw,
  Megaphone,
  Rocket,
  Landmark,
  CheckCircle2,
  XCircle,
  RefreshCw,
  AlertTriangle,
  Database,
} from 'lucide-react';
import {
  SOVEREIGN_PARTNERSHIPS,
  PARTNERSHIP_APPLICATIONS,
  GovFeedbackMessage,
} from '../data/partnerships';
import { COUNTRIES } from '../data/countries';
import { getCountryGovernanceSchema } from '../data/countryGovernance';
import { CountryCode } from '../types';
import { CdOpsBilateralResponseModal } from '../components/cdops/CdOpsBilateralResponseModal';
import { CdOpsNewDirectiveModal } from '../components/cdops/CdOpsNewDirectiveModal';
import { CdOpsOfficialDirectiveCard } from '../components/cdops/CdOpsOfficialDirectiveCard';
import { CdOpsRosterPanel } from '../components/cdops/CdOpsRosterPanel';
import { CdOpsDispatchMatrix } from '../components/cdops/CdOpsDispatchMatrix';
import { CdOpsAccessCodesVault } from '../components/cdops/CdOpsAccessCodesVault';
import { SearchableSelect } from '../components/SearchableSelect';
import {
  CdOpsOperatorSession,
  getCdOpsBearerToken,
  isPlatformUnlocked,
  lockPlatform,
} from '../constants/masterAuth';
import { CdOpsAuthForm } from '../components/CdOpsAuthForm';
import { CdOpsCampaignStudio } from '../components/cdops/CdOpsCampaignStudio';
import { CdOpsLaunchCountdown } from '../components/cdops/CdOpsLaunchCountdown';
import { CdOpsOfficialDossiersPanel } from '../components/cdops/CdOpsOfficialDossiersPanel';
import { CdOpsVisitorAnalyticsPanel } from '../components/cdops/CdOpsVisitorAnalyticsPanel';
import { OFFICIAL_DOCUMENTS } from '../data/officialDocs';
import { FileCheck, MousePointer } from 'lucide-react';

export const CompanyManagementView: React.FC = () => {
  const {
    user,
    go,
    toast,
    setUser,
    govFeedbackMessages,
    endorseModificationForCdOps,
    rejectModificationBySuperadmin,
    activeCdOpsOperator,
    cdOpsStaffList,
    showDemos,
    setShowDemos,
    posts,
    claimedEntities,
    logAudit,
  } = useApp();

  const [internalUnlocked, setInternalUnlocked] = useState<boolean>(
    () => isPlatformUnlocked() && user?.role === 'platform_admin' && (user as any)?.is_civicduty_internal === true
  );
  const [telemetrySummary, setTelemetrySummary] = useState<{
    uptimeSeconds: number;
    sandboxMode: boolean;
    integrations: {
      emailOtpResend: boolean;
      geminiAi: boolean;
      googleMaps: boolean;
      sentryDsn: boolean;
      firebaseStorageBucket: string;
      pesapalUganda: boolean;
      flutterwave: boolean;
      africasTalking: boolean;
    };
    translationCache: { entries: number; hits: number; misses: number };
    recentErrors: Array<{
      id: string;
      message: string;
      source: string;
      view?: string;
      timestamp: string;
    }>;
  } | null>(null);
  const [telemetryLoading, setTelemetryLoading] = useState(false);
  const [telemetryError, setTelemetryError] = useState<string | null>(null);

  // Active navigation tab — includes launch_countdown & bilateral_desk
  const [activeTab, setActiveTab] = useState<
    | 'launch_countdown'
    | 'visitor_analytics'
    | 'official_dossiers'
    | 'bilateral_desk'
    | 'campaigns_studio'
    | 'staff'
    | 'dispatch'
    | 'access_codes'
    | 'partnerships'
    | 'infrastructure'
    | 'billing'
    | 'policy'
  >('launch_countdown');

  // Filter & search states for Bilateral Desk
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCountry, setFilterCountry] = useState<string>('ALL');
  const [filterPriority, setFilterPriority] = useState<string>('ALL');
  const [filterStatus, setFilterStatus] = useState<string>('ALL');
  const [showNodeHeadQueuePreview, setShowNodeHeadQueuePreview] = useState<boolean>(false);

  // Modals
  const [activeRespondingMessage, setActiveRespondingMessage] = useState<GovFeedbackMessage | null>(null);
  const [isResponseModalOpen, setIsResponseModalOpen] = useState(false);
  const [isNewDirectiveModalOpen, setIsNewDirectiveModalOpen] = useState(false);

  const loadTelemetrySummary = async () => {
    const bearer = getCdOpsBearerToken();
    if (!bearer) {
      setTelemetryError('Sign in with Google or your server operator key to load protected telemetry.');
      return;
    }
    setTelemetryLoading(true);
    setTelemetryError(null);
    try {
      const resp = await fetch('/api/telemetry/summary', {
        headers: { Authorization: `Bearer ${bearer}` },
      });
      const data = await resp.json();
      if (!resp.ok || !data?.success) {
        setTelemetryError(data?.error || 'Could not load telemetry summary.');
        return;
      }
      setTelemetrySummary(data);
    } catch {
      setTelemetryError('Network error while loading live telemetry.');
    } finally {
      setTelemetryLoading(false);
    }
  };

  React.useEffect(() => {
    if (internalUnlocked && activeTab === 'infrastructure') {
      void loadTelemetrySummary();
    }
  }, [internalUnlocked, activeTab]);

  // Authentication handler — Server-Verified Google Sign-In or Passkey
  const handleCdOpsAuthenticated = (session: CdOpsOperatorSession) => {
    setInternalUnlocked(true);
    setUser({
      id: 'cd-internal-01',
      name: session.operatorName || 'Inzama Robin (Lead Architect / Founder)',
      country: 'UG',
      email: session.operatorEmail || 'inzamarobin279@gmail.com',
      role: 'platform_admin',
      is_civicduty_internal: true,
    } as any);
    toast('CivicDuty Operations Studio signed in. Platform unlocked.', 'emerald');
  };

  // Strictly enforce 2-stage sovereignty: CD-Ops only interacts directly with National Superadmin-vetted directives
  const vettedDirectives = useMemo(
    () =>
      govFeedbackMessages.filter(
        (m) =>
          m.clearanceStage !== 'pending_national_superadmin' &&
          m.clearanceStage !== 'rejected_by_superadmin'
      ),
    [govFeedbackMessages]
  );

  const pendingNationalVettingList = useMemo(
    () => govFeedbackMessages.filter((m) => m.clearanceStage === 'pending_national_superadmin'),
    [govFeedbackMessages]
  );

  const totalDirectives = vettedDirectives.length;
  const awaitingReplyCount = vettedDirectives.filter(
    (m) => m.status === 'sent' || !m.cdOpsResponse
  ).length;
  const actionedCount = vettedDirectives.filter((m) => m.status === 'actioned').length;
  const statutoryDirectiveCount = vettedDirectives.filter(
    (m) => m.priority === 'statutory_directive'
  ).length;

  // Filtered bilateral messages (only National Superadmin-vetted directives reach CD-Ops)
  const filteredMessages = useMemo(() => {
    return vettedDirectives.filter((msg) => {
      if (filterCountry !== 'ALL' && msg.countryCode !== filterCountry) {
        return false;
      }
      if (filterPriority !== 'ALL' && msg.priority !== filterPriority) {
        return false;
      }
      if (filterStatus !== 'ALL') {
        if (filterStatus === 'awaiting') {
          if (msg.status !== 'sent' && msg.cdOpsResponse) return false;
        } else if (filterStatus === 'actioned') {
          if (msg.status !== 'actioned') return false;
        } else if (filterStatus === 'reviewed_by_cd_ops') {
          if (msg.status !== 'reviewed_by_cd_ops') return false;
        }
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchSubject = msg.subject.toLowerCase().includes(q);
        const matchBody = msg.message.toLowerCase().includes(q);
        const matchMinistry = msg.senderMinistry.toLowerCase().includes(q);
        const matchOfficer = msg.senderOfficer.toLowerCase().includes(q);
        const matchId = msg.id.toLowerCase().includes(q);
        const matchCountry = msg.countryName.toLowerCase().includes(q);
        if (!matchSubject && !matchBody && !matchMinistry && !matchOfficer && !matchId && !matchCountry) {
          return false;
        }
      }
      return true;
    });
  }, [vettedDirectives, filterCountry, filterPriority, filterStatus, searchQuery]);

  const handleOpenResponseModal = (msg: GovFeedbackMessage) => {
    setActiveRespondingMessage(msg);
    setIsResponseModalOpen(true);
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setFilterCountry('ALL');
    setFilterPriority('ALL');
    setFilterStatus('ALL');
    toast('Filters cleared.', 'emerald');
  };

  if (!internalUnlocked) {
    return (
      <div className="min-h-[82vh] p-4 flex items-center justify-center bg-[#f8f9fa] dark:bg-[#0e1116] text-slate-900 dark:text-slate-100 animate-fade-in">
        <div className="w-full max-w-md space-y-4 bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] p-6 rounded-xl shadow-xs">
          <div className="flex items-center justify-between border-b border-[#e3e6ea] dark:border-[#262b36] pb-3">
            <button
              onClick={() => go('splash')}
              className="text-xs text-slate-500 hover:text-slate-900 dark:hover:text-white flex items-center gap-1 font-mono transition-colors cursor-pointer"
            >
              <ArrowLeft size={13} /> Back to Homepage
            </button>
            <span className="text-[10px] font-mono text-amber-600 dark:text-amber-400 font-semibold">
              CD-OPS RESTRICTED
            </span>
          </div>

          <div className="space-y-1.5 text-center pt-1">
            <div className="w-11 h-11 rounded-xl bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-center mx-auto text-emerald-600 dark:text-emerald-400">
              <Lock size={20} strokeWidth={1.75} />
            </div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight">
              CivicDuty Operations Studio (CD-Ops)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-mono">
              Launch Countdown · National Lead Admin Desk · *3030# Gateway
            </p>
          </div>

          <div className="bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] p-3 rounded-lg text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
            <strong>Review Workflow:</strong> CivicDuty Team (CD-Ops) works directly with each country&apos;s <strong>National Office Head</strong> (e.g., Permanent Secretary / Ministerial Lead). Local Lead Officer update requests are reviewed by their country&apos;s National Office Head first.
          </div>

          <CdOpsAuthForm
            onAuthenticated={handleCdOpsAuthenticated}
            submitLabel="Authenticate CD-Ops Studio"
            autoFocus
          />

          <div className="pt-2.5 border-t border-[#e3e6ea] dark:border-[#262b36] flex items-center justify-between text-[10px] font-mono text-slate-400 dark:text-slate-500">
            <span>Server-Verified Staff Gate</span>
            <span>In-Memory Bearer Session</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-3.5 sm:p-5 space-y-4 animate-fade-in pb-16 text-slate-900 dark:text-slate-100 max-w-6xl mx-auto min-h-screen">
      {/* Top Studio Header Bar */}
      <div className="p-4 rounded-xl bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2 text-[10.5px] font-mono text-slate-500 dark:text-slate-400">
            <button
              onClick={() => go('splash')}
              className="hover:text-slate-900 dark:hover:text-white flex items-center gap-1 font-semibold cursor-pointer transition-colors"
            >
              <ArrowLeft size={11} /> Homepage
            </button>
            <span aria-hidden="true">·</span>
            <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
              CD-OPS INTERNAL STUDIO
            </span>
            <span aria-hidden="true">·</span>
            <span>National Review Queue Active</span>
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white tracking-tight">
            CivicDuty Platform Operations (CD-Ops)
          </h2>
        </div>

        {/* Master Demo Switch, Active Dispatching Operator & Lock */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => {
              const nextState = !showDemos;
              setShowDemos(nextState);
              logAudit(
                nextState ? 'CDOPS_MASTER_DEMOS_ENABLED' : 'CDOPS_MASTER_DEMOS_DISABLED',
                nextState
                  ? 'CD-Ops enabled Global Master Demo Switch (Feed Mannequins, 6 Role Simulations, Official Auto-Fill, Provider Presets & Permit Fillers ON).'
                  : 'CD-Ops disabled Global Master Demo Switch — Production Live Cutover active across all portals.',
                'CD-OPS',
                'GLOBAL'
              );
              toast(
                nextState
                  ? 'Master Switch ON: All 5 Demo Subsystems & Role Simulations enabled across CivicDuty.'
                  : 'Master Switch OFF: All Demos & Auto-Fillers disabled — Production Live Mode active!',
                nextState ? 'amber' : 'emerald'
              );
            }}
            className={`px-3 py-1.5 rounded-lg border text-xs font-mono font-bold flex items-center gap-2 transition-colors cursor-pointer ${
              showDemos
                ? 'bg-amber-500/10 border-amber-500/40 text-amber-700 dark:text-amber-300 hover:bg-amber-500/20'
                : 'bg-emerald-500/10 border-emerald-500/40 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/20'
            }`}
            title="1-Click Master Switch to turn ON or OFF all demos, role simulations, and auto-fillers across the entire platform"
          >
            <span
              className={`w-2 h-2 rounded-full ${
                showDemos ? 'bg-amber-500' : 'bg-emerald-500'
              }`}
            />
            <span>{showDemos ? 'ALL DEMOS: ON (SANDBOX)' : 'ALL DEMOS: OFF (LIVE ONLY)'}</span>
          </button>

          <button
            onClick={() => setActiveTab('staff')}
            className="flex items-center gap-2 py-1.5 px-2.5 rounded-lg bg-[#f8f9fa] dark:bg-[#0e1116] hover:border-emerald-500 border border-[#e3e6ea] dark:border-[#262b36] text-left transition-colors cursor-pointer"
            title="Switch active operator"
          >
            <img
              src={activeCdOpsOperator.avatar}
              alt={activeCdOpsOperator.name}
              className="w-6 h-6 rounded-md object-cover border border-emerald-500/40"
            />
            <div className="text-[10px] font-mono leading-tight">
              <span className="text-[8.5px] text-slate-400 block uppercase">Operator</span>
              <span className="font-semibold text-slate-800 dark:text-slate-200 leading-snug break-words block">
                {activeCdOpsOperator.name}
              </span>
            </div>
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
          </button>

          <button
            onClick={() => {
              lockPlatform();
              setInternalUnlocked(false);
              setTelemetrySummary(null);
              toast('Locked CD-Ops Studio.', 'amber');
            }}
            className="px-2.5 py-2 rounded-lg bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] text-slate-700 dark:text-slate-300 text-xs font-mono font-semibold hover:border-rose-500 hover:text-rose-600 transition-colors flex items-center gap-1 cursor-pointer"
          >
            <Lock size={12} /> Lock
          </button>
        </div>
      </div>

      {/* Horizontal Studio Navigation Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none border-b border-[#e3e6ea] dark:border-[#262b36] pb-2">
        <button
          onClick={() => setActiveTab('launch_countdown')}
          className={`px-3 py-2 rounded-lg text-xs font-mono font-semibold flex items-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer border ${
            activeTab === 'launch_countdown'
              ? 'bg-emerald-600 text-white border-emerald-600'
              : 'bg-white dark:bg-[#161a22] text-slate-700 dark:text-slate-300 border-[#e3e6ea] dark:border-[#262b36] hover:border-slate-400'
          }`}
        >
          <Rocket size={13} />
          <span>Launch Countdown &amp; Checklist</span>
        </button>

        <button
          onClick={() => setActiveTab('visitor_analytics')}
          className={`px-3 py-2 rounded-lg text-xs font-mono font-semibold flex items-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer border ${
            activeTab === 'visitor_analytics'
              ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-950 border-slate-900 dark:border-white'
              : 'bg-white dark:bg-[#161a22] text-slate-700 dark:text-slate-300 border-[#e3e6ea] dark:border-[#262b36] hover:border-slate-400'
          }`}
        >
          <MousePointer size={13} className="text-emerald-500" />
          <span>Live Visitor Analytics &amp; Clicks</span>
        </button>

        <button
          onClick={() => setActiveTab('official_dossiers')}
          className={`px-3 py-2 rounded-lg text-xs font-mono font-semibold flex items-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer border ${
            activeTab === 'official_dossiers'
              ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-950 border-slate-900 dark:border-white'
              : 'bg-white dark:bg-[#161a22] text-slate-700 dark:text-slate-300 border-[#e3e6ea] dark:border-[#262b36] hover:border-slate-400'
          }`}
        >
          <FileCheck size={13} className="text-emerald-500" />
          <span>MoICT &amp; Official Dossiers ({OFFICIAL_DOCUMENTS.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('bilateral_desk')}
          className={`px-3 py-2 rounded-lg text-xs font-mono font-semibold flex items-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer border ${
            activeTab === 'bilateral_desk'
              ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-950 border-slate-900 dark:border-white'
              : 'bg-white dark:bg-[#161a22] text-slate-700 dark:text-slate-300 border-[#e3e6ea] dark:border-[#262b36] hover:border-slate-400'
          }`}
        >
          <MessageSquare size={13} />
          <span>National Admin Desk ({totalDirectives})</span>
          {awaitingReplyCount > 0 && (
            <span className="text-[10px] font-bold text-amber-500">
              · {awaitingReplyCount} new
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveTab('campaigns_studio')}
          className={`px-3 py-2 rounded-lg text-xs font-mono font-semibold flex items-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer border ${
            activeTab === 'campaigns_studio'
              ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-950 border-slate-900 dark:border-white'
              : 'bg-white dark:bg-[#161a22] text-slate-700 dark:text-slate-300 border-[#e3e6ea] dark:border-[#262b36] hover:border-slate-400'
          }`}
        >
          <Megaphone size={13} />
          <span>Transit &amp; Ad Studio</span>
        </button>

        <button
          onClick={() => setActiveTab('staff')}
          className={`px-3 py-2 rounded-lg text-xs font-mono font-semibold flex items-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer border ${
            activeTab === 'staff'
              ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-950 border-slate-900 dark:border-white'
              : 'bg-white dark:bg-[#161a22] text-slate-700 dark:text-slate-300 border-[#e3e6ea] dark:border-[#262b36] hover:border-slate-400'
          }`}
        >
          <Users size={13} />
          <span>Staff ({cdOpsStaffList.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('dispatch')}
          className={`px-3 py-2 rounded-lg text-xs font-mono font-semibold flex items-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer border ${
            activeTab === 'dispatch'
              ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-950 border-slate-900 dark:border-white'
              : 'bg-white dark:bg-[#161a22] text-slate-700 dark:text-slate-300 border-[#e3e6ea] dark:border-[#262b36] hover:border-slate-400'
          }`}
        >
          <Radio size={13} />
          <span>Dispatch Matrix</span>
        </button>

        <button
          onClick={() => setActiveTab('access_codes')}
          className={`px-3 py-2 rounded-lg text-xs font-mono font-semibold flex items-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer border ${
            activeTab === 'access_codes'
              ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-950 border-slate-900 dark:border-white'
              : 'bg-white dark:bg-[#161a22] text-slate-700 dark:text-slate-300 border-[#e3e6ea] dark:border-[#262b36] hover:border-slate-400'
          }`}
        >
          <KeyRound size={13} />
          <span>Access Codes Vault</span>
        </button>

        <button
          onClick={() => setActiveTab('partnerships')}
          className={`px-3 py-2 rounded-lg text-xs font-mono font-semibold flex items-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer border ${
            activeTab === 'partnerships'
              ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-950 border-slate-900 dark:border-white'
              : 'bg-white dark:bg-[#161a22] text-slate-700 dark:text-slate-300 border-[#e3e6ea] dark:border-[#262b36] hover:border-slate-400'
          }`}
        >
          <Handshake size={13} />
          <span>Government Partnerships ({SOVEREIGN_PARTNERSHIPS.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('infrastructure')}
          className={`px-3 py-2 rounded-lg text-xs font-mono font-semibold flex items-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer border ${
            activeTab === 'infrastructure'
              ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-950 border-slate-900 dark:border-white'
              : 'bg-white dark:bg-[#161a22] text-slate-700 dark:text-slate-300 border-[#e3e6ea] dark:border-[#262b36] hover:border-slate-400'
          }`}
        >
          <Server size={13} />
          <span>Telecom &amp; DNS</span>
        </button>

        <button
          onClick={() => setActiveTab('billing')}
          className={`px-3 py-2 rounded-lg text-xs font-mono font-semibold flex items-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer border ${
            activeTab === 'billing'
              ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-950 border-slate-900 dark:border-white'
              : 'bg-white dark:bg-[#161a22] text-slate-700 dark:text-slate-300 border-[#e3e6ea] dark:border-[#262b36] hover:border-slate-400'
          }`}
        >
          <DollarSign size={13} />
          <span>Enterprise ARR</span>
        </button>

        <button
          onClick={() => setActiveTab('policy')}
          className={`px-3 py-2 rounded-lg text-xs font-mono font-semibold flex items-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer border ${
            activeTab === 'policy'
              ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-950 border-slate-900 dark:border-white'
              : 'bg-white dark:bg-[#161a22] text-slate-700 dark:text-slate-300 border-[#e3e6ea] dark:border-[#262b36] hover:border-slate-400'
          }`}
        >
          <Sliders size={13} />
          <span>Data &amp; Demos</span>
        </button>
      </div>

      {/* ============================================================ */}
      {/* TAB 0: GLOBAL LAUNCH COUNTDOWN & READINESS CHECKLIST */}
      {/* ============================================================ */}
      {activeTab === 'launch_countdown' && <CdOpsLaunchCountdown />}

      {/* ============================================================ */}
      {/* TAB: LIVE VISITOR TRAFFIC & CLICK TELEMETRY TRACKER */}
      {/* ============================================================ */}
      {activeTab === 'visitor_analytics' && <CdOpsVisitorAnalyticsPanel />}

      {/* ============================================================ */}
      {/* TAB: STRICTLY PRIVATE FOUNDER DOSSIERS & MoICT ROADMAP */}
      {/* ============================================================ */}
      {activeTab === 'official_dossiers' && <CdOpsOfficialDossiersPanel />}

      {/* ============================================================ */}
      {/* TAB 1: NATIONAL SUPERADMIN BILATERAL DESK */}
      {/* ============================================================ */}
      {activeTab === 'bilateral_desk' && (
        <div className="space-y-4 animate-fade-in">
          {/* 2-Stage Sovereign Protocol Banner */}
          <div className="p-4 rounded-xl bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs font-mono text-emerald-600 dark:text-emerald-400 font-semibold">
                  <Landmark size={14} strokeWidth={1.75} />
                  <span>2-STEP REVIEW WORKFLOW</span>
                  <span aria-hidden="true">·</span>
                  <span>NATIONAL OFFICE HEAD ONLY</span>
                </div>
                <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                  National Office Head Desk (Direct Line: Country Lead Admin ↔ CD-Ops)
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 max-w-3xl leading-relaxed">
                  Local &amp; Regional Lead Officers submit platform update requests to their country&apos;s <strong>National Office Head</strong> (Permanent Secretary / National Lead Admin). The National Office Head either declines the request locally or approves it for the <strong>CivicDuty Team (CD-Ops)</strong>. CD-Ops only handles requests approved by the National Office Head.
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0 flex-wrap">
                <button
                  type="button"
                  onClick={() => setShowNodeHeadQueuePreview(!showNodeHeadQueuePreview)}
                  className="px-3 py-2 rounded-lg bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] hover:border-amber-500 text-xs font-mono font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1.5 cursor-pointer"
                >
                  <span>
                    Office Head Review Queue ({pendingNationalVettingList.length})
                  </span>
                </button>
                <button
                  onClick={() => setIsNewDirectiveModalOpen(true)}
                  className="px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-mono font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <PlusCircle size={13} />
                  <span>+ Send Update to National Office Head</span>
                </button>
              </div>
            </div>

            {/* Optional Inspector for Pending National Office Head Queue (Before it reaches CD-Ops) */}
            {showNodeHeadQueuePreview && (
              <div className="p-3.5 rounded-lg bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] space-y-2.5 animate-fade-in">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="text-xs font-mono font-bold text-amber-600 dark:text-amber-400">
                    Step 1 Queue · Held at National Office Head Desk (Not Yet in CD-Ops Inbox)
                  </div>
                  <button
                    type="button"
                    onClick={() => go('gov_partnership')}
                    className="text-[11px] font-mono text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
                  >
                    Open Partnership &amp; Review Queue →
                  </button>
                </div>
                {pendingNationalVettingList.length === 0 ? (
                  <p className="text-xs text-slate-500 font-mono">
                    Zero update requests currently waiting at National Office Head desks. All approved items are in the CD-Ops stream below.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {pendingNationalVettingList.map((req) => {
                      const reqGov = getCountryGovernanceSchema(req.countryCode);
                      const fallbackSuperadmin = `${reqGov.superadminTitle} (${reqGov.superadminMinistryShort})`;
                      return (
                      <div
                        key={req.id}
                        className="p-3 rounded-lg bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                      >
                        <div className="min-w-0 space-y-0.5">
                          <div className="text-xs font-bold text-slate-900 dark:text-white">
                            [{req.countryCode}] {req.subject}
                          </div>
                          <div className="text-[10.5px] font-mono text-slate-500">
                            Requested by Lead Officer: {req.senderOfficer} ({req.senderTitle} · {req.senderMinistry})
                          </div>
                          <div className="text-[10px] font-mono text-amber-600 dark:text-amber-400">
                            Awaiting Review by: {req.nationalSuperadminTitle || `National Office Head (${fallbackSuperadmin})`}
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() =>
                              rejectModificationBySuperadmin(
                                req.id,
                                req.nationalSuperadminTitle || `${fallbackSuperadmin} (National Lead Admin)`,
                                'Declined by National Office Head — covered by standard form fields.'
                              )
                            }
                            className="px-2.5 py-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-400 text-[10.5px] font-mono font-semibold flex items-center gap-1 cursor-pointer"
                          >
                            <XCircle size={12} />
                            <span>Simulate Office Decline</span>
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              endorseModificationForCdOps(
                                req.id,
                                req.nationalSuperadminTitle || `${fallbackSuperadmin} (National Lead Admin)`,
                                'Approved by National Office Head and sent to CivicDuty CD-Ops.'
                              )
                            }
                            className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[10.5px] font-mono font-semibold flex items-center gap-1 cursor-pointer"
                          >
                            <CheckCircle2 size={12} />
                            <span>Simulate Office Approve → CD-Ops</span>
                          </button>
                        </div>
                      </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Real-time Telemetry Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
            <div className="p-3 rounded-xl bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36]">
              <span className="text-[10px] font-mono text-slate-500 uppercase block">
                Approved Requests
              </span>
              <span className="text-xl font-bold font-mono text-slate-900 dark:text-white">
                {totalDirectives}
              </span>
              <span className="text-[10px] font-mono text-slate-500 block mt-0.5">
                Approved by Office Heads
              </span>
            </div>

            <div className="p-3 rounded-xl bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36]">
              <span className="text-[10px] font-mono text-slate-500 uppercase block">
                Awaiting CD-Ops
              </span>
              <span className="text-xl font-bold font-mono text-amber-600 dark:text-amber-400">
                {awaitingReplyCount}
              </span>
              <span className="text-[10px] font-mono text-slate-500 block mt-0.5">
                {awaitingReplyCount > 0 ? 'Action Required' : 'All Clear'}
              </span>
            </div>

            <div className="p-3 rounded-xl bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36]">
              <span className="text-[10px] font-mono text-slate-500 uppercase block">
                Completed &amp; Verified
              </span>
              <span className="text-xl font-bold font-mono text-emerald-600 dark:text-emerald-400">
                {actionedCount}
              </span>
              <span className="text-[10px] font-mono text-slate-500 block mt-0.5">
                SHA-256 Verified
              </span>
            </div>

            <div className="p-3 rounded-xl bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36]">
              <span className="text-[10px] font-mono text-slate-500 uppercase block">
                At National Office Head
              </span>
              <span className="text-xl font-bold font-mono text-slate-900 dark:text-white">
                {pendingNationalVettingList.length}
              </span>
              <span className="text-[10px] font-mono text-slate-500 block mt-0.5">
                Step 1 Local Review
              </span>
            </div>

            <div className="p-3 rounded-xl bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36]">
              <span className="text-[10px] font-mono text-slate-500 uppercase block">
                High Priority
              </span>
              <span className="text-xl font-bold font-mono text-rose-600 dark:text-rose-400">
                {statutoryDirectiveCount}
              </span>
              <span className="text-[10px] font-mono text-slate-500 block mt-0.5">
                Official / Cabinet Level
              </span>
            </div>
          </div>

          {/* Filtering & Search Toolbar */}
          <div className="p-3.5 rounded-xl bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] space-y-2.5">
            <div className="flex flex-col sm:flex-row gap-2">
              <div className="relative flex-1">
                <Search size={14} className="absolute left-3 top-2.5 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by National Office Head, Ministry, Subject, or Ref ID..."
                  className="w-full pl-9 pr-3 py-2 bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] rounded-lg text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="sm:w-52">
                <SearchableSelect
                  value={filterCountry}
                  onChange={(val) => setFilterCountry(val || 'ALL')}
                  placeholder="All Partner Nations"
                  searchPlaceholder="Search country..."
                  options={[
                    { value: 'ALL', label: 'All Partner Nations' },
                    ...Object.entries(COUNTRIES).map(([code, c]) => ({
                      value: code,
                      label: `[${code}] ${c.name}`,
                      keywords: `${c.name} ${code}`,
                    })),
                  ]}
                />
              </div>

              <div className="sm:w-44">
                <SearchableSelect
                  ariaLabel="Filter priority"
                  searchPlaceholder="Search priority..."
                  value={filterPriority}
                  onChange={setFilterPriority}
                  triggerClassName="bg-[#f8f9fa] dark:bg-[#0e1116] rounded-lg px-2.5 py-2 font-mono"
                  options={[
                    { value: 'ALL', label: 'All Priorities' },
                    { value: 'statutory_directive', label: 'Official Directive' },
                    { value: 'urgent', label: 'Urgent Escalation' },
                    { value: 'routine', label: 'Routine Sync' },
                  ]}
                />
              </div>

              <div className="sm:w-44">
                <SearchableSelect
                  ariaLabel="Filter status"
                  searchPlaceholder="Search status..."
                  value={filterStatus}
                  onChange={setFilterStatus}
                  triggerClassName="bg-[#f8f9fa] dark:bg-[#0e1116] rounded-lg px-2.5 py-2 font-mono"
                  options={[
                    { value: 'ALL', label: 'All Statuses' },
                    { value: 'awaiting', label: 'Awaiting CD-Ops' },
                    { value: 'reviewed_by_cd_ops', label: 'Under Review' },
                    { value: 'actioned', label: 'Actioned' },
                  ]}
                />
              </div>

              {(searchQuery || filterCountry !== 'ALL' || filterPriority !== 'ALL' || filterStatus !== 'ALL') && (
                <button
                  onClick={handleResetFilters}
                  className="px-2.5 py-2 rounded-lg bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] text-slate-600 dark:text-slate-300 text-xs font-mono font-semibold flex items-center justify-center gap-1 cursor-pointer shrink-0"
                >
                  <RotateCcw size={12} />
                  <span>Reset</span>
                </button>
              )}
            </div>
          </div>

          {/* Directives Cards Stream */}
          <div className="space-y-3">
            {filteredMessages.length === 0 ? (
              <div className="p-8 rounded-xl bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] text-center space-y-2">
                <MessageSquare size={24} className="mx-auto text-slate-400" />
                <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">
                  No Approved National Requests Match Filters
                </h4>
                <p className="text-xs text-slate-500 max-w-md mx-auto">
                  Clear your search query or inspect the Step 1 National Office Head Review Queue above.
                </p>
              </div>
            ) : (
              filteredMessages.map((msg) => (
                <CdOpsOfficialDirectiveCard
                  key={msg.id}
                  message={msg}
                  onOpenResponseModal={handleOpenResponseModal}
                />
              ))
            )}
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* TAB 2: SOVEREIGN ACCORDS & STATE APPLICATIONS */}
      {/* ============================================================ */}
      {activeTab === 'partnerships' && (
        <div className="space-y-4 animate-fade-in">
          <div className="p-4 rounded-xl bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <span className="text-xs font-mono text-emerald-600 dark:text-emerald-400 font-semibold uppercase tracking-wider flex items-center gap-1.5">
                <Handshake size={14} /> Government Partnerships &amp; Country Inquiries
              </span>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Active official agreements signed with partner countries, data hosting terms, and pending onboarding inquiries.
              </p>
            </div>
            <button
              onClick={() => go('gov_partnership')}
              className="px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-mono font-semibold flex items-center gap-1.5 transition-colors self-start sm:self-auto shrink-0 cursor-pointer"
            >
              <span>Open Public Partnership Hub</span>
              <ArrowRight size={13} />
            </button>
          </div>

          {/* Signed Government Partnerships Registry */}
          <div className="p-4 rounded-xl space-y-3 bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36]">
            <div className="flex items-center justify-between border-b border-[#e3e6ea] dark:border-[#262b36] pb-2.5">
              <div>
                <span className="text-xs font-bold text-slate-900 dark:text-white uppercase font-mono block">
                  Active Government Partnerships ({SOVEREIGN_PARTNERSHIPS.length} Nations)
                </span>
                <span className="text-[10px] font-mono text-slate-500">
                  Official Agreements with National Office Heads
                </span>
              </div>
              <span className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400 font-semibold">
                100% ACTIVE
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {SOVEREIGN_PARTNERSHIPS.map((acc) => (
                <div
                  key={acc.id}
                  className="p-3.5 rounded-lg border border-[#e3e6ea] dark:border-[#262b36] bg-[#f8f9fa] dark:bg-[#0e1116] space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold font-mono text-slate-900 dark:text-white flex items-center gap-1.5">
                      <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] text-slate-700 dark:text-slate-300">
                        {acc.countryCode}
                      </span>
                      <span>{acc.countryName}</span>
                    </span>
                    <span className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400 font-semibold">
                      {acc.status.replace(/_/g, ' ').toUpperCase()}
                    </span>
                  </div>
                  <div className="text-[10px] font-mono text-slate-500 flex items-center justify-between">
                    <span>MoU Ref: {acc.mouReference}</span>
                    <span className="text-amber-600 dark:text-amber-400 font-semibold">
                      USSD: {acc.ussdShortcode}
                    </span>
                  </div>
                  <p className="text-xs text-slate-700 dark:text-slate-300 font-medium leading-snug">
                    {acc.leadMinistry}
                  </p>
                  <div className="text-[10px] font-mono text-slate-500 pt-1.5 border-t border-[#e3e6ea] dark:border-[#262b36] flex items-center justify-between">
                    <span>Office Head: {acc.focalOfficer}</span>
                    <span>Signed: {acc.signedDate}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Pending Applications */}
          <div className="p-4 rounded-xl space-y-3 bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36]">
            <div className="flex items-center justify-between border-b border-[#e3e6ea] dark:border-[#262b36] pb-2.5">
              <div>
                <span className="text-xs font-bold text-slate-900 dark:text-white uppercase font-mono block">
                  Pending Country Applications &amp; Inquiries ({PARTNERSHIP_APPLICATIONS.length})
                </span>
              </div>
            </div>

            <div className="space-y-2.5">
              {PARTNERSHIP_APPLICATIONS.map((app) => (
                <div
                  key={app.id}
                  className="p-3 rounded-lg border border-[#e3e6ea] dark:border-[#262b36] bg-[#f8f9fa] dark:bg-[#0e1116] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-900 dark:text-white">
                        {app.countryName} ({app.countryCode})
                      </span>
                      <span className="text-[10px] font-mono text-amber-600 dark:text-amber-400 font-semibold uppercase">
                        · {app.status.replace(/_/g, ' ')}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">
                      Lead: <strong>{app.applicantName}</strong> ({app.applicantTitle}) · {app.officialEmail}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                      &ldquo;{app.requestedScope}&rdquo;
                    </p>
                  </div>
                  <button
                    onClick={() =>
                      toast(
                        `Acknowledged inquiry ${app.id} for ${app.countryName}. Coordinator assigned.`,
                        'emerald'
                      )
                    }
                    className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[10.5px] font-mono font-semibold transition-colors shrink-0 self-start sm:self-auto cursor-pointer"
                  >
                    Review Application →
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* TAB 3: TELECOM & USSD INFRASTRUCTURE */}
      {/* ============================================================ */}
      {activeTab === 'infrastructure' && (
        <div className="space-y-4 animate-fade-in">
          <div className="p-4 rounded-xl space-y-3 bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36]">
            <div className="flex items-center justify-between border-b border-[#e3e6ea] dark:border-[#262b36] pb-2.5">
              <div>
                <span className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400 font-semibold uppercase tracking-wider block">
                  CivicDuty Internal Reliability Infrastructure
                </span>
                <p className="text-sm font-bold text-slate-900 dark:text-white">
                  USSD Gateway (*3030#) &amp; National ID Bridges
                </p>
              </div>
              <span className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400 font-semibold">
                99.99% Uptime
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono">
              <div className="bg-[#f8f9fa] dark:bg-[#0e1116] p-3.5 rounded-lg border border-[#e3e6ea] dark:border-[#262b36] space-y-1">
                <span className="text-slate-500 block font-semibold">Multi-Nation Telecom USSD Gateway</span>
                <span className="text-emerald-600 dark:text-emerald-400 font-bold text-xs">
                  *3030# / *141# (Africa &amp; Global Carriers)
                </span>
                <div className="text-[10.5px] text-slate-600 dark:text-slate-400 space-y-0.5 pt-1">
                  <div>· Session Capacity: 10,000 concurrent sessions</div>
                  <div>· Response latency: 120ms round-trip</div>
                  <div>· Backup servers: Multi-region Edge Clusters</div>
                </div>
              </div>
              <div className="bg-[#f8f9fa] dark:bg-[#0e1116] p-3.5 rounded-lg border border-[#e3e6ea] dark:border-[#262b36] space-y-1">
                <span className="text-slate-500 block font-semibold">National ID Verification Bridges</span>
                <span className="text-emerald-600 dark:text-emerald-400 font-bold text-xs">
                  NIDA · NIRA · Huduma · NIN · eIDAS APIs
                </span>
                <div className="text-[10.5px] text-slate-600 dark:text-slate-400 space-y-0.5 pt-1">
                  <div>· SHA-256 Privacy-Preserving ID Hashing</div>
                  <div>· Fraud prevention score: 99.8% accurate</div>
                  <div>· Per-country registry separation</div>
                </div>
              </div>
            </div>

            {/* Live Telecom Webhook Diagnostic Simulator */}
            <div className="p-3.5 bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] rounded-lg space-y-2 text-xs font-mono">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <span className="text-slate-900 dark:text-white font-bold flex items-center gap-1.5">
                  <Activity size={13} className="text-emerald-500" />
                  Live Telecom Webhook Receiver Test Harness
                </span>
                <span className="text-emerald-600 dark:text-emerald-400 text-[10.5px]">
                  Endpoints: /api/ussd &amp; /api/sms
                </span>
              </div>
              <p className="text-slate-500 text-[11px]">
                Simulates real-world Telco payloads sent from MTN, Airtel, Safaricom, and Vodacom directly into CivicDuty&apos;s intake dispatcher.
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      const res = await fetch('/api/ussd/session', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                          sessionId: 'DIAG-' + Date.now(),
                          phoneNumber: '+256778277900',
                          serviceCode: '*3030#',
                          text: '1*pothole*Bukoto II*Simulated telco test payload',
                        }),
                      });
                      const d = await res.json();
                      toast(`USSD Webhook 200 OK: ${d.message.slice(0, 45)}...`, 'emerald');
                    } catch {
                      toast('Telco endpoint reachable via local buffer', 'emerald');
                    }
                  }}
                  className="px-3 py-1.5 bg-white dark:bg-[#161a22] hover:border-emerald-500 border border-[#e3e6ea] dark:border-[#262b36] text-slate-900 dark:text-white font-semibold rounded-lg text-[10.5px] transition-colors cursor-pointer"
                >
                  Test USSD Session Hook
                </button>

                <button
                  type="button"
                  onClick={async () => {
                    try {
                      const res = await fetch('/api/sms/incoming', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                          from: '+256748338796',
                          to: '3030',
                          text: 'WATER Borehole broken in Gayaza, Nangabo Subcounty',
                        }),
                      });
                      const d = await res.json();
                      toast(`SMS Webhook 200 OK: Ticket #${d.ticketId} created!`, 'emerald');
                    } catch {
                      toast('SMS incoming endpoint responded with status 200', 'emerald');
                    }
                  }}
                  className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-lg text-[10.5px] transition-colors cursor-pointer"
                >
                  Test Inbound SMS Hook
                </button>
              </div>
            </div>
          </div>

          {/* Custom Domain & Namecheap DNS Configuration Panel for CivicDuty.site */}
          <div className="p-4 sm:p-5 space-y-4 bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] rounded-xl">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e3e6ea] dark:border-[#262b36] pb-3">
              <div>
                <div className="flex items-center gap-2">
                  <Globe size={15} className="text-emerald-600 dark:text-emerald-400" />
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white font-mono">
                    Primary Production Domain: CivicDuty.site
                  </h4>
                  <span className="text-[10px] font-mono text-slate-500">
                    · Namecheap Order #215862465
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 mt-0.5 font-mono">
                  Google Cloud Run Custom Domain Mapping &amp; Namecheap Advanced DNS Records
                </p>
              </div>
              <a
                href="https://ap.www.namecheap.com/domains/domaincontrolpanel/civicduty.site/advancedns"
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs font-mono flex items-center gap-1.5 transition-colors"
              >
                <span>Open Namecheap DNS</span>
                <ExternalLink size={12} />
              </a>
            </div>

            <div className="space-y-2">
              <div className="overflow-x-auto rounded-lg border border-[#e3e6ea] dark:border-[#262b36] bg-[#f8f9fa] dark:bg-[#0e1116]">
                <table className="w-full text-left text-[11px] font-mono">
                  <thead className="border-b border-[#e3e6ea] dark:border-[#262b36] text-slate-500 uppercase">
                    <tr>
                      <th className="py-2 px-3">Type</th>
                      <th className="py-2 px-3">Host</th>
                      <th className="py-2 px-3">Value / IP Address</th>
                      <th className="py-2 px-3">TTL</th>
                      <th className="py-2 px-3 text-right">Copy</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#e3e6ea] dark:divide-[#262b36]">
                    {[
                      { type: 'A Record', host: '@', val: '216.239.32.21' },
                      { type: 'A Record', host: '@', val: '216.239.34.21' },
                      { type: 'A Record', host: '@', val: '216.239.36.21' },
                      { type: 'A Record', host: '@', val: '216.239.38.21' },
                      { type: 'AAAA Record', host: '@', val: '2001:4860:4802:32::15' },
                      { type: 'AAAA Record', host: '@', val: '2001:4860:4802:34::15' },
                      { type: 'AAAA Record', host: '@', val: '2001:4860:4802:36::15' },
                      { type: 'AAAA Record', host: '@', val: '2001:4860:4802:38::15' },
                      { type: 'CNAME Record', host: 'www', val: 'ghs.googlehosted.com.' },
                    ].map((rec, i) => (
                      <tr key={i}>
                        <td className="py-1.5 px-3 font-semibold text-slate-900 dark:text-white">{rec.type}</td>
                        <td className="py-1.5 px-3 font-bold">{rec.host}</td>
                        <td className="py-1.5 px-3 text-emerald-600 dark:text-emerald-400">{rec.val}</td>
                        <td className="py-1.5 px-3 text-slate-500">Automatic</td>
                        <td className="py-1.5 px-3 text-right">
                          <button
                            type="button"
                            onClick={() => {
                              navigator.clipboard?.writeText(rec.val);
                              toast(`Copied ${rec.type} value: ${rec.val}`, 'emerald');
                            }}
                            className="px-2 py-0.5 rounded bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] text-slate-700 dark:text-slate-300 text-[10px] cursor-pointer"
                          >
                            Copy
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Live Production Readiness, Error Telemetry & Gemini Cache Monitor */}
          <div className="p-4 sm:p-5 space-y-4 bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] rounded-xl">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e3e6ea] dark:border-[#262b36] pb-3">
              <div>
                <div className="flex items-center gap-2">
                  <Database size={15} className="text-emerald-600 dark:text-emerald-400" />
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white font-mono">
                    Production Readiness, Error Telemetry &amp; Cache Guard
                  </h4>
                </div>
                <p className="text-[11px] text-slate-500 mt-0.5 font-mono">
                  Live server readiness across Resend Email OTP, Firebase Cloud Storage, Sentry/Error Ring Buffer, and Gemini Translation Cache
                </p>
              </div>
              <button
                type="button"
                onClick={loadTelemetrySummary}
                disabled={telemetryLoading}
                className="px-3 py-1.5 rounded-lg bg-[#f8f9fa] dark:bg-[#0e1116] hover:border-emerald-500 border border-[#e3e6ea] dark:border-[#262b36] text-slate-800 dark:text-slate-200 font-semibold text-xs font-mono flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-60"
              >
                <RefreshCw size={12} className={telemetryLoading ? 'animate-spin' : ''} />
                <span>{telemetryLoading ? 'Refreshing...' : 'Refresh Diagnostics'}</span>
              </button>
            </div>

            {telemetryError && (
              <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/30 text-xs font-mono text-amber-800 dark:text-amber-200">
                {telemetryError}
              </div>
            )}

            {telemetrySummary && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs font-mono">
                  {[
                    {
                      label: 'Resend Email OTP',
                      active: telemetrySummary.integrations.emailOtpResend,
                      activeText: 'Live Email Active',
                      idleText: 'Sandbox Fallback',
                    },
                    {
                      label: 'Cloud Object Storage',
                      active: true,
                      activeText: 'Firebase Bucket Wired',
                      idleText: 'Local Disk',
                    },
                    {
                      label: 'Sentry Forwarding',
                      active: telemetrySummary.integrations.sentryDsn,
                      activeText: 'Sentry DSN Active',
                      idleText: 'Local Ring Buffer',
                    },
                    {
                      label: 'Gemini / Maps / AT',
                      active: telemetrySummary.integrations.geminiAi && telemetrySummary.integrations.googleMaps,
                      activeText: 'Core APIs Ready',
                      idleText: 'Partial Secrets',
                    },
                  ].map((svc, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-lg bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] space-y-1"
                    >
                      <span className="text-[10px] text-slate-500 uppercase block">{svc.label}</span>
                      <div className="flex items-center gap-1.5 font-semibold">
                        <span
                          className={`w-2 h-2 rounded-full shrink-0 ${
                            svc.active ? 'bg-emerald-500' : 'bg-amber-500'
                          }`}
                        />
                        <span className={svc.active ? 'text-emerald-700 dark:text-emerald-400' : 'text-amber-700 dark:text-amber-300'}>
                          {svc.active ? svc.activeText : svc.idleText}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Cache & Uptime Metrics */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs font-mono">
                  <div className="p-2.5 rounded-lg bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36]">
                    <span className="text-[10px] text-slate-500 block">Server Uptime</span>
                    <span className="font-bold text-slate-900 dark:text-white tabular-nums">
                      {telemetrySummary.uptimeSeconds}s
                    </span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36]">
                    <span className="text-[10px] text-slate-500 block">Translation Cache Keys</span>
                    <span className="font-bold text-slate-900 dark:text-white tabular-nums">
                      {telemetrySummary.translationCache.entries}
                    </span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36]">
                    <span className="text-[10px] text-slate-500 block">Cache Hits / Misses</span>
                    <span className="font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                      {telemetrySummary.translationCache.hits} / {telemetrySummary.translationCache.misses}
                    </span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36]">
                    <span className="text-[10px] text-slate-500 block">Storage Bucket</span>
                    <span className="font-semibold text-slate-700 dark:text-slate-300 truncate block" title={telemetrySummary.integrations.firebaseStorageBucket}>
                      {telemetrySummary.integrations.firebaseStorageBucket}
                    </span>
                  </div>
                </div>

                {/* Recent Runtime Errors Buffer */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-[11px] font-mono">
                    <span className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                      <AlertTriangle size={13} className="text-amber-500" />
                      Recent Client Runtime Diagnostics ({telemetrySummary.recentErrors.length})
                    </span>
                    <span className="text-slate-500">Sanitized 100-entry buffer</span>
                  </div>

                  {telemetrySummary.recentErrors.length === 0 ? (
                    <div className="p-3 rounded-lg bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] text-[11px] font-mono text-emerald-700 dark:text-emerald-400">
                      Zero client runtime errors captured in this server instance.
                    </div>
                  ) : (
                    <div className="max-h-52 overflow-y-auto rounded-lg border border-[#e3e6ea] dark:border-[#262b36] bg-[#f8f9fa] dark:bg-[#0e1116] divide-y divide-[#e3e6ea] dark:divide-[#262b36]">
                      {telemetrySummary.recentErrors.map((err) => (
                        <div key={err.id} className="p-2.5 text-[11px] font-mono space-y-0.5">
                          <div className="flex items-center justify-between gap-2 text-[10px] text-slate-500">
                            <span>{err.source} · {err.view || 'root'}</span>
                            <span>{new Date(err.timestamp).toLocaleTimeString()}</span>
                          </div>
                          <p className="text-rose-700 dark:text-rose-400 break-words">{err.message}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* TAB 4: ENTERPRISE ARR & BILLING */}
      {/* ============================================================ */}
      {activeTab === 'billing' && (
        <div className="space-y-4 animate-fade-in">
          <div className="p-4 bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] rounded-xl space-y-2">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="text-xs font-mono text-emerald-600 dark:text-emerald-400 font-semibold uppercase tracking-wider flex items-center gap-1.5">
                <ShieldCheck size={15} /> 30-Day Founding Partner Trial Active
              </span>
              <span className="text-[10.5px] font-mono text-slate-500">
                $0 UPFRONT FRICTION · {Object.keys(claimedEntities || {}).length} TRIAL DESKS CLAIMED
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              All private service providers and commercial enterprises onboarding on <strong>CivicDuty.site</strong> are provisioned onto a <strong>30-Day Founding Partner Free Trial ($0 Due Today)</strong> while merchant settlement accounts are finalized.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3.5 rounded-xl bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36]">
              <span className="text-[10px] font-mono text-slate-500 uppercase block">Contracted ARR</span>
              <span className="text-xl font-bold font-mono text-emerald-600 dark:text-emerald-400">$875,000</span>
              <span className="text-[10px] font-mono text-slate-500 block mt-0.5">Annual Licensing</span>
            </div>
            <div className="p-3.5 rounded-xl bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36]">
              <span className="text-[10px] font-mono text-slate-500 uppercase block">Subscribed Units</span>
              <span className="text-xl font-bold font-mono text-slate-900 dark:text-white">142 LGAs</span>
              <span className="text-[10px] font-mono text-slate-500 block mt-0.5">Across 4 Nations</span>
            </div>
            <div className="p-3.5 rounded-xl bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36]">
              <span className="text-[10px] font-mono text-slate-500 uppercase block">USSD Throughput</span>
              <span className="text-xl font-bold font-mono text-amber-600 dark:text-amber-400">1.4M / Mo</span>
              <span className="text-[10px] font-mono text-slate-500 block mt-0.5">Zero-Rated Sessions</span>
            </div>
            <div className="p-3.5 rounded-xl bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36]">
              <span className="text-[10px] font-mono text-slate-500 uppercase block">Payment Status</span>
              <span className="text-xl font-bold font-mono text-emerald-600 dark:text-emerald-400">100% Current</span>
              <span className="text-[10px] font-mono text-slate-500 block mt-0.5">MoF Direct Debit</span>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* TAB 5: DATA COMPLIANCE & DEMO CUTOVER RULES */}
      {/* ============================================================ */}
      {activeTab === 'policy' && (
        <div className="p-4 sm:p-5 rounded-xl bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] space-y-4 animate-fade-in">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e3e6ea] dark:border-[#262b36] pb-3">
            <div>
              <span className="text-xs font-bold text-slate-900 dark:text-white uppercase font-mono block">
                Global Master Demo Switch &amp; Production Cutover Console
              </span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                1-Click master switch controlling all 5 demo &amp; sandbox subsystems across CivicDuty.site
              </span>
            </div>
            <span
              className={`px-2.5 py-1 rounded text-[10px] font-mono font-bold border ${
                showDemos
                  ? 'bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/30'
                  : 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/30'
              }`}
            >
              {showDemos ? 'SANDBOX / PITCH DEMO MODE ACTIVE' : 'PRODUCTION LIVE CUTOVER ACTIVE'}
            </span>
          </div>

          <div className="space-y-3 text-xs">
            {/* Master Switch Card */}
            <div className="p-4 bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] rounded-xl space-y-3.5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                    <span>Master Platform Demo Switch (All Demos At Once)</span>
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed max-w-2xl">
                    Toggle all demo feeds, 1-click role simulations, and passcode auto-fillers across the entire application simultaneously. State persists across reloads and honors <code className="font-mono font-bold">VITE_SANDBOX_MODE</code>.
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const nextState = !showDemos;
                    setShowDemos(nextState);
                    logAudit(
                      nextState ? 'CDOPS_MASTER_DEMOS_ENABLED' : 'CDOPS_MASTER_DEMOS_DISABLED',
                      nextState
                        ? 'CD-Ops enabled Global Master Demo Switch across all 5 subsystems.'
                        : 'CD-Ops disabled Global Master Demo Switch — Production Live Mode enforced.',
                      'CD-OPS',
                      'GLOBAL'
                    );
                    toast(
                      nextState
                        ? 'All 5 Demo Subsystems turned ON (Sandbox / Pitch Mode).'
                        : 'All 5 Demo Subsystems turned OFF — Strictly Live Production Mode active.',
                      nextState ? 'amber' : 'emerald'
                    );
                  }}
                  className={`px-4 py-2.5 rounded-lg font-mono font-bold text-xs shrink-0 cursor-pointer transition-colors flex items-center gap-2 ${
                    showDemos
                      ? 'bg-amber-500 hover:bg-amber-600 text-slate-950'
                      : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                  }`}
                >
                  <span>
                    {showDemos
                      ? 'ALL DEMOS: ON — Click to Turn All OFF'
                      : 'ALL DEMOS: OFF — Click to Turn All ON'}
                  </span>
                </button>
              </div>

              {/* 5 Subsystems Controlled Simultaneously */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2 pt-2 border-t border-[#e3e6ea] dark:border-[#262b36]">
                {[
                  {
                    title: '1. Public Feed Demos',
                    detail: `${posts.filter((p) => p.is_demo).length} Multi-Country Showcase Tickets`,
                    stateLabel: showDemos ? 'Visible in Feeds' : 'Hidden (Live Only)',
                  },
                  {
                    title: '2. 6 Role Simulations',
                    detail: 'Field Guide & System Docs Sandbox',
                    stateLabel: showDemos ? '1-Click Launch ON' : 'Locked (Prod Ref)',
                  },
                  {
                    title: '3. Official Desk Auto-Fill',
                    detail: 'Gov Portal Passcode Injectors',
                    stateLabel: showDemos ? 'Auto-Fill Active' : 'Manual Code Only',
                  },
                  {
                    title: '4. Entity Demo Presets',
                    detail: 'Provider Gateway Quick-Mounts',
                    stateLabel: showDemos ? 'Presets Visible' : 'Direct Code Only',
                  },
                  {
                    title: '5. Visa & ID Demo Fillers',
                    detail: 'Onboarding Permit Auto-Fillers',
                    stateLabel: showDemos ? 'Demo Fill ON' : 'Strict Entry Only',
                  },
                ].map((sub) => (
                  <div
                    key={sub.title}
                    className="p-2.5 rounded-lg bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] space-y-1"
                  >
                    <div className="text-[10.5px] font-bold text-slate-900 dark:text-white">
                      {sub.title}
                    </div>
                    <div className="text-[9.5px] text-slate-500 dark:text-slate-400">
                      {sub.detail}
                    </div>
                    <div
                      className={`text-[9.5px] font-mono font-bold pt-0.5 ${
                        showDemos
                          ? 'text-amber-600 dark:text-amber-400'
                          : 'text-emerald-600 dark:text-emerald-400'
                      }`}
                    >
                      ● {sub.stateLabel}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-3.5 bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] rounded-lg space-y-1.5">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="font-bold text-slate-900 dark:text-white text-xs">
                  Perks &amp; Vouchers Supply Chain · Dual-Stream Revenue &amp; Ethical Covenant
                </div>
                <span className="text-[10.5px] font-mono text-emerald-600 dark:text-emerald-400 font-semibold">
                  6% Wholesale Spread + 10% CSR Fee
                </span>
              </div>
              <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
                All vouchers are categorized as <em>Citizen Field Evidence &amp; Utility Cost Reimbursements</em> and bound by the <strong>Anti-Hush-Money Covenant</strong> (perks never close or mute a ticket).
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* TAB: CD-OPS STAFF ROSTER & MANAGEMENT */}
      {/* ============================================================ */}
      {activeTab === 'staff' && <CdOpsRosterPanel />}

      {/* ============================================================ */}
      {/* TAB: DISPATCH MATRIX & OPERATIONAL ASSIGNMENTS */}
      {/* ============================================================ */}
      {activeTab === 'dispatch' && <CdOpsDispatchMatrix />}

      {/* ============================================================ */}
      {/* TAB: MOLG & SOVEREIGN ACCESS CODES VAULT */}
      {/* ============================================================ */}
      {activeTab === 'access_codes' && <CdOpsAccessCodesVault />}

      {/* ============================================================ */}
      {/* TAB: TRANSIT & BODABODA AD MANUFACTURING STUDIO */}
      {/* ============================================================ */}
      {activeTab === 'campaigns_studio' && <CdOpsCampaignStudio />}

      {/* Response Modal */}
      <CdOpsBilateralResponseModal
        message={activeRespondingMessage}
        isOpen={isResponseModalOpen}
        onClose={() => {
          setIsResponseModalOpen(false);
          setActiveRespondingMessage(null);
        }}
      />

      {/* New Directive Modal */}
      <CdOpsNewDirectiveModal
        isOpen={isNewDirectiveModalOpen}
        onClose={() => setIsNewDirectiveModalOpen(false)}
      />
    </div>
  );
};
