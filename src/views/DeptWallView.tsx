import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { getDept, getPsMinistryInfo } from '../utils/helpers';
import { COUNTRIES } from '../data/countries';
import { getCountryGovernanceSchema } from '../data/countryGovernance';
import { 
  ChevronLeft, 
  User, 
  Plus, 
  Gift, 
  Zap, 
  Building2, 
  TrendingUp, 
  ShieldCheck, 
  PhoneCall, 
  Radio, 
  Clock, 
  MapPin, 
  Coins, 
  CheckCircle2, 
  AlertTriangle, 
  UserCheck, 
  FileText, 
  Award,
  ExternalLink,
  MessageSquare,
  Bookmark,
  Globe,
  Landmark,
  Code,
  Copy,
  Check,
  X,
  QrCode,
  Megaphone,
  Edit3,
  Camera,
  Upload,
  Store,
  Ticket,
  ArrowRight,
  Lock,
  ChevronDown,
  ChevronUp,
  Star,
} from 'lucide-react';
import { getBranchesForDept } from '../data/enterpriseBranches';
import { getStoredMerchantProducts } from '../data/merchantLoyaltyData';
import { getLocalizedMerchantProductsForCountry, getCountryPerkProfile } from '../data/countryCurrency';
import { DeptIcon } from '../components/DeptIcon';
import { AccountabilityDocket } from '../components/AccountabilityDocket';
import { PostCardComponent } from '../components/PostCardComponent';
import { RewardModal } from '../components/RewardModal';
import { ProviderClaimModal } from '../components/ProviderClaimModal';
import { QrCodeModal } from '../components/QrCodeModal';
import { MerchantLoyaltyStudio } from '../components/MerchantLoyaltyStudio';
import { CountryRestrictedCard } from '../components/CountryRestrictedCard';

