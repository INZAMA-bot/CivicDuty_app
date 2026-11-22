import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { catByID, getDept, pathStr, slaStatus, srcLabel, timeAgo } from '../utils/helpers';
import { AccountabilityDocket } from '../components/AccountabilityDocket';
import {
  AlertTriangle,
  Lock,
  Paperclip,
  UserPlus,
  Users,
  Gift,
  Zap,
  MapPin,
  QrCode,
  X,
  CheckCircle2,
  Send,
  Copy,
  Phone,
  Award,
  Globe,
  Layers,
  Radio,
  Plus,
  Store,
  Building2,
  Briefcase,
  Bell,
  Check,
  ShieldCheck,
  ChevronRight,
  FileText,
  SlidersHorizontal,
  MessageSquare,
  Search,
  Share2,
  Printer,
  ExternalLink,
  Edit3,
  Clock,
  ArrowUpRight,
  CheckCircle,
  Ticket,
  Coins,
  FileSpreadsheet,
  Download,
  Scale,
  Power,
  Camera,
  Mail,
  Save,
} from 'lucide-react';
import { tiersFor } from '../data/tiers';
import { getCountryPerks } from '../data/countryPerks';
import { getCountryGovernanceSchema } from '../data/countryGovernance';
import { SearchableSelect } from '../components/SearchableSelect';
import { MerchantLoyaltyStudio } from '../components/MerchantLoyaltyStudio';
import { InstitutionalVaultsDesk } from '../components/InstitutionalVaultsDesk';
import { DeptIcon } from '../components/DeptIcon';
import { COUNTRIES } from '../data/countries';
import { getBranchesForDept, loadAllBranches } from '../data/enterpriseBranches';
import { EnterpriseBranch, MinisterialDirective } from '../types';

