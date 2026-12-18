import React, { useEffect, useRef, useState } from 'react';
import {
  AdvancedMarker,
  APIProvider,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import { ExternalLink, MapPin } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getDirectionsUrl } from '../lib/helpers';

interface ResolvedPlace {
  lat: number;
  lng: number;
  displayName: string;
  formattedAddress: string;
  googleMapsURI?: string;
}

// Session-only in-memory cache keyed by query string (avoids repeated Places calls across routes).
const placeCache: Record<string, ResolvedPlace | 'none'> = {};
const inFlightCache: Record<string, Promise<ResolvedPlace | 'none'>> = {};

interface InnerMapProps {
  queryText: string;
  fallbackAddress: string;
  brandName: string;
  onPlaceUri?: (uri: string) => void;
  onSearchFailed: () => void;
}

const ResolvedLocationMap: React.FC<InnerMapProps> = ({
  queryText,
  fallbackAddress,
  brandName,
  onPlaceUri,
  onSearchFailed,
}) => {
  const placesLibrary = useMapsLibrary('places');
  const [place, setPlace] = useState<ResolvedPlace | null>(() => {
    const cached = placeCache[queryText];
    return cached && cached !== 'none' ? cached : null;
  });
  const [loading, setLoading] = useState<boolean>(() => !(queryText in placeCache));
  const [infoOpen, setInfoOpen] = useState(true);
  const [markerRef, marker] = useAdvancedMarkerRef();

  const onPlaceUriRef = useRef(onPlaceUri);
  onPlaceUriRef.current = onPlaceUri;
  const onSearchFailedRef = useRef(onSearchFailed);
  onSearchFailedRef.current = onSearchFailed;
  const lastFetchedKeyRef = useRef<string | null>(null);

  useEffect(() => {
    if (!queryText) return;
    if (queryText in placeCache) {
      const cached = placeCache[queryText];
      if (cached === 'none') {
        onSearchFailedRef.current();
      } else {
        setPlace(cached);
        if (cached.googleMapsURI) onPlaceUriRef.current?.(cached.googleMapsURI);
      }
      setLoading(false);
      return;
    }

    if (!placesLibrary) return;
    if (lastFetchedKeyRef.current === queryText) return;

    let cancelled = false;
    setLoading(true);

    let req = inFlightCache[queryText];
    if (!req) {
      req = (async (): Promise<ResolvedPlace | 'none'> => {
        const result = await placesLibrary.Place.searchByText({
          textQuery: queryText,
          fields: ['id', 'displayName', 'formattedAddress', 'location', 'googleMapsURI'],
          region: 'pk',
          language: 'en',
          maxResultCount: 1,
        });
        const first = result.places?.[0];
        if (!first?.location) return 'none';
        return {
          lat: first.location.lat(),
          lng: first.location.lng(),
          displayName: first.displayName || brandName,
          formattedAddress: first.formattedAddress || fallbackAddress,
          googleMapsURI: first.googleMapsURI || undefined,
        };
      })();
      inFlightCache[queryText] = req;
    }

    req
      .then((resolved) => {
        if (cancelled) return;
        lastFetchedKeyRef.current = queryText;
        placeCache[queryText] = resolved;
        if (resolved === 'none') {
          onSearchFailedRef.current();
        } else {
          setPlace(resolved);
          if (resolved.googleMapsURI) onPlaceUriRef.current?.(resolved.googleMapsURI);
        }
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        lastFetchedKeyRef.current = queryText;
        const msg = err instanceof Error ? err.message : String(err);
        if (
          msg.includes('RESOURCE_EXHAUSTED') ||
          msg.includes('OVER_QUERY_LIMIT') ||
          msg.includes('429') ||
          msg.includes('Quota')
        ) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
        onSearchFailedRef.current();
      })
      .finally(() => {
        delete inFlightCache[queryText];
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [placesLibrary, queryText, brandName, fallbackAddress]);

  if (loading) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-surface-tint text-brand-ink text-sm">
        Loading map for G-15 Markaz, Islamabad...
      </div>
    );
  }

  if (!place) {
    return null;
  }

  const directionsHref = getDirectionsUrl(fallbackAddress, place.googleMapsURI);

  return (
    <GoogleMap
      defaultCenter={{ lat: place.lat, lng: place.lng }}
      defaultZoom={16}
      mapId="DEMO_MAP_ID"
      gestureHandling="cooperative"
      mapTypeControl={false}
      streetViewControl={false}
      internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
      className="w-full h-full"
    >
      <AdvancedMarker
        ref={markerRef}
        position={{ lat: place.lat, lng: place.lng }}
        title={brandName}
        onClick={() => setInfoOpen((prev) => !prev)}
      >
        <Pin background="#C24112" borderColor="#1B3738" glyphColor="#FCFBF8" scale={1.15} />
      </AdvancedMarker>
      {infoOpen && marker && (
        <InfoWindow
          anchor={marker}
          maxWidth={250}
          onCloseClick={() => setInfoOpen(false)}
        >
          <div className="font-latin text-[#1D2828] py-0.5">
            <p className="font-semibold text-sm text-[#1B3738]">{brandName}</p>
            <p className="text-xs text-[#4A5656] mt-1 leading-snug">{fallbackAddress}</p>
            <a
              href={directionsHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#C24112] hover:underline mt-2"
            >
              Get Directions
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </InfoWindow>
      )}
    </GoogleMap>
  );
};

interface LocationMapProps {
  className?: string;
  onPlaceUri?: (uri: string) => void;
}

export const LocationMap: React.FC<LocationMapProps> = ({
  className = 'h-[360px] md:h-[420px]',
  onPlaceUri,
}) => {
  const { settings, mapsQuotaExceeded, t } = useApp();
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;
  const [useEmbedFallback, setUseEmbedFallback] = useState(false);

  const queryText = 'RTA Plaza, G-15 Markaz, Islamabad, Pakistan';
  const directionsUrl = getDirectionsUrl(settings.address);

  const showStaticCard = !apiKey || mapsQuotaExceeded;

  return (
    <div
      className={`relative w-full overflow-hidden rounded-xl border border-line bg-surface-tint ${className}`}
    >
      {showStaticCard ? (
        <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-[#1B3738] to-[#315D5E] dark:from-[#0E0E12] dark:to-[#18181F] text-[#F6F3EC]">
          <MapPin className="w-9 h-9 text-[#E6CF92] mb-3" />
          <p className="font-display text-xl font-semibold">{settings.brandName}</p>
          <p className="text-sm text-[#D7E2E0] mt-2 max-w-sm leading-relaxed">{settings.address}</p>
          <a
            href={directionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#C24112] text-white text-sm font-semibold hover:bg-[#A4350C] transition-colors"
          >
            {t.home.getDirections}
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>
      ) : useEmbedFallback ? (
        <iframe
          title={`Google Map showing ${settings.brandName}`}
          className="w-full h-full border-0"
          loading="lazy"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
          src={`https://www.google.com/maps/embed/v1/place?key=${encodeURIComponent(apiKey)}&q=${encodeURIComponent(queryText)}&zoom=16&region=PK&solution_id=gmp_mcp_codeassist_v1_aistudio`}
        />
      ) : (
        <APIProvider apiKey={apiKey} language="en" region="PK" libraries={['places', 'marker']}>
          <ResolvedLocationMap
            queryText={queryText}
            fallbackAddress={settings.address}
            brandName="Maza Wok"
            onPlaceUri={onPlaceUri}
            onSearchFailed={() => setUseEmbedFallback(true)}
          />
        </APIProvider>
      )}
    </div>
  );
};
