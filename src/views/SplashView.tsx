import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import {
  ArrowRight,
  ShieldCheck,
  Landmark,
  Building2,
  Check,
  Layers,
  Lock,
  KeyRound,
  X,
  ShieldAlert,
  Search,
  Clock,
  HelpCircle,
  FileCheck2,
  MessageCircle,
  Scale,
} from 'lucide-react';
import { COUNTRIES, allDepts } from '../data/countries';
import { getCountryPitch } from '../data/countryPitches';
import { isGovernmentDept } from '../utils/geolocation';
import { TrafficLightLogo } from '../components/TrafficLightLogo';
import { HeaderSettingsMenu } from '../components/HeaderSettingsMenu';
import { InstallPwaBanner } from '../components/InstallPwaBanner';
import { StatutoryPipelineCard } from '../components/StatutoryPipelineCard';
import { Footer } from '../components/Footer';
import { trackVisitorInteraction } from '../services/analyticsService';
import { CdOpsOperatorSession } from '../constants/masterAuth';
import { CdOpsAuthForm } from '../components/CdOpsAuthForm';

export const SplashView: React.FC = () => {
  const {
    user,
    setUser,
    go,
    posts,
    ensureCitizenSession,
    selectedCountry,
    getCountrySectorMode,
    isGovEnabled,
    t,
  } = useApp();

  const [showAccessModal, setShowAccessModal] = useState(false);
  const [pendingRoute, setPendingRoute] = useState<string | null>(null);

  const sectorMode = getCountrySectorMode(selectedCountry);
  const govEnabled = isGovEnabled(selectedCountry);
  const countryName = COUNTRIES[selectedCountry]?.name || selectedCountry;

  const countryScopedPosts = posts.filter(
    (p) => p.country === selectedCountry && (govEnabled || p.lane === 'consumer')
  );
  const metricPosts = countryScopedPosts.length > 0 ? countryScopedPosts : posts;
  const total = metricPosts.length;
  const resolved = metricPosts.filter((p) => p.status === 'resolved').length;
  const corrupt = metricPosts.filter((p) => p.category === 'corruption').length;
  const privateDesksCount = allDepts(selectedCountry).filter((d) => !isGovernmentDept(d)).length;
  const countriesCount = Object.keys(COUNTRIES).length;
  const countryPitch = getCountryPitch(selectedCountry);
  const civicExamples =
    selectedCountry === 'UG'
      ? 'KCCA, UNRA, NWSC, Umeme'
      : [...countryPitch.agenciesCivic.slice(0, 2), ...countryPitch.agenciesUtility.slice(0, 2)].join(', ');

  useEffect(() => {
    trackVisitorInteraction('page_view', `Homepage Loaded (${selectedCountry})`, selectedCountry, {
      countryCode: selectedCountry,
    });

    const handleExternalOpenAuth = (e: Event) => {
      const customEvent = e as CustomEvent<{ target?: string }>;
      const target = customEvent.detail?.target || 'company_management';
      setPendingRoute(target);
      setShowAccessModal(true);
    };

    window.addEventListener('civicduty_open_master_auth', handleExternalOpenAuth);

    const pendingTarget = (window as any).__cdPendingMasterAuth;
    if (pendingTarget) {
      delete (window as any).__cdPendingMasterAuth;
      setPendingRoute(pendingTarget);
      setShowAccessModal(true);
    }

    return () => {
      window.removeEventListener('civicduty_open_master_auth', handleExternalOpenAuth);
    };
  }, []);

  const handlePortalEntry = (target: string) => {
    const targetLabel =
      target === 'ob1'
        ? 'citizen_portal'
        : target === 'ob2'
        ? 'gov_desk'
        : target === 'entity'
        ? 'provider_desk'
        : target;
    trackVisitorInteraction('cta_click', `Entered ${targetLabel} (${selectedCountry})`, targetLabel, {
      countryCode: selectedCountry,
    });

    if (target === 'ob1') {
      go('ob1');
      return;
    }
    if (target === 'feed') {
      if (!user) {
        go('ob1');
      } else {
        go('feed');
      }
      return;
    }
    go(target as any);
  };

  const handleOperatorAuthenticated = (session: CdOpsOperatorSession) => {
    trackVisitorInteraction('access_code_attempt', 'CD-Ops Session Authorized', undefined, { success: true });
    setShowAccessModal(false);
    const dest = pendingRoute || 'ob1';
    if (dest === 'company_management' || dest === 'cd_ops') {
      setUser({
        id: 'cd-internal-01',
        name: session.operatorName || 'Inzama Robin (Lead Architect / Founder)',
        country: 'UG',
        email: session.operatorEmail || 'inzamarobin279@gmail.com',
        role: 'platform_admin',
        is_civicduty_internal: true,
      } as any);
    } else if (dest === 'feed' && !user) {
      setUser(ensureCitizenSession());
    }
    go(dest as any);
  };

  return (
    <div className="min-h-screen w-full flex flex-col bg-[#f8f9fa] dark:bg-[#0e1116] text-slate-900 dark:text-slate-100 transition-colors selection:bg-emerald-500 selection:text-white">
      {/* Simple Top Bar — No Header Logo, Only Status Label & Settings Dropdown */}
      <header className="w-full h-12 px-3.5 sm:px-6 border-b border-[#e3e6ea] dark:border-[#262b36] bg-white/95 dark:bg-[#161a22]/95 backdrop-blur-md flex items-center justify-between gap-2 sticky top-0 z-30">
        <div className="flex items-center gap-2 min-w-0">
          <ShieldCheck size={14} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span className="text-[10px] sm:text-[10.5px] font-mono font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 leading-tight">
            {govEnabled
              ? (t('publicServiceAccountability') || 'Public Service Accountability')
              : (t('verifiedConsumerServices') || 'Verified Consumer Services')}
          </span>
        </div>

        {/* Right: Compiled Gear / 3-Dots Dropdown Menu (Country, Language, Theme, Docs) */}
        <div className="flex items-center gap-2 shrink-0">
          <HeaderSettingsMenu isSplash />
        </div>
      </header>

      {/* PWA Mobile Install Banner */}
      <InstallPwaBanner />

      {/* Main Homepage Body — Mobile-First Stack & Balanced Desktop Grid */}
      <main className="flex-1 w-full max-w-xl lg:max-w-5xl mx-auto px-3.5 sm:px-6 pt-4 sm:pt-7 pb-6 flex flex-col gap-4 sm:gap-5">
        {/* Top Fold: Hero Identity + Workspace Portal Selector */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          {/* Single Hero Identity Card (Only ONE Logo on the Homepage) */}
          <div className="lg:col-span-5 p-5 sm:p-6 rounded-2xl bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] flex flex-col items-center justify-center text-center space-y-3.5">
            <div className="px-4 py-2 rounded-2xl bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] inline-flex items-center justify-center">
              <TrafficLightLogo size="md" />
            </div>

            <div className="space-y-1.5 w-full">
              <h1 className="newspaper-masthead text-2xl sm:text-3xl font-black tracking-tight text-slate-900 dark:text-slate-100 leading-none">
                CIVICDUTY
              </h1>

              {/* Speak · Serve · Be Heard — Strictly on the SAME LINE */}
              <div className="text-[11px] sm:text-xs font-mono uppercase flex items-center justify-center gap-2 sm:gap-3 whitespace-nowrap pt-0.5">
                <span className="inline-flex items-center gap-1 text-rose-600 dark:text-rose-400 font-bold">
                  <span className="w-2 h-2 rounded-full bg-rose-500 inline-block shrink-0" />
                  <span>Speak</span>
                </span>
                <span className="text-slate-300 dark:text-slate-700">·</span>
                <span className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400 font-bold">
                  <span className="w-2 h-2 rounded-full bg-amber-500 inline-block shrink-0" />
                  <span>Serve</span>
                </span>
                <span className="text-slate-300 dark:text-slate-700">·</span>
                <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-bold">
                  <span className="w-3.5 h-3.5 rounded-full bg-emerald-600 text-white inline-flex items-center justify-center shrink-0">
                    <Check size={8} strokeWidth={2.75} />
                  </span>
                  <span>Be Heard</span>
                </span>
              </div>
            </div>

            <p className="text-xs sm:text-[13px] text-slate-600 dark:text-slate-300 leading-relaxed max-w-md text-balance">
              {t('charterText')}
            </p>
          </div>

          {/* Workspace Portal Selection Card */}
          <div className="lg:col-span-7 p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] flex flex-col justify-between gap-3">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                {t('choosePortal') || 'Choose your portal'}
              </span>
              <div className="inline-flex items-center gap-2 text-[11px] font-mono text-slate-500 dark:text-slate-400">
                <span
                  className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                    govEnabled
                      ? 'bg-emerald-500'
                      : sectorMode === 'gov_lapsed'
                      ? 'bg-amber-500'
                      : 'bg-slate-400 dark:bg-slate-500'
                  }`}
                />
                <span>
                  {govEnabled
                    ? `${countryName} · Public & Private active`
                    : sectorMode === 'gov_lapsed'
                    ? `${countryName} · Gov renewal pending · B2B active`
                    : `${countryName} · Private sector active`}
                </span>
              </div>
            </div>

            <div className="space-y-2.5 flex-1 flex flex-col justify-center">
              {/* 1. CITIZEN PORTAL (Primary Full-Width Action) */}
              <button
                onClick={() => handlePortalEntry('ob1')}
                className="w-full min-h-[62px] group p-3.5 sm:p-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-[0.99] text-white border border-emerald-500/30 flex items-center justify-between gap-3 cursor-pointer transition-all duration-150 text-left shadow-xs"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-lg bg-black/15 flex items-center justify-center shrink-0">
                    <ShieldCheck size={20} strokeWidth={1.75} className="text-white" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-sm font-bold tracking-tight block text-white leading-tight">
                      {t('citizenPortal')}
                    </span>
                    <span className="text-xs text-emerald-50/95 block leading-snug mt-0.5">
                      {govEnabled
                        ? t('citizenDesc')
                        : 'Rate local businesses, earn perks & find verified services near you'}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 bg-black/15 group-hover:bg-black/25 px-3.5 py-2 rounded-lg text-white font-semibold text-xs transition-colors shrink-0 whitespace-nowrap">
                  <span>{t('enter')}</span>
                  <ArrowRight size={13} strokeWidth={1.75} />
                </div>
              </button>

              {/* 2 & 3. GOVERNMENT DESK & PROVIDER DESK */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => handlePortalEntry('ob2')}
                  className={`min-h-[96px] p-3.5 rounded-xl border text-left flex flex-col justify-between gap-2.5 cursor-pointer transition-all duration-150 active:scale-[0.99] group ${
                    govEnabled
                      ? 'border-[#e3e6ea] dark:border-[#262b36] bg-[#f8f9fa] dark:bg-[#0e1116] hover:border-slate-400 dark:hover:border-slate-500 hover:bg-white dark:hover:bg-[#131720]'
                      : 'border-[#e3e6ea] dark:border-[#262b36] bg-[#f8f9fa]/70 dark:bg-[#0e1116]/70 hover:border-slate-300 dark:hover:border-slate-600'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 w-full">
                    <div
                      className={`w-8 h-8 rounded-lg bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] flex items-center justify-center transition-colors ${
                        govEnabled
                          ? 'text-slate-700 dark:text-slate-200 group-hover:text-emerald-600 dark:group-hover:text-emerald-400'
                          : 'text-slate-400 dark:text-slate-500'
                      }`}
                    >
                      <Landmark size={15} strokeWidth={1.75} />
                    </div>

                    {/* Hairline Status Switch Indicator */}
                    <div className="inline-flex items-center gap-2 shrink-0">
                      <span
                        className={`text-[11px] font-medium whitespace-nowrap ${
                          govEnabled
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : sectorMode === 'gov_lapsed'
                            ? 'text-amber-700 dark:text-amber-400'
                            : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {govEnabled
                          ? 'Active · B2G'
                          : sectorMode === 'gov_lapsed'
                          ? 'Gov lapsed'
                          : 'Gov offline'}
                      </span>
                      <span
                        aria-hidden="true"
                        className={`w-7 h-4 rounded-full p-0.5 flex items-center transition-colors ${
                          govEnabled
                            ? 'bg-emerald-600 justify-end'
                            : sectorMode === 'gov_lapsed'
                            ? 'bg-amber-500/35 border border-amber-500/40 justify-start'
                            : 'bg-slate-200 dark:bg-[#232936] border border-[#d6dae0] dark:border-[#323949] justify-start'
                        }`}
                      >
                        <span
                          className={`w-2.5 h-2.5 rounded-full transition-transform ${
                            govEnabled
                              ? 'bg-white shadow-2xs'
                              : sectorMode === 'gov_lapsed'
                              ? 'bg-amber-600 dark:bg-amber-400'
                              : 'bg-slate-400 dark:bg-slate-500'
                          }`}
                        />
                      </span>
                    </div>
                  </div>

                  <div>
                    <div
                      className={`font-semibold text-[13px] leading-tight ${
                        govEnabled
                          ? 'text-slate-900 dark:text-slate-100'
                          : 'text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {t('govDesk')}
                    </div>
                    <div className="text-[11.5px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                      {govEnabled
                        ? t('govDesc')
                        : sectorMode === 'gov_lapsed'
                        ? 'Renewal pending · Past audit receipts readable'
                        : `Public agencies off in ${countryName} · Gov partnership →`}
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => handlePortalEntry('entity')}
                  className={`min-h-[96px] p-3.5 rounded-xl border text-left flex flex-col justify-between gap-2.5 cursor-pointer transition-all duration-150 active:scale-[0.99] group ${
                    !govEnabled
                      ? 'border-[#d2d7df] dark:border-[#303848] bg-white dark:bg-[#12161f] hover:border-emerald-500/60 shadow-2xs'
                      : 'border-[#e3e6ea] dark:border-[#262b36] bg-[#f8f9fa] dark:bg-[#0e1116] hover:border-slate-400 dark:hover:border-slate-500 hover:bg-white dark:hover:bg-[#131720]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 w-full">
                    <div className="w-8 h-8 rounded-lg bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] flex items-center justify-center text-slate-700 dark:text-slate-200 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                      <Building2 size={15} strokeWidth={1.75} />
                    </div>

                    {/* Hairline Status Switch Indicator */}
                    <div className="inline-flex items-center gap-2 shrink-0">
                      <span className="text-[11px] font-medium text-emerald-700 dark:text-emerald-400 whitespace-nowrap">
                        Active · B2B
                      </span>
                      <span
                        aria-hidden="true"
                        className="w-7 h-4 rounded-full p-0.5 bg-emerald-600 flex items-center justify-end transition-colors"
                      >
                        <span className="w-2.5 h-2.5 rounded-full bg-white shadow-2xs" />
                      </span>
                    </div>
                  </div>

                  <div>
                    <div className="font-semibold text-[13px] text-slate-900 dark:text-slate-100 leading-tight">
                      {t('entityHub')}
                    </div>
                    <div className="text-[11.5px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                      {t('entityDesc')}
                    </div>
                  </div>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Live Community Impact Strip */}
        <section
          aria-label={t('communityImpact') || 'Community Impact'}
          className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] space-y-3"
        >
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-2 text-xs">
              <span className="font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                {t('communityImpact') || 'Community Impact'}
              </span>
              <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">·</span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                {countryName} public record
              </span>
            </div>
            <button
              type="button"
              onClick={() => handlePortalEntry('feed')}
              className="text-xs font-medium text-emerald-700 dark:text-emerald-400 hover:underline inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
            >
              <span>View live feed</span>
              <ArrowRight size={12} strokeWidth={1.75} />
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div className="bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] rounded-xl p-3.5">
              <div className="text-xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100 leading-none">
                {total}
              </div>
              <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mt-1.5">
                {t('reports')}
              </div>
            </div>
            <div className="bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] rounded-xl p-3.5">
              <div className="text-xl font-bold font-mono tabular-nums text-emerald-600 dark:text-emerald-400 leading-none">
                {resolved}
              </div>
              <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mt-1.5">
                {t('resolved')}
              </div>
            </div>
            {govEnabled ? (
              <div className="bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] rounded-xl p-3.5">
                <div className="text-xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100 leading-none">
                  {corrupt}
                </div>
                <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mt-1.5">
                  {t('corruption')}
                </div>
              </div>
            ) : (
              <div className="bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] rounded-xl p-3.5">
                <div className="text-xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100 leading-none">
                  {privateDesksCount}
                </div>
                <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mt-1.5">
                  Verified Desks
                </div>
              </div>
            )}
            <div className="bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] rounded-xl p-3.5">
              <div className="text-xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100 leading-none">
                {countriesCount}
              </div>
              <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mt-1.5">
                {t('nations')}
              </div>
            </div>
          </div>
        </section>

        {/* Bottom Band: Part A (5-Step Closed Loop) + Part B (Two-Lane Accountability) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          <div className="lg:col-span-7 flex">
            <StatutoryPipelineCard variant="full" govEnabled={govEnabled} className="w-full" />
          </div>

          {/* Part B: Two-Lane Accountability Structure */}
          <section
            aria-label="Two-Lane Accountability Structure"
            className="lg:col-span-5 p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] flex flex-col justify-between gap-3.5"
          >
            <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row sm:items-center lg:items-start xl:items-center justify-between gap-1">
              <div className="flex items-center gap-2 min-w-0">
                <Scale className="text-emerald-600 dark:text-emerald-400 shrink-0" size={16} strokeWidth={1.75} />
                <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-200 leading-snug">
                  Two-Lane Accountability
                </h2>
              </div>
              <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 shrink-0">
                Civic SLA · Consumer Market
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2.5 flex-1">
              {/* Lane 1 (Civic) — Hairline Emerald Frame */}
              <div className="p-3.5 rounded-xl border border-emerald-500/45 dark:border-emerald-500/40 bg-[#f8f9fa] dark:bg-[#0e1116] flex flex-col justify-between gap-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[13px] font-semibold text-emerald-800 dark:text-emerald-300">
                    Lane 1 · Civic
                  </span>
                  <span className="text-[11px] font-mono font-medium tabular-nums text-emerald-700 dark:text-emerald-400">
                    24h–48h Mandatory
                  </span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  Government MDAs &amp; public utilities ({civicExamples}). Unanswered reports escalate automatically up the hierarchy.
                </p>
                <div className="text-[11px] font-mono text-emerald-700/90 dark:text-emerald-400/90 pt-0.5">
                  Emerald frame · {govEnabled ? 'Auto-escalation active' : `Gov partnership pending in ${countryName}`}
                </div>
              </div>

              {/* Lane 2 (Consumer) — Hairline Zinc Frame */}
              <div className="p-3.5 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-[#f8f9fa] dark:bg-[#0e1116] flex flex-col justify-between gap-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[13px] font-semibold text-zinc-900 dark:text-zinc-100">
                    Lane 2 · Consumer
                  </span>
                  <span className="text-[11px] font-mono font-medium tabular-nums text-zinc-600 dark:text-zinc-400">
                    72h Voluntary
                  </span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  Private companies &amp; contractors (Telecoms, Banks, Contractors). Marks a public &lsquo;No Response&rsquo; record after 72 hours.
                </p>
                <div className="text-[11px] font-mono text-zinc-600 dark:text-zinc-400 pt-0.5">
                  Zinc frame · Public &lsquo;No Response&rsquo; flag on delay
                </div>
              </div>
            </div>
          </section>
        </div>
      </main>

      {/* Master Platform Access Code Modal */}
      {showAccessModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-md bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] rounded-2xl shadow-2xl overflow-hidden animate-scale-up">
            <div className="p-4 sm:p-5 border-b border-[#e3e6ea] dark:border-[#262b36] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                  <Lock size={17} strokeWidth={2} />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100">
                    Restricted Platform Access
                  </h3>
                  <p className="text-[11px] text-slate-500 font-mono">
                    Master Authorization Required
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowAccessModal(false)}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                aria-label="Close"
              >
                <X size={16} />
              </button>
            </div>

            <div className="p-4 sm:p-5 space-y-4">
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed space-y-1.5">
                <div className="flex items-center gap-1.5 font-semibold text-slate-900 dark:text-slate-100">
                  <ShieldAlert size={13} className="text-amber-500 shrink-0" />
                  <span>Restricted Operations &amp; Documentation Gate</span>
                </div>
                <p>
                  Sign in with your authorized CivicDuty staff Google account or enter your server-verified operator key.
                </p>
              </div>

              <CdOpsAuthForm
                onAuthenticated={handleOperatorAuthenticated}
                onCancel={() => setShowAccessModal(false)}
                submitLabel="Authorize"
                autoFocus
              />
            </div>
          </div>
        </div>
      )}

      {/* Clean Footer without Logo Icon */}
      <Footer isSplash />
    </div>
  );
};


