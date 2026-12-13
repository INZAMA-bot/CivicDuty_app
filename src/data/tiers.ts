import { CountryCode, GovernanceTier, GovCodeData } from '../types';
import { TERRITORY, COUNTRIES } from './countries';
import { getCountryGovernanceSchema } from './countryGovernance';

export const TIERS: Record<string, GovernanceTier[]> = {
  UG: [
    { depth: 0, tier: 'Country', unit: 'Uganda', title: 'Permanent Secretary, OPM', short: 'PS OPM', role: 'platform_admin', sla: 120 },
    { depth: 1, tier: 'District', unit: 'District', title: 'Chief Administrative Officer', short: 'CAO', role: 'node_admin', sla: 96 },
    { depth: 2, tier: 'SubCounty', unit: 'SubCounty', title: 'SubCounty Chief', short: 'SC Chief', role: 'node_admin', sla: 72 },
    { depth: 3, tier: 'Parish', unit: 'Parish', title: 'Parish Chief / LC II Chair', short: 'Parish Chief', role: 'spokesperson', sla: 48, primary: true },
  ],
  UG_city: [
    { depth: 0, tier: 'Country', unit: 'Uganda', title: 'Permanent Secretary, OPM', short: 'PS OPM', role: 'platform_admin', sla: 120 },
    { depth: 1, tier: 'City', unit: 'City', title: 'City Town Clerk', short: 'Town Clerk', role: 'node_admin', sla: 96 },
    { depth: 2, tier: 'Division', unit: 'Division', title: 'Division Town Clerk', short: 'Division TC', role: 'node_admin', sla: 72 },
    { depth: 3, tier: 'Ward', unit: 'Ward', title: 'Ward Administrator', short: 'Ward Admin', role: 'spokesperson', sla: 48, primary: true },
  ],
  UG_municipal: [
    { depth: 0, tier: 'Country', unit: 'Uganda', title: 'Permanent Secretary, OPM', short: 'PS OPM', role: 'platform_admin', sla: 120 },
    { depth: 1, tier: 'District', unit: 'District', title: 'Chief Administrative Officer', short: 'CAO', role: 'node_admin', sla: 96 },
    { depth: 2, tier: 'Municipality', unit: 'Municipality', title: 'Town Clerk', short: 'Town Clerk', role: 'node_admin', sla: 72 },
    { depth: 3, tier: 'Ward', unit: 'Ward', title: 'Ward Administrator', short: 'Ward Admin', role: 'spokesperson', sla: 48, primary: true },
  ],
  UG_capital: [
    { depth: 0, tier: 'Country', unit: 'Uganda', title: 'Minister for Kampala', short: 'Minister', role: 'platform_admin', sla: 120 },
    { depth: 1, tier: 'Authority', unit: 'Authority', title: 'Executive Director, KCCA', short: 'ED KCCA', role: 'node_admin', sla: 96 },
    { depth: 2, tier: 'Division', unit: 'Division', title: 'Division Town Clerk', short: 'Division TC', role: 'node_admin', sla: 72 },
    { depth: 3, tier: 'Ward', unit: 'Ward', title: 'Ward Administrator', short: 'Ward Admin', role: 'spokesperson', sla: 48, primary: true },
  ],
  KE: [
    { depth: 0, tier: 'Country', unit: 'Kenya', title: 'Head of Public Service (OP)', short: 'Head of Service', role: 'platform_admin', sla: 120 },
    { depth: 1, tier: 'County', unit: 'County', title: 'County Executive Committee Member', short: 'CECM', role: 'node_admin', sla: 96 },
    { depth: 2, tier: 'SubCounty', unit: 'SubCounty', title: 'SubCounty Administrator', short: 'SC Admin', role: 'node_admin', sla: 72 },
    { depth: 3, tier: 'Ward', unit: 'Ward', title: 'Ward Administrator', short: 'Ward Admin', role: 'spokesperson', sla: 48, primary: true },
  ],
  NG: [
    { depth: 0, tier: 'Country', unit: 'Nigeria', title: 'Secretary to Govt of Federation (OSGF)', short: 'SGF / OSGF', role: 'platform_admin', sla: 120 },
    { depth: 1, tier: 'State', unit: 'State', title: 'Commissioner for Local Government', short: 'Commissioner', role: 'node_admin', sla: 96 },
    { depth: 2, tier: 'LGA', unit: 'LGA', title: 'Local Government Chairman', short: 'LG Chairman', role: 'node_admin', sla: 72 },
    { depth: 3, tier: 'Ward', unit: 'Ward', title: 'Ward Councillor', short: 'Councillor', role: 'spokesperson', sla: 48, primary: true },
  ],
  GH: [
    { depth: 0, tier: 'Country', unit: 'Ghana', title: 'Head of the Civil Service (OHCS)', short: 'OHCS Head', role: 'platform_admin', sla: 120 },
    { depth: 1, tier: 'Region', unit: 'Region', title: 'Regional Coordinating Director', short: 'RCD', role: 'node_admin', sla: 96 },
    { depth: 2, tier: 'District', unit: 'District', title: 'District Chief Executive', short: 'DCE', role: 'node_admin', sla: 72 },
    { depth: 3, tier: 'Community', unit: 'Community', title: 'Assembly Member', short: 'Assembly Mbr', role: 'spokesperson', sla: 48, primary: true },
  ],
  RW: [
    { depth: 0, tier: 'Country', unit: 'Rwanda', title: 'Cabinet Secretary (Primature)', short: 'Primature', role: 'platform_admin', sla: 144 },
    { depth: 1, tier: 'Province', unit: 'Province', title: 'Governor / PS MINALOC', short: 'Governor', role: 'node_admin', sla: 120 },
    { depth: 2, tier: 'District', unit: 'District', title: 'Mayor', short: 'Mayor', role: 'node_admin', sla: 96 },
    { depth: 3, tier: 'Sector', unit: 'Sector', title: 'Sector Executive Secretary', short: 'Sector ES', role: 'node_admin', sla: 72 },
    { depth: 4, tier: 'Cell', unit: 'Cell', title: 'Cell Executive Secretary', short: 'Cell ES', role: 'spokesperson', sla: 48, primary: true },
  ],
  TZ: [
    { depth: 0, tier: 'Country', unit: 'Tanzania', title: 'Permanent Secretary, PMO', short: 'PS PMO', role: 'platform_admin', sla: 120 },
    { depth: 1, tier: 'Region', unit: 'Region', title: 'Regional Commissioner (RC)', short: 'RC', role: 'node_admin', sla: 96 },
    { depth: 2, tier: 'District', unit: 'District Council', title: 'District Executive Director (DED)', short: 'DED', role: 'node_admin', sla: 72 },
    { depth: 3, tier: 'Ward', unit: 'Ward', title: 'Ward Executive Officer (WEO)', short: 'WEO', role: 'spokesperson', sla: 48, primary: true },
  ],
  ZA: [
    { depth: 0, tier: 'Country', unit: 'South Africa', title: 'Director-General, DPME (Presidency)', short: 'DG DPME', role: 'platform_admin', sla: 120 },
    { depth: 1, tier: 'Province', unit: 'Province', title: 'Provincial Head of Department', short: 'HoD', role: 'node_admin', sla: 96 },
    { depth: 2, tier: 'Municipality', unit: 'Municipality', title: 'Municipal Manager', short: 'MM', role: 'node_admin', sla: 72 },
    { depth: 3, tier: 'Ward', unit: 'Ward', title: 'Ward Councillor / Officer', short: 'Ward Admin', role: 'spokesperson', sla: 48, primary: true },
  ],
  ET: [
    { depth: 0, tier: 'Country', unit: 'Ethiopia', title: 'Cabinet Affairs / PMO Delivery Head', short: 'PMO Head', role: 'platform_admin', sla: 120 },
    { depth: 1, tier: 'Region', unit: 'Region', title: 'Regional Bureau Head', short: 'Bureau Head', role: 'node_admin', sla: 96 },
    { depth: 2, tier: 'Woreda', unit: 'Woreda', title: 'Woreda Administrator', short: 'Woreda Admin', role: 'node_admin', sla: 72 },
    { depth: 3, tier: 'Kebele', unit: 'Kebele', title: 'Kebele Administrator', short: 'Kebele Admin', role: 'spokesperson', sla: 48, primary: true },
  ],
  EG: [
    { depth: 0, tier: 'Country', unit: 'Egypt', title: 'Secretary-General, Cabinet HQ', short: 'Cabinet SG', role: 'platform_admin', sla: 120 },
    { depth: 1, tier: 'Governorate', unit: 'Governorate', title: 'Governor / Secretary-General', short: 'Governor', role: 'node_admin', sla: 96 },
    { depth: 2, tier: 'Markaz', unit: 'Markaz / City', title: 'Markaz / District Chief', short: 'District Chief', role: 'node_admin', sla: 72 },
    { depth: 3, tier: 'Ward', unit: 'Local Unit', title: 'Local Unit Chief / Sheikha Officer', short: 'Local Officer', role: 'spokesperson', sla: 48, primary: true },
  ],
  SN: [
    { depth: 0, tier: 'Country', unit: 'Senegal', title: 'Secrétaire Général (Primature)', short: 'SG Primature', role: 'platform_admin', sla: 120 },
    { depth: 1, tier: 'Region', unit: 'Région', title: 'Gouverneur de Région', short: 'Gouverneur', role: 'node_admin', sla: 96 },
    { depth: 2, tier: 'Department', unit: 'Département', title: 'Préfet de Département', short: 'Préfet', role: 'node_admin', sla: 72 },
    { depth: 3, tier: 'Commune', unit: 'Commune', title: 'Maire / Chef de Commune', short: 'Maire', role: 'spokesperson', sla: 48, primary: true },
  ],
  ZM: [
    { depth: 0, tier: 'Country', unit: 'Zambia', title: 'Secretary to the Cabinet', short: 'Sec. Cabinet', role: 'platform_admin', sla: 120 },
    { depth: 1, tier: 'Province', unit: 'Province', title: 'Provincial Local Govt Officer', short: 'PLGO', role: 'node_admin', sla: 96 },
    { depth: 2, tier: 'District', unit: 'District Council', title: 'Council Secretary / Town Clerk', short: 'Town Clerk', role: 'node_admin', sla: 72 },
    { depth: 3, tier: 'Ward', unit: 'Ward', title: 'Ward Development Committee Chair', short: 'WDC Chair', role: 'spokesperson', sla: 48, primary: true },
  ],
  ZW: [
    { depth: 0, tier: 'Country', unit: 'Zimbabwe', title: 'Chief Secretary to President & Cabinet', short: 'Chief Sec.', role: 'platform_admin', sla: 120 },
    { depth: 1, tier: 'Province', unit: 'Province', title: 'Provincial Director', short: 'Prov Dir.', role: 'node_admin', sla: 96 },
    { depth: 2, tier: 'Council', unit: 'District Council', title: 'CEO / Town Clerk', short: 'CEO', role: 'node_admin', sla: 72 },
    { depth: 3, tier: 'Ward', unit: 'Ward', title: 'Ward Executive Officer', short: 'WEO', role: 'spokesperson', sla: 48, primary: true },
  ],
  US: [
    { depth: 0, tier: 'Country', unit: 'United States', title: 'Director for Management (OMB)', short: 'OMB Director', role: 'platform_admin', sla: 120 },
    { depth: 1, tier: 'State', unit: 'State / County', title: 'County Executive / Mayor', short: 'County Exec', role: 'node_admin', sla: 96 },
    { depth: 2, tier: 'City', unit: 'City / Municipality', title: 'City Manager / Commissioner', short: 'City Mgr', role: 'node_admin', sla: 72 },
    { depth: 3, tier: 'District', unit: 'Neighborhood District', title: 'Advisory Neighborhood Commissioner', short: 'ANC Chair', role: 'spokesperson', sla: 48, primary: true },
  ],
  GB: [
    { depth: 0, tier: 'Country', unit: 'United Kingdom', title: 'Cabinet Secretary (Whitehall)', short: 'Cabinet Sec.', role: 'platform_admin', sla: 120 },
    { depth: 1, tier: 'Council', unit: 'Borough / County', title: 'Chief Executive, Council', short: 'Chief Exec', role: 'node_admin', sla: 96 },
    { depth: 2, tier: 'District', unit: 'District / Parish', title: 'Parish / Town Clerk', short: 'Town Clerk', role: 'node_admin', sla: 72 },
    { depth: 3, tier: 'Ward', unit: 'Ward', title: 'Ward Councillor / Officer', short: 'Ward Officer', role: 'spokesperson', sla: 48, primary: true },
  ],
  IN: [
    { depth: 0, tier: 'Country', unit: 'India', title: 'Cabinet Secretary (PRAGATI)', short: 'Cabinet Sec.', role: 'platform_admin', sla: 120 },
    { depth: 1, tier: 'State', unit: 'State / UT', title: 'District Collector / Magistrate (DM)', short: 'District Collector', role: 'node_admin', sla: 96 },
    { depth: 2, tier: 'Block', unit: 'Block Council', title: 'Block Development Officer (BDO)', short: 'BDO', role: 'node_admin', sla: 72 },
    { depth: 3, tier: 'Panchayat', unit: 'Gram Panchayat', title: 'Gram Panchayat Secretary / Sarpanch', short: 'Panchayat Sec.', role: 'spokesperson', sla: 48, primary: true },
  ],
};

export const CAPITAL_ROOTS: Partial<Record<CountryCode, string>> = { UG: 'kla' };

export function depthOf(country: CountryCode, scope?: string): number {
  if (!scope || scope === country) return 0;
  const walk = (nodes: any[], d: number): number | null => {
    for (const n of nodes || []) {
      if (n.id === scope) return d;
      const found = walk(n.children, d + 1);
      if (found !== null) return found;
    }
    return null;
  };
  const d = walk(TERRITORY[country], 1);
  return d === null ? 0 : d;
}

export function variantRoot(country: CountryCode, scope?: string): string | null {
  if (!scope) return null;
  const cap = CAPITAL_ROOTS[country];
  if (scope === cap) return 'capital';
  let found: string | null = null;
  const walk = (nodes: any[], inherited: string | null): boolean => {
    for (const n of nodes || []) {
      const here = n.id === cap ? 'capital' : n.variant || inherited;
      if (n.id === scope) {
        found = here || null;
        return true;
      }
      if (walk(n.children, here)) return true;
    }
    return false;
  };
  walk(TERRITORY[country], null);
  return found;
}

export function tiersFor(country: CountryCode, scope?: string): GovernanceTier[] {
  const v = variantRoot(country, scope);
  if (v && TIERS[country + '_' + v]) return TIERS[country + '_' + v];
  if (TIERS[country]) return TIERS[country];

  // Sovereign country fallback structure
  return [
    { depth: 0, tier: 'Country', unit: 'National Ministry', title: 'National Platform Administrator', short: 'National Admin', role: 'platform_admin', sla: 120 },
    { depth: 1, tier: 'State / Province', unit: 'Province / State', title: 'Regional Operations Director', short: 'Regional Dir', role: 'node_admin', sla: 96 },
    { depth: 2, tier: 'District / Municipality', unit: 'District / Council', title: 'Municipal Administrator / Town Engineer', short: 'District Admin', role: 'node_admin', sla: 72 },
    { depth: 3, tier: 'Ward / Parish', unit: 'Ward / Parish', title: 'Ward / Parish Chief Officer', short: 'Local Chief', role: 'spokesperson', sla: 48, primary: true },
  ];
}

export function primaryTier(country: CountryCode, scope?: string): GovernanceTier | null {
  return tiersFor(country, scope).find((t) => t.primary) || null;
}

export function primaryUnit(country: CountryCode, scope?: string): string {
  return primaryTier(country, scope)?.unit || 'Node';
}

export function escalationFor(country: CountryCode, scope?: string): GovernanceTier[] {
  return tiersFor(country, scope)
    .filter((t) => t.depth > 0)
    .sort((a, b) => b.depth - a.depth);
}

export function primaryNodes(country: CountryCode, scope?: string) {
  const list: { id: string; name: string; path: string }[] = [];
  const dists = TERRITORY[country] || [];
  for (const d of dists) {
    if (scope && d.id !== scope) continue;
    for (const s of d.children || []) {
      for (const p of s.children || []) {
        list.push({ id: p.id, name: p.name, path: `${d.name} › ${s.name} › ${p.name}` });
      }
    }
  }
  return list;
}

export function scopeName(country: CountryCode, scope?: string): string {
  if (!scope) return 'National Scope';
  const walk = (nodes: any[]): string | null => {
    for (const n of nodes || []) {
      if (n.id === scope) return n.name;
      const sub = walk(n.children);
      if (sub) return `${sub} (${n.name})`;
    }
    return null;
  };
  return walk(TERRITORY[country]) || scope;
}

export function roleTreeFor(country: CountryCode, scope?: string) {
  const t = tiersFor(country, scope);
  const roleName: Record<string, string> = {
    platform_admin: 'Platform Admin',
    node_admin: 'Node Admin',
    spokesperson: 'Spokesperson',
    read_only: 'Read-Only',
  };
  return [
    ...t.map((x) => ({
      level: 'L' + (x.depth + 1),
      title: x.title,
      role: roleName[x.role] + (x.primary ? ' ← Primary' : ''),
      scope: x.tier,
    })),
    { level: 'RO', title: 'Oversight — RDC / Inspector / Council / Media', role: 'Read-Only', scope: 'Any node' },
  ];
}

export interface QuickTitlePreset {
  id: string;
  label: string;
  title: string;
  role: 'platform_admin' | 'node_admin' | 'spokesperson' | 'read_only';
  isUtility: boolean;
  desc?: string;
}

