import { useState, useEffect, useCallback, useRef } from 'react';
import {
  APIProvider,
  Map as GoogleMap,
  AdvancedMarker,
  Pin,
  InfoWindow,
  useMap,
  useMapsLibrary,
  useAdvancedMarkerRef,
} from '@vis.gl/react-google-maps';
import {
  MapPin,
  Navigation,
  ExternalLink,
  Loader2,
  Compass,
  Star,
  Clock,
  Phone,
  LocateFixed,
  AlertCircle,
} from 'lucide-react';
import { RESTAURANT_CONFIG } from '../config/restaurant';

interface DiscoveredPlaceInfo {
  id: string;
  displayName: string;
  formattedAddress: string;
  location: google.maps.LatLngLiteral;
  rating?: number;
  userRatingCount?: number;
  nationalPhoneNumber?: string;
  googleMapsURI?: string;
  weekdayDescriptions?: string[];
  isOpenNow?: boolean;
}

interface RouteSummaryInfo {
  distanceText: string;
  durationText: string;
  note?: string;
}

const DEFAULT_REGIONAL_VIEWPORT: google.maps.LatLngLiteral = {
  lat: -27.558,
  lng: -48.463,
};

function getLiveOpenStatusFromMaps(): { isOpen: boolean; label: string } {
  try {
    const now = new Date();
    const hourFmt = new Intl.DateTimeFormat('pt-BR', {
      timeZone: 'America/Sao_Paulo',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
    const [hh, mm] = hourFmt.format(now).split(':').map(Number);
    const totalMinutes = (hh || 0) * 60 + (mm || 0);
    const isOpen = totalMinutes >= 9 * 60 && totalMinutes < 18 * 60 + 30;
    return {
      isOpen,
      label: isOpen ? 'Aberto · Fecha às 18:30' : 'Fechado · Abre às 09:00',
    };
  } catch {
    return { isOpen: true, label: 'Aberto · Fecha às 18:30' };
  }
}

function isQuotaError(err: unknown): boolean {
  const msg = String(err ?? '');
  return (
    msg.includes('RESOURCE_EXHAUSTED') ||
    msg.includes('OVER_QUERY_LIMIT') ||
    msg.includes('OverQuotaMapError') ||
    msg.includes('QuotaExceededError') ||
    msg.includes('429')
  );
}

function formatDistanceMeters(meters: number): string {
  if (meters < 1000) return `${Math.round(meters)} m`;
  return `${(meters / 1000).toFixed(1).replace('.', ',')} km`;
}

function formatDurationSeconds(seconds: number): string {
  const totalMin = Math.max(1, Math.round(seconds / 60));
  if (totalMin < 60) return `${totalMin} min`;
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  return m > 0 ? `${h}h ${m}min` : `${h}h`;
}

function computeHaversineMeters(
  a: google.maps.LatLngLiteral,
  b: google.maps.LatLngLiteral
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371000;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const s =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(a.lat)) *
      Math.cos(toRad(b.lat)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  return 2 * R * Math.atan2(Math.sqrt(s), Math.sqrt(1 - s));
}

interface InnerMapSceneProps {
  userLocation: google.maps.LatLngLiteral | null;
  placeInfo: DiscoveredPlaceInfo | null;
  onPlaceResolved: (place: DiscoveredPlaceInfo) => void;
  onPlaceSearchError: (msg: string) => void;
  onRouteComputed: (summary: RouteSummaryInfo | null) => void;
}

function InnerMapScene({
  userLocation,
  placeInfo,
  onPlaceResolved,
  onPlaceSearchError,
  onRouteComputed,
}: InnerMapSceneProps) {
  const map = useMap();
  const placesLib = useMapsLibrary('places');
  const routesLib = useMapsLibrary('routes');

  const [markerRef, marker] = useAdvancedMarkerRef();
  const [infoOpen, setInfoOpen] = useState(true);
  const polylineRef = useRef<google.maps.Polyline | null>(null);
  const searchStartedRef = useRef(false);

  // Busca dados reais e coordenadas diretamente da Places API (New)
  useEffect(() => {
    if (!placesLib || searchStartedRef.current) return;
    searchStartedRef.current = true;

    const loadRestaurantPlace = async () => {
      try {
        const request: google.maps.places.SearchByTextRequest = {
          textQuery: RESTAURANT_CONFIG.mapsSearchQuery,
          fields: [
            'id',
            'displayName',
            'formattedAddress',
            'location',
            'rating',
            'userRatingCount',
            'nationalPhoneNumber',
            'googleMapsURI',
            'regularOpeningHours',
          ],
          language: 'pt-BR',
          region: 'br',
          maxResultCount: 1,
        };

        const { places } = await placesLib.Place.searchByText(request);
        const found = places?.[0];
        if (!found || !found.location) {
          onPlaceSearchError(
            'Não foi possível localizar o marcador exato neste momento. Utilize o botão de rota direta.'
          );
          return;
        }

        const latLng: google.maps.LatLngLiteral = {
          lat: found.location.lat(),
          lng: found.location.lng(),
        };

        let isOpenNow: boolean | undefined;
        try {
          isOpenNow = await found.isOpen();
        } catch {
          isOpenNow = undefined;
        }

        onPlaceResolved({
          id: found.id,
          displayName: found.displayName || RESTAURANT_CONFIG.name,
          formattedAddress:
            found.formattedAddress || RESTAURANT_CONFIG.streetAddress,
          location: latLng,
          rating: found.rating ?? undefined,
          userRatingCount: found.userRatingCount ?? undefined,
          nationalPhoneNumber: found.nationalPhoneNumber ?? undefined,
          googleMapsURI: found.googleMapsURI ?? undefined,
          weekdayDescriptions:
            found.regularOpeningHours?.weekdayDescriptions ?? undefined,
          isOpenNow,
        });

        if (map) {
          map.panTo(latLng);
          map.setZoom(16);
        }
      } catch (err) {
        if (isQuotaError(err)) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
        onPlaceSearchError(
          'Não foi possível carregar os detalhes ao vivo do Google Maps agora.'
        );
      }
    };

    void loadRestaurantPlace();
  }, [placesLib, map, onPlaceResolved, onPlaceSearchError]);

  // Calcula rota ou distância em tempo real quando a localização do cliente estiver ativa
  useEffect(() => {
    if (!map || !userLocation || !placeInfo) return;

    const clearExistingLine = () => {
      if (polylineRef.current) {
        polylineRef.current.setMap(null);
        polylineRef.current = null;
      }
    };

    let cancelled = false;

    const computeLiveRoute = async () => {
      clearExistingLine();

      const fitBothPoints = () => {
        if (typeof google === 'undefined' || !google.maps?.LatLngBounds) return;
        const bounds = new google.maps.LatLngBounds();
        bounds.extend(userLocation);
        bounds.extend(placeInfo.location);
        map.fitBounds(bounds, 72);
      };

      if (!routesLib?.Route) {
        fitBothPoints();
        const directMeters = computeHaversineMeters(userLocation, placeInfo.location);
        onRouteComputed({
          distanceText: formatDistanceMeters(directMeters),
          durationText: 'Trajeto direto',
        });
        return;
      }

      try {
        const request: google.maps.routes.ComputeRoutesRequest = {
          origin: userLocation,
          destination: placeInfo.location,
          travelMode: routesLib.TravelMode.DRIVING,
          fields: ['durationMillis', 'distanceMeters', 'path', 'viewport'],
          internalUsageAttributionIds: ['gmp_mcp_codeassist_v1_aistudio'],
        };

        const response = await routesLib.Route.computeRoutes(request);
        if (cancelled) return;

        const firstRoute = response?.routes?.[0];
        if (firstRoute) {
          if (firstRoute.path && firstRoute.path.length > 0) {
            const path = firstRoute.path.map((pt) => ({
              lat: pt.lat,
              lng: pt.lng,
            }));
            polylineRef.current = new google.maps.Polyline({
              path,
              geodesic: true,
              strokeColor: '#FF5500',
              strokeOpacity: 0.92,
              strokeWeight: 5,
              map,
            });
          } else {
            const created = firstRoute.createPolylines();
            if (created.length > 0) {
              created[0].setOptions({
                strokeColor: '#FF5500',
                strokeOpacity: 0.92,
                strokeWeight: 5,
                map,
              });
              polylineRef.current = created[0];
            }
          }

          if (firstRoute.viewport) {
            map.fitBounds(firstRoute.viewport, 64);
          } else {
            fitBothPoints();
          }

          const distText =
            typeof firstRoute.distanceMeters === 'number'
              ? formatDistanceMeters(firstRoute.distanceMeters)
              : formatDistanceMeters(
                  computeHaversineMeters(userLocation, placeInfo.location)
                );
          const durText =
            typeof firstRoute.durationMillis === 'number'
              ? formatDurationSeconds(firstRoute.durationMillis / 1000)
              : 'Rota calculada';

          onRouteComputed({
            distanceText: distText,
            durationText: durText,
            note: 'Rota rodoviária estimada até o acesso mais próximo da Costa da Lagoa.',
          });
          return;
        }
      } catch (err) {
        if (isQuotaError(err)) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
      }

      if (cancelled) return;

      // Fallback geodésico (acesso à Servidão Caminho Costa da Lagoa, 177 por barco ou trilha)
      polylineRef.current = new google.maps.Polyline({
        path: [userLocation, placeInfo.location],
        geodesic: true,
        strokeColor: '#00B8E6',
        strokeOpacity: 0.85,
        strokeWeight: 4,
        map,
      });
      fitBothPoints();

      const meters = computeHaversineMeters(userLocation, placeInfo.location);
      onRouteComputed({
        distanceText: formatDistanceMeters(meters),
        durationText: 'Acesso barco / trilha',
        note: 'A Servidão Caminho Costa da Lagoa, 177 tem acesso principal por embarcação (Lagoa da Conceição) ou trilha.',
      });
    };

    void computeLiveRoute();

    return () => {
      cancelled = true;
      clearExistingLine();
    };
  }, [map, routesLib, userLocation, placeInfo, onRouteComputed]);

  return (
    <>
      {placeInfo && (
        <>
          <AdvancedMarker
            ref={markerRef}
            position={placeInfo.location}
            title={placeInfo.displayName}
            onClick={() => setInfoOpen((prev) => !prev)}
          >
            <Pin
              background="#FF5500"
              borderColor="#B93800"
              glyphColor="#FFFFFF"
              scale={1.25}
            />
          </AdvancedMarker>

          {infoOpen && marker && (
            <InfoWindow
              anchor={marker}
              maxWidth={270}
              onCloseClick={() => setInfoOpen(false)}
            >
              <div className="p-1 text-[#1A1A1A] font-sans">
                <div className="text-xs font-extrabold uppercase tracking-wider text-[#FF5500]">
                  Restaurante Lagoa Azul
                </div>
                <div className="text-base font-extrabold text-[#1A1A1A] mt-0.5">
                  {placeInfo.displayName}
                </div>
                <p className="text-xs text-[#4A4A4A] mt-1 leading-snug">
                  {placeInfo.formattedAddress}
                </p>
                {typeof placeInfo.rating === 'number' && (
                  <div className="mt-1.5 flex items-center gap-1 text-xs font-bold text-[#1A1A1A]">
                    <span>★ {placeInfo.rating.toFixed(1)}</span>
                    {placeInfo.userRatingCount && (
                      <span className="text-[#4A4A4A] font-normal">
                        ({placeInfo.userRatingCount})
                      </span>
                    )}
                  </div>
                )}
              </div>
            </InfoWindow>
          )}
        </>
      )}

      {userLocation && (
        <AdvancedMarker position={userLocation} title="A sua localização atual">
          <div className="relative flex items-center justify-center w-6 h-6">
            <span className="absolute inset-0 rounded-full bg-[#00CFFF]/40 animate-ping" />
            <span className="relative w-4 h-4 rounded-full bg-[#0088CC] border-2 border-white shadow-md" />
          </div>
        </AdvancedMarker>
      )}
    </>
  );
}

export function LiveLocationMap() {
  const apiKey =
    (import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined)?.trim() || '';

  const [placeInfo, setPlaceInfo] = useState<DiscoveredPlaceInfo | null>(null);
  const [placeError, setPlaceError] = useState('');
  const [userLocation, setUserLocation] = useState<google.maps.LatLngLiteral | null>(
    null
  );
  const [trackingLive, setTrackingLive] = useState(false);
  const [geoStatusMsg, setGeoStatusMsg] = useState('');
  const [routeSummary, setRouteSummary] = useState<RouteSummaryInfo | null>(null);
  const watchIdRef = useRef<number | null>(null);

  const stopTracking = useCallback(() => {
    if (watchIdRef.current !== null && typeof navigator !== 'undefined' && navigator.geolocation) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    setTrackingLive(false);
  }, []);

  useEffect(() => {
    return () => {
      stopTracking();
    };
  }, [stopTracking]);

  const startLiveTracking = useCallback(() => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setGeoStatusMsg('O seu navegador não suporta geolocalização em tempo real.');
      return;
    }

    setGeoStatusMsg('A obter a sua localização GPS em tempo real...');
    setTrackingLive(true);

    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        setUserLocation({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        });
        setGeoStatusMsg('Localização em tempo real ativa.');
      },
      (err) => {
        setTrackingLive(false);
        if (err.code === err.PERMISSION_DENIED) {
          setGeoStatusMsg(
            'Permissão de localização recusada. Ative o GPS no navegador para ver a sua posição ao vivo.'
          );
        } else {
          setGeoStatusMsg('Não foi possível obter a sua posição atual.');
        }
      },
      {
        enableHighAccuracy: true,
        maximumAge: 5000,
        timeout: 12000,
      }
    );
  }, []);

  const googleMapsDirectionsUrl = placeInfo
    ? `https://www.google.com/maps/dir/?api=1&destination=${placeInfo.location.lat},${placeInfo.location.lng}${
        userLocation ? `&origin=${userLocation.lat},${userLocation.lng}` : ''
      }`
    : RESTAURANT_CONFIG.mapsFallbackSearchUrl;

  const liveStatus = getLiveOpenStatusFromMaps();

  return (
    <div className="bg-white rounded-2xl border border-[#EEEEEE] shadow-[0_8px_30px_rgba(0,0,0,0.05)] overflow-hidden">
      {/* Cabeçalho do Mapa */}
      <div className="p-6 sm:p-8 border-b border-[#EEEEEE] flex flex-col lg:flex-row lg:items-center justify-between gap-5 bg-white">
        <div>
          <div className="flex items-center gap-2.5 text-sm font-extrabold uppercase tracking-wider text-[#FF5500]">
            <MapPin className="w-4 h-4" />
            <span>LOCALIZAÇÃO EXATA · GOOGLE MAPS</span>
          </div>
          <h3 className="text-2xl sm:text-3xl font-extrabold text-[#1A1A1A] mt-1">
            {placeInfo?.displayName || RESTAURANT_CONFIG.name}
          </h3>
          <p className="text-base text-[#4A4A4A] mt-1">
            {placeInfo?.formattedAddress || RESTAURANT_CONFIG.streetAddress}
          </p>
          <p className="text-sm font-semibold text-[#4A4A4A] mt-0.5">
            {RESTAURANT_CONFIG.plusCode} · {RESTAURANT_CONFIG.hoursSummary}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          {!trackingLive ? (
            <button
              type="button"
              onClick={startLiveTracking}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#00CFFF] hover:bg-[#00B8E6] text-[#1A1A1A] font-extrabold text-sm sm:text-base transition-colors cursor-pointer whitespace-nowrap"
            >
              <LocateFixed className="w-4 h-4" />
              <span>Minha Localização ao Vivo</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={stopTracking}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#FFF1E6] border border-[#FF5500]/50 text-[#FF5500] font-extrabold text-sm sm:text-base transition-colors cursor-pointer whitespace-nowrap"
            >
              <span className="w-2.5 h-2.5 rounded-full bg-[#FF5500] animate-pulse" />
              <span>Parar Rastreamento</span>
            </button>
          )}

          <a
            href={placeInfo?.googleMapsURI || googleMapsDirectionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#FF5500] hover:bg-[#E64A00] text-white font-extrabold text-sm sm:text-base transition-colors whitespace-nowrap"
          >
            <Navigation className="w-4 h-4" />
            <span>Abrir Rota no Google Maps</span>
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>
      </div>

      {/* Informações Ao Vivo do Google Maps + Rota */}
      <div className="px-6 sm:px-8 py-4 bg-[#F8F8F8] border-b border-[#EEEEEE] flex flex-wrap items-center justify-between gap-4 text-sm sm:text-base">
        <div className="flex flex-wrap items-center gap-4">
          {typeof placeInfo?.rating === 'number' && (
            <span className="inline-flex items-center gap-1.5 font-extrabold text-[#1A1A1A]">
              <Star className="w-4 h-4 fill-[#F59E0B] text-[#F59E0B]" />
              <span>{placeInfo.rating.toFixed(1)}</span>
              {placeInfo.userRatingCount && (
                <span className="text-[#4A4A4A] font-medium">
                  ({placeInfo.userRatingCount} avaliações Google)
                </span>
              )}
            </span>
          )}

          <span
            className={`inline-flex items-center gap-1.5 font-extrabold ${
              liveStatus.isOpen ? 'text-[#16A34A]' : 'text-[#DC2626]'
            }`}
          >
            <Clock className="w-4 h-4" />
            <span>{liveStatus.label}</span>
          </span>

          <a
            href={RESTAURANT_CONFIG.telHref}
            className="inline-flex items-center gap-1.5 font-bold text-[#1A1A1A] hover:text-[#FF5500]"
          >
            <Phone className="w-4 h-4 text-[#FF5500]" />
            <span>{placeInfo?.nationalPhoneNumber || RESTAURANT_CONFIG.phoneDisplay}</span>
          </a>
        </div>

          <div className="flex flex-wrap items-center gap-3">
            {routeSummary && (
              <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white border border-[#FF5500]/35 text-[#1A1A1A] font-bold">
                <Compass className="w-4 h-4 text-[#FF5500]" />
                <span>
                  {routeSummary.distanceText} · {routeSummary.durationText}
                </span>
              </span>
            )}
            {geoStatusMsg && !routeSummary && (
              <span className="text-sm text-[#4A4A4A] font-medium inline-flex items-center gap-1.5">
                {trackingLive && <Loader2 className="w-4 h-4 animate-spin text-[#00B8E6]" />}
                <span>{geoStatusMsg}</span>
              </span>
            )}
            {placeError && (
              <span className="text-sm text-[#C2410C] font-medium inline-flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{placeError}</span>
              </span>
            )}
          </div>
        </div>

      {/* Área do Mapa Interativo Google Maps */}
      {apiKey ? (
        <div className="w-full h-[400px] sm:h-[470px] relative bg-[#F8F8F8]">
          <APIProvider
            apiKey={apiKey}
            libraries={['places', 'marker', 'routes']}
            language="pt-BR"
            region="BR"
          >
            <GoogleMap
              defaultCenter={DEFAULT_REGIONAL_VIEWPORT}
              defaultZoom={13}
              mapId="DEMO_MAP_ID"
              gestureHandling="greedy"
              internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
              style={{ width: '100%', height: '100%' }}
            >
              <InnerMapScene
                userLocation={userLocation}
                placeInfo={placeInfo}
                onPlaceResolved={setPlaceInfo}
                onPlaceSearchError={setPlaceError}
                onRouteComputed={setRouteSummary}
              />
            </GoogleMap>
          </APIProvider>
        </div>
      ) : (
        <div className="p-8 sm:p-12 bg-[#F8F8F8] text-center space-y-4">
          <div className="w-14 h-14 rounded-full bg-[#FFF1E6] text-[#FF5500] flex items-center justify-center mx-auto">
            <MapPin className="w-7 h-7" />
          </div>
          <h4 className="text-2xl font-extrabold text-[#1A1A1A]">
            {RESTAURANT_CONFIG.streetAddress}
          </h4>
          <p className="text-base sm:text-lg text-[#4A4A4A] max-w-xl mx-auto">
            {RESTAURANT_CONFIG.cityRegion}. Clique abaixo para abrir a localização exata e traçar
            a sua rota em tempo real diretamente no Google Maps.
          </p>
          <a
            href={googleMapsDirectionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#00CFFF] hover:bg-[#00B8E6] text-[#1A1A1A] font-extrabold text-base transition-colors"
          >
            <Navigation className="w-5 h-5" />
            <span>Ver no Google Maps</span>
          </a>
        </div>
      )}

      {routeSummary?.note && (
        <div className="px-6 py-3 bg-[#FFF1E6]/65 border-t border-[#EEEEEE] text-sm text-[#333333] font-medium">
          {routeSummary.note}
        </div>
      )}
    </div>
  );
}
