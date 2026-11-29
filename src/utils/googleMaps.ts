import { useEffect, useState } from 'react';
import { LanguageCode, Post, Project } from '../types';
import { getProjectCoverageSummary } from './projectCoverage';

export interface LatLngPoint {
  lat: number;
  lng: number;
}

export interface CountryMapCenter extends LatLngPoint {
  zoom: number;
}

export const COUNTRY_MAP_CENTERS: Record<string, CountryMapCenter> = {
  UG: { lat: 0.3476, lng: 32.5825, zoom: 7 },
  RW: { lat: -1.9403, lng: 29.8739, zoom: 9 },
  KE: { lat: -1.2921, lng: 36.8219, zoom: 7 },
  TZ: { lat: -6.369, lng: 34.8888, zoom: 6 },
  NG: { lat: 9.082, lng: 8.6753, zoom: 6 },
  GH: { lat: 7.9465, lng: -1.0232, zoom: 7 },
  ZA: { lat: -26.2041, lng: 28.0473, zoom: 6 },
  ET: { lat: 9.032, lng: 38.7469, zoom: 6 },
  BI: { lat: -3.3731, lng: 29.9189, zoom: 8 },
  CD: { lat: -4.4419, lng: 15.2663, zoom: 6 },
  SS: { lat: 4.8594, lng: 31.5713, zoom: 7 },
  ZM: { lat: -15.3875, lng: 28.3228, zoom: 6 },
  MW: { lat: -13.9626, lng: 33.7741, zoom: 7 },
  SN: { lat: 14.7167, lng: -17.4677, zoom: 7 },
  EG: { lat: 30.0444, lng: 31.2357, zoom: 6 },
  MA: { lat: 33.9716, lng: -6.8498, zoom: 6 },
  US: { lat: 38.9072, lng: -77.0369, zoom: 4 },
  GB: { lat: 51.5072, lng: -0.1276, zoom: 6 },
  FR: { lat: 48.8566, lng: 2.3522, zoom: 6 },
  DE: { lat: 52.52, lng: 13.405, zoom: 6 },
  IN: { lat: 28.6139, lng: 77.209, zoom: 5 },
  BR: { lat: -15.7975, lng: -47.8919, zoom: 5 },
  CA: { lat: 45.4215, lng: -75.6972, zoom: 5 },
  AU: { lat: -35.2809, lng: 149.13, zoom: 5 },
  JP: { lat: 35.6762, lng: 139.6503, zoom: 6 },
  SA: { lat: 24.7136, lng: 46.6753, zoom: 6 },
  AE: { lat: 24.4539, lng: 54.3773, zoom: 8 },
};