export function getQuickTitlePresets(country: CountryCode, scope?: string): QuickTitlePreset[] {
  const tiers = tiersFor(country, scope);
  const primary = primaryTier(country, scope);
  const l2Tier = tiers.find((t) => t.depth === 1) || tiers[0];
  const l3Tier = tiers.find((t) => t.depth === 2) || tiers[1] || l2Tier;

  switch (country) {
    case 'KE':
      return [
        { id: 'sc_admin', label: '+ SubCounty Admin', title: 'SubCounty Administrator', role: 'node_admin', isUtility: false, desc: 'Sub-County Desk' },
        { id: 'cecm', label: '+ County CECM', title: 'County Executive Committee Member (CECM)', role: 'node_admin', isUtility: false, desc: 'County HQ' },
        { id: 'ward_admin', label: '+ Ward Admin', title: 'Ward Administrator', role: 'spokesperson', isUtility: false, desc: 'Grassroots Ward Desk' },
        { id: 'works', label: '+ County Works Dir', title: 'County Director of Roads & Infrastructure', role: 'spokesperson', isUtility: false, desc: 'Department Lead' },
        { id: 'util', label: '+ KPLC / Water Mgr', title: 'Area Power / Water Manager (KPLC / Nairobi Water)', role: 'spokesperson', isUtility: true, desc: 'Utility Desk' },
        { id: 'audit', label: '+ EACC / Auditor', title: 'County Auditor / EACC Oversight Officer', role: 'read_only', isUtility: false, desc: 'Oversight' },
      ];

    case 'NG':
      return [
        { id: 'lga_chair', label: '+ LGA Chairman', title: 'Local Government Area Chairman', role: 'node_admin', isUtility: false, desc: 'LGA Desk' },
        { id: 'commissioner', label: '+ State Commissioner', title: 'Commissioner for Local Government', role: 'node_admin', isUtility: false, desc: 'State HQ' },
        { id: 'councillor', label: '+ Ward Councillor', title: 'Ward Councillor', role: 'spokesperson', isUtility: false, desc: 'Grassroots Ward Desk' },
        { id: 'works', label: '+ Works & LAWMA Dir', title: 'Director of Public Works & Infrastructure', role: 'spokesperson', isUtility: false, desc: 'Department Lead' },
        { id: 'disco', label: '+ DisCo / Water Mgr', title: 'DisCo Power / State Water Area Manager', role: 'spokesperson', isUtility: true, desc: 'Utility Desk' },
        { id: 'icpc', label: '+ ICPC / Auditor', title: 'State Auditor / ICPC Anti-Corruption Officer', role: 'read_only', isUtility: false, desc: 'Oversight' },
      ];

    case 'GH':
      return [
        { id: 'dce', label: '+ DCE / MCE', title: 'District Chief Executive (DCE)', role: 'node_admin', isUtility: false, desc: 'MMDA Executive' },
        { id: 'rcd', label: '+ Regional Dir', title: 'Regional Coordinating Director', role: 'node_admin', isUtility: false, desc: 'Regional HQ' },
        { id: 'assembly', label: '+ Assembly Member', title: 'Assembly Member / Electoral Area Chair', role: 'spokesperson', isUtility: false, desc: 'Grassroots Desk' },
        { id: 'works', label: '+ Urban Roads Head', title: 'Head of Urban Roads & Public Works', role: 'spokesperson', isUtility: false, desc: 'Department Lead' },
        { id: 'ecg', label: '+ ECG / GWCL Mgr', title: 'ECG Power / Ghana Water District Manager', role: 'spokesperson', isUtility: true, desc: 'Utility Desk' },
        { id: 'osp', label: '+ OSP / Auditor', title: 'District Auditor / OSP Officer', role: 'read_only', isUtility: false, desc: 'Oversight' },
      ];

    case 'RW':
      return [
        { id: 'sector_es', label: '+ Sector ES', title: 'Sector Executive Secretary (Umurenge)', role: 'node_admin', isUtility: false, desc: 'Sector Desk' },
        { id: 'mayor', label: '+ District Mayor', title: 'District Mayor (Akarere)', role: 'node_admin', isUtility: false, desc: 'District HQ' },
        { id: 'cell_es', label: '+ Cell ES', title: 'Cell Executive Secretary (Akagari)', role: 'spokesperson', isUtility: false, desc: 'Grassroots Cell Desk' },
        { id: 'infra', label: '+ Infrastructure Chief', title: 'District Infrastructure & Sanitation Lead', role: 'spokesperson', isUtility: false, desc: 'Department Lead' },
        { id: 'reg', label: '+ REG / WASAC Mgr', title: 'REG Power / WASAC Water Branch Manager', role: 'spokesperson', isUtility: true, desc: 'Utility Desk' },
        { id: 'ombuds', label: '+ Ombudsman / Audit', title: 'Ombudsman Officer / District Auditor', role: 'read_only', isUtility: false, desc: 'Oversight' },
      ];

    case 'TZ':
      return [
        { id: 'ded', label: '+ District Director', title: 'District Executive Director (DED)', role: 'node_admin', isUtility: false, desc: 'Council Desk' },
        { id: 'rc', label: '+ Regional Comm.', title: 'Regional Commissioner (RC)', role: 'node_admin', isUtility: false, desc: 'Regional HQ' },
        { id: 'weo', label: '+ Ward Officer (WEO)', title: 'Ward Executive Officer (WEO)', role: 'spokesperson', isUtility: false, desc: 'Grassroots Ward Desk' },
        { id: 'tarura', label: '+ TARURA Engineer', title: 'TARURA Council Roads Engineer', role: 'spokesperson', isUtility: false, desc: 'Department Lead' },
        { id: 'tanesco', label: '+ TANESCO / Water Mgr', title: 'TANESCO Power / DAWASA Water Manager', role: 'spokesperson', isUtility: true, desc: 'Utility Desk' },
        { id: 'takukuru', label: '+ TAKUKURU Auditor', title: 'Council Auditor / TAKUKURU Inspector', role: 'read_only', isUtility: false, desc: 'Oversight' },
      ];

    case 'ZA':
      return [
        { id: 'mm', label: '+ Municipal Manager', title: 'Municipal Manager', role: 'node_admin', isUtility: false, desc: 'Metro/District Desk' },
        { id: 'hod', label: '+ Provincial HoD', title: 'Provincial Head of Department', role: 'node_admin', isUtility: false, desc: 'Provincial HQ' },
        { id: 'ward_cllr', label: '+ Ward Councillor', title: 'Ward Councillor / Officer', role: 'spokesperson', isUtility: false, desc: 'Grassroots Ward Desk' },
        { id: 'depot', label: '+ Depot Chief', title: 'Municipal Depot Chief Engineer', role: 'spokesperson', isUtility: false, desc: 'Department Lead' },
        { id: 'eskom', label: '+ Eskom / Water Mgr', title: 'Eskom Power / Joburg Water Depot Manager', role: 'spokesperson', isUtility: true, desc: 'Utility Desk' },
        { id: 'siu', label: '+ SIU / Auditor', title: 'Municipal Auditor / SIU Officer', role: 'read_only', isUtility: false, desc: 'Oversight' },
      ];

    case 'ET':
      return [
        { id: 'woreda', label: '+ Woreda Admin', title: 'Woreda Administrator', role: 'node_admin', isUtility: false, desc: 'Woreda Desk' },
        { id: 'bureau', label: '+ Regional Bureau Head', title: 'Regional Bureau Head', role: 'node_admin', isUtility: false, desc: 'Regional HQ' },
        { id: 'kebele', label: '+ Kebele Admin', title: 'Kebele Administrator', role: 'spokesperson', isUtility: false, desc: 'Grassroots Kebele Desk' },
        { id: 'works', label: '+ Infrastructure Dir', title: 'Director of Urban Infrastructure & Roads', role: 'spokesperson', isUtility: false, desc: 'Department Lead' },
        { id: 'util', label: '+ EEU / Water Mgr', title: 'Ethiopian Electric / Water Service Manager', role: 'spokesperson', isUtility: true, desc: 'Utility Desk' },
        { id: 'audit', label: '+ Ethics Auditor', title: 'Regional Auditor / Ethics Officer', role: 'read_only', isUtility: false, desc: 'Oversight' },
      ];

    case 'EG':
      return [
        { id: 'markaz', label: '+ District Chief', title: 'Markaz / District Chief', role: 'node_admin', isUtility: false, desc: 'District Desk' },
        { id: 'gov', label: '+ Governorate Exec', title: 'Governorate Secretary-General', role: 'node_admin', isUtility: false, desc: 'Governorate HQ' },
        { id: 'local_unit', label: '+ Local Unit Chief', title: 'Local Unit Chief / Sheikha Officer', role: 'spokesperson', isUtility: false, desc: 'Grassroots Local Desk' },
        { id: 'eng', label: '+ Municipal Lead', title: 'Director of Housing & Public Works', role: 'spokesperson', isUtility: false, desc: 'Department Lead' },
        { id: 'eehc', label: '+ EEHC / Water Mgr', title: 'Electricity & Water Station Manager', role: 'spokesperson', isUtility: true, desc: 'Utility Desk' },
        { id: 'audit', label: '+ Govt Inspector', title: 'Local Government Inspector', role: 'read_only', isUtility: false, desc: 'Oversight' },
      ];

    case 'SN':
      return [
        { id: 'prefet', label: '+ Préfet Admin', title: 'Préfet de Département', role: 'node_admin', isUtility: false, desc: 'Department Desk' },
        { id: 'gouverneur', label: '+ Gouverneur', title: 'Gouverneur de Région', role: 'node_admin', isUtility: false, desc: 'Regional HQ' },
        { id: 'maire', label: '+ Maire / Commune', title: 'Maire / Chef de Commune', role: 'spokesperson', isUtility: false, desc: 'Grassroots Commune Desk' },
        { id: 'works', label: '+ Chef de Travaux', title: 'Directeur des Services Techniques', role: 'spokesperson', isUtility: false, desc: 'Department Lead' },
        { id: 'senelec', label: '+ Senelec / SDE Mgr', title: 'Responsable Senelec / Eau du Sénégal', role: 'spokesperson', isUtility: true, desc: 'Utility Desk' },
        { id: 'audit', label: '+ Auditeur Régional', title: 'Inspecteur Régional / Auditeur', role: 'read_only', isUtility: false, desc: 'Oversight' },
      ];

    case 'ZM':
      return [
        { id: 'town_clerk', label: '+ Council Secretary', title: 'Council Secretary / Town Clerk', role: 'node_admin', isUtility: false, desc: 'Council Desk' },
        { id: 'plgo', label: '+ Provincial Officer', title: 'Provincial Local Government Officer', role: 'node_admin', isUtility: false, desc: 'Provincial HQ' },
        { id: 'wdc', label: '+ WDC Chair', title: 'Ward Development Committee Chair', role: 'spokesperson', isUtility: false, desc: 'Grassroots Ward Desk' },
        { id: 'engineer', label: '+ Director of Eng.', title: 'Director of Engineering Services', role: 'spokesperson', isUtility: false, desc: 'Department Lead' },
        { id: 'zesco', label: '+ ZESCO / Water Mgr', title: 'ZESCO Power / Water Utility Manager', role: 'spokesperson', isUtility: true, desc: 'Utility Desk' },
        { id: 'audit', label: '+ Council Auditor', title: 'District Auditor / ACC Officer', role: 'read_only', isUtility: false, desc: 'Oversight' },
      ];

    case 'ZW':
      return [
        { id: 'ceo', label: '+ Council CEO', title: 'CEO / Town Clerk', role: 'node_admin', isUtility: false, desc: 'Council Desk' },
        { id: 'prov_dir', label: '+ Provincial Dir', title: 'Provincial Director', role: 'node_admin', isUtility: false, desc: 'Provincial HQ' },
        { id: 'weo', label: '+ Ward Exec Officer', title: 'Ward Executive Officer (WEO)', role: 'spokesperson', isUtility: false, desc: 'Grassroots Ward Desk' },
        { id: 'eng', label: '+ Town Engineer', title: 'Town & Infrastructure Engineer', role: 'spokesperson', isUtility: false, desc: 'Department Lead' },
        { id: 'zetdc', label: '+ ZETDC / Water Mgr', title: 'ZETDC Power / Zinwa Water Manager', role: 'spokesperson', isUtility: true, desc: 'Utility Desk' },
        { id: 'audit', label: '+ ZACC / Auditor', title: 'Council Auditor / ZACC Inspector', role: 'read_only', isUtility: false, desc: 'Oversight' },
      ];

    case 'US':
      return [
        { id: 'city_mgr', label: '+ City Manager', title: 'City Manager / Commissioner', role: 'node_admin', isUtility: false, desc: 'City Desk' },
        { id: 'county_exec', label: '+ County Executive', title: 'County Executive / Mayor', role: 'node_admin', isUtility: false, desc: 'County HQ' },
        { id: 'anc_chair', label: '+ ANC Chair / Rep', title: 'Advisory Neighborhood Commissioner', role: 'spokesperson', isUtility: false, desc: 'Grassroots Desk' },
        { id: 'dpw', label: '+ Public Works Dir', title: 'Director of Public Works & Transportation', role: 'spokesperson', isUtility: false, desc: 'Department Lead' },
        { id: 'util', label: '+ Electric / Water Mgr', title: 'Utility Manager (Power & Water District)', role: 'spokesperson', isUtility: true, desc: 'Utility Desk' },
        { id: 'audit', label: '+ Inspector General', title: 'City Auditor / Inspector General', role: 'read_only', isUtility: false, desc: 'Oversight' },
      ];

    case 'GB':
      return [
        { id: 'chief_exec', label: '+ Council Chief Exec', title: 'Chief Executive, Council', role: 'node_admin', isUtility: false, desc: 'Council HQ' },
        { id: 'town_clerk', label: '+ Town / Parish Clerk', title: 'Parish / Town Clerk', role: 'node_admin', isUtility: false, desc: 'Town Desk' },
        { id: 'councillor', label: '+ Ward Officer', title: 'Ward Councillor / Officer', role: 'spokesperson', isUtility: false, desc: 'Grassroots Ward Desk' },
        { id: 'highways', label: '+ Highways Head', title: 'Head of Highways & Environment', role: 'spokesperson', isUtility: false, desc: 'Department Lead' },
        { id: 'util', label: '+ Grid / Water Mgr', title: 'National Grid / Water Board Manager', role: 'spokesperson', isUtility: true, desc: 'Utility Desk' },
        { id: 'audit', label: '+ Council Ombudsman', title: 'Local Government Ombudsman / Auditor', role: 'read_only', isUtility: false, desc: 'Oversight' },
      ];

    case 'IN':
      return [
        { id: 'bdo', label: '+ Block Dev Officer', title: 'Block Development Officer (BDO)', role: 'node_admin', isUtility: false, desc: 'Block Desk' },
        { id: 'collector', label: '+ District Collector', title: 'District Collector / Magistrate (DM)', role: 'node_admin', isUtility: false, desc: 'District HQ' },
        { id: 'sarpanch', label: '+ Panchayat Sec.', title: 'Gram Panchayat Secretary / Sarpanch', role: 'spokesperson', isUtility: false, desc: 'Grassroots Panchayat Desk' },
        { id: 'pwd', label: '+ PWD Exec Engineer', title: 'PWD Executive Engineer (Roads & Water)', role: 'spokesperson', isUtility: false, desc: 'Department Lead' },
        { id: 'discom', label: '+ Discom / Jal Mgr', title: 'State Discom Power / Jal Board Manager', role: 'spokesperson', isUtility: true, desc: 'Utility Desk' },
        { id: 'audit', label: '+ Lokayukta Auditor', title: 'District Auditor / Lokayukta Inspector', role: 'read_only', isUtility: false, desc: 'Oversight' },
      ];

    case 'UG':
    default:
      return [
        { id: 'sc_chief', label: '+ SubCounty Chief', title: l3Tier?.title || 'SubCounty Chief', role: 'node_admin', isUtility: false, desc: 'Sub-County Level Admin' },
        { id: 'town_clerk', label: '+ Town Clerk', title: 'Division Town Clerk', role: 'node_admin', isUtility: false, desc: 'Urban Division Admin' },
        { id: 'parish_chief', label: '+ Parish Chief', title: primary?.title || 'Parish Chief', role: 'spokesperson', isUtility: false, desc: 'Grassroots Local Desk' },
        { id: 'eng', label: '+ Head of Engineering', title: 'Head of Engineering & Public Works', role: 'spokesperson', isUtility: false, desc: 'Department Lead' },
        { id: 'util', label: '+ Utility Manager', title: 'Area Water/Power Engineer (Umeme / NWSC)', role: 'spokesperson', isUtility: true, desc: 'Utility Desk' },
        { id: 'audit', label: '+ Oversight / RDC', title: 'District Auditor / RDC Officer', role: 'read_only', isUtility: false, desc: 'Oversight' },
      ];
  }
}

export function resolveTitle(scope: string, country: CountryCode, is_util?: boolean) {
  const tiers = tiersFor(country, scope);
  if (!tiers.length) return { role_label: 'Gov Official', short: 'GOV', scope_label: scope };
  const d = depthOf(country, scope);
  const tier = tiers.find((t) => t.depth === d) || tiers[tiers.length - 1];
  if (is_util) {
    const utilTitles: Record<string, { role_label: string; short: string }> = {
      KE: { role_label: 'Kenya Power Area Lead / Station Engineer', short: 'Area Lead' },
      UG: { role_label: 'Area Engineer / Branch Manager', short: 'Area Eng.' },
      NG: { role_label: 'DisCo Area Operations Manager', short: 'Ops Mgr' },
      GH: { role_label: 'ECG / GWCL District Engineer', short: 'Dist Eng' },
      RW: { role_label: 'REG / WASAC Station Engineer', short: 'Station Eng' },
      TZ: { role_label: 'TANESCO / DAWASA Area Manager', short: 'Area Mgr' },
      ZA: { role_label: 'Eskom / Water Depot Manager', short: 'Depot Mgr' },
    };
    const ut = utilTitles[country] || { role_label: 'Area Engineer / Branch Manager', short: 'Area Eng.' };
    return { role_label: ut.role_label, short: ut.short, scope_label: `Entity — ${tier.unit} only` };
  }
  return { role_label: tier.title, short: tier.short, scope_label: tier.tier };
}

