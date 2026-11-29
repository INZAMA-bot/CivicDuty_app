import React, { useState, useEffect, useCallback } from 'react';
import { useApp } from '../context/AppContext';
import { 
  Search, 
  Shield, 
  Plus, 
  Clock, 
  AlertTriangle, 
  Radio, 
  TrendingUp, 
  Users, 
  MapPin, 
  Eye, 
  FileText, 
  Download, 
  BookOpen, 
  Compass, 
  PhoneCall, 
  CheckCircle2, 
  Layers,
  Award,
  Bookmark,
  Hash,
  Mic,
  Video,
  Camera,
  X,
  Scale,
  Calendar,
  Bell,
  BellRing,
  ChevronDown,
  ChevronUp,
  Activity,
  Droplets,
  Zap,
  Landmark,
  HelpCircle,
  CreditCard,
  Building2,
  SlidersHorizontal,
  HardHat,
  LocateFixed,
} from 'lucide-react';
import { PostCardComponent } from '../components/PostCardComponent';
import { MasterDossierDisplayer } from '../components/MasterDossierDisplayer';
import { CivicFeedDispatcher } from '../components/CivicFeedDispatcher';
import { AccountabilityDocket } from '../components/AccountabilityDocket';
import { COUNTRIES, TERRITORY, allDepts } from '../data/countries';
import { SearchableSelect } from '../components/SearchableSelect';
import { DeptIcon, CategoryIcon } from '../components/DeptIcon';
import { GeospatialSignalMap } from '../components/GeospatialSignalMap';
import { TrafficSignalHUD, SignalGlyphRed, SignalGlyphAmber, SignalGlyphGreen } from '../components/TrafficSignalHUD';
import { PromotionalAdFeedCard } from '../components/PromotionalAdFeedCard';
import { getCountryPromotionalAds } from '../data/promotionalAds';
import { getCountryGovernanceSchema } from '../data/countryGovernance';
import { catByID, getDept, getPostGrassroots, slaStatus } from '../utils/helpers';
import { filterProjectsForUser, getProjectCoverageSummary } from '../utils/projectCoverage';
import { distanceKm, getEntityCoordinates, isGovernmentDept } from '../utils/geolocation';
import { CountryCode, TicketCategory } from '../types';