const CITY_DISTRICT_COORDS: Record<string, { lat: number; lng: number; region: 'CENTRAL' | 'WESTERN' | 'EASTERN' | 'NORTHERN' }> = {
  // Uganda
  KAMPALA: { lat: 0.3476, lng: 32.5825, region: 'CENTRAL' },
  KLA: { lat: 0.3476, lng: 32.5825, region: 'CENTRAL' },
  NAKAWA: { lat: 0.3326, lng: 32.6161, region: 'CENTRAL' },
  KAWEMPE: { lat: 0.3792, lng: 32.5574, region: 'CENTRAL' },
  MAKINDYE: { lat: 0.2784, lng: 32.5844, region: 'CENTRAL' },
  RUBAGA: { lat: 0.3037, lng: 32.5484, region: 'CENTRAL' },
  WAKISO: { lat: 0.3991, lng: 32.4785, region: 'CENTRAL' },
  NANSANA: { lat: 0.3636, lng: 32.5286, region: 'CENTRAL' },
  KIRA: { lat: 0.3972, lng: 32.6392, region: 'CENTRAL' },
  ENTEBBE: { lat: 0.0512, lng: 32.4637, region: 'CENTRAL' },
  MUKONO: { lat: 0.3533, lng: 32.7553, region: 'CENTRAL' },
  MASAKA: { lat: -0.3411, lng: 31.7361, region: 'CENTRAL' },
  JINJA: { lat: 0.439, lng: 33.2032, region: 'EASTERN' },
  MBALE: { lat: 1.0821, lng: 34.175, region: 'EASTERN' },
  SOROTI: { lat: 1.7146, lng: 33.6111, region: 'EASTERN' },
  TORORO: { lat: 0.6929, lng: 34.1809, region: 'EASTERN' },
  GULU: { lat: 2.7724, lng: 32.2881, region: 'NORTHERN' },
  LIRA: { lat: 2.2499, lng: 32.8998, region: 'NORTHERN' },
  ARUA: { lat: 3.0201, lng: 30.9111, region: 'NORTHERN' },
  MOROTO: { lat: 2.5345, lng: 34.6666, region: 'NORTHERN' },
  MBARARA: { lat: -0.6072, lng: 30.6545, region: 'WESTERN' },
  KASESE: { lat: 0.1833, lng: 30.0833, region: 'WESTERN' },
  KABALE: { lat: -1.2486, lng: 29.9899, region: 'WESTERN' },
  HOIMA: { lat: 1.4331, lng: 31.3524, region: 'WESTERN' },
  'FORT PORTAL': { lat: 0.671, lng: 30.275, region: 'WESTERN' },
  // Rwanda
  KIGALI: { lat: -1.9441, lng: 30.0619, region: 'CENTRAL' },
  GASABO: { lat: -1.8944, lng: 30.1127, region: 'CENTRAL' },
  KICUKIRO: { lat: -1.9873, lng: 30.1046, region: 'CENTRAL' },
  NYARUGENGE: { lat: -1.9536, lng: 30.0588, region: 'CENTRAL' },
  KIMIRONKO: { lat: -1.9424, lng: 30.1258, region: 'CENTRAL' },
  REMERA: { lat: -1.9571, lng: 30.1112, region: 'CENTRAL' },
  NYAMIRAMBO: { lat: -1.9794, lng: 30.0445, region: 'CENTRAL' },
  MUSANZE: { lat: -1.4998, lng: 29.635, region: 'NORTHERN' },
  RUBAVU: { lat: -1.6812, lng: 29.2571, region: 'WESTERN' },
  GISENYI: { lat: -1.6812, lng: 29.2571, region: 'WESTERN' },
  HUYE: { lat: -2.5969, lng: 29.7394, region: 'WESTERN' },
  BUTARE: { lat: -2.5969, lng: 29.7394, region: 'WESTERN' },
  MUHANGA: { lat: -2.0789, lng: 29.7567, region: 'WESTERN' },
  RUSIZI: { lat: -2.4846, lng: 28.9075, region: 'WESTERN' },
  NYAGATARE: { lat: -1.2981, lng: 30.3267, region: 'EASTERN' },
  RWAMAGANA: { lat: -1.9487, lng: 30.4347, region: 'EASTERN' },
  KAYONZA: { lat: -1.8947, lng: 30.5177, region: 'EASTERN' },
  // Kenya
  NAIROBI: { lat: -1.2921, lng: 36.8219, region: 'CENTRAL' },
  WESTLANDS: { lat: -1.2676, lng: 36.8115, region: 'CENTRAL' },
  KILIMANI: { lat: -1.2895, lng: 36.7832, region: 'CENTRAL' },
  MOMBASA: { lat: -4.0435, lng: 39.6682, region: 'EASTERN' },
  KISUMU: { lat: -0.0917, lng: 34.768, region: 'WESTERN' },
  NAKURU: { lat: -0.3031, lng: 36.08, region: 'CENTRAL' },
  ELDORET: { lat: 0.5143, lng: 35.2698, region: 'WESTERN' },
  // Tanzania
  'DAR ES SALAAM': { lat: -6.7924, lng: 39.2083, region: 'EASTERN' },
  DODOMA: { lat: -6.163, lng: 35.7516, region: 'CENTRAL' },
  ARUSHA: { lat: -3.3869, lng: 36.683, region: 'NORTHERN' },
  MWANZA: { lat: -2.5164, lng: 32.9175, region: 'NORTHERN' },
  // Nigeria
  ABUJA: { lat: 9.0765, lng: 7.3986, region: 'CENTRAL' },
  LAGOS: { lat: 6.5244, lng: 3.3792, region: 'WESTERN' },
  KANO: { lat: 12.0022, lng: 8.592, region: 'NORTHERN' },
  // Ghana / South Africa / Ethiopia
  ACCRA: { lat: 5.6037, lng: -0.187, region: 'CENTRAL' },
  KUMASI: { lat: 6.6885, lng: -1.6244, region: 'CENTRAL' },
  JOHANNESBURG: { lat: -26.2041, lng: 28.0473, region: 'CENTRAL' },
  'CAPE TOWN': { lat: -33.9249, lng: 18.4241, region: 'WESTERN' },
  'ADDIS ABABA': { lat: 9.032, lng: 38.7469, region: 'CENTRAL' },
};