export const GOV_CODES: Record<string, GovCodeData> = {
  // =========================================================================
  // UGANDA (UG) ACCOUNTING OFFICERS ESCALATION CHAIN (PFMA / LOCAL GOV ACT)
  // =========================================================================

  // --- APEX MINISTERIAL POLITICAL LEADERSHIP & EXECUTIVE OVERSIGHT (ARTS 111 & 117) ---
  'MIN-MOWT-UG-2026': {
    country: 'UG',
    dept: 'mowt',
    scope: 'PS-MOWT',
    role: 'read_only',
    is_utility: false,
    role_label: 'Gen. Edward Katumba Wamala, Cabinet Minister of Works & Transport (Apex Policy & Strategic Oversight)',
    real_title_short: 'CABINET MINISTER (RO)',
    hierarchy_level: 'tier5_perm_sec',
    escalation_rank: 5,
    officer_name: 'Gen. Edward Katumba Wamala (Cabinet Minister, Works & Transport)',
  },
  'MIN-MOLG-UG-2026': {
    country: 'UG',
    dept: 'molg',
    scope: 'PS-MOLG',
    role: 'read_only',
    is_utility: false,
    role_label: 'Hon. Balaam Barugahara Ateenyi, Cabinet Minister of Local Government (Political Lead, Anti-Corruption & PDM Oversight — May 26, 2026 Reshuffle)',
    real_title_short: 'CABINET MINISTER (RO)',
    hierarchy_level: 'tier5_perm_sec',
    escalation_rank: 5,
    officer_name: 'Hon. Balaam Barugahara Ateenyi (Cabinet Minister, Local Government)',
  },
  'UG-MOLG-CABINET-MIN': {
    country: 'UG',
    dept: 'molg',
    scope: 'PS-MOLG',
    role: 'read_only',
    is_utility: false,
    role_label: 'Hon. Balaam Barugahara Ateenyi, Cabinet Minister of Local Government (Political Lead, Anti-Corruption & PDM Oversight)',
    real_title_short: 'CABINET MINISTER (RO)',
    hierarchy_level: 'tier5_perm_sec',
    escalation_rank: 5,
    officer_name: 'Hon. Balaam Barugahara Ateenyi (Cabinet Minister, Local Government)',
  },
  'MIN-MOLG-BALAAM': {
    country: 'UG',
    dept: 'molg',
    scope: 'PS-MOLG',
    role: 'read_only',
    is_utility: false,
    role_label: 'Hon. Balaam Barugahara Ateenyi, Cabinet Minister of Local Government (Political Lead, Anti-Corruption & PDM Oversight)',
    real_title_short: 'CABINET MINISTER (RO)',
    hierarchy_level: 'tier5_perm_sec',
    escalation_rank: 5,
    officer_name: 'Hon. Balaam Barugahara Ateenyi (Cabinet Minister, Local Government)',
  },
  'STM-MOLG-UG-2026': {
    country: 'UG',
    dept: 'molg',
    scope: 'PS-MOLG',
    role: 'read_only',
    is_utility: false,
    role_label: 'Hon. Justine Nameere, Minister of State for Local Government (Anti-Corruption, PDM Funds & Grassroots Monitoring)',
    real_title_short: 'STATE MINISTER (RO)',
    hierarchy_level: 'tier5_perm_sec',
    escalation_rank: 5,
    officer_name: 'Hon. Justine Nameere (Minister of State, Local Government)',
  },
  'UG-MOLG-STATE-MIN': {
    country: 'UG',
    dept: 'molg',
    scope: 'PS-MOLG',
    role: 'read_only',
    is_utility: false,
    role_label: 'Hon. Justine Nameere, Minister of State for Local Government (Anti-Corruption, PDM Funds & Grassroots Monitoring)',
    real_title_short: 'STATE MINISTER (RO)',
    hierarchy_level: 'tier5_perm_sec',
    escalation_rank: 5,
    officer_name: 'Hon. Justine Nameere (Minister of State, Local Government)',
  },
  'MIN-STATE-MOLG-NAMEERE': {
    country: 'UG',
    dept: 'molg',
    scope: 'PS-MOLG',
    role: 'read_only',
    is_utility: false,
    role_label: 'Hon. Justine Nameere, Minister of State for Local Government (Anti-Corruption, PDM Funds & Grassroots Monitoring)',
    real_title_short: 'STATE MINISTER (RO)',
    hierarchy_level: 'tier5_perm_sec',
    escalation_rank: 5,
    officer_name: 'Hon. Justine Nameere (Minister of State, Local Government)',
  },
  'MIN-MOFPED-UG-2026': {
    country: 'UG',
    dept: 'mofped',
    scope: 'PS-MOFPED',
    role: 'read_only',
    is_utility: false,
    role_label: 'Hon. Matia Kasaija, Cabinet Minister of Finance, Planning & Economic Development (Fiscal Policy Oversight)',
    real_title_short: 'CABINET MINISTER (RO)',
    hierarchy_level: 'tier5_perm_sec',
    escalation_rank: 5,
    officer_name: 'Hon. Matia Kasaija (Cabinet Minister, Finance)',
  },
  'MIN-MOH-UG-2026': {
    country: 'UG',
    dept: 'moh_ug',
    scope: 'PS-MOH',
    role: 'read_only',
    is_utility: false,
    role_label: 'Dr. Jane Ruth Aceng, Cabinet Minister of Health (Public Health & Clinical Services Policy)',
    real_title_short: 'CABINET MINISTER (RO)',
    hierarchy_level: 'tier5_perm_sec',
    escalation_rank: 5,
    officer_name: 'Dr. Jane Ruth Aceng (Cabinet Minister, Health)',
  },
  'MIN-MOES-UG-2026': {
    country: 'UG',
    dept: 'moes_ug',
    scope: 'PS-MOES',
    role: 'read_only',
    is_utility: false,
    role_label: 'Hon. Janet Kataaha Museveni, Cabinet Minister of Education & Sports (Curriculum & Academic Standards)',
    real_title_short: 'CABINET MINISTER (RO)',
    hierarchy_level: 'tier5_perm_sec',
    escalation_rank: 5,
    officer_name: 'Hon. Janet Kataaha Museveni (Cabinet Minister, Education)',
  },
  'MIN-MOWE-UG-2026': {
    country: 'UG',
    dept: 'mowe',
    scope: 'PS-MOWE',
    role: 'read_only',
    is_utility: false,
    role_label: 'Hon. Sam Cheptoris, Cabinet Minister of Water & Environment (Resource Conservation & Utility Oversight)',
    real_title_short: 'CABINET MINISTER (RO)',
    hierarchy_level: 'tier5_perm_sec',
    escalation_rank: 5,
    officer_name: 'Hon. Sam Cheptoris (Cabinet Minister, Water & Environment)',
  },
  'MIN-MOICT-UG-2026': {
    country: 'UG',
    dept: 'moict',
    scope: 'PS-MOICT',
    role: 'read_only',
    is_utility: false,
    role_label: 'Dr. Chris Baryomunsi, Cabinet Minister of ICT & National Guidance (Digital Economy & Connectivity)',
    real_title_short: 'CABINET MINISTER (RO)',
    hierarchy_level: 'tier5_perm_sec',
    escalation_rank: 5,
    officer_name: 'Dr. Chris Baryomunsi (Cabinet Minister, ICT)',
  },

  // --- TIER 5: APEX NATIONAL SUPERADMIN (OPM) & SECTOR/DOMAIN ACCOUNTING OFFICERS ---
  'UG-MOLG-PS-011': {
    country: 'UG',
    dept: 'molg',
    scope: 'UG',
    role: 'node_admin',
    is_admin: true,
    is_superadmin: false,
    is_utility: false,
    role_label: 'Permanent Secretary, Ministry of Local Government (Local Gov Domain Admin · Vote 011)',
    real_title_short: 'PS MoLG (Local Gov)',
    hierarchy_level: 'tier5_perm_sec',
    escalation_rank: 5,
    officer_name: 'Ben Kumumanya (PS MoLG)',
  },
  'PS-MOLG-2026': {
    country: 'UG',
    dept: 'molg',
    scope: 'UG',
    role: 'node_admin',
    is_admin: true,
    is_superadmin: false,
    is_utility: false,
    role_label: 'Permanent Secretary, Ministry of Local Government (Local Government Domain Admin · Vote 011)',
    real_title_short: 'PS MoLG (Local Gov)',
    hierarchy_level: 'tier5_perm_sec',
    escalation_rank: 5,
    officer_name: 'Ben Kumumanya (PS MoLG)',
  },
  'PS-MOLG-ROLLOUT': {
    country: 'UG',
    dept: 'molg',
    scope: 'UG',
    role: 'node_admin',
    is_admin: true,
    is_superadmin: false,
    is_utility: false,
    role_label: 'Permanent Secretary, Ministry of Local Government (Local Gov District Desk)',
    real_title_short: 'PS MoLG (Districts)',
    hierarchy_level: 'tier5_perm_sec',
    escalation_rank: 5,
    officer_name: 'Ben Kumumanya (PS MoLG)',
  },
  'PS-MOFPED-2026': {
    country: 'UG',
    dept: 'mofped',
    scope: 'UG',
    role: 'node_admin',
    is_utility: false,
    role_label: 'Permanent Secretary / Secretary to the Treasury (PS/ST), MoFPED',
    real_title_short: 'PS Finance (PS/ST)',
    hierarchy_level: 'tier5_perm_sec',
    escalation_rank: 5,
    officer_name: 'Ramathan Ggoobi (PS/ST)',
  },
  'PS-FINANCE-2026': {
    country: 'UG',
    dept: 'mofped',
    scope: 'UG',
    role: 'node_admin',
    is_utility: false,
    role_label: 'Permanent Secretary / Secretary to the Treasury (PS/ST), MoFPED',
    real_title_short: 'PS Finance (PS/ST)',
    hierarchy_level: 'tier5_perm_sec',
    escalation_rank: 5,
    officer_name: 'Ramathan Ggoobi (PS/ST)',
  },
  'PS-MOWT-2026': {
    country: 'UG',
    dept: 'kcca',
    scope: 'UG',
    role: 'node_admin',
    is_utility: false,
    role_label: 'Permanent Secretary, Ministry of Works & Transport (Statutory Accounting Officer)',
    real_title_short: 'PS Works & Transport',
    hierarchy_level: 'tier5_perm_sec',
    escalation_rank: 5,
    officer_name: 'Bageya Waiswa (PS MoWT)',
  },
  'PS-MOH-2026': {
    country: 'UG',
    dept: 'molg',
    scope: 'UG',
    role: 'node_admin',
    is_utility: false,
    role_label: 'Permanent Secretary, Ministry of Health (Statutory Accounting Officer)',
    real_title_short: 'PS Health',
    hierarchy_level: 'tier5_perm_sec',
    escalation_rank: 5,
    officer_name: 'Dr. Diana Atwine (PS MoH)',
  },
  'PS-MOES-2026': {
    country: 'UG',
    dept: 'molg',
    scope: 'UG',
    role: 'node_admin',
    is_utility: false,
    role_label: 'Permanent Secretary, Ministry of Education & Sports',
    real_title_short: 'PS Education & Sports',
    hierarchy_level: 'tier5_perm_sec',
    escalation_rank: 5,
    officer_name: 'Ketty Lamaro (PS MoES)',
  },
  'PS-MOWE-2026': {
    country: 'UG',
    dept: 'nwsc',
    scope: 'UG',
    role: 'node_admin',
    is_utility: false,
    role_label: 'Permanent Secretary, Ministry of Water & Environment (Statutory Accounting Officer)',
    real_title_short: 'PS Water & Environment',
    hierarchy_level: 'tier5_perm_sec',
    escalation_rank: 5,
    officer_name: 'Alfred Okot Okidi (PS MoWE)',
  },
  'PS-MOICT-2026': {
    country: 'UG',
    dept: 'molg',
    scope: 'UG',
    role: 'node_admin',
    is_utility: false,
    role_label: 'Permanent Secretary, Ministry of ICT & National Guidance',
    real_title_short: 'PS ICT & Guidance',
    hierarchy_level: 'tier5_perm_sec',
    escalation_rank: 5,
    officer_name: 'Dr. Aminah Zawedde (PS MoICT)',
  },
  'PS-ICT-2026': {
    country: 'UG',
    dept: 'molg',
    scope: 'UG',
    role: 'node_admin',
    is_utility: false,
    role_label: 'Permanent Secretary, Ministry of ICT & National Guidance',
    real_title_short: 'PS ICT & Guidance',
    hierarchy_level: 'tier5_perm_sec',
    escalation_rank: 5,
    officer_name: 'Dr. Aminah Zawedde (PS MoICT)',
  },
  'UG-PS-FINANCE': {
    country: 'UG',
    dept: 'mofped',
    scope: 'UG',
    role: 'node_admin',
    is_utility: false,
    role_label: 'Permanent Secretary / Secretary to the Treasury (PS/ST), MoFPED',
    real_title_short: 'PS Finance (PS/ST)',
    hierarchy_level: 'tier5_perm_sec',
    escalation_rank: 5,
    officer_name: 'Secretary to the Treasury (MoFPED)',
  },
  'UG-MOFPED-ADMIN': {
    country: 'UG',
    dept: 'mofped',
    scope: 'UG',
    role: 'node_admin',
    is_utility: false,
    role_label: 'Permanent Secretary / Secretary to the Treasury (PS/ST), MoFPED',
    real_title_short: 'PS Finance (PS/ST)',
    hierarchy_level: 'tier5_perm_sec',
    escalation_rank: 5,
    officer_name: 'Director of Budget & Treasury (MoFPED)',
  },
  'PS-WORKS-2026': {
    country: 'UG',
    dept: 'kcca',
    scope: 'UG',
    role: 'node_admin',
    is_utility: false,
    role_label: 'Permanent Secretary, Ministry of Works & Transport (Statutory Accounting Officer)',
    real_title_short: 'PS Works & Transport',
    hierarchy_level: 'tier5_perm_sec',
    escalation_rank: 5,
    officer_name: 'Bageya Waiswa (PS MoWT)',
  },
  'UG-PS-WORKS': {
    country: 'UG',
    dept: 'kcca',
    scope: 'UG',
    role: 'node_admin',
    is_utility: false,
    role_label: 'Permanent Secretary, Ministry of Works & Transport',
    real_title_short: 'PS Works & Transport',
    hierarchy_level: 'tier5_perm_sec',
    escalation_rank: 5,
    officer_name: 'Accounting Officer (MoWT)',
  },
  'PS-HEALTH-2026': {
    country: 'UG',
    dept: 'molg',
    scope: 'UG',
    role: 'node_admin',
    is_utility: false,
    role_label: 'Permanent Secretary, Ministry of Health (Statutory Accounting Officer)',
    real_title_short: 'PS Health',
    hierarchy_level: 'tier5_perm_sec',
    escalation_rank: 5,
    officer_name: 'Dr. Diana Atwine (PS MoH)',
  },
  'UG-PS-HEALTH': {
    country: 'UG',
    dept: 'molg',
    scope: 'UG',
    role: 'node_admin',
    is_utility: false,
    role_label: 'Permanent Secretary, Ministry of Health',
    real_title_short: 'PS Health',
    hierarchy_level: 'tier5_perm_sec',
    escalation_rank: 5,
    officer_name: 'Accounting Officer (MoH)',
  },
  'PS-WATER-2026': {
    country: 'UG',
    dept: 'nwsc',
    scope: 'UG',
    role: 'node_admin',
    is_utility: false,
    role_label: 'Permanent Secretary, Ministry of Water & Environment (Statutory Accounting Officer)',
    real_title_short: 'PS Water & Environment',
    hierarchy_level: 'tier5_perm_sec',
    escalation_rank: 5,
    officer_name: 'Alfred Okot Okidi (PS MoWE)',
  },
  'UG-PS-WATER': {
    country: 'UG',
    dept: 'nwsc',
    scope: 'UG',
    role: 'node_admin',
    is_utility: false,
    role_label: 'Permanent Secretary, Ministry of Water & Environment',
    real_title_short: 'PS Water & Environment',
    hierarchy_level: 'tier5_perm_sec',
    escalation_rank: 5,
    officer_name: 'Accounting Officer (MoWE)',
  },
  'PS-OPM-2026': {
    country: 'UG',
    dept: 'opm',
    scope: 'UG',
    role: 'platform_admin',
    is_admin: true,
    is_superadmin: true,
    is_utility: false,
    role_label: 'Permanent Secretary, Office of the Prime Minister (National Government Superadmin · Vote 003)',
    real_title_short: 'PS OPM Superadmin',
    hierarchy_level: 'tier5_perm_sec',
    escalation_rank: 5,
    officer_name: 'Dunstan Balaba (PS OPM)',
  },
  'PS-OPM-01': {
    country: 'UG',
    dept: 'opm',
    scope: 'UG',
    role: 'platform_admin',
    is_admin: true,
    is_superadmin: true,
    is_utility: false,
    role_label: 'Permanent Secretary, Office of the Prime Minister (National Government Superadmin · Vote 003)',
    real_title_short: 'PS OPM Superadmin',
    hierarchy_level: 'tier5_perm_sec',
    escalation_rank: 5,
    officer_name: 'Dunstan Balaba (PS OPM)',
  },
  'NITA-TECH-01': {
    country: 'UG',
    dept: 'moict',
    scope: 'UG',
    role: 'read_only',
    is_admin: false,
    is_superadmin: false,
    is_utility: false,
    role_label: 'NITA-U / MoICT Technical & Infrastructure Admin (Gateways, Hosting & APIs — Zero Case Mutation Rights)',
    real_title_short: 'NITA-U Infra Admin',
    hierarchy_level: 'tier4_agency',
    escalation_rank: 4,
    officer_name: 'Dr. Hatwib Mugasa (ED NITA-U)',
  },
  'PS-ENERGY-2026': {
    country: 'UG',
    dept: 'umeme',
    scope: 'UG',
    role: 'node_admin',
    is_utility: false,
    role_label: 'Permanent Secretary, Ministry of Energy & Mineral Development',
    real_title_short: 'PS Energy & Minerals',
    hierarchy_level: 'tier5_perm_sec',
    escalation_rank: 5,
    officer_name: 'Irene Bateebe (PS MEMD)',
  },
  'PS-EDUCATION-2026': {
    country: 'UG',
    dept: 'molg',
    scope: 'UG',
    role: 'node_admin',
    is_utility: false,
    role_label: 'Permanent Secretary, Ministry of Education & Sports',
    real_title_short: 'PS Education & Sports',
    hierarchy_level: 'tier5_perm_sec',
    escalation_rank: 5,
    officer_name: 'Ketty Lamaro (PS MoES)',
  },
  'PS-PUBLICSERVICE-2026': {
    country: 'UG',
    dept: 'molg',
    scope: 'UG',
    role: 'platform_admin',
    is_utility: false,
    role_label: 'Permanent Secretary, Ministry of Public Service (Civil Service Accounting Officer)',
    real_title_short: 'PS Public Service',
    hierarchy_level: 'tier5_perm_sec',
    escalation_rank: 5,
    officer_name: 'Catherine Bitarakwate (PS MoPS)',
  },

  // --- TIER 4: SECTOR STATUTORY AGENCIES & UTILITY ACCOUNTING OFFICERS ---
  'UG-NWSC-ADMIN': {
    country: 'UG',
    dept: 'nwsc',
    scope: 'UG',
    role: 'node_admin',
    is_utility: true,
    role_label: 'Managing Director / Statutory Accounting Officer, NWSC',
    real_title_short: 'MD NWSC',
    hierarchy_level: 'tier4_agency',
    escalation_rank: 4,
    officer_name: 'Dr. Eng. Silver Mugisha (MD NWSC)',
  },
  'UG-UNRA-ADMIN': {
    country: 'UG',
    dept: 'kcca',
    scope: 'UG',
    role: 'node_admin',
    is_utility: false,
    role_label: 'Executive Director / Statutory Accounting Officer, UNRA',
    real_title_short: 'ED UNRA',
    hierarchy_level: 'tier4_agency',
    escalation_rank: 4,
    officer_name: 'Allen Kagina (ED UNRA)',
  },
  'UG-URA-ADMIN': {
    country: 'UG',
    dept: 'mofped',
    scope: 'UG',
    role: 'node_admin',
    is_utility: false,
    role_label: 'Commissioner General / Statutory Accounting Officer, URA',
    real_title_short: 'CG URA',
    hierarchy_level: 'tier4_agency',
    escalation_rank: 4,
    officer_name: 'John Rujoki Musinguzi (CG URA)',
  },
  'UG-POLICE-0011': {
    country: 'UG',
    dept: 'upf',
    scope: 'UG',
    role: 'node_admin',
    is_utility: false,
    role_label: 'Inspector General of Police (IGP) / Force Accounting Officer, UPF',
    real_title_short: 'IGP UPF',
    hierarchy_level: 'tier4_agency',
    escalation_rank: 4,
    officer_name: 'Abbas Byakagaba (IGP UPF)',
  },
  'UG-IGG-9999': {
    country: 'UG',
    dept: 'igg',
    scope: 'UG',
    role: 'node_admin',
    is_utility: false,
    role_label: 'Inspector General of Government (IGG) / Ombudsman Accounting Officer',
    real_title_short: 'IGG Ombudsman',
    hierarchy_level: 'tier4_agency',
    escalation_rank: 4,
    officer_name: 'Beti Kamya Turwomwe (IGG)',
  },
  'UG-UMEME-1104': {
    country: 'UG',
    dept: 'umeme',
    scope: 'nakawa',
    role: 'spokesperson',
    is_utility: true,
    role_label: 'Executive Director of Network Operations, Power Utility',
    real_title_short: 'Ops Lead (Power)',
    hierarchy_level: 'tier4_agency',
    escalation_rank: 4,
    officer_name: 'Area Engineering Lead (Power Utility)',
  },

  // --- TIER 3: HIGHER LOCAL GOVERNMENT (HLG) & CITY STATUTORY ACCOUNTING OFFICERS ---
  'UG-CAO-WAKISO': {
    country: 'UG',
    dept: 'molg',
    scope: 'wjk',
    role: 'node_admin',
    is_utility: false,
    role_label: 'Chief Administrative Officer (CAO) / Statutory Accounting Officer, Wakiso District',
    real_title_short: 'CAO Wakiso District',
    hierarchy_level: 'tier3_district_cao',
    escalation_rank: 3,
    officer_name: 'Alfred Malinga (CAO Wakiso)',
  },
  'UG-CAO-GULU': {
    country: 'UG',
    dept: 'molg',
    scope: 'gulu_d',
    role: 'node_admin',
    is_utility: false,
    role_label: 'Chief Administrative Officer (CAO) / Statutory Accounting Officer, Gulu District',
    real_title_short: 'CAO Gulu District',
    hierarchy_level: 'tier3_district_cao',
    escalation_rank: 3,
    officer_name: 'Ismail Ochengel (CAO Gulu)',
  },
  'UG-CAO-0001': {
    country: 'UG',
    dept: 'molg',
    scope: 'gulu_d',
    role: 'node_admin',
    is_utility: false,
    role_label: 'Chief Administrative Officer (CAO) / Statutory Accounting Officer, Gulu District',
    real_title_short: 'CAO Gulu District',
    hierarchy_level: 'tier3_district_cao',
    escalation_rank: 3,
    officer_name: 'CAO Gulu District Desk',
  },
  'UG-CAO-MUKONO': {
    country: 'UG',
    dept: 'molg',
    scope: 'wjk',
    role: 'node_admin',
    is_utility: false,
    role_label: 'Chief Administrative Officer (CAO) / Statutory Accounting Officer, Mukono District',
    real_title_short: 'CAO Mukono District',
    hierarchy_level: 'tier3_district_cao',
    escalation_rank: 3,
    officer_name: 'James Nkata (CAO Mukono)',
  },
  'UG-CAO-JINJA': {
    country: 'UG',
    dept: 'molg',
    scope: 'UG',
    role: 'node_admin',
    is_utility: false,
    role_label: 'Chief Administrative Officer (CAO) / Statutory Accounting Officer, Jinja District',
    real_title_short: 'CAO Jinja District',
    hierarchy_level: 'tier3_district_cao',
    escalation_rank: 3,
    officer_name: 'Lillian Nakamatte (CAO Jinja)',
  },
  'UG-CAO-MBARARA': {
    country: 'UG',
    dept: 'molg',
    scope: 'UG',
    role: 'node_admin',
    is_utility: false,
    role_label: 'Chief Administrative Officer (CAO) / Statutory Accounting Officer, Mbarara District',
    real_title_short: 'CAO Mbarara District',
    hierarchy_level: 'tier3_district_cao',
    escalation_rank: 3,
    officer_name: 'Edward Kasagara (CAO Mbarara)',
  },
  'UG-CAO-ARUA': {
    country: 'UG',
    dept: 'molg',
    scope: 'UG',
    role: 'node_admin',
    is_utility: false,
    role_label: 'Chief Administrative Officer (CAO) / Statutory Accounting Officer, Arua District',
    real_title_short: 'CAO Arua District',
    hierarchy_level: 'tier3_district_cao',
    escalation_rank: 3,
    officer_name: 'Jude Mark Bukenya (CAO Arua)',
  },
  'UG-CAO-KABALE': {
    country: 'UG',
    dept: 'molg',
    scope: 'UG',
    role: 'node_admin',
    is_utility: false,
    role_label: 'Chief Administrative Officer (CAO) / Statutory Accounting Officer, Kabale District',
    real_title_short: 'CAO Kabale District',
    hierarchy_level: 'tier3_district_cao',
    escalation_rank: 3,
    officer_name: 'Fred Kalyesubula (CAO Kabale)',
  },
  'UG-CAO-SOROTI': {
    country: 'UG',
    dept: 'molg',
    scope: 'UG',
    role: 'node_admin',
    is_utility: false,
    role_label: 'Chief Administrative Officer (CAO) / Statutory Accounting Officer, Soroti District',
    real_title_short: 'CAO Soroti District',
    hierarchy_level: 'tier3_district_cao',
    escalation_rank: 3,
    officer_name: 'Luke Lokuda (CAO Soroti)',
  },
  'UG-CAO-MOROTO': {
    country: 'UG',
    dept: 'molg',
    scope: 'UG',
    role: 'node_admin',
    is_utility: false,
    role_label: 'Chief Administrative Officer (CAO) / Statutory Accounting Officer, Moroto District',
    real_title_short: 'CAO Moroto District',
    hierarchy_level: 'tier3_district_cao',
    escalation_rank: 3,
    officer_name: 'Kosmas Ayepa (CAO Moroto)',
  },
  'UG-KCCA-ADMIN': {
    country: 'UG',
    dept: 'kcca',
    scope: 'kla',
    role: 'node_admin',
    is_utility: false,
    role_label: 'Executive Director / Capital City Accounting Officer, KCCA',
    real_title_short: 'ED KCCA (City Accounting Officer)',
    hierarchy_level: 'tier3_district_cao',
    escalation_rank: 3,
    officer_name: 'Executive Director (KCCA)',
  },
  'CD-ADMIN-0001': {
    country: 'UG',
    dept: 'kcca',
    scope: 'UG',
    role: 'platform_admin',
    is_utility: false,
    role_label: 'Capital City Accounting Officer / Oversight Desk',
    real_title_short: 'City Lead (KCCA)',
    hierarchy_level: 'tier3_district_cao',
    escalation_rank: 3,
    officer_name: 'Director of Engineering & Technical Services (KCCA)',
  },
  'UG-CITY-TC-GULU': {
    country: 'UG',
    dept: 'molg',
    scope: 'gulu_d',
    role: 'node_admin',
    is_utility: false,
    role_label: 'City Town Clerk / Statutory Accounting Officer, Gulu City Council',
    real_title_short: 'City Town Clerk (Gulu City)',
    hierarchy_level: 'tier3_district_cao',
    escalation_rank: 3,
    officer_name: 'Isheka Mugabi (City Town Clerk Gulu)',
  },
  'UG-CITY-TC-JINJA': {
    country: 'UG',
    dept: 'molg',
    scope: 'UG',
    role: 'node_admin',
    is_utility: false,
    role_label: 'City Town Clerk / Statutory Accounting Officer, Jinja City Council',
    real_title_short: 'City Town Clerk (Jinja City)',
    hierarchy_level: 'tier3_district_cao',
    escalation_rank: 3,
    officer_name: 'Edward Lwanga (City Town Clerk Jinja)',
  },
  'UG-CITY-TC-MBARARA': {
    country: 'UG',
    dept: 'molg',
    scope: 'UG',
    role: 'node_admin',
    is_utility: false,
    role_label: 'City Town Clerk / Statutory Accounting Officer, Mbarara City Council',
    real_title_short: 'City Town Clerk (Mbarara City)',
    hierarchy_level: 'tier3_district_cao',
    escalation_rank: 3,
    officer_name: 'Assy Abireebe (City Town Clerk Mbarara)',
  },

  // --- TIER 2: LOWER LOCAL GOVERNMENT (LLG) ACCOUNTING OFFICERS (SUB-COUNTY SAS & TOWN CLERKS) ---
  'UG-SAS-KAMPALA-CENTRAL': {
    country: 'UG',
    dept: 'kcca',
    scope: 'kla',
    role: 'node_admin',
    is_utility: false,
    role_label: 'Senior Assistant Secretary (SAS) / LLG Accounting Officer, Kampala Central Division',
    real_title_short: 'SAS Central Division',
    hierarchy_level: 'tier2_subcounty',
    escalation_rank: 2,
    officer_name: 'Senior Assistant Secretary Desk (Central)',
  },
  'UG-SAS-GULU-WEST': {
    country: 'UG',
    dept: 'molg',
    scope: 'gulu_d',
    role: 'node_admin',
    is_utility: false,
    role_label: 'Senior Assistant Secretary (SAS) / Sub-County Accounting Officer, Bardege-Layibi',
    real_title_short: 'SAS Bardege-Layibi',
    hierarchy_level: 'tier2_subcounty',
    escalation_rank: 2,
    officer_name: 'Sub-County Chief / SAS Desk (Bardege)',
  },
  'UG-SAS-WAKISO': {
    country: 'UG',
    dept: 'molg',
    scope: 'wjk',
    role: 'node_admin',
    is_utility: false,
    role_label: 'Senior Assistant Secretary (SAS) / Sub-County Chief, Wakiso Sub-County',
    real_title_short: 'SAS Wakiso Sub-County',
    hierarchy_level: 'tier2_subcounty',
    escalation_rank: 2,
    officer_name: 'Sub-County Chief Desk (Wakiso)',
  },
  'UG-SAS-KIRA': {
    country: 'UG',
    dept: 'molg',
    scope: 'wjk',
    role: 'node_admin',
    is_utility: false,
    role_label: 'Senior Assistant Secretary (SAS) / Division Clerk, Kira Municipality',
    real_title_short: 'SAS Kira Division',
    hierarchy_level: 'tier2_subcounty',
    escalation_rank: 2,
    officer_name: 'Senior Assistant Secretary (Kira)',
  },
  'UG-SAS-MBALE': {
    country: 'UG',
    dept: 'molg',
    scope: 'UG',
    role: 'node_admin',
    is_utility: false,
    role_label: 'Senior Assistant Secretary (SAS) / Sub-County Chief, Mbale Northern Division',
    real_title_short: 'SAS Mbale Northern',
    hierarchy_level: 'tier2_subcounty',
    escalation_rank: 2,
    officer_name: 'Sub-County Chief Desk (Mbale)',
  },
  'UG-TC-NAKAWA': {
    country: 'UG',
    dept: 'kcca',
    scope: 'nakawa',
    role: 'node_admin',
    is_utility: false,
    role_label: 'Town Clerk / LLG Accounting Officer, Nakawa Urban Division',
    real_title_short: 'Town Clerk (Nakawa)',
    hierarchy_level: 'tier2_subcounty',
    escalation_rank: 2,
    officer_name: 'Division Town Clerk (Nakawa)',
  },
  'UG-TC-KAWEMPE': {
    country: 'UG',
    dept: 'kcca',
    scope: 'kawempe',
    role: 'node_admin',
    is_utility: false,
    role_label: 'Town Clerk / LLG Accounting Officer, Kawempe Urban Division',
    real_title_short: 'Town Clerk (Kawempe)',
    hierarchy_level: 'tier2_subcounty',
    escalation_rank: 2,
    officer_name: 'Division Town Clerk (Kawempe)',
  },
  'UG-TC-MAKINDYE': {
    country: 'UG',
    dept: 'kcca',
    scope: 'makindye',
    role: 'node_admin',
    is_utility: false,
    role_label: 'Town Clerk / LLG Accounting Officer, Makindye Urban Division',
    real_title_short: 'Town Clerk (Makindye)',
    hierarchy_level: 'tier2_subcounty',
    escalation_rank: 2,
    officer_name: 'Division Town Clerk (Makindye)',
  },
  'UG-TC-RUBAGA': {
    country: 'UG',
    dept: 'kcca',
    scope: 'rubaga',
    role: 'node_admin',
    is_utility: false,
    role_label: 'Town Clerk / LLG Accounting Officer, Rubaga Urban Division',
    real_title_short: 'Town Clerk (Rubaga)',
    hierarchy_level: 'tier2_subcounty',
    escalation_rank: 2,
    officer_name: 'Division Town Clerk (Rubaga)',
  },

  // --- TIER 1: LOWEST ACCOUNTING LIAISON & FIELD OFFICERS (PARISH CHIEFS & TOWN AGENTS) ---
  'UG-PARISH-NAKASERO': {
    country: 'UG',
    dept: 'kcca',
    scope: 'kla',
    role: 'spokesperson',
    is_utility: false,
    role_label: 'Parish Chief / Town Agent (Lowest Grassroots Accounting Officer Liaison), Nakasero Parish',
    real_title_short: 'Parish Chief (Nakasero)',
    hierarchy_level: 'tier1_parish',
    escalation_rank: 1,
    officer_name: 'Town Agent Desk (Nakasero)',
  },
  'UG-PARISH-BUKOTO': {
    country: 'UG',
    dept: 'kcca',
    scope: 'nakawa',
    role: 'spokesperson',
    is_utility: false,
    role_label: 'Parish Chief / Town Agent (Lowest Grassroots Accounting Officer Liaison), Bukoto II Parish',
    real_title_short: 'Parish Chief (Bukoto II)',
    hierarchy_level: 'tier1_parish',
    escalation_rank: 1,
    officer_name: 'Town Agent Desk (Bukoto II)',
  },
  'UG-PARISH-GULU-BAR': {
    country: 'UG',
    dept: 'molg',
    scope: 'gulu_d',
    role: 'spokesperson',
    is_utility: false,
    role_label: 'Parish Chief (Lowest Grassroots Accounting Officer Liaison), Bardege Central Parish',
    real_title_short: 'Parish Chief (Bardege)',
    hierarchy_level: 'tier1_parish',
    escalation_rank: 1,
    officer_name: 'Parish Chief Desk (Bardege)',
  },
  'UG-PARISH-KIRA': {
    country: 'UG',
    dept: 'molg',
    scope: 'wjk',
    role: 'spokesperson',
    is_utility: false,
    role_label: 'Parish Chief / Town Agent, Kira Ward / Parish',
    real_title_short: 'Parish Chief (Kira)',
    hierarchy_level: 'tier1_parish',
    escalation_rank: 1,
    officer_name: 'Town Agent Desk (Kira)',
  },
  'UG-PARISH-ENTEBBE': {
    country: 'UG',
    dept: 'molg',
    scope: 'wjk',
    role: 'spokesperson',
    is_utility: false,
    role_label: 'Parish Chief / Town Agent, Kitoro Central Parish',
    real_title_short: 'Parish Agent (Kitoro Entebbe)',
    hierarchy_level: 'tier1_parish',
    escalation_rank: 1,
    officer_name: 'Town Agent Desk (Entebbe Kitoro)',
  },
  'UG-PARISH-JINJA': {
    country: 'UG',
    dept: 'molg',
    scope: 'UG',
    role: 'spokesperson',
    is_utility: false,
    role_label: 'Parish Chief / Town Agent, Walukuba West Parish',
    real_title_short: 'Parish Agent (Walukuba Jinja)',
    hierarchy_level: 'tier1_parish',
    escalation_rank: 1,
    officer_name: 'Parish Chief Desk (Walukuba)',
  },
  'UG-PARISH-MBARARA': {
    country: 'UG',
    dept: 'molg',
    scope: 'UG',
    role: 'spokesperson',
    is_utility: false,
    role_label: 'Parish Chief, Kamukuzi Ward / Parish',
    real_title_short: 'Parish Chief (Kamukuzi Mbarara)',
    hierarchy_level: 'tier1_parish',
    escalation_rank: 1,
    officer_name: 'Parish Chief Desk (Kamukuzi)',
  },
  'UG-PARISH-ARUA': {
    country: 'UG',
    dept: 'molg',
    scope: 'UG',
    role: 'spokesperson',
    is_utility: false,
    role_label: 'Parish Chief, Arua Hill Central Parish',
    real_title_short: 'Parish Chief (Arua Hill)',
    hierarchy_level: 'tier1_parish',
    escalation_rank: 1,
    officer_name: 'Parish Chief Desk (Arua Hill)',
  },

  // Legacy & Specific Desks
  'PRJ-PERF-KPV89826': { country: 'UG', dept: 'kcca', scope: 'nakawa', role: 'spokesperson', is_utility: true },
  'UG-KCCA-2847': { country: 'UG', dept: 'kcca', scope: 'nakawa', role: 'spokesperson', is_utility: false, role_label: 'Nakawa Works Liaison', real_title_short: 'Works Officer (Nakawa)' },
  'UG-KCCA-3301': { country: 'UG', dept: 'kcca', scope: 'kawempe', role: 'spokesperson', is_utility: false, role_label: 'Kawempe Public Health Lead', real_title_short: 'Health Lead (Kawempe)' },
  'UG-NWSC-3391': { country: 'UG', dept: 'nwsc', scope: 'wjk', role: 'spokesperson', is_utility: false, role_label: 'NWSC Area Branch Manager (Wakiso)', real_title_short: 'NWSC Wakiso Lead' },
  'UG-RDC-READ': { country: 'UG', dept: 'kcca', scope: 'kla', role: 'read_only', is_utility: false, role_label: 'Resident District Commissioner (RDC) Oversight Desk', real_title_short: 'RDC Office' },

  // =========================================================================
  // COMPLETE STATUTORY GOVERNMENT TEAM SIMULATION ROSTER (PARISH TO APEX PS)
  // Tested & Verified Codes for Grassroots, Sub-County, District & Apex Oversight
  // =========================================================================
  'LC1-CHAIR-01': {
    country: 'UG',
    dept: 'molg',
    scope: 'UG',
    role: 'spokesperson',
    is_utility: false,
    role_label: 'LC1 Village Chairperson Desk · Frontline Village Baraza & Notices',
    real_title_short: 'LC1 CHAIRPERSON',
    hierarchy_level: 'tier1_parish',
    escalation_rank: 1,
    officer_name: 'Kigozi Lawrence (LC1 Chairperson, Nakasero Village)',
  },
  'PARISH-CHIEF-01': {
    country: 'UG',
    dept: 'molg',
    scope: 'UG',
    role: 'spokesperson',
    is_utility: false,
    role_label: 'Parish Chief Desk · Lowest Statutory Accounting Officer (PFMA S.45)',
    real_title_short: 'PARISH CHIEF',
    hierarchy_level: 'tier1_parish',
    escalation_rank: 1,
    officer_name: 'Namyalo Christine (Parish Chief & PDM SACCO Registrar, Nakasero Parish)',
  },
  'VHT-COORD-01': {
    country: 'UG',
    dept: 'moh_ug',
    scope: 'UG',
    role: 'spokesperson',
    is_utility: false,
    role_label: 'Village Health Team (VHT) Coordinator Desk · Immunization & Health Alerts',
    real_title_short: 'VHT COORDINATOR',
    hierarchy_level: 'tier1_parish',
    escalation_rank: 1,
    officer_name: 'Dr. Nabukalu Sarah (Village Health Team Coordinator)',
  },
  'PARISH-WOMEN-01': {
    country: 'UG',
    dept: 'molg',
    scope: 'UG',
    role: 'spokesperson',
    is_utility: false,
    role_label: 'Parish Youth & Women Representative Desk · Affirmative Action & Mobilization',
    real_title_short: 'YOUTH & WOMEN REP',
    hierarchy_level: 'tier1_parish',
    escalation_rank: 1,
    officer_name: 'Akello Harriet (Parish Youth & Women Council Representative)',
  },
  'CDO-OFFICER-01': {
    country: 'UG',
    dept: 'molg',
    scope: 'UG',
    role: 'spokesperson',
    is_utility: false,
    role_label: 'Community Development Officer (CDO) Desk · Community Services & Group Registrations',
    real_title_short: 'CDO OFFICER',
    hierarchy_level: 'tier2_subcounty',
    escalation_rank: 2,
    officer_name: 'Mugisha Robert (Community Development Officer - CDO)',
  },
  'TOWN-CLERK-01': {
    country: 'UG',
    dept: 'molg',
    scope: 'UG',
    role: 'node_admin',
    is_utility: false,
    role_label: 'Division Town Clerk Desk · LLG Statutory Accounting Officer',
    real_title_short: 'TOWN CLERK / SAS',
    hierarchy_level: 'tier2_subcounty',
    escalation_rank: 2,
    is_admin: true,
    officer_name: 'Kavuma David (Division Town Clerk / Sub-County Chief)',
  },
  'LC3-CHAIR-01': {
    country: 'UG',
    dept: 'molg',
    scope: 'UG',
    role: 'spokesperson',
    is_utility: false,
    role_label: 'LC3 Sub-County Chairperson Desk · LLG Political Leadership & Baraza',
    real_title_short: 'LC3 CHAIRPERSON',
    hierarchy_level: 'tier2_subcounty',
    escalation_rank: 2,
    officer_name: 'Hon. Ssempijja Ronald (LC3 Sub-County Chairperson)',
  },
  'RDC-SECURITY-01': {
    country: 'UG',
    dept: 'molg',
    scope: 'UG',
    role: 'read_only',
    is_utility: false,
    role_label: 'Resident District Commissioner (RDC) Desk · Presidency Security & PDM Oversight',
    real_title_short: 'RDC OVERSIGHT (RO)',
    hierarchy_level: 'tier3_district_cao',
    escalation_rank: 3,
    officer_name: 'Col. Fred Mwesigwa (Resident District Commissioner - RDC)',
  },
  'LC5-CHAIR-01': {
    country: 'UG',
    dept: 'molg',
    scope: 'UG',
    role: 'spokesperson',
    is_utility: false,
    role_label: 'LC5 District Chairperson Desk · HLG Political Executive & Council Oversight',
    real_title_short: 'LC5 CHAIRPERSON',
    hierarchy_level: 'tier3_district_cao',
    escalation_rank: 3,
    officer_name: 'Hon. Matovu Patrick (LC5 District Chairperson)',
  },
  'DISTRICT-CAO-01': {
    country: 'UG',
    dept: 'molg',
    scope: 'UG',
    role: 'node_admin',
    is_utility: false,
    role_label: 'Chief Administrative Officer (CAO) Desk · HLG Statutory Accounting Officer',
    real_title_short: 'DISTRICT CAO',
    hierarchy_level: 'tier3_district_cao',
    escalation_rank: 3,
    is_admin: true,
    officer_name: 'Bwambale Godfrey (Chief Administrative Officer - CAO)',
  },
  'DISTRICT-PRO-01': {
    country: 'UG',
    dept: 'molg',
    scope: 'UG',
    role: 'spokesperson',
    is_utility: false,
    role_label: 'District Media Desk & PRO · Civic Information & Public Affairs',
    real_title_short: 'MEDIA DESK / PRO',
    hierarchy_level: 'tier3_district_cao',
    escalation_rank: 3,
    officer_name: 'Atuhaire Brenda (District Communications Officer & PRO)',
  },
  'PS-MOLG-01': {
    country: 'UG',
    dept: 'molg',
    scope: 'UG',
    role: 'node_admin',
    is_utility: false,
    role_label: 'Permanent Secretary, Ministry of Local Government · Local Gov Domain Admin (Vote 011)',
    real_title_short: 'PS MoLG (Local Gov)',
    hierarchy_level: 'tier5_perm_sec',
    escalation_rank: 5,
    is_admin: true,
    is_superadmin: false,
    officer_name: 'Ben Kumumanya (PS MoLG)',
  },
  // =========================================================================
  // KENYA (KE) ACCOUNTING OFFICERS ESCALATION CHAIN
  // =========================================================================
  'PS-KE-OP-2026': { country: 'KE', dept: 'op_ke', scope: 'KE', role: 'platform_admin', is_utility: false, is_admin: true, is_superadmin: true, officer_name: 'Felix Koskei', role_label: 'Chief of Staff & Head of the Public Service · National Gov Superadmin', real_title_short: 'Head of Public Service', hierarchy_level: 'tier5_perm_sec', escalation_rank: 5 },
  'KE-PS-TREASURY': { country: 'KE', dept: 'treasury_ke', scope: 'KE', role: 'node_admin', is_utility: false, is_admin: true, is_superadmin: false, officer_name: 'Dr. Chris Kiptoo', role_label: 'Principal Secretary, The National Treasury', real_title_short: 'PS National Treasury', hierarchy_level: 'tier5_perm_sec', escalation_rank: 5 },
  'KE-PS-DEVOLUTION': { country: 'KE', dept: 'devolution_ke', scope: 'KE', role: 'node_admin', is_utility: false, is_admin: true, is_superadmin: false, officer_name: 'Teresia Mbaika', role_label: 'Principal Secretary, State Department for Devolution (Local Gov Domain Admin)', real_title_short: 'PS Devolution (47 Counties)', hierarchy_level: 'tier5_perm_sec', escalation_rank: 5 },
  'KE-ICTA-TECH-01': { country: 'KE', dept: 'ict', scope: 'KE', role: 'read_only', is_utility: false, is_admin: false, is_superadmin: false, officer_name: 'CEO ICT Authority (NOFBI)', role_label: 'Technical & Infrastructure Admin (e-Citizen & Gateways — Zero Case Mutation)', real_title_short: 'ICTA Infra Admin', hierarchy_level: 'tier5_perm_sec', escalation_rank: 5 },
  'KE-CECM-NBO': { country: 'KE', dept: 'ncc', scope: 'nbo', role: 'node_admin', is_utility: false, role_label: 'County Executive Committee Member (CECM) / County Accounting Officer, Nairobi', real_title_short: 'CECM Finance (Nairobi)', hierarchy_level: 'tier3_district_cao', escalation_rank: 3 },
  'KE-SUBCOUNTY-01': { country: 'KE', dept: 'ncc', scope: 'wstl', role: 'node_admin', is_utility: false, role_label: 'Sub-County Administrator (LLG Accounting Officer), Westlands', real_title_short: 'Sub-County Admin (Westlands)', hierarchy_level: 'tier2_subcounty', escalation_rank: 2 },
  'KE-WARD-4410': { country: 'KE', dept: 'ncc', scope: 'kiti', role: 'spokesperson', is_utility: false, role_label: 'Ward Administrator (Lowest Grassroots Accounting Officer Liaison), Kitengela', real_title_short: 'Ward Admin (Kitengela)', hierarchy_level: 'tier1_parish', escalation_rank: 1 },
  'KE-KPLC-ADMIN': { country: 'KE', dept: 'kplc', scope: 'KE', role: 'node_admin', is_utility: true, role_label: 'Managing Director & CEO, Kenya Power (KPLC)', real_title_short: 'MD Kenya Power', hierarchy_level: 'tier4_agency', escalation_rank: 4 },
  'KE-POWER-9912': { country: 'KE', dept: 'kplc', scope: 'kiti', role: 'spokesperson', is_utility: true },
  'KE-NWSC-2210': { country: 'KE', dept: 'nwco_ke', scope: 'wstl', role: 'spokesperson', is_utility: true },
  'KE-EACC-0011': { country: 'KE', dept: 'eacc_ke', scope: 'KE', role: 'read_only', is_utility: false, targetView: 'gov_audit', real_title_short: 'EACC / CAJ Watchdog', role_label: 'EACC & Ombudsman (CAJ) Integrity Portal' },
  'KE-EACC-9999': { country: 'KE', dept: 'eacc_ke', scope: 'KE', role: 'read_only', is_utility: false, targetView: 'gov_audit', real_title_short: 'EACC / CAJ Watchdog', role_label: 'EACC & Commission on Administrative Justice (Ch. 15 Watchdog)' },

  // =========================================================================
  // RWANDA (RW) ACCOUNTING OFFICERS ESCALATION CHAIN
  // =========================================================================
  'PS-RW-PRIMATURE-2026': { country: 'RW', dept: 'primature_rw', scope: 'RW', role: 'platform_admin', is_utility: false, is_admin: true, is_superadmin: true, officer_name: 'Cabinet Secretary (Primature)', role_label: 'Cabinet Secretary, Office of the Prime Minister · National Gov Superadmin', real_title_short: 'Primature Superadmin', hierarchy_level: 'tier5_perm_sec', escalation_rank: 5 },
  'RW-PS-MINALOC': { country: 'RW', dept: 'minaloc', scope: 'RW', role: 'node_admin', is_utility: false, is_admin: true, is_superadmin: false, officer_name: 'Permanent Secretary (MINALOC)', role_label: 'Permanent Secretary, Ministry of Local Government (MINALOC Local Gov Domain)', real_title_short: 'PS MINALOC (Local Gov)', hierarchy_level: 'tier5_perm_sec', escalation_rank: 5 },
  'RW-RISA-TECH-01': { country: 'RW', dept: 'minict', scope: 'RW', role: 'read_only', is_utility: false, is_admin: false, is_superadmin: false, officer_name: 'CEO RISA / MINICT', role_label: 'Technical & Infrastructure Admin (Irembo & RISA Gateways — Zero Case Mutation)', real_title_short: 'RISA Infra Admin', hierarchy_level: 'tier5_perm_sec', escalation_rank: 5 },
  'RW-OMB-9999': { country: 'RW', dept: 'ombudsman_rw', scope: 'RW', role: 'read_only', is_utility: false, targetView: 'gov_audit', real_title_short: 'Ombudsman (RW)', role_label: "Office of the Ombudsman (Urwego rw'Umuvunyi · Art. 139)" },
  'RW-MAYOR-KIGALI': { country: 'RW', dept: 'cob_rw', scope: 'kigali', role: 'node_admin', is_utility: false, role_label: 'Mayor of the City of Kigali (Meya w\'Umujyi wa Kigali)', real_title_short: 'City Mayor (Kigali)', hierarchy_level: 'tier4_agency', escalation_rank: 4 },
  'RW-MAYOR-GASABO': { country: 'RW', dept: 'cob_rw', scope: 'gasabo', role: 'node_admin', is_utility: false, role_label: 'District Mayor & Executive Secretary, Gasabo District', real_title_short: 'Mayor (Gasabo)', hierarchy_level: 'tier3_district_cao', escalation_rank: 3 },
  'RW-MAYOR-NYARU': { country: 'RW', dept: 'cob_rw', scope: 'nyarugenge', role: 'node_admin', is_utility: false, role_label: 'District Mayor & Executive Secretary, Nyarugenge District', real_title_short: 'Mayor (Nyarugenge)', hierarchy_level: 'tier3_district_cao', escalation_rank: 3 },
  'RW-SECTOR-REMER': { country: 'RW', dept: 'cob_rw', scope: 'remera', role: 'spokesperson', is_utility: false, role_label: 'Sector Executive Secretary (Umunyamabanga Nshingwabikorwa), Remera Sector', real_title_short: 'Sector ES (Remera)', hierarchy_level: 'tier2_subcounty', escalation_rank: 2 },
  'RW-SECTOR-KIMI': { country: 'RW', dept: 'cob_rw', scope: 'kimironko', role: 'spokesperson', is_utility: false, role_label: 'Sector Executive Secretary (Umunyamabanga Nshingwabikorwa), Kimironko Sector', real_title_short: 'Sector ES (Kimironko)', hierarchy_level: 'tier2_subcounty', escalation_rank: 2 },
  'RW-CELL-RUKIRI': { country: 'RW', dept: 'cob_rw', scope: 'rukiri_i', role: 'spokesperson', is_utility: false, role_label: 'Cell Executive Secretary (Umunyamabanga Nshingwabikorwa w\'Akagari), Rukiri I', real_title_short: 'Cell ES (Rukiri I)', hierarchy_level: 'tier1_parish', escalation_rank: 1 },
  'RW-REG-6610': { country: 'RW', dept: 'reg', scope: 'RW', role: 'node_admin', is_utility: true, role_label: 'Chief Executive Officer, Rwanda Energy Group (REG)', real_title_short: 'CEO REG Rwanda', hierarchy_level: 'tier4_agency', escalation_rank: 4 },
  'RW-WASAC-4420': { country: 'RW', dept: 'wasac', scope: 'RW', role: 'node_admin', is_utility: true, role_label: 'Managing Director, Water & Sanitation Corporation (WASAC)', real_title_short: 'MD WASAC Rwanda', hierarchy_level: 'tier4_agency', escalation_rank: 4 },
  'RW-RNP-9911': { country: 'RW', dept: 'rnp', scope: 'RW', role: 'node_admin', is_utility: false, role_label: 'Inspector General of Police (IGP) / Traffic Division, Rwanda National Police', real_title_short: 'IGP / Traffic RNP', hierarchy_level: 'tier4_agency', escalation_rank: 4 },
  'RW-RGB-5501': { country: 'RW', dept: 'rgb_rw', scope: 'RW', role: 'node_admin', is_utility: false, role_label: 'Chief Executive Officer, Rwanda Governance Board (RGB)', real_title_short: 'CEO RGB (Auditor)', hierarchy_level: 'tier5_perm_sec', escalation_rank: 5 },

  // =========================================================================
  // NIGERIA (NG) ACCOUNTING OFFICERS ESCALATION CHAIN
  // =========================================================================
  'PS-OSGF-NG-2026': { country: 'NG', dept: 'osgf', scope: 'NG', role: 'platform_admin', is_utility: false, is_admin: true, is_superadmin: true, role_label: 'Secretary to the Government of the Federation (OSGF) · National Gov Superadmin', real_title_short: 'SGF / OSGF Superadmin', hierarchy_level: 'tier5_perm_sec', escalation_rank: 5 },
  'NG-PS-WORKS': { country: 'NG', dept: 'works', scope: 'NG', role: 'node_admin', is_utility: false, is_admin: true, is_superadmin: false, role_label: 'Permanent Secretary, Federal Ministry of Works', real_title_short: 'PS Works (Federal)', hierarchy_level: 'tier5_perm_sec', escalation_rank: 5 },
  'NG-PS-FINANCE': { country: 'NG', dept: 'finance', scope: 'NG', role: 'node_admin', is_utility: false, is_admin: true, is_superadmin: false, role_label: 'Permanent Secretary, Federal Ministry of Finance', real_title_short: 'PS Finance (Federal)', hierarchy_level: 'tier5_perm_sec', escalation_rank: 5 },
  'NG-NITDA-TECH-01': { country: 'NG', dept: 'ict', scope: 'NG', role: 'read_only', is_utility: false, is_admin: false, is_superadmin: false, role_label: 'Director-General NITDA (Infra Admin — Zero Case Mutation)', real_title_short: 'NITDA Infra Admin', hierarchy_level: 'tier5_perm_sec', escalation_rank: 5 },
  'NG-PCC-9999': { country: 'NG', dept: 'pcc_ng', scope: 'NG', role: 'read_only', is_utility: false, targetView: 'gov_audit', real_title_short: 'PCC / ICPC Watchdog', role_label: 'Public Complaints Commission (PCC) & ICPC' },
  'NG-CHAIRMAN-IKEJA': { country: 'NG', dept: 'lasg', scope: 'ikeja', role: 'node_admin', is_utility: false, role_label: 'Executive Chairman / Accounting Officer, Ikeja Local Government Area (LGA)', real_title_short: 'LGA Chairman (Ikeja)', hierarchy_level: 'tier3_district_cao', escalation_rank: 3 },
  'NG-WARD-2200': { country: 'NG', dept: 'lasg', scope: 'opebi', role: 'spokesperson', is_utility: false, role_label: 'Ward Administrative Officer (Lowest Grassroots Accounting Liaison), Opebi Ward', real_title_short: 'Ward Admin (Opebi)', hierarchy_level: 'tier1_parish', escalation_rank: 1 },

  // =========================================================================
  // GHANA (GH) ACCOUNTING OFFICERS ESCALATION CHAIN
  // =========================================================================
  'OHCS-GH-2026': { country: 'GH', dept: 'ohcs_gh', scope: 'GH', role: 'platform_admin', is_utility: false, is_admin: true, is_superadmin: true, role_label: 'Head of the Civil Service (OHCS) · National Gov Superadmin', real_title_short: 'OHCS Superadmin', hierarchy_level: 'tier5_perm_sec', escalation_rank: 5 },
  'GH-CD-LOCALGOV': { country: 'GH', dept: 'mlgdrd', scope: 'GH', role: 'node_admin', is_utility: false, is_admin: true, is_superadmin: false, role_label: 'Chief Director (Permanent Secretary), Ministry of Local Government & Rural Dev (Local Gov Domain)', real_title_short: 'Chief Director MLGRD', hierarchy_level: 'tier5_perm_sec', escalation_rank: 5 },
  'GH-CD-FINANCE': { country: 'GH', dept: 'finance', scope: 'GH', role: 'node_admin', is_utility: false, is_admin: true, is_superadmin: false, role_label: 'Chief Director (Permanent Secretary), Ministry of Finance', real_title_short: 'Chief Director MoF', hierarchy_level: 'tier5_perm_sec', escalation_rank: 5 },
  'GH-NITA-TECH-01': { country: 'GH', dept: 'ict', scope: 'GH', role: 'read_only', is_utility: false, is_admin: false, is_superadmin: false, role_label: 'Director-General NITA-GH (Infra Admin — Zero Case Mutation)', real_title_short: 'NITA-GH Infra Admin', hierarchy_level: 'tier5_perm_sec', escalation_rank: 5 },
  'GH-CHRAJ-9999': { country: 'GH', dept: 'chraj_gh', scope: 'GH', role: 'read_only', is_utility: false, targetView: 'gov_audit', real_title_short: 'CHRAJ Watchdog', role_label: 'CHRAJ Ombudsman & Anti-Corruption Portal (Ch. 18)' },
  'GH-MCE-ACCRA': { country: 'GH', dept: 'ecg', scope: 'GH', role: 'node_admin', is_utility: false, role_label: 'Municipal Coordinating Director (MCD) / Accounting Officer, Accra Metropolitan', real_title_short: 'MCD Accra Metro', hierarchy_level: 'tier3_district_cao', escalation_rank: 3 },
  'GH-ASSY-7712': { country: 'GH', dept: 'ecg', scope: 'osu_klottey', role: 'spokesperson', is_utility: false, role_label: 'Zonal Unit Committee Chairman (Lowest Grassroots Accounting Liaison), Osu Klottey', real_title_short: 'Unit Chair (Osu Klottey)', hierarchy_level: 'tier1_parish', escalation_rank: 1 },
  'GH-ECG-8801': { country: 'GH', dept: 'ecg', scope: 'GH', role: 'node_admin', is_utility: false },

  // =========================================================================
  // TANZANIA (TZ) ACCOUNTING OFFICERS ESCALATION CHAIN
  // =========================================================================
  'PS-PMO-TZ-2026': { country: 'TZ', dept: 'pmo_tz', scope: 'TZ', role: 'platform_admin', is_utility: false, is_admin: true, is_superadmin: true, role_label: 'Permanent Secretary, Office of the Prime Minister (PMO Tanzania) · National Gov Superadmin', real_title_short: 'PS PMO Tanzania', hierarchy_level: 'tier5_perm_sec', escalation_rank: 5 },
  'TZ-PS-TAMISEMI': { country: 'TZ', dept: 'tamisemi', scope: 'TZ', role: 'node_admin', is_utility: false, is_admin: true, is_superadmin: false, role_label: 'Permanent Secretary, PO-RALG TAMISEMI (Local Gov Domain)', real_title_short: 'Katibu Mkuu TAMISEMI', hierarchy_level: 'tier5_perm_sec', escalation_rank: 5 },
  'TZ-PS-TREASURY': { country: 'TZ', dept: 'finance', scope: 'TZ', role: 'node_admin', is_utility: false, is_admin: true, is_superadmin: false, role_label: 'Permanent Secretary / Paymaster General, Ministry of Finance', real_title_short: 'Katibu Mkuu Hazina', hierarchy_level: 'tier5_perm_sec', escalation_rank: 5 },
  'TZ-EGA-TECH-01': { country: 'TZ', dept: 'ict', scope: 'TZ', role: 'read_only', is_utility: false, is_admin: false, is_superadmin: false, role_label: 'Director-General e-GA (Infra Admin — Zero Case Mutation)', real_title_short: 'e-GA Infra Admin', hierarchy_level: 'tier5_perm_sec', escalation_rank: 5 },
  'TZ-PCCB-9999': { country: 'TZ', dept: 'pccb_tz', scope: 'TZ', role: 'read_only', is_utility: false, targetView: 'gov_audit', real_title_short: 'TAKUKURU / CHRAGG', role_label: 'TAKUKURU (PCCB) & CHRAGG Ombudsman Watchdog' },
  'TZ-DED-ILALA': { country: 'TZ', dept: 'tanesco', scope: 'TZ', role: 'node_admin', is_utility: false, role_label: 'District Executive Director (DED) / Statutory Accounting Officer, Ilala Municipal', real_title_short: 'DED Ilala Municipal', hierarchy_level: 'tier3_district_cao', escalation_rank: 3 },
  'TZ-WARD-1100': { country: 'TZ', dept: 'tanesco', scope: 'kivukoni', role: 'spokesperson', is_utility: false, role_label: 'Ward Executive Officer (WEO) (Lowest Grassroots Accounting Liaison), Kivukoni', real_title_short: 'Afisa Mtendaji Kata (Kivukoni)', hierarchy_level: 'tier1_parish', escalation_rank: 1 },

  // =========================================================================
  // SOUTH AFRICA (ZA) ACCOUNTING OFFICERS ESCALATION CHAIN
  // =========================================================================
  'DG-DPME-ZA-2026': { country: 'ZA', dept: 'dpme_za', scope: 'ZA', role: 'platform_admin', is_utility: false, is_admin: true, is_superadmin: true, role_label: 'Director-General, The Presidency (DPME) · National Gov Superadmin', real_title_short: 'DG DPME Presidency', hierarchy_level: 'tier5_perm_sec', escalation_rank: 5 },
  'ZA-DG-COGTA': { country: 'ZA', dept: 'cogta', scope: 'ZA', role: 'node_admin', is_utility: false, is_admin: true, is_superadmin: false, role_label: 'Director-General, Cooperative Governance & Traditional Affairs (Local Gov Domain)', real_title_short: 'DG COGTA', hierarchy_level: 'tier5_perm_sec', escalation_rank: 5 },
  'ZA-DG-TREASURY': { country: 'ZA', dept: 'finance', scope: 'ZA', role: 'node_admin', is_utility: false, is_admin: true, is_superadmin: false, role_label: 'Director-General / National Accounting Officer, National Treasury', real_title_short: 'DG National Treasury', hierarchy_level: 'tier5_perm_sec', escalation_rank: 5 },
  'ZA-SITA-TECH-01': { country: 'ZA', dept: 'ict', scope: 'ZA', role: 'read_only', is_utility: false, is_admin: false, is_superadmin: false, role_label: 'MD SITA (Infra Admin — Zero Case Mutation)', real_title_short: 'SITA Infra Admin', hierarchy_level: 'tier5_perm_sec', escalation_rank: 5 },
  'ZA-PPSA-9999': { country: 'ZA', dept: 'ppsa_za', scope: 'ZA', role: 'read_only', is_utility: false, targetView: 'gov_audit', real_title_short: 'Public Protector', role_label: 'Public Protector South Africa (Ch. 9 Watchdog)' },
  'ZA-MM-JOBURG': { country: 'ZA', dept: 'joburg_water', scope: 'region_a', role: 'node_admin', is_utility: false, role_label: 'City Manager / Statutory Accounting Officer, City of Johannesburg', real_title_short: 'City Manager (Joburg)', hierarchy_level: 'tier3_district_cao', escalation_rank: 3 },
  'ZA-WARD-2200': { country: 'ZA', dept: 'joburg_water', scope: 'region_a', role: 'spokesperson', is_utility: false, role_label: 'Ward Councillor / Community Officer (Lowest Local Liaison), Region A', real_title_short: 'Ward Officer (Region A)', hierarchy_level: 'tier1_parish', escalation_rank: 1 },

  // Other Global / International Desks
  'ET-KEBELE-3300': { country: 'ET', dept: 'eeu', scope: 'woreda_01', role: 'spokesperson', is_utility: false },
  'EG-WARD-4400': { country: 'EG', dept: 'eehc', scope: 'nasr_city', role: 'spokesperson', is_utility: false },
  'SN-COMM-5500': { country: 'SN', dept: 'senelec', scope: 'plateau', role: 'spokesperson', is_utility: false },
  'ZM-WARD-6600': { country: 'ZM', dept: 'zesco', scope: 'kabwata', role: 'spokesperson', is_utility: false },
  'ZW-WARD-7700': { country: 'ZW', dept: 'zetdc', scope: 'ward_1', role: 'spokesperson', is_utility: false },
  'US-DIST-8800': { country: 'US', dept: 'dot_us', scope: 'manhattan', role: 'spokesperson', is_utility: false },
  'GB-WARD-9900': { country: 'GB', dept: 'council_uk', scope: 'holborn', role: 'spokesperson', is_utility: false },
  'IN-PANCH-1010': { country: 'IN', dept: 'djb', scope: 'connaught_place', role: 'spokesperson', is_utility: false },

  // =========================================================================
  // NON-GOVERNMENT APPOINTED ENTITIES (CIVIL SOCIETY, PRIVATE SECTOR, NGOS, CONTRACTORS & UTILITIES)
  // =========================================================================

  // --- CATEGORY 1: CIVIL SOCIETY ORGANIZATIONS & NGOS (CSOs / WATCHDOGS) ---
  'NGO-TI-UG': {
    country: 'UG',
    dept: 'ti_ug',
    scope: 'UG',
    role: 'spokesperson',
    is_utility: true,
    role_label: 'Civil Society Transparency Lead, Transparency International Uganda',
    real_title_short: 'CSO Lead (Transparency Int.)',
    entity_type: 'non_government_entity',
    entity_category: 'ngo_civil_society',
    organization_name: 'Transparency International Uganda (CSO / NGO)',
    officer_name: 'Peter Wandera (Executive Director, TI Uganda)',
  },
  'NGO-RED-CROSS-UG': {
    country: 'UG',
    dept: 'redcross_ug',
    scope: 'UG',
    role: 'spokesperson',
    is_utility: true,
    role_label: 'Emergency Operations Director, Uganda Red Cross Society',
    real_title_short: 'Ops Director (Red Cross UG)',
    entity_type: 'non_government_entity',
    entity_category: 'ngo_civil_society',
    organization_name: 'Uganda Red Cross Society (Humanitarian NGO)',
    officer_name: 'Robert Kwesiga (Secretary General, Red Cross)',
  },
  'NGO-ACTIONAID-UG': {
    country: 'UG',
    dept: 'actionaid_ug',
    scope: 'UG',
    role: 'spokesperson',
    is_utility: true,
    role_label: 'Civic Governance Coordinator, ActionAid Uganda',
    real_title_short: 'Civic Lead (ActionAid)',
    entity_type: 'non_government_entity',
    entity_category: 'ngo_civil_society',
    organization_name: 'ActionAid Uganda (Civic Rights & NGO Desk)',
    officer_name: 'Arthur Larok (Country Director, ActionAid)',
  },
  'NGO-WATERAID-EA': {
    country: 'UG',
    dept: 'wateraid_ea',
    scope: 'UG',
    role: 'spokesperson',
    is_utility: true,
    role_label: 'Public Sanitation Monitoring Director, WaterAid East Africa',
    real_title_short: 'Sanitation Lead (WaterAid)',
    entity_type: 'non_government_entity',
    entity_category: 'ngo_civil_society',
    organization_name: 'WaterAid East Africa (Civil Sanitation Oversight)',
    officer_name: 'Jane Nabakooza (Program Lead, WaterAid)',
  },
  'NGO-TI-KE': {
    country: 'KE',
    dept: 'ti_ke',
    scope: 'KE',
    role: 'spokesperson',
    is_utility: true,
    role_label: 'Civic Transparency Director, Transparency International Kenya',
    real_title_short: 'CSO Director (TI Kenya)',
    entity_type: 'non_government_entity',
    entity_category: 'ngo_civil_society',
    organization_name: 'Transparency International Kenya (CSO)',
    officer_name: 'Sheila Masinde (Executive Director, TI Kenya)',
  },
  'NGO-SERAP-NG': {
    country: 'NG',
    dept: 'serap_ng',
    scope: 'NG',
    role: 'spokesperson',
    is_utility: true,
    role_label: 'Public Accountability Lead, SERAP Nigeria',
    real_title_short: 'Accountability Lead (SERAP)',
    entity_type: 'non_government_entity',
    entity_category: 'ngo_civil_society',
    organization_name: 'Socio-Economic Rights & Accountability Project (SERAP)',
    officer_name: 'Kolawole Oluwadare (Deputy Director, SERAP)',
  },
  'NGO-OUTA-ZA': {
    country: 'ZA',
    dept: 'outa_za',
    scope: 'ZA',
    role: 'spokesperson',
    is_utility: true,
    role_label: 'Civil Oversight & Anti-Corruption Officer, OUTA South Africa',
    real_title_short: 'Civil Lead (OUTA SA)',
    entity_type: 'non_government_entity',
    entity_category: 'ngo_civil_society',
    organization_name: 'Organisation Undoing Tax Abuse (OUTA)',
    officer_name: 'Wayne Duvenage (CEO, OUTA)',
  },

  // --- CATEGORY 2: PRIVATE INFRASTRUCTURE & CIVIL ENGINEERING CONTRACTORS ---
  'CTR-STERLING-CIVIL': {
    country: 'UG',
    dept: 'sterling_ctr',
    scope: 'nakawa',
    role: 'spokesperson',
    is_utility: true,
    role_label: 'Managing Director & Prime Contractor, Sterling Civil Works Ltd',
    real_title_short: 'Prime Contractor (Sterling)',
    entity_type: 'non_government_entity',
    entity_category: 'private_contractor',
    organization_name: 'Sterling Civil Works Ltd (Infrastructure Contractor)',
    officer_name: 'Eng. Patrick Batumbya (Sterling Civil)',
  },
  'CTR-ROKO-UG': {
    country: 'UG',
    dept: 'roko_ctr',
    scope: 'UG',
    role: 'spokesperson',
    is_utility: true,
    role_label: 'Chief Operations Officer, Roko Construction Ltd',
    real_title_short: 'COO (Roko Construction)',
    entity_type: 'non_government_entity',
    entity_category: 'private_contractor',
    organization_name: 'Roko Construction Ltd (Civil Engineering Contractor)',
    officer_name: 'Mark Koehler (Managing Director, Roko)',
  },
  'CTR-DOTT-SERVICES': {
    country: 'UG',
    dept: 'dott_ctr',
    scope: 'UG',
    role: 'spokesperson',
    is_utility: true,
    role_label: 'Chief Technical Director, Dott Services Ltd',
    real_title_short: 'Technical Director (Dott Services)',
    entity_type: 'non_government_entity',
    entity_category: 'private_contractor',
    organization_name: 'Dott Services Ltd (Highways Contractor)',
    officer_name: 'Eng. Maheswara Reddy (Dott Services)',
  },
  'CTR-BUILDTECH-EA': {
    country: 'UG',
    dept: 'buildtech_ea',
    scope: 'wjk',
    role: 'spokesperson',
    is_utility: true,
    role_label: 'Urban Works Project Lead, BuildTech Infrastructure Africa',
    real_title_short: 'Project Lead (BuildTech)',
    entity_type: 'non_government_entity',
    entity_category: 'private_contractor',
    organization_name: 'BuildTech Infrastructure Ltd (Contractor)',
    officer_name: 'Eng. Moses Mugisha (BuildTech Africa)',
  },
  'CTR-JULIUS-BERGER-NG': {
    country: 'NG',
    dept: 'julius_berger',
    scope: 'NG',
    role: 'spokesperson',
    is_utility: true,
    role_label: 'Lead Civil Works Engineer, Julius Berger Nigeria PLC',
    real_title_short: 'Chief Engineer (Julius Berger)',
    entity_type: 'non_government_entity',
    entity_category: 'private_contractor',
    organization_name: 'Julius Berger Nigeria PLC (Contractor)',
    officer_name: 'Eng. Lars Richter (Julius Berger)',
  },
  'CTR-WBHO-ZA': {
    country: 'ZA',
    dept: 'wbho_ctr',
    scope: 'ZA',
    role: 'spokesperson',
    is_utility: true,
    role_label: 'Infrastructure Division Director, WBHO Construction Pty Ltd',
    real_title_short: 'Division Director (WBHO)',
    entity_type: 'non_government_entity',
    entity_category: 'private_contractor',
    organization_name: 'WBHO Construction Pty Ltd (Contractor)',
    officer_name: 'Wolfgang Neff (WBHO Projects)',
  },

  // --- CATEGORY 3: PRIVATE TELECOMS, ISPS & OFF-GRID CLEAN ENERGY ---
  'TEL-MTN-UG-CORP': {
    country: 'UG',
    dept: 'mtn_ug',
    scope: 'UG',
    role: 'node_admin',
    is_utility: true,
    role_label: 'Chief Enterprise & Infrastructure Officer, MTN Uganda Limited',
    real_title_short: 'Chief Enterprise (MTN UG)',
    entity_type: 'non_government_entity',
    entity_category: 'private_utility_telecom',
    organization_name: 'MTN Uganda Limited (Telecom & ISP)',
    officer_name: 'Sylvia Mulinge (CEO, MTN Uganda)',
  },
  'TEL-AIRTEL-UG-OPS': {
    country: 'UG',
    dept: 'airtel_ug',
    scope: 'UG',
    role: 'spokesperson',
    is_utility: true,
    role_label: 'Director of Fiber & Public Utility Coordination, Airtel Uganda',
    real_title_short: 'Fiber Director (Airtel UG)',
    entity_type: 'non_government_entity',
    entity_category: 'private_utility_telecom',
    organization_name: 'Airtel Uganda Limited (Telecom & Fiber)',
    officer_name: 'Manoj Murali (Managing Director, Airtel UG)',
  },
  'TEL-SAFARICOM-KE-OPS': {
    country: 'KE',
    dept: 'safaricom',
    scope: 'KE',
    role: 'node_admin',
    is_utility: true,
    role_label: 'Director Sustainable Infrastructure & IoT, Safaricom PLC',
    real_title_short: 'Director IoT & Fiber (Safaricom)',
    entity_type: 'non_government_entity',
    entity_category: 'private_utility_telecom',
    organization_name: 'Safaricom PLC (Telecom & M-Pesa)',
    officer_name: 'Peter Ndegwa (CEO, Safaricom)',
  },
  'ISP-LIQUID-TECH-EA': {
    country: 'UG',
    dept: 'liquid_ug',
    scope: 'UG',
    role: 'spokesperson',
    is_utility: true,
    role_label: 'Metropolitan Network Infrastructure Manager, Liquid Tech',
    real_title_short: 'Network Manager (Liquid Tech)',
    entity_type: 'non_government_entity',
    entity_category: 'private_utility_telecom',
    organization_name: 'Liquid Intelligent Technologies (Metro Fiber)',
    officer_name: 'Dennis Kahindi (Liquid Tech EA)',
  },
  'ENG-SOLARNOW-UG': {
    country: 'UG',
    dept: 'solarnow_ug',
    scope: 'UG',
    role: 'spokesperson',
    is_utility: true,
    role_label: 'Director Rural Electrification & Solar Microgrids, SolarNow',
    real_title_short: 'Solar Director (SolarNow)',
    entity_type: 'non_government_entity',
    entity_category: 'private_utility_telecom',
    organization_name: 'SolarNow Uganda (Clean Power Mini-Grids)',
    officer_name: 'Willem Nolens (CEO, SolarNow)',
  },

  // --- CATEGORY 4: COMMERCIAL ENTERPRISES, CORPORATE CSR & BUSINESS CHAMBERS ---
  'CSR-STANBIC-UG': {
    country: 'UG',
    dept: 'stanbic',
    scope: 'UG',
    role: 'spokesperson',
    is_utility: true,
    role_label: 'Head of Sustainability & Community CSR, Stanbic Bank Uganda',
    real_title_short: 'Head CSR (Stanbic Bank)',
    entity_type: 'non_government_entity',
    entity_category: 'commercial_corporate',
    organization_name: 'Stanbic Bank Uganda Ltd (Corporate CSR)',
    officer_name: 'Cathy Adengo (Head Sustainability, Stanbic)',
  },
  'CSR-MUKWANO-GRP': {
    country: 'UG',
    dept: 'mukwano_csr',
    scope: 'UG',
    role: 'spokesperson',
    is_utility: true,
    role_label: 'Industrial Zone Environmental Officer, Mukwano Group',
    real_title_short: 'CSR Officer (Mukwano)',
    entity_type: 'non_government_entity',
    entity_category: 'commercial_corporate',
    organization_name: 'Mukwano Group Industries (Corporate CSR)',
    officer_name: 'Alykhan Karmali (Mukwano Group)',
  },
  'CSR-EQUITY-BANK-UG': {
    country: 'UG',
    dept: 'equity_ug',
    scope: 'UG',
    role: 'spokesperson',
    is_utility: true,
    role_label: 'Community Development Director, Equity Bank Foundation',
    real_title_short: 'Director (Equity Foundation)',
    entity_type: 'non_government_entity',
    entity_category: 'commercial_corporate',
    organization_name: 'Equity Bank Foundation (Community SME & CSR)',
    officer_name: 'Anthony Kituuka (MD, Equity Uganda)',
  },
  'BUS-KACITA-TRADERS': {
    country: 'UG',
    dept: 'kacita_ug',
    scope: 'kla',
    role: 'spokesperson',
    is_utility: true,
    role_label: 'Secretary General, Kampala City Traders Association (KACITA)',
    real_title_short: 'Sec Gen (KACITA Traders)',
    entity_type: 'non_government_entity',
    entity_category: 'commercial_corporate',
    organization_name: 'Kampala City Traders Association (Business Hub)',
    officer_name: 'Thaddeus Musoke Nagenda (Chairman, KACITA)',
  },
  'BUS-PSFU-ADVOCACY': {
    country: 'UG',
    dept: 'psfu_ug',
    scope: 'UG',
    role: 'spokesperson',
    is_utility: true,
    role_label: 'Chief Policy & Business Environment Officer, PSFU Uganda',
    real_title_short: 'Policy Officer (PSFU)',
    entity_type: 'non_government_entity',
    entity_category: 'commercial_corporate',
    organization_name: 'Private Sector Foundation Uganda',
    officer_name: 'Stephen Asiimwe (CEO, PSFU)',
  },
  'BUS-KNCCI-KE': {
    country: 'KE',
    dept: 'kncci_ke',
    scope: 'KE',
    role: 'spokesperson',
    is_utility: true,
    role_label: 'President & Chief Liaison, Kenya Chamber of Commerce (KNCCI)',
    real_title_short: 'President (KNCCI Chamber)',
    entity_type: 'non_government_entity',
    entity_category: 'commercial_corporate',
    organization_name: 'Kenya National Chamber of Commerce & Industry',
    officer_name: 'Erick Rutto (President, KNCCI)',
  },

  // --- CATEGORY 5: COMMUNITY-BASED (CBOs) & FAITH-BASED ORGANIZATIONS (FBOs) ---
  'FBO-IRCU-UG': {
    country: 'UG',
    dept: 'ircu_fbo',
    scope: 'UG',
    role: 'spokesperson',
    is_utility: true,
    role_label: 'Secretary General, Inter-Religious Council of Uganda (IRCU)',
    real_title_short: 'Sec Gen (IRCU FBO)',
    entity_type: 'non_government_entity',
    entity_category: 'faith_cbo',
    organization_name: 'Inter-Religious Council of Uganda (FBO)',
    officer_name: 'Joshua Kitakule (Sec Gen, IRCU)',
  },
  'FBO-CARITAS-UG': {
    country: 'UG',
    dept: 'caritas_ug',
    scope: 'UG',
    role: 'spokesperson',
    is_utility: true,
    role_label: 'National Director, Caritas Uganda (Catholic Secretariat)',
    real_title_short: 'National Director (Caritas)',
    entity_type: 'non_government_entity',
    entity_category: 'faith_cbo',
    organization_name: 'Caritas Uganda (Faith-Based Aid & Development)',
    officer_name: 'Msgr. Francis Ndamira (Director, Caritas)',
  },
  'CBO-ROTARY-KAMPALA': {
    country: 'UG',
    dept: 'rotary_kla',
    scope: 'kla',
    role: 'spokesperson',
    is_utility: true,
    role_label: 'Civic Water & Community Projects Director, Rotary Club Kampala',
    real_title_short: 'Projects Lead (Rotary Club)',
    entity_type: 'non_government_entity',
    entity_category: 'faith_cbo',
    organization_name: 'Rotary Club of Kampala (Civic Service CBO)',
    officer_name: 'Rotary District 9213 / 9214 Project Secretariat',
  },

  // --- CATEGORY 6: ACADEMIC INSTITUTIONS, URBAN LABS & RESEARCH THINK TANKS ---
  'ACA-MAK-URBANLAB': {
    country: 'UG',
    dept: 'mak_urbanlab',
    scope: 'UG',
    role: 'spokesperson',
    is_utility: true,
    role_label: 'Lead Urban Action Research Fellow, Makerere University Urban Action Lab',
    real_title_short: 'Lead Researcher (Mak UrbanLab)',
    entity_type: 'non_government_entity',
    entity_category: 'academic_research',
    organization_name: 'Makerere University Urban Action Lab',
    officer_name: 'Prof. Shuaib Lwasa (Makerere Urban Action Lab)',
  },
  'ACA-EPRC-THINKTANK': {
    country: 'UG',
    dept: 'eprc_ug',
    scope: 'UG',
    role: 'spokesperson',
    is_utility: true,
    role_label: 'Senior Policy Analyst, Economic Policy Research Centre (EPRC)',
    real_title_short: 'Senior Analyst (EPRC)',
    entity_type: 'non_government_entity',
    entity_category: 'academic_research',
    organization_name: 'Economic Policy Research Centre',
    officer_name: 'Dr. Sarah Ssewanyana (Executive Director, EPRC)',
  },

  // --- CATEGORY 7: TRANSPORT ASSOCIATIONS, STAGE SACCOS & COOPERATIVES ---
  'TRN-BODA-UNION-UG': {
    country: 'UG',
    dept: 'boda_union_ug',
    scope: 'UG',
    role: 'spokesperson',
    is_utility: true,
    role_label: 'National Chairman, National Boda Boda Transporters Union',
    real_title_short: 'National Chair (Boda Union)',
    entity_type: 'non_government_entity',
    entity_category: 'transport_cooperative',
    organization_name: 'National Boda Boda Transporters Union',
    officer_name: 'Charles Ndugwa (Chairman, Boda Union)',
  },
  'TRN-KOTSA-TAXI-UG': {
    country: 'UG',
    dept: 'kotsa_taxi',
    scope: 'kla',
    role: 'spokesperson',
    is_utility: true,
    role_label: 'Executive Operations Lead, Kampala Operational Taxi Stages (KOTSA)',
    real_title_short: 'Ops Lead (KOTSA Taxi SACCO)',
    entity_type: 'non_government_entity',
    entity_category: 'transport_cooperative',
    organization_name: 'Kampala Operational Taxi Stages Association',
    officer_name: 'Mustafa Mayambala (Chairman, KOTSA)',
  },
  'TRN-MATATU-MOA-KE': {
    country: 'KE',
    dept: 'matatu_moa',
    scope: 'KE',
    role: 'spokesperson',
    is_utility: true,
    role_label: 'Chairman & Public Transit Liaison, Matatu Owners Association',
    real_title_short: 'Chairman (Matatu MOA)',
    entity_type: 'non_government_entity',
    entity_category: 'transport_cooperative',
    organization_name: 'Matatu Owners Association (Public Transit SACCO)',
    officer_name: 'Albert Karakacha (Chairman, MOA Kenya)',
  },
  'TRN-SANTACO-TAXI-ZA': {
    country: 'ZA',
    dept: 'santaco_za',
    scope: 'ZA',
    role: 'spokesperson',
    is_utility: true,
    role_label: 'Chief Operations Officer, South African National Taxi Council',
    real_title_short: 'COO (SANTACO Taxi)',
    entity_type: 'non_government_entity',
    entity_category: 'transport_cooperative',
    organization_name: 'SA National Taxi Council (Transit SACCO)',
    officer_name: 'Phillip Taaibosch (President, SANTACO)',
  },

  // --- CATEGORY 8: EDUCATION & ACADEMIC PROVIDERS ---
  'SCH-GAYAZA-01': {
    country: 'UG',
    dept: 'gayaza_hs',
    scope: 'wakiso',
    role: 'node_admin',
    is_admin: true,
    is_utility: true,
    role_label: 'Head Teacher & Academic Administrator, Gayaza High School',
    real_title_short: 'Head Teacher (Gayaza High)',
    entity_type: 'non_government_entity',
    entity_category: 'education',
    organization_name: 'Gayaza High School (Secondary Education)',
    officer_name: 'Robinah Kizito (Head Teacher, Gayaza High)',
    hierarchy_level: 'tier4_agency',
    escalation_rank: 4,
    staff_role: 'owner_admin',
    seat_limit: 10,
  },
  'SCH-NAMAGUNGA-01': {
    country: 'UG',
    dept: 'namagunga',
    scope: 'mukono',
    role: 'node_admin',
    is_admin: true,
    is_utility: true,
    role_label: "Headmistress & Statutory Principal, Mt. St. Mary's Namagunga",
    real_title_short: 'Headmistress (Namagunga)',
    entity_type: 'non_government_entity',
    entity_category: 'education',
    organization_name: "Mount Saint Mary's College Namagunga",
    officer_name: "Sr. Mary Grace Akello (Headmistress, Mt. St. Mary's)",
    hierarchy_level: 'tier4_agency',
    escalation_rank: 4,
    staff_role: 'owner_admin',
    seat_limit: 10,
  },
  'SCH-MAK-UNIV': {
    country: 'UG',
    dept: 'mak_univ',
    scope: 'kla',
    role: 'spokesperson',
    is_utility: true,
    role_label: 'Academic Registrar & Student Welfare Desk, Makerere University',
    real_title_short: 'Registrar (Makerere Univ)',
    entity_type: 'non_government_entity',
    entity_category: 'education',
    organization_name: 'Makerere University (Higher Education)',
    officer_name: 'Prof. Barnabas Nawangwe (Vice Chancellor, Makerere)',
  },

  // --- CATEGORY 9: HEALTHCARE FACILITIES & CLINICS ---
  'HOSP-MULAGO-01': {
    country: 'UG',
    dept: 'mulago_hosp',
    scope: 'kla',
    role: 'spokesperson',
    is_utility: true,
    role_label: 'Clinical Director & Patient Triage Lead, Mulago National Referral Hospital',
    real_title_short: 'Clinical Lead (Mulago Referral)',
    entity_type: 'non_government_entity',
    entity_category: 'health',
    organization_name: 'Mulago National Referral Hospital',
    officer_name: 'Dr. Rosemary Byanyima (Executive Director, Mulago)',
  },
  'HOSP-NAKASERO': {
    country: 'UG',
    dept: 'nakasero_hosp',
    scope: 'kla',
    role: 'spokesperson',
    is_utility: true,
    role_label: 'Chief Medical Officer & Patient Ombudsman, Nakasero Hospital Ltd',
    real_title_short: 'CMO (Nakasero Hospital)',
    entity_type: 'non_government_entity',
    entity_category: 'health',
    organization_name: 'Nakasero Hospital (Private Healthcare)',
    officer_name: 'Dr. Edward Rukwaro (Medical Director, Nakasero)',
  },

  // --- CATEGORY 10: FOOD & DINING / HOSPITALITY ---
  'RES-JAVA-KLA': {
    country: 'UG',
    dept: 'java_house_ug',
    scope: 'kla',
    role: 'spokesperson',
    is_utility: true,
    role_label: 'Quality Assurance & Customer Relations Lead, Java House Kampala',
    real_title_short: 'QA Lead (Java House)',
    entity_type: 'non_government_entity',
    entity_category: 'food_dining',
    organization_name: 'Java House Uganda (Restaurant & Café)',
    officer_name: 'Brenda Nalubega (Country Operations Lead, Java House)',
  },
  'RES-CAFE-JAVAS': {
    country: 'UG',
    dept: 'cafe_javas',
    scope: 'kla',
    role: 'node_admin',
    is_admin: true,
    is_utility: true,
    role_label: 'Food Hygiene & Guest Satisfaction Lead, Café Javas (CJ\'s)',
    real_title_short: 'Guest Lead (Café Javas)',
    entity_type: 'non_government_entity',
    entity_category: 'food_dining',
    organization_name: "Café Javas Restaurants & Bakeries (Mandela Group)",
    officer_name: 'Faruq Mandela (Head of Customer Experience, CJ)',
    hierarchy_level: 'tier4_agency',
    escalation_rank: 4,
    staff_role: 'owner_admin',
    seat_limit: 10,
  },
  'RES-CJ-KLA': {
    country: 'UG',
    dept: 'cafe_javas',
    scope: 'kla',
    role: 'node_admin',
    is_admin: true,
    is_utility: true,
    role_label: "Managing Lead, Café Javas (CJ's)",
    real_title_short: "Lead (Café Javas / CJ's)",
    entity_type: 'non_government_entity',
    entity_category: 'food_dining',
    organization_name: "Café Javas Restaurants & Bakeries (Mandela Group)",
    officer_name: 'Faruq Mandela (Head of Customer Experience, CJ)',
    hierarchy_level: 'tier4_agency',
    escalation_rank: 4,
    staff_role: 'owner_admin',
    seat_limit: 10,
  },
  'KFC-UG-MAIN': {
    country: 'UG',
    dept: 'kfc_ug',
    scope: 'UG',
    role: 'platform_admin',
    is_admin: true,
    is_superadmin: true,
    is_branch_manager: false,
    is_utility: true,
    role_label: 'Corporate Superadmin & Country Director, KFC Uganda (Main Branch HQ)',
    real_title_short: 'Country Superadmin (KFC)',
    entity_type: 'non_government_entity',
    entity_category: 'food_dining',
    organization_name: 'KFC Uganda (National HQ & Main Branch)',
    officer_name: 'Arthur Sempebwa (Country Operations Director, KFC)',
    hierarchy_level: 'tier4_agency',
    escalation_rank: 4,
    staff_role: 'owner_admin',
    seat_limit: 50,
  },
  'KFC-MBARARA-MGR': {
    country: 'UG',
    dept: 'kfc_ug',
    scope: 'kfc-mbarara-mgr',
    role: 'node_admin',
    is_admin: true,
    is_superadmin: false,
    is_branch_manager: true,
    is_utility: true,
    branch_id: 'kfc-mbarara',
    branch_name: 'KFC Mbarara Branch',
    branch_district: 'Mbarara',
    branch_subcounty: 'Mbarara City South',
    branch_parish: 'Kakoba Parish',
    role_label: 'Branch Manager, KFC Mbarara Branch',
    real_title_short: 'Branch Manager (KFC Mbarara)',
    entity_type: 'non_government_entity',
    entity_category: 'food_dining',
    organization_name: 'KFC Uganda (KFC Mbarara Branch)',
    officer_name: 'Duncan Mugume (Branch Manager, Mbarara)',
    hierarchy_level: 'tier2_subcounty',
    escalation_rank: 2,
    staff_role: 'branch_manager',
    duty_station: 'Mbarara High Street, Opposite Stanbic Bank',
    contact_phone: '+256 779 812 400',
    seat_limit: 8,
  },

  // --- CATEGORY 11: BANKING, SACCOS & FINANCIAL SERVICES ---
  'BNK-STANBIC-01': {
    country: 'UG',
    dept: 'bou_ug',
    scope: 'kla',
    role: 'spokesperson',
    is_utility: true,
    role_label: 'Consumer Protection & Dispute Resolution Officer, Stanbic Bank Uganda',
    real_title_short: 'Ombudsman (Stanbic Bank)',
    entity_type: 'non_government_entity',
    entity_category: 'banking_finance',
    organization_name: 'Stanbic Bank Uganda Ltd (Commercial Banking)',
    officer_name: 'Anne Juuko / Mumba Kalifungwa (Executive Leadership, Stanbic)',
  },
  'BNK-CENTENARY': {
    country: 'UG',
    dept: 'bou_ug',
    scope: 'UG',
    role: 'spokesperson',
    is_utility: true,
    is_admin: true,
    role_label: 'Rural Banking & Microfinance Customer Desk, Centenary Bank',
    real_title_short: 'Consumer Desk (Centenary)',
    entity_type: 'non_government_entity',
    entity_category: 'banking_finance',
    organization_name: 'Centenary Rural Development Bank Ltd',
    officer_name: 'Fabian Kasi (Managing Director, Centenary Bank)',
    professional_identity: 'Rural Banking & Microfinance Desk Director',
  },

  // --- CATEGORY 12: RETAIL SHOPS, SUPERMARKETS & WHOLESALE TRADERS ---
  'SHOP-KIKUBO-01': {
    country: 'UG',
    dept: 'kcca',
    scope: 'kla',
    role: 'spokesperson',
    is_utility: true,
    is_admin: true,
    role_label: 'Proprietor & General Merchant, Kikuubo Wholesale & Retail Traders Hub',
    real_title_short: 'Proprietor (Kikuubo Traders)',
    entity_type: 'non_government_entity',
    entity_category: 'retail_shops',
    organization_name: 'Kikuubo Wholesale & Retail Traders Hub',
    officer_name: 'Godfrey Kayongo (Proprietor & Trade Association Lead)',
    professional_identity: 'Wholesale & Retail Merchant / Proprietor',
    business_typology: 'Wholesale & Retail Commercial Trading Depot',
  },
  'SHOP-QUICKMART-01': {
    country: 'KE',
    dept: 'nairobi',
    scope: 'nairobi',
    role: 'spokesperson',
    is_utility: true,
    is_admin: true,
    role_label: 'Store Operations & Customer Experience Manager, Quickmart Supermarket',
    real_title_short: 'Store Manager (Quickmart)',
    entity_type: 'non_government_entity',
    entity_category: 'retail_shops',
    organization_name: 'Quickmart Supermarket (Nairobi CBD Branch)',
    officer_name: 'Faith Muthoni (Store General Manager)',
    professional_identity: 'Supermarket Store General Manager',
    business_typology: 'Supermarket & FMCG Retail Branch',
  },

  // --- CATEGORY 13: BARS, NIGHTCLUBS, LOUNGES & ENTERTAINMENT ---
  'BAR-HAVANA-KLA': {
    country: 'UG',
    dept: 'kcca',
    scope: 'kla',
    role: 'spokesperson',
    is_utility: true,
    is_admin: true,
    role_label: 'Managing Director & Venue Proprietor, Havana Bar & Lounge Kololo',
    real_title_short: 'Owner / MD (Havana Lounge)',
    entity_type: 'non_government_entity',
    entity_category: 'nightlife_bars',
    organization_name: 'Havana Bar, Restaurant & Sports Lounge',
    officer_name: 'Patrick Banya (Proprietor & Managing Director)',
    professional_identity: 'Bar & Hospitality Venue Owner / Proprietor',
    business_typology: 'Bar, Nightclub & Sports Lounge',
  },
  'BAR-ALCHEMIST-NRB': {
    country: 'KE',
    dept: 'nairobi',
    scope: 'nairobi',
    role: 'spokesperson',
    is_utility: true,
    is_admin: true,
    role_label: 'Venue General Manager & Community Relations, The Alchemist Bar',
    real_title_short: 'GM (The Alchemist)',
    entity_type: 'non_government_entity',
    entity_category: 'nightlife_bars',
    organization_name: 'The Alchemist Bar & Creative Hub (Westlands)',
    officer_name: 'Peng Chen / Michelle Slater (Venue Operations)',
    professional_identity: 'Entertainment Venue Director',
    business_typology: 'Cultural Lounge & Arts Bar',
  },

  // --- CATEGORY 14: PHARMACIES, DRUG SHOPS & CHEMISTS ---
  'PHARM-GOODLIFE-01': {
    country: 'UG',
    dept: 'nda_ug',
    scope: 'kla',
    role: 'spokesperson',
    is_utility: true,
    is_admin: true,
    role_label: 'Supervising Pharmacist & Quality Dispenser, GoodLife Pharmacy',
    real_title_short: 'Lead Pharmacist (GoodLife)',
    entity_type: 'non_government_entity',
    entity_category: 'pharmacy_chemists',
    organization_name: 'GoodLife Pharmacy & Drug Dispensary',
    officer_name: 'Pharm. Derrick Tumwesigye (Head of Dispensing)',
    professional_identity: 'Supervising Pharmacist / Pharmacy Owner',
    business_typology: 'Community Pharmacy & Medical Drug Shop',
  },

  // --- CATEGORY 15: GARAGES, AUTO MECHANICS & ARTISANS ---
  'GAR-EXPRESS-01': {
    country: 'UG',
    dept: 'kcca',
    scope: 'kla',
    role: 'spokesperson',
    is_utility: true,
    is_admin: true,
    role_label: 'Chief Auto Electrician & Master Mechanic, Express Motor Works',
    real_title_short: 'Master Mechanic (Express Auto)',
    entity_type: 'non_government_entity',
    entity_category: 'artisans_garages',
    organization_name: 'Express Motor Works & Artisans Workshop Hub',
    officer_name: 'Eng. Isaac Katende (Chief Mechanic & Founder)',
    professional_identity: 'Auto Garage Proprietor / Master Craftsman',
    business_typology: 'Automotive Repair & Metal Fabrication Workshop',
  },
};

