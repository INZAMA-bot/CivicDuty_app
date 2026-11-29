import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  APIProvider,
  AdvancedMarker,
  ColorScheme,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
  useApiIsLoaded,
  useApiLoadingStatus,
  APILoadingStatus,
  useMap,
} from '@vis.gl/react-google-maps';
import { useApp } from '../context/AppContext';
import { Post, Project } from '../types';
import {
  Compass,
  Crosshair,
  ExternalLink,
  HardHat,
  Layers,
  MapPin,
} from 'lucide-react';
import { getDept } from '../utils/helpers';
import { getCountryGovernanceSchema } from '../data/countryGovernance';
import { isGovernmentDept } from '../utils/geolocation';
import {
  COUNTRY_MAP_CENTERS,
  LatLngPoint,
  resolvePostLatLng,
  resolveProjectLatLng,
  toGoogleMapsLanguage,
  useGoogleMapsApiKey,
} from '../utils/googleMaps';
import { GooglePlacesSearchBox, SelectedGooglePlace } from './GooglePlacesSearchBox';

interface GeospatialSignalMapProps {
  initialRegion?: 'ALL' | 'CENTRAL' | 'WESTERN' | 'EASTERN' | 'NORTHERN';
  customPosts?: Post[];
  projects?: Project[];
  projectsOnly?: boolean;
  compact?: boolean;
  onSelectPost?: (post: Post) => void;
  onSelectProject?: (project: Project) => void;
}

interface PinItem {
  post: Post;
  lat: number;
  lng: number;
  region: 'CENTRAL' | 'WESTERN' | 'EASTERN' | 'NORTHERN';
  signalColor: 'red' | 'amber' | 'green';
}

interface ProjectPinItem {
  proj: Project;
  cov: ReturnType<typeof resolveProjectLatLng>['cov'];
  start: { lat: number; lng: number; region: 'CENTRAL' | 'WESTERN' | 'EASTERN' | 'NORTHERN' };
  end: { lat: number; lng: number } | null;
}

const SignalAdvancedMarker: React.FC<{
  item: PinItem;
  isSelected: boolean;
  onSelect: (post: Post, marker: google.maps.marker.AdvancedMarkerElement | null) => void;
}> = ({ item, isSelected, onSelect }) => {
  const [markerRef, marker] = useAdvancedMarkerRef();
  const bg =
    item.signalColor === 'red'
      ? '#ef4444'
      : item.signalColor === 'amber'
      ? '#f59e0b'
      : '#10b981';
  const border =
    item.signalColor === 'red'
      ? '#991b1b'
      : item.signalColor === 'amber'
      ? '#92400e'
      : '#065f46';

  return (
    <AdvancedMarker
      ref={markerRef}
      position={{ lat: item.lat, lng: item.lng }}
      title={item.post.title}
      zIndex={isSelected ? 1000 : item.signalColor === 'red' ? 300 : 100}
      onClick={() => onSelect(item.post, marker)}
    >
      <Pin
        background={bg}
        borderColor={isSelected ? '#ffffff' : border}
        glyphColor="#ffffff"
        scale={isSelected ? 1.25 : 0.95}
      />
    </AdvancedMarker>
  );
};

const ProjectAdvancedMarker: React.FC<{
  item: ProjectPinItem;
  isSelected: boolean;
  onSelect: (proj: Project, marker: google.maps.marker.AdvancedMarkerElement | null) => void;
}> = ({ item, isSelected, onSelect }) => {
  const [markerRef, marker] = useAdvancedMarkerRef();
  const isDefects = item.proj.status === 'defects';
  const isCompleted = item.proj.status === 'completed';
  const pinColor = isDefects ? '#f59e0b' : isCompleted ? '#10b981' : '#0284c7';

  return (
    <AdvancedMarker
      ref={markerRef}
      position={{ lat: item.start.lat, lng: item.start.lng }}
      title={item.proj.title}
      zIndex={isSelected ? 1000 : 400}
      onClick={() => onSelect(item.proj, marker)}
    >
      <div
        className={`flex items-center justify-center rounded-lg border-2 shadow-md transition-transform ${
          isSelected ? 'scale-125 border-white' : 'border-slate-900'
        }`}
        style={{
          width: isSelected ? 28 : 22,
          height: isSelected ? 28 : 22,
          backgroundColor: pinColor,
          transform: 'rotate(45deg)',
        }}
      >
        <span
          className="text-[10px] font-bold text-white leading-none"
          style={{ transform: 'rotate(-45deg)' }}
        >
          W
        </span>
      </div>
    </AdvancedMarker>
  );
};