export const DeptWallView: React.FC = () => {
  const {
    user,
    setUser,
    ensureCitizenSession,
    activeDept,
    activeDeptCountry,
    posts,
    projects,
    wallTab,
    setWallTab,
    setPerkTab,
    openDeskPerksVaults,
    go,
    setActiveProject,
    toast,
    isEntityClaimed,
    getClaimedEntity,
    updateClaimedEntityDetails,
    nudgeCounts,
    nudgeEntity,
    showDemos,
    isCdOpsExempt,
  } = useApp();

  const [rewardModalOpen, setRewardModalOpen] = useState(false);
  const [showClaimModal, setShowClaimModal] = useState(false);
  const [showEditWallModal, setShowEditWallModal] = useState(false);
  const [showEmbedModal, setShowEmbedModal] = useState(false);
  const [showPlacardModal, setShowPlacardModal] = useState(false);
  const [copiedBadge, setCopiedBadge] = useState(false);
  const [selectedCitizen, setSelectedCitizen] = useState<{ name: string; postId?: string }>({
    name: 'Inzama Robin',
  });
  const [activeSubTab, setActiveSubTab] = useState<'all' | 'unresolved' | 'resolved' | 'overdue'>('all');
  const [showOfficerRoster, setShowOfficerRoster] = useState(false);
  const [showGrantLedger, setShowGrantLedger] = useState(false);
  const [showNudgeModal, setShowNudgeModal] = useState(false);
  const [nudgeXHandle, setNudgeXHandle] = useState('');
  const [focusedWallPostId, setFocusedWallPostId] = useState<string | null>(null);
  const [wallVouchers, setWallVouchers] = useState<any[]>([]);
  const [selectedBranchId, setSelectedBranchId] = useState<string | null>(null);

  const country = activeDeptCountry || user?.country || 'UG';
  const did = activeDept || 'kcca';
  const d = getDept(country, did);
  const deptBranches = getBranchesForDept(did);
  const wallPsInfo = getPsMinistryInfo(user);
  const userParish = user?.parish || 'Kamwokya II';
  const nearestBranch = React.useMemo(() => {
    if (deptBranches.length === 0) return null;
    const match = deptBranches.find(
      (b) =>
        b.parish.toLowerCase().includes(userParish.toLowerCase()) ||
        userParish.toLowerCase().includes(b.parish.toLowerCase())
    );
    return match || deptBranches[0];
  }, [deptBranches, userParish]);
  const activeBranch = selectedBranchId
    ? deptBranches.find((b) => b.id === selectedBranchId) || nearestBranch
    : nearestBranch;

  React.useEffect(() => {
    fetch(`/api/perks/vault?country=${country}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.vouchers) {
          setWallVouchers(data.vouchers);
        }
      })
      .catch(() => {});
  }, [country]);

  const rawDeptPosts = posts.filter((p) => p.dept === did && p.country === country);
  const deptPosts = (showDemos ? rawDeptPosts : rawDeptPosts.filter((p) => !p.is_demo)).sort((a, b) => {
    const aDemo = a.is_demo ? 1 : 0;
    const bDemo = b.is_demo ? 1 : 0;
    if (aDemo !== bDemo) return aDemo - bDemo;
    return 0;
  });
  const resolved = deptPosts.filter((p) => p.status === 'resolved').length;
  const overdue = deptPosts.filter((p) => p.status === 'overdue' || p.gov_status === 'overdue').length;
  const live = deptPosts.filter((p) => p.status !== 'resolved').length;
  const resPct = deptPosts.length > 0 ? Math.round((resolved / deptPosts.length) * 100) : 88;
  const ratedPosts = deptPosts.filter((p) => typeof p.rating === 'number' && p.rating >= 1 && p.rating <= 5);
  const avgRating =
    ratedPosts.length > 0
      ? Number((ratedPosts.reduce((sum, p) => sum + (p.rating || 0), 0) / ratedPosts.length).toFixed(1))
      : 0;
  const verifiedVisitsCount = deptPosts.filter((p) => p.visit_proof && p.visit_proof !== 'none').length;
  const isConsumer = d.lane === 'consumer';
  const isClaimed = isEntityClaimed(did);
  const claimRecord = getClaimedEntity(did);

  // Strictly check if current logged-in user is the owner/authorized officer of this desk
  const isDeskOwner = Boolean(
    user &&
      user.role !== 'citizen' && (
      user.dept === did ||
      user.dept === d.id ||
      (user.organization_name && d.name && (
        user.organization_name.toLowerCase().includes(d.name.toLowerCase()) ||
        d.name.toLowerCase().includes(user.organization_name.toLowerCase())
      )) ||
      (user.entity_type === 'non_government_entity' && user.dept === did) ||
      (user.role === 'node_admin' && (user.dept === did || user.dept === d.id))
    )
  );

  const displayWallName = claimRecord?.businessName || d.name;
  const displayWallDesc = claimRecord?.customDescription || d.full;
  const displayWallLocation = claimRecord?.customLocation || d.location || `${COUNTRIES[country]?.name || 'National'} Service Network`;
  const displayWallAvatar = claimRecord?.customAvatarUrl || '';
  const displayWallWebsite = claimRecord?.customWebsite || '';

  const isEducation = d.category === 'education';
  const isHealth = d.category === 'health';
  const isHospitality = d.category === 'hospitality';
  const isFinance = d.category === 'finance';
  const isTransport = d.category === 'transport';
  const isHousing = d.category === 'housing';

  const deptGov = getCountryGovernanceSchema(country || 'UG');
  const localSamplePhone = getCountryPerkProfile(country || 'UG').samplePhone;
  const isDeptUg = (country || 'UG').toUpperCase() === 'UG';

  const accountingOfficer = isDeptUg
    ? did.includes('gayaza') || did === 'gayaza_hs'
      ? { name: 'Robinah Kizito', role: 'Head Teacher & Academic Administrator', phone: '+256 414 567 401', email: 'headteacher@gayazahs.sc.ug' }
      : did.includes('namagunga') || did === 'namagunga'
      ? { name: 'Sr. Mary Grace Akello', role: 'Headmistress & Statutory Principal', phone: '+256 414 892 110', email: 'headmistress@msmnamagunga.ac.ug' }
      : did.includes('cafe_javas') || did.includes('javas') || did === 'cafe_javas'
      ? { name: 'Faruq Mandela', role: 'Customer Experience & Operations Lead', phone: '+256 312 000 000', email: 'care@cafejavas.co.ug' }
      : did.includes('nwsc')
      ? { name: 'Dr. Eng. Silver Mugisha', role: 'Managing Director & Accounting Officer', phone: '+256 313 315 100', email: 'md@nwsc.co.ug' }
      : did.includes('mulago')
      ? { name: 'Dr. Rosemary Byanyima', role: 'Executive Director & Chief Clinical Consultant', phone: '+256 414 554 001', email: 'director@mulago.or.ug' }
      : did.includes('stanbic')
      ? { name: 'Anne Juuko', role: 'Chief Executive & Customer Care Lead', phone: '+256 312 224 000', email: 'customercare@stanbic.co.ug' }
      : did.includes('serena')
      ? { name: 'Anthony Chege', role: 'General Manager & Resident Director', phone: '+256 414 309 000', email: 'reservations@serenahotels.com' }
      : did.includes('mak_univ') || did.includes('makerere')
      ? { name: 'Prof. Barnabas Nawangwe', role: 'Vice Chancellor & Accounting Officer', phone: '+256 414 542 803', email: 'vc@mak.ac.ug' }
      : isEducation
      ? { name: 'Dr. Jane Nabukenya', role: 'Head of Academic Standards & Parent Liaison', phone: '+256 414 123 456', email: 'academics@institution.ac.ug' }
      : isHealth
      ? { name: 'Dr. Robert Asaba', role: 'Clinical Director & Patient Quality Ombudsman', phone: '+256 414 789 012', email: 'quality@healthcenter.ug' }
      : isHospitality
      ? { name: 'Chef Patrick Mukasa', role: 'Executive Operations & Food Hygiene Director', phone: '+256 700 334 455', email: 'hygiene@dininggroup.com' }
      : isFinance
      ? { name: 'Florence Nambatya', role: 'Head of Consumer Protection & Credit Compliance', phone: '+256 312 998 877', email: 'ombudsman@bank.co.ug' }
      : isTransport
      ? { name: 'Hajj Sulaiman Ssebaggala', role: 'Fleet Safety Director & Stage Ombudsman', phone: '+256 772 556 677', email: 'safety@transitunion.ug' }
      : did.includes('kcca')
      ? { name: 'Eng. David Luyimbazi', role: 'Accounting Officer & Director Engineering', phone: '+256 414 901 000', email: 'engineering@kcca.go.ug' }
      : did.includes('unra')
      ? { name: 'Eng. Samuel Muhoozi', role: 'Director Roads & Bridges Maintenance', phone: '+256 312 249 000', email: 'roadmaintenance@unra.go.ug' }
      : did.includes('umeme')
      ? { name: 'Selestino Babungi', role: 'Managing Director & Lead Spokesperson', phone: '+256 312 360 000', email: 'customercare@umeme.co.ug' }
      : { name: 'Chief Administrative Officer (CAO)', role: 'Statutory Accounting Officer', phone: '+256 414 000 111', email: 'cao@district.go.ug' }
    : isEducation
    ? { name: `${d.name} Principal`, role: 'Academic Standards & Parent Liaison', phone: deptGov.samplePhone, email: `academics@${deptGov.utilityAgency.execEmailDomain}` }
    : isHealth
    ? { name: `${d.name} Medical Director`, role: 'Clinical Quality & Patient Ombudsman', phone: deptGov.samplePhone, email: `quality@${deptGov.utilityAgency.execEmailDomain}` }
    : isHospitality
    ? { name: `${d.name} Guest Lead`, role: 'Customer Experience & Operations Lead', phone: deptGov.samplePhone, email: `care@${deptGov.utilityAgency.execEmailDomain}` }
    : isFinance
    ? { name: `${d.name} Compliance Desk`, role: 'Consumer Protection & Financial Ombudsman', phone: deptGov.samplePhone, email: `ombudsman@${deptGov.utilityAgency.execEmailDomain}` }
    : isTransport
    ? { name: `${d.name} Safety Director`, role: 'Fleet Operations & Transit Ombudsman', phone: deptGov.samplePhone, email: `safety@${deptGov.utilityAgency.execEmailDomain}` }
    : isConsumer
    ? { name: `${d.name} Service Lead`, role: 'Head of Customer Care & Compliance', phone: deptGov.samplePhone, email: `care@${deptGov.utilityAgency.execEmailDomain}` }
    : { name: `${deptGov.tier3Short} (${deptGov.sampleJurisdictions[0] || deptGov.countryName})`, role: 'Statutory Accounting Officer', phone: deptGov.samplePhone, email: `desk@${deptGov.utilityAgency.execEmailDomain}` };

  // Edit Wall Modal Form State
  const [editBusinessName, setEditBusinessName] = useState('');
  const [editLocation, setEditLocation] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editAvatarUrl, setEditAvatarUrl] = useState('');
  const [editHotline, setEditHotline] = useState('');
  const [editWebsite, setEditWebsite] = useState('');
  const [editRepName, setEditRepName] = useState('');
  const [editRepRole, setEditRepRole] = useState('');
  const [editEmail, setEditEmail] = useState('');

  const openEditWallStudio = () => {
    setEditBusinessName(claimRecord?.businessName || d.name);
    setEditLocation(claimRecord?.customLocation || d.location || `${COUNTRIES[country]?.name || 'National'} Headquarters`);
    setEditDescription(claimRecord?.customDescription || d.full);
    setEditAvatarUrl(claimRecord?.customAvatarUrl || '');
    setEditHotline(claimRecord?.customHotline || (isConsumer ? localSamplePhone : isDeptUg ? '0800 100 066' : localSamplePhone));
    setEditWebsite(claimRecord?.customWebsite || `https://www.${did.replace(/[^a-z0-9]/gi, '').toLowerCase()}.org`);
    setEditRepName(claimRecord?.representativeName || accountingOfficer.name);
    setEditRepRole(claimRecord?.role || accountingOfficer.role);
    setEditEmail(claimRecord?.officialEmail || accountingOfficer.email);
    setShowEditWallModal(true);
  };

  const openNudgeXModal = () => {
    const cleanId = did.replace(/^[a-z]{2}[-_]/i, '').replace(/[^a-zA-Z0-9_]/g, '');
    const defaultHandle = `@${cleanId.charAt(0).toUpperCase() + cleanId.slice(1)}`;
    setNudgeXHandle(defaultHandle);
    setShowNudgeModal(true);
  };

  const formattedXHandle = nudgeXHandle.trim()
    ? nudgeXHandle.trim().startsWith('@')
      ? nudgeXHandle.trim()
      : `@${nudgeXHandle.trim()}`
    : `@${did.replace(/[^a-zA-Z0-9_]/g, '')}`;

  const autoNudgeMessage = isConsumer
    ? `Dear ${formattedXHandle} (${d.name}) leadership, citizens have filed ${deptPosts.length} public reports (${live} unresolved) on @CivicDuty. Claim your free 30-Day Founding Partner desk on https://civicduty.site to restore customer care SLA compliance.`
    : `Public notice to ${formattedXHandle} (${d.name} — ${accountingOfficer.name}): ${deptPosts.length} citizen dispatches (${live} unresolved) are logged on @CivicDuty. We urge the Accounting Officer to activate the statutory desk on https://civicduty.site`;

  const handleAvatarFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setEditAvatarUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveWallEdits = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isDeskOwner) {
      toast('Permission denied: Only authorized desk administrators can modify wall profile details.', 'red');
      setShowEditWallModal(false);
      return;
    }
    if (!editBusinessName.trim()) {
      toast('Business / Desk name cannot be empty.', 'amber');
      return;
    }
    updateClaimedEntityDetails(did, {
      businessName: editBusinessName.trim(),
      customLocation: editLocation.trim(),
      customDescription: editDescription.trim(),
      customAvatarUrl: editAvatarUrl.trim(),
      customHotline: editHotline.trim(),
      customWebsite: editWebsite.trim(),
      representativeName: editRepName.trim(),
      role: editRepRole.trim(),
      officialEmail: editEmail.trim(),
      phone: editHotline.trim(),
    });
    setShowEditWallModal(false);
  };

  const deptProjects = projects.filter((p) => p.dept === did);

  // Dynamic Official & Service Metadata based on category
  const ussdCode = `*3030*${(did.charCodeAt(0) % 50) + 10}#`;
  const tollFree = claimRecord?.customHotline || (isConsumer ? localSamplePhone : isDeptUg ? '0800 100 066' : localSamplePhone);
  const whatsappDesk = claimRecord?.phone || localSamplePhone;

  const fieldRoster = isEducation
    ? [
        { role: 'Academic Board Liaison', status: 'ON DUTY', parish: 'Senior Campus', lead: 'Mrs. S. Kateregga' },
        { role: 'Student Welfare & Safety', status: 'ACTIVE', parish: 'Boarding Facilities', lead: 'Mr. P. Otim' },
        { role: 'Tuition & Bursary Desk', status: 'OPEN', parish: 'Bursar Wing', lead: 'Accountant M. Auma' },
      ]
    : isHealth
    ? [
        { role: 'Emergency & Triage Unit', status: '24/7 ACTIVE', parish: 'Trauma Wing', lead: 'Dr. E. Kasule' },
        { role: 'Pharmacy & Drug Stocks', status: 'AUDITED', parish: 'Central Dispensary', lead: 'Pharm. K. Namubiru' },
        { role: 'Patient Rights Ombudsman', status: 'ON CALL', parish: 'Main Reception', lead: 'Nurse Supervisor B. Lutaaya' },
      ]
    : isHospitality
    ? [
        { role: 'Kitchen Hygiene Inspection', status: 'PASSED', parish: 'Central Kitchen', lead: 'Officer T. Mugenyi' },
        { role: 'Food Quality & Nutrition', status: 'MONITORED', parish: 'Pantry & Cold Storage', lead: 'QC Lead R. Alinda' },
        { role: 'Guest Services & Feedback', status: 'ACTIVE', parish: 'Front Floor', lead: 'Floor Manager D. Kigozi' },
      ]
    : isFinance
    ? [
        { role: 'ATM & Mobile Banking Desk', status: 'ONLINE 99.8%', parish: 'Metropolitan Network', lead: 'Tech Lead G. Byamukama' },
        { role: 'SME / PDM Micro-Loans Desk', status: 'ACTIVE', parish: 'Branch Hall', lead: 'Officer A. Tumushabe' },
        { role: 'Consumer Fraud Watchdog', status: 'MONITORING', parish: 'Security Center', lead: 'Analyst H. Birungi' },
      ]
    : [
        { role: 'Rapid Emergency Crew A', status: 'ON PATROL', parish: 'Metropolitan Zone', lead: 'Foreman K. Okello' },
        { role: 'Field Inspection Unit B', status: 'DISPATCHED', parish: 'Urban Center', lead: 'Officer H. Namutebi' },
        { role: 'Contractor Oversight Unit', status: 'STANDBY', parish: 'Infrastructure Desk', lead: 'Eng. P. Mukasa' },
      ];

  const countryInfo = COUNTRIES[country] || COUNTRIES.UG;
  const curr = countryInfo.currency || 'USD';
  const cName = countryInfo.name;

  // Localized fiscal grant facility and expenditure adapting per respective country
  let grantSource = '';
  let totalAllocated = 0;
  let disbursed = 0;

  // Multiplier scaled to national currency purchasing power
  let baseScale = 1;
  if (curr === 'UGX' || curr === 'TZS') {
    baseScale = 1000000000;
  } else if (curr === 'KES') {
    baseScale = 30000000;
  } else if (curr === 'NGN') {
    baseScale = 250000000;
  } else if (curr === 'GHS') {
    baseScale = 4000000;
  } else if (curr === 'RWF') {
    baseScale = 400000000;
  } else if (curr === 'EGP') {
    baseScale = 15000000;
  } else if (curr === 'ZAR') {
    baseScale = 8000000;
  } else {
    baseScale = 2500000;
  }

  if (isEducation) {
    if (country === 'KE') grantSource = 'Ministry of Education Free Day Secondary Capitation (FDSE) & Tuition Grant';
    else if (country === 'NG') grantSource = 'Universal Basic Education Commission (UBEC) Matching Capital Grant';
    else if (country === 'GH') grantSource = 'Ghana Education Trust Fund (GETFund) Institutional Facility';
    else if (country === 'RW') grantSource = 'Rwanda Basic Education Board (REB) Infrastructure Capitation';
    else if (country === 'EG') grantSource = 'Ministry of Education & Technical Education Modernization Grant';
    else if (country === 'ZA') grantSource = 'National Treasury Education Equitable Share & Infrastructure Grant';
    else if (country === 'UG') grantSource = 'Universal Primary & Secondary Capitation (MoES) Statutory Standard FY 2026/27';
    else grantSource = `${cName} Universal Capitation & Tuition Regulatory Standard FY 2026/27`;
    totalAllocated = Math.round(baseScale * 6.5);
    disbursed = Math.round(totalAllocated * 0.68);
  } else if (isHealth) {
    if (country === 'KE') grantSource = 'Social Health Authority (SHA) / Primary Healthcare Fund (PHCF)';
    else if (country === 'NG') grantSource = 'Basic Health Care Provision Fund (BHCPF) & NAFDAC Standard';
    else if (country === 'GH') grantSource = 'National Health Insurance Authority (NHIA) Primary Care Allocation';
    else if (country === 'RW') grantSource = 'Rwanda Biomedical Centre (RBC) & Mutuelle Primary Health Grant';
    else if (country === 'EG') grantSource = 'Universal Health Insurance Authority (UHIA) Medical Facility Grant';
    else if (country === 'ZA') grantSource = 'National Health Insurance (NHI) & Provincial Healthcare Allocation';
    else if (country === 'UG') grantSource = 'National Drug Authority (NDA) & Primary Healthcare (PHC) Allocation';
    else grantSource = `${cName} Primary Healthcare Allocation & Drug Quality Regulatory Fund`;
    totalAllocated = Math.round(baseScale * 8.2);
    disbursed = Math.round(totalAllocated * 0.62);
  } else if (isTransport) {
    if (country === 'KE') grantSource = 'Kenya Roads Board (KRB) / NTSA Public Transport Safety Standard';
    else if (country === 'NG') grantSource = 'Federal Road Maintenance Agency (FERMA) Transit Corridors Fund';
    else if (country === 'GH') grantSource = 'Ministry of Transport Road Fund & Safety Compliance Allocation';
    else if (country === 'RW') grantSource = 'Rwanda Transport Development Agency (RTDA) Transit Standard';
    else if (country === 'EG') grantSource = 'General Authority for Roads, Bridges & Land Transport (GARB)';
    else if (country === 'UG') grantSource = 'Uganda Road Fund / MoWT Route Operating Standard FY 2026/27';
    else grantSource = `${cName} Transport Regulation & Road Asset Maintenance Standard`;
    totalAllocated = Math.round(baseScale * 14.5);
    disbursed = Math.round(totalAllocated * 0.58);
  } else if (isFinance) {
    if (country === 'KE') grantSource = 'Central Bank of Kenya (CBK) Depositor Protection & Liquidity Standard';
    else if (country === 'NG') grantSource = 'Nigeria Deposit Insurance Corporation (NDIC) Capital Guarantee';
    else if (country === 'GH') grantSource = 'Bank of Ghana Depositor Protection Scheme (GDPS)';
    else if (country === 'RW') grantSource = 'National Bank of Rwanda (BNR) Prudential Financial Fund';
    else if (country === 'EG') grantSource = 'Central Bank of Egypt (CBE) Financial Stability & Depositor Reserve';
    else if (country === 'UG') grantSource = 'Bank of Uganda Capital Adequacy & Depositor Protection Fund';
    else grantSource = `${cName} Central Reserve Bank Capital Adequacy & Depositor Protection Fund`;
    totalAllocated = Math.round(baseScale * 18.0);
    disbursed = Math.round(totalAllocated * 0.75);
  } else if (d.category === 'utility' || did.includes('water') || did.includes('power') || did.includes('kplc') || did.includes('nwsc') || did.includes('umeme')) {
    if (country === 'KE') grantSource = 'Kenya Power (KPLC) / Water Resources Authority Infrastructure Bond';
    else if (country === 'NG') grantSource = 'Federal Ministry of Water Resources & TCN National Grid Expansion';
    else if (country === 'GH') grantSource = 'Ghana Water Company / PURC Public Utility Modernization Grant';
    else if (country === 'RW') grantSource = 'WASAC / REG Utility Capital Development & Rural Access Grant';
    else if (country === 'EG') grantSource = 'Holding Company for Water & Wastewater (HCWW) Capital Facility';
    else if (country === 'UG') grantSource = 'National Water Capital Dev & Pro-Poor Grid Expansion Grant';
    else grantSource = `${cName} Public Utility Capital Development & Grid Expansion Grant`;
    totalAllocated = Math.round(baseScale * 22.0);
    disbursed = Math.round(totalAllocated * 0.64);
  } else if (isHospitality) {
    if (country === 'KE') grantSource = 'Tourism Regulatory Authority (TRA) & Public Health Quality Standard';
    else if (country === 'NG') grantSource = 'Federal Consumer Protection Commission (FCCPC) Standards';
    else if (country === 'UG') grantSource = 'UNBS Quality Certification & Public Health Standards';
    else grantSource = `${cName} Consumer Protection & Public Health Quality Certification Standard`;
    totalAllocated = Math.round(baseScale * 3.5);
    disbursed = Math.round(totalAllocated * 0.72);
  } else {
    // Government or Municipal
    if (country === 'KE') grantSource = 'National Treasury County Revenue Allocation / NG-CDF Capital Facility';
    else if (country === 'NG') grantSource = 'Federation Account Allocation Committee (FAAC) Capital Development';
    else if (country === 'GH') grantSource = 'District Assemblies Common Fund (DACF) Capital Expenditure';
    else if (country === 'RW') grantSource = 'Ministry of Local Government (MINALOC) LODA Development Fund';
    else if (country === 'EG') grantSource = 'Ministry of Finance National Public Investment & Infrastructure Docket';
    else if (country === 'UG') grantSource = 'MoFPED DDEG / Uganda Road Fund Capital Grant FY 2026/27';
    else grantSource = `${cName} Discretionary Equalisation & Municipal Capital Development Grant`;
    totalAllocated = Math.round(baseScale * 12.0);
    disbursed = Math.round(totalAllocated * 0.60);
  }

  const fiscalGrant = {
    source: grantSource,
    totalAllocated,
    disbursed,
    currency: curr,
    openAuditHash: `0x${((did.charCodeAt(0) * 8912347) ^ 0xabcdef12).toString(16)}6f72a0...9f42`,
  };

  const filteredPosts = deptPosts.filter((p) => {
    if (activeSubTab === 'unresolved') return p.status !== 'resolved';
    if (activeSubTab === 'resolved') return p.status === 'resolved';
    if (activeSubTab === 'overdue') return p.status === 'overdue' || p.gov_status === 'overdue';
    return true;
  });

  if (user && !isCdOpsExempt && country !== user.country) {
    return <CountryRestrictedCard targetCountry={country} resourceLabel="office" />;
  }

  return (
    <div className="animate-fade-in pb-24 max-w-4xl mx-auto text-slate-900 dark:text-slate-100">
      {/* Top Navigation & Studio Profile Header */}
      <div className="px-4 pt-4 pb-4 bg-white dark:bg-[#161a22] border-b border-[#e3e6ea] dark:border-[#262b36]">
        <div className="flex items-center justify-between gap-2 mb-3">
          <button
            type="button"
            onClick={() => go('depts')}
            className="flex items-center gap-1 text-xs font-mono font-semibold text-slate-600 dark:text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors cursor-pointer"
          >
            <ChevronLeft size={15} />
            <span>Back to Services</span>
          </button>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setShowPlacardModal(true)}
              className="px-2.5 py-1.5 rounded-lg text-[10.5px] font-mono font-semibold bg-[#f8f9fa] hover:bg-[#f1f3f4] dark:bg-[#0e1116] dark:hover:bg-[#1e232d] text-slate-700 dark:text-slate-200 border border-[#e3e6ea] dark:border-[#262b36] flex items-center gap-1.5 cursor-pointer transition-colors"
              title="Download or print counter QR code"
            >
              <QrCode size={13} className="text-amber-500" />
              <span>QR Code</span>
            </button>

            <button
              type="button"
              onClick={() => {
                const activeU = user || ensureCitizenSession();
                const followedList = activeU.followed || [];
                const isF = followedList.includes(did);
                const updated = isF ? followedList.filter((x: string) => x !== did) : [...followedList, did];
                setUser({ ...activeU, followed: updated });
                toast(isF ? `Unfollowed ${d.name}` : `Following ${d.name}`, 'emerald');
              }}
              className={`px-2.5 py-1.5 rounded-lg text-[10.5px] font-mono font-semibold border transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer ${
                (user?.followed || []).includes(did)
                  ? 'bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/40'
                  : 'bg-[#f8f9fa] dark:bg-[#0e1116] text-slate-700 dark:text-slate-200 border-[#e3e6ea] dark:border-[#262b36] hover:border-amber-500/50'
              }`}
              title={(user?.followed || []).includes(did) ? 'Unfollow this service' : 'Follow this service'}
              aria-label={(user?.followed || []).includes(did) ? `Unfollow ${d.name}` : `Follow ${d.name}`}
            >
              <Bookmark size={12} className={(user?.followed || []).includes(did) ? 'fill-current text-amber-500' : 'text-slate-400'} />
              <span>{(user?.followed || []).includes(did) ? 'Following' : '+ Follow'}</span>
            </button>
          </div>
        </div>

        {/* Full-Width Unobstructed Entity Identity Header */}
        <div className="flex items-start justify-between gap-3.5 mb-4 flex-wrap">
          <div className="flex items-start gap-3.5 min-w-0 flex-1">
            <div className="relative group shrink-0 mt-0.5">
              {displayWallAvatar ? (
                <img
                  src={displayWallAvatar}
                  alt={displayWallName}
                  className="w-14 h-14 rounded-xl object-cover border border-[#e3e6ea] dark:border-[#262b36] bg-[#f8f9fa] dark:bg-[#0e1116]"
                />
              ) : (
                <div className="w-14 h-14 rounded-xl bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] flex items-center justify-center text-slate-700 dark:text-slate-300">
                  <DeptIcon dept={d} size={24} />
                </div>
              )}
              {isDeskOwner && (
                <button
                  type="button"
                  onClick={openEditWallStudio}
                  title="Change Wall Profile Picture & Details"
                  className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white flex items-center justify-center shadow-xs border-2 border-white dark:border-[#161a22] cursor-pointer"
                >
                  <Camera size={11} />
                </button>
              )}
            </div>
            <div className="flex-1 min-w-0 space-y-1">
              <div className="flex items-center gap-2 text-[10.5px] font-mono text-slate-500 dark:text-slate-400 flex-wrap">
                <span className="text-emerald-600 dark:text-emerald-400 font-semibold uppercase">
                  {isConsumer ? 'Local Service' : 'Public Office'}
                </span>
                {d.ministry && (
                  <>
                    <span>·</span>
                    <span>{d.ministry}</span>
                  </>
                )}
                {isClaimed && (
                  <span className="px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20 text-[9.5px] font-semibold">
                    VERIFIED
                  </span>
                )}
              </div>
              <h2 className="text-base sm:text-xl font-bold text-slate-900 dark:text-white leading-snug">
                {displayWallName}
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{displayWallDesc}</p>
              <div className="flex items-center gap-3 pt-0.5 text-[11px] font-mono text-slate-500 dark:text-slate-400 flex-wrap">
                <span className="inline-flex items-center gap-1 text-slate-700 dark:text-slate-300 font-medium">
                  <MapPin size={12} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span>{displayWallLocation}</span>
                </span>
                {displayWallWebsite && (
                  <a
                    href={displayWallWebsite}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 hover:underline"
                  >
                    <Globe size={11} />
                    <span>{displayWallWebsite.replace(/^https?:\/\//, '')}</span>
                  </a>
                )}
                {ratedPosts.length > 0 && (
                  <span className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400 font-semibold tabular-nums">
                    <Star size={12} className="fill-current" />
                    <span>{avgRating.toFixed(1)}</span>
                    <span className="text-slate-500 dark:text-slate-400 font-normal">
                      ({ratedPosts.length} {ratedPosts.length === 1 ? 'review' : 'reviews'})
                    </span>
                  </span>
                )}
              </div>
            </div>
          </div>

          {isDeskOwner && (
            <button
              type="button"
              onClick={openEditWallStudio}
              className="px-3 py-1.5 rounded-lg text-[11px] font-mono font-semibold bg-[#f8f9fa] hover:bg-emerald-500/10 dark:bg-[#0e1116] dark:hover:bg-emerald-500/15 text-slate-800 dark:text-slate-200 hover:text-emerald-700 dark:hover:text-emerald-300 border border-[#e3e6ea] dark:border-[#262b36] hover:border-emerald-500/40 flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
            >
              <Edit3 size={12} className="text-emerald-600 dark:text-emerald-400" />
              <span>Edit Wall Details</span>
            </button>
          )}
        </div>

        {/* Office / Service Status Banner */}
        {isConsumer ? (
          isClaimed ? (
            <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 rounded-xl mb-4 flex items-center justify-between flex-wrap gap-2.5">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="chip ch-resolved text-[9px] font-black flex items-center gap-1">
                  <CheckCircle2 size={11} /> Verified Service
                </span>
                <span className="text-xs text-emerald-950 dark:text-emerald-200 font-semibold">
                  Lead: {claimRecord?.representativeName || accountingOfficer.name} · {d.sla || 24}h Response Target
                </span>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                {isDeskOwner ? (
                  <>
                    <button
                      type="button"
                      onClick={openEditWallStudio}
                      className="px-2.5 py-1 rounded-lg text-[10.5px] font-mono font-semibold bg-white dark:bg-[#161a22] border border-emerald-400 dark:border-emerald-700 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/40 flex items-center gap-1 cursor-pointer"
                    >
                      <Edit3 size={11} />
                      <span>Edit Page</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowEmbedModal(true)}
                      className="px-2.5 py-1 rounded-lg text-[10.5px] font-mono font-semibold bg-emerald-600 hover:bg-emerald-700 text-white flex items-center gap-1 transition-all cursor-pointer"
                    >
                      <Code size={12} />
                      <span>Trust Badge</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => go('gov_inbox')}
                      className="px-2.5 py-1 rounded-lg text-[10.5px] font-mono font-semibold bg-emerald-700 hover:bg-emerald-800 text-white flex items-center gap-1 cursor-pointer"
                    >
                      <span>Open Desk →</span>
                    </button>
                  </>
                ) : (
                  <span className="px-2.5 py-1 rounded-lg text-[10px] font-mono font-semibold bg-white/80 dark:bg-emerald-900/30 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700/60 flex items-center gap-1">
                    <CheckCircle2 size={11} className="text-emerald-600 dark:text-emerald-400" />
                    <span>Active Desk</span>
                  </span>
                )}
              </div>
            </div>
          ) : (
            <div className="p-3.5 bg-amber-50/70 dark:bg-amber-950/20 border border-amber-300 dark:border-amber-700 rounded-xl mb-4 flex items-start justify-between flex-wrap gap-2.5">
              <div className="space-y-1 max-w-xl">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="chip text-[9.5px] font-black bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-300 border border-amber-300 dark:border-amber-700 flex items-center gap-1">
                    <AlertTriangle size={12} className="text-amber-600" /> Not Yet Joined
                  </span>
                  <span className="text-[10px] font-mono font-bold text-amber-800 dark:text-amber-400 tabular-nums">
                    {deptPosts.length} Public Posts
                  </span>
                </div>
                <p className="text-xs text-slate-800 dark:text-slate-200 font-medium leading-relaxed">
                  <strong>{d.name}</strong> has not claimed their response desk yet. Reports and praise posted here remain public and tracked.
                </p>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <button
                  onClick={openNudgeXModal}
                  className="px-3 py-1.5 rounded-lg text-xs font-mono font-semibold bg-amber-500 hover:bg-amber-600 text-slate-950 flex items-center gap-1.5 transition-colors cursor-pointer"
                  title="Attach X (@handle) & Nudge Leadership"
                >
                  <Megaphone size={13} />
                  <span>Nudge on X ({nudgeCounts[did] || 0})</span>
                </button>

                <button
                  onClick={() => setShowClaimModal(true)}
                  className="px-3.5 py-2 rounded-xl text-xs mono font-black bg-emerald-700 hover:bg-emerald-600 text-white shadow-2xs flex items-center gap-1.5 active:scale-95 transition-all cursor-pointer"
                >
                  <ShieldCheck size={13} />
                  <span>Claim Desk (Free Trial)</span>
                </button>
              </div>
            </div>
          )
        ) : isClaimed ? (
          <div className="p-3 bg-blue-50/70 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 rounded-2xl mb-4 flex items-center justify-between flex-wrap gap-2.5 text-xs shadow-2xs">
            <div className="flex items-center gap-2 flex-wrap min-w-0 flex-1">
              <span className="chip ch-gov text-[9px] font-black flex items-center gap-1">
                <Landmark size={11} /> Public Office · Active
              </span>
              <span className="text-xs text-blue-950 dark:text-blue-200 font-medium">
                Verified office desk · Replies and fix tracking active
              </span>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              {(wallPsInfo.isNationalSuperadmin || wallPsInfo.isMoLG) && (
                <button
                  type="button"
                  onClick={() => go(wallPsInfo.isMoLG ? 'ps_molg_rollout' : 'opm_command')}
                  className="px-2.5 py-1 rounded-lg text-[10.5px] font-mono font-semibold bg-blue-700 hover:bg-blue-800 text-white flex items-center gap-1 transition-all cursor-pointer"
                >
                  <FileText size={12} />
                  <span>{wallPsInfo.isMoLG ? 'MoLG Local Gov' : 'OPM Cross-MDA'}</span>
                </button>
              )}
              <span className="text-[10px] font-mono font-bold text-blue-800 dark:text-blue-300 px-2 py-0.5 rounded bg-blue-100 dark:bg-blue-900/60 border border-blue-300 dark:border-blue-700 tabular-nums">
                {d.sla || 48}h Target
              </span>
            </div>
          </div>
        ) : (
          <div className="p-3.5 bg-amber-50/70 dark:bg-amber-950/20 border border-amber-300 dark:border-amber-700 rounded-xl mb-4 flex items-start justify-between flex-wrap gap-2.5">
            <div className="space-y-1 max-w-xl">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="chip text-[9.5px] font-black bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-300 border border-amber-300 dark:border-amber-700 flex items-center gap-1">
                  <Landmark size={12} className="text-amber-600" /> Office Not Yet Active
                </span>
                <span className="text-[10px] font-mono font-bold text-amber-800 dark:text-amber-400 tabular-nums">
                  {deptPosts.length} Public Posts
                </span>
              </div>
              <p className="text-xs text-slate-800 dark:text-slate-200 font-medium leading-relaxed">
                Official replies for <strong>{d.name}</strong> are not active yet, but all reports and praise posted here remain public.
              </p>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <button
                onClick={openNudgeXModal}
                className="px-3 py-1.5 rounded-lg text-xs font-mono font-semibold bg-amber-500 hover:bg-amber-600 text-slate-950 flex items-center gap-1.5 transition-colors cursor-pointer"
                title="Attach X (@handle) & Nudge Official"
              >
                <Megaphone size={13} />
                <span>Nudge on X ({nudgeCounts[did] || 0})</span>
              </button>

              <button
                onClick={() => go('gov_billing')}
                className="px-3.5 py-2 rounded-xl text-xs mono font-black bg-blue-700 hover:bg-blue-800 text-white flex items-center gap-1.5 shadow-2xs active:scale-95 transition-all cursor-pointer"
              >
                <Building2 size={13} />
                <span>Activate Office Desk</span>
              </button>
            </div>
          </div>
        )}

        {/* Nationwide Branches & Nearest Outlet Locator (When Entity has Nationwide Branches) */}
        {deptBranches.length > 0 && activeBranch && (
          <div className="p-4 rounded-2xl bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] mb-3.5 space-y-3.5 shadow-2xs">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                  <Store size={14} />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <span>Local Branches &amp; Counters</span>
                    <span className="px-1.5 py-0.2 rounded text-[9px] font-mono bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/25 tabular-nums">
                      {deptBranches.length} Locations
                    </span>
                  </h3>
                  <span className="text-[10px] text-slate-500 font-mono">
                    Direct branch manager phone &amp; response targets
                  </span>
                </div>
              </div>

              {nearestBranch && (
                <div className="flex items-center gap-1.5 text-[10px] font-mono px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                  <MapPin size={11} className="text-emerald-600 shrink-0" />
                  <span>Nearest to you: <strong>{nearestBranch.name}</strong></span>
                </div>
              )}
            </div>

            {/* Horizontal Branch Selector Ribbon */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
              {deptBranches.map((b) => {
                const isSelected = activeBranch.id === b.id;
                const isNearest = nearestBranch?.id === b.id;
                return (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setSelectedBranchId(b.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-mono whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 ${
                      isSelected
                        ? 'bg-emerald-600 text-white font-bold shadow-xs'
                        : 'bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] text-slate-700 dark:text-slate-300 hover:border-emerald-500'
                    }`}
                  >
                    <Store size={12} className={isSelected ? 'text-white' : 'text-emerald-600'} />
                    <span>{b.name}</span>
                    {isNearest && (
                      <span
                        className={`px-1.5 py-0.2 rounded text-[8.5px] font-bold uppercase ${
                          isSelected ? 'bg-white/25 text-white' : 'bg-emerald-500/20 text-emerald-800 dark:text-emerald-300'
                        }`}
                      >
                        Nearest
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Selected Branch Spotlight Card */}
            <div className="p-3.5 rounded-xl bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2.5">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h4 className="text-sm font-bold text-slate-950 dark:text-white">
                      {activeBranch.name}
                    </h4>
                    <span className="px-2 py-0.5 rounded text-[9px] font-mono font-bold bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30">
                      {activeBranch.status.toUpperCase()}
                    </span>
                    <span className="px-2 py-0.5 rounded text-[9px] font-mono text-slate-600 dark:text-slate-400 bg-slate-200/60 dark:bg-slate-800 tabular-nums">
                      {activeBranch.slaHours}h Target
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-300 flex items-center gap-1.5 flex-wrap">
                    <MapPin size={12} className="text-emerald-600 shrink-0" />
                    <span>{activeBranch.landmark} · {activeBranch.parish}, {activeBranch.subcounty}, {activeBranch.district}</span>
                  </p>
                </div>

                <div className="flex items-center gap-3 shrink-0 text-right tabular-nums">
                  <div>
                    <span className="text-[10px] font-mono text-slate-400 block uppercase">Satisfaction</span>
                    <span className="text-sm font-black text-emerald-600 dark:text-emerald-400 font-mono">
                      {activeBranch.ratingScore}%
                    </span>
                  </div>
                  <div className="border-l border-[#e3e6ea] dark:border-[#262b36] pl-3">
                    <span className="text-[10px] font-mono text-slate-400 block uppercase">Fixed</span>
                    <span className="text-sm font-black text-slate-800 dark:text-slate-200 font-mono">
                      {activeBranch.resolvedTicketsCount}
                    </span>
                  </div>
                </div>
              </div>

              {/* Branch Manager Direct Contact & Teams */}
              <div className="pt-2.5 border-t border-[#e3e6ea] dark:border-[#262b36] flex flex-col sm:flex-row sm:items-center justify-between gap-3 flex-wrap text-xs">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-slate-500 text-[11px] font-mono">Manager:</span>
                  <span className="font-bold text-slate-900 dark:text-white">{activeBranch.managerName}</span>
                  <a
                    href={`tel:${activeBranch.managerPhone}`}
                    className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[10.5px] font-mono font-bold flex items-center gap-1 transition-colors"
                  >
                    <PhoneCall size={11} />
                    <span>{activeBranch.managerPhone}</span>
                  </a>
                </div>

                {activeBranch.teams && activeBranch.teams.length > 0 && (
                  <div className="flex items-center gap-1.5 flex-wrap text-[10px] font-mono text-slate-600 dark:text-slate-400">
                    <span className="text-slate-400">Teams:</span>
                    {activeBranch.teams.slice(0, 3).map((tm) => (
                      <span key={tm.id} className="px-2 py-0.5 rounded bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36]">
                        {tm.name} ({tm.memberCount})
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Quick Contact & USSD Hotlines Bar */}
        <div className="p-2.5 rounded-lg bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] mb-3.5 flex items-center justify-between gap-2 flex-wrap text-[10px] font-mono">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-2 py-1 rounded bg-white dark:bg-[#161a22] text-slate-800 dark:text-slate-200 border border-[#e3e6ea] dark:border-[#262b36] font-semibold flex items-center gap-1.5">
              <Radio size={11} className="text-emerald-600 dark:text-emerald-400" />
              <span>USSD: {ussdCode}</span>
            </span>
            <span className="px-2 py-1 rounded bg-white dark:bg-[#161a22] text-slate-800 dark:text-slate-200 border border-[#e3e6ea] dark:border-[#262b36] font-semibold flex items-center gap-1.5">
              <PhoneCall size={11} className="text-emerald-600 dark:text-emerald-400" />
              <span>Hotline: {tollFree}</span>
            </span>
          </div>

          <button
            onClick={() => setShowOfficerRoster(!showOfficerRoster)}
            className="px-2.5 py-1 bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] hover:border-emerald-500 text-slate-800 dark:text-slate-200 rounded-lg font-semibold text-[10px] font-mono flex items-center gap-1 transition-colors cursor-pointer"
          >
            <UserCheck size={12} className="text-emerald-600 dark:text-emerald-400" />
            <span>{showOfficerRoster ? 'Hide Contacts' : 'Key Contacts & Teams'}</span>
          </button>
        </div>

        {/* Expandable Officer & Field Roster */}
        {showOfficerRoster && (
          <div className="p-3.5 rounded-xl bg-[#f8f9fa] dark:bg-[#0e1116] border border-emerald-500/40 mb-3.5 space-y-3 animate-fade-in">
            <div className="flex items-center justify-between border-b border-[#e3e6ea] dark:border-[#262b36] pb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-1.5">
                <UserCheck size={14} className="text-emerald-600 dark:text-emerald-400" />
                <span>Lead Contact &amp; Field Teams</span>
              </span>
              <span className="text-[9.5px] font-mono text-slate-500">Public Contacts</span>
            </div>

            <div className="p-3 rounded-lg bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] space-y-1 text-xs">
              <div className="font-bold text-slate-900 dark:text-white">{accountingOfficer.name}</div>
              <div className="text-[10.5px] font-mono text-slate-500 dark:text-slate-400">{accountingOfficer.role}</div>
              <div className="flex items-center gap-4 text-[10px] font-mono pt-1 text-slate-700 dark:text-slate-300 font-semibold">
                <span>Tel: {accountingOfficer.phone}</span>
                <span>Email: {accountingOfficer.email}</span>
              </div>
            </div>

            <div className="space-y-1.5 pt-1">
              <span className="text-[9.5px] font-mono uppercase tracking-wider text-slate-500 font-semibold block">
                Active Field Teams
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {fieldRoster.map((f, i) => (
                  <div key={i} className="p-2.5 rounded-lg bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] space-y-1 text-[10px] font-mono">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900 dark:text-slate-100">{f.role}</span>
                      <span className="text-[8.5px] font-semibold px-1.5 py-0.2 rounded bg-emerald-500/10 text-emerald-700 dark:text-emerald-400">
                        {f.status}
                      </span>
                    </div>
                    <div className="text-slate-500 text-[9.5px]">{f.parish}</div>
                    <div className="text-slate-800 dark:text-slate-200 font-semibold">{f.lead}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Collapsible Summary: Customer Ratings & SLA (Private) vs Budget & Public Grants (Public) */}
        {isConsumer ? (
          <div className="p-3 rounded-lg bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] mb-3.5 space-y-2.5">
            <button
              type="button"
              onClick={() => setShowGrantLedger((v) => !v)}
              className="w-full flex items-center justify-between gap-2 text-left cursor-pointer"
            >
              <span className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-1.5">
                <Star size={13} className="text-amber-500 fill-current" />
                <span>Customer Ratings &amp; Service SLA</span>
              </span>
              <div className="flex items-center gap-2 text-[10.5px] font-mono tabular-nums">
                <span className="font-bold text-amber-600 dark:text-amber-400">
                  {ratedPosts.length > 0 ? `${avgRating.toFixed(1)} / 5.0` : `${d.trustScore || 90}% Trust`}
                </span>
                <span className="text-slate-400">·</span>
                <span className="text-emerald-700 dark:text-emerald-400 font-semibold">
                  {d.sla || 24}h Target
                </span>
                {showGrantLedger ? <ChevronUp size={14} className="text-slate-400" /> : <ChevronDown size={14} className="text-slate-400" />}
              </div>
            </button>

            {showGrantLedger && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-[10.5px] font-mono pt-2 border-t border-[#e3e6ea] dark:border-[#262b36] animate-fade-in tabular-nums">
                <div>
                  <span className="text-slate-500 block">Average Rating</span>
                  <span className="text-amber-600 dark:text-amber-400 font-bold text-xs">
                    {ratedPosts.length > 0 ? `${avgRating.toFixed(1)} ★ (${ratedPosts.length})` : 'No ratings yet'}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block">Verified Visits / Receipts</span>
                  <span className="text-slate-900 dark:text-white font-semibold text-xs">
                    {verifiedVisitsCount} Confirmed
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block">Response Target</span>
                  <span className="text-emerald-700 dark:text-emerald-400 font-semibold text-xs">
                    {d.sla || 24} Hours SLA
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block">Resolution Rate</span>
                  <span className="text-slate-900 dark:text-slate-100 font-semibold text-xs">
                    {resPct}% Resolved ({resolved}/{deptPosts.length})
                  </span>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="p-3 rounded-lg bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] mb-3.5 space-y-2.5">
            <button
              type="button"
              onClick={() => setShowGrantLedger((v) => !v)}
              className="w-full flex items-center justify-between gap-2 text-left cursor-pointer"
            >
              <span className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-1.5">
                <Coins size={13} className="text-amber-600 dark:text-amber-400" />
                <span>Budget &amp; Public Grants</span>
              </span>
              <div className="flex items-center gap-2 text-[10.5px] font-mono tabular-nums">
                <span className="font-bold text-emerald-700 dark:text-emerald-400">
                  {fiscalGrant.currency} {fiscalGrant.totalAllocated.toLocaleString()}
                </span>
                <span className="text-slate-400">·</span>
                <span className="text-slate-500 dark:text-slate-400">
                  {Math.round((fiscalGrant.disbursed / fiscalGrant.totalAllocated) * 100)}% Spent
                </span>
                {showGrantLedger ? <ChevronUp size={14} className="text-slate-400" /> : <ChevronDown size={14} className="text-slate-400" />}
              </div>
            </button>

            {showGrantLedger && (
              <div className="grid grid-cols-2 gap-3 text-[10.5px] font-mono pt-2 border-t border-[#e3e6ea] dark:border-[#262b36] animate-fade-in">
                <div>
                  <span className="text-slate-500 block">Funding Source</span>
                  <span className="text-slate-900 dark:text-white font-semibold text-[11px]">{fiscalGrant.source}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Approved Budget</span>
                  <span className="text-emerald-700 dark:text-emerald-400 font-bold text-xs tabular-nums">
                    {fiscalGrant.currency} {fiscalGrant.totalAllocated.toLocaleString()}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block">Spent to Date</span>
                  <span className="text-slate-900 dark:text-slate-100 font-semibold tabular-nums">
                    {fiscalGrant.currency} {fiscalGrant.disbursed.toLocaleString()} ({Math.round((fiscalGrant.disbursed / fiscalGrant.totalAllocated) * 100)}%)
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block">Active Projects</span>
                  <span className="text-slate-900 dark:text-slate-100 font-semibold tabular-nums">{deptProjects.length || 2} Works in Progress</span>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Service Performance & Response Target */}
        <AccountabilityDocket
          leftLabel={`${deptPosts.length} Total Posts`}
          leftSubLabel={`${d.sla || (isConsumer ? 24 : 48)}HR RESPONSE TARGET`}
          centerVal={live}
          centerLabel="OPEN"
          rightLabel={`${resPct}% Fixed`}
          rightSubLabel={`${resolved} Confirmed`}
          high={resPct >= 75}
        />
      </div>

      {/* Main Tabs: Posts, Projects, Notices, Perks & Offers */}
      <div className="border-t border-b border-slate-300 dark:border-slate-800 flex mt-3 bg-white dark:bg-slate-950 overflow-x-auto scrollbar-none">
        {[
          { id: 'posts', label: `Posts (${deptPosts.length})` },
          { id: 'projects', label: `Projects (${deptProjects.length})` },
          { id: 'announcements', label: 'Notices' },
          {
            id: 'vouchers',
            label: isDeskOwner
              ? isConsumer
                ? 'Merchant & Perks Studio'
                : 'Perks & Vouchers Studio'
              : 'Perks & Offers',
          },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setWallTab(t.id as any)}
            className={`feed-tab flex-1 min-w-fit px-3.5 py-3 text-xs font-black mono whitespace-nowrap transition-all cursor-pointer tabular-nums ${
              wallTab === t.id
                ? 'border-b-2 border-emerald-600 text-emerald-800 dark:text-emerald-400 bg-emerald-50/50 dark:bg-slate-900'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab Content: Posts */}
      {wallTab === 'posts' ? (
        <div>
          {/* Quick Post Button */}
          <div className="p-3.5 border-b border-slate-300 dark:border-slate-800 bg-slate-50 dark:bg-slate-900">
            <button
              onClick={() => go('compose')}
              className="w-full flex items-center gap-3 bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-2xl px-4 py-3 hover:border-emerald-500 transition-all shadow-xs active:scale-[.99]"
            >
              <div className="w-8 h-8 rounded-xl bg-emerald-100 dark:bg-emerald-950 border border-emerald-300 dark:border-emerald-700 flex items-center justify-center text-emerald-800 dark:text-emerald-400">
                <Plus size={16} />
              </div>
              <span className="text-xs font-bold text-slate-600 dark:text-slate-400 flex-1 text-left">
                Report a problem or praise {d.name}...
              </span>
              <span className="text-[10px] mono text-white bg-emerald-700 px-3 py-1 rounded-xl font-black shadow-xs">
                SPEAK
              </span>
            </button>
          </div>

          {/* Sub-Filters */}
          <div className="px-4 py-2 bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 flex items-center gap-1.5 overflow-x-auto text-[10.5px] mono font-bold tabular-nums">
            {[
              { id: 'all', label: `All (${deptPosts.length})` },
              { id: 'unresolved', label: `Open (${live})` },
              { id: 'resolved', label: `Fixed (${resolved})` },
              { id: 'overdue', label: `Overdue (${overdue})` },
            ].map((sub) => (
              <button
                key={sub.id}
                onClick={() => setActiveSubTab(sub.id as any)}
                className={`px-3 py-1 rounded-xl whitespace-nowrap transition-all ${
                  activeSubTab === sub.id
                    ? 'bg-emerald-700 text-white shadow-2xs font-black'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200'
                }`}
              >
                {sub.label}
              </button>
            ))}
          </div>

          {/* Posts Feed */}
          <div className="p-3 sm:p-4 space-y-4 bg-slate-100/70 dark:bg-[#090b10]">
            {filteredPosts.length === 0 ? (
              <div className="text-center py-16 text-xs text-slate-500 mono font-bold space-y-1">
                <p>No posts match this filter.</p>
                <p className="text-[10px] text-slate-400">All posts have a {d.sla || 48}-hour response target.</p>
              </div>
            ) : (
              filteredPosts.map((p) => {
                const activeWallId = focusedWallPostId || filteredPosts[0]?.id;
                return (
                  <div key={p.id} className="relative group space-y-1.5">
                    <PostCardComponent
                      post={p}
                      isFocused={activeWallId === p.id}
                      onActivateFocus={(id) => setFocusedWallPostId(id)}
                    />
                    <div className="px-2 flex justify-end">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedCitizen({
                            name: p.citizen_name || 'Verified Citizen',
                            postId: p.id,
                          });
                          setRewardModalOpen(true);
                        }}
                        className="text-[9.5px] mono font-black bg-amber-100 dark:bg-amber-950/60 hover:bg-amber-200 text-amber-950 dark:text-amber-300 border border-amber-300 dark:border-amber-700 px-2.5 py-1 rounded-xl flex items-center gap-1 transition-all shadow-2xs active:scale-95 cursor-pointer"
                      >
                        <Gift size={11} className="text-amber-600 dark:text-amber-400" />
                        <span>Reward Citizen</span>
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      ) : wallTab === 'projects' ? (
        /* Public Projects Tab */
        <div className="p-4 space-y-3">
          <div className="flex items-center justify-between mb-1">
            <p className="text-xs mono font-black text-slate-950 dark:text-white uppercase tracking-wider tabular-nums">
              Active Public Projects ({deptProjects.length})
            </p>
            <span className="text-[9px] mono text-slate-500 font-bold">Public Works</span>
          </div>

          {deptProjects.length === 0 ? (
            <div className="p-6 text-center bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 rounded-3xl space-y-1">
              <p className="text-xs font-black text-slate-800 dark:text-slate-200">No projects listed yet.</p>
              <p className="text-[10px] text-slate-500">New public projects for this office will appear here.</p>
            </div>
          ) : (
            deptProjects.map((proj) => (
              <div
                key={proj.id}
                onClick={() => {
                  setActiveProject(proj);
                  go('project');
                }}
                className="p-4 rounded-3xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 space-y-3 cursor-pointer hover:border-emerald-500 transition-all shadow-2xs group"
              >
                <div className="flex justify-between items-start gap-2">
                  <span className="text-sm font-black text-slate-950 dark:text-white group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors">
                    {proj.title}
                  </span>
                  <span className="chip ch-invest text-[9px]">{proj.status}</span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-[10px] mono text-slate-700 dark:text-slate-300 font-bold">
                  <div>Contractor: <strong className="text-slate-950 dark:text-white">{proj.contractor}</strong></div>
                  <div>Budget: <strong className="text-emerald-700 dark:text-emerald-400">{proj.value}</strong></div>
                </div>

                <div className="flex items-center justify-between text-[9px] mono text-slate-500 border-t border-slate-200 dark:border-slate-800 pt-2 font-bold">
                  <span>Target Finish: {proj.completes}</span>
                  <span className="text-emerald-700 dark:text-emerald-400 flex items-center gap-1 font-black">
                    <span>View Project</span>
                    <ExternalLink size={10} />
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      ) : wallTab === 'announcements' ? (
        /* Official Notices Tab */
        <div className="p-4 space-y-3">
          <div className="p-4 rounded-3xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 space-y-2.5 shadow-2xs">
            <div className="flex items-center justify-between">
              <span className="chip ch-budget text-[9px]">Official Notice</span>
              <span className="text-[9px] mono text-slate-500 font-bold">August 2026</span>
            </div>
            <p className="text-sm font-black text-slate-950 dark:text-white">
              {d.name} — Service &amp; Maintenance Update
            </p>
            <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-medium">
              Quarterly service review complete. Emergency road patching and drainage culvert repairs are active across 14 local zones.
            </p>
            <div className="flex items-center justify-between pt-2 border-t border-slate-200 dark:border-slate-800 text-[9.5px] mono font-bold text-slate-600 dark:text-slate-400">
              <span>Signed by: {accountingOfficer.name}</span>
              <span className="chip ch-gov text-[8px]">Official Sign-Off</span>
            </div>
          </div>
        </div>
      ) : isDeskOwner ? (
        /* Authorized Desk Manager Studio & POS */
        <div className="p-4 space-y-4">
          <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <Store size={18} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
                <h3 className="text-sm font-black text-slate-950 dark:text-white">
                  {displayWallName} · Merchant Studio &amp; Cashier POS Desk
                </h3>
                {isClaimed && (
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-600 text-white">
                    Desk Verified
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                Authorized store loyalty and cashier redemption desk for {displayWallName}. Scan customer voucher QR passes, create promotions, and manage desk escrow with 98% payout.
              </p>
            </div>
            <button
              type="button"
              onClick={() => openDeskPerksVaults('perks_vaults')}
              className="min-h-[40px] px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-mono font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Gift size={13} />
              <span>Manage Desk Vaults →</span>
            </button>
          </div>

          <MerchantLoyaltyStudio
            selectedCountry={country as any}
            activeMerchantDept={did}
            currentVouchers={wallVouchers}
            onSelectForVaultDeposit={(product) => {
              openDeskPerksVaults('perks_vaults');
              toast(`Opening Desk Vaults to fund ${product.merchantName} voucher!`, 'emerald');
            }}
          />
        </div>
      ) : (
        /* Public Visitor View: Read-Only Customer Perks & Offers */
        (() => {
          const allLocalProducts = getStoredMerchantProducts().filter(
            (p) => (p.country || 'UG').toUpperCase() === country.toUpperCase() && p.active
          );
          const fallbackLocalProducts =
            allLocalProducts.length > 0
              ? allLocalProducts
              : getLocalizedMerchantProductsForCountry(country as any, [userParish]);

          const deptFirstToken = d.name.toLowerCase().split(/\s+/)[0] || did.toLowerCase();
          const entityOffers = fallbackLocalProducts.filter(
            (p) =>
              p.merchantId === did ||
              p.merchantName.toLowerCase().includes(deptFirstToken) ||
              (d.category === 'hospitality' && p.category === 'food_dining')
          );
          const visibleOffers = entityOffers.length > 0 ? entityOffers : fallbackLocalProducts.slice(0, 4);
          const entityEscrowVouchers = wallVouchers
            .filter(
              (v) =>
                v.status === 'escrow_unassigned' &&
                (v.merchantId === did ||
                  (v.brand || '').toLowerCase().includes(deptFirstToken))
            )
            .slice(0, 4);

          return (
            <div className="p-4 space-y-4">
              <div className="p-4 rounded-2xl bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-white">
                    <Ticket size={16} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <span>{displayWallName} · Customer Perks &amp; Loyalty Offers</span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    Browse active vouchers and loyalty discounts redeemable at {displayWallName} counters using your Civic Points.
                  </p>
                </div>

                <div className="flex items-center gap-2 flex-wrap shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setPerkTab('citizen_wallet');
                      go('perk_vault');
                    }}
                    className="min-h-[40px] px-3.5 py-2 rounded-xl border border-[#e3e6ea] dark:border-[#262b36] bg-[#f8f9fa] dark:bg-[#0e1116] hover:border-emerald-500 text-xs font-mono font-bold text-slate-800 dark:text-slate-200 inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                  >
                    <span>My Wallet</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPerkTab('redeem_xp');
                      go('perk_vault');
                    }}
                    className="min-h-[40px] px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-mono font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                  >
                    <span>Redeem Points &amp; Shops</span>
                    <ArrowRight size={13} />
                  </button>
                </div>
              </div>

              {entityEscrowVouchers.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Ready-to-Claim Vouchers ({entityEscrowVouchers.length})
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {entityEscrowVouchers.map((v) => (
                      <div
                        key={v.id}
                        className="p-3.5 rounded-xl bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] flex flex-col justify-between gap-2.5"
                      >
                        <div className="space-y-1">
                          <div className="text-[11px] font-mono text-emerald-700 dark:text-emerald-400 font-bold">
                            {v.brand} · {v.currency} {Number(v.faceValue || 0).toLocaleString()}
                          </div>
                          <div className="text-xs font-bold text-slate-900 dark:text-white">{v.title}</div>
                          {v.reimbursementFraming && (
                            <p className="text-[11px] text-slate-500 dark:text-slate-400">{v.reimbursementFraming}</p>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setPerkTab('redeem_xp');
                            go('perk_vault');
                          }}
                          className="min-h-[40px] w-full py-2 px-3 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-950 text-xs font-mono font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
                        >
                          <span>Claim in Perks Store</span>
                          <ArrowRight size={12} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <h4 className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {entityOffers.length > 0
                    ? `Active Offers for ${displayWallName} (${visibleOffers.length})`
                    : `Local Partner Offers in ${COUNTRIES[country]?.name || country} (${visibleOffers.length})`}
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {visibleOffers.map((offer) => (
                    <div
                      key={offer.id}
                      className="p-3.5 rounded-xl bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] flex flex-col justify-between gap-3"
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-start justify-between gap-2 text-[11px] font-mono text-slate-500 dark:text-slate-400">
                          <span className="font-bold text-emerald-700 dark:text-emerald-400 leading-snug">
                            {offer.merchantName}
                          </span>
                          <span className="shrink-0 font-bold text-slate-900 dark:text-white tabular-nums">
                            {offer.currency} {Number(offer.voucherCost || offer.basePrice).toLocaleString()}
                          </span>
                        </div>
                        <div className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white leading-snug">
                          {offer.rewardHeadline || offer.title}
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                          {offer.rewardDescription}
                        </p>
                        <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 flex items-start gap-1.5">
                          <MapPin size={12} className="shrink-0 mt-0.5" />
                          <span className="leading-snug">{offer.address || `${offer.parish}, ${offer.district}`}</span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setPerkTab('redeem_xp');
                          go('perk_vault');
                        }}
                        className="min-h-[40px] w-full py-2 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-mono font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors"
                      >
                        <Ticket size={13} />
                        <span>Redeem with Points</span>
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-3 rounded-xl bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs text-slate-600 dark:text-slate-400">
                <div className="flex items-center gap-2">
                  <Lock size={14} className="text-slate-400 shrink-0" />
                  <span>
                    Store cashier scanner &amp; offer creation tools are restricted to authorized desk managers for {displayWallName}.
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (!isClaimed) {
                      setShowClaimModal(true);
                    } else {
                      go('gov_login');
                    }
                  }}
                  className="text-xs font-mono font-bold text-emerald-700 dark:text-emerald-400 hover:underline whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-auto"
                >
                  {isClaimed ? 'Desk Manager Sign In →' : 'Claim This Desk →'}
                </button>
              </div>
            </div>
          );
        })()
      )}

      {/* Reward Citizen Modal */}
      <RewardModal
        isOpen={rewardModalOpen}
        onClose={() => setRewardModalOpen(false)}
        targetCitizenName={selectedCitizen.name}
        postId={selectedCitizen.postId}
        entityName={user?.dept_label || d.name}
        contextTitle={`${d.name} Public Wall`}
      />

      {/* Provider Claim & Subscribe Modal */}
      <ProviderClaimModal
        isOpen={showClaimModal}
        onClose={() => setShowClaimModal(false)}
        targetDept={d}
        onSuccessClaim={() => {
          setShowClaimModal(false);
          openEditWallStudio();
        }}
      />

      {/* Claimed Desk — Edit Wall & Business Profile Studio Modal */}
      {showEditWallModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-xs animate-fade-in">
          <div className="w-full max-w-xl bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] rounded-xl shadow-2xl overflow-hidden text-slate-900 dark:text-slate-100 max-h-[90vh] flex flex-col">
            <div className="px-5 py-3.5 border-b border-[#e3e6ea] dark:border-[#262b36] flex items-center justify-between bg-[#f8f9fa] dark:bg-[#0e1116]">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                  <Edit3 size={15} />
                </div>
                <div>
                  <div className="text-[10px] font-mono uppercase tracking-wider text-emerald-600 dark:text-emerald-400 font-semibold">
                    Claimed Entity Wall Customization Studio
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    Edit Wall Details, Location &amp; Profile Picture
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowEditWallModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-[#e3e6ea]/50 dark:hover:bg-[#1e232d] cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSaveWallEdits} className="p-5 space-y-4 overflow-y-auto flex-1">
              {/* Profile Picture / Brand Logo Section */}
              <div className="p-3.5 rounded-xl bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] space-y-3">
                <label className="text-[10.5px] font-mono font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">
                  1. Wall Profile Picture / Official Brand Emblem
                </label>
                <div className="flex items-center gap-3.5 flex-wrap">
                  {editAvatarUrl ? (
                    <img
                      src={editAvatarUrl}
                      alt="Preview"
                      className="w-16 h-16 rounded-xl object-cover border border-emerald-500/40 bg-white dark:bg-[#161a22]"
                    />
                  ) : (
                    <div className="w-16 h-16 rounded-xl bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] flex items-center justify-center text-slate-500">
                      <DeptIcon dept={d} size={26} />
                    </div>
                  )}
                  <div className="flex-1 min-w-[200px] space-y-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <label className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-mono font-semibold flex items-center gap-1.5 cursor-pointer transition-colors">
                        <Upload size={12} />
                        <span>Upload Photo / Logo</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleAvatarFileUpload}
                          className="hidden"
                        />
                      </label>
                      {editAvatarUrl && (
                        <button
                          type="button"
                          onClick={() => setEditAvatarUrl('')}
                          className="px-2.5 py-1.5 rounded-lg border border-[#e3e6ea] dark:border-[#262b36] text-[10.5px] font-mono text-slate-600 dark:text-slate-400 hover:text-rose-600 cursor-pointer"
                        >
                          Reset Default Icon
                        </button>
                      )}
                    </div>
                    <input
                      type="text"
                      value={editAvatarUrl}
                      onChange={(e) => setEditAvatarUrl(e.target.value)}
                      placeholder="Or paste image URL (https://...)"
                      className="w-full px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] text-[11px] font-mono text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>
              </div>

              {/* Business / Wall Name & Location */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[10.5px] font-mono font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 block mb-1">
                    2. Business / Institution Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={editBusinessName}
                    onChange={(e) => setEditBusinessName(e.target.value)}
                    placeholder="Official Business or Desk Name"
                    className="w-full px-3 py-2 rounded-lg bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] text-xs font-semibold text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="text-[10.5px] font-mono font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 block mb-1">
                    3. Business Location / Headquarters *
                  </label>
                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      required
                      value={editLocation}
                      onChange={(e) => setEditLocation(e.target.value)}
                      placeholder="e.g., Plot 14 Kampala Road, Central Division"
                      className="flex-1 px-3 py-2 rounded-lg bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] text-xs text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setEditLocation(`Plot 24 Central Boulevard, ${COUNTRIES[country]?.name || 'Metropolitan'} HQ (GPS Verified)`);
                        toast('GPS coordinates & street address pinned.', 'emerald');
                      }}
                      title="Pin Current GPS Coordinates"
                      className="px-2.5 py-2 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-[10px] font-mono font-semibold cursor-pointer shrink-0"
                    >
                      <MapPin size={13} />
                    </button>
                  </div>
                </div>
              </div>

              {/* Public Wall Description / Charter */}
              <div>
                <label className="text-[10.5px] font-mono font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 block mb-1">
                  4. Wall Bio / Public Service Mandate &amp; Operating Hours
                </label>
                <textarea
                  rows={2}
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  placeholder="Describe your services, customer care SLA commitment, and operating hours..."
                  className="w-full px-3 py-2 rounded-lg bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] text-xs text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              {/* Desk Lead & Contact Channels */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[10.5px] font-mono font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 block mb-1">
                    5. Desk Administrator / Officer Name
                  </label>
                  <input
                    type="text"
                    value={editRepName}
                    onChange={(e) => setEditRepName(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] text-xs text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="text-[10.5px] font-mono font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 block mb-1">
                    6. Official Title / Role
                  </label>
                  <input
                    type="text"
                    value={editRepRole}
                    onChange={(e) => setEditRepRole(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] text-xs text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="text-[10.5px] font-mono font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 block mb-1">
                    7. Customer Care Hotline
                  </label>
                  <input
                    type="text"
                    value={editHotline}
                    onChange={(e) => setEditHotline(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] text-xs font-mono text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="text-[10.5px] font-mono font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 block mb-1">
                    8. Official Website URL
                  </label>
                  <input
                    type="text"
                    value={editWebsite}
                    onChange={(e) => setEditWebsite(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] text-xs font-mono text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-[#e3e6ea] dark:border-[#262b36] flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowEditWallModal(false)}
                  className="px-4 py-2 rounded-lg border border-[#e3e6ea] dark:border-[#262b36] text-xs font-mono font-semibold text-slate-600 dark:text-slate-300 hover:bg-[#f8f9fa] dark:hover:bg-[#0e1116] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-mono font-semibold flex items-center gap-1.5 shadow-xs cursor-pointer"
                >
                  <CheckCircle2 size={14} />
                  <span>Save &amp; Publish Wall Details</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Embed Trust Badge Modal */}
      {showEmbedModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-fade-in">
          <div className="w-full max-w-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 rounded-3xl p-6 shadow-2xl space-y-4 text-slate-900 dark:text-slate-100">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Code className="text-emerald-600 dark:text-emerald-400" size={20} />
                <h3 className="text-base font-black">CivicDuty Verified Trust Badge</h3>
              </div>
              <button
                onClick={() => setShowEmbedModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X size={18} />
              </button>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Showcase your verified citizen satisfaction and resolution integrity. Paste this HTML snippet onto your company or institution website.
            </p>

            {/* Badge Preview */}
            <div className="p-4 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <ShieldCheck size={22} className="text-emerald-600 dark:text-emerald-400" />
                <div>
                  <div className="text-xs font-black text-slate-900 dark:text-white">{d.name}</div>
                  <div className="text-[10px] text-slate-500">CivicDuty Verified Provider · {d.trustScore || 94}% Trust Index</div>
                </div>
              </div>
              <span className="text-[9.5px] font-bold px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300">
                Guaranteed SLA
              </span>
            </div>

            {/* Code Snippet Box */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-[11px] font-bold text-slate-500">
                <span>Embed Code (HTML)</span>
                <button
                  onClick={() => {
                    const code = `<div class="civicduty-badge" data-entity="${d.id}" data-trust="${d.trustScore || 94}%">\n  <span class="shield">[VERIFIED]</span> Verified by CivicDuty · ${d.trustScore || 94}% Trust Index\n</div>`;
                    navigator.clipboard?.writeText(code)?.catch?.(() => {});
                    setCopiedBadge(true);
                    toast('Badge code copied to clipboard!', 'emerald');
                    setTimeout(() => setCopiedBadge(false), 3000);
                  }}
                  className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-black hover:underline"
                >
                  {copiedBadge ? <Check size={12} /> : <Copy size={12} />}
                  <span>{copiedBadge ? 'Copied!' : 'Copy Code'}</span>
                </button>
              </div>
              <pre className="p-3 rounded-xl bg-slate-900 text-slate-200 text-[11px] font-mono overflow-x-auto border border-slate-800">
{`<div class="civicduty-badge" data-entity="${d.id}" data-trust="${d.trustScore || 94}%">
  <span class="shield">[VERIFIED]</span> Verified by CivicDuty · ${d.trustScore || 94}% Trust Index
</div>`}
              </pre>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                onClick={() => setShowEmbedModal(false)}
                className="btn btn-secondary text-xs px-4 py-2"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Nudge on X (@handle) CTA Modal — Attaches X Handle Automatically to Nudge Message */}
      {showNudgeModal && (
        <div
          onClick={() => setShowNudgeModal(false)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-xs animate-fade-in"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] rounded-2xl p-5 shadow-2xl space-y-4 text-slate-900 dark:text-slate-100"
          >
            <div className="flex items-start justify-between gap-3 border-b border-[#e3e6ea] dark:border-[#262b36] pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-600 dark:text-amber-400 shrink-0">
                  <Megaphone size={17} />
                </div>
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-wider text-amber-600 dark:text-amber-400 font-bold">
                    Public Accountability Nudge CTA
                  </span>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    Attach X (Twitter) Handle to Nudge {d.name}
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowNudgeModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-[10.5px] font-mono font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                  Enter Official or Brand X Handle (Automatically Attached):
                </label>
                <input
                  type="text"
                  value={nudgeXHandle}
                  onChange={(e) => setNudgeXHandle(e.target.value)}
                  placeholder="e.g. @KCCAUG or @UmemeLtd"
                  className="w-full px-3 py-2 rounded-xl bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] text-xs font-mono font-bold text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
                />
                <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1">
                  Type the X handle above — it is automatically inserted into your public nudge dispatch below.
                </p>
              </div>

              <div className="p-3 rounded-xl bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] space-y-1.5">
                <div className="flex items-center justify-between text-[10px] font-mono text-emerald-600 dark:text-emerald-400 font-bold">
                  <span>AUTO-GENERATED NUDGE MESSAGE</span>
                  <span>Handle: {formattedXHandle}</span>
                </div>
                <p className="text-xs text-slate-800 dark:text-slate-200 leading-relaxed font-medium">
                  {autoNudgeMessage}
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-end gap-2 pt-2 border-t border-[#e3e6ea] dark:border-[#262b36]">
              <button
                type="button"
                onClick={() => {
                  nudgeEntity(did);
                  navigator.clipboard?.writeText(autoNudgeMessage);
                  toast(`Nudge logged for ${formattedXHandle} & message copied to clipboard!`, 'emerald');
                  setShowNudgeModal(false);
                }}
                className="w-full sm:w-auto px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-mono font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Copy size={13} />
                <span>Log Nudge &amp; Copy Message</span>
              </button>

              <a
                href={`https://x.com/intent/tweet?text=${encodeURIComponent(autoNudgeMessage)}`}
                target="_blank"
                rel="noreferrer"
                onClick={() => {
                  nudgeEntity(did);
                  navigator.clipboard?.writeText(autoNudgeMessage);
                  toast(`Nudge logged & X post prepared for ${formattedXHandle}!`, 'emerald');
                  setShowNudgeModal(false);
                }}
                className="w-full sm:w-auto px-3.5 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-950 text-xs font-mono font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <ExternalLink size={13} />
                <span>Post on X ({formattedXHandle})</span>
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Official Counter QR Placard Modal */}
      <QrCodeModal
        isOpen={showPlacardModal}
        onClose={() => setShowPlacardModal(false)}
        type="desk"
        dept={d}
      />
    </div>
  );
};