// Auto-populate sovereign credentials in GOV_CODES for every global country in COUNTRIES after module initialization
queueMicrotask(() => {
  if (!COUNTRIES) return;
  Object.entries(COUNTRIES).forEach(([code, info]) => {
    const hasCodes = Object.values(GOV_CODES).some((d) => d.country === code);
    if (!hasCodes) {
      const lc = code.toLowerCase();
      GOV_CODES[`${code}-PS-LOCAL-GOV`] = {
        country: code as CountryCode,
        dept: `${lc}_local_gov`,
        scope: code,
        role: 'platform_admin',
        is_utility: false,
        role_label: `Permanent Secretary / National Superadmin, Ministry of Local Government (${info.name})`,
        real_title_short: `Perm. Sec. Local Gov (${code})`,
        hierarchy_level: 'tier5_perm_sec',
        escalation_rank: 5,
      };
      GOV_CODES[`${code}-CITY-MAYOR`] = {
        country: code as CountryCode,
        dept: `${lc}_gov`,
        scope: `${lc}_capital_reg`,
        role: 'node_admin',
        is_utility: false,
        role_label: `Metropolitan Mayor / Chief Executive Officer, ${info.name} Capital Region`,
        real_title_short: `Metro Mayor (${code})`,
        hierarchy_level: 'tier3_district_cao',
        escalation_rank: 3,
      };
      GOV_CODES[`${code}-WATER-UTIL`] = {
        country: code as CountryCode,
        dept: `${lc}_water`,
        scope: code,
        role: 'spokesperson',
        is_utility: true,
        role_label: `Managing Director, ${info.name} National Water & Sewerage Utility`,
        real_title_short: `MD Water Utility (${code})`,
        hierarchy_level: 'tier4_agency',
        escalation_rank: 4,
      };
      GOV_CODES[`${code}-POWER-GRID`] = {
        country: code as CountryCode,
        dept: `${lc}_power`,
        scope: code,
        role: 'spokesperson',
        is_utility: true,
        role_label: `Chief Grid Operations Director, ${info.name} National Electric Utility`,
        real_title_short: `Grid Director (${code})`,
        hierarchy_level: 'tier4_agency',
        escalation_rank: 4,
      };
      GOV_CODES[`${code}-AUDITOR-GEN`] = {
        country: code as CountryCode,
        dept: `${lc}_ombudsman`,
        scope: code,
        role: 'read_only',
        is_utility: false,
        role_label: `Auditor General & Anti-Corruption Ombudsman (${info.name})`,
        real_title_short: `Auditor General (${code})`,
        hierarchy_level: 'tier5_perm_sec',
        escalation_rank: 5,
      };
    }
  });
});