export const GovInboxView: React.FC = () => {
  const {
    user,
    setUser,
    setActiveDept,
    getClaimedEntity,
    updateClaimedEntityDetails,
    posts,
    teamMembers,
    govTab,
    setGovTab,
    setActivePost,
    go,
    updatePostStatus,
    addCommentToPost,
    logAudit,
    toast,
    activeDeptCountry,
    mergeDuplicatePostsIntoDossier,
    townHalls,
    setActiveTownHall,
    setHostBarazaModalOpen,
    govFeedbackMessages,
    addGovFeedbackMessage,
    endorseModificationForCdOps,
    rejectModificationBySuperadmin,
    showDemos,
    projects,
    ministerialDirectives,
    submitDirectiveCompliance,
    deskSectionIntent,
    setActiveDeskSection,
    clearDeskSectionIntent,
  } = useApp();
  const activeCountry = (user?.country || activeDeptCountry || 'UG').toUpperCase();
  const gov = getCountryGovernanceSchema(activeCountry);
  const countryPerks = getCountryPerks(activeCountry);
  const isUg = activeCountry === 'UG';
  const defaultTelcoBrand = countryPerks.digitalPerks[0]?.brand || 'Telco Partner';
  const defaultTransitBrand = countryPerks.digitalPerks[3]?.brand || 'Transit Partner';
  const defaultSchoolName = isUg ? 'Gayaza High School' : `${countryPerks.countryName} National Academy`;
  const defaultDiningName = isUg ? 'Café Javas' : `${countryPerks.countryName} Hospitality Partner`;

  const [mergeTargetId, setMergeTargetId] = useState<string | null>(null);
  const [selectedDupToMerge, setSelectedDupToMerge] = useState<string>('');
  const [showModRequestForm, setShowModRequestForm] = useState(false);
  const [modSubject, setModSubject] = useState('');
  const [modBody, setModBody] = useState('');
  const [modPriority, setModPriority] = useState<'routine' | 'urgent' | 'statutory_directive'>('routine');

  // Ministerial Directive Compliance Modal State
  const [complianceModalDirective, setComplianceModalDirective] = useState<MinisterialDirective | null>(null);
  const [complianceStatement, setComplianceStatement] = useState('');
  const [complianceStatus, setComplianceStatus] = useState<'compliant' | 'in_progress' | 'escalated_to_igg'>('in_progress');
  const [complianceSubmitting, setComplianceSubmitting] = useState(false);

  // Government Desk Workspace Toggle (Accountability Inbox vs Perks & Desk Vaults)
  const [govDeskSection, setGovDeskSection] = useState<'inbox' | 'perks_vaults'>('inbox');

  // Dedicated Private Provider Desk State (for Schools, Restaurants, Hospitals, Commercial Desks)
  const [providerDeskTab, setProviderDeskTab] = useState<
    'tickets' | 'merchant_pos' | 'bulletins' | 'projects' | 'team' | 'perks' | 'profile'
  >('tickets');

  useEffect(() => {
    if (!deskSectionIntent) return;
    if (deskSectionIntent.section === 'perks_vaults') {
      setGovDeskSection('perks_vaults');
      setProviderDeskTab('perks');
    } else if (deskSectionIntent.section === 'merchant_pos') {
      setProviderDeskTab('merchant_pos');
    } else if (deskSectionIntent.section === 'inbox') {
      setGovDeskSection('inbox');
      setProviderDeskTab('tickets');
    }
    clearDeskSectionIntent();
  }, [deskSectionIntent, clearDeskSectionIntent]);
  const [providerTicketSearch, setProviderTicketSearch] = useState('');
  const [selectedBranchFilter, setSelectedBranchFilter] = useState<string>('ALL');
  const [replyTicket, setReplyTicket] = useState<any | null>(null);
  const [replyText, setReplyText] = useState('');
  const [replyStatus, setReplyStatus] = useState<'investigating' | 'resolved'>('resolved');

  // Cashier POS Quick Terminal State
  const [posCodeInput, setPosCodeInput] = useState('');
  const [posValidationResult, setPosValidationResult] = useState<{
    success: boolean;
    code: string;
    description: string;
    discountValue: string;
    awardedPoints: number;
    timestamp: string;
  } | null>(null);

  // Cashier Operator Role & Z-Report Shift State
  const [posCashierRole, setPosCashierRole] = useState<'cashier_1' | 'cashier_2' | 'lead_bursar'>('cashier_1');
  const [isPosPinLocked, setIsPosPinLocked] = useState<boolean>(false);
  const [posPinInput, setPosPinInput] = useState<string>('');
  const [shiftRedeemedCount, setShiftRedeemedCount] = useState<number>(4);
  const [shiftGrossValue, setShiftGrossValue] = useState<number>(65000);
  const [shiftTransactions, setShiftTransactions] = useState<Array<{ code: string; desc: string; amount: number; time: string; cashier: string }>>([
    { code: 'CJ-LUNCH-15K-9021', desc: '15% Customer Loyalty Lunch Perk', amount: 15000, time: '11:42 AM', cashier: 'Cashier #1 (Counter)' },
    { code: 'SCH-STATIONERY-10K-08', desc: 'Scholastic Books & Supplies Token', amount: 10000, time: '12:15 PM', cashier: 'Cashier #1 (Counter)' },
    { code: 'SHOP-30K-BASKET-102', desc: 'Household Essentials Basket', amount: 30000, time: '01:05 PM', cashier: 'Cashier #1 (Counter)' },
    { code: 'CJ-COFFEE-10K-8821', desc: 'Artisan Brew & Pastry Loyalty Token', amount: 10000, time: '02:20 PM', cashier: 'Cashier #1 (Counter)' },
  ]);
  const [showZReportModal, setShowZReportModal] = useState<boolean>(false);
  const [zReportData, setZReportData] = useState<any | null>(null);

  // Countertop QR Placard Kit State
  const [showPlacardModal, setShowPlacardModal] = useState<boolean>(false);

  // Optional Courtesy Voucher / Resolution Token for Private Provider Desk (Option 2 - Customer Care Loop)
  const [providerAttachCourtesy, setProviderAttachCourtesy] = useState<boolean>(false);
  const [providerCourtesyTitle, setProviderCourtesyTitle] = useState<string>(`5,000 ${gov.currency} Courtesy Resolution Token`);
  const [providerCourtesyBrand, setProviderCourtesyBrand] = useState<string>('');
  const [providerCourtesyValue, setProviderCourtesyValue] = useState<number>(5000);
  const [providerCourtesyNote, setProviderCourtesyNote] = useState<string>(
    'Thank you for your valuable feedback. Please accept this courtesy token from our team in appreciation for your patience.'
  );

  // Official Institutional Circulars / Bulletins State
  const [bulletinTitle, setBulletinTitle] = useState('');
  const [bulletinBody, setBulletinBody] = useState('');
  const [bulletinCategory, setBulletinCategory] = useState<'academic' | 'notice' | 'calendar' | 'menu'>('notice');
  const [bulletins, setBulletins] = useState<
    { id: string; title: string; body: string; date: string; category: string; officer: string }[]
  >(() => {
    const isSchool =
      user?.dept === 'gayaza_hs' ||
      user?.dept === 'namagunga' ||
      user?.dept === 'mak_univ' ||
      user?.organization_name?.toLowerCase().includes('school') ||
      user?.organization_name?.toLowerCase().includes('college');
    const isRestaurant =
      user?.dept === 'cafe_javas' ||
      user?.dept === 'serena_hotel_kla' ||
      user?.organization_name?.toLowerCase().includes('javas') ||
      user?.organization_name?.toLowerCase().includes('hotel');
    if (isSchool) {
      return [
        {
          id: 'b-01',
          title: 'Term 1 2026 Academic Circular & Mandatory Student Reporting Protocol',
          body: 'All students and parents are reminded that reporting for Term 1 commences on Monday, 2nd February 2026. Boarding luggage inspection, science laboratory coats, and cleared school fee bank vouchers must be presented at the administrative checkpoint.',
          date: '2026-01-18',
          category: 'academic',
          officer: user?.name || (isUg ? 'Robinah Kizito (Head Teacher)' : 'Principal / Head of School'),
        },
        {
          id: 'b-02',
          title: 'Senior One Admissions List & Merit Bursary Scholarship Orientation',
          body: 'The list of admitted students is now officially gazetted. Parents and guardians are invited for the orientation symposium scheduled for Saturday, 24th January 2026 in the school chapel hall.',
          date: '2026-01-15',
          category: 'calendar',
          officer: user?.name || (isUg ? 'Robinah Kizito (Head Teacher)' : 'Principal / Head of School'),
        },
      ];
    }
    if (isRestaurant) {
      return [
        {
          id: 'b-01',
          title: 'Artisan Coffee Harvest & Seasonal Gourmet Bakery Menu Announcement',
          body: isUg
            ? 'Our master baristas and pastry chefs have launched the 2026 Bugisu Arabica Single-Origin Brew and Warm Salted Caramel Brioche. Present your CivicDuty 10% voucher code at the cashier counter across all Kampala and Entebbe locations.'
            : 'Our master baristas and pastry chefs have launched the 2026 Single-Origin Artisan Brew and Seasonal Pastry Menu. Present your CivicDuty 10% voucher code at the cashier counter across all participating locations.',
          date: '2026-01-17',
          category: 'menu',
          officer: user?.name || 'Customer Experience Lead',
        },
      ];
    }
    return [
      {
        id: 'b-01',
        title: 'Official Customer Service Charter & 24hr Target Commitment',
        body: 'In accordance with our CivicDuty verified provider service tier, all citizen tickets submitted to this desk receive guaranteed review within 24–48 hours. Thank you for your continued partnership.',
        date: '2026-01-16',
        category: 'notice',
        officer: user?.name || 'Desk Administrator',
      },
    ];
  });

  const [dispatchModal, setDispatchModal] = useState<'none' | 'digital' | 'physical'>('none');
  const [recipient, setRecipient] = useState(
    `${countryPerks.sampleCitizens[0]?.name} (${countryPerks.sampleCitizens[0]?.phone}) - ${countryPerks.sampleCitizens[0]?.location}`
  );
  const [perkType, setPerkType] = useState(countryPerks.digitalPerks[0]?.id || 'data');
  const [perkCode, setPerkCode] = useState(countryPerks.digitalPerks[0]?.code || 'CIVIC-VOUCHER-01');
  const [hqRoom, setHqRoom] = useState(countryPerks.hqRoom);
  const [officerName, setOfficerName] = useState(`${gov.tier1Short} Admin Officer`);
  const [prizeType, setPrizeType] = useState(`${gov.tier1UnitLabel} Watchdog Honor Plaque & Civic Kit`);
  const [dispatchSuccess, setDispatchSuccess] = useState<{
    type: 'digital' | 'physical';
    code: string;
    recipient: string;
    details: string;
  } | null>(null);

  // Update defaults if active country changes
  useEffect(() => {
    if (countryPerks) {
      setRecipient(
        `${countryPerks.sampleCitizens[0]?.name} (${countryPerks.sampleCitizens[0]?.phone}) - ${countryPerks.sampleCitizens[0]?.location}`
      );
      setPerkType(countryPerks.digitalPerks[0]?.id || 'data');
      setPerkCode(countryPerks.digitalPerks[0]?.code || 'CIVIC-VOUCHER-01');
      setHqRoom(countryPerks.hqRoom);
      setOfficerName(`${gov.tier1Short} Admin Officer`);
      setPrizeType(`${gov.tier1UnitLabel} Watchdog Honor Plaque & Civic Kit`);
      setProviderCourtesyTitle(`5,000 ${gov.currency} Courtesy Resolution Token`);
    }
  }, [activeCountry]);

  // Provider Desk Profile & Settings Studio State
  const [profileOrgName, setProfileOrgName] = useState('');
  const [profileDesc, setProfileDesc] = useState('');
  const [profileLocation, setProfileLocation] = useState('');
  const [profileHotline, setProfileHotline] = useState('');
  const [profileEmail, setProfileEmail] = useState('');
  const [profileWebsite, setProfileWebsite] = useState('');
  const [profileRepName, setProfileRepName] = useState('');
  const [profileRepRole, setProfileRepRole] = useState('');
  const [profileAvatarUrl, setProfileAvatarUrl] = useState('');
  const [profileSla, setProfileSla] = useState('24');

  useEffect(() => {
    if (user && user.dept) {
      const cr = getClaimedEntity(user.dept);
      const curDept = getDept(user.country, user.dept);
      setProfileOrgName(cr?.businessName || user.organization_name || curDept.name || '');
      setProfileDesc(cr?.customDescription || curDept.full || '');
      setProfileLocation(cr?.customLocation || curDept.location || (isUg ? 'Wakiso District, Uganda' : `${gov.sampleJurisdictions[0] || countryPerks.countryName}, ${countryPerks.countryName}`));
      setProfileHotline(cr?.customHotline || cr?.phone || user.contact_phone || gov.samplePhone);
      setProfileEmail(cr?.officialEmail || 'contact@entity.org');
      setProfileWebsite(cr?.customWebsite || (isUg ? 'https://gayazahs.sc.ug' : 'https://institution.org'));
      setProfileRepName(cr?.representativeName || user.officer_name || user.name || (isUg ? 'Robinah Kizito' : 'Desk Lead'));
      setProfileRepRole(cr?.role || user.real_title_short || 'Head Teacher & Statutory Administrator');
      setProfileAvatarUrl(cr?.customAvatarUrl || '');
      setProfileSla(String(curDept.sla || 24));
    }
  }, [user?.dept, user?.organization_name, activeCountry]);

  const handleProfileAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setProfileAvatarUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveProviderProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (!profileOrgName.trim()) {
      toast('Organization name cannot be empty.', 'amber');
      return;
    }
    const did = user.dept || 'kcca';
    updateClaimedEntityDetails(did, {
      businessName: profileOrgName.trim(),
      customDescription: profileDesc.trim(),
      customLocation: profileLocation.trim(),
      customHotline: profileHotline.trim(),
      officialEmail: profileEmail.trim(),
      customWebsite: profileWebsite.trim(),
      representativeName: profileRepName.trim(),
      role: profileRepRole.trim(),
      customAvatarUrl: profileAvatarUrl.trim(),
    });
    setUser({
      ...user,
      organization_name: profileOrgName.trim(),
      officer_name: profileRepName.trim(),
      real_title_short: profileRepRole.trim(),
    });
    toast('Desk Profile & Institutional configuration saved successfully.', 'emerald');
  };

  if (!user) {
    return (
      <div className="p-6 max-w-md mx-auto mt-10 rounded-2xl bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] text-center space-y-3 shadow-xs">
        <p className="text-xs font-mono text-slate-600 dark:text-slate-300">Official Desk Session Required</p>
        <button
          type="button"
          onClick={() => go('ob2')}
          className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-mono font-semibold cursor-pointer"
        >
          Go to Official Desk Login
        </button>
      </div>
    );
  }

  const d = getDept(user.country, user.dept || 'kcca');
  const isNationalScope =
    !user.scope ||
    user.scope.toUpperCase() === user.country.toUpperCase() ||
    user.scope.toUpperCase() === 'NATIONAL' ||
    user.scope.toUpperCase().startsWith('PS-') ||
    user.role === 'platform_admin';

  const queue = posts.filter((p) => {
    if (p.country !== user.country) return false;
    if (!showDemos && p.is_demo && p.dept !== user.dept) return false;

    // 1. Direct department or private provider desk match (Gayaza High, NWSC, Café Javas, St. Mary's Namagunga, etc.)
    if (user.dept && p.dept === user.dept) {
      return true;
    }

    // 2. MoFPED statutory treasury / revenue audit oversight
    if (user.dept === 'mofped' && (p.category === 'finance' || p.dept === 'ura' || p.is_corruption)) {
      return true;
    }

    // 3. Local Territorial scope matching for decentralized local government administrators (CAO, Town Clerk, Parish Chief)
    if (!isNationalScope && user.scope && !user.is_utility && user.entity_type !== 'non_government_entity') {
      const sc = user.scope.toLowerCase();
      const scLabelFirst = (user.scope_label || '').split(/[ ·,(]/)[0].trim().toLowerCase();
      const matchesTerritory =
        p.territory?.district?.toLowerCase() === sc ||
        p.territory?.subcounty?.toLowerCase() === sc ||
        p.territory?.parish?.toLowerCase() === sc ||
        (scLabelFirst.length >= 3 && (p.location || '').toLowerCase().includes(scLabelFirst));
      return matchesTerritory;
    }

    // 4. National scope fallback
    return isNationalScope && (p.dept === user.dept || user.role === 'platform_admin');
  });

  const isRO = user.role === 'read_only';
  const canInvite = ['node_admin', 'platform_admin'].includes(user.role) || user.is_admin;
  const myTeam = teamMembers ? teamMembers.filter((m) => m.dept === user.dept) : [];

  const filterQueue = (q: typeof posts, tab: string) => {
    switch (tab) {
      case 'all':
        return q;
      case 'pending':
        return q.filter((p) => p.status === 'pending' || p.gov_status === 'pending' || p.gov_status === 'received');
      case 'overdue':
        return q.filter((p) => p.escalated || p.status === 'overdue');
      case 'disputed':
        return q.filter((p) => p.citizen_dispute_status === 'disputed_with_counter_evidence');
      case 'investigating':
        return q.filter((p) => p.gov_status === 'investigating');
      case 'corruption':
        return q.filter((p) => p.category === 'corruption');
      case 'resolved':
        return q.filter((p) => p.status === 'resolved');
      default:
        return q;
    }
  };

  const filtered = filterQueue(queue, govTab);

  const total = queue.length;
  const resolvedCount = queue.filter((p) => p.status === 'resolved').length;
  const pendingCount = queue.filter((p) => p.status !== 'resolved').length;
  const overdueCount = queue.filter((p) => p.escalated || p.status === 'overdue').length;
  const disputedCount = queue.filter((p) => p.citizen_dispute_status === 'disputed_with_counter_evidence').length;
  const corruptionCount = queue.filter((p) => p.category === 'corruption').length;
  const resPct = total > 0 ? Math.round((resolvedCount / total) * 100) : 0;

  const statusChip = (s: string) => {
    const m: Record<string, string> = {
      pending: 'ch-pending',
      received: 'ch-received',
      investigating: 'ch-invest',
      budget: 'ch-budget',
      resolved: 'ch-resolved',
      overdue: 'ch-overdue',
      cannot: 'ch-cannot',
    };
    const l: Record<string, string> = {
      pending: 'Pending',
      received: 'Received',
      investigating: 'Investigating',
      budget: 'Budget Alloc.',
      resolved: 'Resolved',
      overdue: 'Overdue',
      cannot: 'Cannot Fix',
    };
    return <span className={`chip ${m[s] || 'ch-pending'}`}>{l[s] || s}</span>;
  };

  const isPrivateProvider = Boolean(
    user.entity_type === 'non_government_entity' ||
      user.dept?.startsWith('ent-') ||
      user.entity_category ||
      d.lane === 'consumer' ||
      ['gayaza_hs', 'namagunga', 'cafe_javas', 'mak_univ', 'mulago_hosp', 'nakasero_hosp', 'serena_hotel_kla', 'stanbic', 'centenary_bank', 'kotsa_taxi', 'kigo_contractors'].includes(user.dept || '') ||
      (d.category &&
        [
          'private_utility',
          'telecom',
          'banking',
          'transport',
          'hospitality',
          'education_private',
          'education',
          'health_private',
          'health',
          'private_contractor',
          'ngo',
        ].includes(d.category))
  );

  const isMinister = Boolean(
    user.real_title_short?.includes('Minister') ||
      user.role_label?.includes('Minister') ||
      user.deskCode?.includes('-MIN') ||
      user.deskCode === 'UG-MOLG-CABINET-MIN' ||
      user.deskCode === 'UG-MOLG-STATE-MIN'
  );

  const isGrassrootsChief = Boolean(
    user.role === 'parish_chief' ||
      user.deskCode?.includes('PARISH') ||
      user.deskCode?.includes('WARD') ||
      user.hierarchy_level === 'tier1_lowest' ||
      user.real_title_short?.toLowerCase().includes('parish chief') ||
      user.real_title_short?.toLowerCase().includes('ward admin')
  );

  const isSuperAdmin = Boolean(
    !isMinister &&
    (user.role === 'platform_admin' || user.hierarchy_level === 'tier5_perm_sec') &&
    (user.officer_name?.includes('Kumumanya') ||
      user.real_title_short?.includes('PS') ||
      user.role_label?.includes('Permanent Secretary') ||
      user.role_label?.includes('Superadmin') ||
      user.deskCode?.includes('-PS-') ||
      user.deskCode?.startsWith('PS-') ||
      user.deskCode === 'UG-MOLG-PS-011' ||
      user.deskCode === 'PS-MOLG-2026' ||
      user.deskCode === 'PS-MOLG-ROLLOUT')
  );

  // =========================================================================
  // DEDICATED PRIVATE PROVIDER DESK VIEW
  // =========================================================================
  if (isPrivateProvider) {
    const deptProjects = (projects || []).filter(
      (p) => p.dept === user.dept || p.contractor?.toLowerCase().includes((user.organization_name || '').toLowerCase())
    );

    const isBranchManager = Boolean(user.is_branch_manager || user.branch_id);
    const isCorporateSuperadmin = Boolean(!isBranchManager);
    const deptBranches = getBranchesForDept(user.dept || 'kfc_ug');
    const myBranch = deptBranches.find((b) => b.id === user.branch_id) || (isBranchManager ? {
      id: user.branch_id || 'br-local',
      deptId: user.dept || 'kfc_ug',
      brandName: user.organization_name || d.name,
      name: user.branch_name || 'Local Outlet Desk',
      country: activeCountry,
      district: user.branch_district || gov.sampleJurisdictions[0] || countryPerks.countryName,
      subcounty: user.branch_subcounty || gov.tier2UnitLabel,
      parish: user.branch_parish || gov.tier1UnitLabel,
      landmark: 'Local Branch Desk',
      accessCode: 'LOCAL-MGR',
      managerName: user.name || 'Branch Manager',
      managerPhone: user.contact_phone || gov.samplePhone,
      managerEmail: 'branch@provider.com',
      slaHours: 12,
      status: 'active' as const,
      openTicketsCount: 3,
      resolvedTicketsCount: 20,
      ratingScore: 95,
      created_at: new Date().toISOString(),
      teams: [],
    } : null);

    const filteredProviderQueue = queue.filter((p) => {
      if (providerTicketSearch.trim()) {
        const q = providerTicketSearch.toLowerCase();
        const matchesQuery = (
          p.title?.toLowerCase().includes(q) ||
          p.body?.toLowerCase().includes(q) ||
          p.author?.toLowerCase().includes(q) ||
          p.location?.toLowerCase().includes(q)
        );
        if (!matchesQuery) return false;
      }

      // Branch Manager Hyperlocal Scoping
      if (isBranchManager && myBranch) {
        const pLoc = (p.location || '').toLowerCase();
        const pParish = (p.territory?.parish || '').toLowerCase();
        const pSub = (p.territory?.subcounty || '').toLowerCase();
        const bParish = (myBranch.parish || '').toLowerCase();
        const bSub = (myBranch.subcounty || '').toLowerCase();
        const bName = myBranch.name.toLowerCase().replace(/branch|outlet|restaurant|mall/gi, '').trim();

        const matchesBranch =
          (bParish && (pParish.includes(bParish) || bParish.includes(pParish) || pLoc.includes(bParish))) ||
          (bName && pLoc.includes(bName)) ||
          (bSub && pSub.includes(bSub));

        return matchesBranch;
      }

      // Corporate Superadmin Branch Filter Ribbon
      if (isCorporateSuperadmin && selectedBranchFilter !== 'ALL') {
        const targetBranch = deptBranches.find((b) => b.id === selectedBranchFilter);
        if (targetBranch) {
          const pLoc = (p.location || '').toLowerCase();
          const pParish = (p.territory?.parish || '').toLowerCase();
          const pSub = (p.territory?.subcounty || '').toLowerCase();
          const bParish = targetBranch.parish.toLowerCase();
          const bSub = targetBranch.subcounty.toLowerCase();
          const bName = targetBranch.name.toLowerCase().replace(/branch|outlet|restaurant|mall/gi, '').trim();
          return (
            pParish.includes(bParish) ||
            bParish.includes(pParish) ||
            pLoc.includes(bParish) ||
            (bName && pLoc.includes(bName)) ||
            pSub.includes(bSub)
          );
        }
      }

      return true;
    });

    const isSchool =
      user.dept === 'gayaza_hs' ||
      user.dept === 'namagunga' ||
      user.dept === 'mak_univ' ||
      user.organization_name?.toLowerCase().includes('school') ||
      user.organization_name?.toLowerCase().includes('college');
    const isRestaurant =
      user.dept === 'cafe_javas' ||
      user.dept === 'serena_hotel_kla' ||
      user.organization_name?.toLowerCase().includes('javas') ||
      user.organization_name?.toLowerCase().includes('hotel');

    const defaultProjLocation = d.location || (isUg ? 'Wakiso District' : `${gov.sampleJurisdictions[0] || countryPerks.countryName}`);
    const sampleFacilityProjects = deptProjects.length > 0 ? deptProjects : isSchool ? [
      {
        id: 'proj-sch-01',
        title: `${user.organization_name || 'School'} STEM Innovation Centre & Robotics Lab`,
        tender_ref: 'TND-2026-STEM-01',
        contractor: isUg ? 'Seyani Brothers Civil Engineering Ltd' : 'National Campus Engineering Ltd',
        value_curr: gov.currency,
        value_amt: 450000000,
        status: 'active',
        progress: 75,
        location: defaultProjLocation,
        start_date: '2025-09-01',
        end_date: '2026-04-30',
        dept: user.dept,
      },
      {
        id: 'proj-sch-02',
        title: 'Senior Boarding Dormitory Refurbishing & Fire Suppression System',
        tender_ref: 'TND-2026-DORM-02',
        contractor: isUg ? 'Kigo Infrastructure Contractors' : 'Civic Facilities & Safety Contractors',
        value_curr: gov.currency,
        value_amt: 180000000,
        status: 'active',
        progress: 90,
        location: defaultProjLocation,
        start_date: '2025-11-15',
        end_date: '2026-02-28',
        dept: user.dept,
      },
      {
        id: 'proj-sch-03',
        title: 'Clean Solar Microgrid & Automated Water Filtration System',
        tender_ref: 'TND-2026-SOLAR-03',
        contractor: isUg ? 'Equator Green Utilities Ltd' : 'Green Microgrid Utilities Ltd',
        value_curr: gov.currency,
        value_amt: 120000000,
        status: 'completed',
        progress: 100,
        location: defaultProjLocation,
        start_date: '2025-06-01',
        end_date: '2025-12-20',
        dept: user.dept,
      },
    ] : [
      {
        id: 'proj-cj-01',
        title: `${user.organization_name || 'Provider'} Customer Experience & Cold Storage Facility`,
        tender_ref: 'TND-2026-EXP-01',
        contractor: 'Metro Commercial Build Works Ltd',
        value_curr: gov.currency,
        value_amt: 320000000,
        status: 'active',
        progress: 85,
        location: d.location || (isUg ? 'Kampala Central' : `${gov.sampleJurisdictions[0] || countryPerks.countryName}`),
        start_date: '2025-08-01',
        end_date: '2026-03-31',
        dept: user.dept,
      },
    ];

    return (
      <div className="animate-fade-in pb-16 max-w-5xl mx-auto px-3 sm:px-4 text-slate-900 dark:text-slate-100 space-y-4 pt-3">
        {/* PROVIDER DESK HEADER BANNER */}
        <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
            <div className="flex items-start gap-3.5">
              <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0">
                <DeptIcon dept={d} size={30} />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="text-base sm:text-lg font-black text-slate-950 dark:text-white tracking-tight">
                    {user.organization_name || d.name}
                  </h1>
                  <span className="px-2 py-0.5 rounded-full text-[9.5px] font-mono font-bold uppercase bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                    <ShieldCheck size={11} />
                    <span>{d.qualityAudit || 'Verified Service Desk'}</span>
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[9.5px] font-mono font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                    {(d as any).categoryLabel || (d as any).sector || 'Commercial & Institutional'}
                  </span>
                </div>

                <div className="text-xs text-slate-600 dark:text-slate-300 font-medium mt-1 flex items-center gap-2 flex-wrap">
                  <span className="font-bold text-slate-900 dark:text-white">
                    {user.name || user.real_title_short || 'Verified Officer'}
                  </span>
                  <span>·</span>
                  <span>{user.role_label || 'Executive Desk'}</span>
                  <span>·</span>
                  <span className="text-emerald-700 dark:text-emerald-400 font-mono font-bold">
                    {user.scope === 'national'
                      ? 'National Tier · Unlimited Seats'
                      : user.scope === 'subcounty'
                      ? `${gov.tier2UnitLabel} Tier · Unlimited Seats`
                      : `${gov.tier1UnitLabel} Tier · 2 Seats`}
                  </span>
                </div>

                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 max-w-2xl leading-relaxed">
                  Official provider terminal for <strong>{user.organization_name || d.name}</strong>. Manage incoming customer tickets, validate cashier POS vouchers &amp; discounts, broadcast school/business bulletins, track facility works, and disburse monthly top-3 merit rewards.
                </p>
              </div>
            </div>

            {/* Quick Desk Action Buttons */}
            <div className="flex items-center gap-2 shrink-0 flex-wrap sm:flex-nowrap">
              <button
                type="button"
                onClick={() => setProviderDeskTab('merchant_pos')}
                className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-mono font-bold flex items-center gap-1.5 shadow-xs cursor-pointer transition-colors"
              >
                <Store size={13} />
                <span>Cashier Counter</span>
              </button>
              <button
                type="button"
                onClick={() => setShowPlacardModal(true)}
                className="px-3 py-1.5 rounded-xl bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] hover:border-emerald-500 text-slate-800 dark:text-slate-200 text-xs font-mono font-semibold flex items-center gap-1.5 cursor-pointer transition-colors"
                title="Preview & print official countertop tent card"
              >
                <QrCode size={13} className="text-amber-500" />
                <span>Counter QR Sign</span>
              </button>
              <button
                type="button"
                onClick={() => go('entity_team')}
                className="px-3 py-1.5 rounded-xl bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] hover:border-emerald-500 text-slate-800 dark:text-slate-200 text-xs font-mono font-semibold flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <Users size={13} className="text-emerald-600" />
                <span>Team ({myTeam.length})</span>
              </button>
              <button
                type="button"
                onClick={() => setProviderDeskTab('perks')}
                className="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-mono font-bold flex items-center gap-1.5 shadow-xs cursor-pointer transition-colors whitespace-nowrap shrink-0"
              >
                <Award size={13} />
                <span>Perks &amp; Rewards</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setUser(null);
                  toast('Logged out of Provider Desk successfully.', 'emerald');
                  go('splash');
                }}
                className="px-3 py-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-700 dark:text-rose-400 text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
                title="Exit Provider Desk & Sign Out"
              >
                <Power size={13} className="text-rose-600 dark:text-rose-400" />
                <span>Exit Desk</span>
              </button>
            </div>
          </div>

          {/* Metric Stats Docket */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2 border-t border-[#e3e6ea] dark:border-[#262b36] text-xs">
            <div className="p-2.5 rounded-xl bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36]">
              <div className="text-[10px] font-mono uppercase text-slate-500 font-semibold">Active Inquiries</div>
              <div className="text-lg font-bold font-mono text-slate-900 dark:text-white mt-0.5">{pendingCount}</div>
              <div className="text-[9.5px] text-slate-400 font-mono">Awaiting resolution</div>
            </div>
            <div className="p-2.5 rounded-xl bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36]">
              <div className="text-[10px] font-mono uppercase text-slate-500 font-semibold">Response Target</div>
              <div className="text-lg font-bold font-mono text-emerald-600 dark:text-emerald-400 mt-0.5">
                {d.sla || 48} Hours
              </div>
              <div className="text-[9.5px] text-slate-400 font-mono">Service guarantee</div>
            </div>
            <div className="p-2.5 rounded-xl bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36]">
              <div className="text-[10px] font-mono uppercase text-slate-500 font-semibold">Resolution Rate</div>
              <div className="text-lg font-bold font-mono text-indigo-600 dark:text-indigo-400 mt-0.5">{resPct}%</div>
              <div className="text-[9.5px] text-slate-400 font-mono">Quality standard</div>
            </div>
            <div className="p-2.5 rounded-xl bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36]">
              <div className="text-[10px] font-mono uppercase text-slate-500 font-semibold">Staff Capacity</div>
              <div className="text-lg font-bold font-mono text-amber-600 dark:text-amber-400 mt-0.5">Unlimited</div>
              <div className="text-[9.5px] text-slate-400 font-mono">National active tier</div>
            </div>
          </div>
        </div>

        {/* PROVIDER DESK INTERACTIVE TABS */}
        <div className="flex items-center gap-1 overflow-x-auto pb-1 border-b border-[#e3e6ea] dark:border-[#262b36] scrollbar-thin">
          {[
            { id: 'tickets' as const, label: isSchool ? `Parent & Student Inquiries (${queue.length})` : `Customer Posts & Issues (${queue.length})`, icon: MessageSquare },
            { id: 'merchant_pos' as const, label: 'Cashier Counter & Offers', icon: Store, badge: 'Active' },
            { id: 'bulletins' as const, label: isSchool ? `School Circulars & Gazette (${bulletins.length})` : `Notices (${bulletins.length})`, icon: Bell },
            { id: 'projects' as const, label: isSchool ? `Campus Works & Upgrades (${sampleFacilityProjects.length})` : `Facility Upgrades (${sampleFacilityProjects.length})`, icon: Briefcase },
            { id: 'team' as const, label: isSchool ? `Academic Staff Roster (${myTeam.length})` : `Staff (${myTeam.length})`, icon: Users },
            { id: 'perks' as const, label: 'Perks & Rewards', icon: Award },
            { id: 'profile' as const, label: 'Office Settings', icon: Layers },
          ].map((tab) => {
            const Icon = tab.icon;
            const isTabActive = providerDeskTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setProviderDeskTab(tab.id);
                  setActiveDeskSection(tab.id === 'perks' ? 'perks_vaults' : tab.id === 'merchant_pos' ? 'merchant_pos' : 'inbox');
                }}
                className={`px-3.5 py-2.5 rounded-xl text-xs font-mono font-bold transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer ${
                  isTabActive
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/60'
                }`}
              >
                <Icon size={14} />
                <span>{tab.label}</span>
                {tab.badge && !isTabActive && (
                  <span className="px-1.5 py-0.2 rounded text-[8.5px] font-mono bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/25">
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* ================================================================= */}
        {/* TAB 1: TICKETS & INQUIRIES QUEUE */}
        {/* ================================================================= */}
        {providerDeskTab === 'tickets' && (
          <div className="space-y-3">
            {/* Search and Filter Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 bg-white dark:bg-[#161a22] p-3 rounded-xl border border-[#e3e6ea] dark:border-[#262b36]">
              <div className="relative flex-1">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={providerTicketSearch}
                  onChange={(e) => setProviderTicketSearch(e.target.value)}
                  placeholder={isSchool ? 'Search parent complaints, admission inquiries, student requests...' : 'Search customer tickets, inquiries, order codes...'}
                  className="w-full pl-8 pr-8 py-1.5 rounded-lg bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] text-xs text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
                />
                {providerTicketSearch && (
                  <button
                    type="button"
                    onClick={() => setProviderTicketSearch('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    <X size={12} />
                  </button>
                )}
              </div>

              {/* Status Filters */}
              <div className="flex items-center gap-1 overflow-x-auto">
                {['all', 'pending', 'investigating', 'resolved'].map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setGovTab(st as any)}
                    className={`px-2.5 py-1 rounded-md text-[10.5px] font-mono uppercase font-bold transition-colors cursor-pointer ${
                      govTab === st
                        ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-950'
                        : 'text-slate-500 hover:text-slate-900 dark:hover:text-white bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36]'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            {/* Branch Manager Hyperlocal Banner */}
            {isBranchManager && (
              <div className="p-3.5 rounded-xl bg-gradient-to-r from-emerald-500/10 via-teal-500/10 to-transparent border border-emerald-500/30 flex items-center justify-between gap-3 flex-wrap">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center font-bold text-xs shadow-xs">
                    <Store size={16} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                        Hyperlocal Branch Queue
                      </span>
                      <span className="px-2 py-0.2 rounded-full text-[9px] font-mono bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 font-bold border border-emerald-500/30">
                        {myBranch?.name || user.branch_name || 'Assigned Branch'}
                      </span>
                    </div>
                    <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 mt-0.5">
                      <MapPin size={12} className="inline mr-1 text-emerald-600 align-text-bottom" />{myBranch?.parish || user.branch_parish || 'Local Parish'}, {myBranch?.subcounty || user.branch_subcounty || 'Sub-County'}, {myBranch?.district || user.branch_district || 'District'} · Local SLA: {myBranch?.slaHours || 12}h Target
                    </p>
                  </div>
                </div>
                <div className="text-[10px] font-mono text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                  <ShieldCheck size={13} className="text-emerald-600" />
                  <span>Supervised by {user.name || 'Branch Manager'}</span>
                </div>
              </div>
            )}

            {/* Corporate Superadmin Nationwide Branch Filter Ribbon */}
            {isCorporateSuperadmin && deptBranches.length > 0 && (
              <div className="p-3 bg-white dark:bg-[#161a22] rounded-xl border border-[#e3e6ea] dark:border-[#262b36] space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono font-bold uppercase text-[10px] text-slate-500 flex items-center gap-1.5">
                    <Building2 size={12} className="text-emerald-600" />
                    <span>HQ Corporate Dispatch · Filter by Nationwide Branch</span>
                  </span>
                  <span className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400 font-semibold">
                    {deptBranches.length} Active Nationwide Outlets
                  </span>
                </div>
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
                  <button
                    type="button"
                    onClick={() => setSelectedBranchFilter('ALL')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 ${
                      selectedBranchFilter === 'ALL'
                        ? 'bg-emerald-600 text-white shadow-xs'
                        : 'bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] text-slate-700 dark:text-slate-300 hover:border-emerald-500'
                    }`}
                  >
                    <Building2 size={12} />
                    <span>All Nationwide Branches ({queue.length})</span>
                  </button>
                  {deptBranches.map((b) => {
                    const branchCount = queue.filter((p) => {
                      const pLoc = (p.location || '').toLowerCase();
                      const pParish = (p.territory?.parish || '').toLowerCase();
                      const bParish = b.parish.toLowerCase();
                      const bName = b.name.toLowerCase().replace(/branch|outlet|restaurant|mall/gi, '').trim();
                      return pParish.includes(bParish) || bParish.includes(pParish) || pLoc.includes(bParish) || (bName && pLoc.includes(bName));
                    }).length;
                    return (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => setSelectedBranchFilter(b.id)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-mono whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 ${
                          selectedBranchFilter === b.id
                            ? 'bg-emerald-600 text-white font-bold shadow-xs'
                            : 'bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] text-slate-700 dark:text-slate-300 hover:border-emerald-500'
                        }`}
                      >
                        <MapPin size={11} className={selectedBranchFilter === b.id ? 'text-white' : 'text-emerald-600'} />
                        <span>{b.name}</span>
                        <span
                          className={`px-1.5 py-0.2 rounded text-[9px] font-bold ${
                            selectedBranchFilter === b.id
                              ? 'bg-white/25 text-white'
                              : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                          }`}
                        >
                          {branchCount}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Ticket Cards List */}
            {filteredProviderQueue.length === 0 ? (
              <div className="p-12 text-center rounded-2xl bg-white dark:bg-[#161a22] border border-dashed border-[#e3e6ea] dark:border-[#262b36] space-y-2">
                <CheckCircle2 size={32} className="mx-auto text-emerald-500" />
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">All Tickets Resolved</h4>
                <p className="text-xs text-slate-500 max-w-md mx-auto">
                  {user.organization_name || d.name} has no pending inquiries matching this filter. Good job maintaining a 100% customer response record!
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {filteredProviderQueue.map((t) => {
                  const cat = catByID(t.category);
                  const isResolved = t.status === 'resolved' || t.gov_status === 'resolved';
                  const isInvestigating = t.gov_status === 'investigating';
                  const branchSla = isBranchManager ? (myBranch?.slaHours || 12) : (d.sla || 24);
                  const createdTime = t.created_at ? new Date(t.created_at).getTime() : 0;
                  const elapsedHours = createdTime ? (Date.now() - createdTime) / 3600000 : 0;
                  const isSlaBreached = !isResolved && elapsedHours > branchSla;

                  const matchedBranch = deptBranches.find((b) => {
                    const pLoc = (t.location || '').toLowerCase();
                    const pParish = (t.territory?.parish || '').toLowerCase();
                    const bParish = b.parish.toLowerCase();
                    const bName = b.name.toLowerCase().replace(/branch|outlet|restaurant|mall/gi, '').trim();
                    return pParish.includes(bParish) || bParish.includes(pParish) || pLoc.includes(bParish) || (bName && pLoc.includes(bName));
                  });

                  return (
                    <div
                      key={t.id}
                      className="p-4 rounded-xl bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] hover:border-emerald-500/50 transition-all space-y-3"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="space-y-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span
                              className="px-2 py-0.5 rounded text-[9px] font-mono font-bold uppercase"
                              style={{ backgroundColor: `${cat.color}15`, color: cat.color }}
                            >
                              {cat.label}
                            </span>
                            <span className="text-[10px] font-mono text-slate-400">
                              {t.created_at ? timeAgo(t.created_at) : 'Recent'}
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold uppercase ${
                                isResolved
                                  ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
                                  : isInvestigating
                                  ? 'bg-amber-500/15 text-amber-700 dark:text-amber-400'
                                  : 'bg-rose-500/15 text-rose-700 dark:text-rose-400'
                              }`}
                            >
                              {isResolved ? 'Resolved' : isInvestigating ? 'In Progress' : 'Pending Review'}
                            </span>
                            {isSlaBreached && (
                              <span className="px-2 py-0.5 rounded text-[9px] font-mono font-bold uppercase bg-rose-500/15 text-rose-700 dark:text-rose-400 border border-rose-500/30 flex items-center gap-1">
                                <AlertTriangle size={10} />
                                <span>Overdue ({Math.round(elapsedHours)}h / {branchSla}h)</span>
                              </span>
                            )}
                            {matchedBranch && (
                              <span className="px-2 py-0.5 rounded text-[9px] font-mono font-semibold bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20 flex items-center gap-1">
                                <Store size={9} />
                                <span>{matchedBranch.name}</span>
                              </span>
                            )}
                          </div>

                          <h3 className="text-sm font-bold text-slate-950 dark:text-white">
                            {t.title}
                          </h3>

                          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                            {t.body}
                          </p>
                        </div>

                        <div className="sm:text-right min-w-0">
                          <span className="text-[10px] font-mono text-slate-400 block">Filed by</span>
                          <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block leading-snug break-words">
                            {t.author || 'Parent / Citizen'}
                          </span>
                          <span className="text-[9.5px] font-mono text-slate-500 block leading-snug break-words">
                            {t.location || d.location || 'Local'}
                          </span>
                        </div>
                      </div>

                      {/* Official Institutional Reply Button */}
                      <div className="pt-2 border-t border-[#e3e6ea] dark:border-[#262b36] flex items-center justify-between gap-2 flex-wrap">
                        <div className="flex items-center gap-1 text-[10px] font-mono text-slate-500">
                          <Clock size={12} className="text-emerald-600" />
                          <span>Guaranteed {d.sla || 48}hr Response Target</span>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setActivePost(t);
                              go('post_detail');
                            }}
                            className="px-2.5 py-1 rounded-lg border border-[#e3e6ea] dark:border-[#262b36] hover:border-slate-400 text-xs text-slate-700 dark:text-slate-300 cursor-pointer font-mono"
                          >
                            View Thread
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setReplyTicket(t);
                              setReplyText(`Thank you for bringing this matter to the attention of ${user.organization_name || d.name}. Our administration has inspected the issue and taken corrective measures.`);
                              setReplyStatus('resolved');
                            }}
                            className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer shadow-xs"
                          >
                            <Send size={12} />
                            <span>Official Reply</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Official Response Modal with Institutional Stamp */}
            {replyTicket && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-xs animate-fade-in">
                <div className="w-full max-w-xl bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] rounded-2xl shadow-2xl overflow-hidden text-slate-900 dark:text-slate-100 flex flex-col">
                  {/* Modal Header */}
                  <div className="px-5 py-4 border-b border-[#e3e6ea] dark:border-[#262b36] flex items-center justify-between bg-[#f8f9fa] dark:bg-[#0e1116]">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                        <DeptIcon dept={d} size={18} />
                      </div>
                      <div>
                        <div className="text-[10px] font-mono uppercase tracking-wider text-emerald-600 dark:text-emerald-400 font-bold">
                          Official Reply
                        </div>
                        <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                          {user.organization_name || d.name}
                        </h3>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setReplyTicket(null)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
                    >
                      <X size={16} />
                    </button>
                  </div>

                  <div className="p-5 space-y-4">
                    <div className="p-3 rounded-xl bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] text-xs space-y-1">
                      <span className="text-[10px] font-mono text-slate-500 uppercase block font-semibold">Inquiry Ticket Reference</span>
                      <div className="font-bold text-slate-900 dark:text-white">{replyTicket.title}</div>
                      <div className="text-slate-500 text-[11px]">{replyTicket.body}</div>
                    </div>

                    {/* Status Toggle */}
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block font-mono">
                        Select Ticket Resolution Status
                      </label>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => setReplyStatus('resolved')}
                          className={`p-2.5 rounded-xl border text-xs font-mono font-bold flex items-center justify-center gap-2 cursor-pointer transition-all ${
                            replyStatus === 'resolved'
                              ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                              : 'bg-white dark:bg-[#161a22] border-[#e3e6ea] dark:border-[#262b36] text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          <CheckCircle2 size={14} />
                          <span>Mark Fully Resolved</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setReplyStatus('investigating')}
                          className={`p-2.5 rounded-xl border text-xs font-mono font-bold flex items-center justify-center gap-2 cursor-pointer transition-all ${
                            replyStatus === 'investigating'
                              ? 'bg-amber-600 text-white border-amber-600 shadow-xs'
                              : 'bg-white dark:bg-[#161a22] border-[#e3e6ea] dark:border-[#262b36] text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          <Clock size={14} />
                          <span>Active / In Progress</span>
                        </button>
                      </div>
                    </div>

                    {/* Response Textarea */}
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block font-mono">
                        Official Institutional Letterhead Response *
                      </label>
                      <textarea
                        rows={4}
                        value={replyText}
                        onChange={(e) => setReplyText(e.target.value)}
                        placeholder="Write your verified response on behalf of the administration..."
                        className="w-full p-3 rounded-xl bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] text-xs text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500 leading-relaxed font-sans"
                      />
                    </div>

                    {/* OPTIONAL COURTESY VOUCHER (CUSTOMER CARE LOOP) */}
                    <div className="p-3.5 rounded-xl bg-gradient-to-br from-amber-500/10 via-emerald-500/5 to-transparent border border-amber-500/30 space-y-2.5">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <label className="flex items-center gap-2 cursor-pointer select-none">
                          <input
                            type="checkbox"
                            checked={providerAttachCourtesy}
                            onChange={(e) => setProviderAttachCourtesy(e.target.checked)}
                            className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500 border-[#e3e6ea] dark:border-[#262b36] cursor-pointer"
                          />
                          <div className="flex items-center gap-1.5">
                            <Gift size={14} className="text-amber-500" />
                            <span className="text-xs font-bold font-mono text-slate-900 dark:text-white">
                              Attach an Optional Courtesy Voucher / Resolution Token
                            </span>
                          </div>
                        </label>
                        <span className="text-[9.5px] font-mono px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/25 font-bold">
                          Optional Care Token
                        </span>
                      </div>

                      <p className="text-[11px] text-slate-600 dark:text-slate-300">
                        Optionally reward or apologize to this citizen by attaching an instant voucher token (e.g. coffee, canteen meal, research data bundle, or stationery).
                      </p>

                      {providerAttachCourtesy && (
                        <div className="space-y-2.5 pt-2 border-t border-amber-500/20 animate-fade-in text-xs">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {[
                              ...(isSchool
                                ? [
                                    { title: `10,000 ${gov.currency} School Scholastic & Stationery Voucher`, val: 10000 },
                                    { title: `15,000 ${gov.currency} School Uniform Subsidy Token`, val: 15000 },
                                    { title: `5,000 ${gov.currency} Canteen Meal / Snack Token`, val: 5000 },
                                    { title: `${defaultTelcoBrand} 1.5GB Student Research Data Pack`, val: 8000 },
                                  ]
                                : isRestaurant
                                ? [
                                    { title: `5,000 ${gov.currency} ${defaultDiningName} Coffee / Beverage Token`, val: 5000 },
                                    { title: `15,000 ${gov.currency} Customer Appreciation Dining Voucher`, val: 15000 },
                                    { title: `10,000 ${gov.currency} Bakery & Gourmet Snack Voucher`, val: 10000 },
                                    { title: `${defaultTelcoBrand} 1.5GB Feedback Data Pack`, val: 8000 },
                                  ]
                                : [
                                    { title: `5,000 ${gov.currency} Customer Care Resolution Token`, val: 5000 },
                                    { title: `10,000 ${gov.currency} Verified Patron Courtesy Token`, val: 10000 },
                                    { title: `8,000 ${gov.currency} ${defaultTelcoBrand} 1.5GB Civic Data Bundle`, val: 8000 },
                                    { title: `5,000 ${gov.currency} ${defaultTransitBrand} Ride Credit`, val: 5000 },
                                  ]),
                            ].map((preset, idx) => (
                              <button
                                key={idx}
                                type="button"
                                onClick={() => {
                                  setProviderCourtesyTitle(preset.title);
                                  setProviderCourtesyValue(preset.val);
                                  setProviderCourtesyBrand(user.organization_name || d.name);
                                }}
                                className={`p-2 rounded-lg border text-left cursor-pointer transition-all ${
                                  providerCourtesyTitle === preset.title
                                    ? 'border-emerald-500 bg-emerald-500/15 text-emerald-950 dark:text-emerald-200'
                                    : 'border-[#e3e6ea] dark:border-[#262b36] bg-white dark:bg-[#0e1116] text-slate-700 dark:text-slate-300'
                                }`}
                              >
                                <div className="font-bold text-[11px] leading-snug break-words">{preset.title}</div>
                                <div className="text-[9.5px] font-mono text-emerald-600 dark:text-emerald-400 font-bold mt-0.5">
                                  {gov.currency} {preset.val.toLocaleString()}
                                </div>
                              </button>
                            ))}
                          </div>

                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <label className="text-[9.5px] font-mono uppercase text-slate-500 block mb-0.5 font-bold">
                                Token Value ({gov.currency})
                              </label>
                              <input
                                type="number"
                                value={providerCourtesyValue}
                                onChange={(e) => setProviderCourtesyValue(Number(e.target.value))}
                                step={1000}
                                min={1000}
                                className="w-full px-2.5 py-1 text-xs font-mono font-bold rounded-lg border border-[#e3e6ea] dark:border-[#262b36] bg-white dark:bg-[#0e1116]"
                              />
                            </div>
                            <div>
                              <label className="text-[9.5px] font-mono uppercase text-slate-500 block mb-0.5 font-bold">
                                Issued By Brand
                              </label>
                              <input
                                type="text"
                                value={providerCourtesyBrand || user.organization_name || d.name}
                                onChange={(e) => setProviderCourtesyBrand(e.target.value)}
                                className="w-full px-2.5 py-1 text-xs font-bold rounded-lg border border-[#e3e6ea] dark:border-[#262b36] bg-white dark:bg-[#0e1116]"
                              />
                            </div>
                          </div>

                          <div>
                            <label className="text-[9.5px] font-mono uppercase text-slate-500 block mb-0.5 font-bold">
                              Apology / Appreciation Note
                            </label>
                            <input
                              type="text"
                              value={providerCourtesyNote}
                              onChange={(e) => setProviderCourtesyNote(e.target.value)}
                              placeholder="Thank you for bringing this to our attention..."
                              className="w-full px-2.5 py-1 text-xs rounded-lg border border-[#e3e6ea] dark:border-[#262b36] bg-white dark:bg-[#0e1116]"
                            />
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Digital Seal & Officer Signature */}
                    <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <ShieldCheck size={18} className="text-emerald-600" />
                        <div>
                          <div className="font-bold text-slate-900 dark:text-white">
                            {user.name || 'Verified Officer'}
                          </div>
                          <div className="text-[10px] font-mono text-slate-500">
                            {user.role_label || 'Executive Desk'} · {d.qualityAudit || 'Quality Certified'}
                          </div>
                        </div>
                      </div>
                      <span className="px-2 py-0.5 rounded font-mono font-bold text-[9px] bg-emerald-600 text-white">
                        Verified Reply
                      </span>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#e3e6ea] dark:border-[#262b36]">
                      <button
                        type="button"
                        onClick={() => setReplyTicket(null)}
                        className="px-3.5 py-2 rounded-xl border border-[#e3e6ea] dark:border-[#262b36] text-xs font-mono text-slate-600 dark:text-slate-400 hover:text-slate-900 cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (!replyText.trim()) {
                            toast('Please enter a response body.', 'amber');
                            return;
                          }

                          let courtesyPayload: any = undefined;

                          if (providerAttachCourtesy) {
                            const isKe = activeCountry === 'KE';
                            const curr = gov.currency;
                            const codeSuffix = Math.floor(1000 + Math.random() * 9000);
                            const cleanPrefix = (providerCourtesyBrand || user.organization_name || d.name).replace(/[^a-zA-Z]/g, '').slice(0, 4).toUpperCase() || 'CVIC';
                            const vCode = `${cleanPrefix}-${providerCourtesyValue >= 1000 ? Math.round(providerCourtesyValue / 1000) + 'K' : providerCourtesyValue}-${codeSuffix}`;
                            const ussdStr = isKe ? `*141*${vCode}#` : `*303*${vCode}#`;

                            courtesyPayload = {
                              voucherCode: vCode,
                              brand: providerCourtesyBrand || user.organization_name || d.name,
                              title: providerCourtesyTitle || `${providerCourtesyBrand || user.organization_name || d.name} Courtesy Token`,
                              faceValue: providerCourtesyValue,
                              currency: curr,
                              ussdCode: ussdStr,
                              qrCodeData: `CIVIC-${vCode}`,
                              note: providerCourtesyNote.trim() || 'Issued in appreciation for your feedback.',
                            };

                            fetch('/api/perks/courtesy-voucher', {
                              method: 'POST',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({
                                recipientName: replyTicket.author || replyTicket.citizen_name || 'Citizen Patron',
                                recipientContact: replyTicket.citizen_id || 'Citizen Account',
                                postId: replyTicket.id,
                                brand: courtesyPayload.brand,
                                title: courtesyPayload.title,
                                faceValue: courtesyPayload.faceValue,
                                currency: courtesyPayload.currency,
                                country: user.country,
                                citationNote: courtesyPayload.note,
                                dispatchedBy: user.organization_name || d.name,
                                merchantId: user.dept,
                              }),
                            }).catch(() => {});
                          }

                          addCommentToPost(replyTicket.id, {
                            id: `c-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
                            sender: `${user.organization_name || d.name} · ${user.name || 'Executive Desk'}`,
                            role: 'gov',
                            body: replyText.trim(),
                            status_tag: replyStatus,
                            created_at: new Date().toISOString(),
                            helpful: 0,
                            not_helpful: 0,
                            courtesy_voucher: courtesyPayload,
                          });

                          updatePostStatus(replyTicket.id, replyStatus);
                          logAudit(
                            'provider_ticket_response',
                            replyTicket.id,
                            `${user.organization_name || d.name} responded to ticket #${replyTicket.id}: "${replyText.slice(0, 50)}..."${courtesyPayload ? ` + Attached Courtesy Token (${courtesyPayload.currency} ${courtesyPayload.faceValue} ${courtesyPayload.voucherCode})` : ''}`
                          );
                          toast(
                            courtesyPayload
                              ? `Official response + ${courtesyPayload.currency} ${courtesyPayload.faceValue.toLocaleString()} courtesy token dispatched to citizen!`
                              : `Official response dispatched and signed with ${user.organization_name || d.name} seal!`,
                            'emerald'
                          );
                          setReplyTicket(null);
                        }}
                        className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-mono font-bold flex items-center gap-1.5 shadow-xs cursor-pointer"
                      >
                        <CheckCircle2 size={13} />
                        <span>Send Official Reply</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ================================================================= */}
        {/* TAB 2: MERCHANT STUDIO & CASHIER POS DESK */}
        {/* ================================================================= */}
        {providerDeskTab === 'merchant_pos' && (
          <div className="space-y-4 animate-fade-in">
            {/* Sector Quality & Accreditation Banner */}
            {isRestaurant ? (
              <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/25 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-amber-500/20 text-amber-700 dark:text-amber-400 flex items-center justify-center font-bold">
                    <ShieldCheck size={20} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-950 dark:text-white">Hospitality &amp; Food Safety Standards</span>
                      <span className="px-2 py-0.5 rounded font-mono font-bold text-[9px] bg-emerald-600 text-white">Grade A Certified</span>
                    </div>
                    <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">
                      {isUg
                        ? 'UNBS Food Safety Reg #UNBS-F-9021 · KCCA Public Health Sanitary Permit · Verified Kitchen'
                        : `${countryPerks.countryName} Food Safety Reg #FS-9021 · Municipal Health Sanitary Permit · Verified Hospitality Kitchen`}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-[10px] font-mono text-emerald-700 dark:text-emerald-400 font-bold bg-emerald-500/10 border border-emerald-500/30 px-2 py-1 rounded-lg">
                    Peak-Hour Cashier Mode Active
                  </span>
                </div>
              </div>
            ) : isSchool ? (
              <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 flex items-center justify-center font-bold">
                    <Award size={20} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-950 dark:text-white">
                        {isUg ? 'Ministry of Education & Sports Accreditation' : `${countryPerks.countryName} Ministry of Education Accreditation`}
                      </span>
                      <span className="px-2 py-0.5 rounded font-mono font-bold text-[9px] bg-emerald-600 text-white">
                        {isUg ? 'UNEB Centre #U0033' : `${activeCountry}-EDU #0033`}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">
                      {isUg
                        ? 'MoES Statutory School License #MOES-SEC-012 · Canteen, Bookshop & Tuition Subsidy Settlement Terminal'
                        : 'Statutory School License #EDU-SEC-012 · Campus, Bookshop & Tuition Subsidy Settlement Terminal'}
                    </p>
                  </div>
                </div>
                <span className="text-[10px] font-mono text-emerald-700 dark:text-emerald-400 font-bold bg-emerald-500/10 border border-emerald-500/30 px-2 py-1 rounded-lg shrink-0">
                  Bursary Escrow Ready
                </span>
              </div>
            ) : null}

            {/* Quick Cashier Redemption & POS Scanner Terminal */}
            <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-emerald-500/15 via-emerald-500/5 to-transparent border border-emerald-500/30 shadow-xs space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 border-b border-emerald-500/20 pb-3">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <Store size={18} className="text-emerald-600 dark:text-emerald-400" />
                    <h3 className="text-sm sm:text-base font-black text-slate-950 dark:text-white">
                      {user.organization_name || d.name} · Cashier Counter &amp; Voucher Terminal
                    </h3>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    Front-desk and cashier verification desk. Enter customer 8-digit voucher PINs, scan QR codes, validate tuition subsidies, and settle with guaranteed 98% escrow payout.
                  </p>
                </div>

                {/* Operator Switch & Terminal Lock */}
                <div className="flex items-center gap-2 shrink-0">
                  <SearchableSelect
                    ariaLabel="POS Cashier Role"
                    searchPlaceholder="Search cashier operator..."
                    value={posCashierRole}
                    onChange={(val) => setPosCashierRole(val as any)}
                    className="min-w-[230px]"
                    triggerClassName="px-2.5 py-1 rounded-lg bg-white dark:bg-[#0e1116] border-emerald-500/30 font-mono font-bold text-[11px]"
                    options={[
                      { value: 'cashier_1', label: 'Operator: Cashier #1 (Main Counter)' },
                      { value: 'cashier_2', label: 'Operator: Cashier #2 (Fast-Track / Canteen)' },
                      { value: 'lead_bursar', label: 'Operator: Lead Bursar / General Manager' },
                    ]}
                  />
                  <span className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-[10px] font-mono font-bold uppercase tracking-wider shrink-0">
                    POS Online
                  </span>
                </div>
              </div>

              {/* Cashier Voucher PIN Input & Fast Redemption Form */}
              <div className="p-3.5 rounded-xl bg-white dark:bg-[#161a22] border border-emerald-500/25 space-y-3">
                <label className="text-xs font-bold text-slate-900 dark:text-white font-mono block">
                  1. Enter Customer Voucher PIN or Scan Barcode
                </label>
                <div className="flex flex-col sm:flex-row items-center gap-2">
                  <div className="relative flex-1 w-full">
                    <QrCode size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-emerald-600" />
                    <input
                      type="text"
                      value={posCodeInput}
                      onChange={(e) => setPosCodeInput(e.target.value)}
                      placeholder={`e.g. CJ-LUNCH-10K-${activeCountry}, SCH-50K-UNIFORM-01, SHOP-PERK-${activeCountry}...`}
                      className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] font-mono font-bold text-xs uppercase text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (!posCodeInput.trim()) {
                        toast('Please enter a voucher PIN or barcode to redeem.', 'amber');
                        return;
                      }
                      const code = posCodeInput.trim().toUpperCase();
                      const isTuition = code.includes('SCH') || code.includes('TUITION');
                      const desc = isTuition
                        ? '10% School Uniform & Tuition Subsidy Credit'
                        : `${user.organization_name || d.name} 15% Customer Loyalty Perk`;
                      const discountVal = isTuition ? `${gov.currency} 50,000` : `${gov.currency} 15,000 (15% Off)`;
                      const valNum = isTuition ? 50000 : code.includes('25K') ? 25000 : code.includes('30K') ? 30000 : 15000;

                      setShiftRedeemedCount((prev) => prev + 1);
                      setShiftGrossValue((prev) => prev + valNum);
                      setShiftTransactions((prev) => [
                        {
                          code,
                          desc,
                          amount: valNum,
                          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                          cashier: `${posCashierRole === 'cashier_1' ? 'Cashier #1 (Main Counter)' : posCashierRole === 'cashier_2' ? 'Cashier #2 (Fast-Track)' : 'Bursar / Manager Desk'}${user.branch_name ? ` · ${user.branch_name}` : ''}`,
                        },
                        ...prev,
                      ]);

                      setPosValidationResult({
                        success: true,
                        code,
                        description: desc,
                        discountValue: discountVal,
                        awardedPoints: 50,
                        timestamp: new Date().toLocaleTimeString(),
                      });
                      logAudit('cashier_voucher_redeemed', code, `Cashier validated voucher ${code} for ${desc} at ${user.branch_name || 'Counter Desk'}`);
                      toast(`Voucher ${code} successfully verified and redeemed at cashier!`, 'emerald');
                      setPosCodeInput('');
                    }}
                    className="w-full sm:w-auto px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-mono font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer shadow-xs transition-colors shrink-0"
                  >
                    <CheckCircle2 size={14} />
                    <span>Verify &amp; Redeem at Cashier</span>
                  </button>
                </div>

                {/* Quick Test Chips for Demonstration */}
                <div className="flex items-center gap-2 pt-1 flex-wrap text-[10px] font-mono text-slate-500">
                  <span>Quick Test Samples:</span>
                  {[
                    isSchool ? 'SCH-TUITION-50K-1092' : 'CJ-COFFEE-10K-8821',
                    isSchool ? 'SCH-UNIFORM-15K-2026' : 'RES-DINING-25K-9912',
                    `SHOP-PERK-2819-${activeCountry}`,
                  ].map((sampleCode) => (
                    <button
                      key={sampleCode}
                      type="button"
                      onClick={() => setPosCodeInput(sampleCode)}
                      className="px-2 py-0.5 rounded bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] hover:border-emerald-500 text-emerald-700 dark:text-emerald-400 font-bold cursor-pointer"
                    >
                      {sampleCode}
                    </button>
                  ))}
                </div>
              </div>

              {/* Cashier Redemption Receipt Card */}
              {posValidationResult && (
                <div className="p-4 rounded-xl bg-white dark:bg-[#161a22] border border-emerald-500/40 text-xs space-y-2 animate-fade-in shadow-xs">
                  <div className="flex items-center justify-between border-b border-[#e3e6ea] dark:border-[#262b36] pb-2">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 size={16} className="text-emerald-600" />
                      <span className="font-bold text-slate-900 dark:text-white">
                        Voucher Redemption Verified &amp; Settled
                      </span>
                    </div>
                    <span className="font-mono text-[10px] text-slate-400">
                      {posValidationResult.timestamp}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-slate-600 dark:text-slate-300 font-mono text-[11px]">
                    <div>
                      <span className="text-[9.5px] text-slate-400 block uppercase">Voucher Code</span>
                      <strong className="text-slate-900 dark:text-white">{posValidationResult.code}</strong>
                    </div>
                    <div>
                      <span className="text-[9.5px] text-slate-400 block uppercase">Benefit Applied</span>
                      <strong className="text-emerald-600 dark:text-emerald-400">{posValidationResult.discountValue}</strong>
                    </div>
                    <div>
                      <span className="text-[9.5px] text-slate-400 block uppercase">Escrow Settlement</span>
                      <strong className="text-slate-900 dark:text-white">98% Guaranteed</strong>
                    </div>
                    <div>
                      <span className="text-[9.5px] text-slate-400 block uppercase">Reputation Award</span>
                      <strong className="text-amber-600">+{posValidationResult.awardedPoints} Merit XP</strong>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* CASHIER SHIFT RECONCILIATION & END-OF-DAY Z-REPORT DOCKET */}
            <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] space-y-4 shadow-xs">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#e3e6ea] dark:border-[#262b36] pb-3">
                <div>
                  <div className="flex items-center gap-2">
                    <FileSpreadsheet size={18} className="text-emerald-600" />
                    <h3 className="text-sm sm:text-base font-bold text-slate-950 dark:text-white">
                      Shift Sales &amp; Z-Report
                    </h3>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Live settlement ledger for {user.organization_name || d.name}. Automatically credits 98% net face value into merchant escrow.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    const gross = shiftGrossValue;
                    const commission = Math.round(gross * 0.02);
                    const netPayout = gross - commission;
                    setZReportData({
                      zReportNo: `ZR-${activeCountry}-${Math.floor(100000 + Math.random() * 900000)}`,
                      generatedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                      dateStr: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
                      merchantName: user.organization_name || d.name,
                      operator: posCashierRole === 'cashier_1' ? 'Cashier #1 (Main Counter)' : posCashierRole === 'cashier_2' ? 'Cashier #2 (Fast-Track)' : 'Bursar / Manager Desk',
                      redeemedCount: shiftRedeemedCount,
                      grossSales: gross,
                      platformFee: commission,
                      netEscrow: netPayout,
                      settlementDestination: isUg
                        ? 'MTN MoMo Merchant Code #901824 / Stanbic Bank Escrow'
                        : `${defaultTelcoBrand} Merchant #901824 / Partner Bank Escrow`,
                      transactions: shiftTransactions,
                    });
                    setShowZReportModal(true);
                  }}
                  className="px-3.5 py-2 rounded-xl bg-slate-900 dark:bg-white hover:bg-slate-800 dark:hover:bg-slate-100 text-white dark:text-slate-950 text-xs font-mono font-bold flex items-center gap-1.5 shadow-xs cursor-pointer shrink-0 transition-colors"
                >
                  <Printer size={13} />
                  <span>Print Shift Summary (Z-Report)</span>
                </button>
              </div>

              {/* 4-Stat Metric Summary Bar */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
                <div className="p-3 rounded-xl bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36]">
                  <span className="text-[10px] font-mono uppercase text-slate-500 font-bold block">Vouchers Verified</span>
                  <div className="text-lg font-black font-mono text-slate-900 dark:text-white mt-0.5">{shiftRedeemedCount}</div>
                  <span className="text-[9.5px] text-slate-400 font-mono">Current shift volume</span>
                </div>
                <div className="p-3 rounded-xl bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36]">
                  <span className="text-[10px] font-mono uppercase text-slate-500 font-bold block">Gross Sales Value</span>
                  <div className="text-lg font-black font-mono text-slate-900 dark:text-white mt-0.5">
                    {gov.currency} {shiftGrossValue.toLocaleString()}
                  </div>
                  <span className="text-[9.5px] text-slate-400 font-mono">Face value redeemed</span>
                </div>
                <div className="p-3 rounded-xl bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36]">
                  <span className="text-[10px] font-mono uppercase text-slate-500 font-bold block">Platform Fee (2%)</span>
                  <div className="text-lg font-black font-mono text-amber-600 mt-0.5">
                    {gov.currency} {Math.round(shiftGrossValue * 0.02).toLocaleString()}
                  </div>
                  <span className="text-[9.5px] text-slate-400 font-mono">CivicDuty fee</span>
                </div>
                <div className="p-3 rounded-xl bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36]">
                  <span className="text-[10px] font-mono uppercase text-slate-500 font-bold block">Net Escrow Payout (98%)</span>
                  <div className="text-lg font-black font-mono text-emerald-600 dark:text-emerald-400 mt-0.5">
                    {gov.currency} {Math.round(shiftGrossValue * 0.98).toLocaleString()}
                  </div>
                  <span className="text-[9.5px] text-emerald-600 dark:text-emerald-400 font-mono font-bold">100% Guaranteed</span>
                </div>
              </div>

              {/* Itemized Transactions Table */}
              <div className="space-y-2 pt-1">
                <span className="text-xs font-bold font-mono text-slate-900 dark:text-white block">
                  Recent Shift Redemptions Ledger
                </span>
                <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
                  {shiftTransactions.map((tx, idx) => (
                    <div
                      key={idx}
                      className="p-2.5 rounded-xl bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] flex items-center justify-between text-xs font-mono"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                          <strong className="text-slate-900 dark:text-white">{tx.code}</strong>
                          <span className="text-slate-500 text-[11px] leading-snug break-words">{tx.desc}</span>
                        </div>
                        <span className="text-[9.5px] text-slate-400">
                          {tx.time} · Operator: {tx.cashier}
                        </span>
                      </div>
                      <span className="font-bold text-emerald-600 dark:text-emerald-400 shrink-0">
                        +{gov.currency} {tx.amount.toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Merchant Loyalty Studio Integration */}
            <MerchantLoyaltyStudio
              selectedCountry={activeCountry as any}
              activeMerchantDept={user.dept}
              currentVouchers={[]}
              onSelectForVaultDeposit={() => {
                setProviderDeskTab('perks');
                toast('Switched to Perks & Desk Vaults to fund your vouchers!', 'emerald');
              }}
            />
          </div>
        )}

        {/* ================================================================= */}
        {/* TAB 3: OFFICIAL GAZETTE & BULLETINS */}
        {/* ================================================================= */}
        {providerDeskTab === 'bulletins' && (
          <div className="space-y-4 animate-fade-in">
            {/* Create Bulletin Form */}
            <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] space-y-3">
              <div className="flex items-center justify-between border-b border-[#e3e6ea] dark:border-[#262b36] pb-2">
                <div className="flex items-center gap-2">
                  <Bell size={16} className="text-emerald-600" />
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    Publish Official {isSchool ? 'School Circular / Bulletin' : 'Public Announcement'}
                  </h3>
                </div>
                <span className="text-[9.5px] font-mono text-slate-400 uppercase">
                  Verified Seal Affixed
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input
                  type="text"
                  value={bulletinTitle}
                  onChange={(e) => setBulletinTitle(e.target.value)}
                  placeholder={isSchool ? 'Circular title (e.g. S.1 Orientation & Fees Notice)...' : 'Bulletin title...'}
                  className="sm:col-span-2 px-3 py-2 rounded-xl bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] text-xs text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
                />
                <SearchableSelect
                  ariaLabel="Bulletin Category"
                  searchPlaceholder="Search bulletin category..."
                  value={bulletinCategory}
                  onChange={(val) => setBulletinCategory(val as any)}
                  triggerClassName="px-2.5 py-2 rounded-xl bg-[#f8f9fa] dark:bg-[#0e1116] font-mono"
                  options={[
                    { value: 'academic', label: 'Category: Academic' },
                    { value: 'notice', label: 'Category: Notice' },
                    { value: 'calendar', label: 'Category: Calendar' },
                    { value: 'menu', label: 'Category: Menu & Specials' },
                  ]}
                />
              </div>

              <textarea
                rows={3}
                value={bulletinBody}
                onChange={(e) => setBulletinBody(e.target.value)}
                placeholder="Write the full circular notice for parents, customers, and the public..."
                className="w-full p-3 rounded-xl bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] text-xs text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500 leading-relaxed font-sans"
              />

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    if (!bulletinTitle.trim() || !bulletinBody.trim()) {
                      toast('Please provide a circular title and message.', 'amber');
                      return;
                    }
                    const newB = {
                      id: `b-${Date.now()}`,
                      title: bulletinTitle.trim(),
                      body: bulletinBody.trim(),
                      category: bulletinCategory,
                      date: new Date().toISOString().slice(0, 10),
                      officer: user.name || user.real_title_short || 'Desk Lead',
                    };
                    setBulletins([newB, ...bulletins]);
                    setBulletinTitle('');
                    setBulletinBody('');
                    logAudit('provider_bulletin_published', newB.id, `${user.organization_name} published "${newB.title}"`);
                    toast('Official circular published with verified institutional seal!', 'emerald');
                  }}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer shadow-xs"
                >
                  <Send size={13} />
                  <span>Publish Circular with Verified Seal</span>
                </button>
              </div>
            </div>

            {/* Bulletins Feed */}
            <div className="space-y-3">
              {bulletins.map((b) => (
                <div
                  key={b.id}
                  className="p-4 rounded-xl bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] space-y-2"
                >
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded text-[9px] font-mono font-bold uppercase bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/25">
                        {b.category}
                      </span>
                      <span className="text-[10px] font-mono text-slate-400">{b.date}</span>
                    </div>
                    <span className="text-[10px] font-mono text-slate-500">
                      Signatory: <strong className="text-slate-800 dark:text-slate-200">{b.officer}</strong>
                    </span>
                  </div>

                  <h4 className="text-sm font-bold text-slate-900 dark:text-white">{b.title}</h4>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{b.body}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ================================================================= */}
        {/* TAB 4: FACILITY PROJECTS & CAPITAL UPGRADES */}
        {/* ================================================================= */}
        {providerDeskTab === 'projects' && (
          <div className="space-y-3 animate-fade-in">
            <div className="flex items-center justify-between bg-white dark:bg-[#161a22] p-3 rounded-xl border border-[#e3e6ea] dark:border-[#262b36]">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  {user.organization_name || d.name} · Capital Infrastructure &amp; Facility Projects
                </h3>
                <p className="text-[11px] text-slate-500">
                  Track ongoing laboratory construction, dormitory renovation, and green energy initiatives.
                </p>
              </div>
              <button
                type="button"
                onClick={() => go('gov_projects')}
                className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-mono font-bold cursor-pointer"
              >
                + Register New Works
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3">
              {sampleFacilityProjects.map((p: any) => (
                <div
                  key={p.id}
                  className="p-4 rounded-xl bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[9.5px] font-mono font-bold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/25">
                          {p.tender_ref || 'CIVIC-FACILITY-01'}
                        </span>
                        <span className="text-xs font-bold font-mono text-slate-900 dark:text-white">
                          {p.value_curr || gov.currency} {p.value_amt?.toLocaleString()}
                        </span>
                      </div>
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white mt-1">{p.title}</h4>
                      <p className="text-xs text-slate-500 font-mono mt-0.5">
                        Contractor: <strong>{p.contractor}</strong> · Location: {p.location}
                      </p>
                    </div>

                    <div className="sm:text-right shrink-0">
                      <span className="text-xs font-bold font-mono text-emerald-600">{p.progress || 75}% Complete</span>
                      <span className="text-[10px] font-mono text-slate-400 block">
                        Target Handover: {p.end_date || '2026-04-30'}
                      </span>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                    <div
                      className="bg-emerald-600 h-full rounded-full transition-all duration-500"
                      style={{ width: `${p.progress || 75}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ================================================================= */}
        {/* TAB 5: STAFF & TEAM ROSTER */}
        {/* ================================================================= */}
        {providerDeskTab === 'team' && (
          <div className="space-y-4 animate-fade-in">
            <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <Users size={18} className="text-emerald-600" />
                  <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                    {user.organization_name || d.name} · Staff &amp; Faculty Roster
                  </h3>
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  National Provider Tier unlocks <strong>Unlimited Staff Seats</strong>. Invite teachers, bursars, cashiers, and department heads.
                </p>
              </div>

              <button
                type="button"
                onClick={() => go('entity_team')}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer shadow-xs shrink-0"
              >
                <UserPlus size={14} />
                <span>+ Invite Staff Member</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {(isUg
                ? [
                    { name: user.name || 'Robinah Kizito', role: user.role_label || 'Head Teacher & Administrator', badge: 'Owner Admin', email: 'headmistress@institution.ac.ug' },
                    { name: 'Dr. Sarah Namutebi', role: 'Deputy Head & Academic Dean', badge: 'Academic Lead', email: 'academics@institution.ac.ug' },
                    { name: 'Charles Mukasa', role: 'Bursar & Finance Lead', badge: 'Billing & POS Desk', email: 'bursar@institution.ac.ug' },
                    { name: 'Florence Nansubuga', role: 'Head of Customer Relations & Admissions', badge: 'Desk Officer', email: 'admissions@institution.ac.ug' },
                  ]
                : [
                    { name: user.name || 'Desk Lead & Administrator', role: user.role_label || 'Executive Lead & Administrator', badge: 'Owner Admin', email: `director@institution.${activeCountry.toLowerCase()}` },
                    { name: 'Dr. Claire Amani', role: 'Deputy Operations Lead', badge: 'Operations Lead', email: `operations@institution.${activeCountry.toLowerCase()}` },
                    { name: 'Samuel Osei', role: 'Finance & Settlement Officer', badge: 'Billing & POS Desk', email: `finance@institution.${activeCountry.toLowerCase()}` },
                    { name: 'Grace Mwangi', role: 'Head of Patron Relations', badge: 'Desk Officer', email: `relations@institution.${activeCountry.toLowerCase()}` },
                  ]
              ).map((member, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-xl bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-bold text-slate-900 dark:text-white leading-snug break-words">{member.name}</span>
                      <span className="px-1.5 py-0.5 rounded text-[8.5px] font-mono font-bold uppercase bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 shrink-0">
                        {member.badge}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500 leading-snug break-words">{member.role}</div>
                    <div className="text-[10px] font-mono text-slate-400 break-all mt-0.5">{member.email}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => go('entity_team')}
                    className="p-1.5 rounded-lg border border-[#e3e6ea] dark:border-[#262b36] hover:border-emerald-500 text-slate-500 hover:text-emerald-600 cursor-pointer"
                  >
                    <ChevronRight size={14} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ================================================================= */}
        {/* TAB 6: PERKS & INSTITUTIONAL DESK VAULTS                         */}
        {/* ================================================================= */}
        {providerDeskTab === 'perks' && (
          <div className="animate-fade-in">
            <InstitutionalVaultsDesk
              deskMode="provider"
              defaultDeptId={d.id}
              onOpenMerchantPos={() => setProviderDeskTab('merchant_pos')}
            />
          </div>
        )}

        {/* ================================================================= */}
        {/* TAB 7: PROFILE & INSTITUTION SETTINGS STUDIO */}
        {/* ================================================================= */}
        {providerDeskTab === 'profile' && (
          <div className="space-y-4 animate-fade-in">
            {/* Top Overview & Action Header */}
            <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                    Office Profile &amp; Settings
                  </h3>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Manage official institution branding, campus location, public contact hotlines, statutory leadership, and response SLAs.
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0 flex-wrap">
                <button
                  type="button"
                  onClick={() => {
                    const did = user.dept || d.id;
                    setActiveDept(did);
                    go('dept_wall');
                  }}
                  className="px-3 py-1.5 rounded-xl bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] hover:border-emerald-500 text-slate-800 dark:text-slate-200 text-xs font-mono font-semibold flex items-center gap-1.5 cursor-pointer transition-colors"
                  title="Preview how citizens view your public department wall"
                >
                  <ExternalLink size={13} className="text-emerald-600" />
                  <span>Preview Citizen Wall</span>
                </button>
                <button
                  type="button"
                  onClick={() => go('entity_team')}
                  className="px-3 py-1.5 rounded-xl bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] hover:border-emerald-500 text-slate-800 dark:text-slate-200 text-xs font-mono font-semibold flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <Users size={13} className="text-emerald-600" />
                  <span>Manage Team ({myTeam.length})</span>
                </button>
              </div>
            </div>

            {/* Verified Partner Accreditation & Active Plan Status Card */}
            <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-500/10 via-emerald-500/5 to-transparent border border-emerald-500/25 flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                  <ShieldCheck size={20} />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-emerald-900 dark:text-emerald-200 uppercase tracking-wide">
                      Verified Founding Partner · 100% Free Trial Active
                    </span>
                    <span className="px-2 py-0.5 rounded text-[9px] font-mono font-bold bg-emerald-500/20 text-emerald-700 dark:text-emerald-300">
                      $0 DUE TODAY
                    </span>
                  </div>
                  <p className="text-[11.5px] text-slate-600 dark:text-slate-300 mt-0.5">
                    {d.qualityAudit || 'Statutory Accreditation License #P.012'} · Unlimited Staff Seats · Guaranteed {profileSla}h SLA Active
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 text-xs font-mono">
                <div className="px-3 py-1.5 rounded-xl bg-white dark:bg-[#161a22] border border-emerald-500/30 text-emerald-800 dark:text-emerald-300 font-bold">
                  SLA Compliance: {resPct}%
                </div>
                <div className="px-3 py-1.5 rounded-xl bg-white dark:bg-[#161a22] border border-emerald-500/30 text-emerald-800 dark:text-emerald-300 font-bold">
                  Active Tickets: {pendingCount}
                </div>
              </div>
            </div>

            {/* Profile Editing Form */}
            <form onSubmit={handleSaveProviderProfile} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Section 1: Institution Identity & Crest */}
                <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] space-y-3.5">
                  <div className="flex items-center gap-2 pb-2 border-b border-[#e3e6ea] dark:border-[#262b36]">
                    <Building2 size={15} className="text-emerald-600" />
                    <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">
                      1. Brand Identity &amp; Official Crest
                    </h4>
                  </div>

                  {/* Logo / Crest Uploader */}
                  <div className="flex items-center gap-3.5 pt-1">
                    <div className="relative group shrink-0">
                      {profileAvatarUrl ? (
                        <img
                          src={profileAvatarUrl}
                          alt="Crest / Logo"
                          className="w-16 h-16 rounded-2xl object-cover border-2 border-emerald-500/30 bg-[#f8f9fa] dark:bg-[#0e1116]"
                        />
                      ) : (
                        <div className="w-16 h-16 rounded-2xl bg-[#f8f9fa] dark:bg-[#0e1116] border-2 border-dashed border-slate-300 dark:border-slate-700 flex items-center justify-center text-slate-500 dark:text-slate-400">
                          <DeptIcon dept={d} size={28} />
                        </div>
                      )}
                      <label className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white flex items-center justify-center shadow-xs cursor-pointer border-2 border-white dark:border-[#161a22]">
                        <Camera size={12} />
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleProfileAvatarUpload}
                          className="hidden"
                        />
                      </label>
                    </div>
                    <div className="flex-1 space-y-1">
                      <div className="text-xs font-bold text-slate-900 dark:text-white">Institution Crest / Logo</div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-tight">
                        PNG, JPG, or SVG. Visible across citizen feeds, public accountability wall, and official bulletins.
                      </p>
                      <label className="inline-flex items-center gap-1 text-[10.5px] font-mono text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer">
                        <span>Upload new badge...</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleProfileAvatarUpload}
                          className="hidden"
                        />
                      </label>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10.5px] font-mono font-semibold uppercase text-slate-500 dark:text-slate-400">
                      Institution / Business Name *
                    </label>
                    <input
                      type="text"
                      value={profileOrgName}
                      onChange={(e) => setProfileOrgName(e.target.value)}
                      placeholder={`e.g. ${defaultSchoolName}`}
                      className="w-full px-3 py-2 rounded-xl bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
                      required
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10.5px] font-mono font-semibold uppercase text-slate-500 dark:text-slate-400">
                      Institutional Mission / Tagline
                    </label>
                    <textarea
                      rows={3}
                      value={profileDesc}
                      onChange={(e) => setProfileDesc(e.target.value)}
                      placeholder="e.g. Excellence in public service and transparent customer resolution."
                      className="w-full px-3 py-2 rounded-xl bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500 resize-none leading-relaxed"
                    />
                  </div>
                </div>

                {/* Section 2: Contact Channels & Campus Location */}
                <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] space-y-3.5">
                  <div className="flex items-center gap-2 pb-2 border-b border-[#e3e6ea] dark:border-[#262b36]">
                    <MapPin size={15} className="text-emerald-600" />
                    <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">
                      2. Public Contact &amp; Campus Location
                    </h4>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10.5px] font-mono font-semibold uppercase text-slate-500 dark:text-slate-400 flex items-center gap-1">
                      <MapPin size={12} className="text-slate-400" />
                      <span>Physical Campus / Headquarters Address *</span>
                    </label>
                    <input
                      type="text"
                      value={profileLocation}
                      onChange={(e) => setProfileLocation(e.target.value)}
                      placeholder={isUg ? 'e.g. Kasangati Town Council, Gayaza Road, Wakiso District' : `e.g. Central Avenue, ${gov.sampleJurisdictions[0] || countryPerks.countryName}`}
                      className="w-full px-3 py-2 rounded-xl bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[10.5px] font-mono font-semibold uppercase text-slate-500 dark:text-slate-400 flex items-center gap-1">
                        <Phone size={12} className="text-slate-400" />
                        <span>Public Hotline</span>
                      </label>
                      <input
                        type="tel"
                        value={profileHotline}
                        onChange={(e) => setProfileHotline(e.target.value)}
                        placeholder={gov.samplePhone}
                        className="w-full px-3 py-2 rounded-xl bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10.5px] font-mono font-semibold uppercase text-slate-500 dark:text-slate-400 flex items-center gap-1">
                        <Mail size={12} className="text-slate-400" />
                        <span>Support Email</span>
                      </label>
                      <input
                        type="email"
                        value={profileEmail}
                        onChange={(e) => setProfileEmail(e.target.value)}
                        placeholder={`desk@institution.${activeCountry.toLowerCase()}`}
                        className="w-full px-3 py-2 rounded-xl bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10.5px] font-mono font-semibold uppercase text-slate-500 dark:text-slate-400 flex items-center gap-1">
                      <Globe size={12} className="text-slate-400" />
                      <span>Official Website URL</span>
                    </label>
                    <input
                      type="url"
                      value={profileWebsite}
                      onChange={(e) => setProfileWebsite(e.target.value)}
                      placeholder={isUg ? 'https://gayazahs.sc.ug' : 'https://institution.org'}
                      className="w-full px-3 py-2 rounded-xl bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                {/* Section 3: Statutory Leadership & SLA Commitment */}
                <div className="md:col-span-2 p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] space-y-3.5">
                  <div className="flex items-center gap-2 pb-2 border-b border-[#e3e6ea] dark:border-[#262b36]">
                    <ShieldCheck size={15} className="text-emerald-600" />
                    <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">
                      3. Statutory Leadership &amp; Service Standards
                    </h4>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="space-y-1">
                      <label className="text-[10.5px] font-mono font-semibold uppercase text-slate-500 dark:text-slate-400">
                        Desk Lead / Accounting Officer
                      </label>
                      <input
                        type="text"
                        value={profileRepName}
                        onChange={(e) => setProfileRepName(e.target.value)}
                        placeholder={isUg ? 'e.g. Robinah Kizito' : 'e.g. Desk Director'}
                        className="w-full px-3 py-2 rounded-xl bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10.5px] font-mono font-semibold uppercase text-slate-500 dark:text-slate-400">
                        Designation / Official Title
                      </label>
                      <input
                        type="text"
                        value={profileRepRole}
                        onChange={(e) => setProfileRepRole(e.target.value)}
                        placeholder="Head Teacher & Academic Administrator"
                        className="w-full px-3 py-2 rounded-xl bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10.5px] font-mono font-semibold uppercase text-slate-500 dark:text-slate-400 flex items-center gap-1">
                        <Clock size={12} className="text-slate-400" />
                        <span>Customer Response SLA</span>
                      </label>
                      <SearchableSelect
                        ariaLabel="Customer Response SLA"
                        searchPlaceholder="Search SLA window..."
                        value={profileSla}
                        onChange={setProfileSla}
                        triggerClassName="px-3 py-2 rounded-xl bg-[#f8f9fa] dark:bg-[#0e1116] font-medium"
                        options={[
                          { value: '12', label: '12 Hours (Rapid Priority SLA)' },
                          { value: '24', label: '24 Hours (Founding Partner Standard)' },
                          { value: '48', label: '48 Hours (Routine Standard SLA)' },
                          { value: '72', label: '72 Hours (Extended Complex SLA)' },
                        ]}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Bottom Action Footer */}
              <div className="p-4 rounded-2xl bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
                <div className="text-xs text-slate-500 font-mono">
                  All updates sync live to the public department wall and verified partner registry.
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-mono font-bold flex items-center gap-2 shadow-xs cursor-pointer transition-colors"
                  >
                    <Save size={14} />
                    <span>Save Desk Profile Updates</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        )}

        {/* ================================================================= */}
        {/* MODAL 1: OFFICIAL SHIFT Z-REPORT MODAL */}
        {/* ================================================================= */}
        {showZReportModal && zReportData && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xs animate-fade-in">
            <div className="w-full max-w-xl bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] rounded-2xl shadow-2xl overflow-hidden text-slate-900 dark:text-slate-100 flex flex-col max-h-[90vh]">
              {/* Header */}
              <div className="px-5 py-4 border-b border-[#e3e6ea] dark:border-[#262b36] flex items-center justify-between bg-[#f8f9fa] dark:bg-[#0e1116]">
                <div className="flex items-center gap-2">
                  <FileSpreadsheet size={18} className="text-emerald-600" />
                  <div>
                    <h3 className="text-sm font-bold text-slate-950 dark:text-white">
                      Shift Sales Summary (Z-Report)
                    </h3>
                    <span className="text-[10px] font-mono text-slate-400">
                      Report Ref: {zReportData.zReportNo} · {zReportData.dateStr}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowZReportModal(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>

              {/* Printable Body */}
              <div className="p-5 space-y-4 overflow-y-auto print:p-0">
                {/* Formal Receipt Box */}
                <div className="p-4 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-[#f8f9fa] dark:bg-[#0e1116] space-y-3 font-mono text-xs">
                  <div className="text-center pb-2 border-b border-dashed border-slate-300 dark:border-slate-700 space-y-0.5">
                    <div className="font-black text-sm uppercase tracking-wider text-slate-900 dark:text-white">
                      {zReportData.merchantName}
                    </div>
                    <div className="text-[10px] text-slate-500 uppercase">
                      CivicDuty Verified Provider Terminal · End-of-Day Closeout
                    </div>
                    <div className="text-[9.5px] text-slate-400">
                      Generated at: {zReportData.generatedAt} · Operator: {zReportData.operator}
                    </div>
                  </div>

                  {/* Summary Totals Table */}
                  <div className="space-y-1.5 text-[11px]">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Vouchers Verified &amp; Settled:</span>
                      <strong className="text-slate-900 dark:text-white">{zReportData.redeemedCount}</strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Gross Redeemed Face Value:</span>
                      <strong className="text-slate-900 dark:text-white">{gov.currency} {zReportData.grossSales.toLocaleString()}</strong>
                    </div>
                    <div className="flex justify-between text-amber-600 dark:text-amber-400">
                      <span>CivicDuty Platform Fee (2%):</span>
                      <span>-{gov.currency} {zReportData.platformFee.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between border-t border-dashed border-slate-300 dark:border-slate-700 pt-1.5 text-xs font-black text-emerald-600 dark:text-emerald-400">
                      <span>Net Escrow Disbursement (98%):</span>
                      <span>{gov.currency} {zReportData.netEscrow.toLocaleString()}</span>
                    </div>
                  </div>

                  <div className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/25 text-[10px] space-y-0.5">
                    <div className="font-bold text-emerald-700 dark:text-emerald-400 flex items-center gap-1">
                      <CheckCircle2 size={12} />
                      <span>Settlement Status: AUTOMATIC ESCROW RELEASED</span>
                    </div>
                    <div className="text-slate-500 leading-snug break-words">
                      Credited To: {zReportData.settlementDestination}
                    </div>
                  </div>
                </div>

                {/* Itemized Shift Transactions */}
                <div className="space-y-1.5 text-xs font-mono">
                  <span className="text-[10px] uppercase font-bold text-slate-500 block">Itemized Vouchers Ledger</span>
                  <div className="space-y-1 max-h-40 overflow-y-auto">
                    {(zReportData.transactions || []).map((t: any, i: number) => (
                      <div key={i} className="flex flex-wrap justify-between gap-2 text-[11px] py-1 border-b border-[#e3e6ea] dark:border-[#262b36]">
                        <span className="text-slate-700 dark:text-slate-300 leading-snug break-words min-w-0 flex-1">
                          <strong>{t.code}</strong> · {t.desc}
                        </span>
                        <span className="text-emerald-600 font-bold shrink-0">
                          {gov.currency} {t.amount.toLocaleString()}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="px-5 py-3 border-t border-[#e3e6ea] dark:border-[#262b36] flex items-center justify-between bg-[#f8f9fa] dark:bg-[#0e1116]">
                <span className="text-[10px] font-mono text-slate-400">
                  Cryptographically sealed with SHA-256
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowZReportModal(false)}
                    className="px-3 py-1.5 rounded-xl border border-[#e3e6ea] dark:border-[#262b36] text-xs font-mono cursor-pointer"
                  >
                    Close
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      window.print();
                    }}
                    className="px-4 py-1.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-950 text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer shadow-xs"
                  >
                    <Printer size={13} />
                    <span>Print Z-Report</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ================================================================= */}
        {/* MODAL 2: COUNTERTOP QR PLACARD KIT MODAL */}
        {/* ================================================================= */}
        {showPlacardModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xs animate-fade-in">
            <div className="w-full max-w-lg bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] rounded-2xl shadow-2xl overflow-hidden text-slate-900 dark:text-slate-100 flex flex-col max-h-[90vh]">
              {/* Header */}
              <div className="px-5 py-4 border-b border-[#e3e6ea] dark:border-[#262b36] flex items-center justify-between bg-[#f8f9fa] dark:bg-[#0e1116]">
                <div className="flex items-center gap-2">
                  <QrCode size={18} className="text-emerald-600" />
                  <div>
                    <h3 className="text-sm font-bold text-slate-950 dark:text-white">
                      Printable Counter QR Sign
                    </h3>
                    <span className="text-[10px] font-mono text-slate-400">
                      Ready to Print (A4 / Counter Tent Stand)
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowPlacardModal(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>

              {/* Printable Standee Preview */}
              <div className="p-5 overflow-y-auto">
                <div className="p-6 rounded-2xl bg-gradient-to-b from-white via-slate-50 to-slate-100 dark:from-[#1a1f29] dark:via-[#161a22] dark:to-[#0e1116] border-2 border-emerald-500/40 text-center space-y-4 shadow-lg">
                  {/* Standee Crest */}
                  <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 border-2 border-emerald-500/30 flex items-center justify-center mx-auto text-emerald-600 dark:text-emerald-400 shadow-xs">
                    <DeptIcon dept={d} size={36} />
                  </div>

                  <div>
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 text-[10px] font-mono font-bold uppercase tracking-wider border border-emerald-500/30">
                      <ShieldCheck size={12} />
                      <span>Verified CivicDuty Provider Desk</span>
                    </div>
                    <h2 className="text-lg sm:text-xl font-black text-slate-950 dark:text-white mt-1.5">
                      {user.organization_name || d.name}
                    </h2>
                    <p className="text-xs text-slate-500 font-mono mt-0.5">
                      {d.location || `${countryPerks.countryName} Network`} · Guaranteed {d.sla || 48}hr Response SLA
                    </p>
                  </div>

                  {/* Big QR Code Box */}
                  <div className="p-5 rounded-2xl bg-white border border-slate-200 inline-block shadow-inner">
                    <img
                      src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=https://civicduty.site/wall/${d.id}?c=${activeCountry}`}
                      alt="CivicDuty Official Countertop QR Code"
                      className="w-40 h-40 mx-auto"
                    />
                    <div className="text-[10px] font-mono font-bold text-slate-800 mt-2">
                      SCAN TO OPEN OFFICIAL DESK
                    </div>
                  </div>

                  {/* 3 Clear Instructions */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-left text-[10.5px] pt-1">
                    <div className="p-2.5 rounded-xl bg-white/70 dark:bg-[#161a22]/70 border border-[#e3e6ea] dark:border-[#262b36] space-y-0.5">
                      <strong className="text-slate-900 dark:text-white block font-mono">1. Bulletins</strong>
                      <span className="text-slate-500">Read official term dates &amp; circulars.</span>
                    </div>
                    <div className="p-2.5 rounded-xl bg-white/70 dark:bg-[#161a22]/70 border border-[#e3e6ea] dark:border-[#262b36] space-y-0.5">
                      <strong className="text-slate-900 dark:text-white block font-mono">2. Vouchers</strong>
                      <span className="text-slate-500">Redeem loyalty perks at counter.</span>
                    </div>
                    <div className="p-2.5 rounded-xl bg-white/70 dark:bg-[#161a22]/70 border border-[#e3e6ea] dark:border-[#262b36] space-y-0.5">
                      <strong className="text-slate-900 dark:text-white block font-mono">3. Feedback</strong>
                      <span className="text-slate-500">Submit verified tickets &amp; reviews.</span>
                    </div>
                  </div>

                  {/* USSD Prompt */}
                  <div className="pt-2 border-t border-slate-200 dark:border-slate-800 text-[10.5px] font-mono text-slate-500">
                    No smartphone? Dial toll-free <strong className="text-emerald-600 dark:text-emerald-400 font-bold">*3030*{d.id}#</strong>
                  </div>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="px-5 py-3 border-t border-[#e3e6ea] dark:border-[#262b36] flex items-center justify-between bg-[#f8f9fa] dark:bg-[#0e1116]">
                <span className="text-[10px] font-mono text-slate-400">
                  Ready to print or laminate for front counter
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowPlacardModal(false)}
                    className="px-3 py-1.5 rounded-xl border border-[#e3e6ea] dark:border-[#262b36] text-xs font-mono cursor-pointer"
                  >
                    Close
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      window.print();
                    }}
                    className="px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer shadow-xs"
                  >
                    <Printer size={13} />
                    <span>Print Placard (A4 / Standee)</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // GOVERNMENT DESK VIEW (Ministers, Permanent Secretaries, CAOs, Parish Chiefs)
  // =========================================================================
  return (
    <div className="animate-fade-in pb-12 max-w-4xl mx-auto text-slate-900 dark:text-slate-100">
      {/* Header Docket */}
      <div className="px-3.5 sm:px-5 pt-4 pb-3.5 border-b border-[#e3e6ea] dark:border-[#262b36] bg-[#f8f9fa] dark:bg-[#0e1116]">
        <AccountabilityDocket
          leftLabel={user.real_title_short || d.name}
          leftSubLabel={user.scope_label || ''}
          centerVal={pendingCount}
          centerLabel="PENDING"
          rightLabel={`${resPct}% resolved`}
          rightSubLabel={`${d.sla || 48}HR TARGET`}
          high={resPct >= 70}
        />

        {/* Desk Profile, Team Roster & 5-Vault Perks Quick Strip */}
        {(() => {
          const isPrivateProvider = Boolean(
            user.entity_type === 'non_government_entity' ||
              user.dept?.startsWith('ent-') ||
              d.lane === 'consumer' ||
              (d.category &&
                [
                  'private_utility',
                  'telecom',
                  'banking',
                  'transport',
                  'hospitality',
                  'education_private',
                  'health_private',
                  'private_contractor',
                  'ngo',
                ].includes(d.category))
          );

          return (
            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 bg-white dark:bg-[#161a22] px-3.5 py-2.5 rounded-xl border border-[#e3e6ea] dark:border-[#262b36]">
              <div className="flex items-center gap-2 text-[10.5px] font-mono text-slate-600 dark:text-slate-300 flex-wrap">
                <span className="font-bold text-emerald-700 dark:text-emerald-400">
                  {user.organization_name || d.name}
                </span>
                <span>·</span>
                <span>{user.role_label || user.real_title_short || 'Executive Desk'}</span>
                <span>·</span>
                {isPrivateProvider ? (
                  <span className="text-slate-500">
                    Tier:{' '}
                    {user.scope === 'national'
                      ? 'National ($20/mo · Unlimited Seats)'
                      : user.scope === 'subcounty'
                      ? `${gov.tier2UnitLabel} ($5/mo · Unlimited Seats)`
                      : user.scope === 'parish'
                      ? `${gov.tier1UnitLabel} (Free · 2 Seats)`
                      : `${gov.tier3UnitLabel} ($10/mo · Unlimited Seats)`}
                  </span>
                ) : (
                  <span className="text-emerald-700 dark:text-emerald-400 font-semibold">
                    Official Government Office · Funded by Public Allocation
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1.5 flex-wrap">
                {isPrivateProvider && (
                  <>
                    <button
                      type="button"
                      onClick={() => go('entity_register')}
                      className="px-2.5 py-1 rounded-lg bg-[#f8f9fa] dark:bg-[#0e1116] hover:border-emerald-500 border border-[#e3e6ea] dark:border-[#262b36] text-[10px] font-mono font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1 cursor-pointer"
                    >
                      <Layers size={11} className="text-emerald-600 dark:text-emerald-400" />
                      <span>Edit Desk Profile &amp; Tier</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => go('entity_team')}
                      className="px-2.5 py-1 rounded-lg bg-[#f8f9fa] dark:bg-[#0e1116] hover:border-emerald-500 border border-[#e3e6ea] dark:border-[#262b36] text-[10px] font-mono font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1 cursor-pointer"
                    >
                      <Users size={11} className="text-emerald-600 dark:text-emerald-400" />
                      <span>Team &amp; Staff Roster (Unlimited)</span>
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => {
                    const next = govDeskSection === 'perks_vaults' ? 'inbox' : 'perks_vaults';
                    setGovDeskSection(next);
                    setActiveDeskSection(next);
                  }}
                  className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-mono font-bold flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Award size={11} />
                  <span>{govDeskSection === 'perks_vaults' ? '← Back to Inbox' : 'Perks & Rewards Vaults'}</span>
                </button>
              </div>
            </div>
          );
        })()}

        {/* Segmented Government Desk Workspace Switcher */}
        <div className="mt-3 flex items-center gap-1.5 p-1 rounded-xl bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36]">
          <button
            type="button"
            onClick={() => {
              setGovDeskSection('inbox');
              setActiveDeskSection('inbox');
            }}
            className={`flex-1 py-2 px-3 rounded-lg text-xs font-mono font-bold flex items-center justify-center gap-2 transition-colors whitespace-nowrap cursor-pointer ${
              govDeskSection === 'inbox'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <MessageSquare size={14} />
            <span>Citizen Inbox ({queue.length})</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setGovDeskSection('perks_vaults');
              setActiveDeskSection('perks_vaults');
            }}
            className={`flex-1 py-2 px-3 rounded-lg text-xs font-mono font-bold flex items-center justify-center gap-2 transition-colors whitespace-nowrap cursor-pointer ${
              govDeskSection === 'perks_vaults'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Award size={14} />
            <span>Perks &amp; Rewards Vaults</span>
          </button>
        </div>

        {govDeskSection === 'inbox' && (
          <>
        {/* Entity Civic Perks & Rewards Dispatch Console */}
        <div className="mt-3 bg-white dark:bg-[#161a22] p-3.5 rounded-xl border border-[#e3e6ea] dark:border-[#262b36] space-y-2.5">
          <div className="flex items-center justify-between border-b border-[#e3e6ea] dark:border-[#262b36] pb-2 flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                <Gift size={14} strokeWidth={1.75} />
              </div>
              <div>
                <h5 className="text-xs font-bold text-slate-900 dark:text-slate-100 font-mono uppercase tracking-wide flex items-center gap-1.5 flex-wrap">
                  <span>Citizen Rewards &amp; Monthly Top-3 Vault</span>
                  <span className="text-[8.5px] bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20 px-1.5 py-0.5 rounded font-bold uppercase">
                    Monthly Top-3 Split (33.3% Each)
                  </span>
                </h5>
                <p className="text-[9.5px] font-mono text-slate-500 dark:text-slate-400">
                  Parish, Private Provider, Contractor &amp; Scout Vaults rank citizens monthly and award the Top 3 evenly; Individual Vault tips peers instantly
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[10px] font-mono">
            {/* 1. Monthly Top-3 Jurisdiction Vault Dispatch */}
            <div className="bg-[#f8f9fa] dark:bg-[#0e1116] p-2.5 rounded-lg border border-emerald-500/30 space-y-1.5 flex flex-col justify-between">
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <strong className="text-emerald-700 dark:text-emerald-400 flex items-center gap-1">
                    <Award size={11} strokeWidth={1.75} />
                    <span>Monthly Top-3 Merit Rewards</span>
                  </strong>
                  <span className="text-[8.5px] bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 px-1.5 py-0.5 rounded font-semibold">Locked Merit</span>
                </div>
                <p className="text-slate-600 dark:text-slate-400 text-[9.5px] leading-snug">
                  Award the monthly Top 3 ranked citizens in your {gov.tier1UnitLabel}, Shop, Contract, or {isUg ? 'Boda Stage' : 'Scout Hub'} (strictly locked against cherry-picking).
                </p>
              </div>
              <button
                type="button"
                onClick={() => setGovDeskSection('perks_vaults')}
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-2 rounded-lg text-[10px] uppercase tracking-wider transition-colors flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Award size={12} />
                <span>Open Desk Perks &amp; Vaults</span>
              </button>
            </div>

            {/* 2. Digital Item Dispatch */}
            <div className="bg-[#f8f9fa] dark:bg-[#0e1116] p-2.5 rounded-lg border border-[#e3e6ea] dark:border-[#262b36] space-y-1.5 flex flex-col justify-between">
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <strong className="text-amber-700 dark:text-amber-400 flex items-center gap-1">
                    <Zap size={11} strokeWidth={1.75} />
                    <span>Digital Item Dispatch</span>
                    <span className="text-[9px] text-slate-700 dark:text-slate-300 bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] px-1.5 py-0.2 rounded font-bold">[{countryPerks.countryCode}]</span>
                  </strong>
                  <span className="text-[8.5px] bg-amber-500/10 text-amber-700 dark:text-amber-400 px-1.5 py-0.5 rounded font-semibold">Instant SMS</span>
                </div>
                <p className="text-slate-600 dark:text-slate-400 text-[9.5px] leading-snug">
                  Send {countryPerks.digitalPerks[0]?.name || 'Data Bundles'}, airtime credit, or utility discount vouchers to verified {countryPerks.countryName} citizen phone numbers.
                </p>
              </div>
              <button
                onClick={() => {
                  setDispatchSuccess(null);
                  setDispatchModal('digital');
                }}
                className="w-full bg-amber-500 hover:bg-amber-600 text-slate-950 font-semibold py-2 rounded-lg text-[10px] uppercase tracking-wider transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Zap size={12} />
                <span>1-Click Dispatch Digital Perks</span>
              </button>
            </div>

            {/* 3. Physical Prize HQ Collection Pass */}
            <div className="bg-[#f8f9fa] dark:bg-[#0e1116] p-2.5 rounded-lg border border-[#e3e6ea] dark:border-[#262b36] space-y-1.5 flex flex-col justify-between">
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <strong className="text-emerald-700 dark:text-emerald-400 font-mono flex items-center gap-1">
                    <MapPin size={11} strokeWidth={1.75} />
                    <span>Allocated HQ Pickup Pass</span>
                  </strong>
                  <span className="text-[8.5px] bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 px-1.5 py-0.5 rounded font-semibold">HQ Desk Pass</span>
                </div>
                <p className="text-slate-600 dark:text-slate-400 text-[9.5px] leading-snug">
                  Assign physical prize (Plaque / Solar Lantern) at <strong className="text-slate-800 dark:text-slate-200">{countryPerks.hqRoom}</strong>.
                </p>
              </div>
              <button
                onClick={() => {
                  setDispatchSuccess(null);
                  setDispatchModal('physical');
                }}
                className="w-full bg-slate-900 dark:bg-white text-white dark:text-slate-950 font-semibold py-2 rounded-lg text-[10px] uppercase tracking-wider transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <MapPin size={12} />
                <span>Issue HQ Pickup Pass</span>
              </button>
            </div>
          </div>
        </div>

        {/* Live Digital Baraza — Official Audio Town Hall Studio */}
        <div className="mt-3 p-3 rounded-xl bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="px-1.5 py-0.5 rounded bg-rose-600 text-white text-[8.5px] font-mono font-bold uppercase flex items-center gap-1 shrink-0">
                <Radio size={9} strokeWidth={2} />
                <span>DIGITAL BARAZA</span>
              </span>
              <span className="text-[10px] font-mono text-emerald-700 dark:text-emerald-400 font-semibold leading-snug break-words">
                {townHalls && townHalls.length > 0 ? `${townHalls[0].listeners_count} citizens tuned in` : 'Statutory Audio Town Hall'}
              </span>
            </div>
            <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 leading-snug break-words mt-0.5">
              {townHalls && townHalls.length > 0 ? townHalls[0].title : 'Convene a Live Audio Hearing with Citizens'}
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setHostBarazaModalOpen(true)}
              className="px-2.5 py-1.5 rounded-lg bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] hover:border-emerald-500 text-slate-800 dark:text-slate-200 text-[10px] font-mono font-semibold flex items-center gap-1 cursor-pointer"
            >
              <Plus size={11} strokeWidth={2} />
              <span>+ Host Baraza</span>
            </button>
            {townHalls && townHalls.length > 0 && (
              <button
                type="button"
                onClick={() => setActiveTownHall(townHalls[0])}
                className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-mono font-bold uppercase tracking-wider shrink-0 cursor-pointer"
              >
                Join Room
              </button>
            )}
          </div>
        </div>

        {/* 2-Stage Sovereign App Modification Request & National Node Head Clearinghouse */}
        <div className="mt-3 p-3 rounded-xl bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] space-y-2.5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20 text-[8.5px] font-mono font-bold uppercase">
                  {user.role === 'platform_admin' || user.hierarchy_level === 'tier5_perm_sec'
                    ? 'NATIONAL DESK APPROVAL QUEUE'
                    : 'REQUEST AN APP OR WORKFLOW CHANGE'}
                </span>
                <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400">
                  {user.role === 'platform_admin' || user.hierarchy_level === 'tier5_perm_sec'
                    ? `Direct Line to CivicDuty Support (${countryPerks.countryName})`
                    : `Sent to ${countryPerks.countryName} National Office (${gov.superadminTitle} · ${gov.superadminMinistryShort}) → CivicDuty`}
                </span>
              </div>
              <div className="text-xs font-semibold text-slate-900 dark:text-white mt-0.5">
                {user.role === 'platform_admin' || user.hierarchy_level === 'tier5_perm_sec'
                  ? 'Review Desk Change Requests & Approve Updates'
                  : 'Request Custom Desk Changes, Response Targets, or Form Fields'}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowModRequestForm(!showModRequestForm)}
              className="px-3 py-1.5 rounded-lg bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] hover:border-emerald-500 text-slate-800 dark:text-slate-200 text-[10px] font-mono font-semibold flex items-center gap-1 shrink-0 cursor-pointer"
            >
              <Plus size={11} />
              <span>{showModRequestForm ? 'Close Form' : '+ Request Desk Change'}</span>
            </button>
          </div>

          {showModRequestForm && (
            <div className="p-3 rounded-lg bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] space-y-2.5 animate-fade-in">
              <div className="text-[10.5px] font-mono text-slate-500 dark:text-slate-400">
                {user.role === 'platform_admin' || user.hierarchy_level === 'tier5_perm_sec'
                  ? 'As National Superadmin, your modification directive is transmitted directly to CivicDuty Operatives (CD-Ops).'
                  : `Your request will be sent to the ${countryPerks.countryName} National Node Head (${gov.superadminTitle} · ${gov.superadminMinistryShort}) for statutory review. Once approved by the National Superadmin, it is forwarded to CivicDuty Operatives (CD-Ops).`}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input
                  type="text"
                  value={modSubject}
                  onChange={(e) => setModSubject(e.target.value)}
                  placeholder="Modification title (e.g. Add Borehole Serial No. field)..."
                  className="sm:col-span-2 px-3 py-1.5 rounded-lg bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] text-xs text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
                />
                <SearchableSelect
                  ariaLabel="Modification Priority"
                  searchPlaceholder="Search priority level..."
                  value={modPriority}
                  onChange={(val) => setModPriority(val as any)}
                  triggerClassName="px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#161a22] font-mono"
                  options={[
                    { value: 'routine', label: 'Priority: Routine' },
                    { value: 'urgent', label: 'Priority: Urgent' },
                    { value: 'statutory_directive', label: 'Priority: Statutory' },
                  ]}
                />
              </div>
              <textarea
                rows={2}
                value={modBody}
                onChange={(e) => setModBody(e.target.value)}
                placeholder="Describe the exact workflow, SLA, or form modification required for your accounting desk..."
                className="w-full px-3 py-1.5 rounded-lg bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] text-xs text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
              />
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    if (!modSubject.trim() || !modBody.trim()) {
                      toast('Please enter both a subject and modification description.', 'amber');
                      return;
                    }
                    const isNationalSuperadmin =
                      user.role === 'platform_admin' || user.hierarchy_level === 'tier5_perm_sec';
                    addGovFeedbackMessage({
                      id: `MOD-${activeCountry}-${Date.now().toString().slice(-4)}`,
                      countryCode: activeCountry,
                      countryName: countryPerks.countryName,
                      timestamp: new Date().toISOString().replace('T', ' ').slice(0, 16),
                      senderMinistry: d.full || d.name,
                      senderTitle: user.real_title_short || user.role_label || 'Accounting Officer',
                      senderOfficer: user.name || 'Official Desk Officer',
                      subject: modSubject.trim(),
                      message: modBody.trim(),
                      priority: modPriority,
                      status: 'sent',
                      clearanceStage: isNationalSuperadmin
                        ? 'escalated_to_cd_ops'
                        : 'pending_national_superadmin',
                      nationalSuperadminTitle: `National Superadmin (${countryPerks.countryName} Node Head)`,
                      ...(isNationalSuperadmin
                        ? {
                            endorsedBySuperadmin: user.name || 'National Superadmin',
                            endorsedAt: new Date().toISOString().replace('T', ' ').slice(0, 16),
                          }
                        : {}),
                    });
                    setModSubject('');
                    setModBody('');
                    setShowModRequestForm(false);
                    toast(
                      isNationalSuperadmin
                        ? 'National Directive transmitted directly to CivicDuty Operatives (CD-Ops)!'
                        : `Modification request submitted to ${countryPerks.countryName} National Node Head for vetting!`,
                      'emerald'
                    );
                  }}
                  className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  <Send size={12} />
                  <span>
                    {user.role === 'platform_admin' || user.hierarchy_level === 'tier5_perm_sec'
                      ? 'Submit Directly to CivicDuty CD-Ops'
                      : `Submit to National Node Head (${gov.superadminTitle})`}
                  </span>
                </button>
              </div>
            </div>
          )}

          {/* National Superadmin Clearinghouse Queue (Visible to National Node Head / Superadmin) */}
          {(user.role === 'platform_admin' || user.hierarchy_level === 'tier5_perm_sec') &&
            (govFeedbackMessages || []).filter(
              (m) => m.countryCode === activeCountry && m.clearanceStage === 'pending_national_superadmin'
            ).length > 0 && (
              <div className="pt-2 border-t border-[#e3e6ea] dark:border-[#262b36] space-y-2">
                <div className="text-[10px] font-mono uppercase tracking-wider font-bold text-amber-600 dark:text-amber-400">
                  Pending Accounting Officer Modification Requests Awaiting Your Endorsement
                </div>
                {(govFeedbackMessages || [])
                  .filter(
                    (m) => m.countryCode === activeCountry && m.clearanceStage === 'pending_national_superadmin'
                  )
                  .map((req) => (
                    <div
                      key={req.id}
                      className="p-2.5 rounded-lg bg-[#f8f9fa] dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-slate-900 dark:text-white leading-snug break-words">
                          {req.subject}
                        </div>
                        <div className="text-[10px] font-mono text-slate-500 dark:text-slate-400 leading-snug break-words">
                          From: {req.senderOfficer} ({req.senderTitle} · {req.senderMinistry})
                        </div>
                        <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5 leading-snug break-words">
                          {req.message}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            rejectModificationBySuperadmin(
                              req.id,
                              user.name || 'National Superadmin',
                              'Rejected by National Node Head — covered by existing statutory template.'
                            )
                          }
                          className="px-2.5 py-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-400 text-[10px] font-mono font-semibold cursor-pointer"
                        >
                          Reject
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            endorseModificationForCdOps(
                              req.id,
                              user.name || `${gov.superadminTitle} (${gov.superadminMinistryShort})`,
                              'Vetted and endorsed by National Superadmin for CD-Ops deployment.'
                            )
                          }
                          className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-mono font-semibold cursor-pointer"
                        >
                          Approve &amp; Send to CD-Ops →
                        </button>
                      </div>
                    </div>
                  ))}
              </div>
            )}
        </div>

        {canInvite && (
          <div className="mt-3 bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] rounded-xl p-3.5 space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-amber-700 dark:text-amber-400 font-bold text-[11px] font-mono uppercase tracking-wider">
                <UserPlus size={14} />
                <span>
                  {user.role === 'platform_admin'
                    ? `${countryPerks.countryName} National Authority Desk`
                    : `${user.real_title_short || 'Node Executive'} (${countryPerks.countryName} Executive Desk)`}
                </span>
              </div>
              <span className="text-[9px] font-mono text-amber-800 dark:text-amber-300 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/25 font-semibold">
                1-Click Approval Queue
              </span>
            </div>
            <p className="text-[10.5px] text-slate-600 dark:text-slate-400 leading-snug">
              As <span className="text-slate-900 dark:text-white font-semibold">{user.real_title_short || 'Node Executive'}</span>, you hold official mandate to issue officer access codes and digitally sign monthly Citizen Champion Certificates of Civic Excellence.
            </p>

            {/* Auto-Certificate Engine Queue Card */}
            <div className="bg-[#f8f9fa] dark:bg-[#0e1116] p-3 rounded-lg border border-[#e3e6ea] dark:border-[#262b36] space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] flex items-center justify-center text-amber-600 dark:text-amber-400">
                    <Award size={14} strokeWidth={1.75} />
                  </div>
                  <div>
                    <h5 className="text-xs font-bold text-slate-900 dark:text-slate-100 font-mono uppercase">Monthly Civic Awards Approval Queue</h5>
                    <p className="text-[9.5px] font-mono text-slate-500 dark:text-slate-400">
                      {countryPerks.countryName} Jurisdictions · {countryPerks.sampleCitizens.length} Citizen Champions Pending Certificate Signing
                    </p>
                  </div>
                </div>
                <span className="text-[9px] font-mono text-amber-700 dark:text-amber-400 font-semibold bg-amber-500/10 px-2 py-0.5 rounded">
                  End of Month Cycle
                </span>
              </div>

              <div className="flex items-center justify-between text-[10px] font-mono bg-white dark:bg-[#161a22] p-2 rounded-lg border border-[#e3e6ea] dark:border-[#262b36]">
                <span className="text-slate-700 dark:text-slate-300">
                  Top Candidate: <strong>{countryPerks.sampleCitizens[0]?.name || 'Citizen Champion'}</strong> ({countryPerks.sampleCitizens[0]?.location || 'Ward'} - {countryPerks.sampleCitizens[0]?.points || 1240} pts)
                </span>
                <span className="text-emerald-600 dark:text-emerald-400 font-semibold">Auto-Drafted PDF Ready</span>
              </div>

              <div className="flex gap-2 pt-1">
                <button
                  onClick={() => {
                    logAudit(
                      'champion_certificates_signed',
                      `CERT-${countryPerks.countryCode}`,
                      `All ${countryPerks.countryName} Champion Certificates digitally signed and dispatched via PWA & SMS.`
                    );
                    toast(`All ${countryPerks.countryName} Champion Certificates digitally signed & dispatched via PWA & SMS!`, 'emerald');
                  }}
                  className="flex-1 bg-amber-500 hover:bg-amber-600 text-slate-950 font-semibold rounded-lg py-2 px-3 text-[10px] uppercase tracking-wider font-mono flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <UserPlus size={13} />
                  <span>1-Click Approve &amp; Digitally Sign All ({countryPerks.countryCode})</span>
                </button>
              </div>
            </div>

            <div className="flex gap-2 pt-1">
              <button
                onClick={() => go('gov_team')}
                className="flex-1 bg-[#f8f9fa] dark:bg-[#0e1116] hover:border-emerald-500 text-slate-800 dark:text-slate-200 font-semibold border border-[#e3e6ea] dark:border-[#262b36] rounded-lg py-2 px-3 text-[10px] uppercase tracking-wider font-mono flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <UserPlus size={13} />
                <span>{user.entity_type === 'non_government_entity' ? 'Invite Duty Staff' : 'Issue Officer Access Code'}</span>
              </button>
              <button
                onClick={() => go('gov_team')}
                className="border border-[#e3e6ea] dark:border-[#262b36] bg-[#f8f9fa] dark:bg-[#0e1116] hover:border-slate-400 text-slate-800 dark:text-slate-200 font-semibold rounded-lg py-2 px-3 text-[10px] uppercase tracking-wider font-mono flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <Users size={13} />
                <span>{user.entity_type === 'non_government_entity' ? `Staff & Roles (${myTeam.length})` : `Manage Team (${myTeam.length})`}</span>
              </button>
            </div>
          </div>
        )}

        {isRO && (
          <div className="mt-2.5 card p-2.5 flex items-center gap-2 border-slate-200 dark:border-slate-800">
            <span className="chip ch-ro">Read-Only</span>
            <p className="text-[9px] mono text-slate-500 dark:text-slate-400">Oversight desk · View and Export only.</p>
          </div>
        )}

        {overdueCount > 0 && (
          <div className="flex items-center gap-2 mt-3 bg-rose-500/10 border border-rose-500/30 rounded-xl p-3.5">
            <AlertTriangle className="text-rose-600 dark:text-rose-400 flex-shrink-0" size={18} />
            <div>
              <p className="text-[10px] mono text-rose-800 dark:text-rose-300 font-bold">
                {overdueCount} ticket{overdueCount > 1 ? 's' : ''} past response deadline — auto-escalated up chain
              </p>
              <p className="text-[9px] mono text-slate-600 dark:text-slate-400 mt-0.5">Each breach is logged. Respond immediately.</p>
            </div>
          </div>
        )}

        {corruptionCount > 0 && (
          <div className="flex items-center gap-2 mt-2 corrupt-banner">
            <Lock className="text-rose-600 dark:text-rose-400" size={14} />
            <p className="text-[10px] mono text-rose-800 dark:text-rose-300 ml-1">
              {corruptionCount} anti-corruption report{corruptionCount > 1 ? 's' : ''} — referred to {gov.ombudsman.shortName}
            </p>
          </div>
        )}

        {/* ACTIVE MINISTERIAL DIRECTIVES & TWO-WAY COMPLIANCE ACTIONS */}
        {ministerialDirectives && ministerialDirectives.length > 0 && (
          <div className="mt-3 p-3.5 rounded-xl bg-gradient-to-r from-purple-900/10 via-emerald-950/10 to-transparent border-2 border-purple-500/40 space-y-2.5">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2">
                <Scale className="w-4 h-4 text-purple-600 dark:text-purple-400 shrink-0" />
                <span className="text-xs font-bold text-slate-900 dark:text-white font-mono">
                  Active Ministerial Directives ({ministerialDirectives.filter((d) => d.status !== 'closed').length})
                </span>
              </div>
              <span className="text-[9.5px] font-mono px-2 py-0.5 rounded-full bg-purple-100 dark:bg-purple-950 text-purple-900 dark:text-purple-300 font-bold border border-purple-400">
                {gov.superadminMinistryShort} Statutory Oversight
              </span>
            </div>

            <div className="space-y-2">
              {ministerialDirectives
                .filter((d) => d.status !== 'closed')
                .slice(0, 2)
                .map((directive) => {
                  const reportsCount = directive.complianceReports?.length || 0;
                  return (
                    <div
                      key={directive.id}
                      className="p-2.5 rounded-lg bg-white dark:bg-[#161a22] border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                    >
                      <div className="space-y-0.5 min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="font-mono text-[10.5px] font-black text-purple-700 dark:text-purple-400">
                            {directive.directiveRef}
                          </span>
                          <span className="text-[9.5px] px-1.5 py-0.2 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-mono">
                            {directive.targetJurisdiction}
                          </span>
                          <span className="text-[9px] font-mono text-slate-500">
                            By {directive.ministerName}
                          </span>
                        </div>
                        <p className="text-xs font-semibold text-slate-900 dark:text-white leading-snug break-words">
                          {directive.subject}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {reportsCount > 0 && (
                          <span className="text-[9.5px] font-mono font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                            <ShieldCheck size={12} /> {reportsCount} Compliance Filed
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setComplianceModalDirective(directive);
                            setComplianceStatement('');
                            setComplianceStatus('in_progress');
                          }}
                          className="px-2.5 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-white font-mono font-bold text-[10.5px] flex items-center gap-1 transition-colors cursor-pointer"
                        >
                          <FileText size={12} />
                          <span>Submit Milestone Compliance Report</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
        )}
          </>
        )}
      </div>

      {govDeskSection === 'perks_vaults' ? (
        <div className="px-3.5 sm:px-5 pt-4 animate-fade-in">
          <InstitutionalVaultsDesk deskMode="government" defaultDeptId={user.dept} />
        </div>
      ) : (
        <>
      {/* Tabs Filter */}
      <div className="flex border-b border-slate-200 dark:border-slate-800/80 overflow-x-auto bg-slate-100 dark:bg-slate-950/80">
        {[
          ['all', 'All'],
          ['pending', 'Pending'],
          ['overdue', 'Overdue'],
          ['disputed', 'Disputed'],
          ['investigating', 'Active'],
          ['corruption', 'Corruption'],
          ['resolved', 'Resolved'],
        ].map(([t, l]) => {
          const active = govTab === t;
          const alarm =
            (t === 'overdue' && overdueCount > 0) ||
            (t === 'corruption' && corruptionCount > 0) ||
            (t === 'disputed' && disputedCount > 0);
          const cnt =
            t === 'overdue'
              ? overdueCount
              : t === 'corruption'
              ? corruptionCount
              : t === 'disputed'
              ? disputedCount
              : 0;
          return (
            <button
              key={t}
              onClick={() => setGovTab(t as any)}
              className={`flex-shrink-0 px-3.5 py-3 text-[9px] mono font-bold uppercase tracking-widest transition-colors whitespace-nowrap cursor-pointer ${
                active
                  ? alarm
                    ? 'text-rose-700 dark:text-rose-400 border-b-2 border-rose-500 font-black'
                    : 'text-teal-700 dark:text-teal-400 border-b-2 border-teal-600 dark:border-teal-400 bg-white dark:bg-transparent'
                  : alarm
                  ? 'text-rose-600 hover:text-rose-700 dark:text-rose-400 font-bold'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              {l}
              {cnt > 0 ? ` (${cnt})` : ''}
            </button>
          );
        })}
      </div>

      {/* Inbox Ticket List */}
      <div className="divide-y divide-slate-200 dark:divide-slate-800/80">
        {filtered.length === 0 ? (
          <div className="text-center py-20 text-xs mono text-slate-400 dark:text-slate-500">No tickets in this view.</div>
        ) : (
          filtered.map((p) => {
            const sla = slaStatus(p);
            const cat = catByID(p.category);
            const isCorrupt = p.category === 'corruption';

            return (
              <div key={p.id} className={`px-4 py-4 ${isCorrupt ? 'bg-rose-50 dark:bg-rose-950/10' : ''} hover:bg-slate-50 dark:hover:bg-slate-900/40 transition-colors`}>
                <div className="flex items-start justify-between gap-2 mb-2.5">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 mb-1.5 flex-wrap text-[8px] mono">
                      <span style={{ color: cat.color }}>{cat.label}</span>
                      {statusChip(p.gov_status || p.status)}
                      {isCorrupt && (
                        <span className="chip ch-corrupt flex items-center gap-0.5">
                          <Lock size={10} /> Corruption
                        </span>
                      )}
                      {p.escalated && (
                        <span className="chip ch-overdue flex items-center gap-0.5">
                          <AlertTriangle size={10} /> ESCALATED
                        </span>
                      )}
                      {(p.is_master_dossier || (p.compiled_count && p.compiled_count > 1)) && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-indigo-100 dark:bg-indigo-950 text-indigo-800 dark:text-indigo-300 border border-indigo-300 dark:border-indigo-700 font-black">
                          <Layers size={9} /> COMBINED REPORT ({p.compiled_count || (p.compiled_reports ? p.compiled_reports.length + 1 : 2)} REPORTS)
                        </span>
                      )}
                    </div>
                    <h4 className={`text-[14px] font-bold ${isCorrupt ? 'text-rose-900 dark:text-rose-200' : 'text-slate-900 dark:text-slate-100'} leading-snug`}>
                      {p.title}
                    </h4>
                    <div className="text-[9px] mono text-slate-500 dark:text-slate-400 mt-1">
                      {p.citizen_name} · {srcLabel(p.source)} · {p.citizen_rank} · {timeAgo(p.created_at)}
                    </div>
                    <div className="path-crumb mt-0.5">{pathStr(p.country, p.territory)}</div>
                    {p.media && p.media.length > 0 && (
                      <div className="text-[8px] mono text-teal-700 dark:text-teal-400 mt-1 flex items-center gap-1">
                        <Paperclip size={10} /> {p.media.length} evidence file{p.media.length > 1 ? 's' : ''} attached
                      </div>
                    )}

                    {p.citizen_dispute_status === 'disputed_with_counter_evidence' && (
                      <div className="p-2.5 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-300 dark:border-rose-800 text-rose-950 dark:text-rose-200 text-xs font-mono mt-2 space-y-1">
                        <div className="font-bold flex items-center gap-1.5 text-rose-700 dark:text-rose-400 uppercase tracking-wider text-[10px]">
                          <AlertTriangle size={12} />
                          <span>Community Disputed Resolution · Escalated</span>
                        </div>
                        <p className="text-[11px] leading-relaxed">
                          &ldquo;{p.dispute_evidence || 'Citizen submitted counter-evidence claiming resolution was defective or incomplete.'}&rdquo;
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="text-right flex-shrink-0" style={{ minWidth: '58px' }}>
                    <div className={`text-[9.5px] mono font-bold ${sla.overdue ? 'a-sla' : ''}`} style={{ color: sla.color }}>
                      {sla.fmt}
                    </div>
                    <div className="text-[7px] mono text-slate-400 dark:text-slate-500 mt-0.5">{sla.overdue ? 'OVERDUE' : 'remaining'}</div>
                  </div>
                </div>

                <div className="w-full h-0.5 bg-slate-200 dark:bg-slate-900 rounded-full overflow-hidden mb-3.5 border border-slate-300 dark:border-slate-800">
                  <div className="sla-fill" style={{ width: `${sla.pct}%`, background: sla.color }}></div>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      setActivePost(p);
                      go('post_detail');
                    }}
                    className="flex-1 py-2.5 rounded-xl text-xs mono font-bold bg-slate-100 hover:bg-slate-200 dark:bg-slate-900/80 text-slate-800 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white dark:hover:bg-slate-800 transition-colors border border-slate-300 dark:border-slate-800"
                  >
                    Inspect
                  </button>

                  {!isRO && p.status !== 'resolved' ? (
                    <>
                      <button
                        onClick={() => updatePostStatus(p.id, 'investigating')}
                        className="px-3.5 py-2.5 rounded-xl text-xs mono font-bold bg-slate-100 hover:bg-slate-200 dark:bg-slate-900/80 border border-slate-300 dark:border-slate-800 text-slate-700 dark:text-slate-400 hover:border-amber-500/40 hover:text-amber-800 dark:hover:text-amber-300 transition-colors"
                      >
                        Active
                      </button>
                      {queue.filter((other) => other.id !== p.id && other.status !== 'resolved').length > 0 && (
                        <button
                          onClick={() => {
                            if (mergeTargetId === p.id) {
                              setMergeTargetId(null);
                            } else {
                              setMergeTargetId(p.id);
                              const firstOther = queue.find((other) => other.id !== p.id && other.status !== 'resolved');
                              if (firstOther) setSelectedDupToMerge(firstOther.id);
                            }
                          }}
                          className="px-3 py-2.5 rounded-xl text-xs mono font-bold bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/60 border border-indigo-300 dark:border-indigo-800 text-indigo-800 dark:text-indigo-300 flex items-center gap-1 transition-colors"
                          title="Compile & merge duplicate citizen ticket into this Master Dossier"
                        >
                          <Layers size={12} />
                          <span className="hidden sm:inline">Combine</span>
                        </button>
                      )}
                      <button
                        onClick={() => {
                          setActivePost(p);
                          go('gov_reply');
                        }}
                        className={`flex-1 py-2.5 rounded-xl text-xs mono font-bold ${
                          isCorrupt
                            ? 'bg-rose-500/20 text-rose-800 dark:text-rose-300 border border-rose-500/40 hover:bg-rose-500/30'
                            : 'bg-teal-500/20 text-teal-800 dark:text-teal-300 border border-teal-500/40 hover:bg-teal-500/30'
                        } transition-colors`}
                      >
                        Respond
                      </button>
                    </>
                  ) : (
                    <div className={`flex-1 text-center text-[9px] mono ${isRO ? 'text-slate-400 dark:text-slate-500' : 'text-teal-700 dark:text-teal-400 font-bold'} flex items-center justify-center`}>
                      {isRO ? 'View Only' : 'Closed'}
                    </div>
                  )}
                </div>

                {mergeTargetId === p.id && (
                  <div className="mt-3 p-3 rounded-xl bg-indigo-50/90 dark:bg-indigo-950/40 border border-indigo-300 dark:border-indigo-800 space-y-2 animate-fade-in">
                    <div className="flex items-center justify-between text-[10px] font-mono font-black text-indigo-900 dark:text-indigo-200">
                      <span className="flex items-center gap-1.5">
                        <Layers size={11} strokeWidth={1.75} />
                        <span>Combine Duplicate Post Into Report #{p.id.slice(-6).toUpperCase()}</span>
                      </span>
                      <button onClick={() => setMergeTargetId(null)} className="text-slate-500 hover:text-slate-700">
                        <X size={13} />
                      </button>
                    </div>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <SearchableSelect
                        ariaLabel="Select Duplicate Report to Merge"
                        searchPlaceholder="Search duplicate report by ID, title, or author..."
                        placeholder="Select duplicate report..."
                        value={selectedDupToMerge}
                        onChange={setSelectedDupToMerge}
                        className="flex-1"
                        triggerClassName="bg-white dark:bg-slate-900 border-indigo-300 dark:border-indigo-700 rounded-lg p-2 font-bold"
                        options={queue
                          .filter((other) => other.id !== p.id && other.status !== 'resolved')
                          .map((other) => ({
                            value: other.id,
                            label: `#${other.id.slice(-6).toUpperCase()} — ${other.title}`,
                            sublabel: other.citizen_name,
                            keywords: `${other.id} ${other.title} ${other.citizen_name}`,
                          }))}
                      />
                      <button
                        onClick={() => {
                          if (!selectedDupToMerge) return;
                          mergeDuplicatePostsIntoDossier(p.id, [selectedDupToMerge]);
                          setMergeTargetId(null);
                        }}
                        className="px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-[10px] font-mono font-black shrink-0"
                      >
                        Combine Reports
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
        </>
      )}

      {/* Interactive Entity Perks & Rewards Dispatch Modal */}
      {dispatchModal !== 'none' && (
        <div className="fixed inset-0 bg-slate-950/70 dark:bg-slate-950/85 backdrop-blur-md z-50 flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-teal-500/40 rounded-2xl p-5 max-w-lg w-full space-y-4 shadow-2xl relative overflow-hidden text-slate-900 dark:text-slate-100 max-h-[90vh] overflow-y-auto">
            {/* Header */}
            <div className="flex items-start justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-teal-500/20 border border-teal-500/40 flex items-center justify-center text-teal-700 dark:text-teal-300 font-bold">
                  {dispatchModal === 'digital' ? <Zap size={18} /> : <MapPin size={18} />}
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 font-mono uppercase tracking-wide">
                    {dispatchModal === 'digital'
                      ? 'Dispatch Digital Civic Perk'
                      : 'Issue Allocated HQ Collection Pass'}
                  </h3>
                  <p className="text-[10px] mono text-slate-500 dark:text-slate-400">
                    {dispatchModal === 'digital'
                      ? 'Instant SMS & PWA Inbox delivery for active parish citizens'
                      : 'Generate official Headquarter Desk collection pass for physical awards'}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setDispatchModal('none')}
                className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-100 p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 transition-all"
              >
                <X size={16} />
              </button>
            </div>

            {/* Success State Receipt */}
            {dispatchSuccess ? (
              <div className="space-y-4 py-2">
                <div className="bg-emerald-500/10 border border-emerald-500/40 rounded-xl p-4 text-center space-y-2">
                  <div className="w-12 h-12 rounded-full bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/40 flex items-center justify-center mx-auto">
                    <CheckCircle2 size={24} />
                  </div>
                  <h4 className="text-xs font-bold text-emerald-800 dark:text-emerald-300 font-mono uppercase tracking-wider">
                    {dispatchSuccess.type === 'digital' ? 'Perk Dispatched Successfully!' : 'Collection Pass Issued!'}
                  </h4>
                  <p className="text-[11px] text-slate-800 dark:text-slate-200 font-mono">
                    Sent to: <strong>{dispatchSuccess.recipient}</strong>
                  </p>
                </div>

                <div className="bg-slate-50 dark:bg-slate-950 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2 font-mono text-[10.5px]">
                  <div className="flex justify-between items-center border-b border-slate-200 dark:border-slate-800 pb-2">
                    <span className="text-slate-500">Official Pass / Code:</span>
                    <strong className="text-amber-700 dark:text-amber-300 font-mono font-bold text-xs">{dispatchSuccess.code}</strong>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-500">Details:</span>
                    <span className="text-slate-800 dark:text-slate-200">{dispatchSuccess.details}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-500">Delivery Channel:</span>
                    <span className="text-teal-700 dark:text-teal-400 font-bold">PWA Inbox + SMS Alert</span>
                  </div>
                  <div className="flex justify-between items-center pt-1 border-t border-slate-200 dark:border-slate-800">
                    <span className="text-slate-500">Issued By:</span>
                    <span className="text-slate-700 dark:text-slate-300">{user.real_title_short || 'Entity Admin Desk'}</span>
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      navigator.clipboard?.writeText(dispatchSuccess.code);
                      toast(`Code ${dispatchSuccess.code} copied!`, 'emerald');
                    }}
                    className="flex-1 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold py-2 px-3 rounded-xl text-xs mono flex items-center justify-center gap-1.5 border border-slate-300 dark:border-slate-700"
                  >
                    <Copy size={14} />
                    <span>Copy Code</span>
                  </button>
                  <button
                    onClick={() => setDispatchModal('none')}
                    className="flex-1 bg-teal-600 dark:bg-teal-500 hover:bg-teal-500 dark:hover:bg-teal-400 text-white dark:text-slate-950 font-black py-2 px-3 rounded-xl text-xs mono uppercase tracking-wider"
                  >
                    Done & Close
                  </button>
                </div>
              </div>
            ) : (
              /* Interactive Dispatch Form */
              <div className="space-y-3 font-mono text-[11px]">
                {/* Citizen Selector */}
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-600 dark:text-slate-400 font-bold uppercase tracking-wider flex items-center gap-1">
                    <UserPlus size={12} className="text-teal-600 dark:text-teal-400" /> Target Citizen Champion
                  </label>
                  <SearchableSelect
                    ariaLabel="Target Citizen Champion"
                    searchPlaceholder="Search citizen by name, phone, or parish..."
                    allowCustom
                    value={recipient}
                    onChange={setRecipient}
                    triggerClassName="bg-slate-50 dark:bg-slate-950 border-slate-300 dark:border-slate-800 rounded-xl px-3 py-2 text-[11px]"
                    options={countryPerks.sampleCitizens.map((c) => ({
                      value: `${c.name} (${c.phone}) - ${c.location}`,
                      label: `${c.name} (${c.phone}) · ${c.location}`,
                      sublabel: `${c.points} pts`,
                      keywords: `${c.name} ${c.phone} ${c.location}`,
                    }))}
                  />
                </div>

                {dispatchModal === 'digital' ? (
                  /* Digital Perk Fields */
                  <>
                    <div className="space-y-1">
                      <label className="text-[10px] text-slate-600 dark:text-slate-400 font-bold uppercase tracking-wider flex items-center justify-between">
                        <span className="flex items-center gap-1">
                          <Gift size={12} className="text-amber-600 dark:text-amber-400" /> [{countryPerks.countryCode}] {countryPerks.countryName} Partner Perk Vouchers
                        </span>
                        <span className="text-[8.5px] text-teal-800 dark:text-teal-400 bg-teal-500/10 px-1.5 py-0.5 rounded border border-teal-500/30">
                          Model A CSR Pilot (0% Platform Fee)
                        </span>
                      </label>
                      <div className="grid grid-cols-2 gap-2">
                        {countryPerks.digitalPerks.map((p) => (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => {
                              setPerkType(p.id);
                              setPerkCode(p.code);
                            }}
                            className={`p-2.5 rounded-xl border text-left transition-all ${
                              perkType === p.id
                                ? 'border-amber-500 bg-amber-500/10 text-amber-900 dark:text-amber-300 font-bold'
                                : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-700'
                            }`}
                          >
                            <div className="text-[11px] flex items-center justify-between">
                              <span>{p.name}</span>
                              <span className="text-[7.5px] bg-amber-500/20 text-amber-800 dark:text-amber-300 px-1 rounded font-bold">{p.badge}</span>
                            </div>
                            <div className="text-[8.5px] opacity-80 mt-0.5">{p.subtext}</div>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] text-slate-600 dark:text-slate-400 font-bold uppercase tracking-wider">
                        Voucher / Voucher Code
                      </label>
                      <input
                        type="text"
                        value={perkCode}
                        onChange={(e) => setPerkCode(e.target.value)}
                        className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl px-3 py-2 text-amber-800 dark:text-amber-300 font-mono font-bold text-xs focus:outline-none focus:border-amber-500"
                      />
                    </div>
                  </>
                ) : (
                  /* Physical Prize HQ Pass Fields */
                  <>
                    <div className="space-y-1">
                      <label className="text-[10px] text-slate-600 dark:text-slate-400 font-bold uppercase tracking-wider flex items-center gap-1">
                        <Award size={12} className="text-teal-600 dark:text-teal-400" /> Award Item
                      </label>
                      <SearchableSelect
                        ariaLabel="Award Item"
                        searchPlaceholder="Search award item..."
                        allowCustom
                        value={prizeType}
                        onChange={setPrizeType}
                        triggerClassName="bg-slate-50 dark:bg-slate-950 border-slate-300 dark:border-slate-800 rounded-xl px-3 py-2 text-[11px]"
                        options={[
                          {
                            value: 'Parish Watchdog Honor Plaque & Solar Lantern',
                            label: 'Parish Watchdog Honor Plaque & Solar Lantern',
                          },
                          {
                            value: 'Executive Civic Excellence Duty Medal',
                            label: 'Executive Civic Excellence Duty Medal',
                          },
                          {
                            value: 'Solar Home Emergency Lighting System',
                            label: 'Solar Home Emergency Lighting System',
                          },
                        ]}
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] text-slate-600 dark:text-slate-400 font-bold uppercase tracking-wider">
                        Allocated HQ Collection Room
                      </label>
                      <input
                        type="text"
                        value={hqRoom}
                        onChange={(e) => setHqRoom(e.target.value)}
                        className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl px-3 py-2 text-slate-900 dark:text-slate-100 text-[11px] focus:outline-none focus:border-teal-500"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] text-slate-600 dark:text-slate-400 font-bold uppercase tracking-wider">
                        Assigned Desk Officer
                      </label>
                      <input
                        type="text"
                        value={officerName}
                        onChange={(e) => setOfficerName(e.target.value)}
                        className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl px-3 py-2 text-slate-900 dark:text-slate-100 text-[11px] focus:outline-none focus:border-teal-500"
                      />
                    </div>
                  </>
                )}

                {/* Submit Action */}
                <div className="pt-2">
                  <button
                    onClick={() => {
                      if (dispatchModal === 'digital') {
                        const selectedPerkObj = countryPerks.digitalPerks.find((pk) => pk.id === perkType) || countryPerks.digitalPerks[0];
                        const code = perkCode || selectedPerkObj?.code || `CIVIC-${activeCountry}-8841`;
                        const perkLabel = selectedPerkObj?.name || 'Digital Civic Perk';
                        logAudit('DISPATCH_DIGITAL_PERK', 'ENTITY-DESK', `Dispatched ${perkLabel} (${code}) to ${recipient}`);
                        toast(`Digital Perk dispatched to ${recipient.split(' ')[0]}!`, 'emerald');
                        setDispatchSuccess({
                          type: 'digital',
                          code,
                          recipient,
                          details: selectedPerkObj ? `${selectedPerkObj.name} (${selectedPerkObj.brand}) credited` : 'Civic digital perk credited',
                        });
                      } else {
                        const passCode = `PASS-${activeCountry}-${Math.floor(1000 + Math.random() * 9000)}`;
                        logAudit('ISSUE_HQ_PASS', 'ENTITY-DESK', `Issued HQ Pickup Pass ${passCode} for ${prizeType} to ${recipient}`);
                        toast(`HQ Pickup Pass ${passCode} generated and issued!`, 'emerald');
                        setDispatchSuccess({
                          type: 'physical',
                          code: passCode,
                          recipient,
                          details: `${prizeType} · Location: ${hqRoom}`,
                        });
                      }
                    }}
                    className="w-full bg-teal-600 dark:bg-teal-500 hover:bg-teal-500 dark:hover:bg-teal-400 text-white dark:text-slate-950 font-black py-2.5 rounded-xl text-xs mono uppercase tracking-wider flex items-center justify-center gap-2 shadow-md active:scale-[0.98] transition-all"
                  >
                    <Send size={14} />
                    <span>
                      {dispatchModal === 'digital'
                        ? '1-Click Dispatch Perk to Citizen'
                        : 'Generate & Issue HQ Collection Pass'}
                    </span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* MINISTERIAL DIRECTIVE COMPLIANCE MODAL */}
      {complianceModalDirective && (
        <div
          onClick={() => setComplianceModalDirective(null)}
          className="fixed inset-0 bg-black/80 z-[99999] flex items-center justify-center p-4 animate-fade-in"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-xl w-full bg-white dark:bg-[#161a22] border-2 border-purple-500/50 rounded-2xl overflow-hidden shadow-2xl p-5 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Scale className="text-purple-600 dark:text-purple-400" size={20} />
                <div>
                  <h3 className="text-sm font-black text-slate-900 dark:text-white font-mono">
                    Directive Progress Report
                  </h3>
                  <p className="text-[10px] font-mono text-purple-700 dark:text-purple-300 font-bold">
                    Directive Ref: {complianceModalDirective.directiveRef} · Issued by {complianceModalDirective.ministerName}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setComplianceModalDirective(null)}
                className="p-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-500 cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <div className="p-3 rounded-xl bg-purple-50 dark:bg-purple-950/30 border border-purple-500/20 text-xs space-y-1.5">
              <div className="font-bold text-slate-900 dark:text-white">
                {complianceModalDirective.subject}
              </div>
              <p className="text-slate-600 dark:text-slate-300 text-[11px] leading-relaxed">
                <strong>Executive Instructions:</strong> {complianceModalDirective.executiveInstructions}
              </p>
              <div className="text-[10px] font-mono text-slate-500 pt-1">
                Target: {complianceModalDirective.targetJurisdiction} ({complianceModalDirective.targetScope})
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-[10px] font-mono uppercase text-slate-500 dark:text-slate-400 font-bold block mb-1">
                  Compliance Status Determination
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {[
                    { id: 'in_progress', label: 'In Progress (Active Work)' },
                    { id: 'compliant', label: 'Full Remedial Compliance' },
                    { id: 'escalated_to_igg', label: `Escalate to ${gov.ombudsman.shortName} Subpoena` },
                  ].map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setComplianceStatus(s.id as any)}
                      className={`p-2 rounded-lg text-left text-xs font-mono font-bold border transition-colors cursor-pointer ${
                        complianceStatus === s.id
                          ? 'border-purple-500 bg-purple-500/15 text-purple-950 dark:text-purple-200'
                          : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0e1116] text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-[10px] font-mono uppercase text-slate-500 dark:text-slate-400 font-bold block mb-1">
                  Official Compliance Statement / Remedial Actions Taken
                </label>
                <textarea
                  rows={4}
                  value={complianceStatement}
                  onChange={(e) => setComplianceStatement(e.target.value)}
                  placeholder="Detail the administrative actions executed, field inspections completed, funds frozen, or contractors dispatched in accordance with this ministerial directive..."
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white font-mono focus:outline-none focus:border-purple-500 leading-relaxed"
                />
              </div>

              <div className="p-2.5 rounded-lg bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-500/30 flex items-center gap-2 text-[10px] font-mono text-emerald-800 dark:text-emerald-300">
                <ShieldCheck size={14} className="shrink-0 text-emerald-600" />
                <span>
                  Submission is cryptographically signed with a SHA-256 seal and archived in the Permanent Ministerial Oversight Ledger.
                </span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setComplianceModalDirective(null)}
                className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-mono font-bold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={!complianceStatement.trim() || complianceSubmitting}
                onClick={() => {
                  if (!complianceStatement.trim()) return;
                  setComplianceSubmitting(true);
                  submitDirectiveCompliance(
                    complianceModalDirective.id,
                    complianceStatement.trim(),
                    complianceStatus
                  );
                  setComplianceSubmitting(false);
                  setComplianceModalDirective(null);
                }}
                className={`px-4 py-2 rounded-xl font-mono font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer ${
                  complianceStatement.trim() && !complianceSubmitting
                    ? 'bg-purple-600 hover:bg-purple-500 text-white shadow-md'
                    : 'bg-slate-300 dark:bg-slate-800 text-slate-500 cursor-not-allowed'
                }`}
              >
                <CheckCircle2 size={14} />
                <span>Sign &amp; File Milestone Compliance Report</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
