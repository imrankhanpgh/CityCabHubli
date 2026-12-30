import { useEffect, useRef, useState } from 'react';
import {
  APIProvider,
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import { ExternalLink, Loader2, MapPin } from 'lucide-react';

interface HubballiMapCardProps {
  label: string;
  address: string;
}

interface ResolvedLocation {
  lat: number;
  lng: number;
  displayName: string;
  formattedAddress: string;
}

const HUBBALLI_QUERY = 'Hubballi, Karnataka, India';
const MAPS_SEARCH_URL = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(HUBBALLI_QUERY)}`;
const DEFAULT_ZOOM_AFTER_RESOLVE = 12;

function isQuotaError(err: unknown): boolean {
  if (!err || typeof err !== 'object') {
    return /429|RESOURCE_EXHAUSTED|OVER_QUERY_LIMIT|QuotaExceededError/i.test(
      String(err ?? ''),
    );
  }
  const record = err as { status?: unknown; code?: unknown; message?: unknown };
  const combined = [record.status, record.code, record.message]
    .map((part) => String(part ?? ''))
    .join(' ');
  return /429|RESOURCE_EXHAUSTED|OVER_QUERY_LIMIT|QuotaExceededError/i.test(combined);
}

interface HubballiMapInnerProps {
  onStatusChange: (status: 'loading' | 'ready' | 'error') => void;
}

function HubballiMapInner({ onStatusChange }: HubballiMapInnerProps) {
  const map = useMap();
  const placesLibrary = useMapsLibrary('places');
  const [markerRef, marker] = useAdvancedMarkerRef();

  const [resolved, setResolved] = useState<ResolvedLocation | null>(null);
  const [infoOpen, setInfoOpen] = useState(true);

  const onStatusChangeRef = useRef(onStatusChange);
  onStatusChangeRef.current = onStatusChange;

  const lastFetchedKeyRef = useRef<string | null>(null);
  const inFlightRef = useRef<{
    key: string;
    promise: Promise<ResolvedLocation | null>;
  } | null>(null);

  useEffect(() => {
    if (!map || !placesLibrary) return;

    const requestKey = HUBBALLI_QUERY;
    if (lastFetchedKeyRef.current === requestKey) return;

    let cancelled = false;

    const runLookup = (): Promise<ResolvedLocation | null> => {
      if (inFlightRef.current && inFlightRef.current.key === requestKey) {
        return inFlightRef.current.promise;
      }

      const promise = placesLibrary.Place.searchByText({
        textQuery: requestKey,
        fields: ['displayName', 'formattedAddress', 'location'],
        maxResultCount: 1,
        language: 'en',
        region: 'IN',
      }).then(
        (response: {
          places?: Array<{
            displayName?: string | null;
            formattedAddress?: string | null;
            location?: {
              lat: (() => number) | number;
              lng: (() => number) | number;
            } | null;
          }>;
        }) => {
          const match = response.places?.[0];
          const loc = match?.location;
          if (!loc) return null;
          return {
            lat: typeof loc.lat === 'function' ? loc.lat() : Number(loc.lat),
            lng: typeof loc.lng === 'function' ? loc.lng() : Number(loc.lng),
            displayName: match.displayName || 'Hubballi',
            formattedAddress:
              match.formattedAddress || 'Hubballi, Karnataka, India',
          };
        },
      );

      inFlightRef.current = { key: requestKey, promise };
      return promise;
    };

    void runLookup()
      .then((result) => {
        if (cancelled) return;
        lastFetchedKeyRef.current = requestKey;
        if (!result) {
          onStatusChangeRef.current('error');
          return;
        }
        setResolved(result);
        map.setCenter({ lat: result.lat, lng: result.lng });
        map.setZoom(DEFAULT_ZOOM_AFTER_RESOLVE);
        onStatusChangeRef.current('ready');
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        lastFetchedKeyRef.current = requestKey;
        if (isQuotaError(err)) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
        console.error('Unable to locate Hubballi on Google Maps:', err);
        onStatusChangeRef.current('error');
      });

    return () => {
      cancelled = true;
    };
  }, [map, placesLibrary]);

  if (!resolved) {
    return null;
  }

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={{ lat: resolved.lat, lng: resolved.lng }}
        title={`${resolved.displayName} (Hubli)`}
        onClick={() => setInfoOpen(true)}
      >
        <Pin
          background="#EA4335"
          borderColor="#B31412"
          glyphColor="#FFFFFF"
          scale={1.3}
        />
      </AdvancedMarker>

      {infoOpen && marker && (
        <InfoWindow
          anchor={marker}
          maxWidth={240}
          onCloseClick={() => setInfoOpen(false)}
        >
          <div className="pr-2 text-[#1F1B18] leading-snug">
            <div className="text-sm font-bold">{resolved.displayName}</div>
            <div className="text-xs text-[#5F554B] mt-0.5">
              {resolved.formattedAddress}
            </div>
            <a
              href={MAPS_SEARCH_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 mt-1.5 text-xs font-semibold text-[#8E1B24] hover:underline"
            >
              <span>Open in Google Maps</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </InfoWindow>
      )}
    </>
  );
}

/**
 * Interactive Contact page map card powered by Google Maps JavaScript API
 * (@vis.gl/react-google-maps) and Places API (New).
 * Resolves Hubballi dynamically (no hardcoded coordinates) and highlights it
 * with a destination pin and InfoWindow.
 */
export function HubballiMapCard({ label, address }: HubballiMapCardProps) {
  const apiKey = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined)?.trim();
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>(
    apiKey ? 'loading' : 'error',
  );

  return (
    <div
      className="lg:col-span-7 rounded-xl border overflow-hidden flex flex-col min-h-[420px]"
      style={{
        borderColor: 'var(--brand-border)',
        backgroundColor: 'var(--brand-surface)',
      }}
    >
      {/* Header displaying the Admin-configured Map Card Label */}
      <div
        className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 border-b"
        style={{
          borderColor: 'var(--brand-border)',
          backgroundColor: 'var(--brand-surface-soft)',
        }}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <span
            className="w-8 h-8 rounded-full inline-flex items-center justify-center shrink-0 text-white shadow-xs"
            style={{ backgroundColor: '#EA4335' }}
          >
            <MapPin className="w-4 h-4" />
          </span>
          <div className="min-w-0">
            <h2 className="font-heading text-base sm:text-lg font-bold leading-tight truncate">
              {label}
            </h2>
            <p
              className="text-xs truncate"
              style={{ color: 'var(--brand-muted)' }}
            >
              {address}
            </p>
          </div>
        </div>

        <a
          href={MAPS_SEARCH_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-xs font-semibold whitespace-nowrap shrink-0 hover:underline"
          style={{ color: 'var(--brand-secondary)' }}
        >
          <span>Open Maps</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>

      {/* Explicit-height map container */}
      <div className="relative w-full h-[360px] lg:h-auto lg:flex-1 lg:min-h-[360px]">
        {apiKey && status !== 'error' && (
          <APIProvider
            apiKey={apiKey}
            libraries={['marker', 'places']}
            language="en"
            region="IN"
          >
            <GoogleMap
              mapId="DEMO_MAP_ID"
              defaultCenter={{ lat: 0, lng: 0 }}
              defaultZoom={2}
              gestureHandling="cooperative"
              mapTypeControl={false}
              streetViewControl={false}
              fullscreenControl={true}
              zoomControl={true}
              internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
              className="w-full h-full"
            >
              <HubballiMapInner onStatusChange={setStatus} />
            </GoogleMap>
          </APIProvider>
        )}

        {apiKey && status === 'loading' && (
          <div
            className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 text-sm"
            style={{
              backgroundColor: 'var(--brand-surface-soft)',
              color: 'var(--brand-muted)',
            }}
          >
            <Loader2
              className="w-6 h-6 animate-spin"
              style={{ color: 'var(--brand-primary)' }}
            />
            <span>Loading Hubballi map…</span>
          </div>
        )}

        {status === 'error' && (
          <div
            className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center"
            style={{ backgroundColor: 'var(--brand-surface-soft)' }}
          >
            <div
              className="w-12 h-12 rounded-full flex items-center justify-center mb-3 text-white shadow-sm"
              style={{ backgroundColor: '#EA4335' }}
            >
              <MapPin className="w-5 h-5" />
            </div>
            <p className="font-heading text-lg font-bold mb-1">
              Hubballi, Karnataka
            </p>
            <p
              className="text-xs max-w-sm mb-4"
              style={{ color: 'var(--brand-muted)' }}
            >
              {address}
            </p>
            <a
              href={MAPS_SEARCH_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary py-2 px-4 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <span>View Hubballi in Google Maps</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
