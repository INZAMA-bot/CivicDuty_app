import React, { useState, useRef, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { MediaItem, Post, TicketCategory } from '../types';
import { allDepts, TERRITORY } from '../data/countries';
import { primaryUnit, tiersFor } from '../data/tiers';
import { CATEGORIES } from '../utils/helpers';
import { GoogleMapsPinPicker } from './GoogleMapsPinPicker';
import {
  Upload,
  Mic,
  Lock,
  AlertTriangle,
  MapPin,
  Info,
  CheckCircle2,
  ShieldCheck,
  HelpCircle,
  Layers,
  Users,
  ArrowRight,
  BarChart3,
  Send,
  FileText,
  SlidersHorizontal,
  Search,
  X,
  Building2,
  Camera,
  ChevronDown,
  ChevronUp,
  Zap,
  Plus,
  QrCode,
  Download,
  Share2,
  Copy,
  Clock,
  LocateFixed,
  Star,
} from 'lucide-react';
import { SignalGlyphRed, SignalGlyphAmber, SignalGlyphGreen } from './TrafficSignalHUD';
import { BeforeAfterSlider } from './BeforeAfterSlider';
import { SearchableSelect } from './SearchableSelect';
import { distanceKm, formatDistance, getEntityCoordinates, isGovernmentDept } from '../utils/geolocation';
import {
  FrontlineScoutCategory,
  FRONTLINE_CATEGORIES,
  STAGES_UPDATED_EVENT,
  getStoredStages,
  getUserActiveStage,
  registerScoutWorkstationConsensus,
} from '../data/stageEstablishment';

interface CivicFeedDispatcherProps {
  onPostSuccess?: (post: Post) => void;
  className?: string;
  defaultExpanded?: boolean;
  standalonePage?: boolean;
}

export const CivicFeedDispatcher: React.FC<CivicFeedDispatcherProps> = ({
  onPostSuccess,
  className = '',
  defaultExpanded = false,
  standalonePage = false,
}) => {
  const {
    user,
    ensureCitizenSession,
    go,
    addPost,
    toast,
    isOnline,
    offlineQueue,
    syncOfflineQueue,
    openGuide,
    activeDept,
    posts,
    compileWitnessIntoPost,
    setActivePost,
    selectedCountry,
    isCitizenSpeaking,
    setIsCitizenSpeaking,
    addNotification,
    isGovEnabled,
    userGeo,
    geoLoading,
    requestUserGeo,
    t,
  } = useApp();

  const activeUser = user || ensureCitizenSession();
  const country = (activeUser.country || selectedCountry || 'UG') as any;
  const govEnabled = isGovEnabled(country);
  const baseDepts = useMemo(() => allDepts(country), [country]);
  const depts = useMemo(
    () => (govEnabled ? baseDepts : baseDepts.filter((d) => !isGovernmentDept(d))),
    [baseDepts, govEnabled]
  );
  const territory = TERRITORY[country] || [];

  const firstSub = territory[0]?.children?.[0];
  const firstParish = firstSub?.children?.[0];
  const fallbackDistrict =
    (activeUser.country === country ? activeUser.district : '') ||
    territory[0]?.name ||
    (country === 'UG' ? 'Kampala' : `${country} Capital District`);
  const fallbackSubcounty =
    (activeUser.country === country ? activeUser.subcounty || activeUser.ward : '') ||
    firstSub?.name ||
    'Central Division';
  const fallbackParish =
    (activeUser.country === country ? activeUser.parish || activeUser.parish_ward : '') ||
    firstParish?.name ||
    'Central Ward';
  const fallbackGrassroot =
    (activeUser.country === country ? activeUser.grassroot || activeUser.village : '') ||
    (country === 'UG' ? 'Lumumba Cell' : 'Sector 01');

  const [expanded, setExpanded] = useState<boolean>(defaultExpanded || standalonePage);
  const [submittedDocketPost, setSubmittedDocketPost] = useState<Post | null>(null);
  const [signalBulb, setSignalBulb] = useState<'red' | 'amber' | 'green'>('red');
  const [dept, setDept] = useState(() => activeDept || depts[0]?.id || (country === 'KE' ? 'kplc' : 'kcca'));
  const [wallSearchQuery, setWallSearchQuery] = useState('');
  const [isWallDropdownOpen, setIsWallDropdownOpen] = useState(false);

  const [profession, setProfession] = useState('Citizen / Commuter');
  const [district, setDistrict] = useState(() => fallbackDistrict);
  const [subcounty, setSubcounty] = useState(() => fallbackSubcounty);
  const [parish, setParish] = useState(() => fallbackParish);
  const [grassroot, setGrassroot] = useState(() => fallbackGrassroot);
  const [showLocationPicker, setShowLocationPicker] = useState(false);

  const [category, setCategory] = useState<TicketCategory>('roads');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [serviceRating, setServiceRating] = useState<number>(0);
  const [visitProof, setVisitProof] = useState<'none' | 'in_person' | 'verified_receipt'>('in_person');
  const [receiptRef, setReceiptRef] = useState('');
  const [anonymous, setAnonymous] = useState(false);
  const [gps, setGps] = useState<{ lat: string; lng: string } | null>({ lat: '0.3162', lng: '32.5781' });
  const [gpsStatus, setGpsStatus] = useState('GPS auto-calibrated to local sector');
  const [showManualGpsInput, setShowManualGpsInput] = useState(false);
  const [manualLatInput, setManualLatInput] = useState('0.3162');
  const [manualLngInput, setManualLngInput] = useState('32.5781');

  // Advanced Governance Suite Accordion
  const [advancedToolsOpen, setAdvancedToolsOpen] = useState(false);

  // Frontline Scout Workstation State
  const [availableStages, setAvailableStages] = useState(() => getStoredStages());
  const [selectedStageId, setSelectedStageId] = useState<string>('');
  const [isFrontlineScout, setIsFrontlineScout] = useState(false);
  const [scoutCategory, setScoutCategory] = useState<FrontlineScoutCategory>('bodaboda');
  const [workstationName, setWorkstationName] = useState(
    country === 'RW' ? 'Kimironko Moto Stage' : country === 'UG' ? 'Equatorial Boda Stage' : 'Central Transit Hub'
  );

  React.useEffect(() => {
    const refreshStages = () => setAvailableStages(getStoredStages());
    window.addEventListener(STAGES_UPDATED_EVENT, refreshStages);
    return () => window.removeEventListener(STAGES_UPDATED_EVENT, refreshStages);
  }, []);

  // Pre-fill Frontline Workstation if launched from Perks Hub or default to user's active group
  React.useEffect(() => {
    try {
      const rawPrefill = sessionStorage.getItem('cd_prefill_workstation_stage');
      if (rawPrefill) {
        sessionStorage.removeItem('cd_prefill_workstation_stage');
        const parsed = JSON.parse(rawPrefill);
        if (parsed?.name) {
          setIsFrontlineScout(true);
          setSelectedStageId(parsed.id || '');
          setWorkstationName(parsed.name);
          if (parsed.category) setScoutCategory(parsed.category);
          return;
        }
      }
    } catch {}
    const existingActive = getUserActiveStage(activeUser?.id, activeUser?.name);
    if (existingActive) {
      setSelectedStageId(existingActive.stage.id);
      setWorkstationName(existingActive.stage.name);
      setScoutCategory(existingActive.stage.category);
    }
  }, [activeUser?.id, activeUser?.name]);

  // Media Staging
  const [stagedMedia, setStagedMedia] = useState<
    { type: 'image' | 'video' | 'doc'; url: string; name: string; size: string; caption?: string; file?: File }[]
  >([]);

  // Citizen Speaking Mode: Activates whenever a citizen is making any report
  // Deactivates ONLY when dispatch is submitted or discarded.
  React.useEffect(() => {
    if (expanded) {
      setIsCitizenSpeaking(true);
    } else {
      setIsCitizenSpeaking(false);
    }
    return () => {
      setIsCitizenSpeaking(false);
    };
  }, [expanded, setIsCitizenSpeaking]);

  // Real Audio Microphone Capture + Persistent Upload + Speech-to-Text
  const [isRecording, setIsRecording] = useState(false);
  const [voiceSaved, setVoiceSaved] = useState(false);
  const [recordedAudioUrl, setRecordedAudioUrl] = useState<string | null>(null);
  const [recordedAudioDataUrl, setRecordedAudioDataUrl] = useState<string | null>(null);
  const [recordedMimeType, setRecordedMimeType] = useState<string>('audio/webm');
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [isUploadingVoice, setIsUploadingVoice] = useState(false);
  const [isTranscribingVoice, setIsTranscribingVoice] = useState(false);
  const [voiceTranscript, setVoiceTranscript] = useState('');
  const [voiceDetectedLang, setVoiceDetectedLang] = useState('Citizen Voice Testimony');
  const [voiceDetectedLangCode, setVoiceDetectedLangCode] = useState('auto');
  const [voiceTranscribeError, setVoiceTranscribeError] = useState<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const recordingTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Referendum Poll Builder
  const [includePoll, setIncludePoll] = useState(false);
  const [pollQuestion, setPollQuestion] = useState('');
  const [pollOpt1, setPollOpt1] = useState('Urgent Repair Within 24h');
  const [pollOpt2, setPollOpt2] = useState('Include in Q3 Parish Budget');
  const [pollOpt3, setPollOpt3] = useState('Dispatch Inspector General Audit');

  // Before & After Transformation Proof
  const [includeBeforeAfter, setIncludeBeforeAfter] = useState(false);
  const [beforePhotoUrl, setBeforePhotoUrl] = useState('');
  const [afterPhotoUrl, setAfterPhotoUrl] = useState('');
  const [beforePhotoLabel, setBeforePhotoLabel] = useState('Reported Site Condition');
  const [afterPhotoLabel, setAfterPhotoLabel] = useState('Completed Repair / Transformation');
  const [turnaroundInput, setTurnaroundInput] = useState('3h 30m');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const docInputRef = useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    const handleOpen = () => {
      setExpanded(true);
      setTimeout(() => textareaRef.current?.focus(), 80);
    };
    window.addEventListener('open-civic-dispatcher', handleOpen);
    return () => window.removeEventListener('open-civic-dispatcher', handleOpen);
  }, []);

  const selectedDeptObj = useMemo(() => {
    return depts.find((d) => d.id === dept) || depts[0] || { id: 'kcca', name: 'City Authority', sla: 48 };
  }, [depts, dept]);

  const selectedDistrictNode = useMemo(() => {
    if (!district) return undefined;
    const q = district.toLowerCase();
    return territory.find((d) => d.id.toLowerCase() === q || d.name.toLowerCase() === q);
  }, [territory, district]);

  const subcounties = selectedDistrictNode?.children || [];

  const selectedSubcountyNode = useMemo(() => {
    if (!subcounty) return undefined;
    const q = subcounty.toLowerCase();
    return subcounties.find((s) => s.id.toLowerCase() === q || s.name.toLowerCase() === q);
  }, [subcounties, subcounty]);

  const parishes = selectedSubcountyNode?.children || [];

  const selectedParishNode = useMemo(() => {
    if (!parish) return undefined;
    const q = parish.toLowerCase();
    return parishes.find((p) => p.id.toLowerCase() === q || p.name.toLowerCase() === q);
  }, [parishes, parish]);

  const resolvedDistrictName = selectedDistrictNode?.name || district || fallbackDistrict;
  const resolvedSubcountyName = selectedSubcountyNode?.name || subcounty || fallbackSubcounty;
  const resolvedParishName = selectedParishNode?.name || parish || fallbackParish;

  React.useEffect(() => {
    // Keep location aligned when user switches active country
    const d0 = territory[0];
    const s0 = d0?.children?.[0];
    const p0 = s0?.children?.[0];
    if (d0 && !territory.some((d) => d.id === district || d.name.toLowerCase() === district.toLowerCase())) {
      setDistrict(d0.id);
      setSubcounty(s0?.id || '');
      setParish(p0?.id || '');
    }
  }, [country, territory]);

  React.useEffect(() => {
    if (!govEnabled) {
      const currentObj = baseDepts.find((d) => d.id === dept);
      if (!currentObj || isGovernmentDept(currentObj)) {
        if (depts[0]?.id) setDept(depts[0].id);
      }
      if (['corruption', 'police', 'pothole', 'roads'].includes(category as string)) {
        setCategory('health');
      }
    }
  }, [govEnabled, country, depts, baseDepts, dept, category]);

  const filteredWalls = useMemo(() => {
    const q = wallSearchQuery.trim().toLowerCase();
    const list = !q
      ? depts.slice(0, 20)
      : depts.filter((d) => {
          const matchId = d.id.toLowerCase().includes(q);
          const matchName = d.name.toLowerCase().includes(q);
          const matchFull = (d.full || '').toLowerCase().includes(q);
          const matchMin = (d.ministry || '').toLowerCase().includes(q);
          const matchSector = (d.sector || '').toLowerCase().includes(q);
          return matchId || matchName || matchFull || matchMin || matchSector;
        });
    if (!userGeo) return list;
    return [...list].sort((a, b) => {
      const ca = getEntityCoordinates(a, country);
      const cb = getEntityCoordinates(b, country);
      return distanceKm(userGeo.lat, userGeo.lng, ca.lat, ca.lng) - distanceKm(userGeo.lat, userGeo.lng, cb.lat, cb.lng);
    });
  }, [depts, wallSearchQuery, userGeo, country]);

  // Live Duplicate Radar
  const similarOpenPosts = useMemo(() => {
    const queryWords = `${title} ${body}`
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((w) => w.length >= 4 && !['this', 'that', 'with', 'from', 'have', 'been', 'near', 'road'].includes(w));

    if (!dept && !parish && queryWords.length === 0) return [];

    return posts
      .filter((p) => p.country === country && p.status !== 'resolved' && p.category !== 'praise')
      .map((p) => {
        let score = 0;
        if (dept && p.dept === dept) score += 3;
        if (parish && p.territory?.parish === parish) score += 4;
        else if (district && p.territory?.district === district) score += 1;
        if (category !== 'other' && p.category === category) score += 2;
        if (queryWords.length > 0) {
          const hay = `${p.title} ${p.body} ${p.location}`.toLowerCase();
          queryWords.forEach((w) => {
            if (hay.includes(w)) score += 3;
          });
        }
        return { post: p, score };
      })
      .filter((item) => item.score >= 3)
      .sort((a, b) => b.score - a.score)
      .slice(0, 2)
      .map((item) => item.post);
  }, [posts, country, dept, district, parish, category, title, body]);

  const handleSignalSelect = (sig: 'red' | 'amber' | 'green') => {
    setSignalBulb(sig);
    if (sig === 'green') {
      setCategory('praise');
    } else if (sig === 'red' && category === 'praise') {
      setCategory('roads');
    }
  };

  const handleAcquireGps = () => {
    if (!navigator.geolocation) {
      toast('GPS not available — use manual input', 'amber');
      setShowManualGpsInput(true);
      return;
    }
    setGpsStatus('Acquiring high-precision GPS...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = {
          lat: pos.coords.latitude.toFixed(4),
          lng: pos.coords.longitude.toFixed(4),
        };
        setGps(coords);
        setManualLatInput(coords.lat);
        setManualLngInput(coords.lng);
        setGpsStatus(`GPS Locked · ${coords.lat}, ${coords.lng}`);
        toast('GPS Coordinates Locked with SHA-256 seal', 'emerald');
      },
      () => {
        setGpsStatus('GPS access blocked — using manual coordinates');
        setShowManualGpsInput(true);
        toast('Location blocked — please set coordinates below', 'amber');
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const handleApplyManualGps = () => {
    const lat = parseFloat(manualLatInput);
    const lng = parseFloat(manualLngInput);
    if (isNaN(lat) || isNaN(lng)) {
      toast('Enter valid coordinates', 'amber');
      return;
    }
    const coords = { lat: lat.toFixed(4), lng: lng.toFixed(4) };
    setGps(coords);
    setGpsStatus(`Manual GPS Locked · ${coords.lat}, ${coords.lng}`);
    toast('GPS coordinates saved', 'emerald');
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    const files: File[] = Array.from(e.target.files);
    const newItems = files.map((f: File) => {
      const url = URL.createObjectURL(f);
      const isPdf = f.name.toLowerCase().endsWith('.pdf') || f.type === 'application/pdf';
      const isDoc = isPdf || /\.(doc|docx|txt|rtf|odt|xls|xlsx)$/i.test(f.name);
      const isImage = f.type.startsWith('image/');
      const isVideo = f.type.startsWith('video/');
      const type = isImage ? ('image' as const) : isVideo ? ('video' as const) : ('doc' as const);
      const formattedSize =
        f.size >= 1048576
          ? (f.size / (1024 * 1024)).toFixed(1) + ' MB'
          : Math.max(1, Math.round(f.size / 1024)) + ' KB';
      return {
        type,
        url,
        name: f.name,
        size: formattedSize,
        mimeType: f.type,
        file: f,
        isPhotoScan: false,
      };
    });
    setStagedMedia((prev) => [...prev, ...newItems]);
    toast(`${newItems.length} evidence file(s) attached`, 'emerald');
    e.target.value = '';
  };

  const handleDocFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    const files: File[] = Array.from(e.target.files);
    files.forEach((f: File) => {
      const isImage = f.type.startsWith('image/');
      const isPdf = f.name.toLowerCase().endsWith('.pdf') || f.type === 'application/pdf';
      const cleanName = isPdf
        ? f.name
        : isImage
        ? (f.name.match(/\.(png|jpe?g|webp)$/i) ? f.name : `${f.name.replace(/\.[^/.]+$/, '')}_stamped_photocopy.png`)
        : f.name;
      const formattedSize =
        f.size >= 1048576
          ? (f.size / (1024 * 1024)).toFixed(1) + ' MB'
          : Math.max(1, Math.round(f.size / 1024)) + ' KB';

      const reader = new FileReader();
      reader.onloadend = () => {
        const dataUrl = reader.result as string;
        setStagedMedia((prev) => [
          ...prev,
          {
            type: 'doc' as const,
            url: dataUrl,
            name: cleanName,
            size: formattedSize,
            mimeType: f.type || 'application/pdf',
            isPhotoScan: isImage,
            file: f,
          },
        ]);
      };
      reader.readAsDataURL(f);
    });
    toast(`${files.length} official document / dossier attachment(s) onboarded!`, 'emerald');
    e.target.value = '';
  };

  const removeStagedMedia = (idx: number) => {
    setStagedMedia((prev) => prev.filter((_, i) => i !== idx));
  };

  const transcribeVoiceClip = async (dataOrUrl: { base64Data?: string; audioUrl?: string; mimeType: string }) => {
    setIsTranscribingVoice(true);
    setVoiceTranscribeError(null);
    try {
      const resp = await fetch('/api/audio/transcribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(dataOrUrl),
      });
      const data = await resp.json();
      if (!resp.ok || !data?.transcript) {
        throw new Error(data?.error || 'Could not transcribe audio.');
      }
      setVoiceTranscript(data.transcript);
      if (data.detectedLanguage) setVoiceDetectedLang(data.detectedLanguage);
      if (data.detectedLangCode) setVoiceDetectedLangCode(data.detectedLangCode);
      toast(`Transcribed (${data.detectedLanguage || 'Voice Note'})`, 'emerald');
    } catch (err: any) {
      setVoiceTranscribeError(err?.message || 'Transcription unavailable — you can type the transcript below.');
    } finally {
      setIsTranscribingVoice(false);
    }
  };

  const toggleRecording = async () => {
    if (isRecording) {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      }
      if (recordingTimerRef.current) {
        clearInterval(recordingTimerRef.current);
        recordingTimerRef.current = null;
      }
      setIsRecording(false);
      setIsCitizenSpeaking(false);
    } else {
      try {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
          toast('Microphone access is not supported in this browser', 'amber');
          return;
        }
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        audioChunksRef.current = [];

        const candidateMimes = [
          'audio/mp4',
          'audio/webm;codecs=opus',
          'audio/webm',
          'audio/ogg;codecs=opus',
        ];
        const supportedMime =
          typeof MediaRecorder !== 'undefined' && typeof MediaRecorder.isTypeSupported === 'function'
            ? candidateMimes.find((m) => MediaRecorder.isTypeSupported(m)) || ''
            : '';
        const baseMime = (supportedMime || 'audio/webm').split(';')[0];
        setRecordedMimeType(baseMime);

        const recorder = supportedMime
          ? new MediaRecorder(stream, { mimeType: supportedMime })
          : new MediaRecorder(stream);
        mediaRecorderRef.current = recorder;

        recorder.ondataavailable = (event) => {
          if (event.data && event.data.size > 0) {
            audioChunksRef.current.push(event.data);
          }
        };

        recorder.onstop = () => {
          const blob = new Blob(audioChunksRef.current, { type: recorder.mimeType || baseMime });
          const cleanMime = (recorder.mimeType || baseMime).split(';')[0];
          const reader = new FileReader();
          reader.onloadend = async () => {
            const base64Audio = reader.result as string;
            setRecordedAudioDataUrl(base64Audio);
            setRecordedAudioUrl(base64Audio);
            setVoiceSaved(true);
            setVoiceTranscript('');
            setVoiceTranscribeError(null);

            let storedUrl = base64Audio;
            if (navigator.onLine) {
              setIsUploadingVoice(true);
              try {
                const { uploadEvidenceBlob } = await import('../services/storageService');
                const uploaded = await uploadEvidenceBlob(blob, {
                  country: user?.country || selectedCountry || 'UG',
                  category: 'voice',
                  filename: `citizen_voice_${Date.now()}.webm`,
                  mimeType: cleanMime,
                  fallbackDataUrl: base64Audio,
                });
                if (uploaded?.url) {
                  storedUrl = uploaded.url;
                  setRecordedAudioUrl(uploaded.url);
                }
              } catch (upErr) {
                console.warn('Voice upload fallback to inline data URL:', upErr);
              } finally {
                setIsUploadingVoice(false);
              }

              const canServerFetchUrl =
                storedUrl.startsWith('/api/audio/file/') ||
                storedUrl.startsWith('https://firebasestorage.googleapis.com/') ||
                storedUrl.startsWith('https://storage.googleapis.com/');

              await transcribeVoiceClip({
                ...(canServerFetchUrl
                  ? { audioUrl: storedUrl, mimeType: cleanMime }
                  : { base64Data: base64Audio, mimeType: cleanMime }),
              });
            } else {
              setVoiceTranscribeError('Offline mode: audio saved locally; add or auto-transcribe text when back online.');
            }
          };
          reader.readAsDataURL(blob);
          stream.getTracks().forEach((track) => track.stop());
        };

        recorder.start(100);
        setIsRecording(true);
        setIsCitizenSpeaking(true);
        setRecordingSeconds(0);
        recordingTimerRef.current = setInterval(() => {
          setRecordingSeconds((prev) => prev + 1);
        }, 1000);
        toast('Recording live audio testimony... speak clearly', 'emerald');
      } catch (err: any) {
        console.error('Audio capture error:', err);
        toast('Microphone permission denied or unavailable', 'rose');
        setIsRecording(false);
        setIsCitizenSpeaking(false);
      }
    }
  };

  const updateStagedMediaCaption = (idx: number, caption: string) => {
    setStagedMedia((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, caption } : item))
    );
  };

  const handleCompileIntoExisting = (targetPost: Post) => {
    const testimonyText =
      body.trim() ||
      title.trim() ||
      `Corroborating field report from ${parish || 'local resident'}: issue remains active and needs intervention.`;

    const finalMedia: MediaItem[] = stagedMedia.map((m, idx) => {
      if (m.type === 'image') return { type: 'image', url: m.url, caption: m.caption?.trim() || `Evidence #${idx + 1}` };
      if (m.type === 'video') return { type: 'video', url: m.url, thumb: m.url, duration: '0:30' };
      return { type: 'doc', name: m.name, size: m.size, url: m.url };
    });

    compileWitnessIntoPost(targetPost.id, {
      citizen_id: activeUser.id || 'usr-guest',
      citizen_name: anonymous ? 'Verified Citizen' : activeUser.name || 'Citizen',
      author_profession: profession,
      anonymous,
      body: title.trim() && body.trim() ? `${title.trim()} — ${body.trim()}` : testimonyText,
      gps,
      media: finalMedia.length > 0 ? finalMedia : undefined,
      source: 'web',
    });

    setActivePost({
      ...targetPost,
      is_master_dossier: true,
      compiled_count: (targetPost.compiled_count || (targetPost.compiled_reports?.length || 0) + 1) + 1,
      upvotes: (targetPost.upvotes || 0) + 5,
    });
    toast('Corroborated into Master Dossier! +20 Pts Awarded', 'emerald');
    go('post_detail');
  };

  const handleSubmit = (forceOffline = false) => {
    const trimmedBody = body.trim();
    if (!trimmedBody && !title.trim()) {
      toast('Please describe the on-ground civic incident or commendation', 'amber');
      textareaRef.current?.focus();
      return;
    }
    if (!dept) {
      toast('Select a department wall', 'red');
      return;
    }
    if (isFrontlineScout && !workstationName.trim()) {
      toast('Workstation / Stage name is required for Frontline Scouts', 'red');
      return;
    }

    setIsSubmitting(true);

    try {
      const derivedTitle = title.trim() || (trimmedBody.split('\n')[0].length > 70
        ? `${trimmedBody.split('\n')[0].slice(0, 67)}...`
        : trimmedBody.split('\n')[0]);

      const isPraise = signalBulb === 'green';
      const postCategory: TicketCategory = isPraise ? 'praise' : category;
      const initialStatus = isPraise ? 'resolved' : signalBulb === 'amber' ? 'investigating' : 'pending';

      const finalMedia: MediaItem[] = stagedMedia.map((m, idx) => {
        if (m.type === 'image') return { type: 'image', url: m.url, caption: m.caption?.trim() || `Field evidence photograph #${idx + 1}` };
        if (m.type === 'video') return { type: 'video', url: m.url, thumb: m.url, duration: '0:30' };
        return {
          type: 'doc',
          name: m.name,
          size: m.size,
          url: m.url,
          mimeType: (m as any).mimeType || 'application/pdf',
          isPhotoScan: Boolean((m as any).isPhotoScan),
        };
      });

      const formatSec = (s: number) => {
        const mins = Math.floor(s / 60);
        const secs = s % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
      };

      const voicePayload = (voiceSaved || recordedAudioUrl)
        ? {
            duration: recordingSeconds > 0 ? formatSec(recordingSeconds) : '0:15',
            language: voiceDetectedLang || 'Citizen Voice Testimony',
            source_lang: voiceDetectedLangCode || 'auto',
            transcribed_by_ai: Boolean(voiceTranscript.trim()),
            transcript: voiceTranscript.trim() || undefined,
            waveform: [4, 7, 9, 5, 8, 3, 7, 8, 6, 4, 8, 9, 7, 5, 3, 6, 8, 4, 6],
            audio_url: recordedAudioUrl || undefined,
          }
        : undefined;

      const randomId = Math.floor(1000 + Math.random() * 9000);
      const postId = `cd-${Date.now()}-${randomId}`;

      if (isFrontlineScout && !workstationName.trim()) {
        toast('Please enter or select your Frontline Workstation name', 'amber');
        setIsSubmitting(false);
        return;
      }

      let consensusResult: any = null;
      if (isFrontlineScout) {
        const latNum = parseFloat(gps?.lat || '0.3162');
        const lngNum = parseFloat(gps?.lng || '32.5781');
        if (!isNaN(latNum) && !isNaN(lngNum)) {
          consensusResult = registerScoutWorkstationConsensus({
            stageId: selectedStageId || undefined,
            category: scoutCategory,
            workstationName: workstationName.trim(),
            lat: latNum,
            lng: lngNum,
            country,
            parish: resolvedParishName || fallbackParish,
            subcounty: resolvedSubcountyName || fallbackSubcounty,
            district: resolvedDistrictName || fallbackDistrict,
            scoutId: activeUser.id || 'usr-scout',
            scoutName: activeUser.name || 'Citizen Scout',
            reportSnippet: derivedTitle,
          });
        }
      }

      const effectiveDistrictVal = selectedDistrictNode?.id || district || fallbackDistrict;
      const effectiveSubcountyVal = selectedSubcountyNode?.id || subcounty || fallbackSubcounty;
      const effectiveParishVal = selectedParishNode?.id || parish || fallbackParish;

      const newPost: Post = {
        id: postId,
        country,
        dept,
        lane: isGovernmentDept(selectedDeptObj as any) ? 'civic' : 'consumer',
        territory: {
          district: effectiveDistrictVal,
          subcounty: effectiveSubcountyVal,
          parish: effectiveParishVal,
          ward: resolvedSubcountyName,
          village: grassroot || fallbackGrassroot,
          cell: grassroot || fallbackGrassroot,
          grassroot: grassroot || fallbackGrassroot,
        },
        ward: resolvedSubcountyName,
        parish: resolvedParishName,
        village: grassroot || fallbackGrassroot,
        cell: grassroot || fallbackGrassroot,
        grassroot: grassroot || fallbackGrassroot,
        citizen_id: activeUser.id || `usr-${Date.now()}`,
        citizen_name: anonymous ? 'Verified Citizen' : activeUser.name || 'Citizen Watchdog',
        citizen_rank: activeUser.rank || (isFrontlineScout ? 'Frontline Scout' : 'Verified Scout'),
        citizen_avatar: activeUser.avatar_url,
        anonymous,
        category: postCategory,
        title: derivedTitle,
        body: trimmedBody,
        location: `${grassroot ? `${grassroot}, ` : ''}${resolvedParishName}, ${resolvedDistrictName}`,
        gps: gps || { lat: '0.3162', lng: '32.5781' },
        source: 'web',
        media: finalMedia.length > 0 ? finalMedia : undefined,
        voice_note: voicePayload,
        poll:
          includePoll && pollQuestion.trim()
            ? {
                question: pollQuestion.trim(),
                total_votes: 1,
                options: [
                  { id: 'opt1', label: pollOpt1, votes: 1 },
                  { id: 'opt2', label: pollOpt2, votes: 0 },
                  { id: 'opt3', label: pollOpt3, votes: 0 },
                ],
              }
            : undefined,
        before_after:
          includeBeforeAfter && beforePhotoUrl && afterPhotoUrl
            ? {
                before_url: beforePhotoUrl,
                after_url: afterPhotoUrl,
                before_label: beforePhotoLabel || 'Reported Issue',
                after_label: afterPhotoLabel || 'Completed Fix',
                turnaround_hrs: turnaroundInput || '3h 30m',
                gps_verified: Boolean(gps),
                verified_by: anonymous ? 'Verified Citizen' : activeUser.name || 'Citizen Scout',
              }
            : undefined,
        status: initialStatus,
        gov_status: initialStatus,
        is_corruption: postCategory === 'corruption',
        created_at: new Date().toISOString(),
        comments: [],
        upvotes: 1,
        downvotes: 0,
        reposts: 0,
        ...( !isGovernmentDept(selectedDeptObj as any) && serviceRating >= 1 && serviceRating <= 5
          ? { rating: serviceRating }
          : {}),
        ...( !isGovernmentDept(selectedDeptObj as any) && visitProof !== 'none'
          ? {
              visit_proof: visitProof,
              ...(visitProof === 'verified_receipt' && receiptRef.trim()
                ? { receipt_ref: receiptRef.trim().slice(0, 64) }
                : {}),
            }
          : {}),
        is_demo: false,
        author_profession: profession,
        frontline_scout: isFrontlineScout
          ? {
              is_scout: true,
              category: scoutCategory,
              category_label: FRONTLINE_CATEGORIES.find((c) => c.id === scoutCategory)?.label || scoutCategory,
              workstation_name: workstationName.trim(),
              home_parish: parish || 'Central Ward',
              stage_id: consensusResult?.stage?.id,
              consensus_verified: consensusResult ? consensusResult.scoutCount >= 15 : false,
              scout_count_at_report: consensusResult ? consensusResult.scoutCount : 1,
            }
          : undefined,
      };

      const isConsumerSubmission = newPost.lane === 'consumer' || !govEnabled;
      if (forceOffline || !isOnline) {
        addPost(newPost);
        toast('Offline Draft Saved: Queued securely on this device', 'amber');
      } else {
        addPost(newPost);
        toast(
          isConsumerSubmission
            ? 'Service Feedback Published to Provider Desk!'
            : 'Sovereign Civic Signal Dispatched to Public Ledger!',
          'emerald'
        );
      }

      // Non-SLA Advisory Alerting for Grassroots & LC1 Village Desk (Gov mode only):
      if (govEnabled && addNotification) {
        const cellName = grassroot || parish || 'Local Jurisdiction';
        addNotification({
          id: `notif-lc1-${Date.now()}`,
          type: 'lc1_advisory',
          title: `[LC1 Village Advisory] New Citizen Signal in ${cellName}`,
          body: `Notice issued to ${cellName} Village Council & LC1 Chairperson: "${derivedTitle}". Advisory notice only — zero SLA countdown or administrative penalty.`,
          post_id: newPost.id,
          actor_name: `LC1 Desk · ${cellName}`,
          country: (activeUser.country || selectedCountry || 'UG') as any,
          created_at: 'Just now',
          read: false,
        });
      }

      if (consensusResult?.newlyCertified) {
        toast(`Workstation Certified! ${consensusResult.stage.name} reached 15 active scouts!`, 'emerald');
      } else if (consensusResult?.switchedFromStage) {
        toast(`Joined ${consensusResult.stage.name} (+${consensusResult.pointsAwarded} pts · moved from ${consensusResult.switchedFromStage})`, 'emerald');
      } else if (consensusResult?.joinedNewMember) {
        toast(`Joined ${consensusResult.stage.name} (${consensusResult.scoutCount}/15 active · +${consensusResult.pointsAwarded} pts)`, 'emerald');
      } else if (consensusResult) {
        toast(`Logged report to ${consensusResult.stage.name} (+${consensusResult.pointsAwarded} workstation pts)`, 'emerald');
      }

      // Reset form and activate instant filing receipt docket modal
      setTitle('');
      setBody('');
      setServiceRating(0);
      setVisitProof('in_person');
      setReceiptRef('');
      setStagedMedia([]);
      setVoiceSaved(false);
      setRecordedAudioUrl(null);
      setRecordedAudioDataUrl(null);
      setRecordingSeconds(0);
      setVoiceTranscript('');
      setVoiceDetectedLang('Citizen Voice Testimony');
      setVoiceDetectedLangCode('auto');
      setVoiceTranscribeError(null);
      setIsCitizenSpeaking(false);
      setSubmittedDocketPost(newPost);
      if (!standalonePage) {
        setExpanded(false);
      }
      onPostSuccess?.(newPost);
    } catch (err) {
      console.error('Dispatch error:', err);
      toast('Failed to dispatch. Please try again.', 'red');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDiscard = () => {
    setTitle('');
    setBody('');
    setStagedMedia([]);
    setVoiceSaved(false);
    setRecordedAudioUrl(null);
    setRecordedAudioDataUrl(null);
    setRecordingSeconds(0);
    setVoiceTranscript('');
    setVoiceDetectedLang('Citizen Voice Testimony');
    setVoiceDetectedLangCode('auto');
    setVoiceTranscribeError(null);
    setIsCitizenSpeaking(false);
    if (!standalonePage) {
      setExpanded(false);
    }
    toast('Report discarded', 'amber');
    if (standalonePage) {
      onPostSuccess?.(null as any);
    }
  };

  return (
    <div
      id="civic-feed-dispatcher"
      className={`rounded-xl border border-[#e3e6ea] dark:border-[#262b36] bg-white dark:bg-[#161a22] shadow-2xs transition-all ${
        expanded ? 'max-h-[85vh] overflow-y-auto overflow-x-visible' : 'overflow-hidden'
      } ${className}`}
    >
      {!expanded ? (
        /* =========================================================================
           1. COLLAPSED LAUNCHER BAR (Zero-Clutter Feed Entry Point)
           ========================================================================= */
        <div className="p-3 sm:p-4 bg-white dark:bg-[#161a22] transition-colors">
          <div className="flex items-center justify-between gap-2.5">
            <button
              type="button"
              onClick={() => {
                setExpanded(true);
                setTimeout(() => textareaRef.current?.focus(), 60);
              }}
              className="flex-1 flex items-center gap-2.5 text-left group cursor-pointer min-w-0"
            >
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white flex items-center justify-center shadow-xs transition group-hover:scale-105 shrink-0">
                <Plus size={18} strokeWidth={2.5} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition leading-snug">
                  {t('whatDoYouSee')}
                </div>
                <div className="text-[10px] sm:text-[11px] font-mono text-slate-500 dark:text-slate-400 mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 leading-snug">
                  <span>To {selectedDeptObj.name}</span>
                  <span className="text-slate-400">·</span>
                  <span>{parish || 'Local Area'}</span>
                  <span className="hidden sm:inline text-slate-400">·</span>
                  <span className="hidden sm:inline font-semibold text-emerald-600 dark:text-emerald-400">{selectedDeptObj.sla || 48}h target</span>
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => {
                setExpanded(true);
                setTimeout(() => textareaRef.current?.focus(), 60);
              }}
              className="px-3.5 py-2 rounded-xl text-xs font-mono font-bold bg-emerald-600 hover:bg-emerald-500 text-white shadow-2xs flex items-center gap-1.5 transition active:scale-95 cursor-pointer shrink-0"
            >
              <Send size={12} className="hidden sm:inline" />
              <span>{t('citizenSpeaks')}</span>
            </button>
          </div>
        </div>
      ) : (
        /* =========================================================================
           2. EXPANDED PERFECTED STUDIO (Embodying ALL Capabilities of Speak)
           ========================================================================= */
        <div className="space-y-4 animate-fade-in">
          {/* Top Studio Header Bar */}
          <div className="px-4 py-3 border-b border-[#e3e6ea] dark:border-[#262b36] bg-[#f8f9fa] dark:bg-[#0e1116] space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className={`w-2 h-2 rounded-full shrink-0 ${
                    signalBulb === 'red' ? 'bg-rose-500' : signalBulb === 'amber' ? 'bg-amber-500' : 'bg-emerald-500'
                  }`}
                />
                <span className="text-[10px] font-mono font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 leading-snug">
                  {signalBulb === 'red'
                    ? 'Report an Issue'
                    : signalBulb === 'amber'
                    ? 'Community Notice'
                    : 'Praise Good Service'}
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => openGuide('quickstart')}
                  className="px-2 py-0.5 rounded-md bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] text-emerald-600 dark:text-emerald-400 text-[10px] font-mono font-semibold flex items-center gap-1 cursor-pointer"
                >
                  <HelpCircle size={10} />
                  <span>Guide</span>
                </button>
                <button
                  type="button"
                  onClick={handleDiscard}
                  className="px-2 py-0.5 rounded-md bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 text-rose-600 dark:text-rose-400 text-[10px] font-mono font-bold flex items-center gap-1 cursor-pointer hover:bg-rose-100 dark:hover:bg-rose-900/40 transition"
                  title="Discard post and close"
                >
                  <X size={11} />
                  <span>Discard</span>
                </button>
              </div>
            </div>

            {/* 3-Way Selector */}
            <div className="grid grid-cols-3 gap-1.5 p-1 bg-white dark:bg-[#161a22] rounded-xl border border-[#e3e6ea] dark:border-[#262b36]">
              <button
                type="button"
                onClick={() => handleSignalSelect('red')}
                className={`py-2 px-1.5 sm:px-2 rounded-lg text-[11px] sm:text-xs font-semibold flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 text-center leading-tight transition cursor-pointer ${
                  signalBulb === 'red'
                    ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300 font-bold border border-rose-500/40 shadow-2xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                }`}
              >
                <SignalGlyphRed active={signalBulb === 'red'} className="w-3.5 h-3.5" />
                <span>1. Report Issue</span>
              </button>

              <button
                type="button"
                onClick={() => handleSignalSelect('amber')}
                className={`py-2 px-1.5 sm:px-2 rounded-lg text-[11px] sm:text-xs font-semibold flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 text-center leading-tight transition cursor-pointer ${
                  signalBulb === 'amber'
                    ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300 font-bold border border-amber-500/40 shadow-2xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                }`}
              >
                <SignalGlyphAmber active={signalBulb === 'amber'} className="w-3.5 h-3.5" />
                <span>2. Public Notice</span>
              </button>

              <button
                type="button"
                onClick={() => handleSignalSelect('green')}
                className={`py-2 px-1.5 sm:px-2 rounded-lg text-[11px] sm:text-xs font-semibold flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 text-center leading-tight transition cursor-pointer ${
                  signalBulb === 'green'
                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-bold border border-emerald-500/40 shadow-2xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                }`}
              >
                <SignalGlyphGreen active={signalBulb === 'green'} className="w-3.5 h-3.5" />
                <span>3. Praise Service</span>
              </button>
            </div>
          </div>

          <div className="p-3.5 sm:p-4.5 space-y-3.5">
            {/* Offline Alert Strip */}
            {!isOnline && (
              <div className="p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-800 dark:text-amber-300 text-xs font-mono flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-amber-500 inline-block" />
                <span>Offline Mode: Saved on this device and sent automatically when online.</span>
              </div>
            )}

            {/* Office & Location Card */}
            <div className="p-3 rounded-xl bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono font-semibold uppercase tracking-wider text-slate-500">
                  Office &amp; Location
                </span>
                <span className="text-[9.5px] font-mono text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1">
                  <CheckCircle2 size={11} /> Auto-Matched
                </span>
              </div>

              {/* Entity Picker */}
              {selectedDeptObj && !isWallDropdownOpen ? (
                <div className="p-2.5 rounded-lg bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400 font-bold shrink-0">
                      <Building2 size={16} />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-xs font-bold text-slate-900 dark:text-white leading-snug">
                          {selectedDeptObj.name}
                        </span>
                        <span className="text-[9.5px] font-mono text-amber-600 dark:text-amber-400 font-bold inline-flex items-center gap-1">
                          <Clock size={10} /> {selectedDeptObj.sla || 48}h Target
                        </span>
                      </div>
                      <div className="text-[10.5px] text-slate-500 leading-snug">
                        {selectedDeptObj.ministry || selectedDeptObj.full || selectedDeptObj.sector}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setWallSearchQuery('');
                      setIsWallDropdownOpen(true);
                    }}
                    className="px-2.5 py-1 rounded-md border border-[#e3e6ea] dark:border-[#262b36] hover:bg-slate-100 dark:hover:bg-slate-800 text-[10.5px] font-mono font-bold text-slate-700 dark:text-slate-300 shrink-0 cursor-pointer"
                  >
                    Change
                  </button>
                </div>
              ) : (
                <div className="relative">
                  <div className="relative flex items-center">
                    <Search size={15} className="absolute left-3 text-slate-400 pointer-events-none" />
                    <input
                      type="text"
                      value={wallSearchQuery}
                      onChange={(e) => setWallSearchQuery(e.target.value)}
                      placeholder={
                        govEnabled
                          ? 'Search agency, hospital, school or desk (e.g. KCCA, NWSC, UNRA, Mulago)...'
                          : 'Search clinic, school, bank, restaurant, telecom or business...'
                      }
                      className="w-full bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] rounded-lg pl-9 pr-8 py-2 text-xs font-mono text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
                    />
                    <button
                      type="button"
                      onClick={() => setIsWallDropdownOpen(false)}
                      className="absolute right-2 text-slate-400 hover:text-slate-600 cursor-pointer p-0.5"
                    >
                      <X size={14} />
                    </button>
                  </div>

                  <div className="mt-1 max-h-60 overflow-y-auto rounded-lg bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] shadow-lg divide-y divide-[#e3e6ea] dark:divide-[#262b36]">
                    <div className="px-3 py-1.5 bg-[#f8f9fa] dark:bg-[#0e1116] flex items-center justify-between gap-2 sticky top-0 z-10">
                      <span className="text-[10px] font-mono uppercase tracking-wider text-slate-500 font-semibold">
                        {govEnabled ? 'Select Office / Provider' : 'Select Service Provider'}
                      </span>
                      <button
                        type="button"
                        onClick={async () => {
                          const coords = await requestUserGeo();
                          if (coords) {
                            toast('GPS locked · Sorted closest providers', 'emerald');
                          } else {
                            toast('Allow location permission to sort closest', 'amber');
                          }
                        }}
                        disabled={geoLoading}
                        className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold flex items-center gap-1 border cursor-pointer transition ${
                          userGeo
                            ? 'bg-emerald-600 text-white border-emerald-600'
                            : 'bg-white dark:bg-[#161a22] text-emerald-700 dark:text-emerald-400 border-emerald-300 dark:border-emerald-700'
                        }`}
                      >
                        <LocateFixed size={10} className={geoLoading ? 'animate-spin' : ''} />
                        <span>{geoLoading ? 'Locating...' : userGeo ? 'GPS Sorted Closest' : 'Sort Closest (GPS)'}</span>
                      </button>
                    </div>
                    {filteredWalls.map((d) => {
                      const dKm = userGeo
                        ? (() => {
                            const coords = getEntityCoordinates(d, country);
                            return distanceKm(userGeo.lat, userGeo.lng, coords.lat, coords.lng);
                          })()
                        : null;
                      return (
                        <button
                          key={d.id}
                          type="button"
                          onClick={() => {
                            setDept(d.id);
                            setIsWallDropdownOpen(false);
                          }}
                          className="w-full px-3 py-2 text-left hover:bg-emerald-500/10 flex items-center justify-between gap-2 text-xs cursor-pointer"
                        >
                          <div className="min-w-0">
                            <div className="font-bold text-slate-900 dark:text-white leading-snug">{d.name}</div>
                            {dKm !== null && (
                              <div className="text-[9.5px] font-mono text-emerald-600 dark:text-emerald-400 font-semibold">
                                {formatDistance(dKm)}
                              </div>
                            )}
                          </div>
                          <span className="text-[10px] font-mono text-slate-500 shrink-0">{d.sla || 48}h SLA</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Territory Row */}
              <div className="p-2.5 rounded-lg bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] flex flex-wrap sm:flex-nowrap items-center justify-between gap-2">
                <div className="flex items-start sm:items-center gap-2 min-w-0 flex-1">
                  <MapPin size={14} className="text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5 sm:mt-0" />
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-slate-900 dark:text-white leading-snug">
                      {resolvedParishName || 'Select Parish'} · {resolvedSubcountyName || 'Select Sub-county'}
                    </div>
                    <div className="text-[10px] font-mono text-slate-500 leading-snug">
                      {resolvedDistrictName || 'Select District'} · Selected Neighborhood
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowLocationPicker(!showLocationPicker)}
                  className="px-2.5 py-1 rounded-md border border-[#e3e6ea] dark:border-[#262b36] hover:bg-slate-100 dark:hover:bg-slate-800 text-[10.5px] font-mono font-bold text-slate-700 dark:text-slate-300 shrink-0 cursor-pointer flex items-center gap-1"
                >
                  <span>{showLocationPicker ? 'Done' : 'Change Location'}</span>
                  {showLocationPicker ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                </button>
              </div>

              {showLocationPicker && (
                <div className="p-2.5 bg-white dark:bg-[#161a22] rounded-lg border border-[#e3e6ea] dark:border-[#262b36] animate-fade-in space-y-2 pb-4">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <div>
                      <label className="text-[9.5px] font-mono text-slate-500 uppercase tracking-wider font-semibold block mb-1">
                        1. District / City ({territory.length})
                      </label>
                      <SearchableSelect
                        value={selectedDistrictNode?.id || district}
                        placeholder="Select District..."
                        searchPlaceholder="Search district or city..."
                        allowCustom
                        customLabelPrefix="Use district:"
                        options={territory.map((d) => ({
                          value: d.id,
                          label: d.name,
                          sublabel: d.region ? `${d.region} Region · ${d.children?.length || 0} sub-units` : undefined,
                          keywords: `${d.region || ''} ${d.variant || ''}`,
                        }))}
                        onChange={(val) => {
                          const matched = territory.find((d) => d.id === val || d.name.toLowerCase() === val.toLowerCase());
                          setDistrict(val);
                          const firstS = matched?.children?.[0];
                          const firstP = firstS?.children?.[0];
                          setSubcounty(firstS?.id || '');
                          setParish(firstP?.id || '');
                        }}
                      />
                    </div>

                    <div>
                      <label className="text-[9.5px] font-mono text-slate-500 uppercase tracking-wider font-semibold block mb-1">
                        2. Sub-county / Division ({subcounties.length})
                      </label>
                      <SearchableSelect
                        value={selectedSubcountyNode?.id || subcounty}
                        disabled={!district}
                        placeholder="Select Sub-county..."
                        searchPlaceholder="Search division / sub-county..."
                        allowCustom
                        customLabelPrefix="Use sub-county:"
                        options={subcounties.map((s) => ({
                          value: s.id,
                          label: s.name,
                          sublabel: s.children ? `${s.children.length} parishes / wards` : undefined,
                        }))}
                        onChange={(val) => {
                          const matched = subcounties.find((s) => s.id === val || s.name.toLowerCase() === val.toLowerCase());
                          setSubcounty(val);
                          setParish(matched?.children?.[0]?.id || '');
                        }}
                      />
                    </div>

                    <div>
                      <label className="text-[9.5px] font-mono text-slate-500 uppercase tracking-wider font-semibold block mb-1">
                        3. Parish / Ward ({parishes.length})
                      </label>
                      <SearchableSelect
                        value={selectedParishNode?.id || parish}
                        disabled={!subcounty && subcounties.length > 0}
                        placeholder="Select Parish..."
                        searchPlaceholder="Search parish / ward..."
                        allowCustom
                        customLabelPrefix="Use parish:"
                        options={parishes.map((p) => ({
                          value: p.id,
                          label: p.name,
                        }))}
                        onChange={(val) => setParish(val)}
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Category Selector */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-[10px] font-mono text-slate-500 uppercase tracking-wider font-semibold">
                  Topic
                </label>
                {category === 'corruption' && (
                  <span className="text-[9.5px] font-mono text-rose-600 font-bold">+100 pts · Protected Report</span>
                )}
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none pb-1">
                {govEnabled && (
                  <button
                    type="button"
                    onClick={() => {
                      setCategory('corruption');
                      setSignalBulb('red');
                    }}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold shrink-0 transition flex items-center gap-1 border cursor-pointer ${
                      category === 'corruption'
                        ? 'bg-rose-600 text-white border-rose-600 shadow-2xs font-bold'
                        : 'bg-white dark:bg-[#161a22] border-[#e3e6ea] dark:border-[#262b36] text-rose-600 hover:border-rose-400'
                    }`}
                  >
                    <Lock size={12} />
                    <span>Bribery / Corruption</span>
                  </button>
                )}

                {CATEGORIES.filter(
                  (c) => c.id !== 'corruption' && (govEnabled || !['police', 'pothole'].includes(c.id))
                ).map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      setCategory(c.id);
                      if (c.id === 'praise') setSignalBulb('green');
                      else if (signalBulb === 'green') setSignalBulb('red');
                    }}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium shrink-0 transition border cursor-pointer ${
                      category === c.id
                        ? 'bg-emerald-600 text-white border-emerald-600 font-bold shadow-2xs'
                        : 'bg-white dark:bg-[#161a22] border-[#e3e6ea] dark:border-[#262b36] text-slate-700 dark:text-slate-300 hover:border-slate-400'
                    }`}
                  >
                    <span>{c.label.split(' ')[0]}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Headline & Body Canvas */}
            <div className="space-y-2">
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={
                  govEnabled
                    ? 'Headline summary (e.g. Major pothole gridlock at Kitante Road)...'
                    : 'Headline summary (e.g. Long clinic wait time or great bank service)...'
                }
                className="w-full bg-white dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] rounded-lg px-3 py-2 text-xs font-bold text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
              />

              <div className="relative rounded-lg border border-[#e3e6ea] dark:border-[#262b36] bg-white dark:bg-[#0e1116] p-3 transition focus-within:border-emerald-500">
                <textarea
                  ref={textareaRef}
                  rows={3}
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  placeholder={
                    signalBulb === 'green'
                      ? govEnabled
                        ? 'Commend outstanding public officers, completed road repairs, or restored utility services...'
                        : 'Commend outstanding doctors, teachers, bank tellers, transit crews, or businesses...'
                      : signalBulb === 'red'
                      ? govEnabled
                        ? 'Describe what broke down, location specifics, hazard level, or extortion incident...'
                        : 'Describe service delay, billing issue, safety concern, or provider complaint...'
                      : govEnabled
                      ? 'Share an official notice, development inquiry, or parish community update...'
                      : 'Share a consumer notice, campus update, or service advisory...'
                  }
                  className="w-full text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 bg-transparent resize-none focus:outline-none leading-relaxed"
                />

                {/* Hashtag Chips */}
                <div className="flex items-center gap-1.5 flex-wrap pt-1.5 border-t border-[#e3e6ea] dark:border-[#262b36]">
                  {(govEnabled
                    ? ['#FixOurRoads', '#WaterRestored', '#ZeroBribery', '#UrgentSLA']
                    : ['#FastService', '#GreatCare', '#BillingHelp', '#ServiceReview']
                  ).map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => {
                        if (!body.includes(tag)) {
                          setBody((prev) => (prev ? `${prev.trim()} ${tag} ` : `${tag} `));
                        }
                      }}
                      className="px-2 py-0.5 rounded text-[10px] font-mono font-semibold bg-[#f8f9fa] dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] text-emerald-600 dark:text-emerald-400 hover:border-emerald-500 cursor-pointer"
                    >
                      + {tag}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Consumer Star Rating & Visit Proof Strip (When rating or reviewing a Private Business) */}
            {(!govEnabled || !isGovernmentDept(selectedDeptObj as any)) && (
              <div className="p-3 rounded-xl bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] space-y-2.5">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-2">
                    <span className="text-[10.5px] font-mono font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                      Service Rating (Optional)
                    </span>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((starVal) => (
                        <button
                          key={starVal}
                          type="button"
                          onClick={() => setServiceRating((prev) => (prev === starVal ? 0 : starVal))}
                          aria-label={`Rate ${starVal} out of 5 stars`}
                          className="p-0.5 rounded hover:scale-110 transition-transform cursor-pointer"
                        >
                          <Star
                            size={16}
                            className={
                              starVal <= serviceRating
                                ? 'text-amber-500 fill-amber-500'
                                : 'text-slate-300 dark:text-slate-600'
                            }
                          />
                        </button>
                      ))}
                    </div>
                    {serviceRating > 0 && (
                      <span className="text-[11px] font-mono font-semibold text-amber-600 dark:text-amber-400 tabular-nums">
                        {serviceRating}.0 / 5
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5 flex-wrap">
                    {[
                      { id: 'in_person', label: 'In-Person Visit' },
                      { id: 'verified_receipt', label: 'Have Receipt / Order #' },
                      { id: 'none', label: 'General Note' },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setVisitProof(opt.id as any)}
                        className={`px-2 py-1 rounded-lg text-[10.5px] font-mono font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                          visitProof === opt.id
                            ? 'bg-emerald-600 text-white border-emerald-600'
                            : 'bg-white dark:bg-[#161a22] text-slate-600 dark:text-slate-300 border-[#e3e6ea] dark:border-[#262b36]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {visitProof === 'verified_receipt' && (
                  <input
                    type="text"
                    value={receiptRef}
                    onChange={(e) => setReceiptRef(e.target.value)}
                    placeholder="Optional receipt, order, or booking # (e.g. INV-4092)"
                    maxLength={64}
                    className="w-full bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] rounded-lg px-3 py-1.5 text-xs font-mono text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
                  />
                )}
              </div>
            )}

            {/* 1-Tap Thumb Action Bar (Photo/Video, Attach Doc/PDF, Mic, GPS) */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*,video/*,.pdf,application/pdf,.doc,.docx"
                multiple
                onChange={handleFileSelect}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className={`py-2 px-2 rounded-lg border text-[11px] sm:text-xs font-mono font-semibold flex items-center justify-center gap-1.5 text-center leading-tight transition cursor-pointer ${
                  stagedMedia.some((m) => m.type === 'image' || m.type === 'video')
                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-600'
                    : 'bg-[#f8f9fa] dark:bg-[#0e1116] border-[#e3e6ea] dark:border-[#262b36] text-slate-700 dark:text-slate-300 hover:border-slate-400'
                }`}
                title="Attach Field Photograph or Video Proof"
              >
                <Camera size={14} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>Photo / Video</span>
              </button>

              <input
                ref={docInputRef}
                type="file"
                accept=".pdf,application/pdf,.doc,.docx,.txt,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,image/*"
                multiple
                onChange={handleDocFileSelect}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => docInputRef.current?.click()}
                className={`py-2 px-2 rounded-lg border text-[11px] sm:text-xs font-mono font-semibold flex items-center justify-center gap-1.5 text-center leading-tight transition cursor-pointer ${
                  stagedMedia.some((m) => m.type === 'doc')
                    ? 'bg-amber-500/15 border-amber-500/40 text-amber-700 dark:text-amber-300'
                    : 'bg-[#f8f9fa] dark:bg-[#0e1116] border-[#e3e6ea] dark:border-[#262b36] text-slate-700 dark:text-slate-300 hover:border-amber-400'
                }`}
                title="Attach PDF Dossiers, Official Notices, or Stamped Council Letters"
              >
                <FileText size={14} className="text-amber-600 dark:text-amber-400 shrink-0" />
                <span>Add Document</span>
              </button>

              <button
                type="button"
                onClick={toggleRecording}
                className={`py-2 px-2 rounded-lg border text-[11px] sm:text-xs font-mono font-semibold flex items-center justify-center gap-1.5 text-center leading-tight transition cursor-pointer ${
                  isRecording
                    ? 'border-rose-500 bg-rose-500/10 text-rose-700 dark:text-rose-300 animate-pulse'
                    : voiceSaved
                    ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                    : 'bg-[#f8f9fa] dark:bg-[#0e1116] border-[#e3e6ea] dark:border-[#262b36] text-slate-700 dark:text-slate-300 hover:border-slate-400'
                }`}
                title="Record a voice note"
              >
                <Mic size={14} className={isRecording ? 'text-rose-600 shrink-0' : 'shrink-0'} />
                <span>{isRecording ? 'Recording...' : voiceSaved ? 'Voice Saved' : 'Voice Note'}</span>
              </button>

              <button
                type="button"
                onClick={handleAcquireGps}
                className={`py-2 px-2 rounded-lg border text-[11px] sm:text-xs font-mono font-semibold flex items-center justify-center gap-1.5 text-center leading-tight transition cursor-pointer ${
                  gps
                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
                    : 'bg-[#f8f9fa] dark:bg-[#0e1116] border-[#e3e6ea] dark:border-[#262b36] text-slate-700 dark:text-slate-300 hover:border-slate-400'
                }`}
                title="Pin your GPS location"
              >
                <MapPin size={14} className={gps ? 'text-emerald-600 shrink-0' : 'text-slate-400 shrink-0'} />
                <span>{gps ? 'Location Pinned' : 'Pin Location'}</span>
              </button>
            </div>

            {recordedAudioUrl && (
              <div className="p-3 rounded-xl bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] space-y-2.5">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                    <span className="text-[11px] font-mono font-semibold text-slate-800 dark:text-slate-200">
                      Recorded Audio ({recordingSeconds > 0 ? `${recordingSeconds}s` : 'Ready'})
                    </span>
                    {isUploadingVoice && (
                      <span className="text-[10px] font-mono text-slate-500 animate-pulse">
                        Uploading...
                      </span>
                    )}
                    {!isUploadingVoice && recordedAudioUrl.startsWith('/api/audio/file/') && (
                      <span className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400">
                        Cloud Stored
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <audio controls src={recordedAudioUrl} className="h-7 max-w-[190px]" />
                    <button
                      type="button"
                      onClick={() => {
                        setRecordedAudioUrl(null);
                        setRecordedAudioDataUrl(null);
                        setVoiceSaved(false);
                        setRecordingSeconds(0);
                        setVoiceTranscript('');
                        setVoiceDetectedLang('Citizen Voice Testimony');
                        setVoiceDetectedLangCode('auto');
                        setVoiceTranscribeError(null);
                      }}
                      className="text-xs font-mono text-rose-600 hover:text-rose-700 cursor-pointer"
                    >
                      Delete
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5 border-t border-[#e3e6ea] dark:border-[#262b36] pt-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-mono font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      {isTranscribingVoice
                        ? 'Transcribing spoken language...'
                        : `Spoken Transcript · ${voiceDetectedLang}`}
                    </span>
                    {(recordedAudioDataUrl || recordedAudioUrl) && !isTranscribingVoice && (
                      <button
                        type="button"
                        onClick={() =>
                          transcribeVoiceClip(
                            recordedAudioUrl.startsWith('/api/audio/file/')
                              ? { audioUrl: recordedAudioUrl, mimeType: recordedMimeType }
                              : { base64Data: recordedAudioDataUrl || recordedAudioUrl, mimeType: recordedMimeType }
                          )
                        }
                        className="text-[10px] font-mono font-semibold text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
                      >
                        {voiceTranscript ? 'Re-transcribe' : 'Auto-Transcribe'}
                      </button>
                    )}
                  </div>
                  {voiceTranscribeError && (
                    <div className="text-[10.5px] font-mono text-amber-700 dark:text-amber-400">
                      {voiceTranscribeError}
                    </div>
                  )}
                  <textarea
                    rows={2}
                    value={voiceTranscript}
                    onChange={(e) => setVoiceTranscript(e.target.value)}
                    placeholder={
                      isTranscribingVoice
                        ? 'Listening and transcribing your spoken words...'
                        : 'Transcript of your voice note (optional — auto-filled when transcribed, or type/edit here)...'
                    }
                    className="w-full rounded-lg bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] px-2.5 py-1.5 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>
            )}

            {/* GPS Feedback & Manual Override */}
            <div className="flex items-center justify-between gap-2 text-[10px] font-mono text-slate-500 px-1">
              <span className="leading-snug break-all">{gps ? `GPS: ${gps.lat}, ${gps.lng}` : gpsStatus}</span>
              <button
                type="button"
                onClick={() => setShowManualGpsInput(!showManualGpsInput)}
                className="text-emerald-600 dark:text-emerald-400 hover:underline shrink-0 ml-2 cursor-pointer"
              >
                {showManualGpsInput ? 'Hide Manual' : 'Enter GPS'}
              </button>
            </div>

            {showManualGpsInput && (
              <div className="p-2.5 bg-[#f8f9fa] dark:bg-[#0e1116] rounded-lg border border-[#e3e6ea] dark:border-[#262b36] space-y-2.5">
                <GoogleMapsPinPicker
                  countryCode={country}
                  lat={parseFloat(manualLatInput || gps?.lat || '0')}
                  lng={parseFloat(manualLngInput || gps?.lng || '0')}
                  onSelectCoordinates={({ lat, lng, placeLabel }) => {
                    const latStr = lat.toFixed(6);
                    const lngStr = lng.toFixed(6);
                    setManualLatInput(latStr);
                    setManualLngInput(lngStr);
                    setGps({ lat: latStr, lng: lngStr });
                    setGpsStatus(
                      placeLabel
                        ? `Pinned via Google Maps: ${placeLabel}`
                        : `Pinned via Google Maps (${latStr}, ${lngStr})`
                    );
                  }}
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={manualLatInput}
                    onChange={(e) => setManualLatInput(e.target.value)}
                    placeholder="Latitude (0.3162)"
                    className="px-2 py-1 text-xs font-mono bg-white dark:bg-[#161a22] border rounded"
                  />
                  <input
                    type="text"
                    value={manualLngInput}
                    onChange={(e) => setManualLngInput(e.target.value)}
                    placeholder="Longitude (32.5781)"
                    className="px-2 py-1 text-xs font-mono bg-white dark:bg-[#161a22] border rounded"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleApplyManualGps}
                  className="w-full py-1 rounded bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-[10.5px] font-mono font-bold cursor-pointer"
                >
                  Save Coordinates
                </button>
              </div>
            )}

            {/* Staged Media Previews with Individual Captioning */}
            {stagedMedia.length > 0 && (
              <div className="space-y-2 pt-1">
                <div className="flex items-center justify-between text-[11px] font-mono text-slate-500">
                  <span>Attached Evidence ({stagedMedia.length} item{stagedMedia.length > 1 ? 's' : ''})</span>
                  <span className="text-[10px] text-emerald-600 dark:text-emerald-400">Add individual captions below</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {stagedMedia.map((m, idx) => (
                    <div
                      key={idx}
                      className="p-2.5 rounded-xl bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] space-y-2 shadow-2xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          {m.type === 'image' ? (
                            <img
                              src={m.url}
                              alt={m.name}
                              className="w-10 h-10 rounded-lg object-cover shrink-0 border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800"
                            />
                          ) : (
                            <div className="w-10 h-10 rounded-lg bg-amber-500/15 border border-amber-500/30 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                              <FileText size={20} />
                            </div>
                          )}
                          <div className="min-w-0">
                            <p className="text-[11px] font-semibold text-slate-900 dark:text-white break-words leading-snug">{m.name}</p>
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="text-[9.5px] font-mono text-slate-500">
                                {m.type === 'image' ? `Photo #${idx + 1}` : 'Official Doc / PDF'} · {m.size}
                              </span>
                              {m.type === 'doc' && (
                                <span className="px-1.5 py-0.2 rounded bg-amber-500/15 text-amber-700 dark:text-amber-300 text-[8.5px] font-mono font-bold">
                                  ONBOARDED
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeStagedMedia(idx)}
                          className="text-[10px] font-mono text-rose-600 hover:text-rose-700 hover:underline shrink-0 cursor-pointer"
                        >
                          Remove
                        </button>
                      </div>

                      {/* Individual Caption Input for Images */}
                      {m.type === 'image' && (
                        <input
                          type="text"
                          value={m.caption || ''}
                          onChange={(e) => updateStagedMediaCaption(idx, e.target.value)}
                          placeholder={`Caption for photo #${idx + 1} (e.g. View from main gate)...`}
                          className="w-full px-2.5 py-1.5 rounded-lg text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-1 focus:ring-emerald-500 text-slate-800 dark:text-slate-200 placeholder:text-slate-400"
                        />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Live Master Dossier Duplicate Radar */}
            {similarOpenPosts.length > 0 && (
              <div className="p-3 rounded-xl bg-[#f8f9fa] dark:bg-[#0e1116] border border-emerald-500/40 space-y-2 animate-fade-in">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-md bg-emerald-600 text-white flex items-center justify-center shrink-0">
                    <Layers size={13} />
                  </div>
                  <div>
                    <div className="text-[9.5px] font-mono font-bold uppercase text-emerald-700 dark:text-emerald-400">
                      Similar Report Nearby · +20 pts
                    </div>
                    <h4 className="text-xs font-bold text-slate-900 dark:text-white">Someone Already Reported This</h4>
                  </div>
                </div>

                {similarOpenPosts.map((sim) => (
                  <div
                    key={sim.id}
                    className="p-2 rounded-lg bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="text-[10px] font-mono text-emerald-600 font-semibold leading-snug">
                        #{sim.id.slice(-6).toUpperCase()} · {sim.upvotes} Witnesses
                      </div>
                      <div className="text-xs font-bold text-slate-900 dark:text-white leading-snug">{sim.title}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCompileIntoExisting(sim)}
                      className="px-2.5 py-1 rounded bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-mono font-semibold shrink-0 cursor-pointer flex items-center gap-1"
                    >
                      <span>Add Yours</span>
                      <ArrowRight size={10} />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Community Group / Stage Tag (Optional) */}
            <div className="p-3 rounded-xl bg-emerald-500/5 border border-emerald-500/25 space-y-2.5">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <ShieldCheck size={15} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <div>
                    <div className="text-xs font-bold text-slate-900 dark:text-white">
                      Local Group / Stage Tag (Optional)
                    </div>
                    <div className="text-[11px] text-slate-500">
                      Tag your local stage or community group to earn shared group rewards
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsFrontlineScout(!isFrontlineScout)}
                  className={`min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-semibold border transition cursor-pointer whitespace-nowrap ${
                    isFrontlineScout
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-white dark:bg-[#161a22] border-[#e3e6ea] dark:border-[#262b36] text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {isFrontlineScout ? 'Group Tagged' : '+ Tag Group'}
                </button>
              </div>

              {isFrontlineScout && (
                <div className="space-y-2.5 pt-1 animate-fade-in">
                  <div>
                    <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400 block mb-1">
                      Pick Existing Workstation or Type a New Stage Name
                    </label>
                    <SearchableSelect
                      value={selectedStageId || workstationName}
                      placeholder="Select or type workstation name..."
                      searchPlaceholder="Search stage or type a new stage name..."
                      allowCustom
                      customLabelPrefix="Start / Join Stage:"
                      options={availableStages
                        .filter((s) => s.country === country)
                        .map((s) => ({
                          value: s.id,
                          label: `${s.name} · ${s.scoutCount}/${s.thresholdRequired} ${s.isCertified ? 'Certified' : 'Incubating'}`,
                        }))}
                      onChange={(val) => {
                        const match = availableStages.find((s) => s.id === val);
                        if (match) {
                          setSelectedStageId(match.id);
                          setWorkstationName(match.name);
                          setScoutCategory(match.category);
                        } else {
                          setSelectedStageId('');
                          setWorkstationName(val);
                        }
                      }}
                      triggerClassName="bg-white dark:bg-[#161a22] rounded-xl"
                    />
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                    {FRONTLINE_CATEGORIES.map((cat) => (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => {
                          setScoutCategory(cat.id);
                          if (!selectedStageId && !workstationName.trim()) {
                            setWorkstationName(cat.example);
                          }
                        }}
                        className={`min-h-[36px] px-2.5 py-1.5 rounded-lg text-left border text-xs cursor-pointer leading-snug transition-colors ${
                          scoutCategory === cat.id
                            ? 'bg-emerald-600 text-white border-emerald-600 font-semibold'
                            : 'bg-white dark:bg-[#161a22] border-[#e3e6ea] dark:border-[#262b36] text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        {cat.label.split('(')[0].trim()}
                      </button>
                    ))}
                  </div>

                  <div className="text-[11px] text-slate-600 dark:text-slate-400 flex items-center gap-1.5">
                    <Info size={12} className="text-emerald-600 shrink-0" />
                    <span>
                      15 active scouts on the same workstation certify it publicly. Top 3 members by score share 50% / 30% / 20% of the station vault.
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Expandable Advanced Governance Suite Accordion */}
            <div>
              <button
                type="button"
                onClick={() => setAdvancedToolsOpen(!advancedToolsOpen)}
                className="w-full p-3 rounded-xl bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] hover:border-slate-400 transition flex items-center justify-between text-left cursor-pointer"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-7 h-7 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                    <SlidersHorizontal size={14} />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      <span>More Options</span>
                      {(includePoll || includeBeforeAfter || anonymous) && (
                        <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                      )}
                    </div>
                    <div className="text-[10px] font-mono text-slate-500 leading-snug">
                      Role, polls, before/after photos &amp; post anonymously
                    </div>
                  </div>
                </div>
                <div className="p-1 rounded bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] text-slate-500">
                  {advancedToolsOpen ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                </div>
              </button>

              {advancedToolsOpen && (
                <div className="mt-2.5 space-y-3 animate-fade-in pl-1">
                  {/* Profession */}
                  <div className="p-3 rounded-lg bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] space-y-1.5">
                    <label className="text-[10px] font-mono text-slate-500 uppercase tracking-wider font-semibold block">
                      Citizen Role / Trade
                    </label>
                    <SearchableSelect
                      value={profession}
                      onChange={(val) => setProfession(val)}
                      ariaLabel="Citizen Role or Trade"
                      placeholder="Select role or trade..."
                      searchPlaceholder="Search trade or profession..."
                      allowCustom
                      customLabelPrefix="Use role:"
                      options={[
                        { value: 'General Resident / Commuter', label: 'General Resident / Commuter' },
                        { value: 'Bodaboda Rider / Cyclist', label: 'Bodaboda Rider / Cyclist' },
                        { value: 'Taxi / Matatu / Commercial Driver', label: 'Taxi / Matatu / Commercial Driver' },
                        { value: 'Market Vendor / Local Trader', label: 'Market Vendor / Local Trader' },
                        { value: 'Healthcare Worker / Nurse', label: 'Healthcare Worker / Nurse' },
                        { value: 'Teacher / Student / Youth Leader', label: 'Teacher / Student / Youth Leader' },
                        { value: 'Civil Servant / Public Officer', label: 'Civil Servant / Public Officer' },
                      ]}
                      triggerClassName="bg-white dark:bg-[#161a22] font-mono"
                    />
                  </div>


                  {/* Referendum Poll */}
                  <div className="p-3 rounded-lg bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                        <BarChart3 size={13} className="text-emerald-600" />
                        <span>Community Referendum Poll</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setIncludePoll(!includePoll);
                          if (!pollQuestion && title) setPollQuestion(`How should ${dept.toUpperCase()} prioritize "${title}"?`);
                        }}
                        className="text-[10px] font-mono text-emerald-600 font-bold hover:underline cursor-pointer"
                      >
                        {includePoll ? 'Remove Poll' : '+ Add Poll'}
                      </button>
                    </div>

                    {includePoll && (
                      <div className="space-y-1.5 pt-1 animate-fade-in">
                        <input
                          type="text"
                          value={pollQuestion}
                          onChange={(e) => setPollQuestion(e.target.value)}
                          placeholder="Poll Question..."
                          className="w-full bg-white dark:bg-[#161a22] border rounded px-2 py-1 text-xs"
                        />
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-1">
                          <input
                            type="text"
                            value={pollOpt1}
                            onChange={(e) => setPollOpt1(e.target.value)}
                            placeholder="Option 1"
                            className="bg-white dark:bg-[#161a22] border rounded px-2 py-1 text-xs"
                          />
                          <input
                            type="text"
                            value={pollOpt2}
                            onChange={(e) => setPollOpt2(e.target.value)}
                            placeholder="Option 2"
                            className="bg-white dark:bg-[#161a22] border rounded px-2 py-1 text-xs"
                          />
                          <input
                            type="text"
                            value={pollOpt3}
                            onChange={(e) => setPollOpt3(e.target.value)}
                            placeholder="Option 3"
                            className="bg-white dark:bg-[#161a22] border rounded px-2 py-1 text-xs"
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Before & After Proof */}
                  <div className="p-3 rounded-lg bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                        <SlidersHorizontal size={13} className="text-emerald-600" />
                        <span>Before &amp; After Transformation Proof</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => setIncludeBeforeAfter(!includeBeforeAfter)}
                        className="text-[10px] font-mono text-emerald-600 font-bold hover:underline cursor-pointer"
                      >
                        {includeBeforeAfter ? 'Remove Slider' : '+ Add Slider'}
                      </button>
                    </div>

                    {includeBeforeAfter && (
                      <div className="space-y-2 pt-1 animate-fade-in">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          <div className="p-2 bg-white dark:bg-[#161a22] border rounded space-y-1">
                            <span className="text-[9.5px] font-mono font-bold text-rose-600 uppercase">1. Before Photo</span>
                            <input
                              type="file"
                              accept="image/*"
                              onChange={(e) => {
                                const f = e.target.files?.[0];
                                if (f) setBeforePhotoUrl(URL.createObjectURL(f));
                              }}
                              className="text-[10px] block w-full"
                            />
                            <input
                              type="text"
                              value={beforePhotoLabel}
                              onChange={(e) => setBeforePhotoLabel(e.target.value)}
                              placeholder="Before label"
                              className="w-full border rounded px-1.5 py-0.5 text-[10px]"
                            />
                          </div>

                          <div className="p-2 bg-white dark:bg-[#161a22] border rounded space-y-1">
                            <span className="text-[9.5px] font-mono font-bold text-emerald-600 uppercase">2. After Photo</span>
                            <input
                              type="file"
                              accept="image/*"
                              onChange={(e) => {
                                const f = e.target.files?.[0];
                                if (f) setAfterPhotoUrl(URL.createObjectURL(f));
                              }}
                              className="text-[10px] block w-full"
                            />
                            <input
                              type="text"
                              value={afterPhotoLabel}
                              onChange={(e) => setAfterPhotoLabel(e.target.value)}
                              placeholder="After label"
                              className="w-full border rounded px-1.5 py-0.5 text-[10px]"
                            />
                          </div>
                        </div>

                        {beforePhotoUrl && afterPhotoUrl && (
                          <BeforeAfterSlider
                            beforeUrl={beforePhotoUrl}
                            afterUrl={afterPhotoUrl}
                            beforeLabel={beforePhotoLabel}
                            afterLabel={afterPhotoLabel}
                            turnaroundTime={turnaroundInput}
                            compact={true}
                          />
                        )}
                      </div>
                    )}
                  </div>

                  {/* Hide My Name */}
                  <div className="p-3 rounded-lg bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] flex items-center justify-between gap-2">
                    <div>
                      <p className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                        <ShieldCheck size={13} className="text-emerald-600" />
                        <span>Hide My Name (Post Anonymously)</span>
                      </p>
                      <p className="text-[10px] font-mono text-slate-500">
                        Shows publicly as &ldquo;Verified Citizen&rdquo;
                      </p>
                    </div>
                    <label className="tog-wrap shrink-0">
                      <input type="checkbox" checked={anonymous} onChange={(e) => setAnonymous(e.target.checked)} />
                      <div className="tog-track"></div>
                      <div className="tog-thumb"></div>
                    </label>
                  </div>
                </div>
              )}
            </div>

            {/* Submit Action Bar */}
            <div className="space-y-2 pt-1 border-t border-[#e3e6ea] dark:border-[#262b36]">
              {offlineQueue.length > 0 && (
                <div className="p-2 rounded bg-amber-500/10 border border-amber-500/30 flex items-center justify-between text-xs font-mono">
                  <span>{offlineQueue.length} offline report(s) pending sync</span>
                  <button
                    type="button"
                    onClick={syncOfflineQueue}
                    className="px-2 py-0.5 rounded bg-emerald-600 text-white text-[10px] font-bold cursor-pointer"
                  >
                    Sync Now
                  </button>
                </div>
              )}

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <button
                  type="button"
                  onClick={handleDiscard}
                  className="bg-white dark:bg-[#0e1116] hover:bg-rose-50 dark:hover:bg-rose-950/40 border border-slate-200 dark:border-slate-800 hover:border-rose-300 text-rose-600 dark:text-rose-400 font-mono font-bold rounded-lg py-2.5 px-2 text-[11px] transition flex items-center justify-center gap-1 cursor-pointer shadow-2xs"
                  title="Discard draft and cancel report"
                >
                  <X size={13} />
                  <span>Discard</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleSubmit(true)}
                  className="bg-[#f8f9fa] dark:bg-[#0e1116] hover:border-amber-500 border border-[#e3e6ea] dark:border-[#262b36] text-slate-700 dark:text-slate-200 font-mono font-semibold rounded-lg py-2.5 px-2 text-[11px] transition flex items-center justify-center gap-1.5 cursor-pointer"
                  title="Save on this device and send later"
                >
                  <span>Save Offline ({offlineQueue.length})</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleSubmit(false)}
                  disabled={isSubmitting || (!body.trim() && !title.trim())}
                  className={`col-span-2 font-mono font-bold rounded-lg py-2.5 text-xs uppercase tracking-wider transition flex items-center justify-center gap-2 cursor-pointer shadow-md ${
                    isSubmitting || (!body.trim() && !title.trim())
                      ? 'bg-slate-200 dark:bg-slate-800 text-slate-400 cursor-not-allowed'
                      : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-600/20 active:scale-98'
                  }`}
                >
                  <Send size={14} />
                  <span>{isSubmitting ? 'Posting...' : 'Post Now'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
         STATUTORY DISPATCH DOCKET & PROOF OF FILING RECEIPT MODAL
         ========================================================================= */}
      {submittedDocketPost && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-md bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] rounded-2xl shadow-2xl overflow-hidden animate-scale-up">
            {/* Modal Top Bar */}
            <div className="p-4 border-b border-[#e3e6ea] dark:border-[#262b36] flex items-center justify-between bg-emerald-600/10">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center shadow-xs">
                  <CheckCircle2 size={16} />
                </div>
                <div>
                  <h4 className="font-bold text-xs text-slate-900 dark:text-white uppercase tracking-wider font-mono">
                    Post Saved
                  </h4>
                  <span className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400 font-semibold">
                    Public Reference Issued
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSubmittedDocketPost(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-5 space-y-4">
              <div className="p-3.5 rounded-xl bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] space-y-2">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-slate-400">REFERENCE #</span>
                  <span className="font-bold text-emerald-600 dark:text-emerald-400 select-all">
                    #{submittedDocketPost.id.slice(-6).toUpperCase()}
                  </span>
                </div>
                <div className="flex items-start justify-between gap-2 text-xs font-mono">
                  <span className="text-slate-400 shrink-0">SENT TO</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200 text-right leading-snug">
                    {selectedDeptObj.name}
                  </span>
                </div>
                <div className="flex items-start justify-between gap-2 text-xs font-mono">
                  <span className="text-slate-400 shrink-0">LOCATION</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200 text-right leading-snug">
                    {submittedDocketPost.territory?.parish || parish}, {submittedDocketPost.territory?.district || district}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-slate-400">RESPONSE TARGET</span>
                  <span className="font-bold text-amber-600 dark:text-amber-400 flex items-center gap-1">
                    <Clock size={11} />
                    <span>48h Response Window</span>
                  </span>
                </div>
              </div>

              <div className="space-y-1">
                <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white leading-snug">
                  {submittedDocketPost.title}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {submittedDocketPost.body}
                </p>
              </div>

              {/* Action Buttons */}
              <div className="space-y-2 pt-1">
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const text = `
================================================================================
          CIVICDUTY PUBLIC RECEIPT
================================================================================
Reference #:   #${submittedDocketPost.id.slice(-6).toUpperCase()}
Date:          ${new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
Sent To:       ${selectedDeptObj.name}
Area:          ${submittedDocketPost.territory?.parish || parish}, ${submittedDocketPost.territory?.district || district} (${submittedDocketPost.country})
Target:        48-Hour Response Window
Receipt Code:  SHA256-DOCKET-${submittedDocketPost.id.toUpperCase()}
Title:         ${submittedDocketPost.title}
================================================================================
Saved on the CivicDuty public accountability record.
`;
                      const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement('a');
                      a.href = url;
                      a.download = `CivicDuty_Receipt_${submittedDocketPost.id.slice(-6).toUpperCase()}.txt`;
                      document.body.appendChild(a);
                      a.click();
                      document.body.removeChild(a);
                      URL.revokeObjectURL(url);
                      toast('Receipt downloaded!', 'emerald');
                    }}
                    className="py-2.5 px-3 rounded-xl border border-[#e3e6ea] dark:border-[#262b36] bg-[#f8f9fa] dark:bg-[#0e1116] hover:bg-[#f1f3f4] dark:hover:bg-[#1e232d] text-xs font-mono font-semibold text-slate-700 dark:text-slate-300 flex items-center justify-center gap-1.5 transition cursor-pointer"
                  >
                    <Download size={13} />
                    <span>Download Receipt</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      const shareMsg = `CivicDuty Post #${submittedDocketPost.id.slice(-6).toUpperCase()}: Sent to ${selectedDeptObj.name} in ${parish}. 48h response window active.`;
                      navigator.clipboard.writeText(shareMsg);
                      toast('Post summary copied! Ready to share.', 'emerald');
                    }}
                    className="py-2.5 px-3 rounded-xl border border-[#e3e6ea] dark:border-[#262b36] bg-[#f8f9fa] dark:bg-[#0e1116] hover:bg-[#f1f3f4] dark:hover:bg-[#1e232d] text-xs font-mono font-semibold text-slate-700 dark:text-slate-300 flex items-center justify-center gap-1.5 transition cursor-pointer"
                  >
                    <Share2 size={13} />
                    <span>Share Link</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    const post = submittedDocketPost;
                    setSubmittedDocketPost(null);
                    setActivePost(post);
                    go('post_detail');
                  }}
                  className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-mono font-bold flex items-center justify-center gap-1.5 shadow-sm transition cursor-pointer"
                >
                  <span>View Post →</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
