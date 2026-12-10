import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Header } from './components/Header';
import { Navigation } from './components/Navigation';
import { InstallPwaBanner } from './components/InstallPwaBanner';
import { Footer } from './components/Footer';
import { COUNTRIES } from './data/countries';
import {
  SlidersHorizontal,
  Terminal,
  Award,
  Building2,
  ArrowUpRight,
  Plus,
  HardHat,
} from 'lucide-react';

import { SplashView } from './views/SplashView';
import { OnboardingCitizenView } from './views/OnboardingCitizenView';
import { GovLoginView } from './views/GovLoginView';
import { FeedView } from './views/FeedView';
import { DepartmentsView } from './views/DepartmentsView';
import { DeptWallView } from './views/DeptWallView';
import { PostDetailView } from './views/PostDetailView';
import { ComposeView } from './views/ComposeView';
import { ProfileView } from './views/ProfileView';
import { GovInboxView } from './views/GovInboxView';
import { GovReplyView } from './views/GovReplyView';
import { GovAuditView } from './views/GovAuditView';
import { GovTeamView } from './views/GovTeamView';
import { GovBulkView } from './views/GovBulkView';
import { GovAdminView } from './views/GovAdminView';
import { GovBillingView } from './views/GovBillingView';
import { EntityRegisterView, EntityDoneView } from './views/EntityRegisterView';
import { EntityGatewayView } from './views/EntityGatewayView';
import { EntityTeamView } from './views/EntityTeamView';
import { ProjectView } from './views/ProjectView';
import { GovProjectsView } from './views/GovProjectsView';
import { UssdView } from './views/UssdView';
import { DocsView } from './views/DocsView';
import { PsOpmAnalyticsView } from './views/PsOpmAnalyticsView';
import { OpmNationalDashboardView } from './views/OpmNationalDashboardView';
import { PsMolgRolloutView } from './views/PsMolgRolloutView';
import { PsExecutiveDeskView } from './views/PsExecutiveDeskView';
import { CompanyManagementView } from './views/CompanyManagementView';
import { VerifyView } from './views/VerifyView';
import { TransitPreviewView } from './views/TransitPreviewView';
import { GovPartnershipView } from './views/GovPartnershipView';
import { PerkVaultView } from './views/PerkVaultView';
import { MinisterialCommandView } from './views/MinisterialCommandView';
import { CivicDutyGuideModal } from './components/CivicDutyGuideModal';
import { LegalTrustModal } from './components/LegalTrustModal';
import { GlobalSocialModals } from './components/GlobalSocialModals';
import { OfflineSyncHUD } from './components/OfflineSyncHUD';
import { TesterFeedbackWidget } from './components/TesterFeedbackWidget';
import { isPlatformUnlocked } from './constants/masterAuth';
import { ViewType } from './types';
import { ErrorBoundary } from './components/ErrorBoundary';
import { initGlobalErrorMonitoring } from './services/monitoringService';

