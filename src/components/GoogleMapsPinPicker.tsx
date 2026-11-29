import React, { useEffect, useMemo, useState } from 'react';
import {
  APIProvider,
  AdvancedMarker,
  ColorScheme,
  Map as GoogleMap,
  Pin,
  useMap,
} from '@vis.gl/react-google-maps';
import {
  COUNTRY_MAP_CENTERS,
  toGoogleMapsLanguage,
  useGoogleMapsApiKey,
} from '../utils/googleMaps';
import { GooglePlacesSearchBox, SelectedGooglePlace } from './GooglePlacesSearchBox';
import { useApp } from '../context/AppContext';

interface GoogleMapsPinPickerProps {
  countryCode: string;
  lat: number;
  lng: number;
  onSelectCoordinates: (coords: { lat: number; lng: number; placeLabel?: string }) => void;
}

const PinCameraSync: React.FC<{ target: { lat: number; lng: number; zoom?: number } | null }> = ({
  target,
}) => {
  const map = useMap();
  useEffect(() => {
    if (!map || !target) return;
    map.panTo({ lat: target.lat, lng: target.lng });
    if (target.zoom) map.setZoom(target.zoom);
  }, [map, target]);
  return null;
};

export const GoogleMapsPinPicker: React.FC<GoogleMapsPinPickerProps> = ({
  countryCode,
  lat,
  lng,
  onSelectCoordinates,
}) => {
  const { theme, language } = useApp();
  const { apiKey } = useGoogleMapsApiKey();
  const [cameraTarget, setCameraTarget] = useState<{ lat: number; lng: number; zoom?: number } | null>(null);

  const center = useMemo(() => {
    if (!Number.isNaN(lat) && !Number.isNaN(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180) {
      return { lat, lng };
    }
    const c = COUNTRY_MAP_CENTERS[countryCode.toUpperCase()] || COUNTRY_MAP_CENTERS.UG;
    return { lat: c.lat, lng: c.lng };
  }, [lat, lng, countryCode]);

  if (!apiKey) {
    return null;
  }

  const handlePlaceSelect = (place: SelectedGooglePlace) => {
    setCameraTarget({ lat: place.lat, lng: place.lng, zoom: 15 });
    onSelectCoordinates({
      lat: Number(place.lat.toFixed(6)),
      lng: Number(place.lng.toFixed(6)),
      placeLabel: place.name || place.formattedAddress,
    });
  };

  return (
    <div className="space-y-2">
      <APIProvider
        apiKey={apiKey}
        libraries={['marker', 'places']}
        language={toGoogleMapsLanguage(language)}
        region={countryCode.toLowerCase()}
      >
        <GooglePlacesSearchBox
          countryCode={countryCode}
          placeholder="Search street, market, hospital, or village to pin..."
          onPlaceSelected={handlePlaceSelect}
        />

        <div className="h-[190px] w-full rounded-xl overflow-hidden border border-[#e3e6ea] dark:border-[#262b36]">
          <GoogleMap
            defaultCenter={center}
            defaultZoom={13}
            mapId="DEMO_MAP_ID"
            colorScheme={theme === 'dark' ? ColorScheme.DARK : ColorScheme.LIGHT}
            gestureHandling="greedy"
            disableDefaultUI
            zoomControl
            internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
            style={{ width: '100%', height: '100%' }}
            onClick={(ev) => {
              const clicked = ev.detail.latLng;
              if (clicked) {
                onSelectCoordinates({
                  lat: Number(clicked.lat.toFixed(6)),
                  lng: Number(clicked.lng.toFixed(6)),
                });
              }
            }}
          >
            <PinCameraSync target={cameraTarget} />
            <AdvancedMarker
              position={center}
              draggable
              title="Drag or tap map to set exact issue coordinates"
              onDragEnd={(ev) => {
                const pos = ev.latLng;
                if (pos) {
                  const newLat = typeof pos.lat === 'function' ? pos.lat() : (pos as any).lat;
                  const newLng = typeof pos.lng === 'function' ? pos.lng() : (pos as any).lng;
                  onSelectCoordinates({
                    lat: Number(newLat.toFixed(6)),
                    lng: Number(newLng.toFixed(6)),
                  });
                }
              }}
            >
              <Pin background="#059669" borderColor="#064e3b" glyphColor="#ffffff" />
            </AdvancedMarker>
          </GoogleMap>
        </div>
      </APIProvider>
      <p className="text-[10px] font-mono text-slate-500 dark:text-slate-400">
        Tap anywhere on the Google Map or drag the pin to lock exact field coordinates.
      </p>
    </div>
  );
};
