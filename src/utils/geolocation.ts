import { CountryCode, Department } from '../types';
import { SEED_ENTERPRISE_BRANCHES } from '../data/enterpriseBranches';

export interface GeoCoordinates {
  lat: number;
  lng: number;
}

/**
 * Silent timezone-based country detection for initial landing when no user choice is saved.
 * Never triggers a browser permission prompt.
 */
export function detectVisitorCountryCode(): CountryCode {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    const map: Record<string, CountryCode> = {
      'Africa/Kampala': 'UG',
      'Africa/Nairobi': 'KE',
      'Africa/Kigali': 'RW',
      'Africa/Lagos': 'NG',
      'Africa/Accra': 'GH',
      'Africa/Dar_es_Salaam': 'TZ',
      'Africa/Johannesburg': 'ZA',
      'Africa/Addis_Ababa': 'ET',
      'Africa/Cairo': 'EG',
      'Africa/Dakar': 'SN',
      'Africa/Lusaka': 'ZM',
      'Africa/Harare': 'ZW',
      'Africa/Maputo': 'MZ',
      'Africa/Windhoek': 'NA',
      'Africa/Gaborone': 'BW',
      'Africa/Douala': 'CM',
      'Africa/Abidjan': 'CI',
      'Africa/Casablanca': 'MA',
      'Africa/Tunis': 'TN',
      'Africa/Algiers': 'DZ',
      'Europe/London': 'GB',
      'Europe/Berlin': 'DE',
      'Europe/Paris': 'FR',
      'Europe/Rome': 'IT',
      'Europe/Madrid': 'ES',
      'Europe/Amsterdam': 'NL',
      'Europe/Dublin': 'IE',
      'Europe/Zurich': 'CH',
      'Europe/Vienna': 'AT',
      'Europe/Brussels': 'BE',
      'Europe/Stockholm': 'SE',
      'Europe/Oslo': 'NO',
      'Europe/Helsinki': 'FI',
      'Europe/Copenhagen': 'DK',
      'Europe/Warsaw': 'PL',
      'America/New_York': 'US',
      'America/Chicago': 'US',
      'America/Denver': 'US',
      'America/Los_Angeles': 'US',
      'America/Toronto': 'CA',
      'America/Vancouver': 'CA',
      'America/Mexico_City': 'MX',
      'America/Sao_Paulo': 'BR',
      'Asia/Kolkata': 'IN',
      'Asia/Calcutta': 'IN',
      'Asia/Dubai': 'AE',
      'Asia/Riyadh': 'SA',
      'Asia/Singapore': 'SG',
      'Asia/Tokyo': 'JP',
      'Asia/Seoul': 'KR',
      'Australia/Sydney': 'AU',
    };
    if (map[tz]) return map[tz];
  } catch {}
  return 'UG';
}

/**
 * Requests device GPS coordinates cleanly with sensible mobile timeout.
 */
export function acquireBrowserCoordinates(): Promise<GeoCoordinates | null> {
  return new Promise((resolve) => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      resolve(null);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        resolve({
          lat: Number(pos.coords.latitude.toFixed(5)),
          lng: Number(pos.coords.longitude.toFixed(5)),
        });
      },
      () => resolve(null),
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 120000 }
    );
  });
}

/**
 * Haversine distance in kilometers between two GPS points.
 */
export function distanceKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export function formatDistance(km: number): string {
  if (km < 1) {
    return `${Math.max(50, Math.round(km * 1000 / 10) * 10)} m away`;
  }
  if (km < 10) {
    return `${km.toFixed(1)} km away`;
  }
  return `${Math.round(km)} km away`;
}

/**
 * Determines whether a department/entity belongs strictly to the Government / Public B2G track
 * rather than Private / Commercial / Civil-Society B2B providers.
 */
export function isGovernmentDept(dept: Pick<Department, 'id' | 'lane' | 'category'>): boolean {
  if (!dept) return false;
  if (dept.category === 'government') return true;
  if (dept.lane === 'civic') return true;
  return false;
}

const COUNTRY_HUB_COORDS: Record<string, GeoCoordinates> = {
  UG: { lat: 0.3136, lng: 32.5811 }, // Kampala
  KE: { lat: -1.2921, lng: 36.8219 }, // Nairobi
  RW: { lat: -1.9441, lng: 30.0619 }, // Kigali
  NG: { lat: 6.5244, lng: 3.3792 }, // Lagos
  GH: { lat: 5.6037, lng: -0.187 }, // Accra
  TZ: { lat: -6.7924, lng: 39.2083 }, // Dar es Salaam
  ZA: { lat: -26.2041, lng: 28.0473 }, // Johannesburg
  ET: { lat: 9.032, lng: 38.7469 }, // Addis Ababa
  EG: { lat: 30.0444, lng: 31.2357 }, // Cairo
  US: { lat: 40.7128, lng: -74.006 }, // New York
  GB: { lat: 51.5074, lng: -0.1278 }, // London
  CA: { lat: 43.6532, lng: -79.3832 }, // Toronto
  IN: { lat: 28.6139, lng: 77.209 }, // New Delhi
  AE: { lat: 25.2048, lng: 55.2708 }, // Dubai
  AU: { lat: -33.8688, lng: 151.2093 }, // Sydney
  DE: { lat: 52.52, lng: 13.405 }, // Berlin
  FR: { lat: 48.8566, lng: 2.3522 }, // Paris
};