export function getBusinessTitlePresets(category?: string): string[] {
  switch (category) {
    case 'retail_shops':
      return [
        'Proprietor & General Merchant',
        'Store General Manager',
        'Wholesale Operations Lead',
        'Floor Supervisor',
        'Inventory & Customer Relations Lead',
        'Cashier & Desk Clerk',
        'Other (Specify Exact Title)',
      ];
    case 'nightlife_bars':
      return [
        'Bar & Lounge Owner / Managing Director',
        'Venue General Manager',
        'Food & Beverage Lead',
        'Floor & Guest Experience Supervisor',
        'Head Mixologist & Bar Lead',
        'Security & Guest Safety Coordinator',
        'Other (Specify Exact Title)',
      ];
    case 'pharmacy_chemists':
      return [
        'Supervising Pharmacist & Director',
        'Licensed Dispenser / Drug Shop Owner',
        'Clinical Pharmacy Consultant',
        'Quality Assurance Officer',
        'Patient Triage & Prescription Clerk',
        'Other (Specify Exact Title)',
      ];
    case 'artisans_garages':
      return [
        'Chief Auto Mechanic & Workshop Master',
        'Garage Managing Partner',
        'Lead Diagnostics Technician',
        'Artisan & Metal Fabrication Lead',
        'Service Advisor & Client Desk Lead',
        'Other (Specify Exact Title)',
      ];
    case 'food_dining':
      return [
        'Restaurant Proprietor / General Manager',
        'Executive Chef & Kitchen Lead',
        'Customer Satisfaction & QA Lead',
        'Operations & Delivery Supervisor',
        'Other (Specify Exact Title)',
      ];
    case 'education':
      return [
        'Headteacher / School Principal',
        'Academic Registrar',
        'Director of Studies (DOS)',
        'School Administrator & Bursar',
        'Student Welfare & Complaints Officer',
        'Other (Specify Exact Title)',
      ];
    case 'health':
      return [
        'Medical Director / Lead Physician',
        'Clinical Officer / Matron',
        'Hospital Administrator',
        'Patient Ombudsman & Quality Lead',
        'Other (Specify Exact Title)',
      ];
    case 'banking_finance':
      return [
        'Branch Manager / Director',
        'SACCO Chairperson & Secretary',
        'Consumer Protection Ombudsman',
        'Credit & Loan Operations Officer',
        'Customer Service Lead',
        'Other (Specify Exact Title)',
      ];
    default:
      return [
        'Proprietor / Managing Director',
        'Chief Executive Officer (CEO)',
        'Operations Manager',
        'Customer Relations Desk Lead',
        'Quality Assurance Lead',
        'Duty Desk Officer',
        'Other (Specify Exact Title)',
      ];
  }
}

