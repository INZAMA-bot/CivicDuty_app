import { CountryCode, Department, Post, TicketCategory } from '../types';
import { DEPARTMENTS, TERRITORY, COUNTRIES } from '../data/countries';
import { getCountryGovernanceSchema } from '../data/countryGovernance';
import { getMinistriesForCountry } from '../data/countryMinistries';
export { escalationFor } from '../data/tiers';

export const CATEGORIES: { id: TicketCategory; label: string; color: string; special?: boolean }[] = [
  { id: 'corruption', label: 'Corruption / Misuse of Public Funds', color: '#ef4444', special: true },
  { id: 'pothole', label: 'Road / Pothole', color: '#f59e0b' },
  { id: 'water', label: 'Water / Sewage', color: '#60a5fa' },
  { id: 'power', label: 'Power / Electric', color: '#fbbf24' },
  { id: 'health', label: 'Health / Clinic / Hospital', color: '#34d399' },
  { id: 'education', label: 'Education / School / University', color: '#10b981' },
  { id: 'hospitality', label: 'Hospitality / Restaurant / Food Safety', color: '#f97316' },
  { id: 'finance', label: 'Finance / Bank / SACCO', color: '#fda4af' },
  { id: 'transport', label: 'Transport / Bus / Taxi / Boda', color: '#06b6d4' },
  { id: 'housing', label: 'Housing / Plaza / Market / Landlord', color: '#8b5cf6' },
  { id: 'telecom', label: 'Telecom / Data / Fiber', color: '#67e8f9' },
  { id: 'waste', label: 'Waste / Sanitation', color: '#a78bfa' },
  { id: 'police', label: 'Police / Security', color: '#f87171' },
  { id: 'praise', label: 'Praise & Commendation', color: '#6ee7b7' },
  { id: 'other', label: 'Other Service Provider', color: '#71717a' },
];

export const CIVIC_RANKS = [
  { name: 'Observer', min: 0, next: 200, desc: 'New to the platform' },
  { name: 'Reporter', min: 200, next: 800, desc: 'Filing consistent reports' },
  { name: 'Advocate', min: 800, next: 2000, desc: 'Driving real responses' },
  { name: 'Watchdog', min: 2000, next: 5000, desc: 'Holding institutions accountable' },
  { name: 'Sentinel', min: 5000, next: null, desc: 'Pillar of civic accountability' },
];

export function getRank(xp: number) {
  return [...CIVIC_RANKS].reverse().find((r) => xp >= r.min) || CIVIC_RANKS[0];
}

export function getRankPct(xp: number) {
  const r = getRank(xp);
  if (!r.next) return 100;
  return Math.round(((xp - r.min) / (r.next - r.min)) * 100);
}

export function catByID(id: TicketCategory) {
  return CATEGORIES.find((c) => c.id === id) || { label: 'Other', color: '#71717a' };
}

