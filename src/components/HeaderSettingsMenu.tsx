import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { LanguageCode } from '../types';
import { ALL_LANGUAGES } from '../data/translations';
import { CountrySelector } from './CountrySelector';
import { SearchableSelect } from './SearchableSelect';
import {
  Settings,
  MoreVertical,
  Sun,
  Moon,
  BookOpen,
  HelpCircle,
  Globe,
  Terminal,
  FileCheck2,
  Shield,
  ShieldCheck,
  Power,
  Check,
} from 'lucide-react';

interface HeaderSettingsMenuProps {
  isSplash?: boolean;
}

export const HeaderSettingsMenu: React.FC<HeaderSettingsMenuProps> = ({ isSplash = false }) => {
  const {
    user,
    selectedCountry,
    language,
    setLanguage,
    theme,
    toggleTheme,
    go,
    openGuide,
    signOutToCountryGate,
    showDemos,
    setShowDemos,
    toast,
    t,
  } = useApp();

  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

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
  ].includes(useApp().view);

  const isGov = Boolean(user && ['node_admin', 'spokesperson', 'read_only', 'platform_admin'].includes(user.role));
  const currentCountry = (
    user && !isSplash && !isPortalAuthView
      ? user.country || selectedCountry || 'UG'
      : selectedCountry || user?.country || 'UG'
  ).toUpperCase();

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent | TouchEvent) => {
      const target = e.target as Element | null;
      if (
        target &&
        typeof target.closest === 'function' &&
        (target.closest('[data-country-portal-modal="true"]') ||
          target.closest('[data-searchable-select-portal="true"]'))
      ) {
        return;
      }
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    if (open) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('touchstart', handleClickOutside);
      document.addEventListener('keydown', handleEsc);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [open]);

  return (
    <div ref={menuRef} className="relative inline-block text-left">
      {/* Compact Trigger: Country·Lang Summary + Gear / 3-Dots Icon */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Open Country, Language, Theme & Help Settings"
        title="Settings"
        className={`min-h-[34px] sm:min-h-[36px] px-2 sm:px-2.5 py-1 rounded-lg border flex items-center gap-1 transition-colors cursor-pointer select-none ${
          open
            ? 'bg-slate-900 text-white border-slate-900 dark:bg-slate-100 dark:text-slate-950 dark:border-slate-100'
            : 'bg-[#f1f3f4] dark:bg-[#1e232d] border-[#e3e6ea] dark:border-[#262b36] text-slate-700 dark:text-slate-200 hover:border-slate-400 dark:hover:border-slate-600'
        }`}
      >
        <span className="text-[10px] font-mono font-semibold tracking-tight flex items-center gap-0.5">
          <span>{currentCountry}</span>
          <span className={`opacity-40 ${isSplash ? 'inline' : 'hidden sm:inline'}`}>·</span>
          <span className={isSplash ? 'inline' : 'hidden sm:inline'}>{language}</span>
        </span>
        <Settings size={13} strokeWidth={1.75} className="shrink-0" />
        <MoreVertical size={12} strokeWidth={1.75} className="-ml-1 opacity-75 shrink-0" />
      </button>

      {/* Dropdown Popover Card */}
      {open && (
        <div className="absolute right-0 mt-2 w-[min(calc(100vw-24px),320px)] rounded-xl bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] shadow-2xl z-50 p-3 space-y-3 animate-fade-in">
          {/* Header */}
          <div className="flex items-center justify-between pb-2 border-b border-[#e3e6ea] dark:border-[#262b36]">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-900 dark:text-slate-100">
              <Settings size={13} strokeWidth={1.75} className="text-emerald-600 dark:text-emerald-400" />
              <span>{t('settings')}</span>
            </div>
            <span className="text-[10px] font-mono text-slate-400 dark:text-slate-500">
              {currentCountry} · {language}
            </span>
          </div>

          {/* 1. Country Selector */}
          <div className="space-y-1">
            <label className="text-[10px] font-mono font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 block">
              {t('countryLabel')}
            </label>
            <CountrySelector
              variant="menu_item"
              onModalClose={() => setOpen(false)}
            />
          </div>

          {/* 2. Language Selector */}
          <div className="space-y-1">
            <label
              htmlFor="hp-lang-select"
              className="text-[10px] font-mono font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 flex items-center gap-1"
            >
              <Globe size={11} strokeWidth={1.75} />
              <span>{t('languageLabel')}</span>
            </label>
            <SearchableSelect
              value={language}
              onChange={(val) => {
                const nextLang = val as LanguageCode;
                setLanguage(nextLang);
                const chosen = ALL_LANGUAGES.find((l) => l.code === nextLang);
                if (chosen) {
                  toast(`${chosen.nativeName} (${chosen.code})`, 'emerald');
                }
              }}
              ariaLabel={t('languageLabel')}
              placeholder={t('languageLabel')}
              searchPlaceholder="Search language or code..."
              options={ALL_LANGUAGES.map((l) => ({
                value: l.code,
                label: `${l.code} · ${l.label}`,
              }))}
              triggerClassName="bg-[#f8f9fa] dark:bg-[#0e1116] font-mono font-medium"
            />
          </div>

          {/* 3. Theme Mode */}
          <div className="space-y-1">
            <span className="text-[10px] font-mono font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 block">
              {t('themeLabel')}
            </span>
            <div className="grid grid-cols-2 gap-1.5 p-1 rounded-lg bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36]">
              <button
                id="hp-theme-toggle"
                type="button"
                onClick={() => {
                  if (theme === 'dark') toggleTheme();
                }}
                className={`min-h-[36px] px-2.5 py-1.5 rounded-md text-xs font-mono font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                  theme !== 'dark'
                    ? 'bg-white dark:bg-[#161a22] text-slate-900 shadow-2xs border border-[#e3e6ea]'
                    : 'text-slate-500 hover:text-slate-200'
                }`}
              >
                <Sun size={13} strokeWidth={1.75} className="text-amber-500" />
                <span>{t('lightTheme')}</span>
                {theme !== 'dark' && <Check size={11} strokeWidth={2} className="text-emerald-600" />}
              </button>
              <button
                type="button"
                onClick={() => {
                  if (theme !== 'dark') toggleTheme();
                }}
                className={`min-h-[36px] px-2.5 py-1.5 rounded-md text-xs font-mono font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                  theme === 'dark'
                    ? 'bg-[#161a22] text-white shadow-2xs border border-[#262b36]'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                <Moon size={13} strokeWidth={1.75} className="text-indigo-400" />
                <span>{t('darkTheme')}</span>
                {theme === 'dark' && <Check size={11} strokeWidth={2} className="text-emerald-400" />}
              </button>
            </div>
          </div>

          {/* 4. Sample Demo Posts Toggle (Hidden on splash for unauthenticated visitors) */}
          {!isSplash && (
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                  Sample Demo Posts
                </span>
                <span className={`text-[9px] font-mono font-bold px-1.5 py-0.2 rounded ${
                  !showDemos 
                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300' 
                    : 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                }`}>
                  {!showDemos ? 'Real Only' : 'Demos Shown'}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-1.5 p-1 rounded-lg bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36]">
                <button
                  type="button"
                  onClick={() => {
                    if (showDemos) {
                      setShowDemos(false);
                      toast('Demo posts turned off — showing real community reports only.', 'emerald');
                    }
                  }}
                  className={`min-h-[36px] px-2.5 py-1.5 rounded-md text-xs font-mono font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                    !showDemos
                      ? 'bg-emerald-600 text-white shadow-2xs font-bold'
                      : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                  title="Hide sample demo posts"
                >
                  <span>Off</span>
                  {!showDemos && <Check size={11} strokeWidth={2} />}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (!showDemos) {
                      setShowDemos(true);
                      toast('Sample demo posts turned on for previewing.', 'amber');
                    }
                  }}
                  className={`min-h-[36px] px-2.5 py-1.5 rounded-md text-xs font-mono font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                    showDemos
                      ? 'bg-amber-600 text-white shadow-2xs font-bold'
                      : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                  title="Show sample demo posts"
                >
                  <span>On</span>
                  {showDemos && <Check size={11} strokeWidth={2} />}
                </button>
              </div>
            </div>
          )}

          {/* 5. Help & Quick Tools */}
          <div className="pt-2 border-t border-[#e3e6ea] dark:border-[#262b36] space-y-1.5">
            <div className="flex items-center justify-between pb-0.5">
              <span className="text-[10px] font-mono font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                Help &amp; Tools
              </span>
              {isSplash && (
                <span className="text-[9.5px] font-mono text-emerald-600 dark:text-emerald-400 font-semibold">
                  Free Beta
                </span>
              )}
            </div>

            {isSplash ? (
              <div className="space-y-1.5">
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      go('docs');
                    }}
                    className="min-h-[40px] px-2.5 py-2 rounded-lg border border-[#e3e6ea] dark:border-[#262b36] bg-[#f8f9fa] dark:bg-[#0e1116] hover:bg-[#f1f3f4] dark:hover:bg-[#1e232d] text-xs font-mono font-medium text-slate-700 dark:text-slate-200 flex items-center gap-2 transition-colors cursor-pointer"
                  >
                    <BookOpen size={13} strokeWidth={1.75} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <span className="text-left leading-tight">{t('architecture')}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      openGuide('quickstart');
                    }}
                    className="min-h-[40px] px-2.5 py-2 rounded-lg border border-[#e3e6ea] dark:border-[#262b36] bg-[#f8f9fa] dark:bg-[#0e1116] hover:bg-[#f1f3f4] dark:hover:bg-[#1e232d] text-xs font-mono font-medium text-slate-700 dark:text-slate-200 flex items-center gap-2 transition-colors cursor-pointer"
                  >
                    <HelpCircle size={13} strokeWidth={1.75} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <span className="text-left leading-tight">{t('userGuide')}</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    go('ussd');
                  }}
                  className="w-full min-h-[38px] px-3 py-2 rounded-lg border border-[#e3e6ea] dark:border-[#262b36] bg-[#f8f9fa] dark:bg-[#0e1116] hover:bg-[#f1f3f4] dark:hover:bg-[#1e232d] text-xs font-mono font-medium text-slate-700 dark:text-slate-200 flex items-center justify-between transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <Terminal size={13} strokeWidth={1.75} className="text-amber-500 shrink-0" />
                    <span>Offline USSD Tool</span>
                  </span>
                  <span className="text-[10px] font-mono text-slate-400">*3030#</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    window.dispatchEvent(
                      new CustomEvent('civicduty_open_master_auth', { detail: { target: 'company_management' } })
                    );
                  }}
                  className="w-full min-h-[36px] px-3 py-1.5 rounded-lg border border-[#e3e6ea] dark:border-[#262b36] bg-white dark:bg-[#161a22] hover:border-slate-400 text-[11px] font-mono text-slate-500 dark:text-slate-400 flex items-center justify-between transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-1.5">
                    <Shield size={12} strokeWidth={1.75} />
                    <span>Internal Admin</span>
                  </span>
                  <span className="text-[9.5px] uppercase tracking-wider">Staff Key</span>
                </button>
              </div>
            ) : (
              /* Authenticated Inside Workspace */
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    go('docs');
                  }}
                  className="min-h-[40px] px-2.5 py-2 rounded-lg border border-[#e3e6ea] dark:border-[#262b36] bg-[#f8f9fa] dark:bg-[#0e1116] hover:bg-[#f1f3f4] dark:hover:bg-[#1e232d] text-xs font-mono font-medium text-slate-700 dark:text-slate-200 flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <BookOpen size={13} strokeWidth={1.75} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span className="text-left leading-tight">{t('architecture')}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    openGuide('quickstart');
                  }}
                  className="min-h-[40px] px-2.5 py-2 rounded-lg border border-[#e3e6ea] dark:border-[#262b36] bg-[#f8f9fa] dark:bg-[#0e1116] hover:bg-[#f1f3f4] dark:hover:bg-[#1e232d] text-xs font-mono font-medium text-slate-700 dark:text-slate-200 flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <HelpCircle size={13} strokeWidth={1.75} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span className="text-left leading-tight">{t('userGuide')}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    go('ussd');
                  }}
                  className="min-h-[40px] px-2.5 py-2 rounded-lg border border-[#e3e6ea] dark:border-[#262b36] bg-[#f8f9fa] dark:bg-[#0e1116] hover:bg-[#f1f3f4] dark:hover:bg-[#1e232d] text-xs font-mono font-medium text-slate-700 dark:text-slate-200 flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <Terminal size={13} strokeWidth={1.75} className="text-amber-500 shrink-0" />
                  <span className="text-left leading-tight">USSD *3030#</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    go('verify');
                  }}
                  className="min-h-[40px] px-2.5 py-2 rounded-lg border border-[#e3e6ea] dark:border-[#262b36] bg-[#f8f9fa] dark:bg-[#0e1116] hover:bg-[#f1f3f4] dark:hover:bg-[#1e232d] text-xs font-mono font-medium text-slate-700 dark:text-slate-200 flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <FileCheck2 size={13} strokeWidth={1.75} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span className="text-left leading-tight">{t('verifySeal')}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    go('ob1');
                  }}
                  className="col-span-2 min-h-[38px] px-2.5 py-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 hover:bg-emerald-500/15 text-xs font-mono font-medium text-emerald-800 dark:text-emerald-300 flex items-center justify-between gap-2 transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-2 text-left leading-tight">
                    <ShieldCheck size={13} strokeWidth={1.75} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <span>ID &amp; Neighborhood Setup</span>
                  </span>
                  <span className="text-[10px] font-mono">→</span>
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={() => {
                setOpen(false);
                window.dispatchEvent(new CustomEvent('open-pwa-install-modal'));
              }}
              className="w-full min-h-[38px] mt-1.5 px-3 py-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 hover:bg-emerald-500/15 text-xs font-mono font-semibold text-emerald-700 dark:text-emerald-300 flex items-center justify-between transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <img src="/favicon.svg" alt="" className="w-4 h-4 rounded" />
                <span>Install CivicDuty App</span>
              </span>
              <span className="text-[10px] uppercase tracking-wider">Offline Ready</span>
            </button>
          </div>

          {/* Sign Out & Switch Country */}
          {!isSplash && (
            <div className="pt-2 border-t border-[#e3e6ea] dark:border-[#262b36]">
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  signOutToCountryGate(undefined, 'splash');
                }}
                className="w-full min-h-[40px] px-3 py-2 rounded-lg border border-[#e3e6ea] dark:border-[#262b36] hover:bg-rose-500/10 hover:border-rose-500/30 text-xs font-mono font-medium text-slate-700 dark:text-slate-200 hover:text-rose-600 dark:hover:text-rose-400 flex items-center justify-between transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <Power size={13} strokeWidth={1.75} />
                  <span>{user ? t('signOutSwitch') : t('switchPortal')}</span>
                </span>
                <span className="text-[10px] opacity-70">→</span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