export function inferRegionFromLatLng(
  lat: number,
  lng: number,
  countryCode: string
): 'CENTRAL' | 'WESTERN' | 'EASTERN' | 'NORTHERN' {
  const center = COUNTRY_MAP_CENTERS[countryCode.toUpperCase()] || COUNTRY_MAP_CENTERS.UG;
  const dLat = lat - center.lat;
  const dLng = lng - center.lng;
  if (Math.abs(dLat) < 0.25 && Math.abs(dLng) < 0.25) return 'CENTRAL';
  if (dLat > 0.35) return 'NORTHERN';
  if (dLng > 0.25) return 'EASTERN';
  if (dLng < -0.25) return 'WESTERN';
  return 'CENTRAL';
}

export function resolvePostLatLng(
  post: Post,
  idx: number,
  activeCountry: string
): { lat: number; lng: number; region: 'CENTRAL' | 'WESTERN' | 'EASTERN' | 'NORTHERN' } {
  const rawLat = post.gps?.lat !== undefined ? parseFloat(String(post.gps.lat)) : NaN;
  const rawLng = post.gps?.lng !== undefined ? parseFloat(String(post.gps.lng)) : NaN;

  // Deterministic slight jitter so reports at identical coordinates remain distinct clickable pins
  const jitterLat = (((idx % 7) - 3) * 0.0045);
  const jitterLng = ((((idx * 3) % 7) - 3) * 0.0045);

  if (!Number.isNaN(rawLat) && !Number.isNaN(rawLng) && Math.abs(rawLat) <= 90 && Math.abs(rawLng) <= 180) {
    // Only trust gps if it sits broadly in the target country unless user explicitly tagged it
    const center = COUNTRY_MAP_CENTERS[activeCountry.toUpperCase()];
    const nearCountry =
      !center ||
      (Math.abs(rawLat - center.lat) < 12 && Math.abs(rawLng - center.lng) < 12);
    if (nearCountry) {
      return {
        lat: rawLat + jitterLat * 0.35,
        lng: rawLng + jitterLng * 0.35,
        region: inferRegionFromLatLng(rawLat, rawLng, activeCountry),
      };
    }
  }

  const hay = `${post.location || ''} ${post.territory?.district || ''} ${post.territory?.subcounty || ''} ${post.territory?.parish || ''}`.toUpperCase();
  for (const [key, coords] of Object.entries(CITY_DISTRICT_COORDS)) {
    if (hay.includes(key)) {
      return {
        lat: coords.lat + jitterLat,
        lng: coords.lng + jitterLng,
        region: coords.region,
      };
    }
  }

  const center = COUNTRY_MAP_CENTERS[activeCountry.toUpperCase()] || COUNTRY_MAP_CENTERS.UG;
  const spreadLat = ((idx % 5) - 2) * 0.028 + jitterLat;
  const spreadLng = (((idx * 2) % 5) - 2) * 0.028 + jitterLng;
  return {
    lat: center.lat + spreadLat,
    lng: center.lng + spreadLng,
    region: inferRegionFromLatLng(center.lat + spreadLat, center.lng + spreadLng, activeCountry),
  };
}

