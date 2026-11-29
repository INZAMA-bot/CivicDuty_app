import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useMapsLibrary } from '@vis.gl/react-google-maps';
import { MapPin, Search, X } from 'lucide-react';
import { dispatchGmpQuotaErrorIfNeeded } from '../utils/googleMaps';

export interface SelectedGooglePlace {
  name: string;
  formattedAddress: string;
  lat: number;
  lng: number;
  viewport?: google.maps.LatLngBoundsLiteral | google.maps.LatLngBounds;
}

interface GooglePlacesSearchBoxProps {
  countryCode?: string;
  placeholder?: string;
  onPlaceSelected: (place: SelectedGooglePlace) => void;
  className?: string;
}

export const GooglePlacesSearchBox: React.FC<GooglePlacesSearchBoxProps> = ({
  countryCode,
  placeholder = 'Search street, clinic, school, or neighborhood...',
  onPlaceSelected,
  className = '',
}) => {
  const placesLib = useMapsLibrary('places');
  const [inputValue, setInputValue] = useState('');
  const [suggestions, setSuggestions] = useState<google.maps.places.AutocompleteSuggestion[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  const sessionTokenRef = useRef<google.maps.places.AutocompleteSessionToken | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (!placesLib) return;
    const trimmed = inputValue.trim();
    if (trimmed.length < 2) {
      setSuggestions([]);
      setIsLoading(false);
      return;
    }

    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        const { AutocompleteSessionToken, AutocompleteSuggestion } = placesLib;
        if (!sessionTokenRef.current) {
          sessionTokenRef.current = new AutocompleteSessionToken();
        }
        setIsLoading(true);
        const request: google.maps.places.AutocompleteRequest = {
          input: trimmed,
          sessionToken: sessionTokenRef.current,
        };
        if (countryCode && /^[A-Za-z]{2}$/.test(countryCode)) {
          request.includedRegionCodes = [countryCode.toLowerCase()];
        }
        const res = await AutocompleteSuggestion.fetchAutocompleteSuggestions(request);
        if (!cancelled) {
          setSuggestions(res?.suggestions || []);
          setIsOpen(true);
        }
      } catch (err) {
        dispatchGmpQuotaErrorIfNeeded(err);
        if (!cancelled) {
          setSuggestions([]);
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }, 240);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [placesLib, inputValue, countryCode]);

  const handleSelectSuggestion = useCallback(
    async (suggestion: google.maps.places.AutocompleteSuggestion) => {
      if (!placesLib || !suggestion.placePrediction) return;
      try {
        const place = suggestion.placePrediction.toPlace();
        await place.fetchFields({
          fields: ['displayName', 'formattedAddress', 'location', 'viewport'],
        });
        const loc = place.location;
        if (loc) {
          onPlaceSelected({
            name: place.displayName || suggestion.placePrediction.text?.text || inputValue,
            formattedAddress: place.formattedAddress || suggestion.placePrediction.text?.text || '',
            lat: typeof loc.lat === 'function' ? loc.lat() : (loc as any).lat,
            lng: typeof loc.lng === 'function' ? loc.lng() : (loc as any).lng,
            viewport: place.viewport ?? undefined,
          });
          setInputValue(place.displayName || suggestion.placePrediction.text?.text || '');
        }
      } catch (err) {
        dispatchGmpQuotaErrorIfNeeded(err);
      } finally {
        sessionTokenRef.current = null;
        setSuggestions([]);
        setIsOpen(false);
      }
    },
    [placesLib, onPlaceSelected, inputValue]
  );

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <div className="relative flex items-center">
        <Search size={14} className="absolute left-3 text-slate-400 pointer-events-none" />
        <input
          type="text"
          value={inputValue}
          onChange={(e) => {
            setInputValue(e.target.value);
            if (!isOpen) setIsOpen(true);
          }}
          onFocus={() => {
            if (suggestions.length > 0) setIsOpen(true);
          }}
          placeholder={placeholder}
          className="w-full bg-white dark:bg-[#0e1116] border border-[#e3e6ea] dark:border-[#262b36] rounded-xl pl-9 pr-8 py-2 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-emerald-500"
        />
        {inputValue && (
          <button
            type="button"
            onClick={() => {
              setInputValue('');
              setSuggestions([]);
              setIsOpen(false);
            }}
            aria-label="Clear place search"
            className="absolute right-2.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
          >
            <X size={13} />
          </button>
        )}
      </div>

      {isOpen && (isLoading || suggestions.length > 0) && (
        <div className="absolute left-0 right-0 top-full mt-1.5 z-30 rounded-xl bg-white dark:bg-[#161a22] border border-[#e3e6ea] dark:border-[#262b36] shadow-xl overflow-hidden max-h-60 overflow-y-auto">
          {isLoading && suggestions.length === 0 ? (
            <div className="px-3 py-2.5 text-[11px] font-mono text-slate-500 dark:text-slate-400">
              Searching Google Maps Places...
            </div>
          ) : (
            suggestions.map((suggestion, idx) => {
              const label = suggestion.placePrediction?.text?.text || '';
              if (!label) return null;
              return (
                <button
                  key={`${label}-${idx}`}
                  type="button"
                  onClick={() => handleSelectSuggestion(suggestion)}
                  className="w-full px-3 py-2 text-left text-xs text-slate-800 dark:text-slate-100 hover:bg-emerald-500/10 flex items-start gap-2 border-b last:border-b-0 border-[#e3e6ea]/60 dark:border-[#262b36]/60 cursor-pointer transition-colors"
                >
                  <MapPin size={13} className="text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                  <span className="leading-snug">{label}</span>
                </button>
              );
            })
          )}
        </div>
      )}
    </div>
  );
};