export function allDepts(c: CountryCode): Department[] {
  if (DEPARTMENTS[c]) {
    return [
      ...(DEPARTMENTS[c].civic || []).map((d) => ({ ...d, country: d.country || c, lane: 'civic' as const })),
      ...(DEPARTMENTS[c].consumer || []).map((d) => ({ ...d, country: d.country || c, lane: 'consumer' as const })),
    ];
  }
  const info = COUNTRIES[c];
  const name = info?.name || c;
  const lc = c.toLowerCase();
  return [
    { id: `${lc}_gov`, country: c, name: `${name} Public Works`, full: `${name} Ministry of Infrastructure & Public Works`, sla: 48, lane: 'civic', icon: 'Landmark', category: 'government', ministry: 'Ministry of Works & Transport', sector: 'Highways & Municipal Infrastructure', trustScore: 88, verified: true, qualityAudit: 'National Audit Verified', location: `${name} Capital Hub` },
    { id: `${lc}_local_gov`, country: c, name: `${name} Local Gov`, full: `${name} Ministry of Local Government & Municipalities`, sla: 48, lane: 'civic', icon: 'Landmark', category: 'government', ministry: 'Ministry of Local Government', sector: 'Decentralized Municipal Councils', trustScore: 91, verified: true, qualityAudit: 'Statutory Decentralization Desk', location: `${name} National Secretariat` },
    { id: `${lc}_water`, country: c, name: `${name} Water Authority`, full: `${name} National Water & Sewerage Utility`, sla: 48, lane: 'civic', icon: 'Droplets', category: 'utility', ministry: 'Ministry of Water & Environment', sector: 'Piped Water & Sanitation', trustScore: 89, verified: true, qualityAudit: 'ISO 9001 Utility Standard', location: `${name} Metropolitan Grid` },
    { id: `${lc}_power`, country: c, name: `${name} Electric Utility`, full: `${name} National Power Grid & Distribution`, sla: 24, lane: 'civic', icon: 'Zap', category: 'utility', ministry: 'Ministry of Energy', sector: 'National Electricity Grid', trustScore: 85, verified: true, qualityAudit: 'National Energy Regulator', location: `${name} Grid Control` },
    { id: `${lc}_police`, country: c, name: `${name} Police Command`, full: `${name} National Police & Public Security`, sla: 24, lane: 'civic', icon: 'Scale', category: 'government', ministry: 'Ministry of Interior', sector: 'Law Enforcement & Public Safety', trustScore: 82, verified: true, qualityAudit: 'Internal Affairs Audited', location: `${name} Command HQ` },
    { id: `${lc}_ombudsman`, country: c, name: `${name} Anti-Corruption`, full: `${name} Office of the Ombudsman & Inspector General`, sla: 72, lane: 'civic', icon: 'ShieldCheck', category: 'government', ministry: 'Supreme Audit & Integrity', sector: 'Whistleblower & Anti-Corruption', trustScore: 95, verified: true, qualityAudit: 'Statutory Whistleblower Desk', location: `${name} Integrity House` },
    { id: `${lc}_health`, country: c, name: `${name} Medical Center`, full: `${name} Private & Referral Medical Hospital`, sla: 24, lane: 'consumer', icon: 'Hospital', category: 'health', sector: 'Emergency & Clinical Care', trustScore: 91, verified: true, qualityAudit: 'Medical Council Accredited', location: `${name} Central Medical District` },
    { id: `${lc}_univ`, country: c, name: `Univ. of ${name}`, full: `National University & Colleges of ${name} (Student Care)`, sla: 48, lane: 'consumer', icon: 'GraduationCap', category: 'education', sector: 'Higher Education & Research', trustScore: 93, verified: true, qualityAudit: 'Higher Education Council', location: `${name} University Precinct` },
    { id: `${lc}_dining`, country: c, name: `${name} Hospitality & Cafés`, full: `${name} Culinary Group, Restaurants & Coffee Houses`, sla: 24, lane: 'consumer', icon: 'utensils', category: 'hospitality', sector: 'Dining & Food Safety', trustScore: 94, verified: true, qualityAudit: 'Food Hygiene Grade A', location: `${name} Commercial Center` },
    { id: `${lc}_telecom`, country: c, name: `${name} Telecom & Fiber`, full: `${name} National Broadband & Mobile Communications`, sla: 48, lane: 'consumer', icon: 'Radio', category: 'telecom', sector: '5G Mobile, Fiber & Digital Payments', trustScore: 91, verified: true, qualityAudit: 'Communications Commission Licensed', location: `Nationwide Coverage` },
    { id: `${lc}_bank`, country: c, name: `${name} Commercial Bank`, full: `National Commercial Bank of ${name} (Retail & Digital)`, sla: 48, lane: 'consumer', icon: 'Landmark', category: 'finance', sector: 'Commercial & Retail Banking', trustScore: 94, verified: true, qualityAudit: 'Central Bank Regulated', location: `${name} Financial District` },
    { id: `${lc}_transit`, country: c, name: `${name} Metro Transit`, full: `${name} Metropolitan Bus & Commuter Fleet`, sla: 24, lane: 'consumer', icon: 'Bus', category: 'transport', sector: 'Public Commuter Transit', trustScore: 86, verified: true, qualityAudit: 'Transport Safety Board', location: `${name} Central Terminal` },
    { id: `${lc}_retail`, country: c, name: `${name} Central Mall & Market`, full: `${name} Retail Plaza, Pharmacy & Supermarket Tenants`, sla: 48, lane: 'consumer', icon: 'store', category: 'housing', sector: 'Retail, Markets & Plazas', trustScore: 90, verified: true, qualityAudit: 'Verified Merchant Association', location: `${name} Downtown Plaza` },
    { id: `${lc}_cso`, country: c, name: `Consumer Watch ${name}`, full: `${name} Consumer Protection & Service Quality Alliance`, sla: 48, lane: 'consumer', icon: 'Users', category: 'cso', sector: 'Consumer Rights & Watchdog', trustScore: 96, verified: true, qualityAudit: 'Registered Consumer Alliance', location: `${name} Civic Center` },
  ];
}

export function getDept(country: CountryCode, id: string): Department {
  const all = allDepts(country);
  return all.find((d) => d.id === id) || { id, country, name: id, full: id, sla: 48, lane: 'civic', icon: 'Landmark' };
}

export function srcLabel(s: string) {
  return s === 'sms' ? 'SMS' : s === 'ussd' ? 'USSD' : 'Web';
}

export function timeAgo(iso: string) {
  const s = (Date.now() - new Date(iso).getTime()) / 1000;
  if (isNaN(s) || s < 60) return 'just now';
  if (s < 3600) return `${Math.round(s / 60)}m ago`;
  if (s < 86400) return `${Math.round(s / 3600)}h ago`;
  return `${Math.round(s / 86400)}d ago`;
}