const CommunitySnapshotSidebar: React.FC = () => {
  const { user, selectedCountry, posts, go, trafficSignalFilter, setTrafficSignalFilter, t } = useApp();
  const countryCode = user?.country || selectedCountry || 'UG';
  const countryInfo = COUNTRIES[countryCode] || { name: countryCode, currency: 'USD' };
  const countryPosts = posts.filter((p) => p.country === countryCode);

  const openCount = countryPosts.filter(
    (p) => (p.category === 'corruption' || p.status === 'pending' || p.status === 'overdue' || p.escalated) && p.category !== 'praise'
  ).length;
  const fixedCount = countryPosts.filter(
    (p) => p.status === 'resolved' || p.citizen_satisfied === true || p.citizen_dispute_status === 'confirmed_by_community' || p.category === 'praise'
  ).length;
  const workingCount = countryPosts.filter((p) => {
    const isRed = (p.category === 'corruption' || p.status === 'pending' || p.status === 'overdue' || p.escalated) && p.category !== 'praise';
    const isGreen = p.status === 'resolved' || p.citizen_satisfied === true || p.citizen_dispute_status === 'confirmed_by_community' || p.category === 'praise';
    return !isRed && !isGreen;
  }).length;
  const totalCount = Math.max(1, countryPosts.length);

  return (
    <aside className="hidden xl:flex flex-col w-[272px] border-l border-[#e3e6ea] dark:border-[#262b36] bg-[#f8f9fa] dark:bg-[#0e1116] shrink-0 sticky top-[52px] h-[calc(100vh-52px)] overflow-y-auto no-scrollbar p-3.5 space-y-4 select-none">
      {/* Header */}
      <div className="flex items-center justify-between pb-2.5 border-b border-[#e3e6ea] dark:border-[#262b36]">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-900 dark:text-slate-100">
          <SlidersHorizontal size={14} strokeWidth={1.75} className="text-emerald-600 dark:text-emerald-400" />
          <span>{t('communityImpact')}</span>
        </div>
        <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400">
          {countryCode}
        </span>
      </div>

      {/* Block 1: Active Area */}
      <div className="p-3 rounded-lg bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] space-y-2">
        <div className="text-[10px] font-mono font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
          {t('lockedCountry')}
        </div>
        <div className="space-y-1.5 text-xs">
          <div className="flex items-center justify-between">
            <span className="text-slate-500 dark:text-slate-400">{t('countryLabel')}</span>
            <span className="font-semibold text-slate-900 dark:text-slate-100">
              {countryInfo.name}
            </span>
          </div>
          {user?.parish && (
            <div className="flex items-start justify-between gap-2">
              <span className="text-slate-500 dark:text-slate-400 shrink-0">Neighborhood</span>
              <span className="font-medium text-slate-800 dark:text-slate-200 text-right leading-snug">
                {user.parish}
              </span>
            </div>
          )}
          <div className="flex items-center justify-between">
            <span className="text-slate-500 dark:text-slate-400">Total Posts</span>
            <span className="font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
              {countryPosts.length}
            </span>
          </div>
        </div>
      </div>

      {/* Block 2: Filter Posts by Stage */}
      <div className="p-3 rounded-lg bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-mono font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Speak · Serve · Be Heard
          </span>
          {trafficSignalFilter !== 'all' && (
            <button
              onClick={() => setTrafficSignalFilter('all')}
              className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
            >
              Show All
            </button>
          )}
        </div>

        <div className="space-y-2">
          <button
            onClick={() => setTrafficSignalFilter(trafficSignalFilter === 'red' ? 'all' : 'red')}
            className={`w-full text-left p-2 rounded-md border transition-colors cursor-pointer ${
              trafficSignalFilter === 'red'
                ? 'bg-rose-500/10 border-rose-500/40'
                : 'bg-[#f8f9fa] dark:bg-[#0e1116] border-[#e3e6ea] dark:border-[#262b36] hover:border-slate-400'
            }`}
          >
            <div className="flex items-center justify-between text-[11px] font-medium mb-1">
              <span className="flex items-center gap-1.5 text-slate-800 dark:text-slate-200">
                <span className="w-2 h-2 rounded-full bg-rose-500" />
                <span>Citizen Speaks · Needs Action</span>
              </span>
              <span className="font-mono font-bold text-rose-600 dark:text-rose-400 tabular-nums">{openCount}</span>
            </div>
            <div className="w-full h-1 bg-[#e3e6ea] dark:bg-[#262b36] rounded-full overflow-hidden">
              <div className="h-full bg-rose-500" style={{ width: `${Math.round((openCount / totalCount) * 100)}%` }} />
            </div>
          </button>

          <button
            onClick={() => setTrafficSignalFilter(trafficSignalFilter === 'amber' ? 'all' : 'amber')}
            className={`w-full text-left p-2 rounded-md border transition-colors cursor-pointer ${
              trafficSignalFilter === 'amber'
                ? 'bg-amber-500/10 border-amber-500/40'
                : 'bg-[#f8f9fa] dark:bg-[#0e1116] border-[#e3e6ea] dark:border-[#262b36] hover:border-slate-400'
            }`}
          >
            <div className="flex items-center justify-between text-[11px] font-medium mb-1">
              <span className="flex items-center gap-1.5 text-slate-800 dark:text-slate-200">
                <span className="w-2 h-2 rounded-full bg-amber-500" />
                <span>Office Serves · In Progress</span>
              </span>
              <span className="font-mono font-bold text-amber-600 dark:text-amber-400 tabular-nums">{workingCount}</span>
            </div>
            <div className="w-full h-1 bg-[#e3e6ea] dark:bg-[#262b36] rounded-full overflow-hidden">
              <div className="h-full bg-amber-500" style={{ width: `${Math.round((workingCount / totalCount) * 100)}%` }} />
            </div>
          </button>

          <button
            onClick={() => setTrafficSignalFilter(trafficSignalFilter === 'green' ? 'all' : 'green')}
            className={`w-full text-left p-2 rounded-md border transition-colors cursor-pointer ${
              trafficSignalFilter === 'green'
                ? 'bg-emerald-500/10 border-emerald-500/40'
                : 'bg-[#f8f9fa] dark:bg-[#0e1116] border-[#e3e6ea] dark:border-[#262b36] hover:border-slate-400'
            }`}
          >
            <div className="flex items-center justify-between text-[11px] font-medium mb-1">
              <span className="flex items-center gap-1.5 text-slate-800 dark:text-slate-200">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                <span>Be Heard · Fixed or Praised</span>
              </span>
              <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">{fixedCount}</span>
            </div>
            <div className="w-full h-1 bg-[#e3e6ea] dark:bg-[#262b36] rounded-full overflow-hidden">
              <div className="h-full bg-emerald-500" style={{ width: `${Math.round((fixedCount / totalCount) * 100)}%` }} />
            </div>
          </button>
        </div>
      </div>

      {/* Block 3: Quick Citizen Actions */}
      <div className="p-3 rounded-lg bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] space-y-2">
        <div className="text-[10px] font-mono font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
          Quick Links
        </div>
        <div className="space-y-1">
          {[
            { id: 'compose', label: t('speakPrompt'), icon: Plus },
            { id: 'gov_projects', label: t('worksNearMe'), icon: HardHat },
            { id: 'depts', label: t('officesDesks'), icon: Building2 },
            { id: 'perk_vault', label: t('perksRewards'), icon: Award },
            { id: 'ussd', label: t('dialUssd'), icon: Terminal },
          ].map((tool) => {
            const Icon = tool.icon;
            return (
              <button
                key={tool.id}
                onClick={() => go(tool.id as any)}
                className="w-full p-2 rounded-md bg-[#f8f9fa] dark:bg-[#0e1116] hover:bg-[#f1f3f4] dark:hover:bg-[#1e232d] border border-[#e3e6ea] dark:border-[#262b36] flex items-center justify-between text-xs font-medium text-slate-700 dark:text-slate-300 transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-2 min-w-0 text-left">
                  <Icon size={13} strokeWidth={1.75} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span className="leading-snug">{tool.label}</span>
                </span>
                <ArrowUpRight size={12} strokeWidth={1.75} className="text-slate-400 shrink-0" />
              </button>
            );
          })}
        </div>
      </div>
    </aside>
  );
};

