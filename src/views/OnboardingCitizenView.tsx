import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { CountryCode, Department, IdentityDocumentType } from '../types';
import { COUNTRIES, allDepts } from '../data/countries';
import { primaryNodes } from '../data/tiers';
import {
  ChevronLeft,
  Search,
  Check,
  ShieldCheck,
  Fingerprint,
  BadgeCheck,
  Lock,
  MapPin,
  Layers,
  Compass,
  ArrowRight,
  Globe,
  ScanLine,
  AlertTriangle,
  FileCheck2,
  CheckCircle2,
  KeyRound,
  Smartphone,
  Sparkles,
  Zap,
} from 'lucide-react';
import { DeptIcon } from '../components/DeptIcon';
import { SearchableSelect } from '../components/SearchableSelect';
import { trackVisitorInteraction } from '../services/analyticsService';

const FOREIGN_DOCUMENT_OPTIONS: {
  id: IdentityDocumentType;
  label: string;
  codePrefix: string;
  sample: string;
  desc: string;
}[] = [
  {
    id: 'work_permit',
    label: 'Work Permit (Class A–G / Expat)',
    codePrefix: 'WP',
    sample: 'WP-2026-884920',
    desc: 'Issued by Ministry of Internal Affairs / Immigration Directorate for employed foreign nationals.',
  },
  {
    id: 'alien_card',
    label: 'Alien Registration Card',
    codePrefix: 'ALN',
    sample: 'ALN-904821-REG',
    desc: 'Statutory Alien ID card issued by National Identification Authority (NIRA / IPRS / NIMC).',
  },
  {
    id: 'green_card',
    label: 'Green Card / Permanent Resident',
    codePrefix: 'GC',
    sample: 'GC-PR-7739104',
    desc: 'Permanent residency certificate granting full municipal & local civic reporting rights.',
  },
  {
    id: 'resident_permit',
    label: 'Resident / Dependent Permit',
    codePrefix: 'RP',
    sample: 'RP-2026-551902',
    desc: 'Medium-to-long-term residence permit for investors, spouses, and diplomatic dependents.',
  },
  {
    id: 'student_visa',
    label: 'Student Pass / University Visa',
    codePrefix: 'STU',
    sample: 'STU-PASS-339104',
    desc: 'International student visa or East African / ECOWAS / SADC academic study pass.',
  },
  {
    id: 'visitor_visa',
    label: 'Entry / Business / Tourist Visa',
    codePrefix: 'VISA',
    sample: 'VISA-EA-119402',
    desc: 'Short-term entry visa enabling highway safety, transit, utility, and emergency reporting.',
  },
];

const COUNTRY_ID_SPECS: Record<
  string,
  { agency: string; formatHint: string; sampleNid: string; samplePassport: string }
> = {
  UG: {
    agency: 'NIRA Uganda (14-Character NIN)',
    formatHint: 'Starts with CM (Male) or CF (Female) + 12 alphanumeric characters',
    sampleNid: 'CM92018104928K',
    samplePassport: 'B0294819',
  },
  KE: {
    agency: 'IPRS / Huduma Namba Kenya',
    formatHint: '8-digit National ID or 9-character e-Passport',
    sampleNid: '34918204',
    samplePassport: 'AK0948211',
  },
  TZ: {
    agency: 'NIDA Tanzania (20-Digit NIN)',
    formatHint: 'NIDA National ID or East African e-Passport',
    sampleNid: '19900412-11204-00001-24',
    samplePassport: 'AB492018',
  },
  RW: {
    agency: 'NIDA Rwanda (16-Digit Indangamuntu)',
    formatHint: 'Starts with 1 + birth year + 11 digits',
    sampleNid: '1199180049281014',
    samplePassport: 'PC904821',
  },
  NG: {
    agency: 'NIMC Nigeria (11-Digit NIN)',
    formatHint: '11-digit National Identification Number',
    sampleNid: '48291049281',
    samplePassport: 'A50294812',
  },
  ZA: {
    agency: 'DHA South Africa (13-Digit Smart ID)',
    formatHint: '13-digit SA ID Number (YYMMDDSSSSCAZ)',
    sampleNid: '9004125089084',
    samplePassport: 'M00294819',
  },
  GH: {
    agency: 'NIA Ghana Card (GHA-XXXXXXXXX-X)',
    formatHint: 'Starts with GHA followed by 9 digits and check digit',
    sampleNid: 'GHA-728194021-8',
    samplePassport: 'G2948102',
  },
};

