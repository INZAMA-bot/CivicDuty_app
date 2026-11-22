import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Bell,
  CheckCheck,
  MessageSquare,
  Send,
  Share2,
  Repeat2,
  Bookmark,
  ShieldCheck,
  UserPlus,
  UserCheck,
  Radio,
  Mic,
  MicOff,
  Hand,
  Users,
  AlertTriangle,
  Copy,
  Check,
  ExternalLink,
  VolumeX,
  Ban,
  Flag,
  FileCheck2,
  Clock,
  Award,
  Image as ImageIcon,
  Video,
  VideoOff,
  FileText,
  MapPin,
  Camera,
  Monitor,
  Search,
  ChevronDown,
  ChevronLeft,
  Maximize2,
  Calendar,
  Pin,
  Volume2,
  SlidersHorizontal,
  Settings,
  Layers,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { COUNTRIES, getDept } from '../data/countries';
import { getCountryGovernanceSchema } from '../data/countryGovernance';
import { getCountryPerks } from '../data/countryPerks';
import { Post, TownHallSession, TownHallHandRaise, TownHallMessage } from '../types';
import {
  sendTownHallMessageToCloud,
  subscribeToTownHallMessagesFromCloud,
  setTownHallHandRaiseInCloud,
  deleteTownHallHandInCloud,
  subscribeToTownHallHandsFromCloud,
  updateTownHallInCloud,
} from '../services/firestoreSync';
import { SearchableSelect } from './SearchableSelect';