export function getCountryCapacityPresets(countryCode?: string): string[] {
  const code = (countryCode || 'UG').toUpperCase();
  switch (code) {
    case 'UG':
      return [
        'Resident District Commissioner (RDC) / CAO',
        'World Bank / International Development Inspector',
        'Media Reporter / Press',
        'Contractor Site Engineer',
        'Local Resident / Community Watchdog',
        'Inspectorate of Government (IGG) Auditor',
        'Ministry / KCCA Supervising Engineer',
      ];
    case 'KE':
      return [
        'County Executive (CECM) / SubCounty Admin',
        'World Bank / AfDB Development Inspector',
        'Media Reporter / Press',
        'Contractor Site Engineer',
        'Local Resident / Ward Citizen',
        'Ethics & Anti-Corruption (EACC) Auditor',
        'Ministry Supervising Engineer',
      ];
    case 'NG':
      return [
        'LGA Chairman / State Commissioner',
        'World Bank / AfDB Development Inspector',
        'Media Reporter / Press',
        'Contractor Site Engineer',
        'Local Resident / Community Watchdog',
        'ICPC / EFCC Anti-Corruption Auditor',
        'Ministry Supervising Engineer',
      ];
    case 'GH':
      return [
        'District Chief Executive (DCE) / Assembly Member',
        'World Bank / AfDB Development Inspector',
        'Media Reporter / Press',
        'Contractor Site Engineer',
        'Local Resident / Community Watchdog',
        'CHRAJ Auditor / Public Inspector',
        'Ministry Supervising Engineer',
      ];
    case 'RW':
      return [
        'District Mayor / Sector Executive Secretary',
        'World Bank / AfDB Development Inspector',
        'Media Reporter / Press',
        'Contractor Site Engineer',
        'Local Resident / Umuganda Representative',
        'Office of the Ombudsman Auditor',
        'Ministry Supervising Engineer',
      ];
    case 'TZ':
      return [
        'Regional Commissioner (RC) / District Director (DED)',
        'World Bank / AfDB Development Inspector',
        'Media Reporter / Press',
        'Contractor Site Engineer',
        'Local Resident / Ward Representative',
        'TAKUKURU Anti-Corruption Auditor',
        'Ministry Supervising Engineer',
      ];
    case 'ZA':
      return [
        'Municipal Manager / Ward Officer',
        'World Bank / Development Bank Inspector',
        'Media Reporter / Press',
        'Contractor Site Engineer',
        'Local Resident / Community Watchdog',
        'Special Investigating Unit (SIU) Auditor',
        'Department Supervising Engineer',
      ];
    case 'SN':
      return [
        'Préfet de Département / Maire',
        'Banque Mondiale / Inspecteur International',
        'Journaliste / Presse',
        'Ingénieur de Chantier (Contractant)',
        'Résident Local / Citoyen',
        'Inspecteur d\'État (OFNAC)',
        'Ingénieur de Supervision Ministériel',
      ];
    case 'ZM':
      return [
        'Provincial Govt Officer / Town Clerk',
        'World Bank / AfDB Inspector',
        'Media Reporter / Press',
        'Contractor Site Engineer',
        'Local Resident / WDC Chair',
        'ACC Anti-Corruption Auditor',
        'Ministry Supervising Engineer',
      ];
    case 'ZW':
      return [
        'Provincial Director / CEO Town Clerk',
        'World Bank / AfDB Inspector',
        'Media Reporter / Press',
        'Contractor Site Engineer',
        'Local Resident / Ward Officer',
        'ZACC Anti-Corruption Auditor',
        'Ministry Supervising Engineer',
      ];
    case 'US':
      return [
        'County Executive / City Manager',
        'World Bank / Federal Inspector',
        'Media Reporter / Press',
        'Contractor Site Engineer',
        'Local Resident / Community Advisory',
        'Office of Inspector General (OIG)',
        'Department of Transportation Engineer',
      ];
    case 'GB':
      return [
        'Council Chief Executive / Ward Officer',
        'World Bank / Infrastructure Inspector',
        'Media Reporter / Press',
        'Contractor Site Engineer',
        'Local Resident / Community Watchdog',
        'National Audit Office (NAO) Auditor',
        'Supervising Civil Engineer',
      ];
    case 'IN':
      return [
        'District Collector (DM) / BDO / Sarpanch',
        'World Bank / ADB Inspector',
        'Media Reporter / Press',
        'Contractor Site Engineer',
        'Local Resident / Gram Sabha Watchdog',
        'Lokayukta / Vigilance Auditor',
        'PWD Supervising Engineer',
      ];
    default:
      return [
        'District Procuring Entity Officer',
        'World Bank / International Development Inspector',
        'Media Reporter / Press',
        'Contractor Site Engineer',
        'Local Resident / Community Watchdog',
        'Public Procurement Auditor',
        'Ministry Supervising Engineer',
      ];
  }
}