export function fmtSLA(hrs: number) {
  if (hrs <= 0) return '0m';
  const h = Math.floor(Math.abs(hrs));
  const m = Math.round((Math.abs(hrs) - h) * 60);
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

export function slaStatus(post: Post) {
  const d = getDept(post.country, post.dept);
  const hrs = (Date.now() - new Date(post.created_at).getTime()) / 3600000;
  const rem = d.sla - hrs;
  if (post.status === 'resolved') return { label: 'Closed', color: '#10b981', pct: 100, overdue: false, fmt: 'Closed' };
  if (rem <= 0 || post.escalated || post.status === 'overdue')
    return { label: 'Overdue', color: '#ef4444', pct: 100, overdue: true, fmt: `${fmtSLA(Math.abs(rem))} past deadline` };
  if (rem <= 6)
    return {
      label: `${fmtSLA(rem)}`,
      color: '#ef4444',
      pct: Math.min(99, Math.round((hrs / d.sla) * 100)),
      overdue: false,
      urgent: true,
      fmt: `${fmtSLA(rem)} left`,
    };
  return { label: `${fmtSLA(rem)}`, color: '#f59e0b', pct: Math.round((hrs / d.sla) * 100), overdue: false, fmt: `${fmtSLA(rem)} left` };
}

export function pathStr(country: CountryCode, t: { district?: string; subcounty?: string; parish?: string; ward?: string; village?: string }) {
  if (!t || !TERRITORY[country]) return '';
  const parts: string[] = [];
  if (COUNTRIES[country]) parts.push(COUNTRIES[country].name);
  const dist = TERRITORY[country]?.find((x) => x.id === t.district || x.name === t.district);
  if (dist) parts.push(dist.name);
  const sc = dist?.children?.find((x) => x.id === (t.ward || t.subcounty) || x.name === (t.ward || t.subcounty));
  if (sc) parts.push(sc.name);
  const parish = sc?.children?.find((x) => x.id === t.parish || x.name === t.parish);
  if (parish) parts.push(parish.name);
  if (t.village) parts.push(t.village);
  return parts.join(' › ');
}

function toTitleCase(str: string): string {
  if (!str) return '';
  return str
    .split(' ')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

export function getPostGrassroots(country: CountryCode, p: Post) {
  const gov = getCountryGovernanceSchema(country);
  const t = p.territory;
  const dist = TERRITORY[country]?.find((x) => x.id === t?.district || x.name === t?.district);
  const rawDistrict = dist?.name || t?.district || (country === 'UG' ? 'Kampala' : gov.sampleJurisdictions[0] || gov.countryName);
  const isCityNode = /\bcity\b/i.test(rawDistrict);
  const cleanDistrict = toTitleCase(rawDistrict.replace(/district$/i, '').trim());
  const districtName = country === 'UG'
    ? (cleanDistrict ? (isCityNode ? cleanDistrict : `${cleanDistrict} District`) : 'National District')
    : (rawDistrict.toLowerCase().includes(gov.grassrootsUnits.tier3Suffix.toLowerCase()) || isCityNode
        ? toTitleCase(rawDistrict)
        : cleanDistrict ? `${cleanDistrict} (${gov.grassrootsUnits.tier3Suffix})` : `${gov.countryName}`);

  const sc = dist?.children?.find((x) => x.id === (t?.ward || t?.subcounty) || x.name === (t?.ward || t?.subcounty));
  const rawWard = p.ward || t?.ward || sc?.name || t?.subcounty || '';

  let subcountyName: string;
  if (country === 'UG') {
    const cleanSubcounty = toTitleCase(
      rawWard
        .replace(/Division$/i, 'Subcounty')
        .replace(/Sub-County$/i, 'Subcounty')
        .replace(/Ward$/i, 'Subcounty')
        .trim()
    );
    subcountyName = cleanSubcounty
      ? (cleanSubcounty.toLowerCase().includes('subcounty') ? cleanSubcounty : `${cleanSubcounty} Subcounty`)
      : 'Local Subcounty';
  } else {
    const cleaned = toTitleCase(rawWard.trim());
    subcountyName = cleaned || `Local ${gov.grassrootsUnits.tier2Suffix}`;
  }

  const parishNode = sc?.children?.find((x) => x.id === t?.parish || x.name === t?.parish);
  const rawParish = p.parish || parishNode?.name || t?.parish || '';
  let parishName: string;
  if (country === 'UG') {
    const cleanParish = toTitleCase(rawParish.replace(/parish$/i, '').trim());
    parishName = cleanParish ? `${cleanParish} Parish` : 'Local Parish';
  } else {
    const cleaned = toTitleCase(rawParish.trim());
    parishName = cleaned
      ? (cleaned.toLowerCase().includes(gov.grassrootsUnits.tier1Suffix.toLowerCase()) ? cleaned : `${cleaned} ${gov.grassrootsUnits.tier1Suffix}`)
      : `Local ${gov.grassrootsUnits.tier1Suffix}`;
  }

  const rawGrassroot = p.grassroot || p.village || p.cell || t?.village || t?.cell || t?.grassroot || '';
  const grassrootName = toTitleCase(rawGrassroot || `${gov.grassrootsUnits.villageLabel}`);

  const dateline = `${parishName} · ${subcountyName} · ${districtName}`;

  return {
    district: districtName,
    subcounty: subcountyName,
    ward: subcountyName, // backward compat
    parish: parishName,
    grassroot: grassrootName,
    dateline,
  };
}

const CODE_ALPHABET = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';

export function makeCode(prefix: string): string {
  const b = new Uint8Array(8);
  if (typeof window !== 'undefined' && window.crypto) {
    window.crypto.getRandomValues(b);
  } else {
    for (let i = 0; i < 8; i++) b[i] = Math.floor(Math.random() * 256);
  }
  let s = '';
  for (const x of b) s += CODE_ALPHABET[x % CODE_ALPHABET.length];
  return `${prefix}-${s}`;
}

/**
 * Strips decorative Unicode emojis while preserving standard text.
 * Ensures cached localStorage / Firestore records conform to the Google AI Studio monochrome vector icon standard.
 */
export function stripDecorativeEmojis(str?: string): string {
  if (!str) return '';
  return str
    .replace(
      /[\u{1F300}-\u{1F9FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\u{1F1E6}-\u{1F1FF}]\s*/gu,
      ''
    )
    .trim();
}

export function sanitizePostEmojis(p: Post): Post {
  return {
    ...p,
    demo_highlight: p.demo_highlight ? stripDecorativeEmojis(p.demo_highlight) : p.demo_highlight,
  };
}

export function csvEscape(v: any): string {
  const s = v === null || v === undefined ? '' : String(v);
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function copyToClipboard(text: string, label?: string, callback?: (msg: string) => void) {
  if (navigator.clipboard) {
    navigator.clipboard
      .writeText(text)
      .then(() => callback?.(`${label || 'Code'} copied`))
      .catch(() => callback?.(text));
  } else {
    callback?.(`${label || 'Code'} copied`);
  }
}

export interface PsMinistryInfo {
  isPs: boolean;
  isNationalSuperadmin: boolean;
  isMoLG: boolean;
  ministryId: string | null;
  ministryName: string | null;
  shortTitle: string | null;
  officerTitle: string | null;
  cabinetMinisterTitle?: string;
  stateMinisterTitles?: string[];
  mandateSummary?: string;
}

export function isMinisterSession(userOrLabels: any): boolean {
  if (!userOrLabels) return false;
  const rawCode = String(userOrLabels.code || userOrLabels.deskCode || userOrLabels.id || '').toUpperCase();
  const rawShort = String(userOrLabels.real_title_short || userOrLabels.shortTitle || '').toUpperCase();
  const rawRoleLabel = String(userOrLabels.role_label || userOrLabels.label || '').toUpperCase();
  const rawOfficer = String(userOrLabels.officer_name || '').toUpperCase();

  if (
    rawCode.startsWith('MIN-') ||
    rawCode.startsWith('STM-') ||
    rawCode.endsWith('-CABINET-MIN') ||
    rawCode.endsWith('-STATE-MIN')
  ) {
    return true;
  }

  // Permanent Secretaries (including PS OPM / Head of Public Service / Primature / SGF / OHCS / DPME / Cabinet Sec.) are accounting officers, never political ministers
  if (
    rawCode.startsWith('PS-') ||
    rawCode.startsWith('OHCS-') ||
    rawCode.startsWith('DG-') ||
    rawCode.startsWith('CAB-') ||
    rawCode.startsWith('DIR-OMB-') ||
    Boolean(userOrLabels.is_superadmin) ||
    rawShort.startsWith('PS ') ||
    rawShort.includes('SUPERADMIN') ||
    rawRoleLabel.includes('PERMANENT SECRETARY') ||
    rawRoleLabel.includes('PRINCIPAL SECRETARY') ||
    rawRoleLabel.includes('SECRETARY TO THE TREASURY') ||
    rawRoleLabel.includes('CABINET SECRETARY') ||
    rawRoleLabel.includes('HEAD OF THE PUBLIC SERVICE') ||
    rawRoleLabel.includes('HEAD OF THE CIVIL SERVICE') ||
    rawRoleLabel.includes('SECRETARY TO THE GOVERNMENT OF THE FEDERATION')
  ) {
    return false;
  }

  const combined = `${rawShort} ${rawRoleLabel} ${rawOfficer}`.replace(/OFFICE OF THE PRIME MINISTER/g, '');
  return (
    /\bMINISTER\b/.test(combined) &&
    (userOrLabels.role === 'read_only' ||
      /\b(CABINET|STATE|PRIME)\s+MINISTER\b|\bMINISTER\s+(OF|FOR|IN)\b|^MINISTER\b|\(RO\)/.test(combined))
  );
}

/**
 * Determines whether a user session belongs to a Permanent Secretary / Line Ministry executive,
 * distinguishing the National Government Superadmin (OPM in Uganda / Cabinet Superadmin globally)
 * from Domain & Sector Line Ministries (MoLG Local Gov, Works, Finance, Health, Water, Education, ICT, etc.)
 * across all 100+ countries.
 */
export function getPsMinistryInfo(user: any): PsMinistryInfo {
  if (!user || user.entity_type === 'non_government_entity' || user.is_civicduty_internal) {
    return { isPs: false, isNationalSuperadmin: false, isMoLG: false, ministryId: null, ministryName: null, shortTitle: null, officerTitle: null };
  }

  const countryCode = ((user.country || 'UG') as string).toUpperCase() as CountryCode;
  const isUganda = countryCode === 'UG';
  const gov = getCountryGovernanceSchema(countryCode);
  const countryMinistries = getMinistriesForCountry(countryCode);

  const rawTitle = (user.real_title_short || user.role_label || user.title || user.scope || '').toUpperCase();
  const rawDept = (user.dept || '').toLowerCase();
  const rawName = (user.name || user.officer_name || '').toUpperCase();
  const rawCode = (user.code || user.deskCode || user.id || '').toUpperCase();

  // Independent constitutional Ombudsmen / Anti-Corruption Watchdogs are never Line PSs
  if (
    rawCode.endsWith('-9999') ||
    rawCode.includes('IGG') ||
    rawCode.includes('OMBUDSMAN') ||
    rawCode.includes('EACC') ||
    rawCode.includes('CHRAJ') ||
    rawCode.includes('PCCB') ||
    rawCode.includes('PPSA') ||
    rawCode.includes('LOKPAL') ||
    rawCode.includes('LGSCO') ||
    rawCode.includes('OIG') ||
    rawDept === 'igg' ||
    rawDept.startsWith('ombudsman')
  ) {
    return { isPs: false, isNationalSuperadmin: false, isMoLG: false, ministryId: null, ministryName: null, shortTitle: null, officerTitle: null };
  }

  const isMinister = isMinisterSession(user);

  const isPs =
    isMinister ||
    Boolean(user.is_superadmin) ||
    user.hierarchy_level === 'tier5_perm_sec' ||
    user.escalation_rank === 5 ||
    rawTitle.includes('PS ') ||
    rawTitle.includes('PERMANENT SECRETARY') ||
    rawTitle.includes('PRINCIPAL SECRETARY') ||
    rawTitle.includes('SECRETARY TO THE TREASURY') ||
    rawTitle.includes('DIRECTOR-GENERAL') ||
    rawTitle.includes('SECRETARY —') ||
    rawTitle.includes('CHIEF DIRECTOR') ||
    rawTitle.includes('UNDERSECRETARY') ||
    rawTitle.includes('CABINET SECRETARY') ||
    rawTitle.includes('KATIBU MKUU') ||
    rawTitle.includes('HEAD OF PUBLIC SERVICE') ||
    rawTitle.includes('HEAD OF CIVIL SERVICE') ||
    rawCode.startsWith('PS-') ||
    rawCode.startsWith('OHCS-') ||
    rawCode.startsWith('DG-') ||
    rawCode.startsWith('CAB-SEC-') ||
    rawCode.startsWith('SEC-') ||
    rawCode.startsWith('DIR-OMB-') ||
    rawCode.includes('-PS-') ||
    rawCode.includes('-DG-') ||
    rawCode.includes('-CD-') ||
    rawCode.includes('-TECH-');

  if (!isPs) {
    return { isPs: false, isNationalSuperadmin: false, isMoLG: false, ministryId: null, ministryName: null, shortTitle: null, officerTitle: null };
  }

  const isLocalGovToken =
    rawDept === 'molg' ||
    rawDept === 'devolution_ke' ||
    rawDept === 'minaloc' ||
    rawDept === 'mlgdrd' ||
    rawDept === 'tamisemi' ||
    rawDept === 'cogta' ||
    rawDept === 'mhclg' ||
    rawDept === 'mopr_in' ||
    rawDept === 'bmi_de' ||
    rawDept === 'local_gov_us' ||
    rawDept === 'local_gov' ||
    rawCode.includes('MOLG') ||
    rawCode.includes('MINALOC') ||
    rawCode.includes('DEVOLUTION') ||
    rawCode.includes('PS-DEV-') ||
    rawCode.includes('TAMISEMI') ||
    rawCode.includes('MLGRD') ||
    rawCode.includes('MLGDRD') ||
    rawCode.includes('COGTA') ||
    rawCode.includes('MHCLG') ||
    rawCode.includes('DLUHC') ||
    rawCode.includes('MOPR') ||
    rawCode.includes('LOCALGOV') ||
    rawCode.includes('LOCAL_GOV') ||
    rawTitle.includes('LOCAL GOV') ||
    rawTitle.includes('DEVOLUTION') ||
    rawTitle.includes('MINALOC') ||
    rawTitle.includes('TAMISEMI') ||
    rawTitle.includes('MLGRD') ||
    rawTitle.includes('COGTA') ||
    rawTitle.includes('MHCLG') ||
    rawTitle.includes('PANCHAYATI RAJ') ||
    rawName.includes('KUMUMANYA');

  // Helper to match a sector ministry in the user's own country first
  const findCountryMinistry = (keywords: string[], sectorMatch?: string) =>
    countryMinistries.find((m) =>
      (sectorMatch && m.sector === sectorMatch) ||
      keywords.some((k) => m.title.toUpperCase().includes(k) || m.shortTitle.toUpperCase().includes(k) || m.id.toUpperCase().includes(k))
    );

  // 1. Strict Jurisdictional Isolation: Ministers (Cabinet & State) are political executives, NOT Superadmin.
  if (isMinister) {
    const isOpmMinister =
      rawTitle.includes('PRIME MINISTER') ||
      rawDept === 'opm' ||
      rawDept === 'primature_rw' ||
      rawCode.includes('OPM') ||
      rawCode.includes('PRIMATURE');
    const isLocalGovMinister = isLocalGovToken;
    const isWorksMinister = rawTitle.includes('WORKS') || rawTitle.includes('TRANSPORT') || rawTitle.includes('ROADS') || rawTitle.includes('INFRASTRUCTURE') || rawDept === 'mowt' || rawDept === 'works' || rawDept === 'mininfra' || rawCode.includes('MOWT') || rawCode.includes('WORKS');
    const isFinanceMinister = rawTitle.includes('FINANCE') || rawTitle.includes('TREASURY') || rawDept === 'mofped' || rawDept === 'minecofin' || rawCode.includes('MOFPED') || rawCode.includes('FINANCE');
    const isHealthMinister = rawTitle.includes('HEALTH') || rawDept === 'moh' || rawDept === 'moh_ug' || rawDept === 'moh_rw' || rawCode.includes('MOH');

    const matchedProfile = isOpmMinister
      ? findCountryMinistry(['PRIME MINISTER', 'OPM', 'PRIMATURE', 'CABINET'], 'GOVERNANCE')
      : isLocalGovMinister
      ? findCountryMinistry(['LOCAL GOV', 'MINALOC', 'DEVOLUTION', 'TAMISEMI', 'COGTA', 'MHCLG', 'PANCHAYATI'], undefined)
      : isWorksMinister
      ? findCountryMinistry(['WORKS', 'INFRASTRUCTURE', 'ROADS', 'TRANSPORT'], 'INFRASTRUCTURE')
      : isFinanceMinister
      ? findCountryMinistry(['FINANCE', 'TREASURY', 'MINECOFIN'], 'FISCAL')
      : isHealthMinister
      ? findCountryMinistry(['HEALTH'], 'HEALTH')
      : countryMinistries[0];

    const isTerritorialMinister = isOpmMinister || isLocalGovMinister;
    const minId =
      matchedProfile?.id ||
      (isLocalGovMinister ? gov.localGovMinistryId : isOpmMinister ? (isUganda ? 'PS-OPM' : `PS-${countryCode}-CABINET`) : `PS-${countryCode}-SECTOR`);
    const minName =
      matchedProfile?.title ||
      (isLocalGovMinister ? gov.localGovMinistry : isOpmMinister ? gov.superadminMinistry : `${gov.countryName} Line Ministry Portfolio`);
    const shortTitle =
      matchedProfile?.shortTitle ||
      (isLocalGovMinister ? gov.localGovMinistryShort : isOpmMinister ? gov.superadminMinistryShort : 'Ministry');

    return {
      isPs: true,
      isNationalSuperadmin: false,
      isMoLG: false,
      ministryId: minId,
      ministryName: minName,
      shortTitle,
      officerTitle: user.real_title_short || user.role_label || `Cabinet Minister (${gov.countryName})`,
      cabinetMinisterTitle: user.officer_name || (isTerritorialMinister ? gov.cabinetMinisterName : `Cabinet Minister — ${minName}`),
      stateMinisterTitles: isLocalGovMinister
        ? (isUganda ? ['Hon. Justine Nameere (Minister of State for Local Government)'] : [gov.stateMinisterName])
        : [],
      mandateSummary: `Apex Ministerial Political Leadership & Strategic Policy Oversight pursuant to ${gov.cabinetMandateCitation}.`,
    };
  }

  // 2. National Government Superadmin (OPM in Uganda / Sovereign Cross-MDA Apex Superadmin globally)
  const isUgandaLocalGovDomain =
    isUganda &&
    (rawDept === 'molg' ||
      rawCode === 'UG-MOLG-PS-011' ||
      rawCode === 'PS-MOLG-2026' ||
      rawCode === 'PS-MOLG-ROLLOUT' ||
      rawCode === 'PS-MOLG-01' ||
      rawCode.startsWith('PS-MOLG') ||
      rawName.includes('KUMUMANYA'));

  const isNationalGovSuperadmin = isUganda
    ? !isUgandaLocalGovDomain &&
      (rawDept === 'opm' ||
        rawCode === 'PS-OPM-2026' ||
        rawCode === 'PS-OPM-01' ||
        rawCode.startsWith('PS-OPM') ||
        rawName.includes('DUNSTAN BALABA') ||
        (user.role === 'platform_admin' && !rawTitle.includes('LOCAL GOV')))
    : !isLocalGovToken &&
      (Boolean(user.is_superadmin) ||
        user.role === 'platform_admin' ||
        rawDept === gov.superadminDeptId.toLowerCase() ||
        rawDept === 'op_ke' ||
        rawDept === 'primature_rw' ||
        rawDept === 'osgf' ||
        rawDept === 'ohcs_gh' ||
        rawDept === 'pmo_tz' ||
        rawDept === 'dpme_za' ||
        rawCode.includes('KE-OP') ||
        rawCode.includes('PRIMATURE') ||
        rawCode.includes('OSGF') ||
        rawCode.includes('OHCS') ||
        rawCode.includes('PMO-TZ') ||
        rawCode.includes('DPME') ||
        rawCode.includes('DIR-OMB') ||
        rawCode.includes('CABINET-GB') ||
        rawCode.includes('CAB-SEC-IN') ||
        rawCode.includes('KANZLERAMT') ||
        rawCode.includes(`PS-${countryCode}-CABINET`) ||
        rawCode.includes('SUPERADMIN'));

  if (isNationalGovSuperadmin) {
    const matchedApex = findCountryMinistry(['PRIME MINISTER', 'CABINET', 'PRIMATURE', 'HEAD OF PUBLIC SERVICE', 'FEDERATION', 'CIVIL SERVICE', 'DPME', 'OMB', 'KANZLERAMT'], 'GOVERNANCE');
    return {
      isPs: true,
      isNationalSuperadmin: true,
      isMoLG: false,
      ministryId: isUganda ? 'PS-OPM' : matchedApex?.id || `PS-${countryCode}-CABINET`,
      ministryName: isUganda ? 'Office of the Prime Minister (OPM)' : gov.superadminMinistry,
      shortTitle: isUganda ? 'OPM Superadmin' : gov.superadminMinistryShort,
      officerTitle: user.real_title_short || user.role_label || gov.superadminTitle,
      cabinetMinisterTitle: gov.cabinetMinisterName,
      stateMinisterTitles: isUganda
        ? ['Hon. Rose Akello (State Minister OPM)']
        : [gov.stateMinisterName],
      mandateSummary: isUganda
        ? `National Government Superadmin (Article 108A / Vote 003) — Cross-MDA monitoring across central ministries, national utilities (NWSC/UEDCL/UNRA), Local Governments (MoLG), and Baraza citizen M&E. Citizen ratings & IGG files remain immutable.`
        : `National Government Superadmin & Cross-MDA M&E Apex (${gov.superadminVoteLabel} · ${gov.fiscalAct}) — Monitors national ministries, statutory utilities, ${gov.localGovMinistryShort} sub-national authorities, and ${gov.civicForumName}. Citizen ratings & ${gov.ombudsman.shortName} files remain immutable.`,
    };
  }

  // 3. Domain & Sector Line Ministries matched against active country (includes Local Gov Domain across all nations)
  const sectorChecks: Array<{ match: boolean; sector: string; keywords: string[]; fallbackId: string; fallbackShort: string; fallbackName: string }> = [
    {
      match: isLocalGovToken,
      sector: 'GOVERNANCE',
      keywords: ['LOCAL GOV', 'MOLG', 'DEVOLUTION', 'MINALOC', 'TAMISEMI', 'MLGRD', 'MLGDRD', 'COGTA', 'MHCLG', 'PANCHAYATI', 'MUNICIPAL', 'BMI'],
      fallbackId: gov.localGovMinistryId,
      fallbackShort: isUganda ? 'MoLG (Local Gov)' : gov.localGovMinistryShort,
      fallbackName: gov.localGovMinistry,
    },
    {
      match: rawTitle.includes('WORKS') || rawTitle.includes('TRANSPORT') || rawTitle.includes('ROADS') || rawTitle.includes('INFRASTRUCTURE') || rawDept === 'works' || rawDept === 'mowt' || rawDept === 'mininfra' || rawCode.includes('WORKS'),
      sector: 'INFRASTRUCTURE',
      keywords: ['WORKS', 'INFRASTRUCTURE', 'ROADS', 'TRANSPORT'],
      fallbackId: isUganda ? 'PS-MOWT' : `PS-${countryCode}-WORKS`,
      fallbackShort: isUganda ? 'MoWT' : 'Infrastructure',
      fallbackName: `${gov.countryName} Ministry of Works & Infrastructure`,
    },
    {
      match: rawTitle.includes('FINANCE') || rawTitle.includes('TREASURY') || rawTitle.includes('MOFPED') || rawTitle.includes('MINECOFIN') || rawTitle.includes('ECONOMIC') || rawDept === 'mofped' || rawDept === 'finance' || rawDept === 'minecofin' || rawCode.includes('TREASURY') || rawCode.includes('FINANCE'),
      sector: 'FISCAL',
      keywords: ['FINANCE', 'TREASURY', 'MINECOFIN', 'MOFPED'],
      fallbackId: isUganda ? 'PS-MOFPED' : `PS-${countryCode}-FINANCE`,
      fallbackShort: isUganda ? 'MoFPED' : gov.treasuryMinistryShort,
      fallbackName: `${gov.countryName} ${gov.treasuryMinistryShort}`,
    },
    {
      match: rawTitle.includes('HEALTH') || rawTitle.includes('MEDICAL') || rawDept === 'health' || rawDept === 'moh',
      sector: 'HEALTH',
      keywords: ['HEALTH'],
      fallbackId: isUganda ? 'PS-MOH' : `PS-${countryCode}-HEALTH`,
      fallbackShort: isUganda ? 'MoH' : 'Health',
      fallbackName: `${gov.countryName} Ministry of Health`,
    },
    {
      match: rawTitle.includes('EDUCATION') || rawTitle.includes('SPORTS') || rawTitle.includes('SCHOOL') || rawDept === 'education' || rawDept === 'moes' || rawDept === 'mineduc',
      sector: 'EDUCATION',
      keywords: ['EDUCATION'],
      fallbackId: isUganda ? 'PS-MOES' : `PS-${countryCode}-EDUCATION`,
      fallbackShort: isUganda ? 'MoES' : 'Education',
      fallbackName: `${gov.countryName} Ministry of Education`,
    },
    {
      match: rawTitle.includes('WATER') || rawTitle.includes('ENVIRONMENT') || rawTitle.includes('SANITATION') || rawDept === 'water' || rawDept === 'mowe' || rawDept === 'nwsc',
      sector: 'WATER_ENVIRONMENT',
      keywords: ['WATER', 'ENVIRONMENT'],
      fallbackId: isUganda ? 'PS-MOWE' : `PS-${countryCode}-WATER`,
      fallbackShort: isUganda ? 'MoWE' : 'Water & Environment',
      fallbackName: `${gov.countryName} Ministry of Water & Environment`,
    },
    {
      match:
        rawTitle.includes('ICT') ||
        rawTitle.includes('DIGITAL') ||
        rawTitle.includes('COMMUNICATION') ||
        rawTitle.includes('NITA') ||
        rawTitle.includes('ICTA') ||
        rawTitle.includes('RISA') ||
        rawTitle.includes('NITDA') ||
        rawTitle.includes('SITA') ||
        rawTitle.includes('GDS') ||
        rawTitle.includes('NIC') ||
        rawCode.includes('-TECH-') ||
        rawDept === 'ict' ||
        rawDept === 'moict' ||
        rawDept === 'minict',
      sector: 'ICT_DIGITAL',
      keywords: ['ICT', 'DIGITAL', 'MINICT', 'NITA', 'TECH'],
      fallbackId: isUganda ? 'PS-MOICT' : `PS-${countryCode}-ICT`,
      fallbackShort: isUganda ? 'MoICT / NITA-U' : gov.techInfraAgency,
      fallbackName: isUganda ? 'Ministry of ICT & National Guidance' : `${gov.countryName} ${gov.techInfraAgency}`,
    },
    {
      match: rawTitle.includes('ENERGY') || rawTitle.includes('MINERAL') || rawTitle.includes('POWER') || rawTitle.includes('ELECTRIC') || rawDept === 'energy' || rawDept === 'memd',
      sector: 'ENERGY',
      keywords: ['ENERGY', 'POWER'],
      fallbackId: isUganda ? 'PS-MEMD' : `PS-${countryCode}-ENERGY`,
      fallbackShort: isUganda ? 'MEMD' : 'Energy',
      fallbackName: `${gov.countryName} Ministry of Energy & Power`,
    },
    {
      match: rawTitle.includes('AGRICULTURE') || rawTitle.includes('FISHERIES') || rawTitle.includes('LIVESTOCK') || rawDept === 'agriculture' || rawDept === 'maif' || rawDept === 'minagri',
      sector: 'AGRICULTURE',
      keywords: ['AGRICULTURE', 'MINAGRI', 'MAAIF'],
      fallbackId: isUganda ? 'PS-MAAIF' : `PS-${countryCode}-AGRI`,
      fallbackShort: isUganda ? 'MAAIF' : 'Agriculture',
      fallbackName: `${gov.countryName} Ministry of Agriculture & Rural Development`,
    },
  ];

  for (const sc of sectorChecks) {
    if (sc.match) {
      const profile =
        sc.sector === 'GOVERNANCE'
          ? countryMinistries.find(
              (m) =>
                !m.isSuperadmin &&
                (m.id === gov.localGovMinistryId ||
                  sc.keywords.some((k) => m.title.toUpperCase().includes(k) || m.shortTitle.toUpperCase().includes(k)))
            )
          : findCountryMinistry(sc.keywords, sc.sector);
      const minName = profile?.title || sc.fallbackName;
      const isLocalGovDomain = sc.sector === 'GOVERNANCE' && isLocalGovToken;
      return {
        isPs: true,
        isNationalSuperadmin: false,
        isMoLG: isLocalGovDomain,
        ministryId: profile?.id || sc.fallbackId,
        ministryName: minName,
        shortTitle: profile?.shortTitle || sc.fallbackShort,
        officerTitle: user.real_title_short || profile?.roleTitle || (isLocalGovDomain ? gov.localGovTitle : `PS ${sc.fallbackShort}`),
        cabinetMinisterTitle: isUganda && isLocalGovDomain
          ? 'Hon. Balaam Barugahara Ateenyi (Cabinet Minister of Local Government)'
          : `Cabinet Minister — ${minName}`,
        stateMinisterTitles: isUganda && isLocalGovDomain
          ? ['Hon. Justine Nameere (Minister of State for Local Government)']
          : [`Deputy / State Minister — ${profile?.shortTitle || sc.fallbackShort}`],
        mandateSummary:
          profile?.mandate ||
          (isLocalGovDomain
            ? `Local Government Domain Accounting Officer (${gov.localGovVoteLabel} · ${gov.localGovLawCitation}) — Supervises ${gov.tier3Plural}, ${gov.tier2Plural}, and ${gov.tier1Plural}.`
            : `Chief Accounting Officer & Administrative Head of ${minName} (${gov.fiscalAct}).`),
      };
    }
  }

  // Fallback for any other Sector Line Ministry PS across 100+ countries
  const derivedMinistryName = user.dept && user.dept.length > 3 ? user.dept : (user.real_title_short || user.role_label || `${gov.countryName} Sector Line Ministry`);
  return {
    isPs: true,
    isNationalSuperadmin: false,
    isMoLG: false,
    ministryId: `PS-${countryCode}-LINE-MINISTRY`,
    ministryName: derivedMinistryName,
    shortTitle: user.real_title_short || `${countryCode} Line PS`,
    officerTitle: user.real_title_short || user.role_label || 'Permanent Secretary',
    cabinetMinisterTitle: `Cabinet Minister — ${derivedMinistryName}`,
    stateMinisterTitles: [`Deputy / State Minister — ${derivedMinistryName}`],
    mandateSummary: `Chief Accounting Officer & Administrative Head of ${derivedMinistryName}. Strictly scoped to ${gov.countryName}'s sector mandate and ${gov.fiscalAct}.`,
  };
}