export const GlobalSocialModals: React.FC = () => {
  const {
    user,
    ensureCitizenSession,
    posts,
    setPosts,
    setActivePost,
    go,
    toast,
    // Notification Center
    notifications,
    notifModalOpen,
    setNotifModalOpen,
    markNotificationRead,
    markAllNotificationsRead,
    // Direct Messages
    dmModalOpen,
    setDmModalOpen,
    dmThreads,
    activeDmThreadId,
    setActiveDmThreadId,
    sendDirectMessage,
    // Public Citizen Profile
    publicProfileCitizen,
    setPublicProfileCitizen,
    followingCitizens,
    toggleFollowCitizen,
    openDmWithCitizen,
    // Social Action Modal (Quote / Share / Community Note / Safety)
    socialModalPost,
    setSocialModalPost,
    socialModalTab,
    setSocialModalTab,
    createQuoteDispatch,
    addCommunityNote,
    bookmarks,
    toggleBookmark,
    mutedAuthors,
    toggleMuteAuthor,
    blockedAuthors,
    toggleBlockAuthor,
    // Live Town Hall Room
    activeTownHall,
    setActiveTownHall,
    townHalls,
    hostBarazaModalOpen,
    setHostBarazaModalOpen,
    createTownHall,
    updateTownHallSession,
    concludeTownHallSession,
  } = useApp();

  const activeUser = user || ensureCitizenSession();
  const activeCountryCode = (activeUser.country || 'UG').toUpperCase();
  const gov = getCountryGovernanceSchema(activeCountryCode);
  const countryPerks = getCountryPerks(activeCountryCode);
  const isUg = activeCountryCode === 'UG';
  const [notifFilter, setNotifFilter] = useState<'all' | 'lc1_advisory' | 'sla_update' | 'reply' | 'upvote'>('all');
  const [dmSearch, setDmSearch] = useState('');
  const [dmInput, setDmInput] = useState('');
  const [dmMedia, setDmMedia] = useState<Array<{ name: string; type: string; size: string; dataUrl?: string }>>([]);
  const [dmVoiceNote, setDmVoiceNote] = useState(false);
  const [dmRecordingVoice, setDmRecordingVoice] = useState(false);
  const [dmGps, setDmGps] = useState<{ lat: number; lng: number; label?: string } | null>(null);
  const [mobileDmView, setMobileDmView] = useState<'threads' | 'chat'>('chat');

  const [quoteTitle, setQuoteTitle] = useState('');
  const [quoteBody, setQuoteBody] = useState('');
  const [quoteMedia, setQuoteMedia] = useState<Array<{ name: string; type: string; size: string; dataUrl?: string }>>([]);
  const [quoteVoiceNote, setQuoteVoiceNote] = useState(false);
  const [quoteGps, setQuoteGps] = useState<{ lat: number; lng: number } | null>(null);

  const [noteBody, setNoteBody] = useState('');
  const [noteSource, setNoteSource] = useState('');
  const [copiedLink, setCopiedLink] = useState(false);

  // Town Hall state
  const [barazaMinimized, setBarazaMinimized] = useState(false);
  const [handRaised, setHandRaised] = useState(false);
  const [micMuted, setMicMuted] = useState(true);
  const [cameraOn, setCameraOn] = useState(false);
  const [barazaViewMode, setBarazaViewMode] = useState<'video' | 'audio'>('video');
  const [barazaQuestion, setBarazaQuestion] = useState('');
  const [barazaMediaTag, setBarazaMediaTag] = useState<string | null>(null);
  const [newBarazaTitle, setNewBarazaTitle] = useState('');
  const [newBarazaTag, setNewBarazaTag] = useState('#ServiceAccountability');
  const [newBarazaDept, setNewBarazaDept] = useState('Municipal Works & Water Desk');
  const [newBarazaCoHost, setNewBarazaCoHost] = useState('Chief Municipal Engineer');
  const [newBarazaMode, setNewBarazaMode] = useState<'video_stage' | 'field_cam' | 'audio_low_data'>('video_stage');
  const [conveningDeskRole, setConveningDeskRole] = useState<'lc1' | 'parish' | 'subcounty' | 'district' | 'citizen'>('lc1');
  const [scheduleForLater, setScheduleForLater] = useState(false);
  const [scheduledDateTime, setScheduledDateTime] = useState('');
  const [showModerationPanel, setShowModerationPanel] = useState(false);
  const [audioVolume, setAudioVolume] = useState<number>(0);
  const [broadcastDurationSec, setBroadcastDurationSec] = useState<number>(142);
  const [barazaHands, setBarazaHands] = useState<TownHallHandRaise[]>([]);

  const audioStreamRef = useRef<MediaStream | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);

  const buildInitialBarazaChat = (code: string) => {
    const cPerks = getCountryPerks(code);
    const cGov = getCountryGovernanceSchema(code);
    const c1 = cPerks.sampleCitizens[0]?.name || 'Citizen Watchdog';
    const c2 = cPerks.sampleCitizens[1]?.name || 'Frontline Road Scout';
    const h1 = '@' + c1.toLowerCase().replace(/[^a-z0-9]/g, '_');
    const scoutLabel = code === 'UG' ? 'Boda Scout' : 'Frontline Scout';
    return [
      { id: 'bc-1', sender: `${c1} (${h1})`, text: `Thank you ${cGov.superadminTitle} for joining this live baraza on drainage & service SLAs.`, time: '2m ago' },
      { id: 'bc-2', sender: `${c2} (${scoutLabel})`, text: `Can the municipal engineer confirm when ${cGov.tier2UnitLabel} culvert works begin?`, time: '1m ago', mediaBadge: 'Photo Evidence + GPS Attached' },
    ];
  };

  const [barazaChat, setBarazaChat] = useState<Array<{ id: string; sender: string; text: string; time: string; mediaBadge?: string; mediaUrl?: string; created_at?: string }>>(() =>
    buildInitialBarazaChat(activeCountryCode)
  );

  useEffect(() => {
    const code = (activeTownHall?.country || activeCountryCode).toUpperCase();
    setBarazaChat(buildInitialBarazaChat(code));
  }, [activeTownHall?.id, activeCountryCode]);

  // Is current user host or administrative moderator
  const isHost = Boolean(
    activeTownHall && (
      activeTownHall.host_name === (activeUser.officer_name || activeUser.name) ||
      (activeUser.name && activeTownHall.host_name.toLowerCase().includes(activeUser.name.toLowerCase())) ||
      activeUser.role === 'platform_admin' ||
      activeUser.role === 'node_admin' ||
      activeUser.role === 'spokesperson' ||
      activeTownHall.id.startsWith('th-custom-')
    )
  );

  // Real-time Firestore sync for Town Hall Floor Chat & Hands Queue
  useEffect(() => {
    if (!activeTownHall?.id) return;
    const unsubMsgs = subscribeToTownHallMessagesFromCloud(activeTownHall.id, (cloudMsgs) => {
      if (cloudMsgs && cloudMsgs.length > 0) {
        setBarazaChat(cloudMsgs);
      }
    });

    const unsubHands = subscribeToTownHallHandsFromCloud(activeTownHall.id, (cloudHands) => {
      setBarazaHands(cloudHands);
      // Check if my hand raise status was changed by host
      const myHand = cloudHands.find((h) => h.userId === activeUser.id);
      if (myHand) {
        if (myHand.status === 'speaking' && myHand.hasMic && micMuted) {
          toast('The Host granted you the Stage Microphone!', 'emerald');
        }
      }
    });

    return () => {
      unsubMsgs();
      unsubHands();
    };
  }, [activeTownHall?.id, activeUser.id]);

  // Real Web Audio Decibel Capture & Frequency Analyser loop
  useEffect(() => {
    let animId: number;
    let fallbackInterval: NodeJS.Timeout;

    if (!micMuted && activeTownHall) {
      if (typeof navigator !== 'undefined' && navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        navigator.mediaDevices
          .getUserMedia({ audio: true })
          .then((stream) => {
            audioStreamRef.current = stream;
            try {
              const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
              const ctx = new AudioContextClass();
              audioContextRef.current = ctx;
              const source = ctx.createMediaStreamSource(stream);
              const analyser = ctx.createAnalyser();
              analyser.fftSize = 64;
              source.connect(analyser);
              const dataArray = new Uint8Array(analyser.frequencyBinCount);

              const checkVolume = () => {
                analyser.getByteFrequencyData(dataArray);
                let sum = 0;
                for (let i = 0; i < dataArray.length; i++) {
                  sum += dataArray[i];
                }
                const avg = sum / dataArray.length;
                setAudioVolume(Math.min(100, Math.round(avg * 1.6)));
                animId = requestAnimationFrame(checkVolume);
              };
              checkVolume();
            } catch {
              fallbackInterval = setInterval(() => {
                setAudioVolume(Math.floor(25 + Math.random() * 65));
              }, 120);
            }
          })
          .catch(() => {
            // Simulated decibels if user denies mic or device has no mic
            fallbackInterval = setInterval(() => {
              setAudioVolume(Math.floor(20 + Math.random() * 70));
            }, 140);
          });
      }
    } else {
      setAudioVolume(0);
      if (audioStreamRef.current) {
        audioStreamRef.current.getTracks().forEach((t) => t.stop());
        audioStreamRef.current = null;
      }
      if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
        audioContextRef.current.close().catch(() => {});
        audioContextRef.current = null;
      }
    }

    return () => {
      cancelAnimationFrame(animId);
      clearInterval(fallbackInterval);
      if (audioStreamRef.current) {
        audioStreamRef.current.getTracks().forEach((t) => t.stop());
      }
      if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
        audioContextRef.current.close().catch(() => {});
      }
    };
  }, [micMuted, activeTownHall]);

  // Live broadcast recording timer
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (activeTownHall && !barazaMinimized) {
      timer = setInterval(() => {
        setBroadcastDurationSec((sec) => sec + 1);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [activeTownHall, barazaMinimized]);

  const formatBroadcastTimer = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const handleDmFileSelect = (e: React.ChangeEvent<HTMLInputElement>, mediaCategory: string) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    Array.from(files).forEach((f: File) => {
      const sizeStr = (f.size / (1024 * 1024)).toFixed(1) + ' MB';
      if (f.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = (ev) => {
          setDmMedia((prev) => [
            ...prev,
            { name: f.name, type: 'image', size: sizeStr, dataUrl: ev.target?.result as string },
          ]);
        };
        reader.readAsDataURL(f);
      } else {
        setDmMedia((prev) => [...prev, { name: f.name, type: mediaCategory, size: sizeStr }]);
      }
    });
    toast(`Attached ${files.length} ${mediaCategory} file(s) to direct message`, 'emerald');
  };

  const handleQuoteFileSelect = (e: React.ChangeEvent<HTMLInputElement>, mediaCategory: string) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    Array.from(files).forEach((f: File) => {
      const sizeStr = (f.size / (1024 * 1024)).toFixed(1) + ' MB';
      if (f.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = (ev) => {
          setQuoteMedia((prev) => [
            ...prev,
            { name: f.name, type: 'image', size: sizeStr, dataUrl: ev.target?.result as string },
          ]);
        };
        reader.readAsDataURL(f);
      } else {
        setQuoteMedia((prev) => [...prev, { name: f.name, type: mediaCategory, size: sizeStr }]);
      }
    });
    toast(`Attached ${files.length} ${mediaCategory} file(s) to Quote-Dispatch`, 'emerald');
  };

  // 1. NOTIFICATION CENTER MODAL
  const renderNotificationModal = () => {
    if (!notifModalOpen) return null;
    const filtered = notifications.filter((n) => (notifFilter === 'all' ? true : n.type === notifFilter));
    const unreadCount = notifications.filter((n) => !n.read).length;

    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/60 backdrop-blur-sm animate-fade-in">
        <div className="bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] rounded-2xl max-w-lg w-full max-h-[86vh] flex flex-col shadow-2xl overflow-hidden text-slate-900 dark:text-slate-100">
          <div className="p-4 border-b border-[#e3e6ea] dark:border-[#262b36] flex items-center justify-between bg-[#f8f9fa] dark:bg-[#0e1116]">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                <Bell size={16} />
              </div>
              <div>
                <h3 className="text-sm font-bold flex items-center gap-2">
                  <span>Sovereign Notification Center</span>
                  {unreadCount > 0 && (
                    <span className="text-[9px] font-mono font-bold px-1.5 py-0.2 rounded bg-rose-600 text-white uppercase">
                      {unreadCount} new
                    </span>
                  )}
                </h3>
                <p className="text-[11px] text-slate-500 font-mono">
                  SLA updates, statutory replies &amp; citizen alerts
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={markAllNotificationsRead}
                  className="px-2.5 py-1 rounded-lg bg-white dark:bg-[#161a22] text-slate-700 dark:text-slate-200 border border-[#e3e6ea] dark:border-[#262b36] hover:border-emerald-500 text-[10px] font-mono font-semibold flex items-center gap-1 cursor-pointer transition-colors"
                >
                  <CheckCheck size={12} className="text-emerald-500" />
                  <span>Mark All Read</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setNotifModalOpen(false)}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X size={15} />
              </button>
            </div>
          </div>

          <div className="px-4 py-2 border-b border-[#e3e6ea] dark:border-[#262b36] bg-white dark:bg-[#161a22] flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {[
              { id: 'all', label: 'All Activity' },
              { id: 'lc1_advisory', label: isUg ? 'LC1 Village Advisories' : `${gov.grassrootsUnits.villageLabel} Advisories` },
              { id: 'sla_update', label: 'Official SLA' },
              { id: 'reply', label: 'Replies & Mentions' },
              { id: 'upvote', label: 'Co-Signs & Quotes' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setNotifFilter(tab.id as any)}
                className={`px-3 py-1 rounded-lg text-xs font-mono font-semibold transition-all cursor-pointer shrink-0 ${
                  notifFilter === tab.id
                    ? 'bg-slate-800 dark:bg-slate-200 text-white dark:text-slate-900 shadow-sm'
                    : 'bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] text-slate-600 dark:text-slate-400 hover:border-slate-400'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="p-3 overflow-y-auto flex-1 space-y-2 bg-[#f8f9fa] dark:bg-[#0e1116]">
            {filtered.length === 0 ? (
              <div className="text-center py-10 text-xs font-mono text-slate-500">
                No notifications in this category yet.
              </div>
            ) : (
              filtered.map((n) => (
                <div
                  key={n.id}
                  onClick={() => {
                    markNotificationRead(n.id);
                    if (n.post_id) {
                      const found = posts.find((p) => p.id === n.post_id);
                      if (found) {
                        setActivePost(found);
                        setNotifModalOpen(false);
                        go('post_detail');
                      }
                    }
                  }}
                  className={`p-3 rounded-xl border transition-all cursor-pointer flex items-start justify-between gap-3 ${
                    !n.read
                      ? 'bg-emerald-500/5 dark:bg-emerald-950/20 border-emerald-500/30'
                      : 'bg-white dark:bg-[#161a22] border-[#e3e6ea] dark:border-[#262b36] hover:border-slate-400'
                  }`}
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-1.5 text-[10px] font-mono text-slate-500">
                      {!n.read && <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />}
                      <span className="font-bold text-slate-800 dark:text-slate-200">{n.actor_name}</span>
                      <span>·</span>
                      <span>{n.created_at}</span>
                    </div>
                    <div className="text-xs font-bold text-slate-900 dark:text-white">{n.title}</div>
                    <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-snug">{n.body}</p>
                  </div>
                  {n.post_id && (
                    <span className="text-[10px] font-mono font-bold text-emerald-600 dark:text-emerald-400 shrink-0">
                      View →
                    </span>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    );
  };

  // 2. DIRECT MESSAGING & NEIGHBORHOOD WATCH INBOX MODAL
  const renderDmModal = () => {
    if (!dmModalOpen) return null;

    const filteredDmThreads = dmThreads.filter((th) => {
      if (!dmSearch.trim()) return true;
      const q = dmSearch.toLowerCase();
      const matchName = th.participant_name.toLowerCase().includes(q);
      const matchHandle = th.participant_handle.toLowerCase().includes(q);
      const matchRole = th.participant_role.toLowerCase().includes(q);
      const matchMsg = th.messages.some((m) => m.body.toLowerCase().includes(q));
      return matchName || matchHandle || matchRole || matchMsg;
    });

    const knownDirectory: { name: string; role: string; handle: string; verified: boolean }[] = [
      ...(isUg
        ? [
            { name: 'Robinah Kizito', role: 'Head Teacher (Gayaza High School)', handle: '@robinah_kizito', verified: true },
            { name: 'Sr. Mary Grace Akello', role: 'Headmistress (Mt. St. Mary Namagunga)', handle: '@sr_grace_akello', verified: true },
            { name: 'Faruq Mandela', role: 'Customer Experience Lead (Café Javas)', handle: '@faruq_mandela', verified: true },
            { name: 'Dr. Eng. Silver Mugisha', role: 'Managing Director (NWSC)', handle: '@silver_mugisha', verified: true },
            { name: 'Dr. Rosemary Byanyima', role: 'Executive Director (Mulago Referral Hosp)', handle: '@rosemary_byanyima', verified: true },
            { name: 'Ben Kumumanya', role: 'Permanent Secretary (MoLG Vote 011)', handle: '@ben_kumumanya', verified: true },
            { name: 'Hon. Balaam Barugahara', role: 'Cabinet Minister (MoLG)', handle: '@balaam_barugahara', verified: true },
            { name: 'Parish Chief Nakasero', role: 'Parish Chief (Nakasero Parish)', handle: '@parish_chief_nakasero', verified: true },
          ]
        : [
            { name: gov.superadminHolder, role: `${gov.superadminTitle} (${gov.superadminMinistryShort})`, handle: `@${gov.superadminHolder.toLowerCase().replace(/[^a-z0-9]/g, '_')}`, verified: true },
            { name: gov.cabinetMinisterName, role: `Minister (${gov.superadminMinistryShort})`, handle: `@${gov.cabinetMinisterName.toLowerCase().replace(/[^a-z0-9]/g, '_')}`, verified: true },
            { name: gov.utilityAgency.execLeadName, role: `Executive Lead (${gov.utilityAgency.waterName})`, handle: `@${gov.utilityAgency.execLeadName.toLowerCase().replace(/[^a-z0-9]/g, '_')}`, verified: true },
            { name: gov.ombudsman.headName, role: `${gov.ombudsman.headTitle} (${gov.ombudsman.shortName})`, handle: `@${gov.ombudsman.headName.toLowerCase().replace(/[^a-z0-9]/g, '_')}`, verified: true },
            { name: `${gov.tier1Short} (${gov.sampleJurisdictions[0] || gov.countryName})`, role: gov.tier1Label, handle: `@${gov.tier1Short.toLowerCase().replace(/[^a-z0-9]/g, '_')}`, verified: true },
          ]),
      ...Array.from<string>(new Set(posts.filter((p) => p.country === activeCountryCode).map((p) => String(p.author || '')))).slice(0, 15).map((author: string) => ({
        name: author,
        role: 'Citizen Watchdog',
        handle: `@${author.toLowerCase().replace(/[^a-z0-9]/g, '_')}`,
        verified: false,
      })),
    ];

    const directoryMatches = dmSearch.trim()
      ? knownDirectory.filter((c) => {
          const q = dmSearch.toLowerCase();
          const matches = c.name.toLowerCase().includes(q) || c.handle.toLowerCase().includes(q) || c.role.toLowerCase().includes(q);
          const alreadyInThreads = dmThreads.some((t) => t.participant_name.toLowerCase() === c.name.toLowerCase());
          return matches && !alreadyInThreads;
        })
      : [];

    const currentThread =
      filteredDmThreads.find((t) => t.thread_id === activeDmThreadId) ||
      dmThreads.find((t) => t.thread_id === activeDmThreadId) ||
      filteredDmThreads[0] ||
      dmThreads[0];

    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-950/75 backdrop-blur-sm animate-fade-in">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-3xl w-full h-[82vh] flex flex-col shadow-2xl overflow-hidden text-slate-900 dark:text-slate-100">
          <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-950/60 shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-2xl bg-indigo-500/15 border border-indigo-500/30 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                <MessageSquare size={18} />
              </div>
              <div>
                <h3 className="text-sm sm:text-base font-black">
                  Citizen Direct Messages &amp; Neighborhood Watch Inbox
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Private 1-on-1 coordination with fellow watchdogs &amp; verified customer care desks
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setDmModalOpen(false)}
              className="w-8 h-8 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
            >
              <X size={16} />
            </button>
          </div>

          <div className="flex-1 flex flex-col sm:flex-row min-h-0">
            {/* Thread List with Search Bar */}
            <div className={`border-slate-200 dark:border-slate-800 flex flex-col bg-slate-50/50 dark:bg-slate-950/30 min-h-0 ${
              mobileDmView === 'threads'
                ? 'w-full flex-1 flex'
                : 'hidden sm:flex sm:w-72 sm:border-r shrink-0'
            }`}>
              {/* Search Bar */}
              <div className="p-2.5 border-b border-slate-200 dark:border-slate-800 shrink-0">
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 focus-within:border-emerald-500 transition-colors">
                  <Search size={13} className="text-slate-400 shrink-0" />
                  <input
                    type="text"
                    value={dmSearch}
                    onChange={(e) => setDmSearch(e.target.value)}
                    placeholder="Search watchdogs, neighbours, desks..."
                    className="w-full bg-transparent text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none"
                  />
                  {dmSearch && (
                    <button
                      type="button"
                      onClick={() => setDmSearch('')}
                      className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                    >
                      <X size={12} />
                    </button>
                  )}
                </div>
              </div>

              {/* Thread Items & Directory Search */}
              <div className="flex-1 overflow-y-auto p-2 space-y-1.5 min-h-0">
                {filteredDmThreads.length === 0 && directoryMatches.length === 0 ? (
                  <div className="p-4 text-center text-xs text-slate-400">
                    No contacts matching &ldquo;{dmSearch}&rdquo;
                  </div>
                ) : (
                  <>
                    {filteredDmThreads.map((th) => {
                      const isSelected = currentThread?.thread_id === th.thread_id;
                      const lastMsg = th.messages[th.messages.length - 1];
                      return (
                        <button
                          key={th.thread_id}
                          type="button"
                          onClick={() => {
                            setActiveDmThreadId(th.thread_id);
                            setMobileDmView('chat');
                          }}
                          className={`w-full text-left p-2.5 rounded-2xl border transition-all cursor-pointer ${
                            isSelected
                              ? 'bg-indigo-50 dark:bg-indigo-950/40 border-indigo-400 dark:border-indigo-700 shadow-2xs'
                              : 'bg-white dark:bg-slate-900 border-slate-200/80 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                          }`}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-1">
                            <span className="text-xs font-black flex items-center gap-1 leading-snug">
                              <span>{th.participant_name}</span>
                              {th.participant_verified && <ShieldCheck size={12} className="text-emerald-500 shrink-0" />}
                            </span>
                            <span className="text-[9px] font-mono text-slate-400 shrink-0">{th.participant_handle}</span>
                          </div>
                          <div className="text-[10px] text-slate-500 dark:text-slate-400 leading-snug mt-0.5">
                            {lastMsg ? lastMsg.body : th.participant_role}
                          </div>
                        </button>
                      );
                    })}

                    {/* Directory Matches: Start new conversation */}
                    {directoryMatches.length > 0 && (
                      <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-1.5">
                        <div className="px-2 text-[9.5px] font-mono font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                          Community &amp; Provider Directory ({directoryMatches.length})
                        </div>
                        {directoryMatches.map((c) => (
                          <div
                            key={c.name}
                            className="p-2.5 rounded-2xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-500/20 flex items-center justify-between gap-2"
                          >
                            <div className="min-w-0">
                              <div className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1 leading-snug">
                                <span>{c.name}</span>
                                {c.verified && <ShieldCheck size={11} className="text-emerald-500 shrink-0" />}
                              </div>
                              <div className="text-[9.5px] font-mono text-slate-500 leading-snug">{c.role}</div>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                openDmWithCitizen(c.name, c.role);
                                setDmSearch('');
                                setMobileDmView('chat');
                              }}
                              className="px-2.5 py-1 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-mono font-bold shrink-0 cursor-pointer"
                            >
                              + Message
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>

            {/* Active Conversation */}
            {currentThread ? (
              <div className={`flex-col min-h-0 ${
                mobileDmView === 'chat'
                  ? 'w-full flex-1 flex'
                  : 'hidden sm:flex sm:flex-1'
              }`}>
                <div className="px-3 sm:px-4 py-2 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50/70 dark:bg-slate-900/50 shrink-0">
                  <div className="flex items-center min-w-0">
                    <button
                      type="button"
                      onClick={() => setMobileDmView('threads')}
                      className="sm:hidden flex items-center gap-1 px-2 py-1 mr-2 rounded-lg bg-slate-200/80 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold shrink-0 cursor-pointer"
                    >
                      <ChevronLeft size={15} />
                      <span>Inbox</span>
                    </button>
                    <div className="min-w-0">
                      <div className="text-xs font-black flex flex-wrap items-center gap-1.5 leading-snug">
                        <span>{currentThread.participant_name}</span>
                        <span className="text-[10px] font-mono text-slate-500 hidden sm:inline">{currentThread.participant_handle}</span>
                      </div>
                      <div className="text-[9.5px] sm:text-[10px] text-emerald-700 dark:text-emerald-400 font-mono leading-snug">
                        {currentThread.participant_role}
                      </div>
                    </div>
                  </div>
                  <span className="text-[9px] font-mono font-bold text-slate-400 uppercase hidden md:inline">
                    End-to-End Civic Channel
                  </span>
                </div>

                <div className="flex-1 p-4 overflow-y-auto space-y-2.5">
                  {currentThread.messages.map((m) => (
                    <div
                      key={m.id}
                      className={`flex flex-col max-w-[84%] ${
                        m.sender === 'me' ? 'ml-auto items-end' : 'mr-auto items-start'
                      }`}
                    >
                      <div
                        className={`px-3.5 py-2.5 rounded-xl text-xs leading-relaxed space-y-2 ${
                          m.sender === 'me'
                            ? 'bg-emerald-600 text-white rounded-br-xs'
                            : 'bg-[#f8f9fa] dark:bg-[#0e1116] text-slate-900 dark:text-slate-100 rounded-bl-xs border border-[#e3e6ea] dark:border-[#262b36]'
                        }`}
                      >
                        <div>{m.body}</div>

                        {/* Render Multimedia Attachments in DM Bubble */}
                        {m.media && m.media.length > 0 && (
                          <div className="space-y-1.5 pt-1">
                            {m.media.map((att, idx) => (
                              <div
                                key={idx}
                                className="p-2 rounded-lg bg-black/15 border border-white/15 flex items-center gap-2 text-[10.5px] font-mono"
                              >
                                {att.dataUrl ? (
                                  <img
                                    src={att.dataUrl}
                                    alt={att.name}
                                    className="w-10 h-10 rounded object-cover shrink-0"
                                  />
                                ) : att.type === 'video' ? (
                                  <Video size={13} className="shrink-0" />
                                ) : (
                                  <FileText size={13} className="shrink-0" />
                                )}
                                <div className="min-w-0 flex-1">
                                  <div className="font-semibold break-all leading-snug">{att.name}</div>
                                  <div className="text-[9px] opacity-80 uppercase">{att.type} · {att.size}</div>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}

                        {m.voice_note && (
                          <div className="px-2.5 py-1.5 rounded-lg bg-black/15 border border-white/15 flex items-center gap-2 text-[10px] font-mono">
                            <Mic size={12} />
                            <span>Voice Note Recording (0:18) · Audio Verified</span>
                          </div>
                        )}

                        {m.gps && (
                          <div className="px-2.5 py-1.5 rounded-lg bg-black/15 border border-white/15 flex items-center gap-1.5 text-[10px] font-mono">
                            <MapPin size={12} />
                            <span>GPS Pin: {m.gps.lat.toFixed(4)}, {m.gps.lng.toFixed(4)}</span>
                          </div>
                        )}
                      </div>
                      <span className="text-[9px] font-mono text-slate-400 mt-0.5">
                        {m.sender_name} · {m.created_at}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Staged DM Multimedia Strip */}
                {(dmMedia.length > 0 || dmVoiceNote || dmGps) && (
                  <div className="px-3 py-2 border-t border-[#e3e6ea] dark:border-[#262b36] bg-[#f8f9fa] dark:bg-[#0e1116] flex flex-wrap items-center gap-1.5">
                    {dmMedia.map((att, idx) => (
                      <span
                        key={idx}
                        className="px-2 py-1 rounded-md bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] text-[10px] font-mono flex items-center gap-1.5"
                      >
                        <span>{att.name}</span>
                        <button
                          type="button"
                          onClick={() => setDmMedia((prev) => prev.filter((_, i) => i !== idx))}
                          className="text-slate-400 hover:text-rose-500 cursor-pointer"
                        >
                          <X size={11} />
                        </button>
                      </span>
                    ))}
                    {dmVoiceNote && (
                      <span className="px-2 py-1 rounded-md bg-amber-500/15 border border-amber-500/30 text-amber-700 dark:text-amber-300 text-[10px] font-mono flex items-center gap-1.5">
                        <Mic size={11} />
                        <span>Voice Note (0:18)</span>
                        <button type="button" onClick={() => setDmVoiceNote(false)} className="cursor-pointer">
                          <X size={11} />
                        </button>
                      </span>
                    )}
                    {dmGps && (
                      <span className="px-2 py-1 rounded-md bg-emerald-500/15 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-[10px] font-mono flex items-center gap-1.5">
                        <MapPin size={11} />
                        <span>GPS ({dmGps.lat.toFixed(3)}, {dmGps.lng.toFixed(3)})</span>
                        <button type="button" onClick={() => setDmGps(null)} className="cursor-pointer">
                          <X size={11} />
                        </button>
                      </span>
                    )}
                  </div>
                )}

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!dmInput.trim() && dmMedia.length === 0 && !dmVoiceNote && !dmGps) return;
                    sendDirectMessage(currentThread.thread_id, dmInput.trim(), {
                      media: dmMedia.length > 0 ? dmMedia : undefined,
                      voice_note: dmVoiceNote || undefined,
                      gps: dmGps || undefined,
                    });
                    setDmInput('');
                    setDmMedia([]);
                    setDmVoiceNote(false);
                    setDmGps(null);
                  }}
                  className="p-3 border-t border-[#e3e6ea] dark:border-[#262b36] bg-[#f8f9fa] dark:bg-[#0e1116] space-y-2"
                >
                  {/* 5-Channel Multimedia Bar in Direct Messages */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    <label className="cursor-pointer px-2 py-1 rounded-md bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] hover:border-emerald-500 text-[10px] font-mono font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1">
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        className="hidden"
                        onChange={(e) => handleDmFileSelect(e, 'image')}
                      />
                      <ImageIcon size={11} className="text-emerald-600 dark:text-emerald-400" />
                      <span>Photo</span>
                    </label>

                    <label className="cursor-pointer px-2 py-1 rounded-md bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] hover:border-emerald-500 text-[10px] font-mono font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1">
                      <input
                        type="file"
                        accept="video/*"
                        multiple
                        className="hidden"
                        onChange={(e) => handleDmFileSelect(e, 'video')}
                      />
                      <Video size={11} className="text-rose-600 dark:text-rose-400" />
                      <span>Video</span>
                    </label>

                    <button
                      type="button"
                      onClick={() => {
                        setDmRecordingVoice(true);
                        setTimeout(() => {
                          setDmRecordingVoice(false);
                          setDmVoiceNote(true);
                          toast('Voice note recorded for Direct Message', 'emerald');
                        }, 1000);
                      }}
                      className={`px-2 py-1 rounded-md border text-[10px] font-mono font-semibold flex items-center gap-1 cursor-pointer ${
                        dmRecordingVoice || dmVoiceNote
                          ? 'bg-amber-500/15 border-amber-500/40 text-amber-700 dark:text-amber-300'
                          : 'bg-white dark:bg-[#161a22] border-[#e3e6ea] dark:border-[#262b36] text-slate-700 dark:text-slate-200 hover:border-emerald-500'
                      }`}
                    >
                      <Mic size={11} className="text-amber-600 dark:text-amber-400" />
                      <span>{dmRecordingVoice ? 'Rec...' : 'Voice'}</span>
                    </button>

                    <label className="cursor-pointer px-2 py-1 rounded-md bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] hover:border-emerald-500 text-[10px] font-mono font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1">
                      <input
                        type="file"
                        accept=".pdf,.doc,.docx,application/pdf"
                        multiple
                        className="hidden"
                        onChange={(e) => handleDmFileSelect(e, 'doc')}
                      />
                      <FileText size={11} className="text-indigo-600 dark:text-indigo-400" />
                      <span>Doc/PDF</span>
                    </label>

                    <button
                      type="button"
                      onClick={() => {
                        setDmGps({ lat: 0.3476, lng: 32.5825, label: 'Verified Parish GPS' });
                        toast('Attached live GPS pin to Direct Message', 'emerald');
                      }}
                      className={`px-2 py-1 rounded-md border text-[10px] font-mono font-semibold flex items-center gap-1 cursor-pointer ${
                        dmGps
                          ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-700 dark:text-emerald-300'
                          : 'bg-white dark:bg-[#161a22] border-[#e3e6ea] dark:border-[#262b36] text-slate-700 dark:text-slate-200 hover:border-emerald-500'
                      }`}
                    >
                      <MapPin size={11} className="text-emerald-600 dark:text-emerald-400" />
                      <span>GPS Pin</span>
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={dmInput}
                      onChange={(e) => setDmInput(e.target.value)}
                      placeholder={`Message ${currentThread.participant_name} or send multimedia evidence...`}
                      className="flex-1 bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] rounded-lg px-3.5 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-mono font-semibold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Send size={13} />
                      <span>Send</span>
                    </button>
                  </div>
                </form>
              </div>
            ) : (
              <div className="hidden sm:flex flex-1 items-center justify-center p-6 text-center text-xs text-slate-400">
                Select a contact from the inbox list to view conversation
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  // 3. PUBLIC CITIZEN WATCHDOG PROFILE MODAL
  const renderPublicProfileModal = () => {
    if (!publicProfileCitizen) return null;
    const cName = publicProfileCitizen.name;
    const handle = `@${cName.toLowerCase().replace(/[^a-z0-9]/g, '_')}`;
    const cCountry = publicProfileCitizen.country || activeUser.country || 'UG';
    const cInfo = COUNTRIES[cCountry] || COUNTRIES.UG;
    const isFollowing = followingCitizens.includes(cName);
    const isMuted = mutedAuthors.includes(cName);
    const isBlocked = blockedAuthors.includes(cName);
    const citizenPosts = posts.filter(
      (p) => !p.anonymous && p.citizen_name.toLowerCase() === cName.toLowerCase()
    );

    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-950/75 backdrop-blur-sm animate-fade-in">
        <div className="bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] rounded-xl max-w-lg w-full max-h-[88vh] flex flex-col shadow-2xl overflow-hidden text-slate-900 dark:text-slate-100">
          <div className="p-5 bg-[#f8f9fa] dark:bg-[#0e1116] border-b border-[#e3e6ea] dark:border-[#262b36] text-slate-900 dark:text-white relative">
            <button
              type="button"
              onClick={() => setPublicProfileCitizen(null)}
              className="absolute top-4 right-4 w-8 h-8 rounded-lg bg-[#f1f3f4] dark:bg-[#1e232d] hover:bg-slate-200 dark:hover:bg-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-300 cursor-pointer"
            >
              <X size={16} strokeWidth={1.75} />
            </button>

            <div className="flex items-center gap-3.5">
              <div className="w-14 h-14 rounded-xl bg-emerald-500/15 border border-emerald-500/40 flex items-center justify-center text-xl font-bold text-emerald-700 dark:text-emerald-300">
                {cName.slice(0, 2).toUpperCase()}
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <h3 className="text-base font-bold">{cName}</h3>
                  <ShieldCheck size={16} strokeWidth={1.75} className="text-emerald-600 dark:text-emerald-400" />
                </div>
                <div className="text-xs font-mono text-emerald-700 dark:text-emerald-400">{handle} · {cCountry} · {cInfo.name}</div>
                <div className="text-[11px] text-slate-600 dark:text-slate-300 mt-1">
                  {publicProfileCitizen.profession || 'Verified Community Watchdog & Civic Reporter'}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-5 mt-4 pt-3 border-t border-white/10 text-xs font-mono">
              <div>
                <strong className="text-white">{publicProfileCitizen.score || 840}</strong>{' '}
                <span className="text-slate-400">CivicScore XP</span>
              </div>
              <div>
                <strong className="text-white">{142 + (isFollowing ? 1 : 0)}</strong>{' '}
                <span className="text-slate-400">Followers</span>
              </div>
              <div>
                <strong className="text-white">{citizenPosts.length || 1}</strong>{' '}
                <span className="text-slate-400">Dispatches</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 mt-3.5">
              <button
                type="button"
                onClick={() => toggleFollowCitizen(cName)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all ${
                  isFollowing
                    ? 'bg-emerald-500 text-slate-950'
                    : 'bg-white text-slate-950 hover:bg-emerald-400'
                }`}
              >
                {isFollowing ? <UserCheck size={14} /> : <UserPlus size={14} />}
                <span>{isFollowing ? 'Following Watchdog' : 'Follow Watchdog'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setPublicProfileCitizen(null);
                  openDmWithCitizen(cName, publicProfileCitizen.profession || 'Community Watchdog', cCountry);
                }}
                className="px-3.5 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <MessageSquare size={13} />
                <span>Direct Message</span>
              </button>

              <button
                type="button"
                onClick={() => toggleMuteAuthor(cName)}
                className="px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-slate-200 text-[11px] font-mono flex items-center gap-1 cursor-pointer"
                title="Mute this user's dispatches"
              >
                <VolumeX size={12} />
                <span>{isMuted ? 'Unmute' : 'Mute'}</span>
              </button>

              <button
                type="button"
                onClick={() => toggleBlockAuthor(cName)}
                className="px-2.5 py-1.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-200 text-[11px] font-mono flex items-center gap-1 cursor-pointer"
                title="Block this user"
              >
                <Ban size={12} />
                <span>{isBlocked ? 'Unblock' : 'Block'}</span>
              </button>
            </div>
          </div>

          <div className="p-4 overflow-y-auto flex-1 space-y-2.5">
            <div className="text-[10px] font-mono font-bold uppercase text-slate-500">
              Public Dispatches by {cName} ({citizenPosts.length})
            </div>
            {citizenPosts.length === 0 ? (
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 text-xs text-slate-500 text-center">
                No public non-anonymous dispatches found in current feed cache.
              </div>
            ) : (
              citizenPosts.map((p) => (
                <div
                  key={p.id}
                  onClick={() => {
                    setPublicProfileCitizen(null);
                    setActivePost(p);
                    go('post_detail');
                  }}
                  className="p-3 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-emerald-500 transition-all cursor-pointer space-y-1"
                >
                  <div className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400 font-bold">
                    #{p.id.slice(-6).toUpperCase()} · {getDept(p.country, p.dept).name}
                  </div>
                  <div className="text-xs font-black">{p.title}</div>
                  <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">{p.body}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    );
  };

  // 4. QUOTE-DISPATCH, SOCIAL SHARE, COMMUNITY NOTE & SAFETY MODAL
  const renderSocialActionModal = () => {
    if (!socialModalPost) return null;
    const p = socialModalPost;
    const dept = getDept(p.country, p.dept);
    const shareUrl = `${window.location.origin}/?ticket=${encodeURIComponent(p.id)}`;
    const shareText = `[CivicDuty ${p.country}] ${p.title} — Monitored Desk: ${dept.name} (#${p.id.slice(-6).toUpperCase()})`;
    const isBookmarked = bookmarks.includes(p.id);

    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-950/75 backdrop-blur-sm animate-fade-in">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-lg w-full max-h-[88vh] flex flex-col shadow-2xl overflow-hidden text-slate-900 dark:text-slate-100">
          <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-950/60">
            <h3 className="text-sm font-black flex items-center gap-2">
              <Share2 size={16} className="text-emerald-600" />
              <span>Amplify, Quote, Fact-Check &amp; Share Dispatch</span>
            </h3>
            <button
              type="button"
              onClick={() => setSocialModalPost(null)}
              className="w-8 h-8 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
            >
              <X size={16} />
            </button>
          </div>

          <div className="px-4 py-2 border-b border-slate-200 dark:border-slate-800 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {[
              { id: 'share', label: 'Share & Bookmark', icon: Share2 },
              { id: 'quote', label: 'Quote-Dispatch', icon: Repeat2 },
              { id: 'community_note', label: 'Community Note', icon: FileCheck2 },
              { id: 'safety', label: 'Mute / Report', icon: Flag },
            ].map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setSocialModalTab(t.id as any)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer shrink-0 ${
                    socialModalTab === t.id
                      ? 'bg-slate-900 dark:bg-emerald-500 text-white dark:text-slate-950'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  <Icon size={12} />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>

          <div className="p-4 overflow-y-auto space-y-4">
            {/* Referenced Post Snippet */}
            <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1">
              <div className="text-[10px] font-mono text-emerald-700 dark:text-emerald-400 font-bold">
                {dept.name} · #{p.id.slice(-6).toUpperCase()} · {p.citizen_name}
              </div>
              <div className="text-xs font-black">{p.title}</div>
              <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">{p.body}</p>
            </div>

            {socialModalTab === 'share' && (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => toggleBookmark(p.id)}
                    className={`p-3 rounded-2xl border text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition-all ${
                      isBookmarked
                        ? 'bg-amber-500/15 border-amber-500 text-amber-800 dark:text-amber-300'
                        : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    <Bookmark size={15} />
                    <span>{isBookmarked ? 'Saved in Bookmarks' : 'Bookmark Dossier'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(`${shareText}\n${shareUrl}`);
                      setCopiedLink(true);
                      toast('Dispatch link & citation copied to clipboard!', 'emerald');
                      setTimeout(() => setCopiedLink(false), 2000);
                    }}
                    className="p-3 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
                  >
                    {copiedLink ? <Check size={15} className="text-emerald-500" /> : <Copy size={15} />}
                    <span>{copiedLink ? 'Link Copied!' : 'Copy Permalink'}</span>
                  </button>
                </div>

                <div className="text-[10px] font-mono uppercase font-bold text-slate-500 pt-1">
                  Cross-Platform Global Syndication
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {[
                    {
                      label: 'WhatsApp',
                      href: `https://wa.me/?text=${encodeURIComponent(shareText + ' ' + shareUrl)}`,
                    },
                    {
                      label: 'X / Twitter',
                      href: `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`,
                    },
                    {
                      label: 'Telegram',
                      href: `https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(shareText)}`,
                    },
                  ].map((net) => (
                    <a
                      key={net.label}
                      href={net.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-emerald-500 text-xs font-bold flex items-center justify-center gap-1.5"
                    >
                      <span>{net.label}</span>
                      <ExternalLink size={12} />
                    </a>
                  ))}
                </div>
              </div>
            )}

            {socialModalTab === 'quote' && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!quoteBody.trim() && quoteMedia.length === 0) {
                    toast('Please add your commentary or multimedia for the Quote-Dispatch', 'amber');
                    return;
                  }
                  createQuoteDispatch(
                    p,
                    quoteTitle.trim() || `Re: ${p.title}`,
                    quoteBody.trim() || 'Attached multimedia field evidence.',
                    {
                      media: quoteMedia.length > 0 ? quoteMedia : undefined,
                      voice_note: quoteVoiceNote || undefined,
                      gps: quoteGps || undefined,
                    }
                  );
                  setQuoteTitle('');
                  setQuoteBody('');
                  setQuoteMedia([]);
                  setQuoteVoiceNote(false);
                  setQuoteGps(null);
                  setSocialModalPost(null);
                }}
                className="space-y-3"
              >
                <div>
                  <label className="text-[10px] font-mono uppercase font-bold text-slate-500 block mb-1">
                    Quote Headline (Optional)
                  </label>
                  <input
                    type="text"
                    value={quoteTitle}
                    onChange={(e) => setQuoteTitle(e.target.value)}
                    placeholder={`Re: ${p.title}`}
                    className="w-full bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] rounded-lg px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-mono uppercase font-bold text-slate-500 block mb-1">
                    Your Watchdog Commentary &amp; Multimedia Evidence *
                  </label>
                  <textarea
                    rows={3}
                    value={quoteBody}
                    onChange={(e) => setQuoteBody(e.target.value)}
                    placeholder="Add local context, corroborate with field photos/video/audio, or tag @Ministry #CivicAccountability..."
                    className="w-full bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] rounded-lg p-3 text-xs"
                  />
                </div>

                {/* 5-Channel Multimedia Toolbar for Quote-Dispatch */}
                <div className="flex flex-wrap items-center gap-1.5">
                  <label className="cursor-pointer px-2.5 py-1.5 rounded-lg bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] hover:border-emerald-500 text-[10px] font-mono font-semibold flex items-center gap-1">
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      className="hidden"
                      onChange={(e) => handleQuoteFileSelect(e, 'image')}
                    />
                    <ImageIcon size={11} className="text-emerald-600 dark:text-emerald-400" />
                    <span>Photo</span>
                  </label>

                  <label className="cursor-pointer px-2.5 py-1.5 rounded-lg bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] hover:border-emerald-500 text-[10px] font-mono font-semibold flex items-center gap-1">
                    <input
                      type="file"
                      accept="video/*"
                      multiple
                      className="hidden"
                      onChange={(e) => handleQuoteFileSelect(e, 'video')}
                    />
                    <Video size={11} className="text-rose-600 dark:text-rose-400" />
                    <span>Video</span>
                  </label>

                  <button
                    type="button"
                    onClick={() => {
                      setQuoteVoiceNote(!quoteVoiceNote);
                      toast(!quoteVoiceNote ? 'Voice note attached to Quote-Dispatch' : 'Voice note removed', 'emerald');
                    }}
                    className={`px-2.5 py-1.5 rounded-lg border text-[10px] font-mono font-semibold flex items-center gap-1 cursor-pointer ${
                      quoteVoiceNote
                        ? 'bg-amber-500/15 border-amber-500/40 text-amber-700 dark:text-amber-300'
                        : 'bg-[#f8f9fa] dark:bg-[#0e1116] border-[#e3e6ea] dark:border-[#262b36]'
                    }`}
                  >
                    <Mic size={11} className="text-amber-600 dark:text-amber-400" />
                    <span>Voice Note</span>
                  </button>

                  <label className="cursor-pointer px-2.5 py-1.5 rounded-lg bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] hover:border-emerald-500 text-[10px] font-mono font-semibold flex items-center gap-1">
                    <input
                      type="file"
                      accept=".pdf,.doc,.docx,application/pdf"
                      multiple
                      className="hidden"
                      onChange={(e) => handleQuoteFileSelect(e, 'doc')}
                    />
                    <FileText size={11} className="text-indigo-600 dark:text-indigo-400" />
                    <span>Doc/PDF</span>
                  </label>

                  <button
                    type="button"
                    onClick={() => {
                      setQuoteGps(quoteGps ? null : { lat: 0.3476, lng: 32.5825 });
                      toast(!quoteGps ? 'GPS coordinates pinned to Quote-Dispatch' : 'GPS pin removed', 'emerald');
                    }}
                    className={`px-2.5 py-1.5 rounded-lg border text-[10px] font-mono font-semibold flex items-center gap-1 cursor-pointer ${
                      quoteGps
                        ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-700 dark:text-emerald-300'
                        : 'bg-[#f8f9fa] dark:bg-[#0e1116] border-[#e3e6ea] dark:border-[#262b36]'
                    }`}
                  >
                    <MapPin size={11} className="text-emerald-600 dark:text-emerald-400" />
                    <span>GPS Pin</span>
                  </button>
                </div>

                {quoteMedia.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {quoteMedia.map((m, idx) => (
                      <span
                        key={idx}
                        className="px-2 py-1 rounded bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] text-[10px] font-mono flex items-center gap-1"
                      >
                        <span>{m.name}</span>
                        <button
                          type="button"
                          onClick={() => setQuoteMedia((prev) => prev.filter((_, i) => i !== idx))}
                          className="text-slate-400 hover:text-rose-500 cursor-pointer"
                        >
                          <X size={10} />
                        </button>
                      </span>
                    ))}
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold uppercase tracking-wider font-mono cursor-pointer"
                >
                  Publish Multimedia Quote-Dispatch to Live Feed
                </button>
              </form>
            )}

            {socialModalTab === 'community_note' && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!noteBody.trim()) return;
                  addCommunityNote(p.id, noteBody.trim(), noteSource.trim());
                  setNoteBody('');
                  setNoteSource('');
                  setSocialModalPost(null);
                }}
                className="space-y-3"
              >
                <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-300 dark:border-amber-800 text-[11px] text-amber-900 dark:text-amber-200">
                  <strong>Citizen Community Notes:</strong> Add neutral, fact-checked context, budget references, or official procurement links to help readers understand this dispatch.
                </div>
                <div>
                  <label className="text-[10px] font-mono uppercase font-bold text-slate-500 block mb-1">
                    Fact-Check / Context Note *
                  </label>
                  <textarea
                    rows={3}
                    value={noteBody}
                    onChange={(e) => setNoteBody(e.target.value)}
                    placeholder="e.g. This road contract was awarded under FY2025/26 Quarter 2 Municipal Road Fund..."
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl p-3 text-xs"
                    required
                  />
                </div>
                <div>
                  <label className="text-[10px] font-mono uppercase font-bold text-slate-500 block mb-1">
                    Verification Source / Reference (Optional)
                  </label>
                  <input
                    type="text"
                    value={noteSource}
                    onChange={(e) => setNoteSource(e.target.value)}
                    placeholder="e.g. Auditor General Report / Municipal Tender Portal"
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-black uppercase tracking-wider font-mono cursor-pointer"
                >
                  Attach Verified Community Note (+15 XP)
                </button>
              </form>
            )}

            {socialModalTab === 'safety' && (
              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={() => {
                    toggleMuteAuthor(p.citizen_name);
                    setSocialModalPost(null);
                  }}
                  className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-left text-xs font-bold flex items-center justify-between cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <VolumeX size={15} className="text-slate-500" />
                    <span>Mute dispatches from {p.citizen_name}</span>
                  </span>
                  <span className="text-[10px] font-mono text-slate-400">Hide from feed</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    toggleBlockAuthor(p.citizen_name);
                    setSocialModalPost(null);
                  }}
                  className="w-full p-3 rounded-xl border border-rose-200 dark:border-rose-900/60 hover:bg-rose-50 dark:hover:bg-rose-950/30 text-left text-xs font-bold text-rose-700 dark:text-rose-300 flex items-center justify-between cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <Ban size={15} />
                    <span>Block {p.citizen_name}</span>
                  </span>
                  <span className="text-[10px] font-mono">Block author</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    toast('Report logged with CivicDuty Trust & Safety Moderation Desk.', 'emerald');
                    setSocialModalPost(null);
                  }}
                  className="w-full p-3 rounded-xl border border-amber-200 dark:border-amber-900/60 hover:bg-amber-50 dark:hover:bg-amber-950/30 text-left text-xs font-bold text-amber-800 dark:text-amber-300 flex items-center justify-between cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <AlertTriangle size={15} />
                    <span>Flag Dispatch for Misinformation / Abuse</span>
                  </span>
                  <span className="text-[10px] font-mono">Moderation Queue</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  // 5. LIVE DIGITAL BARAZA / TOWN HALL VIDEO + AUDIO BROADCAST MODAL — Sovereign Deck
  const renderTownHallModal = () => {
    if (!activeTownHall || barazaMinimized) return null;
    const th: TownHallSession = activeTownHall;
    const cInfo = COUNTRIES[th.country] || COUNTRIES.UG;
    const isVideoStage = (th.has_video ?? true) && barazaViewMode === 'video';
    const raisedHandsCount = barazaHands.filter((h) => h.status === 'raised').length;

    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-5 bg-slate-950/80 backdrop-blur-md animate-fade-in">
        <div className="bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] rounded-2xl max-w-2xl w-full max-h-[94vh] flex flex-col shadow-2xl overflow-hidden text-slate-900 dark:text-slate-100">
          {/* Studio Top Header Bar */}
          <div className="px-4 py-2.5 bg-[#f8f9fa] dark:bg-[#0e1116] border-b border-[#e3e6ea] dark:border-[#262b36] flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-2 min-w-0 flex-wrap">
              <span className="px-2 py-0.5 rounded bg-rose-600 text-white text-[9px] font-mono font-bold uppercase flex items-center gap-1 shrink-0">
                {th.has_video ? <Video size={10} strokeWidth={2} /> : <Radio size={10} strokeWidth={2} />}
                <span>{th.has_video ? 'LIVE VIDEO BARAZA' : 'LIVE AUDIO BARAZA'}</span>
              </span>

              {/* Live Broadcast Recording Counter */}
              <span className="px-2 py-0.5 rounded bg-rose-950/80 border border-rose-500/40 text-rose-300 text-[9px] font-mono font-bold flex items-center gap-1 shrink-0">
                <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-ping" />
                <span>{formatBroadcastTimer(broadcastDurationSec)} · REC</span>
              </span>

              <span className="text-[11px] font-mono text-slate-600 dark:text-slate-400 leading-snug">
                {th.country} · {cInfo.name} · <strong className="text-emerald-700 dark:text-emerald-400">{th.topic_tag}</strong>
              </span>
            </div>

            <div className="flex items-center gap-1.5 shrink-0 flex-wrap">
              {/* Host Stage Moderation Deck Toggle */}
              {isHost && (
                <button
                  type="button"
                  onClick={() => setShowModerationPanel(!showModerationPanel)}
                  className={`px-2.5 py-1 rounded-lg border text-[10px] font-mono font-semibold flex items-center gap-1 cursor-pointer transition-colors ${
                    showModerationPanel
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-white dark:bg-[#161a22] border-[#e3e6ea] dark:border-[#262b36] text-slate-700 dark:text-slate-200 hover:border-emerald-500'
                  }`}
                  title="Open Host Moderation Stage Deck & Floor Queue"
                >
                  <SlidersHorizontal size={11} />
                  <span>Stage Floor</span>
                  {raisedHandsCount > 0 && (
                    <span className="px-1.5 py-0.2 rounded-full bg-amber-500 text-slate-950 text-[8.5px] font-mono font-bold">
                      {raisedHandsCount}
                    </span>
                  )}
                </button>
              )}

              {/* Switch between HD Video Stage and Low-Data Audio Mode */}
              <button
                type="button"
                onClick={() => setBarazaViewMode(barazaViewMode === 'video' ? 'audio' : 'video')}
                className="px-2.5 py-1 rounded-lg bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] hover:border-emerald-500 text-slate-700 dark:text-slate-200 text-[10px] font-mono font-semibold flex items-center gap-1 cursor-pointer"
                title="Switch between Live Video Feed and Low-Data 2G/3G Audio Mode"
              >
                {barazaViewMode === 'video' ? <Radio size={11} /> : <Video size={11} />}
                <span className="hidden sm:inline">{barazaViewMode === 'video' ? '2G/3G Radio' : 'HD Video'}</span>
              </button>

              {/* Minimize to Persistent Background Mini-Player (Like Twitter / X Spaces) */}
              <button
                type="button"
                onClick={() => {
                  setBarazaMinimized(true);
                  toast('Live Baraza minimized to background audio player', 'info');
                }}
                className="px-2.5 py-1 rounded-lg bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] hover:border-emerald-500 text-slate-700 dark:text-slate-200 text-[10px] font-mono font-semibold flex items-center gap-1 cursor-pointer transition-colors"
                title="Minimize and continue browsing feed"
              >
                <ChevronDown size={12} />
                <span>Minimize</span>
              </button>

              {/* Conclude and Archive into Certified Public Record on Feed */}
              {isHost && (
                <button
                  type="button"
                  onClick={() => {
                    const archivePost: Post = {
                      id: `baraza-rec-${Date.now()}`,
                      country: th.country || 'UG',
                      dept: 'mowt',
                      lane: 'civic',
                      territory: {
                        district: gov.sampleJurisdictions[0] || cInfo.name,
                        subcounty: `${gov.sampleJurisdictions[1] || cInfo.name} ${gov.tier2UnitLabel}`,
                        parish: `${gov.sampleJurisdictions[0] || cInfo.name} ${gov.tier1UnitLabel}`,
                      },
                      citizen_id: activeUser.id,
                      citizen_name: th.host_name,
                      citizen_rank: 'Accountability Lead',
                      anonymous: false,
                      category: 'other',
                      title: `[CIVIC BARAZA RECORD] ${th.title}`,
                      body: `Official recorded proceedings from ${th.dept_name} Town Hall session. Topic Tag: ${th.topic_tag}. Presided by ${th.host_name} with ${th.listeners_count} citizens tuned in. Broadcast duration: ${formatBroadcastTimer(broadcastDurationSec)}. Certified verbatim citizen floor testimony and forensic audit transcript recorded.`,
                      location: `${cInfo.name} National Hearing Studio`,
                      source: 'web',
                      media: [
                        {
                          type: 'voice',
                          duration: formatBroadcastTimer(broadcastDurationSec),
                          caption: 'Live Town Hall Audio & Statutory Transcript',
                        },
                      ],
                      voice_note: {
                        duration: formatBroadcastTimer(broadcastDurationSec),
                        language: `${cInfo.name} Official Hearing Audio`,
                        transcript: `Official live proceedings recorded from ${th.dept_name} Town Hall session. Topic: ${th.topic_tag}. Presided by ${th.host_name} with ${th.listeners_count} citizens tuned in.`,
                      },
                      status: 'resolved',
                      created_at: new Date().toISOString(),
                      comments: [],
                      upvotes: 64,
                      downvotes: 0,
                    };
                    setPosts((prev) => [archivePost, ...prev]);
                    concludeTownHallSession(th.id);
                    setBarazaMinimized(false);
                    toast('Live Baraza recorded & archived to Public Feed!', 'emerald');
                  }}
                  className="px-2 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-700 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-600 hover:text-white text-[10px] font-mono font-semibold flex items-center gap-1 cursor-pointer transition-colors"
                  title="Conclude Baraza & Publish Certified Record to Feed"
                >
                  <FileCheck2 size={11} />
                  <span className="hidden sm:inline">Conclude &amp; Archive</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  setActiveTownHall(null);
                  setBarazaMinimized(false);
                }}
                className="px-2.5 py-1 rounded-lg bg-rose-500/10 hover:bg-rose-600 text-rose-700 dark:text-rose-300 hover:text-white border border-rose-500/20 text-[10px] font-mono font-semibold transition-colors cursor-pointer"
              >
                Leave
              </button>
            </div>
          </div>

          {/* Room Switcher (Switch seamlessly between multiple live Barazas) */}
          {townHalls && townHalls.length > 1 && (
            <div className="px-4 py-1.5 border-b border-[#e3e6ea] dark:border-[#262b36] bg-white dark:bg-[#161a22] flex items-center gap-1.5 overflow-x-auto no-scrollbar shrink-0">
              <span className="text-[9px] font-mono uppercase text-slate-400 shrink-0">
                Live Rooms ({townHalls.length}):
              </span>
              {townHalls.map((room, rIdx) => (
                <button
                  key={room.id}
                  type="button"
                  onClick={() => setActiveTownHall(room)}
                  className={`px-2 py-0.5 rounded-lg text-[9.5px] font-mono font-semibold shrink-0 border cursor-pointer transition-colors flex items-center gap-1 ${
                    room.id === th.id
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-[#f8f9fa] dark:bg-[#0e1116] text-slate-600 dark:text-slate-300 border-[#e3e6ea] dark:border-[#262b36]'
                  }`}
                >
                  {room.has_video ? <Video size={9} /> : <Radio size={9} />}
                  <span>#{rIdx + 1} {room.topic_tag} ({room.listeners_count})</span>
                </button>
              ))}
            </div>
          )}

          {/* Pinned Evidence Banner (Pinned to Stage Screen for all Viewers) */}
          {th.pinned_evidence_title && (
            <div className="px-4 py-2 bg-amber-500/10 dark:bg-amber-950/40 border-b border-amber-500/30 flex items-center justify-between gap-2 shrink-0 animate-fade-in">
              <div className="flex items-center gap-2 min-w-0">
                <Pin size={13} className="text-amber-600 dark:text-amber-400 shrink-0 rotate-45" />
                <div className="min-w-0">
                  <span className="text-[9px] font-mono uppercase font-bold text-amber-700 dark:text-amber-300 block">
                    PINNED STAGE EVIDENCE · {th.pinned_evidence_badge || 'Citizen Field Proof'}
                  </span>
                  <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                    {th.pinned_evidence_title}
                  </p>
                </div>
              </div>
              {isHost && (
                <button
                  type="button"
                  onClick={() => {
                    updateTownHallSession(th.id, {
                      pinned_evidence_title: '',
                      pinned_evidence_badge: '',
                    });
                    toast('Evidence unpinned from stage screen', 'info');
                  }}
                  className="text-[10px] font-mono text-slate-400 hover:text-rose-500 cursor-pointer shrink-0"
                >
                  Unpin
                </button>
              )}
            </div>
          )}

          {/* Host Stage Moderation Deck Drawer */}
          {isHost && showModerationPanel && (
            <div className="p-3.5 bg-slate-900 text-white border-b border-slate-800 space-y-2.5 shrink-0 animate-slide-down">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <SlidersHorizontal size={13} className="text-emerald-400" />
                  <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-emerald-400">
                    Host Stage Deck &amp; Citizen Hand-Raise Queue
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      const mutedSpeakers = th.speakers.map((sp, idx) => (idx === 0 ? sp : { ...sp, speaking: false, is_muted: true }));
                      updateTownHallSession(th.id, { speakers: mutedSpeakers });
                      toast('Muted all floor participants on stage', 'amber');
                    }}
                    className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 text-[9.5px] font-mono cursor-pointer"
                  >
                    Mute Floor
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowModerationPanel(false)}
                    className="text-slate-400 hover:text-white cursor-pointer"
                  >
                    <X size={13} />
                  </button>
                </div>
              </div>

              {barazaHands.length === 0 ? (
                <div className="p-3 rounded-lg bg-slate-950/60 border border-slate-800 text-center text-[10.5px] font-mono text-slate-400">
                  No citizens currently raising their hand in the floor queue.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-40 overflow-y-auto pr-1">
                  {barazaHands.map((h) => (
                    <div
                      key={h.id}
                      className="p-2 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-between gap-2 text-xs"
                    >
                      <div className="min-w-0">
                        <div className="font-bold text-[11px] text-white flex items-center gap-1.5 leading-snug">
                          <Hand size={11} className="text-amber-400 shrink-0" />
                          <span>{h.userName}</span>
                        </div>
                        <div className="text-[9px] font-mono text-slate-400 leading-snug">
                          {h.userRole} · Status: <span className="text-emerald-400 font-semibold">{h.status}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        {h.status !== 'speaking' ? (
                          <button
                            type="button"
                            onClick={() => {
                              setTownHallHandRaiseInCloud(th.id, {
                                ...h,
                                status: 'speaking',
                                hasMic: true,
                              });
                              const exists = th.speakers.some((s) => s.name === h.userName);
                              if (!exists) {
                                const nextSpeakers = [
                                  ...th.speakers,
                                  { name: h.userName, role: `${h.userRole} · Floor Speaker`, speaking: true, video_on: h.hasVideo },
                                ];
                                updateTownHallSession(th.id, { speakers: nextSpeakers });
                              }
                              toast(`Granted stage microphone to ${h.userName}`, 'emerald');
                            }}
                            className="px-2 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white text-[9.5px] font-mono font-bold cursor-pointer"
                          >
                            Grant Mic
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setTownHallHandRaiseInCloud(th.id, {
                                ...h,
                                status: 'dismissed',
                                hasMic: false,
                              });
                              const filteredSpeakers = th.speakers.filter((s) => s.name !== h.userName);
                              updateTownHallSession(th.id, { speakers: filteredSpeakers });
                              toast(`Revoked stage microphone from ${h.userName}`, 'amber');
                            }}
                            className="px-2 py-1 rounded bg-rose-600/80 hover:bg-rose-600 text-white text-[9.5px] font-mono cursor-pointer"
                          >
                            Mute
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => {
                            deleteTownHallHandInCloud(th.id, h.id);
                            toast(`Removed ${h.userName} from hand queue`, 'info');
                          }}
                          className="p-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white cursor-pointer"
                          title="Dismiss from queue"
                        >
                          <X size={10} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Stage Metadata & Live Video / Audio Speakers Grid */}
          <div className="p-3 sm:p-4 border-b border-[#e3e6ea] dark:border-[#262b36] bg-white dark:bg-[#161a22] space-y-3 shrink-0">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100 leading-snug">
                  {th.title}
                </h3>
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                  <span>
                    Host: <strong className="text-slate-800 dark:text-slate-200">{th.host_name}</strong> ({th.dept_name})
                  </span>
                  <span>·</span>
                  <span className="text-emerald-700 dark:text-emerald-400 font-mono font-semibold">
                    {th.listeners_count + (handRaised ? 1 : 0)} tuned in
                  </span>
                  {th.video_stream_label && (
                    <>
                      <span>·</span>
                      <span className="text-[10px] font-mono text-rose-600 dark:text-rose-400 font-semibold">
                        {th.video_stream_label}
                      </span>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Live Video Feeds & Speaker Stage Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {th.speakers.map((sp, i) => {
                const isCurrentUserSpeaker = sp.name === activeUser.name || (i === 2 && !micMuted);
                const isSpeaking = sp.speaking || isCurrentUserSpeaker;
                const showCam = isVideoStage && (sp.video_on || (isCurrentUserSpeaker && cameraOn));
                return (
                  <div
                    key={i}
                    className={`rounded-xl border overflow-hidden transition-colors flex flex-col justify-between ${
                      isSpeaking
                        ? 'bg-[#0e1116] border-emerald-500 ring-1 ring-emerald-500/50'
                        : 'bg-[#f8f9fa] dark:bg-[#0e1116] border-[#e3e6ea] dark:border-[#262b36]'
                    }`}
                  >
                    {showCam ? (
                      <div className="h-28 bg-[#090d14] relative flex flex-col justify-between p-2 text-white">
                        {/* Simulated Live Camera Feed Viewport */}
                        <div className="flex items-center justify-between gap-1 z-10">
                          <span className="px-1.5 py-0.5 rounded bg-rose-600/90 text-[8px] font-mono font-bold uppercase flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping" />
                            <span>{sp.camera_label || 'LIVE CAM'}</span>
                          </span>
                          <span className="text-[8.5px] font-mono text-emerald-400 bg-black/60 px-1.5 py-0.5 rounded">
                            1080p HD
                          </span>
                        </div>

                        {/* Center Avatar & Animated Audio Equalizer Waveform */}
                        <div className="flex flex-col items-center justify-center my-auto z-10">
                          <div className="w-10 h-10 rounded-full bg-emerald-600/25 border border-emerald-400 flex items-center justify-center font-mono font-bold text-xs text-emerald-300 relative">
                            {sp.name.slice(0, 2).toUpperCase()}
                            {isSpeaking && (
                              <span className="absolute -bottom-1 w-2.5 h-2.5 rounded-full bg-emerald-400 border border-slate-900 animate-ping" />
                            )}
                          </div>

                          {/* Dynamic Frequency Waveform Indicator */}
                          {isSpeaking && (
                            <div className="flex items-end justify-center gap-0.5 h-3 mt-1.5">
                              {[0.4, 0.9, 0.6, 1.0, 0.5].map((scale, barIdx) => {
                                const heightPercent = Math.max(20, Math.min(100, Math.round((audioVolume || 45) * scale)));
                                return (
                                  <span
                                    key={barIdx}
                                    className="w-1 rounded-full bg-emerald-400 transition-all duration-75"
                                    style={{ height: `${heightPercent}%` }}
                                  />
                                );
                              })}
                            </div>
                          )}
                        </div>

                        <div className="flex items-center justify-between gap-1 text-[9px] font-mono text-slate-300 z-10 bg-black/60 px-2 py-1 rounded">
                          <span className="font-semibold leading-tight">{sp.name}</span>
                          <span className="text-emerald-400 flex items-center gap-0.5 shrink-0">
                            <Video size={9} /> Live
                          </span>
                        </div>
                      </div>
                    ) : (
                      <div className="p-3 text-center space-y-1.5">
                        <div
                          className={`w-9 h-9 rounded-lg mx-auto flex items-center justify-center font-mono font-bold text-xs border relative ${
                            isSpeaking
                              ? 'bg-emerald-600 text-white border-emerald-500'
                              : 'bg-white dark:bg-[#161a22] text-slate-700 dark:text-slate-300 border-[#e3e6ea] dark:border-[#262b36]'
                          }`}
                        >
                          {sp.name.slice(0, 2).toUpperCase()}
                        </div>

                        {/* Frequency Waveform on Audio-Only Avatar */}
                        {isSpeaking && (
                          <div className="flex items-end justify-center gap-0.5 h-2.5 mx-auto">
                            {[0.4, 0.9, 0.6, 1.0, 0.5].map((scale, barIdx) => {
                              const heightPercent = Math.max(25, Math.min(100, Math.round((audioVolume || 40) * scale)));
                              return (
                                <span
                                  key={barIdx}
                                  className="w-0.5 rounded-full bg-emerald-500 transition-all duration-75"
                                  style={{ height: `${heightPercent}%` }}
                                />
                              );
                            })}
                          </div>
                        )}

                        <div className="text-[11px] font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                          {sp.name}
                        </div>
                      </div>
                    )}

                    <div className="px-2.5 py-1.5 bg-white dark:bg-[#161a22] border-t border-[#e3e6ea] dark:border-[#262b36] flex flex-wrap items-center justify-between gap-1 text-[9px] font-mono">
                      <span className="text-slate-500 dark:text-slate-400 leading-snug">{sp.role}</span>
                      <span
                        className={`font-semibold flex items-center gap-0.5 shrink-0 ${
                          isSpeaking ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400'
                        }`}
                      >
                        <Mic size={9} />
                        <span>{isSpeaking ? 'Speaking' : 'Stage'}</span>
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Live Town Hall Floor Q&A Ledger */}
          <div className="p-3.5 sm:p-4 flex-1 overflow-y-auto space-y-2 bg-[#f8f9fa] dark:bg-[#0e1116]">
            <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400 font-semibold">
              <span>Live Citizen Floor Q&amp;A &amp; Multimedia Evidence ({barazaChat.length})</span>
              <span>SHA-256 Transcript Sync</span>
            </div>
            {barazaChat.map((c) => (
              <div
                key={c.id}
                className="p-2.5 rounded-lg bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] text-xs space-y-1 group"
              >
                <div className="flex items-center justify-between text-[10px] font-mono">
                  <span className="font-semibold text-emerald-700 dark:text-emerald-400">{c.sender}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-slate-400 dark:text-slate-500">{c.time}</span>
                    {isHost && c.mediaBadge && (
                      <button
                        type="button"
                        onClick={() => {
                          updateTownHallSession(th.id, {
                            pinned_evidence_title: c.text.slice(0, 180),
                            pinned_evidence_badge: c.mediaBadge || 'Citizen Evidence',
                          });
                          toast('Pinned citizen floor evidence to the main stage screen!', 'emerald');
                        }}
                        className="text-[9.5px] font-mono font-bold text-amber-600 dark:text-amber-400 hover:underline flex items-center gap-0.5 cursor-pointer"
                      >
                        <Pin size={10} className="rotate-45" />
                        <span>Pin to Stage</span>
                      </button>
                    )}
                  </div>
                </div>
                <p className="text-slate-700 dark:text-slate-200 leading-relaxed">{c.text}</p>
                {c.mediaBadge && (
                  <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] text-[9.5px] font-mono text-emerald-600 dark:text-emerald-400">
                    <Camera size={10} />
                    <span>{c.mediaBadge}</span>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Studio Bottom Video, Audio & Multimedia Controls */}
          <div className="p-3.5 border-t border-[#e3e6ea] dark:border-[#262b36] bg-white dark:bg-[#161a22] space-y-2.5 shrink-0">
            {/* Quick Multimedia Evidence Attachment for Live Baraza Floor */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[9.5px] font-mono text-slate-400 uppercase mr-1">Attach to Floor:</span>
              {[
                { label: 'Photo', badge: 'Live Photo Evidence Attached', icon: ImageIcon },
                { label: 'Video Clip', badge: 'Field Video Clip Attached', icon: Video },
                { label: 'Voice Note', badge: 'Audio Testimony Attached', icon: Mic },
                { label: 'Doc/PDF', badge: 'Procurement PDF Attached', icon: FileText },
                { label: 'GPS Pin', badge: 'Verified GPS Coordinates Attached', icon: MapPin },
              ].map((item) => {
                const Icon = item.icon;
                const isSel = barazaMediaTag === item.badge;
                return (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => {
                      setBarazaMediaTag(isSel ? null : item.badge);
                      if (!isSel) toast(`${item.label} staged for your Baraza floor contribution`, 'emerald');
                    }}
                    className={`px-2 py-1 rounded-md border text-[9.5px] font-mono font-semibold flex items-center gap-1 cursor-pointer ${
                      isSel
                        ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-700 dark:text-emerald-300'
                        : 'bg-[#f8f9fa] dark:bg-[#0e1116] border-[#e3e6ea] dark:border-[#262b36] text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    <Icon size={10} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!barazaQuestion.trim() && !barazaMediaTag) return;
                const newMsg = {
                  townHallId: th.id,
                  sender: `${activeUser.officer_name || activeUser.name || 'Verified Citizen'} (${activeUser.role_label || 'Citizen Watchdog'})`,
                  text: barazaQuestion.trim() || 'Submitted multimedia field evidence to the live Baraza stage.',
                  time: 'Just now',
                  mediaBadge: barazaMediaTag || undefined,
                  created_at: new Date().toISOString(),
                };
                setBarazaChat((prev) => [...prev, { id: 'bc-' + Date.now(), ...newMsg }]);
                sendTownHallMessageToCloud(th.id, newMsg).catch(() => {});
                setBarazaQuestion('');
                setBarazaMediaTag(null);
                toast('Contribution published live to town hall floor!', 'emerald');
              }}
              className="flex items-center gap-2"
            >
              <input
                type="text"
                value={barazaQuestion}
                onChange={(e) => setBarazaQuestion(e.target.value)}
                placeholder="Submit floor question, SLA inquiry, or multimedia evidence to stage..."
                className="flex-1 bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] rounded-lg px-3 py-2 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-emerald-500"
              />
              <button
                type="submit"
                className="px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-mono font-semibold cursor-pointer"
              >
                Send
              </button>
            </form>

            <div className="flex items-center justify-between gap-2 pt-0.5 flex-wrap">
              <div className="flex items-center gap-1.5 flex-wrap">
                <button
                  type="button"
                  onClick={() => {
                    setMicMuted(!micMuted);
                    toast(micMuted ? 'Microphone unmuted · Live Audio Streaming' : 'Microphone muted', 'emerald');
                  }}
                  className={`px-2.5 py-1.5 rounded-lg text-[10.5px] font-mono font-semibold flex items-center gap-1.5 border cursor-pointer transition-colors ${
                    !micMuted
                      ? 'bg-emerald-600 text-white border-emerald-600 ring-2 ring-emerald-500/30'
                      : 'bg-[#f8f9fa] dark:bg-[#0e1116] text-slate-700 dark:text-slate-300 border-[#e3e6ea] dark:border-[#262b36]'
                  }`}
                >
                  {micMuted ? <MicOff size={12} strokeWidth={1.75} /> : <Mic size={12} strokeWidth={1.75} />}
                  <span>{micMuted ? 'Mic Muted' : 'Mic Live'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setCameraOn(!cameraOn);
                    if (!cameraOn) setBarazaViewMode('video');
                    toast(
                      !cameraOn
                        ? 'Live Citizen Video Camera enabled on Baraza Stage!'
                        : 'Video Camera turned off',
                      'emerald'
                    );
                  }}
                  className={`px-2.5 py-1.5 rounded-lg text-[10.5px] font-mono font-semibold flex items-center gap-1.5 border cursor-pointer transition-colors ${
                    cameraOn
                      ? 'bg-rose-600 text-white border-rose-600'
                      : 'bg-[#f8f9fa] dark:bg-[#0e1116] text-slate-700 dark:text-slate-300 border-[#e3e6ea] dark:border-[#262b36]'
                  }`}
                >
                  {cameraOn ? <Video size={12} strokeWidth={1.75} /> : <VideoOff size={12} strokeWidth={1.75} />}
                  <span>{cameraOn ? 'Camera ON' : 'Join Video'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const myHandId = `hand-${activeUser.id}`;
                    if (!handRaised) {
                      setHandRaised(true);
                      setTownHallHandRaiseInCloud(th.id, {
                        id: myHandId,
                        townHallId: th.id,
                        userId: activeUser.id,
                        userName: activeUser.officer_name || activeUser.name || 'Citizen Watchdog',
                        userRole: activeUser.role_label || 'Citizen Observer',
                        status: 'raised',
                        hasMic: false,
                        hasVideo: false,
                        raised_at: new Date().toISOString(),
                      }).catch(() => {});
                      toast('Hand raised! Host moderator notified in the stage queue.', 'emerald');
                    } else {
                      setHandRaised(false);
                      deleteTownHallHandInCloud(th.id, myHandId).catch(() => {});
                      toast('Hand lowered', 'info');
                    }
                  }}
                  className={`px-2.5 py-1.5 rounded-lg text-[10.5px] font-mono font-semibold flex items-center gap-1.5 border cursor-pointer transition-colors ${
                    handRaised
                      ? 'bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/40 ring-2 ring-amber-500/30'
                      : 'bg-[#f8f9fa] dark:bg-[#0e1116] text-slate-700 dark:text-slate-300 border-[#e3e6ea] dark:border-[#262b36]'
                  }`}
                >
                  <Hand size={12} strokeWidth={1.75} />
                  <span>{handRaised ? 'Hand Raised' : 'Raise Hand'}</span>
                </button>
              </div>

              <span className="text-[10px] font-mono text-slate-400 dark:text-slate-500 hidden sm:inline">
                Real-Time Firestore Sync
              </span>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // 6. HOST / START NEW DIGITAL BARAZA STUDIO MODAL (WITH LIVE VIDEO, FIELD CAM & SCHEDULING OPTIONS)
  const renderHostBarazaModal = () => {
    if (!hostBarazaModalOpen) return null;
    const cCode = activeUser.country || 'UG';
    const cInfo = COUNTRIES[cCode] || COUNTRIES.UG;

    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-950/70 backdrop-blur-sm animate-fade-in">
        <div className="bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] rounded-xl max-w-md w-full shadow-2xl overflow-hidden text-slate-900 dark:text-slate-100">
          <div className="px-4 py-3.5 bg-[#f8f9fa] dark:bg-[#0e1116] border-b border-[#e3e6ea] dark:border-[#262b36] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                <Video size={14} strokeWidth={1.75} />
              </div>
              <div>
                <h3 className="text-xs sm:text-sm font-bold">Start Live Video or Audio Digital Baraza</h3>
                <p className="text-[10px] font-mono text-slate-500 dark:text-slate-400">
                  {cCode} · {cInfo.name} Public Broadcast Studio
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setHostBarazaModalOpen(false)}
              className="w-7 h-7 rounded-lg bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] flex items-center justify-center text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
            >
              <X size={14} strokeWidth={1.75} />
            </button>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!newBarazaTitle.trim()) {
                toast('Please enter a title for the Digital Baraza', 'amber');
                return;
              }
              createTownHall({
                title: newBarazaTitle,
                topic_tag: newBarazaTag,
                dept_name: newBarazaDept,
                co_host_name: newBarazaCoHost,
                has_video: newBarazaMode !== 'audio_low_data',
                broadcast_mode: newBarazaMode,
                category: conveningDeskRole === 'lc1' || conveningDeskRole === 'parish' ? 'near_me' : 'all',
                scheduled_at: scheduleForLater ? scheduledDateTime || new Date(Date.now() + 86400000).toISOString().slice(0, 16) : undefined,
              });
              setNewBarazaTitle('');
              setScheduleForLater(false);
              setScheduledDateTime('');
            }}
            className="p-4 space-y-3"
          >
            {/* Convening Desk / Authority Selector */}
            <div>
              <label className="text-[10px] font-mono uppercase font-semibold text-slate-500 dark:text-slate-400 block mb-1">
                Convene As (Government / Grassroots Desk)
              </label>
              <SearchableSelect
                value={conveningDeskRole}
                onChange={(val) => {
                  const role = val as any;
                  setConveningDeskRole(role);
                  const hub0 = gov.sampleJurisdictions[0] || gov.countryName;
                  if (role === 'lc1') {
                    setNewBarazaDept(isUg ? 'LC1 Village Council · Nakasero Cell' : `${gov.grassrootsUnits.villageLabel} · ${hub0}`);
                    setNewBarazaCoHost(isUg ? 'Kigozi Lawrence (LC1 Chairperson)' : `${countryPerks.sampleCitizens[0]?.name || 'Local Coordinator'} (${gov.grassrootsUnits.villageLabel})`);
                    setNewBarazaTag('#VillageBaraza');
                    setNewBarazaTitle(`${gov.grassrootsUnits.villageLabel} Baraza: Sanitation, Security & Service Alerts`);
                  } else if (role === 'parish') {
                    setNewBarazaDept(`${gov.tier1Short} / ${gov.fiscalProgramName} Desk`);
                    setNewBarazaCoHost(isUg ? 'Namyalo Christine (Parish Chief)' : `${gov.tier1Short} Officer (${hub0})`);
                    setNewBarazaTag(`#${gov.tier1UnitLabel.replace(/\s+/g, '')}Accountability`);
                    setNewBarazaTitle(`${gov.fiscalProgramName} & Statutory ${gov.tier1UnitLabel} Road SLA Assembly`);
                  } else if (role === 'subcounty') {
                    setNewBarazaDept(`${gov.tier2Short} / ${gov.tier2UnitLabel} Desk`);
                    setNewBarazaCoHost(`${gov.tier2Label} / ${gov.tier2UnitLabel} Engineer`);
                    setNewBarazaTag(`#${gov.tier2UnitLabel.replace(/\s+/g, '')}Works`);
                    setNewBarazaTitle(`${gov.tier2UnitLabel} Service Delivery Review`);
                  } else if (role === 'district') {
                    setNewBarazaDept(`${gov.tier3Label} (${gov.tier3Short}) Desk`);
                    setNewBarazaCoHost(`${gov.tier3Short} / ${gov.tier3UnitLabel} Executive Committee`);
                    setNewBarazaTag(`#${gov.tier3UnitLabel.replace(/\s+/g, '')}SLA`);
                    setNewBarazaTitle(`${gov.tier3UnitLabel} Executive Public Accountability Hearing`);
                  }
                }}
                ariaLabel="Convene As"
                placeholder="Select convening authority..."
                searchPlaceholder="Search authority level..."
                options={[
                  { value: 'lc1', label: `${isUg ? 'LC1 Village Chairperson' : gov.grassrootsUnits.villageLabel} (Grassroots Council · Auto-Pins to Near Me)` },
                  { value: 'parish', label: `${gov.tier1Label} / ${gov.tier1UnitLabel} Agent (Statutory Accounting Desk)` },
                  { value: 'subcounty', label: `${gov.tier2Label} / ${gov.tier2UnitLabel} Administration` },
                  { value: 'district', label: `${gov.tier3Label} (${gov.tier3Short}) / ${gov.tier3UnitLabel} Desk` },
                  { value: 'citizen', label: 'Verified Citizen Watchdog / Community Convener' },
                ]}
                triggerClassName="bg-[#f8f9fa] dark:bg-[#0e1116] font-mono"
              />
            </div>
            {/* Broadcast Timing: Live Now vs Scheduled */}
            <div className="flex items-center justify-between p-2 rounded-lg bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36]">
              <div className="flex items-center gap-2">
                <Calendar size={13} className="text-emerald-600 dark:text-emerald-400" />
                <span className="text-xs font-semibold">Broadcast Timing:</span>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setScheduleForLater(false)}
                  className={`px-2.5 py-1 rounded-md text-[10px] font-mono font-bold transition-colors cursor-pointer ${
                    !scheduleForLater
                      ? 'bg-rose-600 text-white'
                      : 'text-slate-500 dark:text-slate-400 hover:text-white'
                  }`}
                >
                  Live Now
                </button>
                <button
                  type="button"
                  onClick={() => setScheduleForLater(true)}
                  className={`px-2.5 py-1 rounded-md text-[10px] font-mono font-bold transition-colors cursor-pointer ${
                    scheduleForLater
                      ? 'bg-indigo-600 text-white'
                      : 'text-slate-500 dark:text-slate-400 hover:text-white'
                  }`}
                >
                  Schedule Later
                </button>
              </div>
            </div>

            {scheduleForLater && (
              <div className="space-y-1 animate-fade-in">
                <label className="text-[10px] font-mono uppercase font-semibold text-slate-500 dark:text-slate-400 block">
                  Select Broadcast Date &amp; Time *
                </label>
                <input
                  type="datetime-local"
                  value={scheduledDateTime}
                  onChange={(e) => setScheduledDateTime(e.target.value)}
                  className="w-full bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] rounded-lg px-3 py-2 text-xs font-mono text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                  required={scheduleForLater}
                />
              </div>
            )}

            {/* Broadcast Mode Selector: HD Video Stage vs Field Inspection Camera vs Low-Data Audio */}
            <div>
              <label className="text-[10px] font-mono uppercase font-semibold text-slate-500 dark:text-slate-400 block mb-1.5">
                Select Broadcast Mode (Video or Audio)
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
                {[
                  { id: 'video_stage', label: 'HD Video Stage', sub: 'Multi-Speaker Cam', icon: Video },
                  { id: 'field_cam', label: 'Field Site Cam', sub: 'On-Site Inspection', icon: Camera },
                  { id: 'audio_low_data', label: '2G/3G Audio', sub: 'Zero-Video Saver', icon: Radio },
                ].map((m) => {
                  const Icon = m.icon;
                  const isSel = newBarazaMode === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setNewBarazaMode(m.id as any)}
                      className={`p-2 rounded-lg border text-left transition-colors cursor-pointer ${
                        isSel
                          ? 'bg-emerald-500/10 border-emerald-500 text-slate-900 dark:text-white'
                          : 'bg-[#f8f9fa] dark:bg-[#0e1116] border-[#e3e6ea] dark:border-[#262b36] text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      <Icon size={13} className={isSel ? 'text-emerald-600 dark:text-emerald-400 mb-1' : 'mb-1'} />
                      <div className="text-[10px] font-mono font-bold leading-tight">{m.label}</div>
                      <div className="text-[8.5px] font-mono text-slate-400 leading-snug mt-0.5">{m.sub}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="text-[10px] font-mono uppercase font-semibold text-slate-500 dark:text-slate-400 block mb-1">
                Baraza Agenda / Session Title *
              </label>
              <input
                type="text"
                value={newBarazaTitle}
                onChange={(e) => setNewBarazaTitle(e.target.value)}
                placeholder="e.g. Ward Road & Water SLA Accountability Assembly"
                className="w-full bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] rounded-lg px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="text-[10px] font-mono uppercase font-semibold text-slate-500 dark:text-slate-400 block mb-1">
                  Topic Hashtag
                </label>
                <input
                  type="text"
                  value={newBarazaTag}
                  onChange={(e) => setNewBarazaTag(e.target.value)}
                  placeholder="#FixOurRoads"
                  className="w-full bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] rounded-lg px-3 py-2 text-xs font-mono text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
                />
              </div>
              <div>
                <label className="text-[10px] font-mono uppercase font-semibold text-slate-500 dark:text-slate-400 block mb-1">
                  Target Desk / Ministry
                </label>
                <input
                  type="text"
                  value={newBarazaDept}
                  onChange={(e) => setNewBarazaDept(e.target.value)}
                  placeholder="Municipal Works"
                  className="w-full bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] rounded-lg px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <div>
              <label className="text-[10px] font-mono uppercase font-semibold text-slate-500 dark:text-slate-400 block mb-1">
                Invited Panelist / Officer on Stage
              </label>
              <input
                type="text"
                value={newBarazaCoHost}
                onChange={(e) => setNewBarazaCoHost(e.target.value)}
                placeholder="e.g. District CAO / Chief Engineer"
                className="w-full bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] rounded-lg px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setHostBarazaModalOpen(false)}
                className="px-3 py-2 rounded-lg border border-[#e3e6ea] dark:border-[#262b36] text-xs font-mono text-slate-600 dark:text-slate-400 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-mono font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                {scheduleForLater ? (
                  <>
                    <Calendar size={13} />
                    <span>Schedule Baraza Session</span>
                  </>
                ) : newBarazaMode === 'audio_low_data' ? (
                  <>
                    <Radio size={13} />
                    <span>Launch Audio Room</span>
                  </>
                ) : (
                  <>
                    <Video size={13} />
                    <span>Launch Live Video Stage</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  };

  // 7. Persistent Floating Live Baraza Mini-Player (Like Twitter / X Spaces)
  const renderFloatingBarazaDock = () => {
    if (!activeTownHall || !barazaMinimized) return null;
    const th = activeTownHall;
    return (
      <aside
        aria-label="Live town hall broadcast"
        className="fixed bottom-20 left-3 right-3 sm:left-auto sm:right-6 sm:bottom-6 sm:w-96 z-40 bg-slate-900/95 dark:bg-[#12161f]/95 text-white border border-emerald-500/50 rounded-2xl p-3 shadow-2xl backdrop-blur-md flex items-center justify-between gap-2.5 animate-slide-up select-none"
      >
        <div
          onClick={() => setBarazaMinimized(false)}
          className="flex items-center gap-2.5 min-w-0 flex-1 cursor-pointer group"
          title="Click to Maximize Live Baraza Stage"
        >
          <div className="relative shrink-0">
            <div className="w-9 h-9 rounded-xl bg-emerald-600/30 border border-emerald-500/60 flex items-center justify-center text-emerald-400">
              {th.has_video ? <Video size={16} /> : <Radio size={16} />}
            </div>
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-rose-500 border-2 border-slate-900 animate-pulse" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[8.5px] font-mono font-bold uppercase tracking-wider text-rose-400 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                LIVE BARAZA
              </span>
              <span className="text-slate-500">·</span>
              <span className="text-[9px] font-mono text-emerald-400 font-semibold">
                {th.listeners_count} listening
              </span>
            </div>
            <p className="text-xs font-bold text-white leading-snug group-hover:text-emerald-300 transition-colors">
              {th.title}
            </p>
            <p className="text-[10px] text-slate-400 font-mono leading-snug">
              Host: {th.host_name}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => {
              setMicMuted(!micMuted);
              toast(micMuted ? 'Mic live' : 'Mic muted', 'emerald');
            }}
            className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
              !micMuted ? 'bg-emerald-600 border-emerald-500 text-white' : 'bg-slate-800 border-slate-700 text-slate-300'
            }`}
            title={micMuted ? 'Unmute Mic' : 'Mute Mic'}
          >
            {micMuted ? <MicOff size={13} /> : <Mic size={13} />}
          </button>
          <button
            type="button"
            onClick={() => setBarazaMinimized(false)}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 cursor-pointer"
            title="Maximize Baraza Stage"
          >
            <Maximize2 size={13} />
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTownHall(null);
              setBarazaMinimized(false);
              toast('Left Baraza session', 'info');
            }}
            className="p-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-600 border border-rose-500/40 text-rose-300 hover:text-white cursor-pointer"
            title="Leave Room"
          >
            <X size={13} />
          </button>
        </div>
      </aside>
    );
  };

  return (
    <>
      {renderNotificationModal()}
      {renderDmModal()}
      {renderPublicProfileModal()}
      {renderSocialActionModal()}
      {renderTownHallModal()}
      {renderFloatingBarazaDock()}
      {renderHostBarazaModal()}
    </>
  );
};