export const NATIONAL_ROLLOUTS: Record<string, import('../types').NationalRolloutArrangement> = {
  UG: {
    countryCode: 'UG',
    countryName: 'Uganda',
    flag: 'UG',
    totalTargetDesks: 14153,
    primaryUnitName: 'Parishes (LC II / Parish Chiefs)',
    tiersDescription: '1 OPM HQ → 146 CAO Districts → 1,438 SubCounties → 10,515 Parishes',
    superadminMinistry: 'Office of the Prime Minister (OPM)',
    superadminTitle: 'PS OPM Superadmin',
    superadminSubtitle: 'National Cross-MDA M&E, Baraza Forums & Local Gov Oversight',
    superadminShort: 'PS OPM',
    superadminDescription: 'National Government Superadmin: Cross-sector accountability across central MDAs, national utilities (NWSC/UEDCL/UNRA), and 146 District Local Governments.',
    superadminDeskButton: 'Open PS OPM Desk',
    superadminRefCode: 'OPM-STATUTORY-UG-2026',
    lowestOfficerTitle: 'Parish Chief',
    lowestOfficerUnit: 'Parish (PDM Node)',
    lowestOfficerTeamRoles: [
      { role: 'Community Development Officer (CDO)', description: 'Parish mobilization, household wealth assessments & enterprise registration', defaultName: 'Namukasa Florence' },
      { role: 'Agriculture & Extension Specialist', description: 'Agronomy advisory, climate-resilient inputs & post-harvest tracking', defaultName: 'Mwesigwa Emmanuel' },
      { role: 'Village Health Teams Lead (VHT)', description: 'Primary health, clinic referrals & sanitation compliance', defaultName: 'Akello Prossy' },
      { role: 'Parish SACCO Fund Auditor', description: 'Financial verification, loan disbursement oversight & treasury reporting', defaultName: 'Okello Denis' },
      { role: 'Local Council Liaison & Watchdog', description: 'LC I village elders coordination & civic dispute escalation', defaultName: 'Kigozi Ronald' },
    ],
    targets: {
      l1Title: 'L1 · Permanent Secretary / OPM HQ',
      l1Target: 1,
      l2l3Title: 'L2–L3 · CAOs, SubCounty Chiefs, Town Clerks',
      l2l3Target: 2587,
      l4Title: 'L4 · Parish Chiefs (Primary Local Desk)',
      l4Target: 10515,
      l5Title: 'L5 · Area Engineers / Utility Branch Managers',
      l5Target: 550,
      roTitle: 'Read-Only · RDCs, MPs, District Auditors & Media',
      roTarget: 500,
    },
  },
  KE: {
    countryCode: 'KE',
    countryName: 'Kenya',
    flag: 'KE',
    totalTargetDesks: 2458,
    primaryUnitName: 'Wards (Ward Administrators)',
    tiersDescription: 'Head of Public Service (OP) → PS Devolution (47 Counties) → 290 SubCounty Admins → 1,450 Wards',
    superadminMinistry: 'Executive Office of the President (Cabinet Affairs & Head of Public Service)',
    superadminTitle: 'Head of Public Service Superadmin',
    superadminSubtitle: 'Cross-MDA Presidential Delivery, National Parastatals & County Devolution Sync',
    superadminShort: 'OP / Head of Service',
    superadminDescription: 'National Cross-MDA Rollout: Coordinate Central Ministries, Parastatals, and State Dept for Devolution across 47 Counties & 1,450 Wards.',
    superadminDeskButton: 'Open Head of Public Service Desk',
    superadminRefCode: 'PS-KE-OP-2026',
    lowestOfficerTitle: 'Ward Administrator',
    lowestOfficerUnit: 'Ward Devolved Unit',
    lowestOfficerTeamRoles: [
      { role: 'Ward Development Officer', description: 'Community project coordination, ward bursaries & public participation', defaultName: 'Mwangi Kevin' },
      { role: 'Agricultural Field Officer', description: 'Farmers advisory, seed distribution & livestock vaccination', defaultName: 'Wanjiku Grace' },
      { role: 'Community Health Promoter Lead (CHP)', description: 'Maternal health, immunization monitoring & village sanitation', defaultName: 'Otieno Brian' },
      { role: 'Works & Infrastructure Overseer', description: 'Ward access roads, culverts & rural water kiosk monitoring', defaultName: 'Kipkorir Dennis' },
      { role: 'Ward SACCO & Enterprise Coordinator', description: 'Hustler Fund / SME cooperative monitoring & audit reporting', defaultName: 'Chebet Faith' },
    ],
    targets: {
      l1Title: 'L1 · Head of Public Service (OP) & PS Devolution',
      l1Target: 1,
      l2l3Title: 'L2–L3 · County CECMs & SubCounty Administrators',
      l2l3Target: 337,
      l4Title: 'L4 · Ward Administrators (Primary Local Desk)',
      l4Target: 1450,
      l5Title: 'L5 · KPLC / Nairobi Water Branch Managers',
      l5Target: 320,
      roTitle: 'Read-Only · EACC / CAJ, County Assembly & Senate',
      roTarget: 350,
    },
  },
  NG: {
    countryCode: 'NG',
    countryName: 'Nigeria',
    flag: 'NG',
    totalTargetDesks: 10824,
    primaryUnitName: 'Wards (Ward Councillors & Desk Officers)',
    tiersDescription: 'SGF (OSGF) → PS Intergovernmental & 36 State Commissioners → 774 LGA Chairmen → 8,812 Wards',
    superadminMinistry: 'Office of the Secretary to the Government of the Federation (OSGF)',
    superadminTitle: 'OSGF Federal Superadmin',
    superadminSubtitle: 'Federal Cross-MDA Coordination & 774 Local Government Areas Command',
    superadminShort: 'OSGF / Presidency',
    superadminDescription: 'Federal Cross-MDA & LGA Rollout: Coordinate Federal Utilities, State Governments, 774 LGAs, and 8,812 Wards.',
    superadminDeskButton: 'Open OSGF Command Desk',
    superadminRefCode: 'PS-OSGF-NG-2026',
    lowestOfficerTitle: 'Ward Councillor / Community Desk Officer',
    lowestOfficerUnit: 'Ward Command Unit',
    lowestOfficerTeamRoles: [
      { role: 'Ward Community Development Officer (CDO)', description: 'Grassroots mobilization, self-help grants & ward coordination', defaultName: 'Adebayo Kunle' },
      { role: 'Primary Healthcare (PHC) Focal Person', description: 'Maternal care clinics, vaccine cold-chain & dispensary checks', defaultName: 'Ngozi Okafor' },
      { role: 'LGA Works & Environmental Health Officer', description: 'Drainage clearance, borehole repairs & sanitation inspection', defaultName: 'Musa Ibrahim' },
      { role: 'Agricultural Extension Agent', description: 'Fertilizer inputs, cooperative clusters & farmer support', defaultName: 'Chidi Eze' },
      { role: 'Ward Development Committee Secretary', description: 'Ward project auditing & community town-hall minutes', defaultName: 'Zainab Bello' },
    ],
    targets: {
      l1Title: 'L1 · SGF (OSGF) & PS Intergovernmental Affairs',
      l1Target: 1,
      l2l3Title: 'L2–L3 · State Commissioners & LGA Chairmen',
      l2l3Target: 811,
      l4Title: 'L4 · Ward Councillors & Desk Officers (Primary Desk)',
      l4Target: 8812,
      l5Title: 'L5 · DisCo / Water Board District Engineers',
      l5Target: 1200,
      roTitle: 'Read-Only · PCC / ICPC, Lawmakers & Observers',
      roTarget: 1000,
    },
  },
  GH: {
    countryCode: 'GH',
    countryName: 'Ghana',
    flag: 'GH',
    totalTargetDesks: 7398,
    primaryUnitName: 'Communities (Assembly Members & Unit Committees)',
    tiersDescription: 'OHCS Head → MLGDRD Chief Dir & 16 RCCs → 261 MMDCEs → 6,270 Electoral Areas',
    superadminMinistry: 'Office of the Head of the Civil Service (OHCS) / Cabinet Secretariat',
    superadminTitle: 'OHCS Cabinet Superadmin',
    superadminSubtitle: 'Cross-MDA Civil Service Coordination & 261 MMDAs Oversight',
    superadminShort: 'OHCS / Cabinet',
    superadminDescription: 'National Cross-MDA & MMDA Rollout: Coordinate Central Utilities alongside MLGDRD across 16 Regions, 261 MMDAs, and 6,270 Electoral Areas.',
    superadminDeskButton: 'Open OHCS Superadmin Desk',
    superadminRefCode: 'OHCS-GH-2026',
    lowestOfficerTitle: 'Assembly Member / Unit Committee Chair',
    lowestOfficerUnit: 'Electoral Area Unit',
    lowestOfficerTeamRoles: [
      { role: 'Community Development Officer', description: 'Assembly participation, DACF tracking & social welfare', defaultName: 'Mensah Kwame' },
      { role: 'Environmental Health & Sanitation Inspector', description: 'Market hygiene, waste evacuation & sanitation enforcement', defaultName: 'Boateng Abena' },
      { role: 'District Agricultural Extension Agent', description: 'Farmer support, extension visits & input distribution', defaultName: 'Osei Yaw' },
      { role: 'Community Health Nurse Liaison', description: 'CHPS compound readiness & essential drugs reporting', defaultName: 'Appiah Akosua' },
      { role: 'Unit Committee Works Overseer', description: 'Feeder roads, culverts & community borehole uptime', defaultName: 'Tetteh Kofi' },
    ],
    targets: {
      l1Title: 'L1 · Head of Civil Service (OHCS) & MLGDRD',
      l1Target: 1,
      l2l3Title: 'L2–L3 · Regional RCDs & District DCEs / MCEs',
      l2l3Target: 277,
      l4Title: 'L4 · Electoral Area Assembly Members (Primary Desk)',
      l4Target: 6270,
      l5Title: 'L5 · ECG / GWCL Regional Engineers',
      l5Target: 450,
      roTitle: 'Read-Only · CHRAJ Ombudsman, MPs & Press',
      roTarget: 400,
    },
  },
  RW: {
    countryCode: 'RW',
    countryName: 'Rwanda',
    flag: 'RW',
    totalTargetDesks: 3025,
    primaryUnitName: 'Cells (Cell Executive Secretaries / Akagari)',
    tiersDescription: 'Primature Cabinet Sec. → PS MINALOC & 5 Provinces → 30 Districts → 416 Sectors → 2,148 Cells',
    superadminMinistry: 'Office of the Prime Minister (Primature Delivery Unit)',
    superadminTitle: 'Primature National Superadmin',
    superadminSubtitle: 'Cross-MDA NST2 Delivery & MINALOC / Imihigo National Coordination',
    superadminShort: 'Primature',
    superadminDescription: 'National Cross-MDA & Decentralization Rollout: Coordinate Central Ministries & Utilities alongside MINALOC across 30 Districts, 416 Sectors, and 2,148 Cells.',
    superadminDeskButton: 'Open Primature Superadmin Desk',
    superadminRefCode: 'PS-RW-PRIMATURE-2026',
    lowestOfficerTitle: 'Cell Executive Secretary (Akagari ES)',
    lowestOfficerUnit: 'Akagari (Cell) Office',
    lowestOfficerTeamRoles: [
      { role: 'Socio-Economic Development Officer (SEDO)', description: 'Umudugudu welfare, VUP direct support & Cell Imihigo tracking', defaultName: 'Uwimana Claire' },
      { role: 'Community Health Worker Coordinator (Umujyanama)', description: 'Maternal wellness, nutrition monitoring & clinic referrals', defaultName: 'Ndayishimiye Eric' },
      { role: 'Sector Agronomist & Vet Liaison', description: 'Terrace protection, crop intensification & livestock extension', defaultName: 'Mugabo Jean' },
      { role: 'Infrastructure & WASAC Cell Focal', description: 'Rural feeder tracks, public standpipes & drainage maintenance', defaultName: 'Iradukunda Diane' },
      { role: 'Umurenge SACCO & Citizen Charter Monitor', description: 'Cooperative savings verification & Irembo service turnaround', defaultName: 'Habimana Patrick' },
    ],
    targets: {
      l1Title: 'L1 · Cabinet Secretary (Primature) & PS MINALOC',
      l1Target: 1,
      l2l3Title: 'L2–L3 · City of Kigali, 30 District Mayors & 416 Sector ES',
      l2l3Target: 446,
      l4Title: 'L4 · Cell Executive Secretaries (2,148 Utugari Desks)',
      l4Target: 2148,
      l5Title: 'L5 · REG / WASAC Branch Technicians',
      l5Target: 180,
      roTitle: 'Read-Only · Office of the Ombudsman, JADF & Media',
      roTarget: 250,
    },
  },
  TZ: {
    countryCode: 'TZ',
    countryName: 'Tanzania',
    flag: 'TZ',
    totalTargetDesks: 4867,
    primaryUnitName: 'Wards (Ward Executive Officers - WEO / Kata)',
    tiersDescription: 'PS PMO → PS TAMISEMI & 31 Regional Commissioners → 184 DEDs → 3,956 Wards',
    superadminMinistry: 'Office of the Prime Minister (PMO Policy, Parliament & Coordination)',
    superadminTitle: 'PS PMO Tanzania Superadmin',
    superadminSubtitle: 'Cross-MDA National Coordination & PO-RALG TAMISEMI Command',
    superadminShort: 'PMO Tanzania',
    superadminDescription: 'National Cross-MDA & Council Rollout: Coordinate Central Agencies alongside TAMISEMI across 31 Regions, 184 Councils (DEDs), and 3,956 Wards (Kata).',
    superadminDeskButton: 'Open PS PMO Desk',
    superadminRefCode: 'PS-PMO-TZ-2026',
    lowestOfficerTitle: 'Ward Executive Officer (WEO)',
    lowestOfficerUnit: 'Kata (Ward) Station',
    lowestOfficerTeamRoles: [
      { role: 'Community Development Officer (Afisa Maendeleo)', description: 'Ward council empowerment, TASAF & local loans tracking', defaultName: 'Juma Hassan' },
      { role: 'Ward Health & Sanitation Officer', description: 'Dispensary readiness, clean water & public hygiene', defaultName: 'Neema Mwangi' },
      { role: 'Ward Agricultural Extension Officer', description: 'Crop inputs, irrigation schemes & livestock checks', defaultName: 'Baraka Emmanuel' },
      { role: 'Mtaa / Kijiji Executive Liaison', description: 'Street & village assembly notices & rapid escalations', defaultName: 'Amina Salum' },
      { role: 'Local Revenue & Works Monitor', description: 'Market levies transparency & feeder road upkeep', defaultName: 'Joseph Kweka' },
    ],
    targets: {
      l1Title: 'L1 · PS PMO Tanzania & PS TAMISEMI',
      l1Target: 1,
      l2l3Title: 'L2–L3 · Regional RCs & District Executive Directors',
      l2l3Target: 215,
      l4Title: 'L4 · Ward Executive Officers (Primary Local Desk)',
      l4Target: 3956,
      l5Title: 'L5 · TANESCO / DAWASA District Managers',
      l5Target: 400,
      roTitle: 'Read-Only · TAKUKURU / CHRAGG, MPs & Auditors',
      roTarget: 300,
    },
  },
  ZA: {
    countryCode: 'ZA',
    countryName: 'South Africa',
    flag: 'ZA',
    totalTargetDesks: 5885,
    primaryUnitName: 'Wards (Ward Councillors & Ward Committees)',
    tiersDescription: 'DG DPME (Presidency) → DG COGTA & 9 Provincial HoDs → 257 Municipal Managers → 4,468 Wards',
    superadminMinistry: 'The Presidency — Dept of Planning, Monitoring and Evaluation (DPME)',
    superadminTitle: 'DG DPME Superadmin',
    superadminSubtitle: 'Presidential Cross-MDA Monitoring & COGTA Municipal Sync',
    superadminShort: 'DPME / Presidency',
    superadminDescription: 'National Performance & Municipal Rollout: Coordinate SOEs alongside COGTA across 9 Provinces, 8 Metros, 257 Municipalities, and 4,468 Wards.',
    superadminDeskButton: 'Open DG DPME Desk',
    superadminRefCode: 'DG-DPME-ZA-2026',
    lowestOfficerTitle: 'Ward Committee Liaison / Officer',
    lowestOfficerUnit: 'Municipal Ward Office',
    lowestOfficerTeamRoles: [
      { role: 'Ward IDP & Service Delivery Coordinator', description: 'Integrated Development Plan milestones & municipal queries', defaultName: 'Thabo Mokoena' },
      { role: 'Water & Sanitation Infrastructure Monitor', description: 'Reservoir pressure, sewage spills & metered connections', defaultName: 'Lerato Ndlovu' },
      { role: 'Community Health & Clinic Liaison', description: 'Primary clinic medicine stocks & ambulance turnaround', defaultName: 'Sipho Khumalo' },
      { role: 'Electricity & Substation Fault Liaison', description: 'Eskom / municipal grid outage escalation & streetlight audits', defaultName: 'Annelize Van Wyk' },
      { role: 'Public Safety & Ward Roads Inspector', description: 'Pothole patching SLAs, stormwater drains & signage', defaultName: 'Bongani Zulu' },
    ],
    targets: {
      l1Title: 'L1 · DG DPME (Presidency) & DG COGTA',
      l1Target: 1,
      l2l3Title: 'L2–L3 · Provincial HoDs & Municipal Managers',
      l2l3Target: 266,
      l4Title: 'L4 · Ward Councillors & Committee Desks',
      l4Target: 4468,
      l5Title: 'L5 · Eskom / Water Metro Depot Engineers',
      l5Target: 650,
      roTitle: 'Read-Only · Public Protector, Council & Media',
      roTarget: 500,
    },
  },
  ET: {
    countryCode: 'ET',
    countryName: 'Ethiopia',
    flag: 'ET',
    totalTargetDesks: 20481,
    primaryUnitName: 'Kebeles (Kebele Administrators)',
    tiersDescription: '1 State Minister → 12 Regional Bureau Heads → 1,068 Woreda Admins → 18,000 Kebeles',
    superadminMinistry: 'Ministry of Urban & Infrastructure / Peace Regional Coordination',
    superadminTitle: 'State Minister Superadmin',
    superadminSubtitle: 'Regional Bureau, Woreda & Kebele Administrative Command',
    superadminShort: 'State Minister HQ',
    superadminDescription: 'Federal Woreda & Kebele Rollout across Regions, Chartered Cities, and 18,000 Kebeles.',
    superadminDeskButton: 'Open Federal Command Desk',
    superadminRefCode: 'MUI-ET-2026',
    lowestOfficerTitle: 'Kebele Administrator',
    lowestOfficerUnit: 'Kebele Administration Office',
    targets: {
      l1Title: 'L1 · State Minister / MoUDC HQ',
      l1Target: 1,
      l2l3Title: 'L2–L3 · Regional Bureau Heads & Woreda Administrators',
      l2l3Target: 1080,
      l4Title: 'L4 · Kebele Administrators (Primary Local Desk)',
      l4Target: 18000,
      l5Title: 'L5 · EEU / Water Supply Branch Heads',
      l5Target: 800,
      roTitle: 'Read-Only · Federal Auditors & Observers',
      roTarget: 600,
    },
  },
  EG: {
    countryCode: 'EG',
    countryName: 'Egypt',
    flag: 'EG',
    totalTargetDesks: 6201,
    primaryUnitName: 'Local Units (Sheikha / Village Chiefs)',
    tiersDescription: '1 Ministry Deputy → 27 Governors → 300+ Markaz / City Chiefs → 4,600 Local Units',
    superadminMinistry: 'Ministry of Local Development (MOLD Egypt)',
    superadminTitle: 'PS Local Development Superadmin',
    superadminSubtitle: '27 Governorates, Markaz & Local Municipal Units Command',
    superadminShort: 'MOLD Egypt HQ',
    superadminDescription: 'National Governorate Rollout spanning 27 Governorates, 300+ Markaz Centres, and 4,600 Local Units.',
    superadminDeskButton: 'Open MOLD Egypt Desk',
    superadminRefCode: 'MOLD-EG-2026',
    lowestOfficerTitle: 'Local Unit Chief / Sheikha Officer',
    lowestOfficerUnit: 'Local Municipal Unit',
    targets: {
      l1Title: 'L1 · Deputy Minister / Local Development',
      l1Target: 1,
      l2l3Title: 'L2–L3 · Governors & Markaz / District Chiefs',
      l2l3Target: 350,
      l4Title: 'L4 · Local Unit Chiefs & Sheikha Officers',
      l4Target: 4600,
      l5Title: 'L5 · EEHC / Water Co Zone Engineers',
      l5Target: 750,
      roTitle: 'Read-Only · Parliamentary Committee & Oversight',
      roTarget: 500,
    },
  },
  SN: {
    countryCode: 'SN',
    countryName: 'Senegal',
    flag: 'SN',
    totalTargetDesks: 1018,
    primaryUnitName: 'Communes (Maires / Chefs de Commune)',
    tiersDescription: '1 DG CNDT → 14 Gouverneurs → 46 Préfets → 557 Communes',
    superadminMinistry: 'Ministère des Collectivités Territoriales (CNDT)',
    superadminTitle: 'DG CNDT Superadmin',
    superadminSubtitle: '14 Régions, 46 Départements & 557 Communes Command',
    superadminShort: 'DG CNDT',
    superadminDescription: 'Déploiement Territorial: 14 Régions, 46 Préfets de Département et 557 Communes.',
    superadminDeskButton: 'Open DG CNDT Desk',
    superadminRefCode: 'CNDT-SN-2026',
    lowestOfficerTitle: 'Maire / Chef de Commune',
    lowestOfficerUnit: 'Bureau Communal',
    targets: {
      l1Title: 'L1 · Directeur Général / CNDT HQ',
      l1Target: 1,
      l2l3Title: 'L2–L3 · Gouverneurs de Région & Préfets',
      l2l3Target: 60,
      l4Title: 'L4 · Maires & Chefs de Commune (Bureau Principal)',
      l4Target: 557,
      l5Title: 'L5 · SENELEC / SEN’EAU Chefs d’Agence',
      l5Target: 200,
      roTitle: 'Read-Only · OFNAC, Députés & Médias',
      roTarget: 200,
    },
  },
  ZM: {
    countryCode: 'ZM',
    countryName: 'Zambia',
    flag: 'ZM',
    totalTargetDesks: 2435,
    primaryUnitName: 'Wards (WDC Committee Chairs)',
    tiersDescription: '1 PS MLGH → 10 Provincial Officers → 116 Town Clerks → 1,858 Wards',
    superadminMinistry: 'Ministry of Local Government & Rural Development (MLGRD)',
    superadminTitle: 'PS MLGRD Superadmin',
    superadminSubtitle: '10 Provinces, 116 Councils & CDF Ward Committees Command',
    superadminShort: 'PS MLGRD',
    superadminDescription: 'Decentralization & CDF Rollout: Orchestrate 10 Provinces, 116 Councils, and 1,858 Wards.',
    superadminDeskButton: 'Open PS MLGRD Desk',
    superadminRefCode: 'MLGRD-ZM-2026',
    lowestOfficerTitle: 'Ward Development Committee (WDC) Chair',
    lowestOfficerUnit: 'Municipal Ward Office',
    targets: {
      l1Title: 'L1 · Permanent Secretary / MLGH HQ',
      l1Target: 1,
      l2l3Title: 'L2–L3 · PLGOs & Town Clerks / Council Secretaries',
      l2l3Target: 126,
      l4Title: 'L4 · Ward Development Committee Chairs',
      l4Target: 1858,
      l5Title: 'L5 · ZESCO / Utility District Engineers',
      l5Target: 250,
      roTitle: 'Read-Only · ACC, MPs & Local Government Auditors',
      roTarget: 200,
    },
  },
  ZW: {
    countryCode: 'ZW',
    countryName: 'Zimbabwe',
    flag: 'ZW',
    totalTargetDesks: 2461,
    primaryUnitName: 'Wards (Ward Executive Officers)',
    tiersDescription: '1 PS MLGP → 10 Provincial Directors → 92 Council CEOs → 1,958 Wards',
    superadminMinistry: 'Ministry of Local Government & Public Works (MLGPW)',
    superadminTitle: 'PS MLGPW Superadmin',
    superadminSubtitle: '10 Provinces, 92 Local Authorities & 1,958 Wards Command',
    superadminShort: 'PS MLGPW',
    superadminDescription: 'Local Authority Rollout: Orchestrate 10 Provinces, 92 Councils, and 1,958 Wards.',
    superadminDeskButton: 'Open PS MLGPW Desk',
    superadminRefCode: 'MLGPW-ZW-2026',
    lowestOfficerTitle: 'Ward Executive Officer',
    lowestOfficerUnit: 'Ward Local Desk',
    targets: {
      l1Title: 'L1 · Permanent Secretary / MLGP HQ',
      l1Target: 1,
      l2l3Title: 'L2–L3 · Provincial Directors & Council CEOs / Town Clerks',
      l2l3Target: 102,
      l4Title: 'L4 · Ward Executive Officers (Primary Local Desk)',
      l4Target: 1958,
      l5Title: 'L5 · ZETDC / Municipal Water Zone Managers',
      l5Target: 220,
      roTitle: 'Read-Only · ZACC, MPs & Council Auditors',
      roTarget: 180,
    },
  },
  US: {
    countryCode: 'US',
    countryName: 'United States',
    flag: 'US',
    totalTargetDesks: 46144,
    primaryUnitName: 'Districts (Neighborhood Commissioners)',
    tiersDescription: 'OMB / Cabinet → State Municipal Sec. & 50 States → 3,142 Counties/Cities → 35,000 District ANCs',
    superadminMinistry: 'Office of Management and Budget (OMB) / Interagency Delivery Council',
    superadminTitle: 'OMB Management Superadmin',
    superadminSubtitle: 'Federal Interagency Delivery & Intergovernmental Municipal Sync',
    superadminShort: 'OMB / Cabinet',
    superadminDescription: 'National Cross-Agency & 311 Accountability Rollout across Federal Agencies, States, Counties, and Cities.',
    superadminDeskButton: 'Open OMB Command Desk',
    superadminRefCode: 'DIR-OMB-US-2026',
    lowestOfficerTitle: 'Ward Councillor / ANC Commissioner',
    lowestOfficerUnit: 'Precinct / Neighborhood Unit',
    targets: {
      l1Title: 'L1 · OMB Director & State Municipal Secretary',
      l1Target: 1,
      l2l3Title: 'L2–L3 · County Executives & City Managers',
      l2l3Target: 3143,
      l4Title: 'L4 · Advisory Neighborhood Commissioners (ANC)',
      l4Target: 35000,
      l5Title: 'L5 · Power / Transit District Engineers',
      l5Target: 5000,
      roTitle: 'Read-Only · Inspector General, Council & Press',
      roTarget: 3000,
    },
  },
  GB: {
    countryCode: 'GB',
    countryName: 'United Kingdom',
    flag: 'GB',
    totalTargetDesks: 11234,
    primaryUnitName: 'Wards (Ward Councillors & Officers)',
    tiersDescription: 'Cabinet Secretary (Whitehall) → PS MHCLG → 333 Council Chief Execs → 9,500 Wards',
    superadminMinistry: 'Cabinet Office (Whitehall Delivery & Home Civil Service)',
    superadminTitle: 'Cabinet Secretary Superadmin',
    superadminSubtitle: 'Cross-Whitehall Delivery & MHCLG Local Authorities Sync',
    superadminShort: 'Cabinet Office',
    superadminDescription: 'UK Cross-Whitehall & Local Authority Best Value Rollout across Central Departments, 333 Councils, and 9,500 Wards.',
    superadminDeskButton: 'Open Cabinet Office Desk',
    superadminRefCode: 'PS-CABINET-GB-2026',
    lowestOfficerTitle: 'Ward Officer / Parish Clerk',
    lowestOfficerUnit: 'Ward & Parish Unit',
    targets: {
      l1Title: 'L1 · Cabinet Secretary & PS MHCLG',
      l1Target: 1,
      l2l3Title: 'L2–L3 · Council Chief Executives & Town Clerks',
      l2l3Target: 333,
      l4Title: 'L4 · Ward Councillors & Local Officers',
      l4Target: 9500,
      l5Title: 'L5 · Water & Energy Utility Area Managers',
      l5Target: 800,
      roTitle: 'Read-Only · LGSCO Ombudsman, MPs & NAO',
      roTarget: 600,
    },
  },
  IN: {
    countryCode: 'IN',
    countryName: 'India',
    flag: 'IN',
    totalTargetDesks: 287501,
    primaryUnitName: 'Panchayats / Wards (Gram Panchayat Secretaries)',
    tiersDescription: 'Cabinet Secretary (PRAGATI) → Sec. MoPR & 36 State DMs → 6,700 BDOs → 255,000 Gram Panchayats',
    superadminMinistry: 'Cabinet Secretariat (PRAGATI National Delivery Monitoring)',
    superadminTitle: 'Cabinet Secretary Superadmin',
    superadminSubtitle: 'PRAGATI Cross-Ministry Delivery & Panchayati Raj Sync',
    superadminShort: 'Cabinet Sec.',
    superadminDescription: 'National PRAGATI & Panchayati Raj Rollout across Union Ministries, District Magistrates, Blocks, and Gram Panchayats.',
    superadminDeskButton: 'Open Cabinet Sec. Desk',
    superadminRefCode: 'CAB-SEC-IN-2026',
    lowestOfficerTitle: 'Gram Panchayat Secretary / Ward Officer',
    lowestOfficerUnit: 'Gram Panchayat / Ward Unit',
    targets: {
      l1Title: 'L1 · Cabinet Secretary (PRAGATI) & Sec. MoPR',
      l1Target: 1,
      l2l3Title: 'L2–L3 · District Collectors (DM) & BDOs',
      l2l3Target: 7500,
      l4Title: 'L4 · Gram Panchayat Secretaries & Ward Officers',
      l4Target: 255000,
      l5Title: 'L5 · State DISCOM / Jal Board Engineers',
      l5Target: 15000,
      roTitle: 'Read-Only · Lokayukta, CVC & Vigilance',
      roTarget: 10000,
    },
  },
  DE: {
    countryCode: 'DE',
    countryName: 'Germany',
    flag: 'DE',
    totalTargetDesks: 11210,
    primaryUnitName: 'Gemeinden & Ortsbezirke (Ortsvorsteher / Bezirksamtsleiter)',
    tiersDescription: 'Bundeskanzleramt → BMI Kommunal & 16 Länder → 401 Landräte/OB → 10,753 Gemeinden',
    superadminMinistry: 'Bundeskanzleramt (Federal Chancellery & Cabinet Coordination)',
    superadminTitle: 'Bundeskanzleramt Superadmin',
    superadminSubtitle: 'Federal Cross-Ministry Coordination & BMI Kommunale Rollout',
    superadminShort: 'Kanzleramt',
    superadminDescription: 'Federal & Municipal Rollout: Coordinate Federal Ministries alongside BMI Kommunal across 16 Länder, 401 Kreise, and 10,753 Gemeinden.',
    superadminDeskButton: 'Open Kanzleramt Desk',
    superadminRefCode: 'PS-DE-KANZLERAMT-2026',
    lowestOfficerTitle: 'Ortsvorsteher / Bezirksamtsleiter',
    lowestOfficerUnit: 'Gemeinde / Ortsbezirk Node',
    lowestOfficerTeamRoles: [
      { role: 'Kommunaler Entwicklungsleiter (CDO)', description: 'Bürgerbeteiligung, Quartiersentwicklung & kommunale Förderung', defaultName: 'Schneider Thomas' },
      { role: 'Leiter Ordnungs- & Meldeamt', description: 'Öffentliche Sicherheit, Gewerbeaufsicht & Meldeangelegenheiten', defaultName: 'Weber Claudia' },
      { role: 'Tiefbau & Infrastruktur Inspektor', description: 'Strasseninstandhaltung, Kanalisation & Baustellenüberwachung', defaultName: 'Becker Stefan' },
      { role: 'Klimaanpassung & Umweltbeauftragter', description: 'Energieeffizienz, Hochwasserschutz & Grünflächen', defaultName: 'Hoffmann Laura' },
      { role: 'Gemeinde-Rechnungsprüfer', description: 'Kommunalhaushalt, Zweckverbandsprüfungen & Vergabekontrolle', defaultName: 'Wagner Martin' },
    ],
    targets: {
      l1Title: 'L1 · Bundeskanzleramt & BMI Kommunal',
      l1Target: 1,
      l2l3Title: 'L2–L3 · Landräte, Oberbürgermeister & Amtsdirektoren',
      l2l3Target: 417,
      l4Title: 'L4 · Ortsvorsteher & Bezirksamtsleiter (Primary Local Desk)',
      l4Target: 9800,
      l5Title: 'L5 · Stadtwerke / Netzbetreiber Technical Directors',
      l5Target: 650,
      roTitle: 'Read-Only · Bundesrechnungshof, MdBs & Landesrechnungshöfe',
      roTarget: 342,
    },
  },
};

export function getNationalRolloutArrangements(countryCode: string): import('../types').NationalRolloutArrangement {
  const code = (countryCode || 'UG').toUpperCase();
  const info = COUNTRIES[code];
  const countryName = info?.name || code;
  const flag = info?.flag || code;
  const gov = getCountryGovernanceSchema(code);

  const base = NATIONAL_ROLLOUTS[code] || {
    countryCode: code,
    countryName,
    flag,
    totalTargetDesks: 1250,
    primaryUnitName: `${gov.tier1Plural}`,
    tiersDescription: `${gov.superadminMinistryShort} → ${gov.localGovMinistryShort} → ${gov.tier3UnitLabel}s → ${gov.tier2UnitLabel}s → ${gov.tier1UnitLabel}s`,
    superadminMinistry: gov.superadminMinistry,
    superadminTitle: gov.superadminTitle,
    superadminSubtitle: `${countryName} Cross-MDA Coordination & ${gov.localGovMinistryShort} Command`,
    superadminShort: gov.superadminMinistryShort,
    superadminDescription: `National Cross-MDA & Local Gov Rollout: Coordinate central ministries, utilities, and ${gov.localGovMinistryShort} across ${gov.tier3UnitLabel}s and ${gov.tier1UnitLabel} desks in ${countryName}.`,
    superadminDeskButton: `Open ${gov.superadminMinistryShort} Desk`,
    superadminRefCode: `PS-${code}-CABINET-2026`,
    lowestOfficerTitle: gov.tier1Label,
    lowestOfficerUnit: gov.tier1UnitLabel,
    lowestOfficerTeamRoles: [
      { role: `${gov.tier1Short} Community Mobilization Lead`, description: `Citizen engagement, local registry and ${gov.tier1UnitLabel} project supervision`, defaultName: 'Lead Officer' },
      { role: `${gov.tier2Short} Works & Infrastructure Inspector`, description: 'Feeder roads, water points and municipal asset maintenance', defaultName: 'Works Inspector' },
      { role: 'Health & Sanitation Coordinator', description: 'Primary clinic linkages, hygiene compliance and community wellness', defaultName: 'Health Link' },
      { role: `${gov.fiscalProgramName} Compliance Auditor`, description: 'Local grant verification, cooperative compliance and audit log', defaultName: 'Compliance Auditor' },
      { role: 'Civic Watchdog & Community Committee Liaison', description: 'Local mediation, conflict de-escalation and citizen alerts', defaultName: 'Civic Liaison' },
    ],
    targets: {
      l1Title: `L1 · ${gov.superadminMinistryShort} & ${gov.localGovMinistryShort}`,
      l1Target: 1,
      l2l3Title: `L2–L3 · ${gov.tier3Plural}`,
      l2l3Target: 85,
      l4Title: `L4 · ${gov.tier1Plural}`,
      l4Target: 1050,
      l5Title: `L5 · ${gov.utilityAgency.waterName} & ${gov.utilityAgency.powerName} Directors`,
      l5Target: 80,
      roTitle: `Read-Only · ${gov.ombudsman.shortName}, Parliamentarians & Watchdogs`,
      roTarget: 34,
    },
  };

  // Provide fallback default superadmin metadata if missing
  if (!base.superadminMinistry) base.superadminMinistry = gov.superadminMinistry;
  if (!base.superadminTitle) base.superadminTitle = gov.superadminTitle;
  if (!base.superadminSubtitle) base.superadminSubtitle = `${countryName} National Decentralization & Local Governance Command`;
  if (!base.superadminShort) base.superadminShort = gov.superadminMinistryShort;
  if (!base.superadminDescription) base.superadminDescription = `National Local Gov Rollout: Orchestrate ${base.tiersDescription}`;
  if (!base.superadminDeskButton) base.superadminDeskButton = `Open ${base.superadminShort} Desk`;
  if (!base.superadminRefCode) base.superadminRefCode = `GOV-${code}-2026`;
  if (!base.lowestOfficerTitle) base.lowestOfficerTitle = gov.tier1Label;
  if (!base.lowestOfficerUnit) base.lowestOfficerUnit = gov.tier1UnitLabel;

  return base;
}

