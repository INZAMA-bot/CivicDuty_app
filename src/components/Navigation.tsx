import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { ViewType } from '../types';
import { getPsMinistryInfo, isMinisterSession } from '../utils/helpers';
import { getCountryGovernanceSchema } from '../data/countryGovernance';
import {
  Shield,
  Building2,
  Plus,
  User,
  Inbox,
  Users,
  Eye,
  Power,
  Award,
  Scale,
  Layers,
  ShieldCheck,
  Landmark,
  Terminal,
  FileCheck2,
  BookOpen,
  HelpCircle,
  FileText,
  PanelLeftClose,
  PanelLeftOpen,
  SlidersHorizontal,
  Briefcase,
  HardHat,
  ChevronDown,
  ChevronRight,
} from 'lucide-react';
import { TrafficLightLogo } from './TrafficLightLogo';

interface NavigationProps {
  isWide?: boolean;
}

export const Navigation: React.FC<NavigationProps> = () => {
  const { user, ensureCitizenSession, view, go, t, setSelectedMinistryId, openGuide, openLegalCenter, activeDeskSection, openDeskPerksVaults, isGovEnabled, selectedCountry, signOutToCountryGate } = useApp();
  const [collapsed, setCollapsed] = useState(false);
  const [showOtherPortals, setShowOtherPortals] = useState(false);

  const isPortalEntryView = [
    'splash',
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

  if (isPortalEntryView) return null;

  const activeUser = user || ensureCitizenSession();
  const psInfo = getPsMinistryInfo(activeUser);
  const navCountry = (activeUser.country || selectedCountry || 'UG') as any;
  const navGov = getCountryGovernanceSchema(navCountry);
  const govEnabled = isGovEnabled(navCountry);

  const isPrivateProvider = Boolean(
    activeUser.entity_type === 'non_government_entity' ||
      activeUser.dept?.startsWith('ent-') ||
      activeUser.entity_category ||
      ['gayaza_hs', 'namagunga', 'cafe_javas', 'mak_univ', 'mulago_hosp', 'nakasero_hosp', 'serena_hotel_kla', 'stanbic', 'centenary_bank', 'kotsa_taxi', 'kigo_contractors'].includes(activeUser.dept || '')
  );

  const isGov = !isPrivateProvider && ['node_admin', 'spokesperson', 'read_only', 'platform_admin'].includes(activeUser.role);


  // Check if political minister (Constitution Arts 111 & 117 - strategic policy oversight, apolitical head, no civil service team execution)
  const isMinister = isMinisterSession(activeUser);

  // Check if grassroots lowest administrative officer (Parish Chief / Town Agent / Ward Officer)
  const isGrassrootsChief = Boolean(
    activeUser.role === 'parish_chief' ||
      activeUser.deskCode?.includes('PARISH') ||
      activeUser.deskCode?.includes('WARD') ||
      activeUser.hierarchy_level === 'tier1_lowest' ||
      activeUser.hierarchy_level === 'tier1_parish' ||
      activeUser.real_title_short?.toLowerCase().includes('parish chief') ||
      activeUser.real_title_short?.toLowerCase().includes('town agent') ||
      activeUser.real_title_short?.toLowerCase().includes('ward admin')
  );

  // Strictly restrict the National Government Superadmin console to OPM (Uganda) / National Superadmin (not MoLG, Line PS, or Private Corporate)
  const isSuperAdmin =
    !isMinister &&
    !psInfo.isMoLG &&
    activeUser.entity_type !== 'non_government_entity' &&
    (psInfo.isNationalSuperadmin ||
      (activeUser.role === 'platform_admin' && !activeUser.is_civicduty_internal));

  // MoLG Local Government Domain Admin (Vote 011 — 146 Districts, Cities & Parishes)
  const isMoLGDomain =
    !isMinister &&
    activeUser.entity_type !== 'non_government_entity' &&
    psInfo.isMoLG;

  // Strict Line Ministry PS (Health, Works, Finance, Water, Education, ICT, etc.)
  const isStrictLinePs =
    !isMinister &&
    !isSuperAdmin &&
    !isMoLGDomain &&
    psInfo.isPs;

  // Statutory Accounting Officers and Grassroots Desk Leads who manage staff teams (PS, CAO, Town Clerk, Utility MD, Parish Chief)
  const isAccountingOfficer = !isMinister && (isGrassrootsChief || activeUser.role === 'node_admin' || activeUser.role === 'platform_admin' || activeUser.is_admin || psInfo.isPs || activeUser.role === 'spokesperson');

  const handleApexClick = () => {
    if (psInfo.ministryId) {
      setSelectedMinistryId(psInfo.ministryId);
    }
    go('ps_executive_desk');
  };

  const handleComposeDispatch = () => {
    if (view === 'feed') {
      const el = document.getElementById('civic-feed-dispatcher');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        window.dispatchEvent(new CustomEvent('open-civic-dispatcher'));
        return;
      }
    }
    go('compose');
  };

  const citizenWorkspaceItems: { id: ViewType; label: string; icon: React.ElementType; onClick?: () => void; active?: boolean }[] = [
    { id: 'feed', label: t('homeFeed') || 'Home Feed', icon: Layers, active: view === 'feed' || view === 'post_detail' },
    ...(govEnabled
      ? [{ id: 'gov_projects' as ViewType, label: t('worksNearMe') || 'Works Near Me', icon: HardHat, active: view === 'gov_projects' || view === 'project' }]
      : []),
    { id: 'depts', label: govEnabled ? (t('officesDesks') || 'Offices & Desks') : (t('servicesNearMe') || 'Services Near Me'), icon: Building2, active: view === 'depts' || view === 'dept_wall' },
    { id: 'perk_vault', label: t('perksRewards') || 'Perks & Rewards', icon: Award },
    { id: 'profile', label: t('myProfile') || 'My Profile', icon: User },
  ];

  // Dedicated Workspace Navigation for Private Providers (Schools, Hospitals, Restaurants, Banks, SACCOs)
  const providerWorkspaceItems: { id: ViewType; label: string; icon: React.ElementType; onClick?: () => void; active?: boolean }[] = [
    {
      id: 'gov_inbox',
      label: activeUser.organization_name
        ? `${activeUser.organization_name.split('(')[0].trim()} Desk`
        : 'Provider Desk',
      icon: Building2,
      onClick: () => openDeskPerksVaults('inbox'),
      active: (view === 'gov_inbox' || view === 'gov_reply') && activeDeskSection !== 'perks_vaults',
    },
    {
      id: 'gov_projects',
      label: activeUser.entity_category === 'private_contractor' ? 'Contract Works' : 'Facility Upgrades',
      icon: activeUser.entity_category === 'private_contractor' ? HardHat : Briefcase,
    },
    { id: 'entity_team', label: 'Staff & Team Roster', icon: Users },
    { id: 'gov_audit', label: 'Audit Chain', icon: Scale },
    { id: 'entity_register', label: 'Desk Profile & Tier', icon: Layers },
    {
      id: 'gov_inbox',
      label: 'Perks & Desk Vaults',
      icon: Award,
      onClick: () => openDeskPerksVaults('perks_vaults'),
      active: view === 'gov_inbox' && activeDeskSection === 'perks_vaults',
    },
  ];

  // Government Desk Workspace Navigation
  const govWorkspaceItems: { id: ViewType; label: string; icon: React.ElementType; onClick?: () => void; active?: boolean }[] = [
    {
      id: 'gov_inbox',
      label: isGrassrootsChief ? 'Grassroots Inbox' : isMinister ? 'Portfolio Inbox' : 'Official Inbox',
      icon: Inbox,
      onClick: () => openDeskPerksVaults('inbox'),
      active: (view === 'gov_inbox' || view === 'gov_reply') && activeDeskSection !== 'perks_vaults',
    },
    { id: 'gov_projects', label: isMinister ? 'Portfolio Works (RO)' : 'Public Works', icon: Building2 },
    ...(isAccountingOfficer
      ? [
          {
            id: 'gov_team' as ViewType,
            label: isGrassrootsChief
              ? 'Parish Team'
              : isMoLGDomain
              ? 'Local Gov Roster'
              : isStrictLinePs
              ? 'Ministry Team'
              : 'Team Roster',
            icon: Users,
          },
        ]
      : []),
    ...(isStrictLinePs
      ? [
          {
            id: 'ps_executive_desk' as ViewType,
            label: 'Ministry Executive',
            icon: Landmark,
            onClick: handleApexClick,
            active: view === 'ps_executive_desk',
          },
        ]
      : []),
    ...(isMoLGDomain
      ? [
          {
            id: 'ps_molg_rollout' as ViewType,
            label: navCountry === 'UG' ? 'Local Gov Command' : `${navGov.localGovMinistryShort} Command`,
            icon: Landmark,
            onClick: () => {
              setSelectedMinistryId(psInfo.ministryId || navGov.localGovMinistryId);
              go('ps_molg_rollout');
            },
            active: view === 'ps_molg_rollout',
          },
          {
            id: 'ps_executive_desk' as ViewType,
            label: navCountry === 'UG' ? 'Vote 011 Operations' : `${navGov.localGovVoteLabel} Ops`,
            icon: SlidersHorizontal,
            onClick: handleApexClick,
            active: view === 'ps_executive_desk',
          },
        ]
      : []),
    ...(isMinister
      ? [
          {
            id: 'ps_executive_desk' as ViewType,
            label: 'Ministerial Executive (RO)',
            icon: Scale,
            onClick: handleApexClick,
            active: view === 'ps_executive_desk',
          },
        ]
      : []),
    ...(isSuperAdmin
      ? [
          {
            id: 'opm_command' as ViewType,
            label: navCountry === 'UG' ? 'OPM Cross-MDA Command' : `${navGov.superadminMinistryShort} Apex Command`,
            icon: Landmark,
            onClick: () => go('opm_command'),
            active: view === 'opm_command',
          },
          {
            id: 'gov_admin' as ViewType,
            label: 'Superadmin Console',
            icon: SlidersHorizontal,
            onClick: () => go('gov_admin'),
            active: view === 'gov_admin',
          },
        ]
      : []),
    {
      id: 'gov_inbox',
      label: 'Perks & Desk Vaults',
      icon: Award,
      onClick: () => openDeskPerksVaults('perks_vaults'),
      active: view === 'gov_inbox' && activeDeskSection === 'perks_vaults',
    },
    { id: 'gov_audit', label: 'Audit Chain', icon: FileCheck2 },
    { id: 'feed', label: isGrassrootsChief ? 'Grassroots Feed' : 'Public Feed', icon: Eye },
  ];

  const otherPortalsAndTools: { id: ViewType; label: string; icon: React.ElementType }[] = [
    ...(govEnabled
      ? [{ id: 'ob2' as ViewType, label: 'Government Login', icon: Landmark }]
      : [{ id: 'gov_partnership' as ViewType, label: 'Gov Partnership', icon: Landmark }]),
    { id: 'entity', label: 'Provider Login', icon: ShieldCheck },
    { id: 'ussd', label: 'Offline USSD (*3030#)', icon: Terminal },
    { id: 'verify', label: 'Check Receipt Code', icon: FileCheck2 },
    { id: 'docs', label: 'How CivicDuty Works', icon: BookOpen },
  ];

  return (
    <>
      {/* DESKTOP: Google AI Studio Left Persistent Collapsible Navigation Rail */}
      <aside
        id="studio-left-rail"
        className={`hidden md:flex flex-col justify-between border-r border-[#e3e6ea] dark:border-[#262b36] bg-[#f8f9fa] dark:bg-[#0e1116] shrink-0 select-none transition-all duration-200 sticky top-0 h-screen z-30 ${
          collapsed ? 'w-[64px]' : 'w-[236px]'
        }`}
      >
        <div className="flex flex-col min-h-0 flex-1 overflow-y-auto no-scrollbar">
          {/* Top Studio Brand Header */}
          <div className="h-13 px-3 border-b border-[#e3e6ea] dark:border-[#262b36] flex items-center justify-between gap-2 shrink-0 bg-white dark:bg-[#161a22]">
            <div
              onClick={() => (isGov || isPrivateProvider ? openDeskPerksVaults('inbox') : go('feed'))}
              className="flex items-center gap-2 min-w-0 cursor-pointer group"
              title="CivicDuty Studio"
            >
              <TrafficLightLogo size="sm" variant="green-only" className="shrink-0" />
              {!collapsed && (
                <div className="min-w-0 flex flex-col leading-none">
                  <span className="text-[13px] font-black tracking-tight text-slate-900 dark:text-slate-100">
                    CIVICDUTY
                  </span>
                  <span className="text-[8.5px] font-mono font-bold uppercase tracking-tight text-emerald-700 dark:text-emerald-400 mt-0.5 leading-tight">
                    Speak · Serve · Be Heard
                  </span>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => setCollapsed(!collapsed)}
              className="w-7 h-7 rounded-md hover:bg-[#e3e6ea]/60 dark:hover:bg-[#1e232d] text-slate-500 dark:text-slate-400 flex items-center justify-center transition-colors cursor-pointer shrink-0"
              title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {collapsed ? (
                <PanelLeftOpen size={15} strokeWidth={1.75} />
              ) : (
                <PanelLeftClose size={15} strokeWidth={1.75} />
              )}
            </button>
          </div>

          {/* Primary Action Button (Tailored to logged-in desk mode) */}
          <div className="p-2.5 shrink-0">
            {isGov ? (
              <button
                type="button"
                onClick={() => (isMinister ? go('ps_executive_desk') : openDeskPerksVaults('inbox'))}
                title={isGrassrootsChief ? 'Grassroots Inbox' : isMinister ? 'Ministerial Portfolio Desk' : 'Official Jurisdiction Inbox'}
                className={`w-full min-h-9 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-xs flex items-center ${
                  collapsed ? 'justify-center px-0' : 'justify-start px-3 gap-2'
                } transition-colors cursor-pointer text-left`}
              >
                <Inbox size={16} strokeWidth={2} className="shrink-0" />
                {!collapsed && (
                  <span className="leading-tight">
                    {isGrassrootsChief ? 'Grassroots Inbox' : isMinister ? 'Ministerial Desk' : 'Official Inbox'}
                  </span>
                )}
              </button>
            ) : isPrivateProvider ? (
              <button
                type="button"
                onClick={() => openDeskPerksVaults('inbox')}
                title="Provider Operations Desk"
                className={`w-full min-h-9 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-xs flex items-center ${
                  collapsed ? 'justify-center px-0' : 'justify-start px-3 gap-2'
                } transition-colors cursor-pointer text-left`}
              >
                <Building2 size={16} strokeWidth={2} className="shrink-0" />
                {!collapsed && (
                  <span className="leading-tight">
                    {activeUser.organization_name
                      ? `${activeUser.organization_name.split('(')[0].trim()} Desk`
                      : 'Provider Desk'}
                  </span>
                )}
              </button>
            ) : (
              <button
                type="button"
                onClick={handleComposeDispatch}
                title={t('speakPrompt') || 'Speak: Report an Issue or Praise Good Service'}
                className={`w-full min-h-9 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-xs flex items-center ${
                  collapsed ? 'justify-center px-0' : 'justify-start px-3 gap-2'
                } transition-colors cursor-pointer text-left`}
              >
                <Plus size={16} strokeWidth={2} className="shrink-0" />
                {!collapsed && <span className="leading-tight">{t('speakPrompt') || 'Speak · Report / Praise'}</span>}
              </button>
            )}
          </div>

          {/* Primary Workspace Links */}
          <div className="px-2 py-1 space-y-0.5">
            {!collapsed && (
              <div className="px-2.5 pb-1 text-[10px] font-mono font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                {isPrivateProvider
                  ? 'Provider Desk'
                  : isGov
                  ? isGrassrootsChief
                    ? 'Grassroots Desk'
                    : isMinister
                    ? 'Ministerial Desk (RO)'
                    : 'Official Desk'
                  : 'Menu'}
              </div>
            )}

            {(isPrivateProvider ? providerWorkspaceItems : isGov ? govWorkspaceItems : citizenWorkspaceItems).map((item) => {
              const Icon = item.icon;
              const isActive = item.active !== undefined ? item.active : view === item.id;
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={item.onClick || (() => go(item.id))}
                  title={item.label}
                  className={`w-full min-h-8.5 py-1.5 rounded-lg flex items-center text-left ${
                    collapsed ? 'justify-center px-0' : 'px-2.5 gap-2.5'
                  } text-[12.5px] transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-slate-200/80 dark:bg-[#1e232d] text-slate-900 dark:text-white font-semibold'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200/40 dark:hover:bg-[#161a22] hover:text-slate-900 dark:hover:text-slate-200 font-medium'
                  }`}
                >
                  <Icon
                    size={16}
                    strokeWidth={1.75}
                    className={`shrink-0 ${
                      isActive ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-500 dark:text-slate-400'
                    }`}
                  />
                  {!collapsed && <span className="leading-tight">{item.label}</span>}
                </button>
              );
            })}
          </div>

          {/* Other Portals & Tools — Collapsible so everyday citizen navigation stays clean */}
          {!isGov && !isPrivateProvider && (
            <div className="px-2 py-2 mt-1 border-t border-[#e3e6ea] dark:border-[#262b36] space-y-0.5">
              {!collapsed ? (
                <button
                  type="button"
                  onClick={() => setShowOtherPortals((prev) => !prev)}
                  className="w-full px-2.5 py-1.5 rounded-lg flex items-center justify-between text-[10px] font-mono font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 hover:bg-slate-200/40 dark:hover:bg-[#161a22] transition-colors cursor-pointer"
                >
                  <span>Other Portals &amp; Tools</span>
                  {showOtherPortals ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
                </button>
              ) : null}
              {(collapsed || showOtherPortals) &&
                otherPortalsAndTools.map((tool) => {
                  const Icon = tool.icon;
                  const isActive = view === tool.id;
                  return (
                    <button
                      key={tool.id}
                      type="button"
                      onClick={() => go(tool.id)}
                      title={tool.label}
                      className={`w-full min-h-8 py-1.5 rounded-lg flex items-center text-left ${
                        collapsed ? 'justify-center px-0' : 'px-2.5 gap-2.5'
                      } text-[12px] transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-slate-200/80 dark:bg-[#1e232d] text-slate-900 dark:text-white font-semibold'
                          : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200/40 dark:hover:bg-[#161a22] hover:text-slate-900 dark:hover:text-slate-200 font-medium'
                      }`}
                    >
                      <Icon
                        size={15}
                        strokeWidth={1.75}
                        className={`shrink-0 ${
                          isActive ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-500 dark:text-slate-400'
                        }`}
                      />
                      {!collapsed && <span className="leading-tight">{tool.label}</span>}
                    </button>
                  );
                })}
            </div>
          )}
        </div>

        {/* Bottom Footer */}
        <div className="p-2 border-t border-[#e3e6ea] dark:border-[#262b36] bg-white dark:bg-[#161a22] space-y-0.5 shrink-0">
          <button
            type="button"
            onClick={() => openGuide('quickstart')}
            title="User Guide & Quickstart"
            className={`w-full min-h-8 py-1.5 rounded-lg flex items-center text-left ${
              collapsed ? 'justify-center px-0' : 'px-2.5 gap-2.5'
            } text-[12px] font-medium text-slate-600 dark:text-slate-400 hover:bg-[#f1f3f4] dark:hover:bg-[#1e232d] hover:text-slate-900 dark:hover:text-slate-200 transition-colors cursor-pointer`}
          >
            <HelpCircle size={15} strokeWidth={1.75} className="shrink-0 text-emerald-600 dark:text-emerald-400" />
            {!collapsed && <span className="leading-tight">{t('userGuide') || 'User Guide'}</span>}
          </button>

          <button
            type="button"
            onClick={() => openLegalCenter('about')}
            title="About, Privacy & Terms"
            className={`w-full min-h-8 py-1.5 rounded-lg flex items-center text-left ${
              collapsed ? 'justify-center px-0' : 'px-2.5 gap-2.5'
            } text-[12px] font-medium text-slate-600 dark:text-slate-400 hover:bg-[#f1f3f4] dark:hover:bg-[#1e232d] hover:text-slate-900 dark:hover:text-slate-200 transition-colors cursor-pointer`}
          >
            <FileText size={15} strokeWidth={1.75} className="shrink-0 text-slate-500 dark:text-slate-400" />
            {!collapsed && <span className="leading-tight">{t('privacyTerms') || 'Privacy & Terms'}</span>}
          </button>

          <button
            type="button"
            onClick={() => signOutToCountryGate(undefined, 'splash')}
            title={isGov ? 'Exit Official Desk' : isPrivateProvider ? 'Exit Provider Desk' : (t('signOutSwitch') || 'Sign Out / Switch Portal')}
            className={`w-full min-h-8 py-1.5 rounded-lg flex items-center text-left ${
              collapsed ? 'justify-center px-0' : 'px-2.5 gap-2.5'
            } text-[12px] font-medium text-slate-600 dark:text-slate-400 hover:bg-rose-500/10 hover:text-rose-600 dark:hover:text-rose-400 transition-colors cursor-pointer`}
          >
            {isGov || isPrivateProvider ? (
              <Power size={15} strokeWidth={1.75} className="shrink-0 text-rose-500" />
            ) : (
              <Shield size={15} strokeWidth={1.75} className="shrink-0" />
            )}
            {!collapsed && <span className="leading-tight">{isGov ? 'Exit Official Desk' : isPrivateProvider ? 'Exit Provider Desk' : (t('signOutSwitch') || 'Sign Out / Switch')}</span>}
          </button>
        </div>
      </aside>

      {/* MOBILE: Ergonomic Thumb-Zone Bottom Tab Bar (< md) */}
      <nav
        id="nav"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 border-t border-[#e3e6ea] dark:border-[#262b36] px-1.5 py-1 pb-safe bg-white/95 dark:bg-[#161a22]/95 backdrop-blur-xl transition-colors"
        style={{ minHeight: '60px' }}
      >
        <div className="flex justify-around items-center h-full gap-1">
          {isPrivateProvider ? (
            <>
              <button
                onClick={() => openDeskPerksVaults('inbox')}
                className={`flex-1 min-h-[46px] flex flex-col items-center justify-center gap-0.5 rounded-xl transition-colors cursor-pointer ${
                  (view === 'gov_inbox' || view === 'gov_reply') && activeDeskSection !== 'perks_vaults'
                    ? 'text-indigo-600 dark:text-indigo-400 bg-indigo-500/10 font-semibold'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                <Inbox size={18} strokeWidth={1.75} />
                <span className="text-[9.5px] font-mono">Inbox</span>
              </button>
              <button
                onClick={() => openDeskPerksVaults('perks_vaults')}
                className={`flex-1 min-h-[46px] flex flex-col items-center justify-center gap-0.5 rounded-xl transition-colors cursor-pointer ${
                  view === 'gov_inbox' && activeDeskSection === 'perks_vaults'
                    ? 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 font-semibold'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                <Award size={18} strokeWidth={1.75} />
                <span className="text-[9.5px] font-mono">Vaults</span>
              </button>
              <button
                onClick={() => go('gov_projects')}
                className={`flex-1 min-h-[46px] flex flex-col items-center justify-center gap-0.5 rounded-xl transition-colors cursor-pointer ${
                  view === 'gov_projects' || view === 'project'
                    ? 'text-indigo-600 dark:text-indigo-400 bg-indigo-500/10 font-semibold'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                <Building2 size={18} strokeWidth={1.75} />
                <span className="text-[9.5px] font-mono">Works</span>
              </button>
              <button
                onClick={() => go('entity_team')}
                className={`flex-1 min-h-[46px] flex flex-col items-center justify-center gap-0.5 rounded-xl transition-colors cursor-pointer ${
                  view === 'entity_team'
                    ? 'text-indigo-600 dark:text-indigo-400 bg-indigo-500/10 font-semibold'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                <Users size={18} strokeWidth={1.75} />
                <span className="text-[9.5px] font-mono">Team</span>
              </button>
              <button
                onClick={() => go('gov_audit')}
                className={`flex-1 min-h-[46px] flex flex-col items-center justify-center gap-0.5 rounded-xl transition-colors cursor-pointer ${
                  view === 'gov_audit'
                    ? 'text-indigo-600 dark:text-indigo-400 bg-indigo-500/10 font-semibold'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                <Scale size={18} strokeWidth={1.75} />
                <span className="text-[9.5px] font-mono">Audit</span>
              </button>
              <button
                onClick={() => signOutToCountryGate(undefined, 'splash')}
                className="flex-1 min-h-[46px] flex flex-col items-center justify-center gap-0.5 rounded-xl text-rose-500 dark:text-rose-400 cursor-pointer"
              >
                <Power size={18} strokeWidth={1.75} />
                <span className="text-[9.5px] font-mono">Exit</span>
              </button>
            </>
          ) : isGov ? (
            <>
              <button
                onClick={() => openDeskPerksVaults('inbox')}
                className={`flex-1 min-h-[46px] flex flex-col items-center justify-center gap-0.5 rounded-xl transition-colors cursor-pointer ${
                  (view === 'gov_inbox' || view === 'gov_reply') && activeDeskSection !== 'perks_vaults'
                    ? 'text-indigo-600 dark:text-indigo-400 bg-indigo-500/10 font-semibold'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                <Inbox size={18} strokeWidth={1.75} />
                <span className="text-[9.5px] font-mono">{isGrassrootsChief ? 'Grassroots' : isMinister ? 'Inbox' : 'Inbox'}</span>
              </button>
              <button
                onClick={() => openDeskPerksVaults('perks_vaults')}
                className={`flex-1 min-h-[46px] flex flex-col items-center justify-center gap-0.5 rounded-xl transition-colors cursor-pointer ${
                  view === 'gov_inbox' && activeDeskSection === 'perks_vaults'
                    ? 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 font-semibold'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                <Award size={18} strokeWidth={1.75} />
                <span className="text-[9.5px] font-mono">Vaults</span>
              </button>
              <button
                onClick={() => go('gov_projects')}
                className={`flex-1 min-h-[46px] flex flex-col items-center justify-center gap-0.5 rounded-xl transition-colors cursor-pointer ${
                  view === 'gov_projects' || view === 'project'
                    ? 'text-indigo-600 dark:text-indigo-400 bg-indigo-500/10 font-semibold'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                <Building2 size={18} strokeWidth={1.75} />
                <span className="text-[9.5px] font-mono">{isMinister ? 'Portfolio' : 'Works'}</span>
              </button>
              {isAccountingOfficer && (
                <button
                  onClick={() => go('gov_team')}
                  className={`flex-1 min-h-[46px] flex flex-col items-center justify-center gap-0.5 rounded-xl transition-colors cursor-pointer ${
                    view === 'gov_team'
                      ? 'text-indigo-600 dark:text-indigo-400 bg-indigo-500/10 font-semibold'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  <Users size={18} strokeWidth={1.75} />
                  <span className="text-[9.5px] font-mono">Team</span>
                </button>
              )}
              {isSuperAdmin && (
                <button
                  onClick={() => go('opm_command')}
                  className={`flex-1 min-h-[46px] flex flex-col items-center justify-center gap-0.5 rounded-xl transition-colors cursor-pointer ${
                    view === 'opm_command'
                      ? 'text-indigo-600 dark:text-indigo-400 bg-indigo-500/10 font-semibold'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  <SlidersHorizontal size={18} strokeWidth={1.75} />
                  <span className="text-[9.5px] font-mono">
                    {navCountry === 'UG' ? 'OPM' : navGov.superadminMinistryShort}
                  </span>
                </button>
              )}
              {isMoLGDomain && (
                <button
                  onClick={() => {
                    setSelectedMinistryId(psInfo.ministryId || navGov.localGovMinistryId);
                    go('ps_molg_rollout');
                  }}
                  className={`flex-1 min-h-[46px] flex flex-col items-center justify-center gap-0.5 rounded-xl transition-colors cursor-pointer ${
                    view === 'ps_molg_rollout'
                      ? 'text-indigo-600 dark:text-indigo-400 bg-indigo-500/10 font-semibold'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  <Landmark size={18} strokeWidth={1.75} />
                  <span className="text-[9.5px] font-mono">LocalGov</span>
                </button>
              )}
              {isStrictLinePs && (
                <button
                  onClick={handleApexClick}
                  className={`flex-1 min-h-[46px] flex flex-col items-center justify-center gap-0.5 rounded-xl transition-colors cursor-pointer ${
                    view === 'ps_executive_desk'
                      ? 'text-indigo-600 dark:text-indigo-400 bg-indigo-500/10 font-semibold'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  <Landmark size={18} strokeWidth={1.75} />
                  <span className="text-[9.5px] font-mono">Ministry</span>
                </button>
              )}
              {isMinister && (
                <button
                  onClick={handleApexClick}
                  className={`flex-1 min-h-[46px] flex flex-col items-center justify-center gap-0.5 rounded-xl transition-colors cursor-pointer ${
                    view === 'ps_executive_desk'
                      ? 'text-indigo-600 dark:text-indigo-400 bg-indigo-500/10 font-semibold'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  <Landmark size={18} strokeWidth={1.75} />
                  <span className="text-[9.5px] font-mono">Minister</span>
                </button>
              )}
              <button
                onClick={() => go('gov_audit')}
                className={`flex-1 min-h-[46px] flex flex-col items-center justify-center gap-0.5 rounded-xl transition-colors cursor-pointer ${
                  view === 'gov_audit'
                    ? 'text-indigo-600 dark:text-indigo-400 bg-indigo-500/10 font-semibold'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                <Scale size={18} strokeWidth={1.75} />
                <span className="text-[9.5px] font-mono">Audit</span>
              </button>
              <button
                onClick={() => signOutToCountryGate(undefined, 'splash')}
                className="flex-1 min-h-[46px] flex flex-col items-center justify-center gap-0.5 rounded-xl text-rose-500 dark:text-rose-400 cursor-pointer"
              >
                <Power size={18} strokeWidth={1.75} />
                <span className="text-[9.5px] font-mono">Exit</span>
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => go('feed')}
                className={`flex-1 min-h-[46px] flex flex-col items-center justify-center gap-0.5 rounded-xl transition-colors cursor-pointer ${
                  view === 'feed' || view === 'post_detail'
                    ? 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 font-semibold'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                <Layers size={18} strokeWidth={1.75} />
                <span className="text-[9.5px] font-mono">{t('feed')}</span>
              </button>
              <button
                onClick={() => go('depts')}
                className={`flex-1 min-h-[46px] flex flex-col items-center justify-center gap-0.5 rounded-xl transition-colors cursor-pointer ${
                  view === 'depts' || view === 'dept_wall'
                    ? 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 font-semibold'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                <Building2 size={18} strokeWidth={1.75} />
                <span className="text-[9.5px] font-mono">{t('depts')}</span>
              </button>
              <button
                onClick={handleComposeDispatch}
                className="flex-1 min-h-[46px] max-w-[76px] flex flex-col items-center justify-center gap-0.5 rounded-xl bg-emerald-600 active:scale-95 text-white font-semibold shadow-2xs transition-transform cursor-pointer"
              >
                <Plus size={18} strokeWidth={2.25} />
                <span className="text-[9.5px] font-mono">{t('compose')}</span>
              </button>
              <button
                onClick={() => go('perk_vault')}
                className={`flex-1 min-h-[46px] flex flex-col items-center justify-center gap-0.5 rounded-xl transition-colors cursor-pointer ${
                  view === 'perk_vault'
                    ? 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 font-semibold'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                <Award size={18} strokeWidth={1.75} />
                <span className="text-[9.5px] font-mono">{t('perks') || 'Perks'}</span>
              </button>
              <button
                onClick={() => go('profile')}
                className={`flex-1 min-h-[46px] flex flex-col items-center justify-center gap-0.5 rounded-xl transition-colors cursor-pointer ${
                  view === 'profile'
                    ? 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 font-semibold'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                <User size={18} strokeWidth={1.75} />
                <span className="text-[9.5px] font-mono">{t('profile')}</span>
              </button>
            </>
          )}
        </div>
      </nav>
    </>
  );
};