export const OnboardingCitizenView: React.FC = () => {
  const {
    view,
    go,
    user,
    setUser,
    toast,
    profiles,
    setProfiles,
    ensureCitizenSession,
    openLegalCenter,
    showDemos,
    selectedCountry,
    setSelectedCountry,
    language,
    setLanguage,
    isCdOpsExempt,
    signOutToCountryGate,
    t,
  } = useApp();

  // Onboarding Mode: New Citizen Sign Up (3-Step) vs Returning Citizen Login (1-Step)
  const [citizenAuthMode, setCitizenAuthMode] = useState<'signup' | 'login'>('signup');
  const [acceptedCharter, setAcceptedCharter] = useState<boolean>(true);
  const [loginIdentifier, setLoginIdentifier] = useState<string>('');
  const [loginCountry, setLoginCountry] = useState<CountryCode>(
    ((selectedCountry || user?.country || 'UG') as CountryCode)
  );
  const [loginCitizenshipMode, setLoginCitizenshipMode] = useState<'citizen' | 'foreign_resident'>('citizen');
  const [loginForeignDocType, setLoginForeignDocType] = useState<IdentityDocumentType>('work_permit');
  const [loginForeignPermitNo, setLoginForeignPermitNo] = useState<string>('');
  const [loginOriginCountry, setLoginOriginCountry] = useState<CountryCode>('KE');

  // Onboarding Step 1 State
  const [citizenshipStatus, setCitizenshipStatus] = useState<'citizen' | 'foreign_resident'>('citizen');
  const [idType, setIdType] = useState<IdentityDocumentType>('nid');
  const [idVal, setIdVal] = useState('');
  const [country, setCountry] = useState<CountryCode | ''>(
    ((selectedCountry || user?.country || 'UG') as CountryCode)
  );

  useEffect(() => {
    if (selectedCountry && COUNTRIES[selectedCountry as CountryCode]) {
      setCountry(selectedCountry as CountryCode);
      setLoginCountry(selectedCountry as CountryCode);
    }
  }, [selectedCountry]);
  const [originCountry, setOriginCountry] = useState<CountryCode>('KE');
  const [permitNumber, setPermitNumber] = useState('');
  const [permitExpiry, setPermitExpiry] = useState('2027-12-31');
  const [phone, setPhone] = useState('');
  const [verificationScanStatus, setVerificationScanStatus] = useState<'idle' | 'scanning' | 'verified'>('idle');
  const [zkTokenHash, setZkTokenHash] = useState<string>('');

  // Onboarding Step 2 (Home) State
  const [homeSearch, setHomeSearch] = useState('');
  const [chosenHome, setChosenHome] = useState<{ id: string; name: string; path: string } | null>(null);

  // Onboarding Step 3 (Walls) State
  const [followedDepts, setFollowedDepts] = useState<string[]>([]);
  const [deptSearch, setDeptSearch] = useState('');

  // Fast Login Preference State
  const [fastLoginMethod, setFastLoginMethod] = useState<'google' | 'biometric' | 'pin'>('biometric');
  const [setupPin, setSetupPin] = useState<string>('2026');
  const [showPinModal, setShowPinModal] = useState<boolean>(false);
  const [enteredPin, setEnteredPin] = useState<string>('');
  const [pinError, setPinError] = useState<string | null>(null);

  const handleFastGoogleLogin = () => {
    const targetCountry = (loginCountry || country || 'UG') as CountryCode;
    const uid = 'usr-goog-' + targetCountry;
    const existing = profiles[uid] || {
      id: uid,
      country: targetCountry,
      verifiedCountryCode: targetCountry,
      citizenshipStatus: 'citizen' as const,
      identityDocumentType: 'nid' as const,
      id_frag: '8841',
      display_name: 'Google Verified Citizen',
      civic_score: 55,
      rank: 'Observer',
      followed: targetCountry === 'KE' ? ['ke-kplc', 'ke-ncwsc', 'ke-kura'] : targetCountry === 'RW' ? ['rw-reg', 'rw-wasac', 'rw-kigali'] : ['ug-unra', 'ug-nwsc', 'ug-kcca'],
      posts: 2,
      resolved: 1,
      corruption_reports: 0,
      upvotes_received: 12,
    };
    if (!profiles[uid]) {
      setProfiles((prev) => ({ ...prev, [uid]: existing }));
    }
    setUser({
      id: uid,
      role: 'citizen',
      country: targetCountry,
      verifiedCountryCode: targetCountry,
      citizenshipStatus: 'citizen',
      identityDocumentType: 'nid',
      nodeTag: COUNTRIES[targetCountry]?.node || 'NODE_01',
      followed: existing.followed,
      name: existing.display_name,
    });
    setSelectedCountry(targetCountry);
    trackVisitorInteraction('onboarding_complete', `Google One-Tap (${targetCountry})`, targetCountry, {
      countryCode: targetCountry,
      method: 'google_one_tap',
    });
    toast(`Signed in with Google for ${COUNTRIES[targetCountry]?.name}`, 'emerald');
    go('feed');
  };

  const handleFastBiometricLogin = () => {
    const targetCountry = (loginCountry || country || 'UG') as CountryCode;
    toast('Checking Fingerprint / Face ID...', 'emerald');
    setTimeout(() => {
      const uid = 'usr-bio-' + targetCountry;
      const existing = profiles[uid] || {
        id: uid,
        country: targetCountry,
        verifiedCountryCode: targetCountry,
        citizenshipStatus: 'citizen' as const,
        identityDocumentType: 'nid' as const,
        id_frag: '9042',
        display_name: 'Verified Citizen',
        civic_score: 65,
        rank: 'Watchdog',
        followed: targetCountry === 'KE' ? ['ke-kplc', 'ke-ncwsc', 'ke-kura'] : targetCountry === 'RW' ? ['rw-reg', 'rw-wasac', 'rw-kigali'] : ['ug-unra', 'ug-nwsc', 'ug-umeme'],
        posts: 3,
        resolved: 2,
        corruption_reports: 0,
        upvotes_received: 20,
      };
      if (!profiles[uid]) {
        setProfiles((prev) => ({ ...prev, [uid]: existing }));
      }
      setUser({
        id: uid,
        role: 'citizen',
        country: targetCountry,
        verifiedCountryCode: targetCountry,
        citizenshipStatus: 'citizen',
        identityDocumentType: 'nid',
        nodeTag: COUNTRIES[targetCountry]?.node || 'NODE_01',
        followed: existing.followed,
        name: existing.display_name,
      });
      setSelectedCountry(targetCountry);
      trackVisitorInteraction('onboarding_complete', `Biometric Passkey (${targetCountry})`, targetCountry, {
        countryCode: targetCountry,
        method: 'biometric',
      });
      toast('Signed in with Fingerprint / Face ID', 'emerald');
      go('feed');
    }, 350);
  };

  const handleFastPinSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (enteredPin.length < 4) {
      setPinError('Please enter your 4-digit PIN');
      return;
    }
    const targetCountry = (loginCountry || country || 'UG') as CountryCode;
    setShowPinModal(false);
    setPinError(null);
    const uid = 'usr-pin-' + targetCountry;
    const existing = profiles[uid] || {
      id: uid,
      country: targetCountry,
      verifiedCountryCode: targetCountry,
      citizenshipStatus: 'citizen' as const,
      identityDocumentType: 'nid' as const,
      id_frag: '4410',
      display_name: 'PIN Verified Citizen',
      civic_score: 50,
      rank: 'Observer',
      followed: targetCountry === 'KE' ? ['ke-kplc', 'ke-ncwsc', 'ke-kura'] : targetCountry === 'RW' ? ['rw-reg', 'rw-wasac', 'rw-kigali'] : ['ug-unra', 'ug-nwsc', 'ug-kcca'],
      posts: 1,
      resolved: 1,
      corruption_reports: 0,
      upvotes_received: 8,
    };
    if (!profiles[uid]) {
      setProfiles((prev) => ({ ...prev, [uid]: existing }));
    }
    setUser({
      id: uid,
      role: 'citizen',
      country: targetCountry,
      verifiedCountryCode: targetCountry,
      citizenshipStatus: 'citizen',
      identityDocumentType: 'nid',
      nodeTag: COUNTRIES[targetCountry]?.node || 'NODE_01',
      followed: existing.followed,
      name: existing.display_name,
    });
    setSelectedCountry(targetCountry);
    trackVisitorInteraction('onboarding_complete', `PIN Login (${targetCountry})`, targetCountry, {
      countryCode: targetCountry,
      method: 'pin',
    });
    toast('PIN verified — welcome back!', 'emerald');
    go('feed');
  };

  const detectCountry = (v: string): CountryCode | '' => {
    const val = v.trim().toUpperCase();
    if (/^CM\d/.test(val) || /^CF\d/.test(val) || /^UG/.test(val)) return 'UG';
    if (/^GHA/.test(val)) return 'GH';
    if (/^\d{8}$/.test(val)) return 'KE';
    if (/^\d{11}$/.test(val)) return 'NG';
    if (/^119\d/.test(val) || /^120\d/.test(val)) return 'RW';
    if (/^\d{13}$/.test(val)) return 'ZA';
    return '';
  };

  const computeDeterministicHash = (rawId: string, cCode: string, docType: string) => {
    const seed = `${cCode}:${docType}:${rawId.toUpperCase()}:CIVICDUTY-ZK-2026`;
    let h1 = 0xdeadbeef ^ seed.length;
    let h2 = 0x41c6ce57 ^ seed.length;
    for (let i = 0, ch; i < seed.length; i++) {
      ch = seed.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return `zk-sha256:${(h2 >>> 0).toString(16).padStart(8, '0')}${(h1 >>> 0).toString(16).padStart(8, '0')}`;
  };

  const handleIDInput = (val: string) => {
    setIdVal(val);
    setVerificationScanStatus('idle');
    const detected = detectCountry(val);
    if (detected && citizenshipStatus === 'citizen' && !country) {
      setCountry(detected);
    }
  };

  const handleRunVerificationScan = () => {
    const activeCountry = (country || 'UG') as CountryCode;
    const spec = COUNTRY_ID_SPECS[activeCountry] || {
      agency: `${COUNTRIES[activeCountry]?.name || activeCountry} National Civil Registry`,
      formatHint: 'National ID or ICAO e-Passport',
      sampleNid: `${activeCountry}-90284918`,
      samplePassport: `P-${activeCountry}-884920`,
    };

    let finalId = idVal.trim();
    if (!finalId) {
      finalId = idType === 'passport' ? spec.samplePassport : spec.sampleNid;
      setIdVal(finalId);
    }

    let finalPermit = permitNumber.trim();
    if (citizenshipStatus === 'foreign_resident' && !finalPermit) {
      const docMeta = FOREIGN_DOCUMENT_OPTIONS.find((d) => d.id === idType) || FOREIGN_DOCUMENT_OPTIONS[0];
      finalPermit = `${docMeta.codePrefix}-${activeCountry}-2026-8841`;
      setPermitNumber(finalPermit);
    }

    setVerificationScanStatus('scanning');
    setTimeout(() => {
      const hash = computeDeterministicHash(
        citizenshipStatus === 'foreign_resident' ? `${finalId}:${finalPermit}` : finalId,
        activeCountry,
        idType
      );
      setZkTokenHash(hash);
      setVerificationScanStatus('verified');
      toast(
        citizenshipStatus === 'foreign_resident'
          ? `Permit verified for ${COUNTRIES[activeCountry]?.name}`
          : `ID checked and verified (${spec.agency})`,
        'emerald'
      );
    }, 350);
  };

  const handleOb1Next = () => {
    if (!acceptedCharter) {
      toast('Please accept the Terms of Use and Privacy Policy to continue.', 'amber');
      return;
    }
    const activeCountry = (country || 'UG') as CountryCode;
    const spec = COUNTRY_ID_SPECS[activeCountry] || {
      agency: `${COUNTRIES[activeCountry]?.name} Registry`,
      formatHint: 'National ID',
      sampleNid: `${activeCountry}-9028491`,
      samplePassport: `P-${activeCountry}-884920`,
    };

    // Strict Country vs ID check for Citizens:
    if (citizenshipStatus === 'citizen' && idVal.trim()) {
      const detectedFromId = detectCountry(idVal.trim());
      if (detectedFromId && detectedFromId !== activeCountry) {
        toast(
          `That ID belongs to ${COUNTRIES[detectedFromId]?.name}. Please switch your country to ${COUNTRIES[detectedFromId]?.name}, or choose "Resident / Visitor" with your permit or visa.`,
          'amber'
        );
        return;
      }
    }

    if (citizenshipStatus === 'foreign_resident' && !permitNumber.trim()) {
      const docMeta = FOREIGN_DOCUMENT_OPTIONS.find((d) => d.id === idType) || FOREIGN_DOCUMENT_OPTIONS[0];
      setPermitNumber(`${docMeta.codePrefix}-${activeCountry}-2026-8841`);
    }

    let activeId = idVal.trim();
    if (!activeId) {
      activeId = idType === 'passport' ? spec.samplePassport : spec.sampleNid;
      setIdVal(activeId);
    }
    if (!country) {
      setCountry('UG');
    }
    if (!zkTokenHash) {
      setZkTokenHash(computeDeterministicHash(activeId, activeCountry, idType));
    }
    go('ob_home');
  };

  const handleReturningCitizenLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const raw = loginIdentifier.trim().toUpperCase() || `${loginCountry}-9028491`;
    const detectedFromId = detectCountry(raw);

    // Enforce Strict Country Access: A non-citizen cannot log into another country without a Foreigner Extension Document
    if (
      loginCitizenshipMode === 'citizen' &&
      detectedFromId &&
      detectedFromId !== loginCountry
    ) {
      toast(
        `ID [${raw}] belongs to ${COUNTRIES[detectedFromId]?.name}. Switch your country to ${COUNTRIES[detectedFromId]?.name} or choose "Resident / Visitor" with a valid permit or visa.`,
        'amber'
      );
      return;
    }

    if (loginCitizenshipMode === 'foreign_resident' && !loginForeignPermitNo.trim()) {
      toast(
        `Please enter your ${loginForeignDocType.replace('_', ' ')} number to sign in for ${COUNTRIES[loginCountry]?.name}.`,
        'amber'
      );
      return;
    }

    const targetCountry = loginCountry || detectedFromId || 'UG';
    const uid = 'usr-' + raw.replace(/[^A-Z0-9]/g, '').slice(-5) + '-' + targetCountry;
    const existingProfile = profiles[uid];

    const defaultFollowed =
      targetCountry === 'KE'
        ? ['ke-kplc', 'ke-ncwsc', 'ke-kura']
        : targetCountry === 'NG'
        ? ['ng-ikeja', 'ng-lawma', 'ng-ferma']
        : ['ug-unra', 'ug-nwsc', 'ug-umeme', 'ug-kcca'];

    const isForeigner = loginCitizenshipMode === 'foreign_resident';
    const homeOrigin = isForeigner ? loginOriginCountry : targetCountry;

    const activeProfile = existingProfile || {
      id: uid,
      country: targetCountry,
      verifiedCountryCode: homeOrigin,
      citizenshipStatus: isForeigner ? ('foreign_resident' as const) : ('citizen' as const),
      identityDocumentType: isForeigner ? loginForeignDocType : ('nid' as const),
      permitNumber: isForeigner ? loginForeignPermitNo.trim().toUpperCase() : undefined,
      originCountryCode: isForeigner ? loginOriginCountry : targetCountry,
      authorizedForeignCountries: isForeigner ? [targetCountry] : [],
      id_frag: raw.slice(-4) || '9028',
      display_name:
        user?.name ||
        (isForeigner
          ? `Resident (${loginOriginCountry}→${targetCountry}) #${raw.slice(-4) || '9028'}`
          : `Citizen #${raw.slice(-4) || '9028'}`),
      phone: raw.startsWith('+') ? raw : undefined,
      civic_score: 50,
      rank: 'Observer',
      followed: defaultFollowed,
      posts: 2,
      resolved: 1,
      corruption_reports: 0,
      upvotes_received: 14,
    };

    if (!existingProfile) {
      setProfiles((prev) => ({ ...prev, [uid]: activeProfile }));
    }

    setUser({
      id: uid,
      role: 'citizen',
      country: targetCountry,
      verifiedCountryCode: homeOrigin,
      citizenshipStatus: isForeigner ? 'foreign_resident' : 'citizen',
      identityDocumentType: isForeigner ? loginForeignDocType : 'nid',
      permitNumber: isForeigner ? loginForeignPermitNo.trim().toUpperCase() : undefined,
      originCountryCode: isForeigner ? loginOriginCountry : targetCountry,
      authorizedForeignCountries: isForeigner ? [targetCountry] : [],
      nodeTag: COUNTRIES[targetCountry]?.node || 'NODE_01',
      followed: activeProfile.followed || defaultFollowed,
      name: activeProfile.display_name,
    });
    setSelectedCountry(targetCountry);
    trackVisitorInteraction('onboarding_complete', `Citizen Sign-In (${targetCountry})`, targetCountry, {
      countryCode: targetCountry,
      method: 'id_signin',
    });

    toast(
      isForeigner
        ? `Permit verified for ${COUNTRIES[targetCountry]?.name}`
        : `Welcome back, ${activeProfile.display_name}!`,
      'emerald'
    );
    go('feed');
  };

  const handleFinishOnboarding = () => {
    const activeCountry = (country || selectedCountry || 'UG') as CountryCode;
    const countryDefaultDepts = allDepts(activeCountry).slice(0, 4).map((d) => d.id);
    let deptsToFollow = [...followedDepts];
    if (deptsToFollow.length < 3) {
      toast('Added your top 3 local public offices automatically.', 'emerald');
      deptsToFollow = Array.from(new Set([...deptsToFollow, ...countryDefaultDepts]));
      setFollowedDepts(deptsToFollow);
    }
    const cleanId = idVal.trim() || `${activeCountry}-9028491`;
    const uid = 'usr-' + cleanId.replace(/[^A-Z0-9]/gi, '').slice(-5) + '-' + activeCountry;
    const isForeigner = citizenshipStatus === 'foreign_resident';
    const homeOrigin = isForeigner ? originCountry : activeCountry;

    const newProfile = {
      id: uid,
      country: activeCountry,
      verifiedCountryCode: homeOrigin,
      citizenshipStatus,
      identityDocumentType: idType,
      permitNumber: isForeigner ? permitNumber.trim().toUpperCase() || `WP-${activeCountry}-8841` : undefined,
      permitExpiry: isForeigner ? permitExpiry : undefined,
      originCountryCode: homeOrigin,
      authorizedForeignCountries: isForeigner ? [activeCountry] : [],
      id_frag: cleanId.slice(-4) || '9999',
      display_name: isForeigner
        ? `Resident (${originCountry}→${activeCountry}) #${cleanId.slice(-4).toUpperCase()}`
        : 'Citizen ' + cleanId.slice(0, 4).toUpperCase(),
      phone,
      civic_score: 50,
      rank: 'Observer',
      followed: deptsToFollow,
      posts: 0,
      resolved: 0,
      corruption_reports: 0,
      upvotes_received: 0,
    };

    setProfiles((prev) => ({ ...prev, [uid]: newProfile }));

    setUser({
      id: uid,
      role: 'citizen',
      country: activeCountry,
      verifiedCountryCode: homeOrigin,
      citizenshipStatus,
      identityDocumentType: idType,
      permitNumber: newProfile.permitNumber,
      originCountryCode: homeOrigin,
      authorizedForeignCountries: isForeigner ? [activeCountry] : [],
      nodeTag: COUNTRIES[activeCountry]?.node || 'NODE_01',
      followed: deptsToFollow,
      name: newProfile.display_name,
    });
    setSelectedCountry(activeCountry);
    trackVisitorInteraction('onboarding_complete', `3-Step Citizen Onboarding (${activeCountry})`, activeCountry, {
      countryCode: activeCountry,
      method: 'full_onboarding',
    });

    toast(`Account ready — welcome to CivicDuty ${COUNTRIES[activeCountry]?.name}!`, 'emerald');
    go('feed');
  };

  const toggleDept = (deptId: string) => {
    if (followedDepts.includes(deptId)) {
      setFollowedDepts(followedDepts.filter((id) => id !== deptId));
    } else {
      setFollowedDepts([...followedDepts, deptId]);
    }
  };

  // STEP 1: Verify Identity
  if (view === 'ob1' || view === 'onboarding_citizen') {
    return (
      <div className="px-3.5 sm:px-5 pt-4 pb-16 animate-fade-in max-w-lg mx-auto text-slate-900 dark:text-slate-100">
        <div className="bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] rounded-xl overflow-hidden">
          {/* Top Studio Header Bar */}
          <div className="px-4 py-3 border-b border-[#e3e6ea] dark:border-[#262b36] bg-[#f8f9fa] dark:bg-[#0e1116] flex items-center justify-between gap-2">
            <button
              onClick={() => go('splash')}
              className="flex items-center gap-1 text-xs font-mono text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
            >
              <ChevronLeft size={14} />
              <span>Portal</span>
            </button>

            <div className="flex items-center gap-1.5 text-[10px] font-mono text-slate-500 dark:text-slate-400">
              <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20 font-bold">
                1 / 3 · Your ID
              </span>
              <span>·</span>
              <span>2 · Area</span>
              <span>·</span>
              <span>3 · Offices</span>
            </div>

            {showDemos ? (
              <button
                onClick={() => {
                  const committed = ensureCitizenSession();
                  setUser(committed);
                  go('feed');
                }}
                className="text-[10.5px] font-mono text-emerald-700 dark:text-emerald-400 font-semibold bg-emerald-500/10 border border-emerald-500/25 px-2.5 py-1 rounded-lg hover:bg-emerald-500/20 transition-colors flex items-center gap-1 cursor-pointer"
              >
                <span>{t('skipBtn') || 'Skip'}</span>
                <ArrowRight size={11} strokeWidth={1.75} />
              </button>
            ) : (
              <span className="text-[9.5px] font-mono text-slate-400">ID Required</span>
            )}
          </div>

          {/* 1-Tap Local Language Prompt (Rwanda / East Africa) */}
          {((country === 'RW' && language !== 'RW') ||
            (country === 'UG' && language !== 'LG' && language !== 'SW') ||
            ((country === 'KE' || country === 'TZ') && language !== 'SW')) && (
            <div className="mx-4 mt-3 px-3 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/35 border border-emerald-500/30 flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2 text-xs text-emerald-900 dark:text-emerald-200">
                <Globe size={14} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span className="font-medium">
                  {country === 'RW'
                    ? 'Uvuga Ikinyarwanda? Hindura ururimi rwa porogaramu'
                    : country === 'UG'
                    ? 'Prefer Oluganda or Kiswahili?'
                    : 'Unatumia Kiswahili? Badilisha lugha'}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                {country === 'RW' && (
                  <button
                    type="button"
                    onClick={() => setLanguage('RW')}
                    className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-mono font-semibold cursor-pointer"
                  >
                    Ikinyarwanda (RW) →
                  </button>
                )}
                {country === 'UG' && (
                  <>
                    <button
                      type="button"
                      onClick={() => setLanguage('LG')}
                      className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-mono font-semibold cursor-pointer"
                    >
                      Oluganda (LG)
                    </button>
                    <button
                      type="button"
                      onClick={() => setLanguage('SW')}
                      className="px-2.5 py-1 rounded-lg bg-white dark:bg-[#161a22] border border-emerald-500/40 text-emerald-700 dark:text-emerald-300 text-[11px] font-mono font-semibold cursor-pointer"
                    >
                      Kiswahili
                    </button>
                  </>
                )}
                {(country === 'KE' || country === 'TZ') && (
                  <button
                    type="button"
                    onClick={() => setLanguage('SW')}
                    className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-mono font-semibold cursor-pointer"
                  >
                    Kiswahili (SW) →
                  </button>
                )}
              </div>
            </div>
          )}

          <div className="p-4 sm:p-5 space-y-4">
            <div>
              <div className="flex items-center gap-1.5 text-[10px] font-mono text-emerald-600 dark:text-emerald-400 font-semibold uppercase tracking-wider mb-1">
                <Fingerprint size={12} />
                <span>
                  {citizenAuthMode === 'signup'
                    ? (t('verifyIdentityStep') || 'Step 1 of 3 · Verify Your Identity')
                    : 'Welcome Back · Quick Sign-In'}
                </span>
              </div>
              <h1 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white tracking-tight">
                {citizenAuthMode === 'signup' ? (t('createAccountTitle') || 'Create Your Citizen Account') : (t('signInTitle') || 'Sign In to CivicDuty')}
              </h1>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                {citizenAuthMode === 'signup'
                  ? 'One verified person = one real voice. Your ID stays private and only confirms you live in your community.'
                  : 'Sign in with one tap or enter your ID number or phone to open your Home Feed.'}
              </p>

              {/* 2-Tab Mode Switcher */}
              <div className="grid grid-cols-2 gap-1.5 p-1 mt-3.5 rounded-lg bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36]">
                <button
                  type="button"
                  onClick={() => setCitizenAuthMode('signup')}
                  className={`py-2 px-3 rounded-md text-xs font-mono font-semibold transition-colors cursor-pointer ${
                    citizenAuthMode === 'signup'
                      ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-950'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {t('newAccountTab') || 'New Account'}
                </button>
                <button
                  type="button"
                  onClick={() => setCitizenAuthMode('login')}
                  className={`py-2 px-3 rounded-md text-xs font-mono font-semibold transition-colors cursor-pointer ${
                    citizenAuthMode === 'login'
                      ? 'bg-emerald-600 text-white'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {t('signInTab') || 'Sign In'}
                </button>
              </div>
            </div>

            {citizenAuthMode === 'login' ? (
              <div className="space-y-3.5 animate-fade-in">
                {/* 1-Click Resume Saved Device Session Card */}
                {user && (
                  <div className="p-3.5 rounded-lg bg-[#f8f9fa] dark:bg-[#0e1116] border border-emerald-500/30 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center font-mono font-bold text-xs shrink-0">
                          {user.country || 'UG'}
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-slate-900 dark:text-white leading-snug">
                            Saved Session: {user.name || 'Verified Citizen Observer'}
                          </div>
                          <div className="text-[10.5px] font-mono text-emerald-700 dark:text-emerald-400 leading-snug">
                            {COUNTRIES[user.country]?.name} · {(user.followed || []).length} Monitored Desks
                          </div>
                        </div>
                      </div>
                      <span className="text-[9.5px] font-mono font-semibold px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 shrink-0">
                        Active
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        ensureCitizenSession();
                        toast(`Signed in as ${user.name || 'Citizen'}`, 'emerald');
                        go('feed');
                      }}
                      className="w-full py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-mono font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <span>Continue as {user.name || 'Citizen'} →</span>
                      <ArrowRight size={14} />
                    </button>
                  </div>
                )}

                {/* 1-Tap Quick Sign-In */}
                <div className="p-3.5 rounded-lg border border-emerald-500/30 bg-[#f8f9fa] dark:bg-[#0e1116] space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10.5px] font-mono font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
                      <Zap size={12} className="text-emerald-500" />
                      <span>Quick Sign-In</span>
                    </span>
                    <span className="text-[9.5px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-semibold">
                      1 Tap
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={handleFastGoogleLogin}
                      className="p-2.5 rounded-lg bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] hover:border-emerald-500 flex flex-col items-center justify-center gap-1 text-center transition-colors cursor-pointer group"
                    >
                      <div className="w-6 h-6 rounded-md bg-emerald-500/10 text-emerald-600 flex items-center justify-center group-hover:scale-105 transition-transform">
                        <Sparkles size={13} />
                      </div>
                      <span className="text-[10px] font-mono font-semibold text-slate-800 dark:text-slate-200">
                        Google
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={handleFastBiometricLogin}
                      className="p-2.5 rounded-lg bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] hover:border-emerald-500 flex flex-col items-center justify-center gap-1 text-center transition-colors cursor-pointer group"
                    >
                      <div className="w-6 h-6 rounded-md bg-emerald-500/10 text-emerald-600 flex items-center justify-center group-hover:scale-105 transition-transform">
                        <Fingerprint size={13} />
                      </div>
                      <span className="text-[10px] font-mono font-semibold text-slate-800 dark:text-slate-200">
                        Fingerprint
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setEnteredPin('');
                        setPinError(null);
                        setShowPinModal(true);
                      }}
                      className="p-2.5 rounded-lg bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] hover:border-emerald-500 flex flex-col items-center justify-center gap-1 text-center transition-colors cursor-pointer group"
                    >
                      <div className="w-6 h-6 rounded-md bg-emerald-500/10 text-emerald-600 flex items-center justify-center group-hover:scale-105 transition-transform">
                        <KeyRound size={13} />
                      </div>
                      <span className="text-[10px] font-mono font-semibold text-slate-800 dark:text-slate-200">
                        4-Digit PIN
                      </span>
                    </button>
                  </div>
                </div>

                <div className="relative flex items-center justify-center my-1">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-[#e3e6ea] dark:border-[#262b36]" />
                  </div>
                  <span className="relative px-2 bg-white dark:bg-[#161a22] text-[9.5px] font-mono uppercase tracking-wider text-slate-400">
                    Or Sign In with ID or Phone
                  </span>
                </div>

                {/* 1-Step ID / Phone Direct Login Form */}
                <form
                  onSubmit={handleReturningCitizenLogin}
                  className="p-3.5 rounded-lg border border-[#e3e6ea] dark:border-[#262b36] bg-[#f8f9fa] dark:bg-[#0e1116] space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-xs font-bold text-slate-900 dark:text-white">
                      Sign In with National ID, Passport, or Permit
                    </div>
                  </div>

                  {/* Citizen vs Resident / Visitor Switcher */}
                  <div className="grid grid-cols-2 gap-1.5 p-1 rounded-lg bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36]">
                    <button
                      type="button"
                      onClick={() => setLoginCitizenshipMode('citizen')}
                      className={`py-1.5 px-2.5 rounded text-[11px] font-mono font-semibold transition-colors cursor-pointer ${
                        loginCitizenshipMode === 'citizen'
                          ? 'bg-emerald-600 text-white'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      Citizen
                    </button>
                    <button
                      type="button"
                      onClick={() => setLoginCitizenshipMode('foreign_resident')}
                      className={`py-1.5 px-2.5 rounded text-[11px] font-mono font-semibold transition-colors cursor-pointer ${
                        loginCitizenshipMode === 'foreign_resident'
                          ? 'bg-amber-600 text-white'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      Resident / Visitor
                    </button>
                  </div>

                  <div>
                    <label className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block font-semibold mb-1">
                      {loginCitizenshipMode === 'citizen'
                        ? 'National ID (NIN), Citizen Passport, or Registered Phone'
                        : 'Passport Number or Home National ID'}
                    </label>
                    <input
                      type="text"
                      value={loginIdentifier}
                      onChange={(e) => {
                        setLoginIdentifier(e.target.value);
                        const det = detectCountry(e.target.value);
                        if (det && loginCitizenshipMode === 'citizen') setLoginCountry(det);
                      }}
                      placeholder={
                        loginCitizenshipMode === 'citizen'
                          ? 'e.g. CM90284918841 or +256 778 277 900'
                          : 'e.g. AK0948211 (Foreign Passport / ID)'
                      }
                      className="w-full bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] rounded-lg px-3 py-2 text-slate-900 dark:text-slate-100 text-xs font-mono focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block font-semibold mb-1">
                        {loginCitizenshipMode === 'citizen' ? 'Citizen Home Country' : 'Host Country to Enter'}
                      </label>
                      <SearchableSelect
                        value={loginCountry}
                        placeholder="Select Country..."
                        searchPlaceholder="Search country or code (e.g. Uganda, KE)..."
                        options={(Object.entries(COUNTRIES) as [CountryCode, any][]).map(([k, v]) => ({
                          value: k,
                          label: `[${k}] ${v.name}`,
                          keywords: `${k} ${v.name} ${v.currency || ''}`,
                        }))}
                        onChange={(val) => {
                          const nextC = val as CountryCode;
                          if (user && !isCdOpsExempt && nextC !== user.country) {
                            signOutToCountryGate(nextC, 'ob1');
                            return;
                          }
                          setLoginCountry(nextC);
                          setSelectedCountry(nextC);
                        }}
                        triggerClassName="bg-white dark:bg-[#161a22] px-3 py-2"
                      />
                    </div>

                    {loginCitizenshipMode === 'foreign_resident' && (
                      <div>
                        <label className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block font-semibold mb-1">
                          Country of Origin (Passport)
                        </label>
                        <SearchableSelect
                          value={loginOriginCountry}
                          placeholder="Select Origin Country..."
                          searchPlaceholder="Search country or code..."
                          options={(Object.entries(COUNTRIES) as [CountryCode, any][]).map(([k, v]) => ({
                            value: k,
                            label: `[${k}] ${v.name}`,
                            keywords: `${k} ${v.name}`,
                          }))}
                          onChange={(val) => setLoginOriginCountry(val as CountryCode)}
                          triggerClassName="bg-white dark:bg-[#161a22] px-3 py-2"
                        />
                      </div>
                    )}
                  </div>

                  {loginCitizenshipMode === 'foreign_resident' && (
                    <div className="p-3 rounded-lg bg-amber-500/5 border border-amber-500/25 space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400">
                          Foreigner Extension Document Required
                        </span>
                        {showDemos && (
                          <button
                            type="button"
                            onClick={() => {
                              const doc =
                                FOREIGN_DOCUMENT_OPTIONS.find((d) => d.id === loginForeignDocType) ||
                                FOREIGN_DOCUMENT_OPTIONS[0];
                              setLoginForeignPermitNo(`${doc.codePrefix}-${loginCountry}-2026-9042`);
                              if (!loginIdentifier) setLoginIdentifier(`P-${loginOriginCountry}-774920`);
                              toast(`Auto-filled verified ${doc.label} for ${COUNTRIES[loginCountry]?.name}`, 'emerald');
                            }}
                            className="text-[10px] font-mono font-semibold text-amber-700 dark:text-amber-300 underline cursor-pointer"
                          >
                            Fill Demo Permit
                          </button>
                        )}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <div>
                          <label className="text-[9.5px] font-mono text-slate-500 uppercase block mb-1">
                            Permit / Visa Category
                          </label>
                          <SearchableSelect
                            ariaLabel="Permit or Visa Category"
                            searchPlaceholder="Search permit or visa category..."
                            value={loginForeignDocType}
                            onChange={(val) => setLoginForeignDocType(val as IdentityDocumentType)}
                            triggerClassName="bg-white dark:bg-[#161a22] rounded-lg px-2.5 py-1.5 font-mono text-[11px]"
                            options={FOREIGN_DOCUMENT_OPTIONS.map((opt) => ({
                              value: opt.id,
                              label: opt.label,
                              keywords: `${opt.id} ${opt.codePrefix || ''}`,
                            }))}
                          />
                        </div>
                        <div>
                          <label className="text-[9.5px] font-mono text-slate-500 uppercase block mb-1">
                            Permit / Visa Serial Number
                          </label>
                          <input
                            type="text"
                            value={loginForeignPermitNo}
                            onChange={(e) => setLoginForeignPermitNo(e.target.value)}
                            placeholder="e.g. WP-UG-2026-884920"
                            className="w-full bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] rounded-lg px-2.5 py-1.5 text-slate-900 dark:text-slate-100 text-[11px] font-mono"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  <button
                    type="submit"
                    className="w-full bg-slate-900 dark:bg-white text-white dark:text-slate-950 font-mono font-semibold rounded-lg py-2.5 text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <span>
                      {loginCitizenshipMode === 'foreign_resident'
                        ? `Verify Foreign Permit & Enter ${COUNTRIES[loginCountry]?.name} →`
                        : `Verify Citizen ID & Enter ${COUNTRIES[loginCountry]?.name} →`}
                    </span>
                    <ArrowRight size={14} />
                  </button>
                </form>
              </div>
            ) : (
              <div className="space-y-3.5">
                {/* Resident Status Selector: Citizen vs Living / Visiting Resident */}
                <div className="p-3 rounded-lg bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400 font-semibold">
                      Who Are You Registering As?
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setCitizenshipStatus('citizen');
                        setIdType('nid');
                        setVerificationScanStatus('idle');
                      }}
                      className={`p-2.5 rounded-lg border text-left transition-colors cursor-pointer ${
                        citizenshipStatus === 'citizen'
                          ? 'border-emerald-500/60 bg-emerald-500/10'
                          : 'border-[#e3e6ea] dark:border-[#262b36] bg-white dark:bg-[#161a22]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1.5">
                        <span className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                          <BadgeCheck size={14} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
                          <span>Citizen</span>
                        </span>
                      </div>
                      <p className="text-[10.5px] text-slate-500 dark:text-slate-400 mt-1 leading-snug">
                        Verify with your National ID or Passport for your home country.
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setCitizenshipStatus('foreign_resident');
                        setIdType('work_permit');
                        setVerificationScanStatus('idle');
                      }}
                      className={`p-2.5 rounded-lg border text-left transition-colors cursor-pointer ${
                        citizenshipStatus === 'foreign_resident'
                          ? 'border-amber-500/60 bg-amber-500/10'
                          : 'border-[#e3e6ea] dark:border-[#262b36] bg-white dark:bg-[#161a22]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1.5">
                        <span className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                          <Globe size={14} className="text-amber-600 dark:text-amber-400 shrink-0" />
                          <span>Resident / Visitor</span>
                        </span>
                      </div>
                      <p className="text-[10.5px] text-slate-500 dark:text-slate-400 mt-1 leading-snug">
                        Verify using your Work Permit, Resident Card, Alien ID, or Visa.
                      </p>
                    </button>
                  </div>
                </div>

                {/* Identity Document Type Selection */}
                {citizenshipStatus === 'citizen' ? (
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setIdType('nid');
                        setVerificationScanStatus('idle');
                      }}
                      className={`py-2.5 px-3 rounded-lg text-xs font-mono font-semibold border transition-colors flex items-center justify-center gap-1.5 cursor-pointer ${
                        idType === 'nid'
                          ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300'
                          : 'border-[#e3e6ea] dark:border-[#262b36] text-slate-600 dark:text-slate-400 bg-[#f8f9fa] dark:bg-[#0e1116]'
                      }`}
                    >
                      <BadgeCheck size={14} />
                      <span>National ID (NIN)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setIdType('passport');
                        setVerificationScanStatus('idle');
                      }}
                      className={`py-2.5 px-3 rounded-lg text-xs font-mono font-semibold border transition-colors flex items-center justify-center gap-1.5 cursor-pointer ${
                        idType === 'passport'
                          ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300'
                          : 'border-[#e3e6ea] dark:border-[#262b36] text-slate-600 dark:text-slate-400 bg-[#f8f9fa] dark:bg-[#0e1116]'
                      }`}
                    >
                      <Lock size={14} />
                      <span>Citizen e-Passport</span>
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2 p-3 rounded-lg bg-amber-500/5 border border-amber-500/25">
                    <div className="flex items-center justify-between gap-2">
                      <label className="text-[10px] font-mono text-amber-800 dark:text-amber-300 uppercase tracking-wider font-bold">
                        Select Foreigner Immigration Document
                      </label>
                      {showDemos && (
                        <button
                          type="button"
                          onClick={() => {
                            const activeC = (country || 'UG') as CountryCode;
                            const docMeta =
                              FOREIGN_DOCUMENT_OPTIONS.find((d) => d.id === idType) || FOREIGN_DOCUMENT_OPTIONS[0];
                            setPermitNumber(`${docMeta.codePrefix}-${activeC}-2026-8841`);
                            setIdVal(`P-${originCountry}-904821`);
                            handleRunVerificationScan();
                          }}
                          className="text-[10px] font-mono font-semibold text-amber-700 dark:text-amber-300 underline cursor-pointer"
                        >
                          Auto-Fill Demo Permit
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                      {FOREIGN_DOCUMENT_OPTIONS.map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => {
                            setIdType(opt.id);
                            setVerificationScanStatus('idle');
                          }}
                          className={`p-2 rounded-lg border text-left transition-colors cursor-pointer ${
                            idType === opt.id
                              ? 'border-amber-500 bg-amber-500/15 text-slate-900 dark:text-white'
                              : 'border-[#e3e6ea] dark:border-[#262b36] bg-white dark:bg-[#161a22] text-slate-600 dark:text-slate-400'
                          }`}
                        >
                          <div className="text-[10.5px] font-mono font-bold leading-snug">{opt.codePrefix}</div>
                          <div className="text-[10px] leading-snug mt-0.5">
                            {opt.label.split(' (')[0]}
                          </div>
                        </button>
                      ))}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                      <div>
                        <label className="text-[10px] font-mono text-slate-500 uppercase block font-semibold mb-1">
                          Permit / Visa Number
                        </label>
                        <input
                          type="text"
                          value={permitNumber}
                          onChange={(e) => {
                            setPermitNumber(e.target.value);
                            setVerificationScanStatus('idle');
                          }}
                          placeholder="e.g. WP-UG-2026-8841"
                          className="w-full bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] rounded-lg px-2.5 py-1.5 text-slate-900 dark:text-slate-100 text-xs font-mono"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-mono text-slate-500 uppercase block font-semibold mb-1">
                          Country of Citizenship (Origin)
                        </label>
                        <SearchableSelect
                          value={originCountry}
                          placeholder="Select Origin Country..."
                          searchPlaceholder="Search country or code..."
                          options={(Object.entries(COUNTRIES) as [CountryCode, any][]).map(([k, v]) => ({
                            value: k,
                            label: `[${k}] ${v.name}`,
                            keywords: `${k} ${v.name}`,
                          }))}
                          onChange={(val) => setOriginCountry(val as CountryCode)}
                          triggerClassName="bg-white dark:bg-[#161a22] px-2.5 py-1.5"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* Country Selection & ID Input */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block font-semibold">
                      {citizenshipStatus === 'citizen' ? 'Your Country' : 'Country You Live In'}
                    </label>
                    <SearchableSelect
                      value={country}
                      placeholder="Select Country..."
                      searchPlaceholder="Search country or code..."
                      options={(Object.entries(COUNTRIES) as [CountryCode, any][]).map(([k, v]) => ({
                        value: k,
                        label: `[${k}] ${v.name}`,
                        keywords: `${k} ${v.name} ${v.currency || ''}`,
                      }))}
                      onChange={(val) => {
                        const nextC = val as CountryCode;
                        if (user && !isCdOpsExempt && nextC !== user.country) {
                          signOutToCountryGate(nextC, 'ob1');
                          return;
                        }
                        setCountry(nextC);
                        setSelectedCountry(nextC);
                        setVerificationScanStatus('idle');
                      }}
                      triggerClassName="bg-[#f8f9fa] dark:bg-[#0e1116] px-3 py-2"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block font-semibold">
                      {citizenshipStatus === 'foreign_resident'
                        ? 'Passport / National ID No.'
                        : idType === 'nid'
                        ? 'National ID Number (NIN)'
                        : 'Passport Number'}
                    </label>
                    <input
                      type="text"
                      value={idVal}
                      onChange={(e) => handleIDInput(e.target.value)}
                      placeholder={
                        COUNTRY_ID_SPECS[(country || 'UG') as string]?.sampleNid || 'CM92018104928K'
                      }
                      className="w-full bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] rounded-lg px-3 py-2 text-slate-900 dark:text-slate-100 text-xs font-mono focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                {/* Simple ID Verification Card */}
                <div className="p-3 rounded-lg bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] space-y-2.5">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="text-[10.5px] font-mono font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                      <ScanLine size={13} className="text-emerald-600 dark:text-emerald-400" />
                      <span>
                        Quick ID Check ({COUNTRIES[(country || 'UG') as CountryCode]?.name})
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={handleRunVerificationScan}
                      className="px-2.5 py-1 rounded bg-emerald-600 hover:bg-emerald-700 text-white text-[10.5px] font-mono font-semibold flex items-center gap-1 transition-colors cursor-pointer"
                    >
                      <FileCheck2 size={12} />
                      <span>
                        {verificationScanStatus === 'verified'
                          ? 'Check Again'
                          : 'Verify ID'}
                      </span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5 text-[10px] font-mono">
                    <div className="p-2 rounded bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36]">
                      <div className="text-slate-400">1 · Format</div>
                      <div className="font-semibold text-emerald-700 dark:text-emerald-400 mt-0.5">
                        {country || 'UG'} Format OK
                      </div>
                    </div>
                    <div className="p-2 rounded bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36]">
                      <div className="text-slate-400">2 · Document</div>
                      <div className="font-semibold text-emerald-700 dark:text-emerald-400 mt-0.5">
                        {verificationScanStatus === 'verified' ? 'Verified ✓' : 'Ready to Check'}
                      </div>
                    </div>
                    <div className="p-2 rounded bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36]">
                      <div className="text-slate-400">3 · Country</div>
                      <div className="font-semibold text-slate-900 dark:text-white mt-0.5">
                        {citizenshipStatus === 'foreign_resident'
                          ? `${originCountry} → ${country || 'UG'} Permit`
                          : `${country || 'UG'} Resident`}
                      </div>
                    </div>
                  </div>

                  {zkTokenHash && (
                    <div className="px-2.5 py-1.5 rounded bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-between gap-2 text-[10px] font-mono text-emerald-800 dark:text-emerald-300">
                      <span className="leading-snug">ID Confirmed · Number kept private</span>
                      <span className="shrink-0 font-bold">VERIFIED ✓</span>
                    </div>
                  )}
                </div>

                {/* Phone Input */}
                <div className="space-y-1">
                  <label className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block font-semibold">
                    Mobile Number <span className="text-slate-400 font-normal">(Optional · Used for rewards &amp; SMS alerts)</span>
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+256 778 277 900"
                      className="flex-1 bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] rounded-lg px-3 py-2 text-slate-900 dark:text-slate-100 text-xs font-mono focus:outline-none focus:border-emerald-500"
                    />
                    <button
                      type="button"
                      onClick={() => toast('Verification code sent via SMS', 'emerald')}
                      className="px-3 py-2 bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] hover:border-slate-400 text-slate-700 dark:text-slate-300 text-xs font-mono font-semibold rounded-lg whitespace-nowrap cursor-pointer"
                    >
                      Send Code
                    </button>
                  </div>
                </div>

                {/* Privacy Note & Consent */}
                <div className="p-3 bg-[#f8f9fa] dark:bg-[#0e1116] rounded-lg border border-[#e3e6ea] dark:border-[#262b36] space-y-2 text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                  <div className="flex items-start gap-2">
                    <ShieldCheck size={15} className="text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                    <span>
                      <strong>Privacy Promise:</strong> Your ID number is never shared publicly. It simply confirms you are a real resident in {COUNTRIES[(country || 'UG') as CountryCode]?.name}.
                    </span>
                  </div>

                  <label className="flex items-start gap-2 pt-2 border-t border-[#e3e6ea] dark:border-[#262b36] cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={acceptedCharter}
                      onChange={(e) => setAcceptedCharter(e.target.checked)}
                      className="mt-0.5 rounded accent-emerald-600"
                    />
                    <span className="text-[10.5px] text-slate-700 dark:text-slate-300">
                      I agree to the{' '}
                      <button
                        type="button"
                        onClick={() => openLegalCenter('terms')}
                        className="font-semibold text-emerald-700 dark:text-emerald-400 underline cursor-pointer"
                      >
                        Terms of Use
                      </button>
                      ,{' '}
                      <button
                        type="button"
                        onClick={() => openLegalCenter('privacy')}
                        className="font-semibold text-emerald-700 dark:text-emerald-400 underline cursor-pointer"
                      >
                        Privacy Policy
                      </button>
                      , and{' '}
                      <button
                        type="button"
                        onClick={() => openLegalCenter('ethics')}
                        className="font-semibold text-emerald-700 dark:text-emerald-400 underline cursor-pointer"
                      >
                        Community Rules
                      </button>
                      .
                    </span>
                  </label>
                </div>

                <button
                  onClick={handleOb1Next}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-mono font-semibold rounded-lg py-2.5 text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <span>{t('nextNeighborhood') || 'Next: Pick Your Neighborhood'}</span>
                  <ArrowRight size={14} />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // STEP 2: Home Location
  if (view === 'ob_home') {
    const activeCountry = (country || 'UG') as CountryCode;
    const primaryUnitName = activeCountry === 'KE' ? 'ward' : activeCountry === 'RW' ? 'sector' : 'parish';
    const allNodes = primaryNodes(activeCountry, undefined);
    const trimmedHomeSearch = homeSearch.trim().toLowerCase();
    const hits =
      trimmedHomeSearch.length >= 1
        ? allNodes
            .filter(
              (n) =>
                n.name.toLowerCase().includes(trimmedHomeSearch) ||
                n.path.toLowerCase().includes(trimmedHomeSearch)
            )
            .slice(0, 12)
        : allNodes.slice(0, 8);

    return (
      <div className="px-3.5 sm:px-5 pt-4 pb-16 animate-fade-in max-w-lg mx-auto text-slate-900 dark:text-slate-100">
        <div className="bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-[#e3e6ea] dark:border-[#262b36] bg-[#f8f9fa] dark:bg-[#0e1116] flex items-center justify-between gap-2">
            <button
              onClick={() => go('ob1')}
              className="flex items-center gap-1 text-xs font-mono text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
            >
              <ChevronLeft size={14} />
              <span>Step 1</span>
            </button>

            <div className="flex items-center gap-1.5 text-[10px] font-mono text-slate-500">
              <span>1 · Your ID</span>
              <span>·</span>
              <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20 font-bold">
                2 / 3 · {primaryUnitName.toUpperCase()}
              </span>
              <span>·</span>
              <span>3 · Offices</span>
            </div>

            <button
              onClick={() => {
                setChosenHome(null);
                go('ob3');
              }}
              className="text-[10.5px] font-mono text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
            >
              Skip →
            </button>
          </div>

          <div className="p-4 sm:p-5 space-y-4">
            <div>
              <div className="flex items-center gap-1.5 text-[10px] font-mono text-emerald-600 dark:text-emerald-400 font-semibold uppercase tracking-wider mb-1">
                <Compass size={12} />
                <span>Step 2 of 3 · Your Neighborhood</span>
              </div>
              <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white tracking-tight">
                Select Your Home {primaryUnitName.charAt(0).toUpperCase() + primaryUnitName.slice(1)}
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                Makes local reporting one tap away. You can still report issues anywhere in {COUNTRIES[activeCountry]?.name}.
              </p>
            </div>

            <div className="p-3.5 space-y-2.5 border border-[#e3e6ea] dark:border-[#262b36] bg-[#f8f9fa] dark:bg-[#0e1116] rounded-lg">
              {chosenHome ? (
                <div className="flex items-start justify-between gap-3 bg-emerald-500/10 border border-emerald-500/25 rounded-lg p-3">
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                      <MapPin size={13} className="text-emerald-600 dark:text-emerald-400" />
                      <span>{chosenHome.name}</span>
                    </div>
                    <div className="text-[10px] font-mono text-slate-500 dark:text-slate-400 mt-0.5">
                      {chosenHome.path}
                    </div>
                  </div>
                  <button
                    onClick={() => setChosenHome(null)}
                    className="text-[10px] font-mono text-emerald-700 dark:text-emerald-400 hover:underline shrink-0 font-semibold cursor-pointer"
                  >
                    Change
                  </button>
                </div>
              ) : (
                <>
                  <div className="relative">
                    <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      value={homeSearch}
                      onChange={(e) => setHomeSearch(e.target.value)}
                      placeholder={`Search your ${primaryUnitName} or pick below…`}
                      className="w-full bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] rounded-lg pl-9 pr-3 py-2 text-slate-900 dark:text-slate-100 text-xs font-mono focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div className="space-y-1.5 pt-1">
                    <div className="text-[10px] font-mono text-slate-500 uppercase">
                      {homeSearch.trim() ? 'Matching Neighborhoods' : `Suggested ${COUNTRIES[activeCountry]?.name} Areas`}
                    </div>
                    {hits.length === 0 ? (
                      <p className="text-[11px] font-mono text-slate-500 py-2">
                        No match found. Try a shorter spelling.
                      </p>
                    ) : (
                      hits.map((n) => (
                        <button
                          key={n.id}
                          onClick={() => {
                            setChosenHome(n);
                            setHomeSearch('');
                          }}
                          className="w-full text-left px-3 py-2 rounded-lg bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] hover:border-emerald-500/50 transition-colors flex items-center justify-between gap-2 cursor-pointer"
                        >
                          <div className="min-w-0">
                            <div className="text-xs font-semibold text-slate-900 dark:text-white leading-snug">
                              {n.name}
                            </div>
                            <div className="text-[10px] font-mono text-slate-500 dark:text-slate-400 leading-snug">
                              {n.path}
                            </div>
                          </div>
                          <span className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400 shrink-0">
                            Select →
                          </span>
                        </button>
                      ))
                    )}
                  </div>
                </>
              )}
            </div>

            <div className="p-3 bg-[#f8f9fa] dark:bg-[#0e1116] rounded-lg border border-[#e3e6ea] dark:border-[#262b36] text-[10.5px] font-mono text-slate-600 dark:text-slate-400">
              <span className="font-bold text-slate-900 dark:text-white flex items-center gap-1 mb-0.5">
                <ShieldCheck size={12} className="text-emerald-600 dark:text-emerald-400" />
                <span>Your Home Area Stays Private</span>
              </span>
              We only use this to pre-fill local reports and community updates. It is never shown on your public posts.
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => {
                  setChosenHome(null);
                  go('ob3');
                }}
                className="px-3.5 py-2.5 rounded-lg border border-[#e3e6ea] dark:border-[#262b36] text-slate-600 dark:text-slate-400 text-xs font-mono font-semibold hover:bg-[#f8f9fa] dark:hover:bg-[#0e1116] cursor-pointer"
              >
                Skip
              </button>
              <button
                onClick={() => {
                  if (!chosenHome && hits.length > 0) {
                    setChosenHome(hits[0]);
                  }
                  go('ob3');
                }}
                className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-mono font-semibold rounded-lg py-2.5 text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <span>Next: Follow Local Offices</span>
                <ArrowRight size={14} />
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // STEP 3: Pick Walls
  const activeCountry = (country || 'UG') as CountryCode;
  const depts = allDepts(activeCountry);
  const civic = depts.filter((d) => d.lane === 'civic');
  const consumer = depts.filter((d) => d.lane === 'consumer');

  const filterList = (list: Department[]) =>
    list.filter(
      (d) =>
        d.name.toLowerCase().includes(deptSearch.toLowerCase()) ||
        d.full.toLowerCase().includes(deptSearch.toLowerCase())
    );

  return (
    <div className="px-3.5 sm:px-5 pt-4 pb-16 animate-fade-in max-w-lg mx-auto text-slate-900 dark:text-slate-100">
      <div className="bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] rounded-xl overflow-hidden">
        <div className="px-4 py-3 border-b border-[#e3e6ea] dark:border-[#262b36] bg-[#f8f9fa] dark:bg-[#0e1116] flex items-center justify-between gap-2">
          <button
            onClick={() => go('ob_home')}
            className="flex items-center gap-1 text-xs font-mono text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
          >
            <ChevronLeft size={14} />
            <span>Step 2</span>
          </button>

          <div className="flex items-center gap-1.5 text-[10px] font-mono text-slate-500">
            <span>1 · Your ID</span>
            <span>·</span>
            <span>2 · Area</span>
            <span>·</span>
            <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20 font-bold">
              3 / 3 · OFFICES
            </span>
          </div>

          <button
            onClick={() => {
              const topThree = depts.slice(0, 4).map((d) => d.id);
              setFollowedDepts(topThree);
              toast('Picked top 4 local public offices', 'emerald');
            }}
            className="text-[10.5px] font-mono text-emerald-600 dark:text-emerald-400 font-semibold hover:underline flex items-center gap-1 cursor-pointer"
          >
            <CheckCircle2 size={11} />
            <span>Auto-Pick 4</span>
          </button>
        </div>

        <div className="p-4 sm:p-5 space-y-4">
          <div>
            <div className="flex items-center gap-1.5 text-[10px] font-mono text-emerald-600 dark:text-emerald-400 font-semibold uppercase tracking-wider mb-1">
              <Layers size={12} />
              <span>Step 3 of 3 · Follow Public Offices</span>
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white tracking-tight">
              Pick Offices &amp; Services to Follow
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
              Choose 3 or more offices (like Roads, Water, Power, or Health). Your feed will show community reports and official fixes from them.
            </p>
          </div>

          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={deptSearch}
              onChange={(e) => setDeptSearch(e.target.value)}
              placeholder="Search roads, water, clinics, councils..."
              className="w-full bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] rounded-lg pl-9 pr-3 py-2 text-slate-900 dark:text-slate-100 text-xs font-mono focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div className="max-h-80 overflow-y-auto space-y-3 pr-0.5">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider font-semibold">
                  Government Offices
                </span>
                <span className="text-[9.5px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-700 dark:text-emerald-400">
                  Public Services
                </span>
              </div>
              <div className="space-y-1.5">
                {filterList(civic).map((d) => {
                  const sel = followedDepts.includes(d.id);
                  return (
                    <div
                      key={d.id}
                      onClick={() => toggleDept(d.id)}
                      className={`p-2.5 rounded-lg border transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                        sel
                          ? 'border-emerald-500 bg-emerald-500/10'
                          : 'border-[#e3e6ea] dark:border-[#262b36] bg-[#f8f9fa] dark:bg-[#0e1116] hover:border-slate-400'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-7 h-7 rounded-md bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] flex items-center justify-center text-slate-700 dark:text-slate-300 shrink-0">
                          <DeptIcon dept={d} size={14} />
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-slate-900 dark:text-white leading-snug">
                            {d.name}
                          </div>
                          <div className="text-[10px] font-mono text-slate-500 dark:text-slate-400 leading-snug">
                            {d.ministry || d.full}
                          </div>
                        </div>
                      </div>
                      <div
                        className={`w-5 h-5 rounded flex items-center justify-center border shrink-0 ${
                          sel
                            ? 'bg-emerald-600 border-emerald-600 text-white'
                            : 'border-slate-300 dark:border-slate-700 text-transparent'
                        }`}
                      >
                        <Check size={12} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {consumer.length > 0 && (
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider font-semibold">
                    Utilities &amp; Service Providers
                  </span>
                  <span className="text-[9.5px] font-mono px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-700 dark:text-amber-400">
                    Water, Power &amp; Shops
                  </span>
                </div>
                <div className="space-y-1.5">
                  {filterList(consumer).map((d) => {
                    const sel = followedDepts.includes(d.id);
                    return (
                      <div
                        key={d.id}
                        onClick={() => toggleDept(d.id)}
                        className={`p-2.5 rounded-lg border transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                          sel
                            ? 'border-emerald-500 bg-emerald-500/10'
                            : 'border-[#e3e6ea] dark:border-[#262b36] bg-[#f8f9fa] dark:bg-[#0e1116] hover:border-slate-400'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-7 h-7 rounded-md bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] flex items-center justify-center text-slate-700 dark:text-slate-300 shrink-0">
                            <DeptIcon dept={d} size={14} />
                          </div>
                          <div className="min-w-0">
                            <div className="text-xs font-semibold text-slate-900 dark:text-white leading-snug">
                              {d.name}
                            </div>
                            <div className="text-[10px] font-mono text-slate-500 dark:text-slate-400 leading-snug">
                              {d.full}
                            </div>
                          </div>
                        </div>
                        <div
                          className={`w-5 h-5 rounded flex items-center justify-center border shrink-0 ${
                            sel
                              ? 'bg-emerald-600 border-emerald-600 text-white'
                              : 'border-slate-300 dark:border-slate-700 text-transparent'
                          }`}
                        >
                          <Check size={12} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Quick Sign-In Setup Card */}
          <div className="p-3.5 rounded-lg border border-emerald-500/30 bg-[#f8f9fa] dark:bg-[#0e1116] space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10.5px] font-mono font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
                <Zap size={12} className="text-emerald-500" />
                <span>Save a Quick Sign-In Method</span>
              </span>
              <span className="text-[9.5px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-semibold">
                1-Tap Next Time
              </span>
            </div>

            <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
              Pick an easy way to sign back in later without typing your full ID number again.
            </p>

            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setFastLoginMethod('google')}
                className={`p-2 rounded-lg border text-center transition-colors cursor-pointer flex flex-col items-center justify-center gap-1 ${
                  fastLoginMethod === 'google'
                    ? 'border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                    : 'border-[#e3e6ea] dark:border-[#262b36] bg-white dark:bg-[#161a22] text-slate-600 dark:text-slate-400'
                }`}
              >
                <Sparkles size={13} className={fastLoginMethod === 'google' ? 'text-emerald-500' : 'text-slate-400'} />
                <span className="text-[10px] font-mono font-semibold">Google</span>
              </button>

              <button
                type="button"
                onClick={() => setFastLoginMethod('biometric')}
                className={`p-2 rounded-lg border text-center transition-colors cursor-pointer flex flex-col items-center justify-center gap-1 ${
                  fastLoginMethod === 'biometric'
                    ? 'border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                    : 'border-[#e3e6ea] dark:border-[#262b36] bg-white dark:bg-[#161a22] text-slate-600 dark:text-slate-400'
                }`}
              >
                <Fingerprint size={13} className={fastLoginMethod === 'biometric' ? 'text-emerald-500' : 'text-slate-400'} />
                <span className="text-[10px] font-mono font-semibold">Fingerprint</span>
              </button>

              <button
                type="button"
                onClick={() => setFastLoginMethod('pin')}
                className={`p-2 rounded-lg border text-center transition-colors cursor-pointer flex flex-col items-center justify-center gap-1 ${
                  fastLoginMethod === 'pin'
                    ? 'border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                    : 'border-[#e3e6ea] dark:border-[#262b36] bg-white dark:bg-[#161a22] text-slate-600 dark:text-slate-400'
                }`}
              >
                <KeyRound size={13} className={fastLoginMethod === 'pin' ? 'text-emerald-500' : 'text-slate-400'} />
                <span className="text-[10px] font-mono font-semibold">4-Digit PIN</span>
              </button>
            </div>

            {fastLoginMethod === 'pin' && (
              <div className="pt-1">
                <label className="text-[9.5px] font-mono text-slate-500 uppercase tracking-wider block font-semibold mb-1">
                  Choose a 4-Digit PIN
                </label>
                <input
                  type="password"
                  maxLength={6}
                  value={setupPin}
                  onChange={(e) => setSetupPin(e.target.value)}
                  placeholder="Enter 4 digits"
                  className="w-full bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] rounded-lg px-3 py-1.5 text-slate-900 dark:text-slate-100 text-xs font-mono focus:outline-none focus:border-emerald-500"
                />
              </div>
            )}
          </div>

          <button
            onClick={handleFinishOnboarding}
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-mono font-semibold rounded-lg py-2.5 text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <span>
              {followedDepts.length < 3
                ? `${t('finishGoFeed') || 'Finish & Go to Home Feed'} →`
                : `Following ${followedDepts.length} · ${t('finishGoFeed') || 'Go to Home Feed'} →`}
            </span>
          </button>
        </div>
      </div>

      {/* 4-Digit PIN Unlock Modal */}
      {showPinModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] rounded-2xl max-w-xs w-full p-5 space-y-4 shadow-xl">
            <div className="text-center space-y-1">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 flex items-center justify-center mx-auto">
                <KeyRound size={20} />
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Enter Your 4-Digit PIN
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Unlock your account in one tap
              </p>
            </div>

            <form onSubmit={handleFastPinSubmit} className="space-y-3">
              <input
                type="password"
                maxLength={4}
                autoFocus
                value={enteredPin}
                onChange={(e) => {
                  setEnteredPin(e.target.value);
                  setPinError(null);
                }}
                placeholder="••••"
                className="w-full text-center tracking-[1em] text-xl font-mono py-2 rounded-lg bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] focus:outline-none focus:border-emerald-500"
              />
              {pinError && (
                <div className="text-[11px] font-mono text-rose-500 text-center font-semibold">
                  {pinError}
                </div>
              )}

              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setShowPinModal(false)}
                  className="flex-1 py-2 rounded-lg border border-[#e3e6ea] dark:border-[#262b36] text-xs font-mono font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-mono font-semibold"
                >
                  Unlock
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