export interface StatutoryDesignation {
  id: string;
  label: string;
  title: string;
  desc: string;
  role: 'platform_admin' | 'node_admin' | 'spokesperson' | 'read_only';
  isUtility?: boolean;
  category?: string;
}

export function getJurisdictionDesignations(
  country: CountryCode,
  tier: number,
  scope?: string
): StatutoryDesignation[] {
  const c = (country || 'UG').toUpperCase();

  if (c === 'UG') {
    if (tier === 5) {
      return [
        {
          id: 'cao_hire',
          label: '+ Chief Administrative Officer (CAO)',
          title: 'Chief Administrative Officer (CAO)',
          role: 'node_admin',
          desc: 'District Statutory Accounting Officer (Local Governments Act S.64)',
          isUtility: false,
          category: 'District Accounting Officers',
        },
        {
          id: 'tc_hire',
          label: '+ City Town Clerk',
          title: 'City Town Clerk',
          role: 'node_admin',
          desc: 'City Council Accounting Officer',
          isUtility: false,
          category: 'Urban Accounting Officers',
        },
        {
          id: 'muni_tc',
          label: '+ Municipal Town Clerk',
          title: 'Municipal Town Clerk',
          role: 'node_admin',
          desc: 'Municipal Council Accounting Officer',
          isUtility: false,
          category: 'Urban Accounting Officers',
        },
        {
          id: 'inspection_dir',
          label: '+ Commissioner Local Gov Inspection',
          title: 'Commissioner for Local Government Inspection',
          role: 'read_only',
          desc: 'National Quality Assurance & Inspection Directorate',
          isUtility: false,
          category: 'Oversight & Inspection',
        },
        {
          id: 'sister_agency',
          label: '+ Sister Ministry Liaison (UNRA / NWSC / UMEME)',
          title: 'Statutory Liaison Officer (UNRA / NWSC / UMEME)',
          role: 'spokesperson',
          desc: 'National Roads, Water & Power Infrastructure Desks',
          isUtility: true,
          category: 'Inter-Agency Utilities',
        },
        {
          id: 'auditor_gen',
          label: '+ Auditor General / Inspectorate Desk',
          title: 'National Value-for-Money Inspector',
          role: 'read_only',
          desc: 'Continuous Public Finance Audit (PFMA)',
          isUtility: false,
          category: 'Oversight & Inspection',
        },
        {
          id: 'others',
          label: '+ Others (specify)',
          title: '',
          role: 'spokesperson',
          desc: 'Custom National / Ministry Statutory Post with real-time title input',
          isUtility: false,
          category: 'Custom Statutory Post',
        },
      ];
    }
    if (tier === 3) {
      return [
        {
          id: 'sas_subcounty',
          label: '+ Sub-County Chief (SAS)',
          title: 'Senior Assistant Secretary (SAS) / Sub-County Chief',
          role: 'node_admin',
          desc: 'Sub-County Accounting Officer (Direct Report - Local Gov Act S.69)',
          isUtility: false,
          category: 'Lower Local Government Chiefs',
        },
        {
          id: 'div_tc',
          label: '+ Division Town Clerk',
          title: 'Division Town Clerk',
          role: 'node_admin',
          desc: 'Urban LLG Accounting Officer',
          isUtility: false,
          category: 'Lower Local Government Chiefs',
        },
        {
          id: 'dist_eng',
          label: '+ District Engineer (Roads & Public Works)',
          title: 'District Engineer (Roads & Public Works)',
          role: 'spokesperson',
          desc: 'District Technical Department Head',
          isUtility: false,
          category: 'Technical Directorate',
        },
        {
          id: 'dho',
          label: '+ District Health Officer (DHO)',
          title: 'District Health Officer (DHO)',
          role: 'spokesperson',
          desc: 'District Hospitals & Health Centers Lead',
          isUtility: false,
          category: 'Technical Directorate',
        },
        {
          id: 'dwo',
          label: '+ District Water Officer (DWO)',
          title: 'District Water Officer (DWO)',
          role: 'spokesperson',
          desc: 'Rural Boreholes & Water Supply Lead',
          isUtility: true,
          category: 'Technical Directorate',
        },
        {
          id: 'deo',
          label: '+ District Education Officer (DEO)',
          title: 'District Education Officer (DEO)',
          role: 'spokesperson',
          desc: 'Primary & Secondary Education Lead',
          isUtility: false,
          category: 'Technical Directorate',
        },
        {
          id: 'production',
          label: '+ District Production & Marketing Officer',
          title: 'District Production & Marketing Officer',
          role: 'spokesperson',
          desc: 'Agriculture, Veterinary, Fisheries & Commercial Lead',
          isUtility: false,
          category: 'Technical Directorate',
        },
        {
          id: 'natural_res',
          label: '+ District Natural Resources Officer',
          title: 'District Natural Resources Officer',
          role: 'spokesperson',
          desc: 'Environment, Forestry & Wetland Protection Lead',
          isUtility: false,
          category: 'Technical Directorate',
        },
        {
          id: 'dia',
          label: '+ District Internal Auditor (DIA)',
          title: 'District Internal Auditor (DIA)',
          role: 'read_only',
          desc: 'Statutory Audit Oversight (PFMA S.45)',
          isUtility: false,
          category: 'Statutory Oversight',
        },
        {
          id: 'commercial',
          label: '+ District Commercial Officer',
          title: 'District Commercial Officer',
          role: 'spokesperson',
          desc: 'SACCOs, Cooperatives & Trade Development Lead',
          isUtility: false,
          category: 'Economic Development',
        },
        {
          id: 'physical_planner',
          label: '+ District Physical Planner',
          title: 'District Physical Planner',
          role: 'spokesperson',
          desc: 'Land Use, Structural Planning & Zoning',
          isUtility: false,
          category: 'Technical Directorate',
        },
        {
          id: 'rdc_liaison',
          label: '+ Resident District Commissioner (RDC) Liaison',
          title: 'Resident District Commissioner (RDC) Liaison Desk',
          role: 'read_only',
          desc: 'Presidency & Central Security Oversight Liaison',
          isUtility: false,
          category: 'Statutory Oversight',
        },
        {
          id: 'others',
          label: '+ Others (specify)',
          title: '',
          role: 'spokesperson',
          desc: 'Custom District Statutory Desk with real-time title input',
          isUtility: false,
          category: 'Custom Statutory Post',
        },
      ];
    }
    if (tier === 2) {
      return [
        {
          id: 'parish_chief',
          label: '+ Parish Chief / Ward Agent (Direct Report)',
          title: 'Parish Chief / Ward Agent (Direct Report)',
          role: 'spokesperson',
          desc: 'Frontline Grassroots Unit Head (Direct Report)',
          isUtility: false,
          category: 'Grassroots Administration',
        },
        {
          id: 'cdo',
          label: '+ Community Development Officer (CDO)',
          title: 'Community Development Officer (CDO)',
          role: 'spokesperson',
          desc: 'Community & Dispute Mobilization Lead',
          isUtility: false,
          category: 'Community Services',
        },
        {
          id: 'agric',
          label: '+ Agric / Veterinary Extension Lead',
          title: 'Agric / Veterinary Extension Lead',
          role: 'spokesperson',
          desc: 'Enterprise & PDM Pillar 1 Lead',
          isUtility: false,
          category: 'Production & Enterprise',
        },
        {
          id: 'health_insp',
          label: '+ Sub-County Health Inspector',
          title: 'Sub-County Health Inspector',
          role: 'spokesperson',
          desc: 'Sanitation & Food Safety Inspector',
          isUtility: false,
          category: 'Health & Sanitation',
        },
        {
          id: 'pdm_clerk',
          label: '+ PDM SACCO Data Clerk',
          title: 'PDM SACCO Data Clerk',
          role: 'spokesperson',
          desc: 'Financial Inclusion & Fund Records',
          isUtility: false,
          category: 'PDM Finance & Records',
        },
        {
          id: 'sub_revenue',
          label: '+ Sub-County Revenue Collector',
          title: 'Sub-County Revenue Collector',
          role: 'read_only',
          desc: 'Local Revenue & Financial Monitoring',
          isUtility: false,
          category: 'Finance & Revenue',
        },
        {
          id: 'sub_eng',
          label: '+ Assistant Engineering Officer',
          title: 'Sub-County Assistant Engineering Officer',
          role: 'spokesperson',
          desc: 'Community Access Roads & Water Works Maintenance',
          isUtility: true,
          category: 'Public Works & Roads',
        },
        {
          id: 'pdc_sec',
          label: '+ PDC Secretary',
          title: 'Sub-County Parish Development Committee (PDC) Secretary',
          role: 'spokesperson',
          desc: 'PDM Planning & Monitoring Coordinator',
          isUtility: false,
          category: 'PDM Governance',
        },
        {
          id: 'others',
          label: '+ Others (specify)',
          title: '',
          role: 'spokesperson',
          desc: 'Custom Sub-County Technical or Statutory Desk with real-time title input',
          isUtility: false,
          category: 'Custom Statutory Post',
        },
      ];
    }
    // Tier 1 (Parish Level)
    return [
      {
        id: 'lc1_chair',
        label: '+ LC1 Village Chairperson Liaison',
        title: 'LC1 Village Chairperson Liaison',
        role: 'spokesperson',
        desc: 'Village Baraza & Frontline Notices',
        isUtility: false,
        category: 'Village Leadership',
      },
      {
        id: 'vht_coord',
        label: '+ Village Health Team (VHT) Coordinator',
        title: 'Village Health Team (VHT) Coordinator',
        role: 'spokesperson',
        desc: 'Household Health & Immunization Alerts',
        isUtility: false,
        category: 'Grassroots Health',
      },
      {
        id: 'pdm_mobilizer',
        label: '+ PDM SACCO Enterprise Mobilizer',
        title: 'PDM SACCO Enterprise Mobilizer',
        role: 'spokesperson',
        desc: 'Beneficiary Enterprise & Subsidy Verification',
        isUtility: false,
        category: 'PDM Mobilization',
      },
      {
        id: 'youth_women_rep',
        label: '+ Parish Youth & Women Representative',
        title: 'Parish Youth & Women Council Representative',
        role: 'spokesperson',
        desc: 'Affirmative Action Mobilization Lead',
        isUtility: false,
        category: 'Community Representation',
      },
      {
        id: 'water_caretaker',
        label: '+ Parish Water User Committee Secretary',
        title: 'Parish Water User Committee Secretary',
        role: 'spokesperson',
        desc: 'Community Borehole Maintenance & Sanitation',
        isUtility: true,
        category: 'Water & Sanitation',
      },
      {
        id: 'others',
        label: '+ Others (specify)',
        title: '',
        role: 'spokesperson',
        desc: 'Custom Parish Desk with real-time title input',
        isUtility: false,
        category: 'Custom Statutory Post',
      },
    ];
  }

  // Multi-country auto-adoption logic (KE, NG, GH, RW, TZ, ZA, ET, EG, SN, ZM, ZW, US, GB, IN, DE, etc.)
  const rollout = NATIONAL_ROLLOUTS[c];
  const presets = getQuickTitlePresets(c as CountryCode, scope);

  if (c === 'KE') {
    if (tier >= 4) {
      return [
        { id: 'sc_admin', label: '+ SubCounty Admin', title: 'SubCounty Administrator', role: 'node_admin', desc: 'Sub-County Desk Accounting Officer', isUtility: false, category: 'Sub-County Administration' },
        { id: 'cecm', label: '+ County CECM', title: 'County Executive Committee Member (CECM)', role: 'node_admin', desc: 'County Ministry HQ Lead', isUtility: false, category: 'County Executive' },
        { id: 'works', label: '+ County Works Dir', title: 'County Director of Roads & Infrastructure', role: 'spokesperson', desc: 'Infrastructure Department Head', isUtility: false, category: 'Infrastructure' },
        { id: 'health', label: '+ County Health Dir', title: 'County Director of Health Services', role: 'spokesperson', desc: 'Hospitals & Clinics Lead', isUtility: false, category: 'Health Services' },
        { id: 'audit', label: '+ County Auditor / EACC', title: 'County Internal Auditor / EACC Liaison', role: 'read_only', desc: 'Audit Oversight & Integrity', isUtility: false, category: 'Oversight' },
        { id: 'util', label: '+ KPLC / Water Mgr', title: 'Area Power / Water Manager (KPLC / Water Co.)', role: 'spokesperson', desc: 'Utility Services Desk', isUtility: true, category: 'Utilities' },
      ];
    }
    if (tier === 2) {
      return [
        { id: 'ward_admin', label: '+ Ward Admin', title: 'Ward Administrator', role: 'spokesperson', desc: 'Frontline Grassroots Ward Lead (Direct Report)', isUtility: false, category: 'Ward Administration' },
        { id: 'cdo', label: '+ Ward Development Officer', title: 'Ward Community Development Officer', role: 'spokesperson', desc: 'Community Mobilization & Dispute Lead', isUtility: false, category: 'Community Services' },
        { id: 'agric', label: '+ Sub-County Agric Officer', title: 'Sub-County Agricultural & Livestock Officer', role: 'spokesperson', desc: 'Farming & Extension Lead', isUtility: false, category: 'Agriculture & Extension' },
        { id: 'health_insp', label: '+ Public Health Officer', title: 'Ward Public Health Inspector', role: 'spokesperson', desc: 'Sanitation, Clinics & Food Safety', isUtility: false, category: 'Health & Sanitation' },
        { id: 'revenue', label: '+ Sub-County Revenue Collector', title: 'Sub-County Revenue Collector', role: 'read_only', desc: 'County Own-Source Revenue Desk', isUtility: false, category: 'Revenue & Finance' },
        { id: 'works_insp', label: '+ Sub-County Roads Inspector', title: 'Sub-County Roads & Infrastructure Inspector', role: 'spokesperson', desc: 'Feeder Roads & Drainage Works', isUtility: true, category: 'Works & Infrastructure' },
        { id: 'wdc_sec', label: '+ WDC Secretary', title: 'Ward Development Committee (WDC) Secretary', role: 'spokesperson', desc: 'Ward Projects & Public Baraza Coordinator', isUtility: false, category: 'Ward Governance' },
      ];
    }
    return [
      { id: 'village_elder', label: '+ Village Elder / Administrator', title: 'Village Administrator / Elder Liaison', role: 'spokesperson', desc: 'Village Baraza & Frontline Alerts', isUtility: false, category: 'Village Administration' },
      { id: 'chv_coord', label: '+ Community Health Volunteer (CHV)', title: 'CHV Health Promoter Coordinator', role: 'spokesperson', desc: 'Household Health & Immunization Link', isUtility: false, category: 'Community Health' },
      { id: 'project_rep', label: '+ Ward Project Committee Member', title: 'Ward Project Beneficiary Representative', role: 'spokesperson', desc: 'Community Monitoring & Verification', isUtility: false, category: 'Citizen Oversight' },
    ];
  }

  if (c === 'NG') {
    if (tier >= 4) {
      return [
        { id: 'lga_chair', label: '+ LGA Chairman', title: 'Local Government Area Chairman', role: 'node_admin', desc: 'LGA Executive Desk', isUtility: false, category: 'LGA Executive' },
        { id: 'commissioner', label: '+ State Commissioner', title: 'Commissioner for Local Government Affairs', role: 'node_admin', desc: 'State Executive HQ', isUtility: false, category: 'State Ministry' },
        { id: 'works', label: '+ HOD Works & Transport', title: 'Head of Department (HOD) Works & Transport', role: 'spokesperson', desc: 'Public Works Department Lead', isUtility: false, category: 'Public Works' },
        { id: 'health', label: '+ Primary Health Director', title: 'Director of Primary Healthcare', role: 'spokesperson', desc: 'LGA Health Services Lead', isUtility: false, category: 'Health Services' },
        { id: 'icpc', label: '+ State Auditor / ICPC', title: 'LGA Auditor / Anti-Corruption Officer', role: 'read_only', desc: 'Audit & Fiscal Oversight', isUtility: false, category: 'Oversight' },
        { id: 'disco', label: '+ DisCo / Water Lead', title: 'DisCo Power / State Water Area Manager', role: 'spokesperson', desc: 'Utility Desk', isUtility: true, category: 'Utilities' },
      ];
    }
    if (tier === 2) {
      return [
        { id: 'councillor', label: '+ Ward Councillor', title: 'Ward Councillor / Supervisory Lead', role: 'spokesperson', desc: 'Grassroots Ward Political & Executive Lead', isUtility: false, category: 'Ward Leadership' },
        { id: 'cdo', label: '+ Community Development Officer', title: 'Community Development Officer (CDO)', role: 'spokesperson', desc: 'Grassroots Mobilization & Welfare Lead', isUtility: false, category: 'Community Services' },
        { id: 'agric', label: '+ Agricultural Extension Officer', title: 'LGA Agricultural Extension Officer', role: 'spokesperson', desc: 'Crop, Livestock & Input Subsidies', isUtility: false, category: 'Agriculture' },
        { id: 'health_insp', label: '+ Environmental Health Officer', title: 'Environmental Health Officer (EHO)', role: 'spokesperson', desc: 'Sanitation, Waste & Market Inspection', isUtility: false, category: 'Sanitation' },
        { id: 'revenue', label: '+ LGA Revenue Collector', title: 'LGA Internal Revenue Collector', role: 'read_only', desc: 'Market & Local Tax Compliance', isUtility: false, category: 'Revenue & Finance' },
        { id: 'phc_lead', label: '+ PHC Facility Focal Person', title: 'Primary Healthcare Centre (PHC) Lead', role: 'spokesperson', desc: 'Clinic Operations & Maternal Care', isUtility: false, category: 'Primary Healthcare' },
      ];
    }
    return [
      { id: 'community_head', label: '+ Community Head / Baale Liaison', title: 'Community Leader / Youth Representative', role: 'spokesperson', desc: 'Town Baraza & Grievance Liaison', isUtility: false, category: 'Community Elders' },
      { id: 'chew_coord', label: '+ CHEW Health Worker', title: 'Community Health Extension Worker (CHEW)', role: 'spokesperson', desc: 'Household Health & Clinic Referral', isUtility: false, category: 'Community Health' },
    ];
  }

  if (c === 'RW') {
    if (tier >= 4) {
      return [
        { id: 'mayor', label: '+ District Mayor', title: 'District Mayor (Akarere)', role: 'node_admin', desc: 'District Executive Authority', isUtility: false, category: 'District Administration' },
        { id: 'sector_es', label: '+ Sector Executive Secretary', title: 'Sector Executive Secretary (Umurenge ES)', role: 'node_admin', desc: 'Sector Accounting Officer', isUtility: false, category: 'Sector Administration' },
        { id: 'infra', label: '+ District Infrastructure Chief', title: 'District Infrastructure & Sanitation Lead', role: 'spokesperson', desc: 'Engineering & Roads Lead', isUtility: false, category: 'Infrastructure' },
        { id: 'health', label: '+ District Health Officer', title: 'District Health Director', role: 'spokesperson', desc: 'District Hospitals & Clinics Lead', isUtility: false, category: 'Health Services' },
        { id: 'audit', label: '+ District Internal Auditor', title: 'District Internal Auditor (Akarere)', role: 'read_only', desc: 'Compliance & Audit Oversight', isUtility: false, category: 'Oversight' },
      ];
    }
    if (tier === 2) {
      return [
        { id: 'cell_es', label: '+ Cell Executive Secretary', title: 'Cell Executive Secretary (Akagari ES)', role: 'spokesperson', desc: 'Frontline Grassroots Cell Desk (Direct Report)', isUtility: false, category: 'Cell Administration' },
        { id: 'sedo', label: '+ Socio-Economic Officer (SEDO)', title: 'Socio-Economic Development Officer (SEDO)', role: 'spokesperson', desc: 'Community Welfare, VUP & Imihigo Lead', isUtility: false, category: 'Economic Development' },
        { id: 'agronomist', label: '+ Sector Agronomist', title: 'Sector Agronomist & Vet Extension Lead', role: 'spokesperson', desc: 'Agriculture, Livestock & Land Consolidation', isUtility: false, category: 'Agriculture & Livestock' },
        { id: 'health_insp', label: '+ Sector Health Officer', title: 'Sector Health & Sanitation Inspector', role: 'spokesperson', desc: 'Hygiene, Health Center Link & Nutrition', isUtility: false, category: 'Health & Sanitation' },
        { id: 'civil_status', label: '+ Civil Registration Officer', title: 'Sector Civil Status & Land Registrar', role: 'spokesperson', desc: 'Notary, Land Titles & Civil Records', isUtility: false, category: 'Civil Registration' },
        { id: 'revenue', label: '+ District Revenue Officer', title: 'RRA / Sector Revenue Agent', role: 'read_only', desc: 'Local Tax & Market Dues Monitoring', isUtility: false, category: 'Revenue' },
      ];
    }
    return [
      { id: 'village_lead', label: '+ Umudugudu Leader', title: 'Village Leader (Umudugudu)', role: 'spokesperson', desc: 'Grassroots Community Meeting & Inteko Lead', isUtility: false, category: 'Village Leadership' },
      { id: 'chw_coord', label: '+ Community Health Worker (CHW)', title: 'CHW Coordinator (Umujyanama w’ubuzima)', role: 'spokesperson', desc: 'Household Health, Nutrition & Vaccination', isUtility: false, category: 'Community Health' },
    ];
  }

  // Fallback for all other countries: synthesize from CountryGovernanceSchema + rollout.lowestOfficerTeamRoles
  const gov = getCountryGovernanceSchema(c);
  if (tier >= 4) {
    return [
      { id: 'tier3_exec', label: `+ ${gov.tier3Short}`, title: gov.tier3Label, role: 'node_admin', desc: `${gov.tier3UnitLabel} Accounting Officer`, isUtility: false, category: `${gov.tier3UnitLabel} Leadership` },
      { id: 'tier2_exec', label: `+ ${gov.tier2Short}`, title: gov.tier2Label, role: 'node_admin', desc: `${gov.tier2UnitLabel} Operational Lead`, isUtility: false, category: `${gov.tier2UnitLabel} Administration` },
      { id: 'works_dir', label: `+ ${gov.tier3Short} Works & Roads Lead`, title: `${gov.countryName} Public Works & Roads Directorate`, role: 'spokesperson', desc: `${gov.utilityAgency.roadsName} Liaison`, isUtility: false, category: 'Infrastructure' },
      { id: 'health_dir', label: `+ ${gov.tier3Short} Health Officer`, title: `Director of Public Health Services (${gov.codePrefix})`, role: 'spokesperson', desc: 'Hospitals & Primary Clinics Lead', isUtility: false, category: 'Health Services' },
      { id: 'ombuds_auditor', label: `+ ${gov.ombudsman.shortName} & Internal Auditor`, title: `${gov.ombudsman.shortName} Compliance & Internal Audit Liaison`, role: 'read_only', desc: `${gov.fiscalGrantName} Oversight`, isUtility: false, category: 'Statutory Oversight' },
      { id: 'utility_mgr', label: `+ ${gov.utilityAgency.waterName.split('(')[0].trim()} Area Mgr`, title: `Area Utility Manager (${gov.utilityAgency.powerName} / Water)`, role: 'spokesperson', desc: 'Utility Infrastructure Desk', isUtility: true, category: 'Utilities' },
    ];
  }
  if (tier === 2) {
    return [
      { id: 'tier1_lead', label: `+ ${gov.tier1Short} (Direct Report)`, title: `${gov.tier1Label} (Direct Report)`, role: 'spokesperson', desc: `${gov.tier1UnitLabel} Frontline Head`, isUtility: false, category: `${gov.tier1UnitLabel} Administration` },
      { id: 'cdo_lead', label: `+ Community Development Officer`, title: `Community Development & ${gov.fiscalProgramName} Officer`, role: 'spokesperson', desc: 'Community Mobilization & Dispute Lead', isUtility: false, category: 'Community Services' },
      { id: 'health_insp', label: `+ Sanitation & Health Inspector`, title: `${gov.tier2Short} Public Health & Sanitation Inspector`, role: 'spokesperson', desc: 'Clinic Hygiene & Food Safety', isUtility: false, category: 'Health & Sanitation' },
      { id: 'works_eng', label: `+ Engineering & Water Officer`, title: `${gov.tier2Short} Works & Maintenance Engineer`, role: 'spokesperson', desc: 'Feeder Roads & Local Water Systems', isUtility: true, category: 'Works & Infrastructure' },
      { id: 'rev_audit', label: `+ Local Revenue & Grant Officer`, title: `${gov.tier2Short} Revenue & ${gov.fiscalProgramName} Clerk`, role: 'read_only', desc: `${gov.fiscalGrantName} Monitoring`, isUtility: false, category: 'Finance & Revenue' },
    ];
  }

  const dynamicRoles: StatutoryDesignation[] = (rollout?.lowestOfficerTeamRoles || []).map((r, idx) => ({
    id: `role_${idx}`,
    label: `+ ${r.role}`,
    title: r.role,
    desc: r.description,
    role: 'spokesperson' as const,
    isUtility: r.role.toLowerCase().includes('water') || r.role.toLowerCase().includes('works') || r.role.toLowerCase().includes('infrastructure'),
    category: 'Field & Grassroots Operations',
  }));

  const standardPresets: StatutoryDesignation[] = presets.map((p) => ({
    id: p.id,
    label: p.label,
    title: p.title,
    desc: p.desc || p.title,
    role: p.role,
    isUtility: p.isUtility,
    category: 'Statutory Presets',
  }));

  const combined = [...standardPresets];
  for (const dr of dynamicRoles) {
    if (!combined.some((item) => item.title.toLowerCase() === dr.title.toLowerCase())) {
      combined.push(dr);
    }
  }

  return combined;
}

