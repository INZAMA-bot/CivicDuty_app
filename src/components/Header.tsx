import React from 'react';
import { useApp } from '../context/AppContext';
import { getDept, getPsMinistryInfo, isMinisterSession } from '../utils/helpers';
import {
  ShieldCheck,
  Building,
  WifiOff,
  CheckCircle2,
  Cloud,
  Award,
  Bell,
  MessageSquare,
  SlidersHorizontal,
  Power,
} from 'lucide-react';
import { TrafficSignalHUD } from './TrafficSignalHUD';
import { TrafficLightLogo } from './TrafficLightLogo';
import { HeaderSettingsMenu } from './HeaderSettingsMenu';
import { getNationalRolloutArrangements } from '../data/tiers';
import { getCountryGovernanceSchema } from '../data/countryGovernance';

const VIEW_LABELS: Record<string, { section: string; title: string }> = {
  feed: { section: 'Citizen', title: 'Home Feed' },
  depts: { section: 'Citizen', title: 'Offices & Desks' },
  dept_wall: { section: 'Citizen', title: 'Office Page' },
  post_detail: { section: 'Citizen', title: 'Post Details' },
  compose: { section: 'Citizen', title: 'Speak · Report or Praise' },
  profile: { section: 'Citizen', title: 'My Profile' },
  perk_vault: { section: 'Citizen', title: 'Perks & Rewards' },
  gov_projects: { section: 'Citizen', title: 'Works Near Me' },
  project: { section: 'Citizen', title: 'Project Details' },
  gov_inbox: { section: 'Office Desk', title: 'Inbox & Cases' },
  gov_reply: { section: 'Office Desk', title: 'Reply & Upload Proof' },
  gov_audit: { section: 'Office Desk', title: 'Activity Log' },
  gov_team: { section: 'Office Desk', title: 'Staff Team' },
  gov_admin: { section: 'Admin', title: 'National Admin' },
  gov_billing: { section: 'Office Desk', title: 'Billing & Plan' },
  ps_executive_desk: { section: 'Leadership', title: 'Permanent Secretary Desk' },
  opm_command: { section: 'Leadership', title: 'OPM Cross-MDA Superadmin' },
  ps_molg_rollout: { section: 'Leadership', title: 'MoLG Local Gov Command' },
  ps_opm_analytics: { section: 'Leadership', title: 'Performance Summary' },
  ministerial_desk: { section: 'Leadership', title: 'Minister Desk' },
  ministerial_command: { section: 'Leadership', title: 'Minister Desk' },
  entity: { section: 'Portals', title: 'Service Provider Login' },
  entity_gateway: { section: 'Portals', title: 'Service Provider Login' },
  entity_register: { section: 'Portals', title: 'Register an Organization' },
  ob1: { section: 'Sign Up', title: 'Citizen Sign-Up' },
  ob2: { section: 'Portals', title: 'Government Desk Login' },
  ussd: { section: 'Tools', title: 'Offline USSD (*3030#)' },
  verify: { section: 'Tools', title: 'Check Receipt Code' },
  docs: { section: 'Help', title: 'How CivicDuty Works' },
  company_management: { section: 'Internal Ops', title: 'Internal Operations' },
};