const LOCATION_ANCHORS: Array<{ match: string; coords: GeoCoordinates }> = [
  // Uganda hubs & Kampala divisions
  { match: 'nakasero', coords: { lat: 0.3198, lng: 32.5804 } },
  { match: 'kololo', coords: { lat: 0.3304, lng: 32.5923 } },
  { match: 'kisementi', coords: { lat: 0.3338, lng: 32.5881 } },
  { match: 'kamwokya', coords: { lat: 0.3396, lng: 32.5877 } },
  { match: 'acacia', coords: { lat: 0.3339, lng: 32.5871 } },
  { match: 'makerere', coords: { lat: 0.3348, lng: 32.5685 } },
  { match: 'mulago', coords: { lat: 0.3401, lng: 32.5762 } },
  { match: 'nakawa', coords: { lat: 0.3305, lng: 32.6137 } },
  { match: 'bugolobi', coords: { lat: 0.3156, lng: 32.6177 } },
  { match: 'naguru', coords: { lat: 0.3432, lng: 32.6054 } },
  { match: 'ntinda', coords: { lat: 0.3519, lng: 32.6131 } },
  { match: 'kyambogo', coords: { lat: 0.3524, lng: 32.6317 } },
  { match: 'banda', coords: { lat: 0.3547, lng: 32.6345 } },
  { match: 'namuwongo', coords: { lat: 0.3081, lng: 32.6041 } },
  { match: 'kisugu', coords: { lat: 0.3054, lng: 32.6062 } },
  { match: 'makindye', coords: { lat: 0.2896, lng: 32.5851 } },
  { match: 'kabalagala', coords: { lat: 0.2994, lng: 32.5988 } },
  { match: 'entebbe', coords: { lat: 0.0512, lng: 32.4637 } },
  { match: 'wakiso', coords: { lat: 0.4044, lng: 32.4594 } },
  { match: 'gayaza', coords: { lat: 0.4494, lng: 32.6114 } },
  { match: 'mukono', coords: { lat: 0.3533, lng: 32.7553 } },
  { match: 'namagunga', coords: { lat: 0.3712, lng: 32.8105 } },
  { match: 'budo', coords: { lat: 0.2468, lng: 32.4785 } },
  { match: 'mbarara', coords: { lat: -0.6072, lng: 30.6545 } },
  { match: 'owino', coords: { lat: 0.3106, lng: 32.5738 } },
  { match: 'kisenyi', coords: { lat: 0.3095, lng: 32.5702 } },
  // Kenya
  { match: 'westlands', coords: { lat: -1.2673, lng: 36.811 } },
  { match: 'kilimani', coords: { lat: -1.2901, lng: 36.784 } },
  { match: 'parklands', coords: { lat: -1.2614, lng: 36.818 } },
  // Rwanda
  { match: 'kimironko', coords: { lat: -1.9462, lng: 30.1257 } },
  { match: 'nyarugenge', coords: { lat: -1.9536, lng: 30.0606 } },
  { match: 'kacyiru', coords: { lat: -1.9367, lng: 30.0882 } },
  // Nigeria
  { match: 'victoria island', coords: { lat: 6.4281, lng: 3.4219 } },
  { match: 'ikeja', coords: { lat: 6.6018, lng: 3.3515 } },
  { match: 'akoka', coords: { lat: 6.5158, lng: 3.3898 } },
];

function deterministicHashOffset(seed: string): { dLat: number; dLng: number } {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const normA = ((h & 0xffff) / 0xffff - 0.5) * 0.045; // ±~2.5km spread
  const normB = (((h >>> 16) & 0xffff) / 0xffff - 0.5) * 0.045;
  return { dLat: normA, dLng: normB };
}

/**
 * Resolves approximate coordinates for a service provider or its nearest branch
 * so distance-based discovery works consistently across desktop & mobile.
 */
export function getEntityCoordinates(dept: Department, country: CountryCode): GeoCoordinates {
  const countryHub = COUNTRY_HUB_COORDS[country] || { lat: 0.3136, lng: 32.5811 };
  const branch = SEED_ENTERPRISE_BRANCHES.find((b) => b.deptId === dept.id && b.country === country);
  const hay = `${dept.location || ''} ${dept.name || ''} ${dept.full || ''} ${branch?.parish || ''} ${branch?.district || ''}`.toLowerCase();

  for (const anchor of LOCATION_ANCHORS) {
    if (hay.includes(anchor.match)) {
      const off = deterministicHashOffset(dept.id);
      return {
        lat: anchor.coords.lat + off.dLat * 0.25,
        lng: anchor.coords.lng + off.dLng * 0.25,
      };
    }
  }

  const off = deterministicHashOffset(`${country}_${dept.id}`);
  return {
    lat: countryHub.lat + off.dLat,
    lng: countryHub.lng + off.dLng,
  };
}
