import React, { useState, useRef } from 'react';
import { Post, LanguageCode, MediaItem } from '../types';
import { useApp } from '../context/AppContext';
import { ALL_LANGUAGES } from '../data/translations';
import { catByID, getDept, getPostGrassroots, pathStr, slaStatus, srcLabel, stripDecorativeEmojis, timeAgo as formatRelativeTimeAgo } from '../utils/helpers';
import { getCountryGovernanceSchema } from '../data/countryGovernance';
import { getCountryTransitSpecs } from '../data/promotionalAds';
import {
  getRankedDossierSubmissions,
  getDossierCompiledCount,
  buildDossierDigestText,
} from '../utils/dossierEngine';
import { MediaCard } from '../components/MediaCard';
import { DossierMultimediaUploader } from './DossierMultimediaUploader';
import { QrCodeModal } from './QrCodeModal';
import { RichCivicText } from './RichCivicText';
import { DeptIcon } from './DeptIcon';
import { SearchableSelect } from './SearchableSelect';
import {
  STAGES_UPDATED_EVENT,
  getStoredStages,
  isAuthorActiveInWorkstation,
} from '../data/stageEstablishment';
import {
  Shield,
  Clock,
  ArrowUp,
  ArrowDown,
  MessageSquare,
  AlertTriangle,
  Lock,
  MapPin,
  CheckCircle2,
  Award,
  QrCode,
  Bike,
  Layers,
  Users,
  Repeat2,
  Bookmark,
  Share2,
  FileCheck2,
  Play,
  Pause,
  Volume2,
  BarChart3,
  Eye,
  UserCheck,
  Gift,
  Trash2,
  MoreHorizontal,
  Globe,
  ChevronDown,
  ChevronUp,
  ChevronRight,
  ChevronLeft,
  ArrowDownCircle,
  X,
  ShieldCheck,
  TrendingUp,
  Zap,
  Check,
  CheckCheck,
  MessageCircle,
  Heart,
  Copy,
  Star,
} from 'lucide-react';
import { SignalGlyphRed, SignalGlyphAmber, SignalGlyphGreen } from './TrafficSignalHUD';
import { RewardModal } from './RewardModal';
import { BeforeAfterSlider } from './BeforeAfterSlider';
import { TicketAuditTimeline } from './TicketAuditTimeline';

interface PostCardComponentProps {
  post?: Post;
  p?: Post;
  rankIndex?: number | null;
  isFocused?: boolean;
  onActivateFocus?: (postId: string) => void;
  onNextPost?: () => void;
  onPrevPost?: () => void;
  postIndex?: number;
  totalPosts?: number;
}