const MapOverlaysController: React.FC<{
  pins: PinItem[];
  projectPins: ProjectPinItem[];
  viewMode: 'PINS' | 'HEATMAP';
  targetCenter: { lat: number; lng: number; zoom: number } | null;
  targetViewport?: google.maps.LatLngBoundsLiteral | google.maps.LatLngBounds | null;
}> = ({ pins, projectPins, viewMode, targetCenter, targetViewport }) => {
  const map = useMap();

  useEffect(() => {
    if (!map) return;
    if (targetViewport) {
      map.fitBounds(targetViewport);
      return;
    }
    if (targetCenter) {
      map.panTo({ lat: targetCenter.lat, lng: targetCenter.lng });
      map.setZoom(targetCenter.zoom);
    }
  }, [map, targetCenter, targetViewport]);

  // Corridor Polylines for multi-parish / highway public works
  useEffect(() => {
    if (!map || typeof google === 'undefined' || !google.maps) return;
    const polylines: google.maps.Polyline[] = [];

    projectPins.forEach((item) => {
      if (!item.end) return;
      const isDefects = item.proj.status === 'defects';
      const isCompleted = item.proj.status === 'completed';
      const color = isDefects ? '#f59e0b' : isCompleted ? '#10b981' : '#0284c7';

      const line = new google.maps.Polyline({
        path: [
          { lat: item.start.lat, lng: item.start.lng },
          { lat: item.end.lat, lng: item.end.lng },
        ],
        geodesic: true,
        strokeColor: color,
        strokeOpacity: 0.85,
        strokeWeight: 4,
        map,
      });
      polylines.push(line);
    });

    return () => {
      polylines.forEach((p) => p.setMap(null));
    };
  }, [map, projectPins]);

  // Signal Density Zones in HEATMAP mode (native Google Maps Circles — zero legacy HeatmapLayer/WebGL dependency)
  useEffect(() => {
    if (!map || viewMode !== 'HEATMAP' || typeof google === 'undefined' || !google.maps) return;
    const circles: google.maps.Circle[] = [];

    pins.forEach((pin) => {
      const color =
        pin.signalColor === 'red'
          ? '#ef4444'
          : pin.signalColor === 'amber'
          ? '#f59e0b'
          : '#10b981';

      const circle = new google.maps.Circle({
        strokeColor: color,
        strokeOpacity: 0.45,
        strokeWeight: 1,
        fillColor: color,
        fillOpacity: pin.signalColor === 'red' ? 0.34 : 0.24,
        map,
        center: { lat: pin.lat, lng: pin.lng },
        radius: pin.signalColor === 'red' ? 4200 : 2800,
      });
      circles.push(circle);
    });

    return () => {
      circles.forEach((c) => c.setMap(null));
    };
  }, [map, pins, viewMode]);

  return null;
};

const MapStatusMonitor: React.FC<{
  onQuotaFailure?: () => void;
}> = ({ onQuotaFailure }) => {
  const isLoaded = useApiIsLoaded();
  const status = useApiLoadingStatus();

  useEffect(() => {
    if (status === APILoadingStatus.AUTH_FAILURE || status === APILoadingStatus.FAILED) {
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
      }
      onQuotaFailure?.();
    }
  }, [status, onQuotaFailure]);

  if (status === APILoadingStatus.AUTH_FAILURE || status === APILoadingStatus.FAILED) {
    return (
      <div className="absolute inset-0 z-20 flex items-center justify-center bg-slate-950/75 text-white p-4 text-center">
        <div className="max-w-xs space-y-1.5">
          <p className="text-xs font-bold">Unable to load interactive map tiles.</p>
          <p className="text-[11px] text-slate-300">
            Please check your network connection or Google Maps API quota.
          </p>
        </div>
      </div>
    );
  }

  if (!isLoaded) {
    return (
      <div className="absolute inset-0 z-10 flex items-center justify-center bg-slate-900/40 backdrop-blur-[1px] pointer-events-none">
        <span className="px-3 py-1.5 rounded-xl bg-slate-900/90 text-white text-[11px] font-mono font-semibold">
          Loading Google Maps...
        </span>
      </div>
    );
  }

  return null;
};