export const Header: React.FC = () => {
  const {
    user,
    setUser,
    ensureCitizenSession,
    selectedCountry,
    view,
    go,
    profiles,
    isOnline,
    offlineQueue,
    syncOfflineQueue,
    setSelectedMinistryId,
    notifications,
    setNotifModalOpen,
    dmThreads,
    setDmModalOpen,
    t,
  } = useApp();

  if (view === 'splash') return null;

  const activeUser = user || ensureCitizenSession();
  const unreadNotifCount = (notifications || []).filter((n) => !n.read).length;
  const unreadDmCount = (dmThreads || []).reduce((acc, th) => acc + (th.unread || 0), 0);

  const isPortalAuthView = [
    'gov_login',
    'ob2',
    'entity',
    'entity_gateway',
    'entity_portal',
    'entity_register',
    'ob1',
    'onboarding_citizen',
    'ob_home',
    'ob3',
  ].includes(view);

  const isPrivateProvider = Boolean(
    activeUser.entity_type === 'non_government_entity' ||
      activeUser.dept?.startsWith('ent-') ||
      activeUser.entity_category ||
      ['gayaza_hs', 'namagunga', 'cafe_javas', 'mak_univ', 'mulago_hosp', 'nakasero_hosp', 'serena_hotel_kla', 'stanbic', 'centenary_bank', 'kotsa_taxi', 'kigo_contractors'].includes(activeUser.dept || '')
  );

  const isGov = !isPrivateProvider && ['node_admin', 'spokesperson', 'read_only', 'platform_admin'].includes(activeUser.role);
  const profile = profiles[activeUser.id] || { civic_score: 50 };
  const currentCountry = (isGov && !isPortalAuthView ? activeUser.country : selectedCountry || activeUser.country || 'UG').toUpperCase();
  const rolloutData = getNationalRolloutArrangements(currentCountry);
  const gov = getCountryGovernanceSchema(currentCountry);
  const psInfo = getPsMinistryInfo(activeUser);

  const dept = activeUser.dept ? getDept(activeUser.country, activeUser.dept) : null;
  const rawViewInfo = VIEW_LABELS[view] || { section: 'Citizen', title: 'CivicDuty' };
  const localizedTitleMap: Record<string, string> = {
    feed: t('homeFeed') || rawViewInfo.title,
    depts: t('officesDesks') || rawViewInfo.title,
    compose: t('speakPrompt') || rawViewInfo.title,
    profile: t('myProfile') || rawViewInfo.title,
    perk_vault: t('perksRewards') || rawViewInfo.title,
    gov_projects: t('worksNearMe') || rawViewInfo.title,
    docs: t('howCivicDutyWorks') || rawViewInfo.title,
    opm_command: currentCountry === 'UG' ? rawViewInfo.title : `${gov.superadminMinistryShort} Cross-MDA Superadmin`,
    ps_molg_rollout: currentCountry === 'UG' ? rawViewInfo.title : `${gov.localGovMinistryShort} Local Gov Command`,
  };
  const viewInfo = {
    section: rawViewInfo.section,
    title: localizedTitleMap[view] || rawViewInfo.title,
  };

  const isMinister = isMinisterSession(activeUser);

  const handleOpenGovHomeDesk = () => {
    if (isMinister) {
      if (psInfo.ministryId) {
        setSelectedMinistryId(psInfo.ministryId);
      }
      go('ps_executive_desk');
    } else if (psInfo.isNationalSuperadmin) {
      go('opm_command');
    } else if (psInfo.isMoLG) {
      setSelectedMinistryId(psInfo.ministryId || gov.localGovMinistryId);
      go('ps_molg_rollout');
    } else if (psInfo.isPs && psInfo.ministryId) {
      setSelectedMinistryId(psInfo.ministryId);
      go('ps_executive_desk');
    } else {
      go(activeUser.role === 'platform_admin' ? 'gov_admin' : 'gov_team');
    }
  };

  return (
    <header
      id="hdr"
      className="sticky top-0 z-30 backdrop-blur-md border-b border-[#e3e6ea] dark:border-[#262b36] bg-white/95 dark:bg-[#161a22]/95 transition-colors"
    >
      {/* Mobile-First Uncongested Top App Bar */}
      <div className="h-13 px-2 sm:px-4 flex items-center justify-between gap-1.5 sm:gap-2 max-w-full">
        {/* Left: Green Light Logo + Brand & Tagline (Permanently Protected & Never Blocked) */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 min-w-fit">
          <div
            onClick={() => go(isPortalAuthView ? 'splash' : isGov ? 'gov_inbox' : 'feed')}
            className="flex items-center gap-1.5 sm:gap-2 cursor-pointer shrink-0 min-w-fit"
          >
            <TrafficLightLogo size="sm" variant="green-only" />
            <div className="flex flex-col leading-tight shrink-0 min-w-fit">
              <div className="flex items-center gap-1 shrink-0">
                <span className="text-xs sm:text-[13px] font-black tracking-tight text-slate-900 dark:text-slate-100 shrink-0 select-none">
                  CIVICDUTY
                </span>
                {!isPortalAuthView && isGov && (
                  <span className="text-[8px] font-mono font-bold text-emerald-700 dark:text-emerald-400 hidden lg:inline whitespace-nowrap">
                    · {activeUser.real_title_short || activeUser.role_label || 'GOV'}
                  </span>
                )}
              </div>
              <span className="text-[7.5px] sm:text-[8px] font-mono text-emerald-700 dark:text-emerald-400 font-bold uppercase tracking-tight whitespace-nowrap block shrink-0 select-none">
                Speak · Serve · Be Heard
              </span>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-2 text-xs min-w-0 ml-2 pl-2 border-l border-[#e3e6ea] dark:border-[#262b36]">
            <span className="text-slate-400 dark:text-slate-500 font-medium flex items-center gap-1.5 shrink-0">
              <SlidersHorizontal size={13} strokeWidth={1.75} className="text-emerald-600 dark:text-emerald-400" />
              <span>{viewInfo.section}</span>
            </span>
            <span className="text-slate-300 dark:text-slate-700">/</span>
            <span className="font-semibold text-slate-900 dark:text-slate-100 leading-tight break-words">
              {viewInfo.title}
            </span>
          </div>
        </div>

        {/* Center: Compact 3-Signal Sovereign Filter Pill (Desktop Only, hidden on Auth gates) */}
        {!isPortalAuthView && (
          <div className="hidden lg:flex items-center justify-center shrink-0">
            <TrafficSignalHUD compact />
          </div>
        )}

        {/* Right: Uncongested Action Strip + Gear / 3-Dots Dropdown */}
        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
          {isPortalAuthView ? (
            <button
              type="button"
              onClick={() => go('splash')}
              className="px-2.5 h-8 rounded-lg border border-[#e3e6ea] dark:border-[#262b36] bg-[#f1f3f4] dark:bg-[#1e232d] text-slate-700 dark:text-slate-200 hover:border-slate-400 dark:hover:border-slate-600 text-[11px] font-mono font-semibold flex items-center gap-1 transition-colors cursor-pointer"
            >
              <span>← {t('backHome') || 'Home'}</span>
            </button>
          ) : (
            <>
              {/* Offline / Pending Queue Sync Action (only shown when offline or queue has items) */}
              {!isOnline ? (
                <div
                  onClick={syncOfflineQueue}
                  className="flex items-center gap-1 h-8 px-2 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-700 dark:text-amber-400 text-[10px] font-mono font-semibold cursor-pointer"
                  title="Offline Mode — Reports stored locally"
                >
                  <WifiOff size={12} strokeWidth={1.75} />
                  <span className="hidden sm:inline">{t('offline') || 'Offline'}</span>
                </div>
              ) : offlineQueue.length > 0 ? (
                <button
                  onClick={syncOfflineQueue}
                  className="flex items-center gap-1 h-8 px-2 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-700 dark:text-emerald-400 text-[10px] font-mono font-semibold hover:bg-emerald-500/25 transition-all cursor-pointer"
                  title="Sync pending offline reports"
                >
                  <CheckCircle2 size={12} strokeWidth={1.75} />
                  <span>{offlineQueue.length}</span>
                </button>
              ) : null}

              {/* Desk / Watchdog Button (Compact icon on mobile, full label on sm+) */}
              {isGov ? (
                <button
                  type="button"
                  onClick={handleOpenGovHomeDesk}
                  title={
                    psInfo.isNationalSuperadmin
                      ? `Open ${rolloutData.superadminTitle || `${gov.superadminMinistryShort} Cross-MDA National Superadmin Command`}`
                      : psInfo.isMoLG
                      ? `Open Local Government Domain Console (${gov.localGovTitle} · ${gov.localGovVoteLabel})`
                      : psInfo.isPs
                      ? `Open ${psInfo.ministryName || 'Line Ministry Executive Desk'}`
                      : 'Open Official Jurisdiction Desk'
                  }
                  className="h-8 px-2 sm:px-2.5 rounded-lg bg-[#f1f3f4] dark:bg-[#1e232d] border border-[#e3e6ea] dark:border-[#262b36] hover:border-emerald-500/50 text-slate-800 dark:text-slate-200 text-[10px] font-mono font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Building size={12} strokeWidth={1.75} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span className="hidden sm:inline whitespace-nowrap">
                    {activeUser.real_title_short || activeUser.role_label || 'Desk'}
                  </span>
                </button>
              ) : isPrivateProvider ? (
                <button
                  type="button"
                  onClick={() => go('gov_inbox')}
                  title={`Open Provider Desk (${activeUser.organization_name || 'Operations'})`}
                  className="h-8 px-2 sm:px-2.5 rounded-lg bg-emerald-500/10 dark:bg-emerald-950/40 border border-emerald-500/30 hover:border-emerald-500 text-emerald-800 dark:text-emerald-300 text-[10px] font-mono font-bold flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
                >
                  <Building size={12} strokeWidth={1.75} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span className="hidden sm:inline whitespace-nowrap">
                    {activeUser.organization_name
                      ? `${activeUser.organization_name.split('(')[0].trim()}`
                      : 'Desk'}
                  </span>
                  <span className="sm:hidden text-[9px] font-mono font-bold">Desk</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => go('profile')}
                  title="View My Profile & Points"
                  className="flex items-center gap-1 px-2 h-8 rounded-lg bg-[#f1f3f4] dark:bg-[#1e232d] border border-[#e3e6ea] dark:border-[#262b36] text-slate-800 dark:text-slate-200 hover:border-slate-400 dark:hover:border-slate-600 transition-all cursor-pointer font-medium"
                >
                  {profile.avatar_url || activeUser.avatar_url ? (
                    <img
                      src={profile.avatar_url || activeUser.avatar_url}
                      alt="avatar"
                      className="w-4 h-4 rounded-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <ShieldCheck size={12} strokeWidth={1.75} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
                  )}
                  <span className="text-[10px] font-mono tabular-nums font-semibold">{profile.civic_score || 0}pt</span>
                </button>
              )}

              {/* Perks & Rewards Shortcut (Desktop; on mobile it's in bottom tab bar) */}
              <button
                type="button"
                onClick={() => go('perk_vault')}
                aria-label={t('perksRewards') || 'Open Perks & Rewards'}
                title={t('perksRewards') || 'Perks & Rewards'}
                className="hidden md:flex items-center gap-1 px-2.5 h-8 rounded-lg border border-[#e3e6ea] dark:border-[#262b36] bg-[#f1f3f4] dark:bg-[#1e232d] text-slate-800 dark:text-slate-200 hover:border-slate-400 dark:hover:border-slate-600 transition-all cursor-pointer"
              >
                <Award size={13} strokeWidth={1.75} className="text-amber-600 dark:text-amber-400" />
                <span className="text-[11px] font-medium hidden lg:inline">{t('perks') || 'Perks'}</span>
              </button>

              {/* Notification Bell Button */}
              <button
                type="button"
                onClick={() => setNotifModalOpen(true)}
                aria-label="Notifications"
                title="Notifications"
                className="relative flex items-center justify-center w-[34px] h-[34px] sm:w-[36px] sm:h-[36px] rounded-lg border border-[#e3e6ea] dark:border-[#262b36] bg-[#f1f3f4] dark:bg-[#1e232d] text-slate-700 dark:text-slate-200 hover:border-slate-400 dark:hover:border-slate-600 transition-all cursor-pointer"
              >
                <Bell size={14} strokeWidth={1.75} />
                {unreadNotifCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[14px] h-[14px] px-0.5 rounded-full bg-rose-600 text-white text-[8px] font-mono font-bold flex items-center justify-center">
                    {unreadNotifCount}
                  </span>
                )}
              </button>

              {/* Direct Messages Inbox Button */}
              <button
                type="button"
                onClick={() => setDmModalOpen(true)}
                aria-label="Messages"
                title="Messages"
                className="relative flex items-center justify-center w-[34px] h-[34px] sm:w-[36px] sm:h-[36px] rounded-lg border border-[#e3e6ea] dark:border-[#262b36] bg-[#f1f3f4] dark:bg-[#1e232d] text-slate-700 dark:text-slate-200 hover:border-slate-400 dark:hover:border-slate-600 transition-all cursor-pointer"
              >
                <MessageSquare size={14} strokeWidth={1.75} />
                {unreadDmCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[14px] h-[14px] px-0.5 rounded-full bg-indigo-600 text-white text-[8px] font-mono font-bold flex items-center justify-center">
                    {unreadDmCount}
                  </span>
                )}
              </button>
            </>
          )}

          {/* Compiled Gear / 3-Dots Dropdown Menu (Country, Language, Theme, Docs, Field Guide) */}
          <HeaderSettingsMenu />
        </div>
      </div>
    </header>
  );
};