export const PostCardComponent: React.FC<PostCardComponentProps> = ({
  post: propPost,
  p: fallbackPost,
  rankIndex,
  isFocused = true,
  onActivateFocus,
  onNextPost,
  onPrevPost,
  postIndex,
  totalPosts,
}) => {
  const post = propPost || fallbackPost;
  const {
    setActivePost,
    go,
    toast,
    upvotePost,
    downvotePost,
    deletePost,
    user,
    supportsMap,
    downvotesMap,
    setPublicProfileCitizen,
    setSocialModalPost,
    setSocialModalTab,
    voteCivicPoll,
    bookmarks,
    toggleBookmark,
    setActiveHashtagFilter,
    setSearchQuery,
    setFeedTab,
    compileWitnessIntoPost,
    dossierLikesMap,
    toggleDossierSubmissionLike,
    ensureCitizenSession,
    triggerManualEscalation,
    ratifyResolution,
    disputeResolution,
    setPerkTab,
    isGovEnabled,
    t,
  } = useApp();

  const [stagesSnapshot, setStagesSnapshot] = useState(() => getStoredStages());
  React.useEffect(() => {
    const sync = () => setStagesSnapshot(getStoredStages());
    window.addEventListener(STAGES_UPDATED_EVENT, sync);
    return () => window.removeEventListener(STAGES_UPDATED_EVENT, sync);
  }, []);

  const [showQr, setShowQr] = useState<boolean>(false);
  const [rewardOpen, setRewardOpen] = useState<boolean>(false);
  const [menuOpen, setMenuOpen] = useState<boolean>(false);
  const [showTranslation, setShowTranslation] = useState<boolean>(false);
  const [selectedTargetLang, setSelectedTargetLang] = useState<LanguageCode>('EN');
  const [postTranslationsCache, setPostTranslationsCache] = useState<Record<string, string>>({});
  const [isPostTranslating, setIsPostTranslating] = useState<boolean>(false);
  const [postTranslationError, setPostTranslationError] = useState<string | null>(null);

  // Modals for unbundled Post Card features
  const [showStepperModal, setShowStepperModal] = useState<boolean>(false);
  const [showLadderModal, setShowLadderModal] = useState<boolean>(false);
  const [showDossierModal, setShowDossierModal] = useState<boolean>(false);
  const [witnessTitle, setWitnessTitle] = useState<string>('');
  const [witnessObservation, setWitnessObservation] = useState<string>('');
  const [witnessMedia, setWitnessMedia] = useState<MediaItem[]>([]);
  const [witnessRole, setWitnessRole] = useState<string>(
    (post?.country || user?.country || 'UG').toUpperCase() === 'UG'
      ? 'Bodaboda Rider / Stage Scout'
      : 'Road Scout / Commercial Rider'
  );
  const [witnessAnon, setWitnessAnon] = useState<boolean>(false);
  const [expandedModalReports, setExpandedModalReports] = useState<Record<string, boolean>>({});
  const [copiedDossierDigest, setCopiedDossierDigest] = useState<boolean>(false);

  // 72-Hour Citizen Ratification Loop inline states
  const [showRatifyInline, setShowRatifyInline] = useState<boolean>(false);
  const [ratifyNotes, setRatifyNotes] = useState<string>('');
  const [showDisputeInline, setShowDisputeInline] = useState<boolean>(false);
  const [disputeNotes, setDisputeNotes] = useState<string>('');

  // Swipe detection refs for touch ergonomics
  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);

  if (!post) return null;

  const isBookmarked = (bookmarks || []).includes(post.id);
  const d = getDept(post.country, post.dept);
  const sla = slaStatus(post);
  const cat = catByID(post.category);
  const grassroots = getPostGrassroots(post.country, post);
  const isCorrupt = post.category === 'corruption';
  const isPraise = post.category === 'praise';
  const isConsumer = post.lane === 'consumer';

  const isUserSupported = user ? !!supportsMap[user.id]?.[post.id] : false;
  const isUserDownvoted = user ? !!downvotesMap[user.id]?.[post.id] : false;

  const totalVotes = (post.upvotes || 0) + (post.downvotes || 0);
  const compiledCount = getDossierCompiledCount(post);
  const isMasterDossier = Boolean(post.is_master_dossier || compiledCount > 1);
  const rankedDossierSubmissions = isMasterDossier ? getRankedDossierSubmissions(post) : [];
  const topRankedSubmission = rankedDossierSubmissions[0] || null;

  const hrsElapsed = Math.max(1, (Date.now() - new Date(post.created_at).getTime()) / 3600000);
  const slaLimit = d.sla || 48;
  const hoursLeft = Math.max(0, slaLimit - hrsElapsed);
  const currentTier = post.escalation_tier || (hrsElapsed > 144 ? 'tier4_ministry' : hrsElapsed > 96 ? 'tier3_district_cao' : hrsElapsed > 48 ? 'tier2_subcounty' : 'tier1_parish');

  const postCountryCode = (post.country || user?.country || 'UG').toUpperCase();
  const postGov = getCountryGovernanceSchema(postCountryCode);
  const transitSpec = getCountryTransitSpecs(postCountryCode);
  const isPostUg = postCountryCode === 'UG';
  const isBusinessPost = isConsumer || !isGovEnabled(postCountryCode as any);

  const statutoryTiers = isBusinessPost
    ? [
        { id: 'tier1_parish', level: 1, title: 'Branch / Front Desk Care', officer: 'Front Desk Agent · 0h – 12h', window: '0h – 12h' },
        { id: 'tier2_subcounty', level: 2, title: 'Branch / Store Manager', officer: 'Shift Supervisor / Store Manager · 12h – 24h', window: '12h – 24h' },
        { id: 'tier3_district_cao', level: 3, title: 'Regional Head / Customer Experience HQ', officer: 'Head of Customer Care · 24h – 48h', window: '24h – 48h' },
        { id: 'tier4_ministry', level: 4, title: 'Industry Ombudsman / Consumer Protection', officer: 'Consumer Rights Council / Regulator', window: '48h+ Unresolved' },
      ]
    : isPostUg
    ? [
        { id: 'tier1_parish', level: 1, title: 'Parish Chief & Ward Committee', officer: 'Parish Chief / Local CDO', window: '0h – 48h' },
        { id: 'tier2_subcounty', level: 2, title: 'Sub-County Senior Assistant Town Clerk', officer: 'Sub-County Chief / Municipal Town Clerk', window: '48h – 96h' },
        { id: 'tier3_district_cao', level: 3, title: 'District Chief Administrative Officer (CAO)', officer: 'Accounting Officer & LCV Executive', window: '96h – 144h' },
        { id: 'tier4_ministry', level: 4, title: 'Permanent Secretary & Inspectorate (IGG)', officer: 'Permanent Secretary MoLG / Line Ministry', window: '144h+ Statutory Escalation' },
      ]
    : [
        { id: 'tier1_parish', level: 1, title: `${postGov.tier1Label} & ${postGov.tier1CommitteeName}`, officer: postGov.tier1Short, window: '0h – 48h' },
        { id: 'tier2_subcounty', level: 2, title: postGov.tier2Label, officer: postGov.tier2Short, window: '48h – 96h' },
        { id: 'tier3_district_cao', level: 3, title: postGov.tier3Label, officer: `${postGov.tier3Short} & Local Executive`, window: '96h – 144h' },
        { id: 'tier4_ministry', level: 4, title: `${postGov.superadminTitle} & ${postGov.ombudsman.shortName}`, officer: `${postGov.superadminMinistryShort} / ${postGov.ombudsman.shortName}`, window: '144h+ Statutory Escalation' },
      ];

  // Sovereign 3-Signal Classification:
  // Red: Issue / Whistleblower / Pending / Overdue
  // Green: Resolved / Commended / Praise
  // Amber: Investigating / Budget Allocated / In Progress
  const isRed = (isCorrupt || post.status === 'pending' || post.status === 'overdue' || post.escalated) && !isPraise;
  const isGreen = post.status === 'resolved' || post.citizen_satisfied === true || isPraise;
  const isAmber = !isRed && !isGreen;

  // 72-Hour Citizen Ratification Countdown for resolved dockets
  const ratifyTimeRemaining = (() => {
    if (post.status !== 'resolved' || post.citizen_dispute_status === 'confirmed_by_community') return null;
    const resolvedTime = post.resolved_at
      ? new Date(post.resolved_at).getTime()
      : new Date(post.created_at).getTime() + 24 * 3600000;
    const windowEnd = resolvedTime + 72 * 3600000;
    const diff = Math.max(0, Math.floor((windowEnd - Date.now()) / 1000));
    const totalSecs = diff > 0 ? diff : 47 * 3600 + 28 * 60;
    const h = Math.floor(totalSecs / 3600);
    const m = Math.floor((totalSecs % 3600) / 60);
    return `${h}h ${m}m`;
  })();

  const handleShareWhatsApp = (e: React.MouseEvent) => {
    e.stopPropagation();
    const docketRef = `#${post.id.slice(0, 6).toUpperCase()}`;
    const trackUrl = `${window.location.origin}${window.location.pathname}#track-${post.id}`;
    const deskName = d?.name || (isBusinessPost ? 'Service Desk' : 'Civic Desk');
    const statusLabel = (post.gov_status || post.status).toUpperCase();
    const docketBanner = isBusinessPost ? 'CIVICDUTY SERVICE DOCKET' : 'CIVICDUTY STATUTORY DOCKET';
    const text = `📢 *${docketBanner} ${docketRef}*\n\n` +
      `*Title:* ${post.title}\n` +
      `*${isBusinessPost ? 'Business / Service' : 'Authority / Desk'}:* ${deskName}\n` +
      `*Location:* ${post.parish || 'National'}, ${post.district || ''}\n` +
      `*Status:* [${statusLabel}]\n\n` +
      `Track live response SLA & customer verification here:\n👉 ${trackUrl}`;
    window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`, '_blank');
  };

  // Format dateline relative or short
  const formatTimeAgo = (dateStr: string) => {
    try {
      const diffMs = Date.now() - new Date(dateStr).getTime();
      const mins = Math.floor(diffMs / (1000 * 60));
      if (mins < 1) return 'now';
      if (mins < 60) return `${mins}m ago`;
      const hours = Math.floor(mins / 60);
      if (hours < 24) return `${hours}h ago`;
      const days = Math.floor(hours / 24);
      if (days < 30) return `${days}d ago`;
      return new Date(dateStr).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
    } catch {
      return 'recent';
    }
  };

  const timeAgo = formatTimeAgo(post.created_at);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
    onActivateFocus?.(post.id);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || touchStartY.current === null) return;
    const diffX = touchStartX.current - e.changedTouches[0].clientX;
    const diffY = touchStartY.current - e.changedTouches[0].clientY;
    touchStartX.current = null;
    touchStartY.current = null;

    // Horizontal swipe threshold: 50px
    if (Math.abs(diffX) > 50 && Math.abs(diffX) > Math.abs(diffY)) {
      if (diffX > 0 && onNextPost) {
        onNextPost();
      } else if (diffX < 0 && onPrevPost) {
        onPrevPost();
      }
    }
  };

  React.useEffect(() => {
    if (!showTranslation || !post) return;
    const raw = stripDecorativeEmojis(post.voice_note?.transcript || post.body);
    if (!raw.trim()) return;
    const cacheKey = `${selectedTargetLang}_${raw.slice(0, 64)}`;
    if (postTranslationsCache[cacheKey]) {
      setPostTranslationError(null);
      return;
    }
    let mounted = true;
    import('../services/translationCacheService')
      .then(({ getCachedTranslation, setCachedTranslation }) => {
        if (!mounted) return;
        const stored = getCachedTranslation(selectedTargetLang, raw);
        if (stored) {
          setPostTranslationsCache((prev) => ({ ...prev, [cacheKey]: stored }));
          setPostTranslationError(null);
          return;
        }
        setIsPostTranslating(true);
        setPostTranslationError(null);
        fetch('/api/translate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: raw, targetLang: selectedTargetLang }),
        })
          .then(async (res) => {
            const data = await res.json();
            if (!res.ok || !data?.translatedText) {
              throw new Error(data?.error || 'Translation unavailable');
            }
            setCachedTranslation(selectedTargetLang, raw, data.translatedText);
            if (mounted) {
              setPostTranslationsCache((prev) => ({ ...prev, [cacheKey]: data.translatedText }));
            }
          })
          .catch((err: any) => {
            if (mounted) {
              setPostTranslationError(err?.message || 'Unable to translate right now.');
            }
          })
          .finally(() => {
            if (mounted) setIsPostTranslating(false);
          });
      })
      .catch(() => {
        if (mounted) setIsPostTranslating(false);
      });
    return () => {
      mounted = false;
    };
  }, [showTranslation, selectedTargetLang, post?.id, post?.body, post?.voice_note?.transcript]);

  const getTranslatedBody = (targetLang: LanguageCode) => {
    const raw = stripDecorativeEmojis(post.voice_note?.transcript || post.body);
    const cacheKey = `${targetLang}_${raw.slice(0, 64)}`;
    if (postTranslationsCache[cacheKey]) {
      return postTranslationsCache[cacheKey];
    }
    if (isPostTranslating) {
      const targetObj = ALL_LANGUAGES.find((l) => l.code === targetLang);
      return `Translating into ${targetObj?.label || targetLang}...`;
    }
    if (postTranslationError) {
      return `${postTranslationError} — Original: "${raw}"`;
    }
    return raw;
  };

  return (
    <article
      data-post-card-id={post.id}
      onMouseEnter={() => onActivateFocus?.(post.id)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onFocus={() => onActivateFocus?.(post.id)}
      className={`rounded-xl border transition-all duration-200 mb-3.5 shadow-2xs hover:shadow-sm scroll-mt-16 ${
        isFocused
          ? 'bg-white dark:bg-[#161a22] border-emerald-500/70 dark:border-emerald-500/60 ring-2 ring-emerald-500/15'
          : 'bg-white dark:bg-[#161a22] border-[#e3e6ea] dark:border-[#262b36] hover:border-slate-300 dark:hover:border-slate-600'
      }`}
    >
      {/* 1. TOP DEPARTMENT WALL BANNER (Department Page / Section Aesthetic) */}
      <div className="px-4 py-2.5 sm:px-5 sm:py-3 bg-[#f8f9fa] dark:bg-[#0e1116] border-b border-[#e3e6ea] dark:border-[#262b36] rounded-t-xl flex flex-wrap items-start sm:items-center justify-between gap-2">
        {/* Left: Department Icon & Identity */}
        <div className="flex items-start sm:items-center gap-2.5 min-w-0 flex-1">
          <div className="w-8 h-8 rounded-lg bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] flex items-center justify-center shrink-0 shadow-2xs mt-0.5 sm:mt-0">
            <DeptIcon dept={d} size={15} className="text-slate-800 dark:text-slate-200" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="font-bold text-xs sm:text-sm text-slate-900 dark:text-slate-100 leading-snug">
                {d.name}
              </span>
              <span className="text-[10px] font-mono font-semibold px-1.5 py-0.2 rounded bg-slate-200/70 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                @{d.id.toLowerCase()}
              </span>
            </div>
            <div className="text-[10.5px] font-mono text-slate-500 dark:text-slate-400 leading-snug">
              {d.lane === 'consumer' ? `${d.sla || 24}h Target` : `${d.sla || 48}h Response Target`} · {d.location || `${post.country} District`}
            </div>
          </div>
        </div>

        {/* Right: Traffic Signal Bulbs, Status Badge & Aligned Actions Menu */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {post.is_test_post && !post.is_demo && (
            <span
              className="hidden xs:inline-block px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 border border-[#e3e6ea] dark:border-[#262b36] text-[9.5px] font-mono font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300"
              title="Sample post during beta — removed when live"
            >
              TEST POST
            </span>
          )}
          <div
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-mono font-bold shadow-2xs ${
              isGreen
                ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/30'
                : isAmber
                ? 'bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/30'
                : 'bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/30'
            }`}
          >
            <div className="flex items-center gap-1">
              <SignalGlyphRed active={isRed} className="w-3 h-3" />
              <SignalGlyphAmber active={isAmber} className="w-3 h-3" />
              <SignalGlyphGreen active={isGreen} className="w-3 h-3" />
            </div>
            <span className="uppercase text-[10px] tracking-wider font-mono">
              {isPraise ? 'Praised' : post.status === 'resolved' ? 'Fixed' : isAmber ? 'In Progress' : 'Needs Action'}
            </span>
          </div>

          {/* More Menu — Mobile Safe Bottom Sheet + Aligned Desktop Popover */}
          <div className="relative">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setMenuOpen(!menuOpen);
              }}
              aria-expanded={menuOpen}
              aria-label="Open docket tools and escalation menu"
              className="min-h-[34px] min-w-[34px] p-1.5 rounded-lg text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-800 flex items-center justify-center transition cursor-pointer"
              title="Docket tools & escalation"
            >
              <MoreHorizontal size={16} />
            </button>

            {menuOpen && (
              <>
                <div
                  className="fixed inset-0 z-40 bg-slate-950/35 sm:bg-transparent"
                  onClick={(e) => {
                    e.stopPropagation();
                    setMenuOpen(false);
                  }}
                />
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="fixed inset-x-3 bottom-20 sm:inset-x-auto sm:bottom-auto sm:absolute sm:right-0 sm:top-full sm:mt-1.5 sm:w-64 rounded-2xl bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] shadow-2xl z-50 py-2 text-xs animate-fade-in"
                >
                  <div className="px-3.5 py-1.5 flex items-center justify-between border-b border-slate-100 dark:border-slate-800/70 sm:hidden">
                    <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Post Options
                    </span>
                    <button
                      type="button"
                      onClick={() => setMenuOpen(false)}
                      className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                    >
                      <X size={14} />
                    </button>
                  </div>

                  <div className="px-3.5 pt-2 pb-1 text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider">
                    Progress &amp; Witnesses
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setShowStepperModal(true);
                      setMenuOpen(false);
                    }}
                    className="w-full text-left px-3.5 py-2 flex items-center gap-3 hover:bg-slate-50 dark:hover:bg-[#1e232d] text-slate-800 dark:text-slate-200 cursor-pointer"
                  >
                    <ShieldCheck size={15} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <span className="font-medium">Progress Timeline</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowLadderModal(true);
                      setMenuOpen(false);
                    }}
                    className="w-full text-left px-3.5 py-2 flex items-center gap-3 hover:bg-slate-50 dark:hover:bg-[#1e232d] text-slate-800 dark:text-slate-200 cursor-pointer"
                  >
                    <Clock size={15} className="text-amber-500 shrink-0" />
                    <span className="font-medium">Who Handles This</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowDossierModal(true);
                      setMenuOpen(false);
                    }}
                    className="w-full text-left px-3.5 py-2 flex items-center gap-3 hover:bg-slate-50 dark:hover:bg-[#1e232d] text-slate-800 dark:text-slate-200 cursor-pointer"
                  >
                    <Layers size={15} className="text-indigo-600 dark:text-indigo-400 shrink-0" />
                    <span className="font-medium">Witness Reports ({compiledCount})</span>
                  </button>

                  <div className="my-1.5 border-t border-slate-100 dark:border-slate-800" />

                  <div className="px-3.5 pt-1 pb-1 text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider">
                    Share &amp; Actions
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSocialModalTab('quote');
                      setSocialModalPost(post);
                      setMenuOpen(false);
                    }}
                    className="w-full text-left px-3.5 py-2 flex items-center gap-3 hover:bg-slate-50 dark:hover:bg-[#1e232d] text-slate-800 dark:text-slate-200 cursor-pointer"
                  >
                    <Repeat2 size={15} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <span className="font-medium">Quote Post</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSocialModalTab('note');
                      setSocialModalPost(post);
                      setMenuOpen(false);
                    }}
                    className="w-full text-left px-3.5 py-2 flex items-center gap-3 hover:bg-slate-50 dark:hover:bg-[#1e232d] text-slate-800 dark:text-slate-200 cursor-pointer"
                  >
                    <FileCheck2 size={15} className="text-amber-500 shrink-0" />
                    <span className="font-medium">Add Context Note</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowQr(true);
                      setMenuOpen(false);
                    }}
                    className="w-full text-left px-3.5 py-2 flex items-center gap-3 hover:bg-slate-50 dark:hover:bg-[#1e232d] text-slate-800 dark:text-slate-200 cursor-pointer"
                  >
                    <QrCode size={15} className="text-slate-500 dark:text-slate-400 shrink-0" />
                    <span className="font-medium">QR Code</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      toggleBookmark(post.id);
                      setMenuOpen(false);
                    }}
                    className="w-full text-left px-3.5 py-2 flex items-center gap-3 hover:bg-slate-50 dark:hover:bg-[#1e232d] text-slate-800 dark:text-slate-200 cursor-pointer"
                  >
                    <Bookmark size={15} className={`shrink-0 ${isBookmarked ? 'fill-amber-500 text-amber-500' : 'text-slate-500 dark:text-slate-400'}`} />
                    <span className="font-medium">{isBookmarked ? 'Remove Saved' : 'Save Post'}</span>
                  </button>

                  <div className="my-1.5 border-t border-slate-100 dark:border-slate-800" />

                  <button
                    type="button"
                    onClick={() => {
                      deletePost(post.id);
                      setMenuOpen(false);
                    }}
                    className="w-full text-left px-3.5 py-2 flex items-center gap-3 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-rose-600 dark:text-rose-400 cursor-pointer"
                  >
                    <Trash2 size={15} className="shrink-0" />
                    <span className="font-medium">Delete Post</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* 2. CARD BODY & CONTENT CONTAINER */}
      <div className="p-4 sm:p-5 space-y-3">
        {/* Submitter & Grassroots Hierarchy Row */}
        <div className="flex items-center justify-between gap-2 flex-wrap border-b border-slate-100 dark:border-slate-800/60 pb-2.5">
          {/* Submitter Avatar & Identity */}
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                if (!post.anonymous) {
                  setPublicProfileCitizen({
                    name: post.citizen_name,
                    profession: post.author_profession || `${post.citizen_rank || 'Verified'} Watchdog`,
                    country: post.country,
                  });
                }
              }}
              className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-xs shadow-2xs select-none hover:scale-105 transition cursor-pointer"
            >
              {post.anonymous ? (
                <Lock size={13} />
              ) : post.author_profession?.toLowerCase().includes('boda') ? (
                <Bike size={14} />
              ) : (
                (post.citizen_name || 'CD').slice(0, 2).toUpperCase()
              )}
            </button>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-xs text-slate-900 dark:text-slate-100">
                  {post.anonymous ? 'Protected Citizen' : post.citizen_name}
                </span>
                {!post.anonymous && (
                  <CheckCircle2 size={13} className="text-emerald-600 dark:text-emerald-400 fill-emerald-500/20" />
                )}
                <span className="text-[11px] text-slate-400">·</span>
                <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">{timeAgo}</span>
              </div>
              <div className="text-[10px] font-mono text-slate-500 dark:text-slate-400 flex items-center gap-1.5 flex-wrap">
                <span>{post.author_profession || post.citizen_rank || 'Verified Resident'}</span>
                {!post.anonymous && post.frontline_scout?.workstation_name && (() => {
                  const activeCheck = isAuthorActiveInWorkstation({
                    stageId: post.frontline_scout?.stage_id,
                    workstationName: post.frontline_scout?.workstation_name,
                    scoutId: post.citizen_id,
                    scoutName: post.citizen_name,
                    stages: stagesSnapshot,
                  });
                  if (!activeCheck.active || !activeCheck.stage) return null;
                  const st = activeCheck.stage;
                  return (
                    <>
                      <span aria-hidden="true">·</span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          try {
                            sessionStorage.setItem('cd_open_community_pool', 'scout_bounty_vault');
                            sessionStorage.setItem('cd_focus_stage_id', st.id);
                          } catch {}
                          setPerkTab('community_pools');
                          go('perks');
                        }}
                        className="text-emerald-700 dark:text-emerald-400 font-semibold hover:underline cursor-pointer inline-flex items-center gap-1"
                        title="Open public Frontline Workstation roster"
                      >
                        <Users size={10} />
                        <span>
                          {st.name} ({st.isCertified ? 'Certified' : `${st.scoutCount}/${st.thresholdRequired}`})
                        </span>
                      </button>
                    </>
                  );
                })()}
              </div>
            </div>
          </div>

          {/* Grassroots Location Dateline: Parish · Subcounty · District */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setSearchQuery(grassroots.parish);
              setFeedTab('near_me');
              toast(`Filtering to Parish: ${grassroots.parish}`, 'emerald');
            }}
            className="inline-flex flex-wrap items-center gap-x-1 gap-y-0.5 text-left text-[10px] font-mono text-slate-500 dark:text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors cursor-pointer"
            title="Click to view all dispatches in this locality"
          >
            <MapPin size={10} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span className="font-semibold text-slate-800 dark:text-slate-200">
              {grassroots.parish}
            </span>
            <span className="text-slate-400">·</span>
            <span>
              {grassroots.subcounty}
            </span>
            <span className="text-slate-400">·</span>
            <span>
              {grassroots.district}
            </span>
          </button>
        </div>

        {/* Slim Contextual Info Link only when multi-witness reports exist */}
        {compiledCount > 1 && (
          <div className="flex items-center gap-3 text-[11px] font-medium text-slate-500 dark:text-slate-400">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setShowDossierModal(true);
              }}
              className="inline-flex items-center gap-1 text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer font-semibold"
            >
              <Layers size={12} />
              <span>{compiledCount} Witness Reports combined · View</span>
            </button>
          </div>
        )}

        {/* Title + Consumer Rating & Verified Visit Strip */}
        {(post.title || (typeof post.rating === 'number' && post.rating >= 1)) && (
          <div className="space-y-1.5">
            {post.title && (
              <h3
                onClick={() => {
                  setActivePost(post);
                  go('post_detail');
                }}
                className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100 leading-snug hover:text-emerald-600 dark:hover:text-emerald-400 transition cursor-pointer"
              >
                {stripDecorativeEmojis(post.title)}
              </h3>
            )}
            {(typeof post.rating === 'number' && post.rating >= 1 || (post.visit_proof && post.visit_proof !== 'none')) && (
              <div className="flex items-center gap-2 flex-wrap text-[11px] font-mono text-slate-600 dark:text-slate-300">
                {typeof post.rating === 'number' && post.rating >= 1 && (
                  <span className="inline-flex items-center gap-1 font-semibold text-amber-600 dark:text-amber-400 tabular-nums">
                    <span className="inline-flex items-center gap-0.5" aria-label={`${post.rating} out of 5 stars`}>
                      {[1, 2, 3, 4, 5].map((starVal) => (
                        <Star
                          key={starVal}
                          size={12}
                          className={
                            starVal <= Math.round(post.rating || 0)
                              ? 'text-amber-500 fill-amber-500'
                              : 'text-slate-300 dark:text-slate-600'
                          }
                        />
                      ))}
                    </span>
                    <span className="ml-0.5">{Number(post.rating).toFixed(1)}</span>
                  </span>
                )}
                {post.visit_proof && post.visit_proof !== 'none' && (
                  <>
                    {typeof post.rating === 'number' && post.rating >= 1 && (
                      <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">·</span>
                    )}
                    <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-medium">
                      <CheckCircle2 size={11} className="shrink-0" />
                      <span>
                        {post.visit_proof === 'verified_receipt'
                          ? `Verified Receipt${post.receipt_ref ? ` #${post.receipt_ref}` : ''}`
                          : 'Verified In-Person Visit'}
                      </span>
                    </span>
                  </>
                )}
              </div>
            )}
          </div>
        )}

        {/* Dynamic Community-Elected #1 Witness Lead Callout when a witness submission overtakes Lead */}
        {isMasterDossier && topRankedSubmission && !topRankedSubmission.isLead && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setShowDossierModal(true);
            }}
            className="w-full text-left px-3 py-2 rounded-xl bg-emerald-500/8 dark:bg-emerald-500/12 border border-emerald-500/25 hover:border-emerald-500/50 transition-colors flex flex-wrap items-center justify-between gap-2 cursor-pointer"
          >
            <div className="min-w-0 flex items-start sm:items-center gap-2 text-xs flex-1">
              <Heart size={13} className="text-rose-500 fill-current shrink-0 mt-0.5 sm:mt-0" />
              <span className="font-semibold text-slate-900 dark:text-white leading-snug">
                Top-Liked Angle ({topRankedSubmission.likes}): {topRankedSubmission.title}
              </span>
            </div>
            <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 shrink-0">
              View Witnesses
            </span>
          </button>
        )}

        {/* Post Body (With RichCivicText and Multi-Language Translation Dropdown) */}
        <div className="text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed font-sans space-y-2">
          {showTranslation ? (
            <div className="p-2.5 rounded-xl bg-emerald-50/40 dark:bg-emerald-950/20 border border-emerald-200/50 dark:border-emerald-800/40 text-xs text-slate-800 dark:text-slate-200 space-y-1.5 animate-fade-in">
              <div className="flex items-center justify-between text-[9px] font-mono text-emerald-800 dark:text-emerald-300">
                <div className="flex items-center gap-1">
                  <Globe size={11} className="text-emerald-600 dark:text-emerald-400" />
                  <span>Translated to {ALL_LANGUAGES.find((l) => l.code === selectedTargetLang)?.label}</span>
                </div>
                <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                  <SearchableSelect
                    value={selectedTargetLang}
                    onChange={(val) => setSelectedTargetLang(val as LanguageCode)}
                    ariaLabel="Target Translation Language"
                    placeholder="Language..."
                    searchPlaceholder="Search language..."
                    options={ALL_LANGUAGES.map((lang) => ({
                      value: lang.code,
                      label: `${lang.code} · ${lang.label}`,
                    }))}
                    className="w-28 shrink-0"
                    triggerClassName="px-2 py-0.5 text-[9.5px] font-mono bg-white/80 dark:bg-[#111c18]"
                  />
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setShowTranslation(false);
                    }}
                    className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:underline cursor-pointer"
                  >
                    Original
                  </button>
                </div>
              </div>
              <p className="italic leading-relaxed">{getTranslatedBody(selectedTargetLang)}</p>
            </div>
          ) : (
            <RichCivicText
              text={stripDecorativeEmojis(post.body)}
              onHashtagClick={(tag) => {
                setActiveHashtagFilter(tag);
                toast(`Filtering posts by ${tag}`, 'emerald');
              }}
              onMentionClick={(mention) => {
                setPublicProfileCitizen({
                  name: mention,
                  profession: 'Mentioned Community Member / Office',
                  country: post.country,
                });
              }}
            />
          )}

          {/* Ultra-Minimal Inline Translation Trigger */}
          {!showTranslation && (
            <div className="pt-0.5 flex items-center">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setShowTranslation(true);
                }}
                className="inline-flex items-center gap-1 text-[9px] font-mono text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors cursor-pointer select-none"
              >
                <Globe size={11} className="text-emerald-600 dark:text-emerald-400" />
                <span>Translate</span>
              </button>
            </div>
          )}
        </div>

        {/* Quoted Post */}
        {post.quote_of && (
          <div
            onClick={(e) => {
              e.stopPropagation();
              toast(`Quoted Post #${post.quote_of?.id.slice(-6).toUpperCase()}`, 'emerald');
            }}
            className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1 hover:border-slate-400 transition cursor-pointer"
          >
            <div className="flex items-center gap-1.5 text-[10px] font-mono text-emerald-700 dark:text-emerald-400 font-bold">
              <Repeat2 size={12} />
              <span>Quoted Post · {post.quote_of.dept_name} · {post.quote_of.citizen_name}</span>
            </div>
            <div className="text-xs font-bold text-slate-900 dark:text-white leading-snug">{post.quote_of.title}</div>
            <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed break-words">{post.quote_of.snippet}</p>
          </div>
        )}

        {/* Before & After Interactive Photo Proof Preview */}
        {post.before_after && (
          <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800">
            <BeforeAfterSlider
              beforeUrl={post.before_after.before_url}
              afterUrl={post.before_after.after_url}
              beforeLabel={post.before_after.before_label || 'Reported'}
              afterLabel={post.before_after.after_label || 'Resolved'}
              turnaroundTime={post.before_after.turnaround_hrs || '3h 40m'}
              gpsCoords={post.gps}
              gpsVerified={post.before_after.gps_verified ?? true}
              verifiedBy={post.before_after.verified_by || d.name}
              cryptoSeal={post.crypto_seal_hash}
              compact={true}
              defaultMode="toggle"
            />
          </div>
        )}

        {/* Media Attachments & Voice Note Player (Deduplicated so Before/After photos are not repeated) */}
        {(() => {
          const filteredMedia = (post.media || []).filter((m) => {
            if (!post.before_after) return true;
            const bUrl = post.before_after.before_url;
            const aUrl = post.before_after.after_url;
            if (bUrl && (m.url === bUrl || (m.url && bUrl.endsWith(m.url)))) return false;
            if (aUrl && (m.url === aUrl || (m.url && aUrl.endsWith(m.url)))) return false;
            if (aUrl?.includes('pipe_repaired') && m.url?.includes('pipe_repaired')) return false;
            if (bUrl?.includes('water_main') && m.url?.includes('water_main')) return false;
            return true;
          });

          if (filteredMedia.length === 0 && !post.voice_note) return null;

          return (
            <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800">
              <MediaCard
                media={filteredMedia}
                postId={post.id}
                countryCode={post.country}
                voiceNote={post.voice_note}
                onToast={(msg) => toast(msg)}
              />
            </div>
          );
        })()}

        {/* Civic Poll */}
        {post.poll && (
          <div
            onClick={(e) => e.stopPropagation()}
            className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2"
          >
            <div className="flex items-center justify-between text-[10px] font-mono font-bold text-emerald-700 dark:text-emerald-400 uppercase">
              <span className="flex items-center gap-1">
                <BarChart3 size={13} />
                <span>Public Civic Poll · {post.poll.total_votes.toLocaleString()} Votes</span>
              </span>
              {post.poll.ends_at && <span>{post.poll.ends_at}</span>}
            </div>
            <div className="text-xs font-bold text-slate-900 dark:text-white">{post.poll.question}</div>
            <div className="space-y-1.5">
              {post.poll.options.map((opt) => {
                const pct = post.poll && post.poll.total_votes > 0 ? Math.round((opt.votes / post.poll.total_votes) * 100) : 0;
                const isSelected = post.poll?.voted_option_id === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => voteCivicPoll(post.id, opt.id)}
                    className={`w-full text-left relative overflow-hidden rounded-xl border p-2.5 transition cursor-pointer ${
                      isSelected
                        ? 'border-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/40'
                        : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 hover:border-emerald-400'
                    }`}
                  >
                    <div className="absolute inset-y-0 left-0 bg-emerald-500/15 dark:bg-emerald-500/20" style={{ width: `${pct}%` }} />
                    <div className="relative flex items-center justify-between text-xs font-bold">
                      <span className="flex items-center gap-1.5">
                        <span>{opt.label}</span>
                        {isSelected && <CheckCircle2 size={13} className="text-emerald-600 dark:text-emerald-400" />}
                      </span>
                      <span className="font-mono text-[10px] text-emerald-700 dark:text-emerald-400 font-bold">
                        {pct}% ({opt.votes})
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* 2.5 BE HEARD · CONFIRM THIS FIX (72H WINDOW) */}
        {post.status === 'resolved' && (
          <div
            onClick={(e) => e.stopPropagation()}
            className="p-3.5 sm:p-4 rounded-xl bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] space-y-3 animate-fade-in"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-7 h-7 rounded-lg bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                  <CheckCheck size={15} />
                </div>
                <div className="min-w-0">
                  <div className="text-[13px] font-semibold text-slate-900 dark:text-white leading-tight flex items-center gap-1.5 flex-wrap">
                    <span>{t('confirmFixTitle')}</span>
                    <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500">· {t('citizenBeHeard')}</span>
                  </div>
                </div>
              </div>
              {ratifyTimeRemaining && (
                <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400 inline-flex items-center gap-1 shrink-0 tabular-nums pt-0.5">
                  <Clock size={12} className="text-amber-600 dark:text-amber-400 shrink-0" />
                  <span>{ratifyTimeRemaining} left</span>
                </div>
              )}
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {t('confirmFixDesc')}
            </p>

            {post.citizen_dispute_status === 'confirmed_by_community' ? (
              <div className="px-3 py-2.5 rounded-lg bg-[#f8f9fa] dark:bg-[#0e1116] border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-xs font-medium flex items-center gap-2">
                <CheckCircle2 size={14} className="shrink-0" />
                <span>Confirmed by residents: Fix verified on the ground.</span>
              </div>
            ) : post.citizen_dispute_status === 'disputed_with_counter_evidence' ? (
              <div className="px-3 py-2.5 rounded-lg bg-[#f8f9fa] dark:bg-[#0e1116] border border-rose-500/30 text-rose-700 dark:text-rose-300 text-xs font-medium flex items-center gap-2">
                <AlertTriangle size={14} className="shrink-0" />
                <span>Re-opened by residents: Escalated to higher supervisors.</span>
              </div>
            ) : (
              <div className="space-y-2.5">
                {user && ['node_admin', 'spokesperson', 'read_only', 'platform_admin'].includes(user.role) ? (
                  <div className="px-3 py-2 rounded-lg bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] text-xs text-slate-600 dark:text-slate-400">
                    Waiting for local residents to confirm this fix within the 72-hour window.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 min-[420px]:grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setShowDisputeInline(false);
                        setShowRatifyInline(!showRatifyInline);
                      }}
                      className="min-h-[40px] px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer"
                    >
                      <CheckCircle2 size={14} />
                      <span>{t('yesFixed')} (+25 pts)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowRatifyInline(false);
                        setShowDisputeInline(!showDisputeInline);
                      }}
                      className="min-h-[40px] px-3.5 py-2 rounded-lg bg-[#f8f9fa] dark:bg-[#0e1116] hover:bg-rose-50 dark:hover:bg-rose-950/30 border border-[#e3e6ea] dark:border-[#262b36] hover:border-rose-300 dark:hover:border-rose-800 text-rose-700 dark:text-rose-300 text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer"
                    >
                      <AlertTriangle size={14} />
                      <span>{t('notFixedReopen')}</span>
                    </button>
                  </div>
                )}

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#e3e6ea] dark:border-[#262b36] text-[11px] text-slate-500 dark:text-slate-400">
                  <span>72-hour verification window</span>
                  <button
                    type="button"
                    onClick={handleShareWhatsApp}
                    className="font-medium text-emerald-700 dark:text-emerald-400 hover:underline inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                    title="Ask neighbors on WhatsApp to check this fix"
                  >
                    <MessageCircle size={12} />
                    <span>Ask neighbors on WhatsApp</span>
                  </button>
                </div>

                {/* Inline Confirm Fix Form */}
                {showRatifyInline && (
                  <div className="p-3 rounded-lg bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] space-y-2.5 animate-fade-in text-xs">
                    <div className="font-medium text-slate-900 dark:text-white">
                      Confirm the work was completed properly:
                    </div>
                    <input
                      type="text"
                      value={ratifyNotes}
                      onChange={(e) => setRatifyNotes(e.target.value)}
                      placeholder="e.g. Checked in person: road repaired / water running..."
                      className="w-full px-3 py-2 rounded-lg border border-[#e3e6ea] dark:border-[#262b36] bg-white dark:bg-[#161a22] text-xs text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
                    />
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setShowRatifyInline(false)}
                        className="px-3 py-1.5 rounded-lg border border-[#e3e6ea] dark:border-[#262b36] bg-white dark:bg-[#161a22] text-slate-600 dark:text-slate-300 text-xs font-medium cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          ratifyResolution(post.id, ratifyNotes || 'Confirmed fixed on the ground by resident.');
                          setShowRatifyInline(false);
                        }}
                        className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs cursor-pointer"
                      >
                        Confirm Fix (+25 pts)
                      </button>
                    </div>
                  </div>
                )}

                {/* Inline Re-open Form */}
                {showDisputeInline && (
                  <div className="p-3 rounded-lg bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] space-y-2.5 animate-fade-in text-xs">
                    <div className="font-medium text-slate-900 dark:text-white">
                      What is still broken or incomplete?
                    </div>
                    <textarea
                      rows={2}
                      value={disputeNotes}
                      onChange={(e) => setDisputeNotes(e.target.value)}
                      placeholder="Describe what is still wrong (e.g. Only filled with loose gravel, already washed out)..."
                      className="w-full px-3 py-2 rounded-lg border border-[#e3e6ea] dark:border-[#262b36] bg-white dark:bg-[#161a22] text-xs text-slate-900 dark:text-white focus:outline-none focus:border-rose-500"
                    />
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setShowDisputeInline(false)}
                        className="px-3 py-1.5 rounded-lg border border-[#e3e6ea] dark:border-[#262b36] bg-white dark:bg-[#161a22] text-slate-600 dark:text-slate-300 text-xs font-medium cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (!disputeNotes.trim()) {
                            toast('Please tell us what is still wrong', 'amber');
                            return;
                          }
                          disputeResolution(post.id, disputeNotes);
                          setShowDisputeInline(false);
                        }}
                        className="px-3.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-semibold text-xs cursor-pointer"
                      >
                        Submit &amp; Re-open
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* 3. REACTION BAR */}
      <div className="px-4 py-3 sm:px-5 bg-[#f8f9fa] dark:bg-[#0e1116] border-t border-[#e3e6ea] dark:border-[#262b36] rounded-b-xl flex items-center justify-between gap-1.5 sm:gap-2 flex-wrap">
        <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap flex-1">
          {/* Support / Confirm Button */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              upvotePost(post.id);
            }}
            className={`px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-lg text-xs font-sans font-semibold flex items-center gap-1.5 transition-all cursor-pointer shadow-2xs ${
              isUserSupported
                ? 'bg-emerald-600 text-white shadow-emerald-600/30 ring-1 ring-emerald-500 active:scale-95'
                : 'bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] text-slate-700 dark:text-slate-200 hover:border-emerald-500 hover:text-emerald-600'
            }`}
            title="Support or confirm this post"
          >
            <ArrowUp size={14} className={isUserSupported ? 'stroke-[3]' : ''} />
            <span>{t('supportBtn')}</span>
            <span className={`px-1.5 py-0.2 rounded text-[11px] font-mono tabular-nums ${
              isUserSupported ? 'bg-black/20 text-white' : 'bg-slate-100 dark:bg-[#0e1116] text-slate-600 dark:text-slate-400 border border-[#e3e6ea] dark:border-[#262b36]'
            }`}>
              {post.upvotes || 0}
            </span>
          </button>

          {/* Dispute Button */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              downvotePost(post.id);
            }}
            className={`px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-lg text-xs font-sans font-semibold flex items-center gap-1.5 transition-all cursor-pointer shadow-2xs ${
              isUserDownvoted
                ? 'bg-rose-600 text-white shadow-rose-600/30 ring-1 ring-rose-500 active:scale-95'
                : 'bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] text-slate-700 dark:text-slate-200 hover:border-rose-500 hover:text-rose-600'
            }`}
            title="Flag or disagree with this post"
          >
            <ArrowDown size={14} className={isUserDownvoted ? 'stroke-[3]' : ''} />
            <span>{t('disputeBtn')}</span>
            <span className={`px-1.5 py-0.2 rounded text-[11px] font-mono tabular-nums ${
              isUserDownvoted ? 'bg-black/20 text-white' : 'bg-slate-100 dark:bg-[#0e1116] text-slate-600 dark:text-slate-400 border border-[#e3e6ea] dark:border-[#262b36]'
            }`}>
              {post.downvotes || 0}
            </span>
          </button>

          {/* Comments */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setActivePost(post);
              go('post_detail');
            }}
            className="px-2.5 py-1.5 sm:px-3 sm:py-2 rounded-lg text-xs font-sans font-medium bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] text-slate-700 dark:text-slate-200 hover:border-emerald-500 hover:text-emerald-600 flex items-center gap-1.5 transition cursor-pointer"
            title="View comments and office response"
          >
            <MessageSquare size={14} className="text-emerald-600 dark:text-emerald-400" />
            <span className="hidden sm:inline">{t('commentsBtn')}</span>
            <span className="px-1.5 py-0.2 rounded bg-slate-100 dark:bg-[#0e1116] text-slate-600 dark:text-slate-400 border border-[#e3e6ea] dark:border-[#262b36] text-[11px] font-mono tabular-nums">
              {post.comments?.length || 0}
            </span>
          </button>

          {/* Send Gratitude Reward */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setRewardOpen(true);
            }}
            className="px-2.5 py-1.5 sm:px-3 sm:py-2 rounded-lg text-xs font-sans font-semibold bg-amber-50 dark:bg-amber-950/35 border border-amber-300/80 dark:border-amber-700/60 text-amber-800 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-900/50 flex items-center gap-1.5 transition cursor-pointer shadow-2xs"
            title="Send a thank-you reward to this reporter"
          >
            <Gift size={14} className="text-amber-600 dark:text-amber-400 shrink-0" />
            <span>{t('rewardBtn')}</span>
          </button>

          {/* Bookmark Button */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              toggleBookmark(post.id);
            }}
            className={`p-2 rounded-lg border text-xs transition cursor-pointer ${
              isBookmarked
                ? 'bg-amber-500/10 border-amber-500/40 text-amber-600'
                : 'bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] text-slate-400 hover:text-slate-700'
            }`}
            title={isBookmarked ? 'Saved to bookmarks' : 'Save bookmark'}
          >
            <Bookmark size={14} className={isBookmarked ? 'fill-amber-500' : ''} />
          </button>

          {/* Share / Safety Link Button */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setSocialModalTab('share');
              setSocialModalPost(post);
            }}
            className="p-2 rounded-lg bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition cursor-pointer"
            title="Share dispatch link and docket"
          >
            <Share2 size={14} />
          </button>

          {/* WhatsApp 1-Tap Viral Share Button */}
          <button
            type="button"
            onClick={handleShareWhatsApp}
            className="p-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-600 hover:text-white transition cursor-pointer"
            title="Share Statutory Docket directly to WhatsApp"
          >
            <MessageCircle size={14} />
          </button>
        </div>

        {/* 4. SWIPE TO NEXT POST JUMPER BUTTON */}
        {onNextPost && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onNextPost();
            }}
            className="px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl text-xs font-mono font-bold bg-slate-200/80 hover:bg-emerald-600 dark:bg-slate-800 dark:hover:bg-emerald-600 text-slate-700 hover:text-white dark:text-slate-300 dark:hover:text-white transition-all flex items-center gap-1 cursor-pointer ml-auto shrink-0"
            title="Jump to next civic dispatch"
          >
            <span>{t('nextBtn')}</span>
            <ChevronDown size={14} />
          </button>
        )}
      </div>

      {/* PROGRESS TIMELINE MODAL */}
      {showStepperModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in"
          onClick={() => setShowStepperModal(false)}
        >
          <div
            className="bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] rounded-xl max-w-lg w-full max-h-[90vh] overflow-y-auto shadow-2xl p-4 space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#e3e6ea] dark:border-[#262b36] pb-2.5">
              <div className="flex items-center gap-2">
                <ShieldCheck size={18} className="text-emerald-600 dark:text-emerald-400" />
                <h3 className="text-sm font-bold text-slate-900 dark:text-white font-mono">
                  Progress Timeline
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowStepperModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
              >
                <X size={16} />
              </button>
            </div>
            <TicketAuditTimeline post={post} />
          </div>
        </div>
      )}

      {/* WHO HANDLES THIS MODAL */}
      {showLadderModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in"
          onClick={() => setShowLadderModal(false)}
        >
          <div
            className="bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] rounded-xl max-w-lg w-full max-h-[90vh] overflow-y-auto shadow-2xl p-4 space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#e3e6ea] dark:border-[#262b36] pb-2.5">
              <div className="flex items-center gap-2">
                <Clock size={18} className="text-amber-500" />
                <h3 className="text-sm font-bold text-slate-900 dark:text-white font-mono">
                  {isBusinessPost ? 'Customer Care Escalation Path' : 'Who Handles This (Escalation Steps)'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowLadderModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
              >
                <X size={16} />
              </button>
            </div>

            {/* Response Target Timer */}
            <div className="p-3 rounded-xl bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] space-y-2">
              <div className="flex items-center justify-between text-xs font-mono font-bold">
                <span>{slaLimit}h Response Target</span>
                <span className={hoursLeft <= 0 ? 'text-rose-600' : 'text-emerald-600'}>
                  {hoursLeft > 0 ? `${hoursLeft.toFixed(1)}h Remaining` : 'Overdue'}
                </span>
              </div>
              <div className="w-full h-2 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full ${hoursLeft <= 0 ? 'bg-rose-600' : 'bg-emerald-600'}`}
                  style={{ width: `${Math.min(100, (hrsElapsed / slaLimit) * 100)}%` }}
                />
              </div>
              <div className="flex items-center justify-between text-[10px] font-mono text-slate-500">
                <span>Elapsed: {hrsElapsed.toFixed(1)} hrs</span>
                <span>{isBusinessPost ? 'Current desk:' : 'Current office:'} <strong className="text-emerald-600 dark:text-emerald-400">{statutoryTiers.find(t => t.id === currentTier)?.title}</strong></span>
              </div>
            </div>

            {/* 4 Escalation Tiers */}
            <div className="space-y-2">
              {statutoryTiers.map((t) => {
                const isCurrent = t.id === currentTier;
                const isPassed = statutoryTiers.findIndex(item => item.id === currentTier) > statutoryTiers.findIndex(item => item.id === t.id);
                return (
                  <div
                    key={t.id}
                    className={`p-2.5 rounded-xl border flex items-center justify-between gap-2 text-xs ${
                      isCurrent
                        ? 'bg-amber-50/50 dark:bg-amber-950/30 border-amber-400'
                        : isPassed
                        ? 'bg-[#f8f9fa] dark:bg-[#0e1116] border-[#e3e6ea] dark:border-[#262b36]'
                        : 'bg-white dark:bg-[#161a22] border-[#e3e6ea] dark:border-[#262b36]'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
                        isCurrent ? 'bg-amber-500 text-slate-950' : isPassed ? 'bg-emerald-600 text-white' : 'bg-slate-300 dark:bg-slate-800 text-slate-600'
                      }`}>
                        {isPassed ? <Check size={11} /> : t.level}
                      </div>
                      <div>
                        <div className="font-bold text-slate-900 dark:text-white">{t.title}</div>
                        <div className="text-[10px] text-slate-500">{t.officer} · {t.window}</div>
                      </div>
                    </div>
                    <span className="text-[9px] font-mono font-bold uppercase px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                      {isCurrent ? 'Handling Now' : isPassed ? 'Escalated' : 'Next in Line'}
                    </span>
                  </div>
                );
              })}
            </div>

            {hoursLeft <= 0 && post.status !== 'resolved' && (
              <button
                type="button"
                onClick={() => {
                  triggerManualEscalation(post.id);
                  setShowLadderModal(false);
                }}
                className="w-full py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-mono font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Zap size={13} />
                <span>{isBusinessPost ? 'Escalate to Manager / HQ' : 'Escalate to Next Office'}</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* WITNESS REPORTS MODAL */}
      {showDossierModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in"
          onClick={() => setShowDossierModal(false)}
        >
          <div
            className="bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] rounded-2xl max-w-xl w-full max-h-[90vh] overflow-y-auto shadow-2xl p-4 sm:p-5 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2 border-b border-[#e3e6ea] dark:border-[#262b36] pb-3">
              <div className="flex items-center gap-2 min-w-0">
                <Layers size={18} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                    Witness Reports ({compiledCount})
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                    Like the most helpful report to feature it first
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    const digest = buildDossierDigestText(post, postGov.tier3Short);
                    navigator.clipboard?.writeText(digest);
                    setCopiedDossierDigest(true);
                    toast('Copied full witness summary!', 'emerald');
                    setTimeout(() => setCopiedDossierDigest(false), 2000);
                  }}
                  className="min-h-[36px] px-2.5 py-1 rounded-lg bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] hover:border-emerald-500 text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1 cursor-pointer"
                  title="Copy full witness summary"
                >
                  {copiedDossierDigest ? <Check size={13} className="text-emerald-600" /> : <Copy size={13} />}
                  <span>{copiedDossierDigest ? 'Copied' : 'Copy Summary'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowDossierModal(false)}
                  className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>
            </div>

            {/* 5-Witness Auto-Escalation Bar */}
            <div className="p-3 rounded-xl bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] space-y-1.5">
              <div className="flex items-center justify-between gap-2 text-xs font-semibold tabular-nums flex-wrap">
                <span className="text-slate-800 dark:text-slate-200">
                  Auto-Escalates at 5 Witnesses ({Math.min(5, compiledCount)} / 5)
                </span>
                <span className={compiledCount >= 5 ? 'text-rose-600 dark:text-rose-400 font-bold' : 'text-emerald-700 dark:text-emerald-400 font-bold'}>
                  {compiledCount >= 5
                    ? `Escalated to ${postGov.tier3Short}`
                    : `${5 - compiledCount} more to auto-escalate`}
                </span>
              </div>
              <div className="w-full h-2 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${compiledCount >= 5 ? 'bg-rose-600' : 'bg-emerald-600'}`}
                  style={{ width: `${Math.min(100, (compiledCount / 5) * 100)}%` }}
                />
              </div>
            </div>

            {/* All Witness Reports List */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-xs font-bold text-slate-700 dark:text-slate-300">
                <span>All Witness Reports ({rankedDossierSubmissions.length})</span>
                <span className="text-[11px] font-normal text-slate-500 dark:text-slate-400">
                  #1 stays featured on Feed
                </span>
              </div>

              {(() => {
                const activeActorId = (user || ensureCitizenSession()).id || 'usr-public-viewer';
                const userLikes = dossierLikesMap[activeActorId] || {};

                return rankedDossierSubmissions.map((item, idx) => {
                  const isTop = idx === 0;
                  const isLiked = Boolean(userLikes[`${post.id}::${item.id}`]);
                  const isExpanded = Boolean(expandedModalReports[item.id]);
                  const isLong = item.body.length > 135;

                  return (
                    <div
                      key={item.id}
                      className={`p-3 rounded-xl border space-y-2 transition-colors ${
                        isTop
                          ? 'bg-emerald-500/5 dark:bg-emerald-500/10 border-emerald-500/40'
                          : 'bg-[#f8f9fa] dark:bg-[#0e1116] border-[#e3e6ea] dark:border-[#262b36]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2.5">
                        <div className="min-w-0 flex-1 space-y-0.5">
                          <div className="flex items-center gap-1.5 flex-wrap text-xs">
                            <span className={`font-mono font-bold ${isTop ? 'text-emerald-700 dark:text-emerald-400' : 'text-slate-500'}`}>
                              #{idx + 1}
                            </span>
                            {isTop && (
                              <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
                                Featured Main Story ·
                              </span>
                            )}
                            <span className="font-bold text-slate-900 dark:text-white inline-flex items-center gap-1">
                              {item.anonymous && <Lock size={11} className="text-slate-400" />}
                              {item.citizen_name}
                            </span>
                          </div>

                          <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1.5 flex-wrap">
                            <span>{item.rankLabel}</span>
                            <span aria-hidden="true">·</span>
                            <span>{item.author_profession}</span>
                            <span aria-hidden="true">·</span>
                            <span>{srcLabel(item.source)}</span>
                            <span aria-hidden="true">·</span>
                            <span>{formatRelativeTimeAgo(item.created_at)}</span>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => toggleDossierSubmissionLike(post.id, item.id)}
                          aria-pressed={isLiked}
                          className={`min-h-[40px] min-w-[64px] px-2.5 py-1.5 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 shrink-0 transition-colors cursor-pointer tabular-nums ${
                            isLiked
                              ? 'bg-rose-600 border-rose-600 text-white'
                              : 'bg-white dark:bg-[#161a22] border-[#e3e6ea] dark:border-[#262b36] text-slate-700 dark:text-slate-200 hover:border-rose-500 hover:text-rose-600'
                          }`}
                          title={isTop ? 'Currently #1 Featured Story' : 'Like to promote this submission to #1'}
                        >
                          <Heart size={14} className={isLiked ? 'fill-current' : ''} />
                          <span>{item.likes}</span>
                        </button>
                      </div>

                      {!item.isLead && item.title && (
                        <div className="text-xs font-bold text-slate-900 dark:text-slate-100">
                          {item.title}
                        </div>
                      )}

                      <p className={`text-xs text-slate-700 dark:text-slate-300 leading-relaxed ${!isExpanded && isLong ? 'line-clamp-2' : ''}`}>
                        {item.body}
                      </p>

                      {item.media && item.media.length > 0 && (
                        <MediaCard
                          media={item.media}
                          postId={`${post.id}-${item.id}`}
                          countryCode={post.country}
                          onToast={(msg) => toast(msg)}
                        />
                      )}

                      {(isLong || item.gps) && (
                        <div className="flex items-center justify-between gap-2 text-[11px]">
                          {item.gps ? (
                            <span className="font-mono text-slate-500 dark:text-slate-400 inline-flex items-center gap-1 tabular-nums">
                              <MapPin size={11} className="text-emerald-600 dark:text-emerald-400" />
                              <span>{item.gps.lat}, {item.gps.lng}</span>
                            </span>
                          ) : (
                            <span />
                          )}
                          {isLong && (
                            <button
                              type="button"
                              onClick={() =>
                                setExpandedModalReports((prev) => ({
                                  ...prev,
                                  [item.id]: !prev[item.id],
                                }))
                              }
                              className="font-semibold text-emerald-700 dark:text-emerald-400 hover:underline inline-flex items-center gap-0.5 cursor-pointer"
                            >
                              <span>{isExpanded ? 'Show less' : 'Read full report'}</span>
                              {isExpanded ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  );
                });
              })()}
            </div>

            {/* Quick Add Witness Report Box */}
            <div className="pt-3 border-t border-[#e3e6ea] dark:border-[#262b36] space-y-2.5">
              <div className="text-xs font-bold text-slate-900 dark:text-white">
                + Add Your Witness Report (+20 pts)
              </div>

              <input
                type="text"
                value={witnessTitle}
                onChange={(e) => setWitnessTitle(e.target.value)}
                maxLength={140}
                placeholder="Optional short headline..."
                className="w-full px-3 py-2 rounded-lg bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] text-xs focus:outline-none focus:border-emerald-500"
              />

              <textarea
                rows={3}
                value={witnessObservation}
                onChange={(e) => setWitnessObservation(e.target.value)}
                placeholder="Describe what you saw at this location..."
                className="w-full p-2.5 rounded-lg bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] text-xs focus:outline-none focus:border-emerald-500"
              />

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <SearchableSelect
                  value={witnessRole}
                  onChange={(val) => setWitnessRole(val)}
                  ariaLabel="Your Role"
                  placeholder="Select your role..."
                  searchPlaceholder="Search role..."
                  allowCustom
                  customLabelPrefix="Use role:"
                  options={[
                    {
                      value: isPostUg ? 'Bodaboda Rider / Stage Scout' : `${transitSpec.scoutTabLabel} / Road Scout`,
                      label: isPostUg ? 'Bodaboda Road Scout' : `${transitSpec.scoutTabLabel} / Road Scout`,
                    },
                    { value: `${transitSpec.taxiTabLabel} Operator`, label: `${transitSpec.taxiTabLabel} Operator` },
                    { value: `${transitSpec.marketTabLabel} / Trader`, label: `${transitSpec.marketTabLabel} / Trader` },
                    { value: `Local ${postGov.tier1UnitLabel} Resident`, label: `Local ${postGov.tier1UnitLabel} Resident` },
                  ]}
                  className="sm:w-64"
                  triggerClassName="bg-[#f8f9fa] dark:bg-[#0e1116]"
                />

                <label className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={witnessAnon}
                    onChange={(e) => setWitnessAnon(e.target.checked)}
                  />
                  <span>Hide my name</span>
                </label>
              </div>

              <DossierMultimediaUploader
                media={witnessMedia}
                onChange={setWitnessMedia}
                onNotify={(msg, tone) => toast(msg, tone)}
                compact
              />

              <button
                type="button"
                onClick={() => {
                  if (!witnessObservation.trim() && witnessMedia.length === 0) {
                    toast('Please write what you saw or attach a photo/file', 'amber');
                    return;
                  }
                  const actor = user || ensureCitizenSession();
                  compileWitnessIntoPost(post.id, {
                    citizen_id: actor.id || 'usr-citizen',
                    citizen_name: witnessAnon ? 'Verified Citizen' : actor.name || 'Citizen Witness',
                    author_profession: witnessRole,
                    anonymous: witnessAnon,
                    title: witnessTitle.trim() || undefined,
                    body:
                      witnessObservation.trim() ||
                      witnessTitle.trim() ||
                      `Attached ${witnessMedia.length} evidence file(s) from the site.`,
                    gps: post.gps || null,
                    media: witnessMedia.length > 0 ? witnessMedia : undefined,
                    source: 'web',
                  });
                  setWitnessTitle('');
                  setWitnessObservation('');
                  setWitnessMedia([]);
                }}
                className="w-full min-h-[44px] py-2 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs cursor-pointer transition-colors"
              >
                Add Witness Report
              </button>
            </div>
          </div>
        </div>
      )}

      {/* QR Code Modal */}
      <QrCodeModal
        isOpen={showQr}
        onClose={() => setShowQr(false)}
        type="ticket"
        post={post}
      />

      {/* Peer Reward Modal */}
      {rewardOpen && (
        <RewardModal
          isOpen={rewardOpen}
          onClose={() => setRewardOpen(false)}
          targetCitizenName={post.citizen_name || 'Verified Citizen'}
          targetCitizenRole={post.citizen_rank || 'Citizen Watchdog'}
          postId={post.id}
          postTitle={post.title}
        />
      )}
    </article>
  );
};