export const GeospatialSignalMap: React.FC<GeospatialSignalMapProps> = ({
  initialRegion = 'ALL',
  customPosts,
  projects = [],
  projectsOnly = false,
  compact = false,
  onSelectPost,
  onSelectProject,
}) => {
  const {
    posts,
    setActivePost,
    setActiveProject,
    go,
    theme,
    user,
    selectedCountry,
    language,
    isGovEnabled,
    isCdOpsExempt,
    requestUserGeo,
    userGeo,
  } = useApp();

  const { apiKey: mapsApiKey, isResolving: isResolvingMapsKey } = useGoogleMapsApiKey();
  const activeCountry = (
    (user && !isCdOpsExempt ? user.country : selectedCountry || user?.country || 'UG') as string
  ).toUpperCase();
  const govEnabled = isGovEnabled(activeCountry as any);
  const gov = useMemo(() => getCountryGovernanceSchema(activeCountry), [activeCountry]);
  const isUg = activeCountry === 'UG';

  const [selectedRegion, setSelectedRegion] = useState<'ALL' | 'CENTRAL' | 'WESTERN' | 'EASTERN' | 'NORTHERN'>(initialRegion);
  const [activeSignalFilter, setActiveSignalFilter] = useState<'ALL' | 'RED' | 'AMBER' | 'GREEN'>('ALL');
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [anchorMarker, setAnchorMarker] = useState<google.maps.marker.AdvancedMarkerElement | null>(null);
  const [viewMode, setViewMode] = useState<'PINS' | 'HEATMAP'>('PINS');
  const [mapStyle, setMapStyle] = useState<'roadmap' | 'hybrid' | 'terrain'>('roadmap');
  const [searchedPlaceMarker, setSearchedPlaceMarker] = useState<SelectedGooglePlace | null>(null);
  const [targetCamera, setTargetCamera] = useState<{ lat: number; lng: number; zoom: number } | null>(null);
  const [targetViewport, setTargetViewport] = useState<google.maps.LatLngBoundsLiteral | google.maps.LatLngBounds | null>(null);
  const [userGpsMarker, setUserGpsMarker] = useState<LatLngPoint | null>(null);
  const [locatingGps, setLocatingGps] = useState(false);

  const countryCenter = useMemo(
    () => COUNTRY_MAP_CENTERS[activeCountry] || COUNTRY_MAP_CENTERS.UG,
    [activeCountry]
  );

  // Re-center Google Map smoothly whenever the active jurisdiction changes
  useEffect(() => {
    setSelectedPost(null);
    setSelectedProject(null);
    setAnchorMarker(null);
    setSearchedPlaceMarker(null);
    setTargetViewport(null);
    setTargetCamera({
      lat: countryCenter.lat,
      lng: countryCenter.lng,
      zoom: countryCenter.zoom,
    });
  }, [activeCountry, countryCenter]);

  const sourcePosts = projectsOnly ? [] : customPosts || posts;

  const filteredPosts = useMemo(() => {
    return sourcePosts.filter((p) => {
      if ((p.country || '').toUpperCase() !== activeCountry) return false;
      if (!govEnabled) {
        const d = getDept(p.country, p.dept);
        if ((p.lane !== 'consumer' && isGovernmentDept(d)) || p.category === 'corruption' || p.category === 'police') {
          return false;
        }
      }
      if (activeSignalFilter === 'RED' && p.category !== 'corruption' && p.status !== 'overdue' && !p.escalated) {
        return false;
      }
      if (activeSignalFilter === 'AMBER' && (p.status === 'resolved' || p.category === 'corruption' || p.status === 'overdue')) {
        return false;
      }
      if (activeSignalFilter === 'GREEN' && p.status !== 'resolved') {
        return false;
      }
      return true;
    });
  }, [sourcePosts, activeCountry, govEnabled, activeSignalFilter]);

  const pins = useMemo<PinItem[]>(() => {
    return filteredPosts
      .map((post, idx) => {
        const coords = resolvePostLatLng(post, idx, activeCountry);
        let signalColor: 'red' | 'amber' | 'green' = 'amber';
        if (post.status === 'resolved') signalColor = 'green';
        else if (post.category === 'corruption' || post.status === 'overdue' || post.escalated) signalColor = 'red';
        return {
          post,
          lat: coords.lat,
          lng: coords.lng,
          region: coords.region,
          signalColor,
        };
      })
      .filter((pin) => selectedRegion === 'ALL' || pin.region === selectedRegion);
  }, [filteredPosts, activeCountry, selectedRegion]);

  const projectPins = useMemo<ProjectPinItem[]>(() => {
    return (projects || [])
      .filter((proj) => {
        const projCountry = (proj.country || activeCountry).toUpperCase();
        if (projCountry !== activeCountry) return false;
        if (!govEnabled && proj.visibilityScope !== 'private_facility') return false;
        return true;
      })
      .map((proj, idx) => {
        const resolved = resolveProjectLatLng(proj, idx, activeCountry);
        return { proj, cov: resolved.cov, start: resolved.start, end: resolved.end };
      })
      .filter((item) => selectedRegion === 'ALL' || item.start.region === selectedRegion);
  }, [projects, selectedRegion, activeCountry, govEnabled]);

  const redCount = pins.filter((p) => p.signalColor === 'red').length;
  const amberCount = pins.filter((p) => p.signalColor === 'amber').length;
  const greenCount = pins.filter((p) => p.signalColor === 'green').length;

  const handlePinClick = useCallback(
    (post: Post, marker: google.maps.marker.AdvancedMarkerElement | null) => {
      setSelectedProject(null);
      setSelectedPost(post);
      setAnchorMarker(marker);
      if (onSelectPost) onSelectPost(post);
    },
    [onSelectPost]
  );

  const handleProjectPinClick = useCallback(
    (proj: Project, marker: google.maps.marker.AdvancedMarkerElement | null) => {
      setSelectedPost(null);
      setSelectedProject(proj);
      setAnchorMarker(marker);
      if (onSelectProject) onSelectProject(proj);
    },
    [onSelectProject]
  );

  const handleOpenDetail = (post: Post) => {
    setActivePost(post);
    go('post_detail');
  };

  const handleOpenProjectDetail = (proj: Project) => {
    setActiveProject(proj);
    go('project');
  };

  const handlePlaceSelected = useCallback((place: SelectedGooglePlace) => {
    setSearchedPlaceMarker(place);
    setTargetViewport(place.viewport || null);
    setTargetCamera({ lat: place.lat, lng: place.lng, zoom: 14 });
  }, []);

  const handleLocateMe = async () => {
    setLocatingGps(true);
    try {
      const coords = await requestUserGeo();
      if (coords) {
        setUserGpsMarker({ lat: coords.lat, lng: coords.lng });
        setTargetViewport(null);
        setTargetCamera({ lat: coords.lat, lng: coords.lng, zoom: 14 });
      } else if (userGeo) {
        setUserGpsMarker({ lat: userGeo.lat, lng: userGeo.lng });
        setTargetViewport(null);
        setTargetCamera({ lat: userGeo.lat, lng: userGeo.lng, zoom: 14 });
      }
    } finally {
      setLocatingGps(false);
    }
  };

  const gmLanguage = toGoogleMapsLanguage(language);
  const gmRegion = activeCountry.toLowerCase();

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-300 dark:border-slate-800 overflow-hidden shadow-sm space-y-3 transition-colors text-slate-950 dark:text-white">
      {/* Top Header & Google Maps Controls */}
      <div className="p-3.5 sm:p-4 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2.5 bg-slate-50/70 dark:bg-slate-950/50">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-7 h-7 rounded-xl bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700 flex items-center justify-center shrink-0">
            {projectsOnly ? <HardHat className="w-4 h-4" /> : <Compass className="w-4 h-4" />}
          </div>
          <div className="min-w-0">
            <h3 className="text-xs sm:text-sm font-black text-slate-950 dark:text-white flex items-center gap-1.5 flex-wrap">
              <span>{projectsOnly ? 'Geotagged Public Works Map' : 'Live CivicDuty Map'}</span>
              <span className="text-[9px] mono font-bold px-1.5 py-0.2 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-900 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700">
                {projectsOnly ? `${projectPins.length} WORKS` : 'GOOGLE MAPS'}
              </span>
            </h3>
            <p className="text-[10px] text-slate-700 dark:text-slate-300 font-medium leading-snug">
              {projectsOnly
                ? `Tap any geotagged contract corridor or site pin across ${gov.countryName}.`
                : `Interactive street-level & GPS signals across ${isUg ? '146' : gov.tier3Count} ${gov.tier3UnitLabel.toLowerCase()} jurisdictions (${gov.countryName}).`}
            </p>
          </div>
        </div>

        {/* View Mode + Map Type Controls */}
        <div className="flex flex-wrap items-center gap-1.5">
          <div className="flex items-center gap-1 bg-slate-200/80 dark:bg-slate-800 p-1 rounded-xl">
            <button
              type="button"
              onClick={() => setViewMode('PINS')}
              className={`text-[10px] font-black px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                viewMode === 'PINS'
                  ? 'bg-white dark:bg-slate-900 text-slate-950 dark:text-white shadow-2xs'
                  : 'text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
              }`}
            >
              Signal Pins
            </button>
            <button
              type="button"
              onClick={() => setViewMode('HEATMAP')}
              className={`text-[10px] font-black px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                viewMode === 'HEATMAP'
                  ? 'bg-white dark:bg-slate-900 text-slate-950 dark:text-white shadow-2xs'
                  : 'text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
              }`}
            >
              Density Zones
            </button>
          </div>

          <div className="flex items-center gap-1 bg-slate-200/80 dark:bg-slate-800 p-1 rounded-xl">
            {(['roadmap', 'hybrid', 'terrain'] as const).map((styleKey) => (
              <button
                key={styleKey}
                type="button"
                onClick={() => setMapStyle(styleKey)}
                className={`text-[10px] font-bold px-2 py-1 rounded-lg capitalize transition-all cursor-pointer ${
                  mapStyle === styleKey
                    ? 'bg-white dark:bg-slate-900 text-emerald-700 dark:text-emerald-400 shadow-2xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {styleKey === 'hybrid' ? 'Satellite' : styleKey}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Places Search + GPS Center Bar + Region & Signal Filters */}
      <div className="px-3.5 sm:px-4 space-y-2.5 text-xs">
        {mapsApiKey && (
          <APIProvider
            apiKey={mapsApiKey}
            libraries={['marker', 'places']}
            language={gmLanguage}
            region={gmRegion}
          >
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
              <GooglePlacesSearchBox
                countryCode={activeCountry}
                placeholder={`Search streets, clinics, sectors in ${gov.countryName}...`}
                onPlaceSelected={handlePlaceSelected}
                className="flex-1"
              />
              <button
                type="button"
                onClick={handleLocateMe}
                disabled={locatingGps}
                className="px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-[11px] font-semibold inline-flex items-center justify-center gap-1.5 shrink-0 cursor-pointer transition-colors"
              >
                <Crosshair size={13} className={locatingGps ? 'animate-spin' : ''} />
                <span>{locatingGps ? 'Locating...' : 'My GPS'}</span>
              </button>
            </div>

            {/* Real Interactive Google Map Canvas (CF2: explicit height; CF9: mapId="DEMO_MAP_ID") */}
            <div
              className={`relative rounded-2xl overflow-hidden border border-slate-300 dark:border-slate-700 shadow-inner w-full ${
                compact ? 'h-[300px]' : 'h-[380px] sm:h-[440px]'
              }`}
            >
              <MapStatusMonitor />

              <GoogleMap
                defaultCenter={{ lat: countryCenter.lat, lng: countryCenter.lng }}
                defaultZoom={countryCenter.zoom}
                mapId="DEMO_MAP_ID"
                mapTypeId={mapStyle}
                colorScheme={theme === 'dark' ? ColorScheme.DARK : ColorScheme.LIGHT}
                gestureHandling="greedy"
                streetViewControl={true}
                fullscreenControl={true}
                mapTypeControl={false}
                internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
                style={{ width: '100%', height: '100%' }}
              >
                <MapOverlaysController
                  pins={pins}
                  projectPins={projectPins}
                  viewMode={viewMode}
                  targetCenter={targetCamera}
                  targetViewport={targetViewport}
                />

                {/* Citizen / Consumer Signal Markers */}
                {viewMode === 'PINS' &&
                  pins.map((item, idx) => (
                    <SignalAdvancedMarker
                      key={`sig-${item.post.id}-${idx}`}
                      item={item}
                      isSelected={selectedPost?.id === item.post.id}
                      onSelect={handlePinClick}
                    />
                  ))}

                {/* Geotagged Public Works / Private Facility Markers */}
                {projectPins.map((item) => (
                  <ProjectAdvancedMarker
                    key={`proj-${item.proj.id}`}
                    item={item}
                    isSelected={selectedProject?.id === item.proj.id}
                    onSelect={handleProjectPinClick}
                  />
                ))}

                {/* User GPS Marker */}
                {userGpsMarker && (
                  <AdvancedMarker position={userGpsMarker} title="Your GPS Location" zIndex={900}>
                    <div className="w-4 h-4 rounded-full bg-sky-500 border-2 border-white shadow-lg ring-4 ring-sky-500/30" />
                  </AdvancedMarker>
                )}

                {/* Searched Place Marker */}
                {searchedPlaceMarker && (
                  <AdvancedMarker
                    position={{ lat: searchedPlaceMarker.lat, lng: searchedPlaceMarker.lng }}
                    title={searchedPlaceMarker.name}
                    zIndex={850}
                  >
                    <Pin background="#0ea5e9" borderColor="#0369a1" glyphColor="#ffffff" />
                  </AdvancedMarker>
                )}

                {/* Anchored InfoWindow for Selected Signal or Project */}
                {selectedPost && anchorMarker && (
                  <InfoWindow
                    anchor={anchorMarker}
                    maxWidth={260}
                    onCloseClick={() => {
                      setSelectedPost(null);
                      setAnchorMarker(null);
                    }}
                  >
                    <div className="p-1 text-slate-900 space-y-1">
                      <div className="text-[10px] font-mono font-bold uppercase text-emerald-700">
                        {selectedPost.location}
                      </div>
                      <div className="text-xs font-bold leading-snug">{selectedPost.title}</div>
                      <button
                        type="button"
                        onClick={() => handleOpenDetail(selectedPost)}
                        className="mt-1 px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-[11px] font-semibold cursor-pointer"
                      >
                        Inspect Signal →
                      </button>
                    </div>
                  </InfoWindow>
                )}

                {selectedProject && anchorMarker && (
                  <InfoWindow
                    anchor={anchorMarker}
                    maxWidth={260}
                    onCloseClick={() => {
                      setSelectedProject(null);
                      setAnchorMarker(null);
                    }}
                  >
                    <div className="p-1 text-slate-900 space-y-1">
                      <div className="text-[10px] font-mono font-bold uppercase text-amber-700">
                        {selectedProject.loc} · {selectedProject.value}
                      </div>
                      <div className="text-xs font-bold leading-snug">{selectedProject.title}</div>
                      <button
                        type="button"
                        onClick={() => handleOpenProjectDetail(selectedProject)}
                        className="mt-1 px-2.5 py-1 rounded-lg bg-amber-600 text-white text-[11px] font-semibold cursor-pointer"
                      >
                        Open Contract Wall →
                      </button>
                    </div>
                  </InfoWindow>
                )}
              </GoogleMap>

              {/* Top-left Signal Summary Chip */}
              <div className="absolute top-2.5 left-2.5 z-10 px-2.5 py-1 bg-slate-900/90 border border-slate-700 backdrop-blur-md rounded-xl text-[9.5px] mono text-slate-200 font-bold flex items-center gap-1.5 shadow-md pointer-events-none">
                <MapPin size={11} className="text-emerald-400" />
                <span>
                  {gov.codePrefix}: {projectsOnly ? `${projectPins.length} Geotagged Works` : `${pins.length} Signals · ${projectPins.length} Works`}
                </span>
              </div>
            </div>
          </APIProvider>
        )}

        {!mapsApiKey && (
          <div className="rounded-2xl border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-950 p-6 text-center space-y-2">
            <Layers size={20} className="mx-auto text-emerald-600 dark:text-emerald-400" />
            <div className="text-xs font-bold text-slate-900 dark:text-white">
              {isResolvingMapsKey ? 'Connecting to Google Maps...' : 'Google Maps API key pending'}
            </div>
            <p className="text-[11px] text-slate-600 dark:text-slate-400 max-w-md mx-auto leading-relaxed">
              {isResolvingMapsKey
                ? `Loading interactive street map and GPS layers for ${gov.countryName}.`
                : 'Restart or configure VITE_GOOGLE_MAPS_API_KEY in environment secrets to display live Google Maps.'}
            </p>
          </div>
        )}

        {/* Region & Signal Filters */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
          <div className="flex flex-wrap items-center gap-1">
            <span className="text-[10px] font-black text-slate-700 dark:text-slate-300 mr-1">Region:</span>
            {(['ALL', 'CENTRAL', 'WESTERN', 'EASTERN', 'NORTHERN'] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setSelectedRegion(r)}
                className={`text-[9.5px] font-black px-2.5 py-0.5 rounded-lg transition-all cursor-pointer ${
                  selectedRegion === r
                    ? 'bg-emerald-700 text-white shadow-2xs'
                    : 'bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {r}
              </button>
            ))}
          </div>

          {!projectsOnly && (
            <div className="flex items-center gap-1.5 flex-wrap">
              <button
                type="button"
                onClick={() => setActiveSignalFilter(activeSignalFilter === 'RED' ? 'ALL' : 'RED')}
                className={`flex items-center gap-1 px-2 py-0.5 rounded-lg text-[9.5px] font-black border transition-all cursor-pointer ${
                  activeSignalFilter === 'RED'
                    ? 'bg-rose-600 text-white border-rose-700'
                    : 'bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-300 border-rose-300 dark:border-rose-800'
                }`}
              >
                <span className="w-2 h-2 rounded-full bg-rose-500 inline-block" />
                <span>Red ({redCount})</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveSignalFilter(activeSignalFilter === 'AMBER' ? 'ALL' : 'AMBER')}
                className={`flex items-center gap-1 px-2 py-0.5 rounded-lg text-[9.5px] font-black border transition-all cursor-pointer ${
                  activeSignalFilter === 'AMBER'
                    ? 'bg-amber-600 text-white border-amber-700'
                    : 'bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-300 border-amber-300 dark:border-amber-800'
                }`}
              >
                <span className="w-2 h-2 rounded-full bg-amber-500 inline-block" />
                <span>Amber ({amberCount})</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveSignalFilter(activeSignalFilter === 'GREEN' ? 'ALL' : 'GREEN')}
                className={`flex items-center gap-1 px-2 py-0.5 rounded-lg text-[9.5px] font-black border transition-all cursor-pointer ${
                  activeSignalFilter === 'GREEN'
                    ? 'bg-emerald-600 text-white border-emerald-700'
                    : 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800'
                }`}
              >
                <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
                <span>Green ({greenCount})</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Selected Contract / Public Work Preview Card */}
      {selectedProject && (
        <div className="mx-3.5 sm:mx-4 bg-white dark:bg-slate-950 border border-amber-400/60 dark:border-amber-600/50 rounded-2xl p-3 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 animate-fade-in text-slate-950 dark:text-white">
          <div className="space-y-1 flex-1 min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-[8.5px] font-bold px-2 py-0.5 rounded uppercase font-mono bg-amber-100 dark:bg-amber-950 text-amber-900 dark:text-amber-300 border border-amber-300 dark:border-amber-700">
                {selectedProject.status === 'defects' ? '12-Mo Defects Window' : selectedProject.status}
              </span>
              <span className="text-[9.5px] font-bold text-slate-700 dark:text-slate-300 leading-snug">
                {selectedProject.loc}
              </span>
              <span className="text-[9.5px] font-mono font-bold text-emerald-700 dark:text-emerald-400">
                {selectedProject.value}
              </span>
            </div>
            <h4 className="text-xs font-black text-slate-950 dark:text-white leading-snug">
              {selectedProject.title}
            </h4>
            <p className="text-[10px] text-slate-700 dark:text-slate-300 leading-snug font-medium">
              {selectedProject.contractor}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
            <button
              type="button"
              onClick={() => setSelectedProject(null)}
              className="text-[10px] font-bold px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
            >
              Dismiss
            </button>
            <button
              type="button"
              onClick={() => handleOpenProjectDetail(selectedProject)}
              className="text-[10.5px] font-black px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white flex items-center gap-1.5 transition-all shadow-xs cursor-pointer"
            >
              <span>Open Contract Wall</span>
              <ExternalLink className="w-3 h-3" />
            </button>
          </div>
        </div>
      )}

      {/* Selected Post Preview Card */}
      {selectedPost && !selectedProject && (
        <div className="mx-3.5 sm:mx-4 bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-2xl p-3 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 animate-fade-in text-slate-950 dark:text-white">
          <div className="space-y-1 flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <span
                className={`text-[8.5px] font-bold px-2 py-0.5 rounded uppercase font-mono ${
                  selectedPost.status === 'resolved'
                    ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-900 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700'
                    : selectedPost.category === 'corruption' || selectedPost.status === 'overdue'
                    ? 'bg-rose-100 dark:bg-rose-950 text-rose-900 dark:text-rose-300 border border-rose-300 dark:border-rose-700'
                    : 'bg-amber-100 dark:bg-amber-950 text-amber-900 dark:text-amber-300 border border-amber-300 dark:border-amber-700'
                }`}
              >
                {selectedPost.status === 'resolved'
                  ? 'Resolved'
                  : selectedPost.category === 'corruption'
                  ? 'Corruption'
                  : 'Active 48h SLA'}
              </span>
              <span className="text-[9.5px] font-bold text-slate-700 dark:text-slate-300 leading-snug">
                {selectedPost.location}
              </span>
            </div>

            <h4 className="text-xs font-black text-slate-950 dark:text-white leading-snug">
              {selectedPost.title}
            </h4>
            <p className="text-[10px] text-slate-700 dark:text-slate-300 leading-snug font-medium line-clamp-2">
              {selectedPost.body}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
            <button
              type="button"
              onClick={() => setSelectedPost(null)}
              className="text-[10px] font-bold px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
            >
              Dismiss
            </button>
            <button
              type="button"
              onClick={() => handleOpenDetail(selectedPost)}
              className="text-[10.5px] font-black px-3 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white flex items-center gap-1.5 transition-all shadow-xs cursor-pointer"
            >
              <span>Inspect Signal</span>
              <ExternalLink className="w-3 h-3" />
            </button>
          </div>
        </div>
      )}

      {/* Bottom Summary Bar */}
      <div className="p-3 bg-slate-50 dark:bg-slate-950/60 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-[10.5px] font-bold text-slate-800 dark:text-slate-200">
        <div>
          <span>
            Active Display:{' '}
            <strong className="text-slate-950 dark:text-white">
              {projectsOnly ? `${projectPins.length} Geotagged Contracts` : `${pins.length} Signals · ${projectPins.length} Works`}
            </strong>{' '}
            in {selectedRegion} Region ({gov.countryName})
          </span>
        </div>
        <div className="text-[9.5px] mono text-slate-600 dark:text-slate-400">
          {projectsOnly
            ? 'Diamonds = Site GPS · Solid Lines = Multi-Parish Corridors'
            : 'Tap any pin to inspect or search real streets above.'}
        </div>
      </div>
    </div>
  );
};