const AppContent: React.FC = () => {
  const { user, view, go, guideModalOpen, closeGuide, guideInitialTab, legalModalOpen, closeLegalCenter, legalInitialTab } = useApp();
  const isGov = Boolean(user && ['node_admin', 'spokesperson', 'read_only', 'platform_admin'].includes(user.role));
  const isPrivateProvider = Boolean(
    user &&
      (user.entity_type === 'non_government_entity' ||
        user.dept?.startsWith('ent-') ||
        user.entity_category ||
        ['gayaza_hs', 'namagunga', 'cafe_javas', 'mak_univ', 'mulago_hosp', 'nakasero_hosp', 'serena_hotel_kla', 'stanbic', 'centenary_bank', 'kotsa_taxi', 'kigo_contractors'].includes(user.dept || ''))
  );

  // Internal Founder Operations remain strictly restricted behind Master Key.
  // Public Gov / Entity Demo Desks are accessible once authenticated through GovLoginView / EntityGatewayView.
  const INTERNAL_CDOPS_VIEWS: ViewType[] = ['company_management', 'cd_ops'];
  const WORKSPACE_VIEWS: ViewType[] = [
    'feed',
    'depts',
    'dept_wall',
    'compose',
    'profile',
    'post_detail',
    'gov_projects',
    'project',
    'perk_vault',
  ];
  const DESK_ONLY_VIEWS: ViewType[] = [
    'gov_inbox',
    'gov_reply',
    'gov_audit',
    'gov_team',
    'gov_bulk',
    'gov_billing',
    'gov_admin',
    'entity_team',
    'ps_opm_analytics',
    'opm_command',
    'ps_molg_rollout',
    'ministerial_command',
    'ps_executive_desk',
  ];

  React.useEffect(() => {
    if (!isPlatformUnlocked() && INTERNAL_CDOPS_VIEWS.includes(view)) {
      go('splash');
      return;
    }
    if (!user && WORKSPACE_VIEWS.includes(view)) {
      go('ob1');
      return;
    }
    if (!isPlatformUnlocked() && !isGov && !isPrivateProvider && DESK_ONLY_VIEWS.includes(view)) {
      go('ob2');
    }
  }, [view, user, isGov, isPrivateProvider, go]);

  const renderView = () => {
    switch (view) {
      case 'splash':
        return <SplashView />;
      case 'onboarding_citizen':
      case 'ob1':
      case 'ob_home':
      case 'ob3':
        return <OnboardingCitizenView />;
      case 'gov_login':
      case 'ob2':
        return <GovLoginView />;
      case 'feed':
        return <FeedView />;
      case 'depts':
        return <DepartmentsView />;
      case 'dept_wall':
        return <DeptWallView />;
      case 'post_detail':
        return <PostDetailView />;
      case 'compose':
        return <ComposeView />;
      case 'profile':
        return <ProfileView />;
      case 'gov_inbox':
        return <GovInboxView />;
      case 'gov_reply':
        return <GovReplyView />;
      case 'gov_audit':
        return <GovAuditView />;
      case 'gov_team':
        return isPrivateProvider ? <EntityTeamView /> : <GovTeamView />;
      case 'gov_bulk':
        return <GovBulkView />;
      case 'gov_admin':
        return <GovAdminView />;
      case 'gov_billing':
        return <GovBillingView />;
      case 'entity_register':
        return <EntityRegisterView />;
      case 'entity_gateway':
      case 'entity_portal':
      case 'entity':
        return <EntityGatewayView />;
      case 'entity_team':
        return <EntityTeamView />;
      case 'entity_done':
        return <EntityDoneView />;
      case 'project':
        return <ProjectView />;
      case 'gov_projects':
        return <GovProjectsView />;
      case 'ussd':
        return <UssdView />;
      case 'docs':
        return <DocsView />;
      case 'verify':
        return <VerifyView />;
      case 'ps_opm_analytics':
        return <PsOpmAnalyticsView />;
      case 'opm_command':
        return <OpmNationalDashboardView />;
      case 'ps_molg_rollout':
        return <PsMolgRolloutView />;
      case 'ps_executive_desk':
        return <PsExecutiveDeskView />;
      case 'ministerial_desk':
      case 'ministerial_command':
        return <MinisterialCommandView />;
      case 'company_management':
      case 'cd_ops':
        return <CompanyManagementView />;
      case 'perk_vault':
        return <PerkVaultView />;
      case 'gov_partnership':
        return <GovPartnershipView />;
      case 'transit_preview':
      case 'livery':
        return <TransitPreviewView />;

      default:
        return <SplashView />;
    }
  };

  if (view === 'splash') {
    return (
      <div className="min-h-screen bg-[#f8f9fa] dark:bg-[#0e1116] text-slate-900 dark:text-slate-100 antialiased selection:bg-emerald-500 selection:text-white font-sans">
        <SplashView />
        <TesterFeedbackWidget isSplash />
        <CivicDutyGuideModal isOpen={guideModalOpen} onClose={closeGuide} initialTab={guideInitialTab} />
        <LegalTrustModal isOpen={legalModalOpen} onClose={closeLegalCenter} initialTab={legalInitialTab} />
        <GlobalSocialModals />
      </div>
    );
  }

  const showRightInspector = !isGov && !isPrivateProvider && ['feed', 'depts', 'dept_wall', 'post_detail', 'compose', 'profile', 'gov_projects', 'project'].includes(view);
  const isFullWidthView = [
    'transit_preview',
    'livery',
    'docs',
    'ps_opm_analytics',
    'opm_command',
    'ps_molg_rollout',
    'gov_partnership',
    'perk_vault',
    'company_management',
    'cd_ops',
    'gov_team',
    'ps_executive_desk',
    'gov_admin',
    'gov_billing',
  ].includes(view);

  return (
    <div className="min-h-screen w-full bg-[#f8f9fa] dark:bg-[#0e1116] text-slate-900 dark:text-slate-100 flex antialiased selection:bg-emerald-500 selection:text-white font-sans transition-colors duration-200">
      {/* Left Pane: Google AI Studio Persistent Collapsible Sidebar */}
      <Navigation isWide={isFullWidthView} />

      {/* Center + Right Studio Workspace Column */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        <OfflineSyncHUD />
        <Header />
        <InstallPwaBanner />

        <div className="flex-1 flex min-w-0">
          <div className="flex-1 flex flex-col min-w-0">
            <main
              className={`flex-1 min-w-0 mx-auto w-full pb-20 md:pb-8 ${
                isFullWidthView ? 'max-w-6xl' : 'max-w-3xl'
              }`}
            >
              <ErrorBoundary resetKey={view} onResetToHome={() => go('feed')}>
                {renderView()}
              </ErrorBoundary>
            </main>
            <Footer />
          </div>

          {showRightInspector && <CommunitySnapshotSidebar />}
        </div>
      </div>

      <TesterFeedbackWidget />
      <CivicDutyGuideModal isOpen={guideModalOpen} onClose={closeGuide} initialTab={guideInitialTab} />
      <LegalTrustModal isOpen={legalModalOpen} onClose={closeLegalCenter} initialTab={legalInitialTab} />
      <GlobalSocialModals />
    </div>
  );
};

export default function App() {
  const [gmpQuotaExceeded, setGmpQuotaExceeded] = React.useState(false);

  React.useEffect(() => {
    const onQuotaExceeded = () => setGmpQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuotaExceeded);
    const cleanupTelemetry = initGlobalErrorMonitoring();
    return () => {
      window.removeEventListener('gmp-quota-exceeded', onQuotaExceeded);
      cleanupTelemetry();
    };
  }, []);

  return (
    <ErrorBoundary onResetToHome={() => { window.location.href = '/'; }}>
      {gmpQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}
      <AppProvider>
        <AppContent />
      </AppProvider>
    </ErrorBoundary>
  );
}