export function resolveProjectLatLng(
  project: Project,
  idx: number,
  activeCountry: string
): {
  start: { lat: number; lng: number; region: 'CENTRAL' | 'WESTERN' | 'EASTERN' | 'NORTHERN' };
  end: { lat: number; lng: number } | null;
  cov: ReturnType<typeof getProjectCoverageSummary>;
} {
  const cov = getProjectCoverageSummary(project);
  const center = COUNTRY_MAP_CENTERS[activeCountry.toUpperCase()] || COUNTRY_MAP_CENTERS.UG;

  let startLat = cov.gpsPoint?.lat;
  let startLng = cov.gpsPoint?.lng;
  let region: 'CENTRAL' | 'WESTERN' | 'EASTERN' | 'NORTHERN' = 'CENTRAL';

  const hay = `${project.loc || ''} ${cov.districtNames.join(' ')} ${cov.parishNames.join(' ')}`.toUpperCase();

  if (typeof startLat !== 'number' || typeof startLng !== 'number' || Number.isNaN(startLat) || Number.isNaN(startLng)) {
    let matched: { lat: number; lng: number; region: 'CENTRAL' | 'WESTERN' | 'EASTERN' | 'NORTHERN' } | null = null;
    for (const [key, coords] of Object.entries(CITY_DISTRICT_COORDS)) {
      if (hay.includes(key)) {
        matched = coords;
        break;
      }
    }
    if (matched) {
      startLat = matched.lat + (((idx % 5) - 2) * 0.008);
      startLng = matched.lng + ((((idx * 2) % 5) - 2) * 0.008);
      region = matched.region;
    } else {
      startLat = center.lat + (((idx % 5) - 2) * 0.035);
      startLng = center.lng + ((((idx * 3) % 5) - 2) * 0.035);
      region = inferRegionFromLatLng(startLat, startLng, activeCountry);
    }
  } else {
    region = inferRegionFromLatLng(startLat, startLng, activeCountry);
  }

  let end: { lat: number; lng: number } | null = null;
  if (cov.corridorEndGps && typeof cov.corridorEndGps.lat === 'number' && typeof cov.corridorEndGps.lng === 'number') {
    end = { lat: cov.corridorEndGps.lat, lng: cov.corridorEndGps.lng };
  } else if (cov.corridorType === 'multi_parish_corridor') {
    end = { lat: startLat + 0.018, lng: startLng + 0.022 };
  }

  return {
    start: { lat: startLat, lng: startLng, region },
    end,
    cov,
  };
}

export function toGoogleMapsLanguage(lang: LanguageCode | string): string {
  const map: Record<string, string> = {
    EN: 'en',
    SW: 'sw',
    LG: 'lg',
    RW: 'rw',
    FR: 'fr',
    ES: 'es',
    AR: 'ar',
    PT: 'pt',
    DE: 'de',
    ZH: 'zh-CN',
    HI: 'hi',
    RU: 'ru',
    JA: 'ja',
    BN: 'bn',
    NK: 'en',
    LU: 'en',
    HA: 'ha',
    YO: 'yo',
    AM: 'am',
    ZU: 'zu',
  };
  return map[String(lang || 'EN').toUpperCase()] || 'en';
}

export function dispatchGmpQuotaErrorIfNeeded(err: unknown) {
  const msg = String((err as any)?.message || err || '');
  const status = String((err as any)?.status || (err as any)?.code || '');
  if (
    msg.includes('RESOURCE_EXHAUSTED') ||
    msg.includes('OVER_QUERY_LIMIT') ||
    msg.includes('OverQuotaMapError') ||
    msg.includes('QuotaExceededError') ||
    status === '429' ||
    status === 'RESOURCE_EXHAUSTED' ||
    status === 'OVER_QUERY_LIMIT'
  ) {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
    }
  }
}

let cachedRuntimeMapsKey: string | null = null;

export function useGoogleMapsApiKey(): { apiKey: string; isResolving: boolean } {
  const envKey =
    (import.meta as any)?.env?.VITE_GOOGLE_MAPS_API_KEY ||
    (typeof process !== 'undefined' ? (process.env as any)?.GOOGLE_MAPS_API_KEY : '') ||
    '';

  const [apiKey, setApiKey] = useState<string>(() => envKey || cachedRuntimeMapsKey || '');
  const [isResolving, setIsResolving] = useState<boolean>(() => !(envKey || cachedRuntimeMapsKey));

  useEffect(() => {
    if (envKey) {
      cachedRuntimeMapsKey = envKey;
      setApiKey(envKey);
      setIsResolving(false);
      return;
    }
    if (cachedRuntimeMapsKey !== null) {
      setApiKey(cachedRuntimeMapsKey);
      setIsResolving(false);
      return;
    }

    let cancelled = false;
    fetch('/api/maps/config')
      .then((res) => (res.ok ? res.json() : { apiKey: '' }))
      .then((data) => {
        if (cancelled) return;
        const resolved = typeof data?.apiKey === 'string' ? data.apiKey.trim() : '';
        cachedRuntimeMapsKey = resolved;
        setApiKey(resolved);
      })
      .catch(() => {
        if (!cancelled) {
          cachedRuntimeMapsKey = '';
          setApiKey('');
        }
      })
      .finally(() => {
        if (!cancelled) setIsResolving(false);
      });

    return () => {
      cancelled = true;
    };
  }, [envKey]);

  return { apiKey, isResolving };
}