export const FeedView: React.FC = () => {
  const {
    user,
    ensureCitizenSession,
    selectedCountry,
    posts,
    projects,
    feedTab,
    setFeedTab,
    trafficSignalFilter,
    setTrafficSignalFilter,
    searchQuery,
    setSearchQuery,
    go,
    setActiveDept,
    setActiveDeptCountry,
    setActivePost,
    setActiveProject,
    t,
    promotionalAds,
    showDemos,
    setShowDemos,
    townHalls,
    setActiveTownHall,
    setHostBarazaModalOpen,
    activeHashtagFilter,
    setActiveHashtagFilter,
    bookmarks,
    mutedAuthors,
    blockedAuthors,
    followingCitizens,
    setUser,
    toast,
    openGuide,
    isCitizenSpeaking,
    setIsCitizenSpeaking,
    isGovEnabled,
    getCountrySectorMode,
    userGeo,
    geoLoading,
    requestUserGeo,
    language,
    setLanguage,
    isCdOpsExempt,
  } = useApp();

  const [gisViewMode, setGisViewMode] = useState<'LIST' | 'MAP'>('LIST');
  const [selectedCategory, setSelectedCategory] = useState<TicketCategory | 'all'>('all');
  const [selectedDeptFilter, setSelectedDeptFilter] = useState<string | null>(null);
  const [filtersExpanded, setFiltersExpanded] = useState<boolean>(false);
  const [showBookmarksOnly, setShowBookmarksOnly] = useState<boolean>(false);
  const [focusedCardId, setFocusedCardId] = useState<string | null>(null);
  const [showBarazaDeck, setShowBarazaDeck] = useState<boolean>(false);
  const [barazaDeckTab, setBarazaDeckTab] = useState<'live' | 'upcoming'>('live');
  const [barazaCategoryFilter, setBarazaCategoryFilter] = useState<'all' | 'following' | 'trending' | 'near_me'>('all');

  // Grassroots Hierarchy filter state for "Near Me"
  const [nearMeLevel, setNearMeLevel] = useState<'all' | 'parish' | 'ward' | 'grassroot'>('all');
  const [activeParish, setActiveParish] = useState<string>(() => user?.parish || user?.parish_ward || 'Nakasero Parish');
  const [activeWard, setActiveWard] = useState<string>(() => user?.ward || 'Central Ward');
  const [activeGrassroot, setActiveGrassroot] = useState<string>(() => user?.grassroot || user?.village || 'Lumumba Cell');
  const [grassrootsDistId, setGrassrootsDistId] = useState<string>('');
  const [grassrootsSubId, setGrassrootsSubId] = useState<string>('');
  const [showGrassrootsModal, setShowGrassrootsModal] = useState<boolean>(false);
  const [remindedBarazas, setRemindedBarazas] = useState<Record<string, boolean>>(() => {
    try {
      const raw = localStorage.getItem('civicduty_baraza_reminders');
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });

  const toggleBarazaReminder = (id: string, _title: string) => {
    setRemindedBarazas((prev) => {
      const nextVal = !prev[id];
      const next = { ...prev, [id]: nextVal };
      try {
        localStorage.setItem('civicduty_baraza_reminders', JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  // Preserve & Restore Feed Scroll Position
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem('civic_feed_scroll');
      if (saved) {
        const y = parseInt(saved, 10);
        if (!isNaN(y) && y > 0) {
          setTimeout(() => {
            try {
              window.scrollTo(0, y);
            } catch {}
          }, 30);
        }
      }
    } catch {}
    const handleScroll = () => {
      try {
        sessionStorage.setItem('civic_feed_scroll', String(window.scrollY));
      } catch {}
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const activePromotionalAds = (promotionalAds || []).filter((a) => a.published);

  const activeUser = user || ensureCitizenSession();
  const activeJurisdiction = (
    user && !isCdOpsExempt ? user.country : selectedCountry || activeUser.country || 'UG'
  ).toUpperCase() as CountryCode;
  const activeCountryName = COUNTRIES[activeJurisdiction]?.name || activeJurisdiction;
  const gov = getCountryGovernanceSchema(activeJurisdiction);
  const isUgFeed = activeJurisdiction === 'UG';
  const sectorMode = getCountrySectorMode(activeJurisdiction);
  const govEnabled = isGovEnabled(activeJurisdiction);

  useEffect(() => {
    if (activeJurisdiction === 'UG') {
      setActiveParish(user?.parish || user?.parish_ward || 'Nakasero Parish');
      setActiveWard(user?.ward || 'Central Ward');
      setActiveGrassroot(user?.grassroot || user?.village || 'Lumumba Cell');
    } else if (activeJurisdiction === 'RW') {
      setActiveParish('Kimironko Sector');
      setActiveWard('Gasabo District');
      setActiveGrassroot('Nyabugogo Hub');
    } else {
      const hub0 = gov.sampleJurisdictions[0] || activeCountryName;
      setActiveParish(`${hub0} ${gov.tier1UnitLabel}`);
      setActiveWard(`${hub0} ${gov.tier2UnitLabel}`);
      setActiveGrassroot(`${gov.grassrootsUnits.villageLabel} 01`);
    }
  }, [activeJurisdiction, activeCountryName]);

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

  const isMinister = Boolean(
    activeUser.real_title_short?.includes('Minister') ||
      activeUser.role_label?.includes('Minister') ||
      activeUser.deskCode?.includes('-MIN') ||
      activeUser.deskCode === 'UG-MOLG-CABINET-MIN' ||
      activeUser.deskCode === 'UG-MOLG-STATE-MIN'
  );

  const followed = activeUser.followed || [];
  const normFollowed = followed.map((f) => f.replace(/^[a-z]{2}-/i, ''));
  const rawCountryPosts = posts
    .filter((p) => p.country === activeJurisdiction)
    .filter((p) => {
      if (govEnabled) return true;
      const d = getDept(p.country, p.dept);
      return (p.lane === 'consumer' || !isGovernmentDept(d)) && p.category !== 'corruption' && p.category !== 'police';
    });
  const liveCount = rawCountryPosts.filter((p) => !p.is_demo).length;
  const demoCount = rawCountryPosts.filter((p) => p.is_demo).length;

  const allC = showDemos ? rawCountryPosts : rawCountryPosts.filter((p) => !p.is_demo);
  const matchedFollowPosts = allC.filter((p) =>
    followed.includes(p.dept) ||
    normFollowed.includes(p.dept) ||
    followed.includes(`${activeJurisdiction.toLowerCase()}-${p.dept}`) ||
    (followingCitizens && (followingCitizens.includes(p.citizen_name) || followingCitizens.includes(p.author || '')))
  );
  
  const followPosts =
    matchedFollowPosts.length > 0
      ? allC.filter(
          (p) =>
            followed.includes(p.dept) ||
            normFollowed.includes(p.dept) ||
            followed.includes(`${activeJurisdiction.toLowerCase()}-${p.dept}`) ||
            (followingCitizens && (followingCitizens.includes(p.citizen_name) || followingCitizens.includes(p.author || '')))
        )
      : allC;
  const toggleFollowDept = (deptId: string) => {
    setUser((prev) => {
      if (!prev) return prev;
      const current = prev.followed || [];
      const isF = current.includes(deptId);
      const updated = isF ? current.filter((x) => x !== deptId) : [...current, deptId];
      toast(isF ? `Unfollowed @${deptId}` : `Following @${deptId} updates`, 'emerald');
      return { ...prev, followed: updated };
    });
  };

  // Trending ranked by citizen corroborations, reposts & comments
  const trendPosts = [...allC].sort((a, b) => {
    const scoreA = (a.upvotes || 0) * 2 + (a.reposts || 0) * 3 + (a.comments?.length || 0) * 2;
    const scoreB = (b.upvotes || 0) * 2 + (b.reposts || 0) * 3 + (b.comments?.length || 0) * 2;
    return scoreB - scoreA;
  });

  // Near Me grassroots hierarchy filtering (Parish, Ward, Grassroot) + GPS proximity override
  const nearMePosts =
    userGeo && nearMeLevel === 'all'
      ? allC
      : allC.filter((p) => {
          const g = getPostGrassroots(p.country, p);
          const parishClean = activeParish.replace(/ Parish/i, '').toLowerCase();
          const wardClean = activeWard.replace(/ Ward/i, '').toLowerCase();
          const grassrootClean = activeGrassroot.toLowerCase();

          if (nearMeLevel === 'parish') {
            return (
              g.parish.toLowerCase().includes(parishClean) ||
              p.body.toLowerCase().includes(parishClean) ||
              p.location.toLowerCase().includes(parishClean)
            );
          }
          if (nearMeLevel === 'ward') {
            return (
              g.ward.toLowerCase().includes(wardClean) ||
              p.body.toLowerCase().includes(wardClean) ||
              p.location.toLowerCase().includes(wardClean)
            );
          }
          if (nearMeLevel === 'grassroot') {
            return (
              g.grassroot.toLowerCase().includes(grassrootClean) ||
              p.body.toLowerCase().includes(grassrootClean) ||
              p.location.toLowerCase().includes(grassrootClean)
            );
          }
          // 'all' level: matches parish, ward, subcounty or district
          return (
            g.parish.toLowerCase().includes(parishClean) ||
            g.ward.toLowerCase().includes(wardClean) ||
            p.location.toLowerCase().includes(parishClean) ||
            p.location.toLowerCase().includes(wardClean) ||
            (activeUser.district && p.territory?.district?.toLowerCase().includes(activeUser.district.toLowerCase()))
          );
        });

  // Geotagged Public Works matching citizen Near Me parish/ward/district (or active country public ledger)
  const countryPublicProjects = filterProjectsForUser(projects, user, {
    countryOverride: activeJurisdiction,
  });
  const parishCleanLower = activeParish.replace(/ Parish/i, '').toLowerCase();
  const wardCleanLower = activeWard.replace(/ Ward/i, '').toLowerCase();
  const districtCleanLower = (activeUser.district || '').replace(/\s+district$/i, '').toLowerCase();
  const localMatchedProjects = countryPublicProjects.filter((prj) => {
    const cov = getProjectCoverageSummary(prj);
    const hay = `${prj.loc} ${cov.districtNames.join(' ')} ${cov.subcountyNames.join(' ')} ${cov.parishNames.join(' ')} ${cov.villages.join(' ')}`.toLowerCase();
    return (
      (parishCleanLower && hay.includes(parishCleanLower)) ||
      (wardCleanLower && hay.includes(wardCleanLower)) ||
      (districtCleanLower && hay.includes(districtCleanLower))
    );
  });
  const nearMeProjects = localMatchedProjects.length > 0 ? localMatchedProjects : countryPublicProjects;
  const nearMeProjectsIsLocalMatch = localMatchedProjects.length > 0;

  const base = selectedCategory === 'praise' 
    ? allC 
    : feedTab === 'following' 
      ? followPosts 
      : feedTab === 'trending' 
        ? trendPosts 
        : nearMePosts;

  const matchesQuery = (p: any, q: string) => {
    if (!q) return true;
    const term = q.toLowerCase();
    const d = getDept(p.country, p.dept);
    return [p.title, p.body, p.citizen_name, d.name, d.full, catByID(p.category).label]
      .filter(Boolean)
      .some((v) => String(v).toLowerCase().includes(term));
  };

  const isRedTicket = (p: any) =>
    (p.category === 'corruption' || p.status === 'pending' || p.status === 'overdue' || p.escalated) &&
    p.category !== 'praise';
  const isGreenTicket = (p: any) =>
    p.status === 'resolved' || p.citizen_satisfied === true || p.category === 'praise';

  const matchesTrafficSignal = (p: any, sig: 'all' | 'red' | 'amber' | 'green') => {
    if (sig === 'all') return true;
    const isRed = isRedTicket(p);
    const isGreen = isGreenTicket(p);
    const isAmber = !isRed && !isGreen;

    if (sig === 'red') return isRed;
    if (sig === 'amber') return isAmber;
    if (sig === 'green') return isGreen;
    return true;
  };

  const matchesCategory = (p: any) => {
    if (selectedCategory === 'all') return true;
    return p.category === selectedCategory;
  };

  const display = base
    .filter((p) => !(mutedAuthors || []).includes(p.citizen_name) && !(blockedAuthors || []).includes(p.citizen_name))
    .filter((p) => (showBookmarksOnly ? (bookmarks || []).includes(p.id) : true))
    .filter((p) =>
      activeHashtagFilter
        ? p.body.toLowerCase().includes(activeHashtagFilter.toLowerCase()) ||
          (p.hashtags || []).some((h) => h.toLowerCase() === activeHashtagFilter.toLowerCase())
        : true
    )
    .filter((p) => matchesQuery(p, searchQuery))
    .filter((p) => matchesTrafficSignal(p, trafficSignalFilter))
    .filter(matchesCategory)
    .filter((p) => (selectedDeptFilter ? p.dept === selectedDeptFilter || p.dept.toLowerCase().includes(selectedDeptFilter.toLowerCase()) : true))
    .sort((a, b) => {
      const aDemo = a.is_demo ? 1 : 0;
      const bDemo = b.is_demo ? 1 : 0;
      if (aDemo !== bDemo) return aDemo - bDemo;
      if (feedTab === 'near_me' && userGeo) {
        const da = getEntityCoordinates(getDept(a.country, a.dept), a.country);
        const db = getEntityCoordinates(getDept(b.country, b.dept), b.country);
        return distanceKm(userGeo.lat, userGeo.lng, da.lat, da.lng) - distanceKm(userGeo.lat, userGeo.lng, db.lat, db.lng);
      }
      return 0;
    });

  const total = allC.length;
  const redCount = allC.filter(isRedTicket).length;
  const greenCount = allC.filter(isGreenTicket).length;
  const amberCount = allC.filter((p) => !isRedTicket(p) && !isGreenTicket(p)).length;

  const praiseCount = allC.filter((p) => p.category === 'praise').length;
  const healthCount = allC.filter((p) => p.category === 'health' || p.category === 'emergency').length;
  const waterCount = allC.filter((p) => p.category === 'water').length;
  const roadsCount = allC.filter((p) => p.category === 'roads' || p.category === 'transit').length;
  const powerCount = allC.filter((p) => p.category === 'electricity').length;

  const mofpedCount = allC.filter((p) => p.dept === 'mofped' || p.dept?.toLowerCase().includes('finance')).length;
  const molgCount = allC.filter((p) => p.dept === 'molg' || p.dept?.toLowerCase().includes('local')).length;
  const kccaCount = allC.filter((p) => p.dept === 'kcca').length;
  const nwscCount = allC.filter((p) => p.dept === 'nwsc').length;
  const umemeCount = allC.filter((p) => p.dept === 'umeme').length;

  const liveBarazaRooms = (townHalls || []).filter((th) => {
    if (!th.scheduled_at) return true;
    const t = new Date(th.scheduled_at).getTime();
    return isNaN(t) || t <= Date.now();
  });

  const upcomingBarazaRooms = (townHalls || []).filter((th) => {
    if (!th.scheduled_at) return false;
    const t = new Date(th.scheduled_at).getTime();
    return !isNaN(t) && t > Date.now();
  });

  const getBarazaCategoryMeta = (cat?: 'following' | 'trending' | 'near_me' | string) => {
    if (cat === 'following') {
      return {
        label: 'Offices You Follow',
        shortLabel: 'Following',
        badgeBg: 'bg-indigo-600 text-white',
        chipClass: 'bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 border-indigo-300 dark:border-indigo-800',
        pingBg: 'bg-indigo-400',
        dotBg: 'bg-indigo-500',
        cardBorder: 'border-indigo-400/60 dark:border-indigo-500/50 hover:border-indigo-500',
        accentText: 'text-indigo-600 dark:text-indigo-400',
        btnBg: 'bg-indigo-600 hover:bg-indigo-500 text-white',
      };
    }
    if (cat === 'trending') {
      return {
        label: 'Trending National Town Hall',
        shortLabel: 'Trending',
        badgeBg: 'bg-amber-600 text-white',
        chipClass: 'bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border-amber-300 dark:border-amber-800',
        pingBg: 'bg-amber-400',
        dotBg: 'bg-amber-500',
        cardBorder: 'border-amber-400/60 dark:border-amber-500/50 hover:border-amber-500',
        accentText: 'text-amber-600 dark:text-amber-400',
        btnBg: 'bg-amber-600 hover:bg-amber-500 text-white',
      };
    }
    // near_me
    return {
      label: 'Near Me · Neighborhood Hall',
      shortLabel: 'Near Me',
      badgeBg: 'bg-emerald-600 text-white',
      chipClass: 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800',
      pingBg: 'bg-emerald-400',
      dotBg: 'bg-emerald-500',
      cardBorder: 'border-emerald-400/60 dark:border-emerald-500/50 hover:border-emerald-500',
      accentText: 'text-emerald-600 dark:text-emerald-400',
      btnBg: 'bg-emerald-600 hover:bg-emerald-500 text-white',
    };
  };

  const filteredLiveBarazaRooms = liveBarazaRooms.filter((th) => {
    if (barazaCategoryFilter === 'all') return true;
    return th.category === barazaCategoryFilter;
  });

  const activeTopBaraza = filteredLiveBarazaRooms[0] || liveBarazaRooms[0] || null;
  const activeMeta = getBarazaCategoryMeta(activeTopBaraza?.category);

  const [currentPostIndex, setCurrentPostIndex] = useState<number>(0);

  // Sync index when focusedCardId changes
  useEffect(() => {
    if (focusedCardId) {
      const idx = display.findIndex((p) => p.id === focusedCardId);
      if (idx !== -1) setCurrentPostIndex(idx);
    }
  }, [focusedCardId, display]);

  const goToNextPost = useCallback(() => {
    if (display.length === 0) return;
    const nextIdx = Math.min(display.length - 1, currentPostIndex + 1);
    setCurrentPostIndex(nextIdx);
    const target = display[nextIdx];
    if (target) {
      setFocusedCardId(target.id);
      const el = document.querySelector(`[data-post-card-id="${target.id}"]`);
      el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [currentPostIndex, display]);

  const goToPrevPost = useCallback(() => {
    if (display.length === 0) return;
    const prevIdx = Math.max(0, currentPostIndex - 1);
    setCurrentPostIndex(prevIdx);
    const target = display[prevIdx];
    if (target) {
      setFocusedCardId(target.id);
      const el = document.querySelector(`[data-post-card-id="${target.id}"]`);
      el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [currentPostIndex, display]);

  // Keyboard navigation shortcuts (J / ArrowDown = Next, K / ArrowUp = Prev)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName)) return;
      if (e.key === 'j' || e.key === 'ArrowDown') {
        e.preventDefault();
        goToNextPost();
      } else if (e.key === 'k' || e.key === 'ArrowUp') {
        e.preventDefault();
        goToPrevPost();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [goToNextPost, goToPrevPost]);

  return (
    <div className="min-h-screen text-slate-900 dark:text-slate-100 bg-[#f8f9fa] dark:bg-[#0e1116] pb-24">
      {/* 1. SOVEREIGN TOP TAB HEADER (FOLLOWING · TRENDING · NEAR ME) - SLIM & DOCKED */}
      <div className="sticky top-0 z-20 bg-white/95 dark:bg-[#161a22]/95 backdrop-blur-md border-b border-[#e3e6ea] dark:border-[#262b36] transition-colors shadow-2xs">
        <div className="flex items-center justify-around">
          {/* Tab 1: FOLLOWING */}
          <button
            type="button"
            onClick={() => setFeedTab('following')}
            className={`flex-1 py-3 sm:py-3.5 text-center relative font-sans font-bold text-xs sm:text-sm tracking-wide uppercase transition-colors flex items-center justify-center gap-2 cursor-pointer ${
              feedTab === 'following'
                ? 'text-emerald-500 font-black'
                : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
          >
            <Users size={16} className={feedTab === 'following' ? 'text-emerald-500' : 'text-slate-400'} />
            <span>{t('following') || 'FOLLOWING'}</span>
            {feedTab === 'following' && (
              <span className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-emerald-500 rounded-t-full" />
            )}
          </button>

          {/* Tab 2: TRENDING */}
          <button
            type="button"
            onClick={() => setFeedTab('trending')}
            className={`flex-1 py-3 sm:py-3.5 text-center relative font-sans font-bold text-xs sm:text-sm tracking-wide uppercase transition-colors flex items-center justify-center gap-2 cursor-pointer ${
              feedTab === 'trending'
                ? 'text-emerald-500 font-black'
                : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
          >
            <TrendingUp size={16} className={feedTab === 'trending' ? 'text-emerald-500' : 'text-slate-400'} />
            <span>{t('trending') || 'TRENDING'}</span>
            {feedTab === 'trending' && (
              <span className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-emerald-500 rounded-t-full" />
            )}
          </button>

          {/* Tab 3: NEAR ME */}
          <button
            type="button"
            onClick={() => setFeedTab('near_me')}
            className={`flex-1 py-3 sm:py-3.5 text-center relative font-sans font-bold text-xs sm:text-sm tracking-wide uppercase transition-colors flex items-center justify-center gap-2 cursor-pointer ${
              feedTab === 'near_me'
                ? 'text-emerald-500 font-black'
                : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
          >
            <Radio size={16} className={feedTab === 'near_me' ? 'text-emerald-500' : 'text-slate-400'} />
            <span>{t('nearMe') || 'NEAR ME'}</span>
            {feedTab === 'near_me' && (
              <span className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-emerald-500 rounded-t-full" />
            )}
          </button>
        </div>
      </div>

      {/* 1-Tap Local Language Prompt for Citizens in Rwanda */}
      {activeJurisdiction === 'RW' && language !== 'RW' && (
        <div className="px-3 sm:px-4 py-2 bg-emerald-50 dark:bg-emerald-950/35 border-b border-emerald-500/30 flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2 text-xs text-emerald-900 dark:text-emerald-200">
            <span className="font-semibold">
              Uvuga Ikinyarwanda? Hindura ururimi rwa CivicDuty mu Kinyarwanda
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              setLanguage('RW');
              toast('Ururimi rwahinduwe mu Kinyarwanda (RW)', 'emerald');
            }}
            className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-mono font-semibold cursor-pointer shrink-0"
          >
            Hindura · Ikinyarwanda (RW)
          </button>
        </div>
      )}

      {/* 2. DISPATCH CONTROLS & SOVEREIGN SIGNAL FILTER (SCROLLS NATURALLY WITH FEED - NEVER BLOCKS POST VIEWING) */}
      <div className="bg-white dark:bg-[#161a22] border-b border-[#e3e6ea] dark:border-[#262b36] relative z-10 transition-colors">
        {/* Search, Filter Drawer Toggle & GIS Map Row */}
        <div className="p-3 sm:px-4 sm:py-2.5 flex items-center gap-2">
          <div className="flex-1 flex items-center gap-2.5 bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] rounded-xl px-3.5 py-2">
            <Search size={15} className="text-slate-400 shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                t('searchReports') ||
                (govEnabled ? 'Search issues, praise, offices, or areas...' : 'Search clinics, schools, banks, shops, or areas...')
              }
              className="w-full text-xs text-slate-900 dark:text-white placeholder:text-slate-400 bg-transparent focus:outline-none font-sans"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X size={13} />
              </button>
            )}
          </div>

          {/* Toggle Filter Drawer to give maximum viewport to posts */}
          <button
            type="button"
            onClick={() => setFiltersExpanded(!filtersExpanded)}
            className={`px-3 py-2 rounded-xl border font-sans text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer shrink-0 shadow-2xs ${
              !filtersExpanded
                ? 'bg-[#f8f9fa] dark:bg-[#0e1116] text-slate-700 dark:text-slate-300 border-[#e3e6ea] dark:border-[#262b36] hover:border-slate-400'
                : 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800'
            }`}
            title={filtersExpanded ? 'Hide stage & office filters' : 'Filter by stage, office, or sample posts'}
          >
            <SlidersHorizontal size={13} className={filtersExpanded ? 'text-emerald-500' : 'text-slate-400'} />
            <span className="hidden sm:inline">{t('filterBtn') || 'Filter'}</span>
            {(trafficSignalFilter !== 'all' || selectedDeptFilter) && (
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            )}
          </button>

          {/* Map View Button */}
          <button
            type="button"
            onClick={() => setGisViewMode(gisViewMode === 'MAP' ? 'LIST' : 'MAP')}
            className={`px-3.5 py-2 rounded-xl border font-sans text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer shrink-0 shadow-2xs ${
              gisViewMode === 'MAP'
                ? 'bg-emerald-600 text-white border-emerald-500'
                : 'bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] text-slate-800 dark:text-slate-200 hover:border-emerald-500'
            }`}
            title="Switch between feed list and map view"
          >
            <Layers size={14} className={gisViewMode === 'MAP' ? 'text-white' : 'text-emerald-500'} />
            <span>{gisViewMode === 'MAP' ? (t('listBtn') || 'List View') : (t('mapBtn') || 'Map View')}</span>
          </button>
        </div>

        {/* Category Pills Row (All · Praise · Health · Water · Roads · Power · Saved) */}
        <div className="px-3 sm:px-4 pb-2.5 flex items-center gap-1.5 overflow-x-auto scrollbar-none">
          {/* All */}
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('all');
              setShowBookmarksOnly(false);
            }}
            className={`px-3.5 py-1 rounded-full text-xs font-sans shrink-0 transition cursor-pointer ${
              selectedCategory === 'all' && !showBookmarksOnly
                ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-950 font-bold shadow-2xs'
                : 'bg-[#f8f9fa] dark:bg-[#0e1116] text-slate-700 dark:text-slate-300 border border-[#e3e6ea] dark:border-[#262b36] font-medium hover:border-slate-400'
            }`}
          >
            All ({total})
          </button>

          {/* Praise */}
          <button
            type="button"
            onClick={() => {
              setSelectedCategory(selectedCategory === 'praise' ? 'all' : 'praise');
              setShowBookmarksOnly(false);
            }}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-sans font-medium shrink-0 transition cursor-pointer ${
              selectedCategory === 'praise'
                ? 'bg-emerald-600 text-white shadow-xs font-bold'
                : 'bg-[#f8f9fa] dark:bg-[#0e1116] text-emerald-700 dark:text-emerald-400 border border-emerald-300 dark:border-emerald-800/80 hover:bg-emerald-50 dark:hover:bg-emerald-950/40'
            }`}
          >
            <Bookmark size={12} className="text-emerald-500" />
            <span>Praise ({praiseCount})</span>
          </button>

          {/* Health */}
          <button
            type="button"
            onClick={() => {
              setSelectedCategory(selectedCategory === 'health' ? 'all' : 'health');
              setShowBookmarksOnly(false);
            }}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-sans font-medium shrink-0 transition cursor-pointer ${
              selectedCategory === 'health'
                ? 'bg-sky-600 text-white shadow-xs font-bold'
                : 'bg-[#f8f9fa] dark:bg-[#0e1116] text-slate-700 dark:text-slate-300 border border-[#e3e6ea] dark:border-[#262b36] hover:border-sky-500'
            }`}
          >
            <Activity size={12} className="text-sky-500" />
            <span>Health ({healthCount})</span>
          </button>

          {/* Water */}
          <button
            type="button"
            onClick={() => {
              setSelectedCategory(selectedCategory === 'water' ? 'all' : 'water');
              setShowBookmarksOnly(false);
            }}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-sans font-medium shrink-0 transition cursor-pointer ${
              selectedCategory === 'water'
                ? 'bg-blue-600 text-white shadow-xs font-bold'
                : 'bg-[#f8f9fa] dark:bg-[#0e1116] text-slate-700 dark:text-slate-300 border border-[#e3e6ea] dark:border-[#262b36] hover:border-blue-500'
            }`}
          >
            <Droplets size={12} className="text-blue-500" />
            <span>Water ({waterCount})</span>
          </button>

          {/* Roads (Gov / Infrastructure mode only) */}
          {govEnabled && (
            <button
              type="button"
              onClick={() => {
                setSelectedCategory(selectedCategory === 'roads' ? 'all' : 'roads');
                setShowBookmarksOnly(false);
              }}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-sans font-medium shrink-0 transition cursor-pointer ${
                selectedCategory === 'roads'
                  ? 'bg-amber-600 text-white shadow-xs font-bold'
                  : 'bg-[#f8f9fa] dark:bg-[#0e1116] text-slate-700 dark:text-slate-300 border border-[#e3e6ea] dark:border-[#262b36] hover:border-amber-500'
              }`}
            >
              <MapPin size={12} className="text-amber-500" />
              <span>Roads ({roadsCount})</span>
            </button>
          )}

          {/* Power */}
          <button
            type="button"
            onClick={() => {
              setSelectedCategory(selectedCategory === 'electricity' ? 'all' : 'electricity');
              setShowBookmarksOnly(false);
            }}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-sans font-medium shrink-0 transition cursor-pointer ${
              selectedCategory === 'electricity'
                ? 'bg-yellow-600 text-white shadow-xs font-bold'
                : 'bg-[#f8f9fa] dark:bg-[#0e1116] text-slate-700 dark:text-slate-300 border border-[#e3e6ea] dark:border-[#262b36] hover:border-yellow-500'
            }`}
          >
            <Zap size={12} className="text-yellow-500" />
            <span>Power ({powerCount})</span>
          </button>

          {/* Saved Bookmarks */}
          <button
            type="button"
            onClick={() => setShowBookmarksOnly(!showBookmarksOnly)}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-sans font-medium shrink-0 transition cursor-pointer ${
              showBookmarksOnly
                ? 'bg-indigo-600 text-white font-bold'
                : 'bg-[#f8f9fa] dark:bg-[#0e1116] text-slate-600 dark:text-slate-400 border border-[#e3e6ea] dark:border-[#262b36] hover:border-indigo-400'
            }`}
          >
            <Bookmark size={11} className={showBookmarksOnly ? 'text-white' : 'text-slate-400'} />
            <span>Saved ({(bookmarks || []).length})</span>
          </button>

          {/* Works Near Me (Gov mode only) */}
          {govEnabled && (
            <button
              type="button"
              onClick={() => go('gov_projects')}
              className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-sans font-semibold shrink-0 transition cursor-pointer bg-amber-500/10 text-amber-800 dark:text-amber-300 border border-amber-500/30 hover:bg-amber-500/20"
              title="View public projects and roadworks near you"
            >
              <HardHat size={12} className="text-amber-600 dark:text-amber-400" />
              <span>{t('worksNearMe') || 'Works Near Me'}</span>
            </button>
          )}
        </div>

        {/* Private Sector Only / Gov Renewal Pending Compact Strip + GPS Nearby */}
        {!govEnabled && (
          <div className="px-3 sm:px-4 py-2 border-t border-[#e3e6ea] dark:border-[#262b36] bg-emerald-50/70 dark:bg-emerald-950/20 flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-2 min-w-0">
              <Building2 size={13} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span className="text-[11px] font-sans font-semibold text-slate-800 dark:text-slate-200 leading-snug">
                {sectorMode === 'gov_lapsed'
                  ? `Gov Renewal Pending · ${activeCountryName} Private Sector Active`
                  : `Private Sector Only Mode · ${activeCountryName}`}
              </span>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={async () => {
                  const coords = await requestUserGeo();
                  if (coords) {
                    setFeedTab('near_me');
                    toast('GPS locked · Feed & services sorted closest to you', 'emerald');
                  } else {
                    toast('Allow location permission in browser to sort closest services', 'amber');
                  }
                }}
                disabled={geoLoading}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-sans font-bold flex items-center gap-1.5 border transition cursor-pointer ${
                  userGeo
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-white dark:bg-[#161a22] text-emerald-700 dark:text-emerald-300 border-emerald-300 dark:border-emerald-700 hover:bg-emerald-50'
                }`}
              >
                <LocateFixed size={12} className={geoLoading ? 'animate-spin' : ''} />
                <span>{geoLoading ? 'Locating...' : userGeo ? 'GPS Active (Sorted Closest)' : 'Enable GPS Nearby'}</span>
              </button>
            </div>
          </div>
        )}

        {/* Expandable Stage & Office Filters */}
        {filtersExpanded && (
          <div className="border-t border-[#e3e6ea] dark:border-[#262b36] pt-2.5 animate-fade-in">
            {/* Speak · Serve · Be Heard Filter Card */}
            <div className="px-3 sm:px-4 pb-3">
              <div className="p-3 sm:p-3.5 rounded-xl bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] shadow-2xs">
                {/* Card Header: Title, Subtitle, Demo Toggle, and Guide Button */}
                <div className="flex items-center justify-between gap-2 border-b border-[#e3e6ea] dark:border-[#262b36] pb-2 mb-2.5 flex-wrap">
                  <div className="flex items-center gap-2 min-w-0">
                    <CheckCircle2 size={16} className="text-emerald-500 shrink-0" />
                    <div className="min-w-0">
                      <div className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white leading-tight">
                        Speak · Serve · Be Heard Filter
                      </div>
                      <p className="text-[10px] text-slate-500 dark:text-slate-400 font-sans leading-snug">
                        Tap a stage below to filter posts
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => setShowDemos(!showDemos)}
                      className={`px-2 py-1 rounded-lg text-[10.5px] font-sans font-semibold border transition cursor-pointer ${
                        showDemos
                          ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border-amber-300 dark:border-amber-800'
                          : 'bg-white dark:bg-[#161a22] text-slate-600 dark:text-slate-400 border-[#e3e6ea] dark:border-[#262b36]'
                      }`}
                      title="Show or hide sample demo posts"
                    >
                      {showDemos ? 'Samples: On' : 'Live Only'}
                    </button>
                    {trafficSignalFilter !== 'all' && (
                      <button
                        type="button"
                        onClick={() => setTrafficSignalFilter('all')}
                        className="text-[10px] font-sans font-semibold text-emerald-600 dark:text-emerald-400 px-2 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 transition cursor-pointer"
                      >
                        Reset
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => openGuide('signals')}
                      className="px-2.5 py-1 rounded-lg text-xs font-sans font-medium bg-white dark:bg-[#161a22] text-slate-700 dark:text-slate-300 border border-[#e3e6ea] dark:border-[#262b36] hover:border-emerald-500 transition flex items-center gap-1 cursor-pointer"
                      title="How Speak · Serve · Be Heard works"
                    >
                      <HelpCircle size={12} className="text-slate-400" />
                      <span>How It Works</span>
                    </button>
                  </div>
                </div>

                {/* 3 Interactive Stage Boxes (1. Citizen Speaks · 2. Office Serves · 3. Be Heard) */}
                <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
                  {/* Card 1: Needs Action */}
                  <button
                    type="button"
                    onClick={() => setTrafficSignalFilter(trafficSignalFilter === 'red' ? 'all' : 'red')}
                    className={`p-2 sm:p-2.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                      trafficSignalFilter === 'red'
                        ? 'bg-rose-500/10 border-rose-500/60 ring-2 ring-rose-500/20'
                        : 'bg-white dark:bg-[#161a22] border-[#e3e6ea] dark:border-[#262b36] hover:border-rose-400'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <SignalGlyphRed active={trafficSignalFilter === 'red' || trafficSignalFilter === 'all'} className="w-4 h-4" />
                      <span className="text-xs sm:text-sm font-bold font-mono text-rose-600 dark:text-rose-400 tabular-nums">{redCount}</span>
                    </div>
                    <div>
                      <div className="text-[11px] sm:text-sm font-bold text-slate-900 dark:text-white leading-tight">
                        1. Citizen Speaks
                      </div>
                      <div className="text-[9.5px] font-sans text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                        Needs Action
                      </div>
                    </div>
                  </button>

                  {/* Card 2: In Progress */}
                  <button
                    type="button"
                    onClick={() => setTrafficSignalFilter(trafficSignalFilter === 'amber' ? 'all' : 'amber')}
                    className={`p-2 sm:p-2.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                      trafficSignalFilter === 'amber'
                        ? 'bg-amber-500/10 border-amber-500/60 ring-2 ring-amber-500/20'
                        : 'bg-white dark:bg-[#161a22] border-[#e3e6ea] dark:border-[#262b36] hover:border-amber-400'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <SignalGlyphAmber active={trafficSignalFilter === 'amber' || trafficSignalFilter === 'all'} className="w-4 h-4" />
                      <span className="text-xs sm:text-sm font-bold font-mono text-amber-600 dark:text-amber-400 tabular-nums">{amberCount}</span>
                    </div>
                    <div>
                      <div className="text-[11px] sm:text-sm font-bold text-slate-900 dark:text-white leading-tight">
                        2. Office Serves
                      </div>
                      <div className="text-[9.5px] font-sans text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                        In Progress
                      </div>
                    </div>
                  </button>

                  {/* Card 3: Fixed or Praised */}
                  <button
                    type="button"
                    onClick={() => setTrafficSignalFilter(trafficSignalFilter === 'green' ? 'all' : 'green')}
                    className={`p-2 sm:p-2.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                      trafficSignalFilter === 'green'
                        ? 'bg-emerald-500/10 border-emerald-500/60 ring-2 ring-emerald-500/20'
                        : 'bg-white dark:bg-[#161a22] border-[#e3e6ea] dark:border-[#262b36] hover:border-emerald-400'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <SignalGlyphGreen active={trafficSignalFilter === 'green' || trafficSignalFilter === 'all'} className="w-4 h-4" />
                      <span className="text-xs sm:text-sm font-bold font-mono text-emerald-600 dark:text-emerald-400 tabular-nums">{greenCount}</span>
                    </div>
                    <div>
                      <div className="text-[11px] sm:text-sm font-bold text-slate-900 dark:text-white leading-tight">
                        3. Be Heard
                      </div>
                      <div className="text-[9.5px] font-sans text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                        Fixed or Praised
                      </div>
                    </div>
                  </button>
                </div>
              </div>
            </div>

            {/* Department Quick Pills Row */}
            <div className="px-3 sm:px-4 pb-2.5 flex items-center gap-1.5 overflow-x-auto scrollbar-none border-t border-[#e3e6ea] dark:border-[#262b36] pt-2">
              {allDepts(activeJurisdiction)
                .filter((d) => govEnabled || !isGovernmentDept(d))
                .slice(0, 6)
                .map((d) => {
                const count = allC.filter((p) => p.dept === d.id || p.dept?.toLowerCase().includes(d.id.toLowerCase())).length;
                const isSelected = selectedDeptFilter === d.id;
                return (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => setSelectedDeptFilter(isSelected ? null : d.id)}
                    className={`px-3 py-1 rounded-xl text-xs font-sans font-medium flex items-center gap-1.5 shrink-0 transition cursor-pointer ${
                      isSelected
                        ? 'bg-emerald-600 text-white font-bold shadow-2xs'
                        : 'bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] text-slate-700 dark:text-slate-300 hover:border-slate-400'
                    }`}
                  >
                    <Building2 size={12} className={isSelected ? 'text-white' : 'text-slate-400'} />
                    <span>{d.name}</span>
                    <span className="px-1.5 py-0.2 rounded bg-slate-200/80 dark:bg-[#161a22] text-slate-600 dark:text-slate-300 border border-[#e3e6ea] dark:border-[#262b36] text-[10px] font-mono">
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* 2. CONTEXTUAL GRASSROOTS STRIPS */}

      {/* 2b. NEAR ME GRASSROOTS HIERARCHY CONTROLS (PARISH · WARD · GRASSROOT) */}
      {feedTab === 'near_me' && (
        <div className="bg-[#f8f9fa] dark:bg-[#0d101a] border-b border-slate-200/90 dark:border-[#1e2536] p-3 sm:p-3.5 space-y-2.5">
          {/* Header Row: Current Grassroots Scope & View Mode Toggle */}
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-1.5 text-xs text-slate-800 dark:text-slate-200 flex-wrap">
              <MapPin size={14} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span className="font-bold text-[11px] uppercase tracking-wider text-slate-400">Your Area:</span>
              <span className="font-bold text-slate-950 dark:text-white">
                {activeUser.district || (isUgFeed ? 'Kampala' : (gov.sampleJurisdictions[0] || activeCountryName))} › {activeWard} › {activeParish}
              </span>
              <span className="text-slate-500 dark:text-slate-400 font-mono text-[11px]">({activeGrassroot})</span>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              {/* Change Location Button */}
              <button
                type="button"
                onClick={() => setShowGrassrootsModal(true)}
                className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-white dark:bg-[#0e1116] border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-emerald-500 transition flex items-center gap-1 cursor-pointer shadow-2xs"
                title="Change your neighborhood or area"
              >
                <MapPin size={12} className="text-emerald-600 dark:text-emerald-400" />
                <span>Change Area</span>
              </button>

              {/* Map View Toggle */}
              <button
                type="button"
                onClick={() => setGisViewMode(gisViewMode === 'MAP' ? 'LIST' : 'MAP')}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition flex items-center gap-1 cursor-pointer shadow-2xs ${
                  gisViewMode === 'MAP'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-white dark:bg-[#0e1116] border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-emerald-500'
                }`}
                title="Switch between list view and map view"
              >
                <Layers size={12} />
                <span>{gisViewMode === 'MAP' ? (t('listBtn') || 'List View') : (t('mapBtn') || 'Map View')}</span>
              </button>
            </div>
          </div>

          {/* Granularity Filter Level Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none pt-0.5">
            <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 font-bold mr-1 shrink-0">
              Show:
            </span>

            {/* Level: All Near Me */}
            <button
              type="button"
              onClick={() => setNearMeLevel('all')}
              className={`px-2.5 py-1 rounded-full text-xs font-medium transition cursor-pointer shrink-0 ${
                nearMeLevel === 'all'
                  ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold'
                  : 'bg-white dark:bg-[#0e1116] text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-800 hover:bg-slate-100'
              }`}
            >
              All Local ({nearMePosts.length})
            </button>

            {/* Level: Tier 1 Unit */}
            <button
              type="button"
              onClick={() => setNearMeLevel('parish')}
              className={`px-2.5 py-1 rounded-full text-xs font-medium transition cursor-pointer shrink-0 flex items-center gap-1 ${
                nearMeLevel === 'parish'
                  ? 'bg-emerald-600 text-white font-bold'
                  : 'bg-white dark:bg-[#0e1116] text-emerald-800 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900/60 hover:bg-emerald-50'
              }`}
            >
              <span>{gov.tier1UnitLabel}: {activeParish}</span>
            </button>

            {/* Level: Tier 2 Unit */}
            <button
              type="button"
              onClick={() => setNearMeLevel('ward')}
              className={`px-2.5 py-1 rounded-full text-xs font-medium transition cursor-pointer shrink-0 flex items-center gap-1 ${
                nearMeLevel === 'ward'
                  ? 'bg-sky-600 text-white font-bold'
                  : 'bg-white dark:bg-[#0e1116] text-sky-800 dark:text-sky-400 border border-sky-200 dark:border-sky-900/60 hover:bg-sky-50'
              }`}
            >
              <span>{gov.tier2UnitLabel}: {activeWard}</span>
            </button>

            {/* Level: Grassroots Unit */}
            <button
              type="button"
              onClick={() => setNearMeLevel('grassroot')}
              className={`px-2.5 py-1 rounded-full text-xs font-medium transition cursor-pointer shrink-0 flex items-center gap-1 ${
                nearMeLevel === 'grassroot'
                  ? 'bg-amber-600 text-white font-bold'
                  : 'bg-white dark:bg-[#0e1116] text-amber-800 dark:text-amber-400 border border-amber-200 dark:border-amber-900/60 hover:bg-amber-50'
              }`}
            >
              <span>{gov.grassrootsUnits.villageLabel}: {activeGrassroot}</span>
            </button>
          </div>

          {/* Nearby Geotagged Public Works Strip (Gov mode only) */}
          {govEnabled && nearMeProjects.length > 0 && (
            <div className="pt-2 border-t border-slate-200/80 dark:border-[#1e2536] space-y-2">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-white">
                  <HardHat size={14} className="text-amber-600 dark:text-amber-400 shrink-0" />
                  <span>
                    {nearMeProjectsIsLocalMatch
                      ? `Public Works Near ${activeParish} (${nearMeProjects.length})`
                      : `Public Works in ${activeCountryName} (${nearMeProjects.length})`}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => go('gov_projects')}
                  className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer whitespace-nowrap"
                >
                  Open Works Near Me Hub →
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {nearMeProjects.slice(0, 2).map((prj) => (
                  <button
                    key={prj.id}
                    type="button"
                    onClick={() => {
                      setActiveProject(prj);
                      go('project');
                    }}
                    className="p-2.5 rounded-xl bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] hover:border-amber-500/60 text-left transition-colors cursor-pointer space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2 text-[10px] font-mono">
                      <span className="font-bold text-amber-700 dark:text-amber-400 leading-snug">
                        {prj.status === 'defects' ? '12-Mo Defects Window' : prj.status.toUpperCase()}
                      </span>
                      <span className="font-bold text-slate-700 dark:text-slate-300 shrink-0 tabular-nums">
                        {prj.value}
                      </span>
                    </div>
                    <div className="text-xs font-bold text-slate-900 dark:text-white leading-snug">
                      {prj.title}
                    </div>
                    <div className="text-[10.5px] text-slate-500 dark:text-slate-400 leading-snug">
                      {prj.loc} · {prj.contractor}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 2c. TRENDING TOPICS & GRASSROOTS CORROBORATIONS */}
      {feedTab === 'trending' && (
        <div className="bg-[#f8f9fa] dark:bg-[#0d101a] border-b border-slate-200/90 dark:border-[#1e2536] px-3.5 sm:px-4 py-2">
          <div className="flex items-center gap-2 overflow-x-auto scrollbar-none">
            <span className="text-[10.5px] font-mono uppercase tracking-wider text-slate-500 font-bold shrink-0 flex items-center gap-1">
              <span>Trending Topics:</span>
            </span>
            {(activeJurisdiction === 'UG'
              ? [
                  { tag: '#NakaseroWater', count: '142 posts' },
                  { tag: '#CentralWardRoads', count: '89 posts' },
                  { tag: '#KawempeDrainage', count: '64 posts' },
                  { tag: '#PotholeWatch', count: '51 posts' },
                  { tag: '#GrassrootsAction', count: '47 posts' },
                  { tag: '#MulagoEmergency', count: '39 posts' },
                ]
              : [
                  { tag: '#RoadSafety', count: '128 posts' },
                  { tag: '#FrontlineScouts', count: '94 posts' },
                  { tag: '#PublicTransit', count: '71 posts' },
                  { tag: '#WaterSupply', count: '56 posts' },
                  { tag: '#StreetLighting', count: '43 posts' },
                  { tag: '#ClinicAccountability', count: '35 posts' },
                ]
            ).map((t) => (
              <button
                key={t.tag}
                type="button"
                onClick={() => {
                  setActiveHashtagFilter(activeHashtagFilter === t.tag ? null : t.tag);
                  toast(`Filtering by ${t.tag}`, 'emerald');
                }}
                className={`px-2.5 py-0.5 rounded-full text-xs font-semibold shrink-0 transition cursor-pointer ${
                  activeHashtagFilter === t.tag
                    ? 'bg-emerald-600 text-white'
                    : 'bg-white dark:bg-[#111520] text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-[#1e2536] hover:border-emerald-500'
                }`}
              >
                <span>{t.tag}</span>
                <span className="text-[10px] opacity-70 ml-1">({t.count})</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 3. SOVEREIGN 3-WAY LIVE BARAZA STRIP (Directly Below Grassroots You Follow) */}
      {townHalls && townHalls.length > 0 && (
        <div className="bg-[#f8f9fa] dark:bg-[#0d101a] border-b border-slate-200/90 dark:border-[#1e2536] px-3 sm:px-4 py-2.5 transition-colors">
          {/* Live Baraza Broadcast Row (Mobile-First Stacked / Unclipped Header) */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            {/* Left: Live Beacon + Category Badge + Title & Listeners */}
            <div
              onClick={() => activeTopBaraza && setActiveTownHall(activeTopBaraza)}
              className="flex items-start sm:items-center gap-2 min-w-0 flex-1 cursor-pointer group"
            >
              {/* Town Hall Indicator */}
              <Radio size={14} className={`shrink-0 mt-0.5 sm:mt-0 ${activeMeta.accentText}`} />

              {/* Channel Badge (Trending / Following / Near Me) */}
              {activeTopBaraza && (
                <span className={`px-2 py-0.5 rounded text-[9.5px] font-mono font-bold uppercase shrink-0 shadow-2xs ${activeMeta.badgeBg}`}>
                  {activeMeta.shortLabel}
                </span>
              )}

              {/* Room Title */}
              <div className="min-w-0 flex-1 flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
                <span className="font-semibold text-xs sm:text-sm text-slate-900 dark:text-slate-100 leading-snug group-hover:underline">
                  {activeTopBaraza ? activeTopBaraza.title : `${upcomingBarazaRooms.length} Scheduled Town Halls`}
                </span>
                {activeTopBaraza && (
                  <span className="text-slate-500 dark:text-slate-400 font-mono text-[10.5px] shrink-0">
                    · {activeTopBaraza.listeners_count || 1} listening
                  </span>
                )}
              </div>
            </div>

            {/* Right: Actions (Join, + Host Town Hall, Expand toggle) */}
            <div className="flex flex-wrap items-center gap-1.5 shrink-0">
              {activeTopBaraza && (
                <button
                  type="button"
                  onClick={() => setActiveTownHall(activeTopBaraza)}
                  className={`px-3 py-1 rounded-full text-xs font-bold transition flex items-center gap-1 cursor-pointer shadow-2xs ${activeMeta.btnBg}`}
                >
                  <Radio size={12} />
                  <span>Join Live</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setHostBarazaModalOpen(true)}
                className="px-2.5 py-1 rounded-full bg-slate-200 dark:bg-[#161c2a] text-slate-800 dark:text-slate-200 hover:bg-slate-300 dark:hover:bg-[#20273a] text-xs font-semibold transition cursor-pointer border border-slate-300/80 dark:border-[#22293d]"
              >
                + Host Town Hall
              </button>

              <button
                type="button"
                onClick={() => setShowBarazaDeck(!showBarazaDeck)}
                className="p-1.5 rounded-full text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition cursor-pointer ml-auto sm:ml-0"
                title="View all live community town halls"
              >
                {showBarazaDeck ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
              </button>
            </div>
          </div>

          {/* Expandable Town Halls Drawer with Channel Filters */}
          {showBarazaDeck && (
            <div className="mt-3 pt-3 border-t border-slate-200/90 dark:border-[#1e2536] space-y-2.5 animate-fade-in">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                  <Radio size={13} className="text-emerald-500" />
                  <span>Live Town Halls:</span>
                </span>

                {/* Channel Filter Pills inside Drawer */}
                <div className="flex items-center gap-1 p-0.5 rounded-lg bg-slate-200/70 dark:bg-[#161c2a] border border-slate-300/80 dark:border-[#22293d]">
                  <button
                    type="button"
                    onClick={() => setBarazaCategoryFilter('all')}
                    className={`px-2 py-0.5 rounded-md text-[10.5px] font-mono font-bold transition cursor-pointer ${
                      barazaCategoryFilter === 'all'
                        ? 'bg-white dark:bg-[#0a0d14] text-slate-900 dark:text-white shadow-2xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    All ({liveBarazaRooms.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setBarazaCategoryFilter('following')}
                    className={`px-2 py-0.5 rounded-md text-[10.5px] font-mono font-bold transition cursor-pointer flex items-center gap-1 ${
                      barazaCategoryFilter === 'following'
                        ? 'bg-indigo-600 text-white shadow-2xs'
                        : 'text-indigo-700 dark:text-indigo-400 hover:bg-indigo-100/50 dark:hover:bg-indigo-950/40'
                    }`}
                  >
                    <span>Following</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setBarazaCategoryFilter('trending')}
                    className={`px-2 py-0.5 rounded-md text-[10.5px] font-mono font-bold transition cursor-pointer flex items-center gap-1 ${
                      barazaCategoryFilter === 'trending'
                        ? 'bg-amber-600 text-white shadow-2xs'
                        : 'text-amber-700 dark:text-amber-400 hover:bg-amber-100/50 dark:hover:bg-amber-950/40'
                    }`}
                  >
                    <span>Trending</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setBarazaCategoryFilter('near_me')}
                    className={`px-2 py-0.5 rounded-md text-[10.5px] font-mono font-bold transition cursor-pointer flex items-center gap-1 ${
                      barazaCategoryFilter === 'near_me'
                        ? 'bg-emerald-600 text-white shadow-2xs'
                        : 'text-emerald-700 dark:text-emerald-400 hover:bg-emerald-100/50 dark:hover:bg-emerald-950/40'
                    }`}
                  >
                    <span>Near Me</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {filteredLiveBarazaRooms.length === 0 ? (
                  <div className="col-span-full p-4 rounded-xl border border-dashed border-[#e3e6ea] dark:border-[#262b36] bg-[#f8f9fa]/70 dark:bg-[#0e1116]/70 text-center space-y-2">
                    <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                      {barazaCategoryFilter === 'near_me'
                        ? 'No active Town Hall in your neighborhood right now.'
                        : 'No active Town Halls in this channel.'}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                      {barazaCategoryFilter === 'near_me'
                        ? `${isUgFeed ? 'Local council leaders, parish chiefs' : `${gov.grassrootsUnits.villageLabel}, ${gov.tier1Plural}`}, and residents can host live community meetings here.`
                        : 'Live audio discussions hosted by public offices and local citizens.'}
                    </p>
                    <button
                      type="button"
                      onClick={() => setHostBarazaModalOpen(true)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer shadow-2xs transition-colors"
                    >
                      <Radio size={12} />
                      <span>{barazaCategoryFilter === 'near_me' ? `Host Town Hall (${gov.grassrootsUnits.villageLabel} / ${gov.tier1UnitLabel})` : '+ Host Town Hall'}</span>
                    </button>
                  </div>
                ) : (
                  filteredLiveBarazaRooms.map((th) => {
                    const m = getBarazaCategoryMeta(th.category);
                    return (
                      <div
                        key={th.id}
                        onClick={() => setActiveTownHall(th)}
                        className={`p-3 rounded-xl bg-white dark:bg-[#111520] border transition-all cursor-pointer flex flex-col justify-between gap-2 shadow-2xs hover:shadow-md ${m.cardBorder}`}
                      >
                        <div className="flex items-center justify-between text-[10px] font-mono gap-1">
                          <span className={`px-2 py-0.5 rounded font-bold uppercase text-[9px] flex items-center gap-1 ${m.badgeBg}`}>
                            <span>{m.shortLabel}</span>
                          </span>
                          <span className="text-slate-500 dark:text-slate-400 font-semibold">{th.listeners_count} listening</span>
                        </div>

                        <div className="space-y-1">
                          <div className="text-xs font-bold text-slate-900 dark:text-white leading-snug">
                            {th.title}
                          </div>
                          <div className="text-[10.5px] text-slate-500 dark:text-slate-400 leading-snug">
                            {th.dept_name}
                          </div>
                        </div>

                        <div className="pt-2 border-t border-slate-100 dark:border-[#1e2536] flex items-center justify-between gap-2 text-[10px] font-mono">
                          <span className="text-slate-400 leading-snug">{th.host_name}</span>
                          <span className={`font-bold shrink-0 ${m.accentText}`}>Join Live →</span>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 4. CIVIC PERFORMANCE SUMMARY */}
      <div className="p-3 sm:px-4 sm:py-3.5 bg-[#f8f9fa] dark:bg-[#0e1116] border-b border-[#e3e6ea] dark:border-[#262b36]">
        <AccountabilityDocket
          leftLabel={`${total} Total Posts`}
          leftSubLabel={`${activeCountryName} Live Tracker`}
          centerVal={amberCount + redCount}
          centerLabel="ACTIVE POSTS"
          rightLabel={`${greenCount > 0 ? Math.round((greenCount / Math.max(1, total)) * 100) : 88}% Resolved`}
          rightSubLabel={`${greenCount} Fixed or Praised`}
          high={true}
        />
      </div>

      {/* 5. Active Filter Indicator Strip (when hashtag or dept filter active) */}
      {(activeHashtagFilter || selectedDeptFilter) && (
        <div className="px-3.5 sm:px-4 py-2 border-b border-[#e3e6ea] dark:border-[#262b36] flex items-center justify-between gap-2 bg-white dark:bg-[#161a22]">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[11px] font-sans text-slate-500 font-medium">Active Filter:</span>
            {activeHashtagFilter && (
              <div className="flex items-center gap-1.5 bg-emerald-50 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 px-2.5 py-0.5 rounded-full text-xs font-sans font-medium border border-emerald-200 dark:border-emerald-800/60">
                <span>{activeHashtagFilter}</span>
                <button
                  type="button"
                  onClick={() => setActiveHashtagFilter(null)}
                  className="hover:text-emerald-950 dark:hover:text-white cursor-pointer"
                >
                  <X size={12} />
                </button>
              </div>
            )}
            {selectedDeptFilter && (
              <div className="flex items-center gap-1.5 bg-blue-50 dark:bg-blue-950 text-blue-800 dark:text-blue-300 px-2.5 py-0.5 rounded-full text-xs font-sans font-medium border border-blue-200 dark:border-blue-800/60">
                <span>Dept: @{selectedDeptFilter}</span>
                <button
                  type="button"
                  onClick={() => setSelectedDeptFilter(null)}
                  className="hover:text-blue-950 dark:hover:text-white cursor-pointer"
                >
                  <X size={12} />
                </button>
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={() => {
              setActiveHashtagFilter(null);
              setSelectedDeptFilter(null);
            }}
            className="text-[11px] font-sans font-medium text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 underline cursor-pointer"
          >
            Clear Filters
          </button>
        </div>
      )}

      {/* 6. GIS MAP MODE (When explicitly toggled) */}
      {gisViewMode === 'MAP' && (
        <div className="p-3.5 sm:p-4 border-b border-[#e3e6ea] dark:border-[#262b36] bg-white dark:bg-[#161a22]">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
              <MapPin size={13} className="text-emerald-600 dark:text-emerald-400" />
              <span>Map View: {activeParish} &amp; {activeWard}</span>
            </span>
            <button
              type="button"
              onClick={() => setGisViewMode('LIST')}
              className="text-xs text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 font-semibold cursor-pointer"
            >
              Back to List ✕
            </button>
          </div>
          <GeospatialSignalMap customPosts={display} projects={nearMeProjects} />
        </div>
      )}

      {/* 7. CIVIC POSTS FEED */}
      <div id="feed-list" className="p-3 sm:p-5 space-y-4 bg-[#f8f9fa] dark:bg-[#0e1116] min-h-[60vh]">
        {/* Frontpage Featured Story */}
        <MasterDossierDisplayer
          countryCode={activeJurisdiction}
          posts={allC}
          onFilterByHashtag={(tag) => {
            setActiveHashtagFilter(tag);
            toast(`Filtering posts by ${tag}`, 'emerald');
          }}
        />

        {(() => {
          const localizedAds = getCountryPromotionalAds(activeJurisdiction);
          const scoutCampaignAd =
            activePromotionalAds.find(
              (a) => a.category === 'bodaboda' && a.id.endsWith(`-${activeJurisdiction.toLowerCase()}`)
            ) ||
            localizedAds[2] ||
            localizedAds[0];
          const transitCampaignAd =
            activePromotionalAds.find(
              (a) => a.category === 'bus' && a.id.endsWith(`-${activeJurisdiction.toLowerCase()}`)
            ) || localizedAds[0];

          const scoutInsertIdx = Math.min(1, Math.max(0, display.length - 1));
          const transitInsertIdx = Math.min(3, Math.max(0, display.length - 1));
          const activeId = focusedCardId || display[0]?.id;

          if (display.length === 0) {
            return (
              <div className="space-y-4">
                <div className="py-12 text-center px-4 space-y-3 bg-white dark:bg-[#161a22] rounded-xl border border-[#e3e6ea] dark:border-[#262b36] shadow-xs">
                  <div className="w-12 h-12 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
                    <Shield size={24} />
                  </div>
                  <p className="text-sm font-bold text-slate-800 dark:text-slate-200">
                    No posts match your current filters.
                  </p>
                  <p className="text-xs text-slate-500 max-w-sm mx-auto">
                    Posts are tracked against 24h–48h local response targets. Try clearing a filter to see more.
                  </p>
                </div>

                {scoutCampaignAd && (
                  <div data-post-card-id={`ad-frontline-scouts-${activeJurisdiction}`} className="mb-4">
                    <PromotionalAdFeedCard
                      key={`${activeJurisdiction}-frontline-empty`}
                      ad={scoutCampaignAd}
                      defaultIndex={2}
                      campaignMode="frontline_scouts"
                      isFocused={true}
                      onActivateFocus={() => setFocusedCardId(`ad-frontline-scouts-${activeJurisdiction}`)}
                    />
                  </div>
                )}

                {activeJurisdiction === 'UG' && transitCampaignAd && (
                  <div data-post-card-id="ad-transit-painting-UG" className="mb-4">
                    <PromotionalAdFeedCard
                      key="UG-transit-empty"
                      ad={transitCampaignAd}
                      defaultIndex={0}
                      campaignMode="transit_painting"
                      isFocused={true}
                      onActivateFocus={() => setFocusedCardId('ad-transit-painting-UG')}
                    />
                  </div>
                )}
              </div>
            );
          }

          return display.map((p, i) => (
            <React.Fragment key={p.id}>
              <PostCardComponent
                post={p}
                rankIndex={feedTab === 'trending' ? i : null}
                isFocused={activeId === p.id}
                onActivateFocus={(id) => {
                  setFocusedCardId(id);
                  setCurrentPostIndex(i);
                }}
                onNextPost={i < display.length - 1 ? goToNextPost : undefined}
                onPrevPost={i > 0 ? goToPrevPost : undefined}
                postIndex={i}
                totalPosts={display.length}
              />

              {/* Frontline Scouts Campaign Card: Displayed for EVERY country with nation-authentic mobility/markets/workforce posters & 3-Signal branding */}
              {i === scoutInsertIdx && scoutCampaignAd && (
                <div data-post-card-id={`ad-frontline-scouts-${activeJurisdiction}`} className="mb-4">
                  <PromotionalAdFeedCard
                    key={`${activeJurisdiction}-frontline`}
                    ad={scoutCampaignAd}
                    defaultIndex={2}
                    campaignMode="frontline_scouts"
                    isFocused={activeId === `ad-frontline-scouts-${activeJurisdiction}`}
                    onActivateFocus={() => setFocusedCardId(`ad-frontline-scouts-${activeJurisdiction}`)}
                  />
                </div>
              )}

              {/* Transit Fleet Painting Proposal Card: Displayed for Uganda (Kayoola EVS & URC Rail) */}
              {activeJurisdiction === 'UG' && i === transitInsertIdx && transitCampaignAd && (
                <div data-post-card-id="ad-transit-painting-UG" className="mb-4">
                  <PromotionalAdFeedCard
                    key="UG-transit"
                    ad={transitCampaignAd}
                    defaultIndex={0}
                    campaignMode="transit_painting"
                    isFocused={activeId === 'ad-transit-painting-UG'}
                    onActivateFocus={() => setFocusedCardId('ad-transit-painting-UG')}
                  />
                </div>
              )}
            </React.Fragment>
          ));
        })()}
      </div>

      {/* Grassroots Selection Modal */}
      {showGrassrootsModal && (
        <div
          onClick={() => setShowGrassrootsModal(false)}
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white dark:bg-[#161a22] border border-slate-200 dark:border-slate-800 w-full max-w-md rounded-2xl p-5 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MapPin size={18} className="text-emerald-600 dark:text-emerald-400" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Choose Your Neighborhood
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowGrassrootsModal(false)}
                className="p-1 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <p className="text-xs text-slate-500 leading-relaxed">
              Pick any {gov.tier1UnitLabel}, {gov.tier2UnitLabel}, or {gov.tier3UnitLabel} in {activeCountryName} to see local issues, praise, and public fixes.
            </p>

            {/* Quick Presets */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Popular Neighborhoods:
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-48 overflow-y-auto pr-1">
                {(activeJurisdiction === 'UG'
                  ? [
                      { p: 'Nakasero Parish', w: 'Central Ward', g: 'Lumumba Cell' },
                      { p: 'Bukoto Parish', w: 'Nakawa Ward', g: 'Kalinabiri Zone' },
                      { p: 'Naguru Parish', w: 'Nakawa Ward', g: 'Upper Naguru' },
                      { p: 'Mulago Parish', w: 'Kawempe Ward', g: 'Mulago III Cell' },
                      { p: 'Kisenyi Parish', w: 'Central Ward', g: 'Kisenyi I Cell' },
                      { p: 'Kamwokya Parish', w: 'Central Ward', g: 'Church Zone' },
                      { p: 'Ntinda Parish', w: 'Nakawa Ward', g: 'Semawata Zone' },
                      { p: 'Kibuye Parish', w: 'Makindye Ward', g: 'Kibuye Market' },
                      { p: 'Ggaba Parish', w: 'Makindye Ward', g: 'Landing Site' },
                      { p: 'Mengo Parish', w: 'Rubaga Ward', g: 'Bakuli Cell' },
                    ]
                  : activeJurisdiction === 'RW'
                  ? [
                      { p: 'Kimironko Sector', w: 'Gasabo District', g: 'Bibare Cell' },
                      { p: 'Nyarugenge Sector', w: 'Nyarugenge District', g: 'Kiyovu Cell' },
                      { p: 'Remera Sector', w: 'Gasabo District', g: 'Rukiri I Cell' },
                      { p: 'Kacyiru Sector', w: 'Gasabo District', g: 'Kamatamu Cell' },
                      { p: 'Kicukiro Sector', w: 'Kicukiro District', g: 'Gasharu Cell' },
                      { p: 'Nyamirambo Sector', w: 'Nyarugenge District', g: 'Mumena Cell' },
                    ]
                  : gov.sampleJurisdictions.slice(0, 4).map((hub, idx) => ({
                      p: `${hub} ${gov.tier1UnitLabel}`,
                      w: `${hub} ${gov.tier2UnitLabel}`,
                      g: `${gov.grassrootsUnits.villageLabel} 0${idx + 1}`,
                    }))
                ).map((item, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setActiveParish(item.p);
                      setActiveWard(item.w);
                      setActiveGrassroot(item.g);
                      setShowGrassrootsModal(false);
                      toast(`Near Me updated to ${item.p}`, 'emerald');
                    }}
                    className={`p-2 rounded-xl text-left border transition cursor-pointer text-xs ${
                      activeParish === item.p
                        ? 'border-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200 font-bold'
                        : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0e1116] hover:border-slate-400'
                    }`}
                  >
                    <div className="font-bold leading-snug text-slate-900 dark:text-white">{item.p}</div>
                    <div className="text-[10px] text-slate-500 leading-snug">{item.w} · {item.g}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Search Any District / Subcounty / Parish Nationwide */}
            {(() => {
              const nationDists = TERRITORY[activeJurisdiction] || [];
              const selDist = nationDists.find((d) => d.id === grassrootsDistId) || nationDists[0];
              const nationSubs = selDist?.children || [];
              const selSub = nationSubs.find((s) => s.id === grassrootsSubId) || nationSubs[0];
              const nationParishes = selSub?.children || [];

              return (
                <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 block">
                    Search Nationwide Registry ({nationDists.length} {gov.tier3Plural}):
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <SearchableSelect
                      value={selDist?.id || ''}
                      placeholder={`Select ${gov.tier3UnitLabel}...`}
                      searchPlaceholder={`Search ${gov.tier3UnitLabel.toLowerCase()}...`}
                      options={nationDists.map((d) => ({
                        value: d.id,
                        label: d.name,
                        sublabel: d.region ? `${d.region} Region` : undefined,
                        keywords: d.region,
                      }))}
                      onChange={(val) => {
                        setGrassrootsDistId(val);
                        const dObj = nationDists.find((d) => d.id === val);
                        const s0 = dObj?.children?.[0];
                        const p0 = s0?.children?.[0];
                        setGrassrootsSubId(s0?.id || '');
                        if (s0?.name) setActiveWard(s0.name);
                        if (p0?.name) setActiveParish(p0.name);
                      }}
                    />
                    <SearchableSelect
                      value={selSub?.id || ''}
                      disabled={nationSubs.length === 0}
                      placeholder={`Select ${gov.tier2UnitLabel}...`}
                      searchPlaceholder={`Search ${gov.tier2UnitLabel.toLowerCase()}...`}
                      options={nationSubs.map((s) => ({
                        value: s.id,
                        label: s.name,
                      }))}
                      onChange={(val) => {
                        setGrassrootsSubId(val);
                        const sObj = nationSubs.find((s) => s.id === val);
                        if (sObj?.name) setActiveWard(sObj.name);
                        if (sObj?.children?.[0]?.name) setActiveParish(sObj.children[0].name);
                      }}
                    />
                    <SearchableSelect
                      value={activeParish}
                      disabled={nationParishes.length === 0}
                      placeholder={`Select ${gov.tier1UnitLabel}...`}
                      searchPlaceholder={`Search ${gov.tier1UnitLabel.toLowerCase()}...`}
                      allowCustom
                      customLabelPrefix={`Use ${gov.tier1UnitLabel}:`}
                      options={nationParishes.map((p) => ({
                        value: p.name,
                        label: p.name,
                      }))}
                      onChange={(val) => setActiveParish(val)}
                    />
                  </div>
                </div>
              );
            })()}

            {/* Custom Inputs */}
            <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Or Custom Location:
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  type="text"
                  value={activeParish}
                  onChange={(e) => setActiveParish(e.target.value)}
                  placeholder={`${gov.tier1UnitLabel} (e.g. ${gov.sampleJurisdictions[0] || activeCountryName})`}
                  className="bg-white dark:bg-[#0e1116] border border-slate-200 dark:border-slate-700 px-3 py-1.5 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none"
                />
                <input
                  type="text"
                  value={activeWard}
                  onChange={(e) => setActiveWard(e.target.value)}
                  placeholder={`${gov.tier2UnitLabel} (e.g. Central ${gov.tier2UnitLabel})`}
                  className="bg-white dark:bg-[#0e1116] border border-slate-200 dark:border-slate-700 px-3 py-1.5 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setShowGrassrootsModal(false);
                toast(`Neighborhood set to ${activeParish}`, 'emerald');
              }}
              className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition cursor-pointer shadow-xs"
            >
              Show Posts Here
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
