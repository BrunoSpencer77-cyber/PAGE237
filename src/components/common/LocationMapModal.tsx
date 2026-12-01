import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { Professional } from '../../types';
import { 
  X, MapPin, Navigation, ExternalLink,
  MessageSquare, Calendar, Compass, ShieldCheck, 
  Layers
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (character) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[character] || character));

interface LocationMapModalProps {
  isOpen: boolean;
  onClose: () => void;
  pro: Professional | null;
  serviceTitle?: string;
  onOpenBooking?: (pro: Professional) => void;
  onOpenChat?: (pro: Professional) => void;
}

export const LocationMapModal: React.FC<LocationMapModalProps> = ({
  isOpen,
  onClose,
  pro,
  serviceTitle,
  onOpenBooking,
  onOpenChat
}) => {
  const { setActiveView } = useApp();
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);

  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [geoError, setGeoError] = useState<string | null>(null);
  const [distanceKm, setDistanceKm] = useState<number | null>(null);
  const [mapTilesBlocked, setMapTilesBlocked] = useState(false);

  // Pro coordinates (fallback to Douala/Yaoundé if missing)
  const proLat = pro?.latitude || (pro?.city === 'Yaoundé' ? 3.8680 : pro?.city === 'Bafoussam' ? 5.4780 : 4.0511);
  const proLng = pro?.longitude || (pro?.city === 'Yaoundé' ? 11.5180 : pro?.city === 'Bafoussam' ? 10.4190 : 9.7085);

  // Haversine formula to calculate distance between coordinates
  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371; // Radius of Earth in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return parseFloat((R * c).toFixed(1));
  };

  const requestUserLocation = () => {
    setGeoError(null);
    if (!navigator.geolocation) {
      setGeoError('La localisation n’est pas disponible dans ce navigateur.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      position => {
        const location = { lat: position.coords.latitude, lng: position.coords.longitude };
        setUserLocation(location);
        setDistanceKm(calculateDistance(location.lat, location.lng, proLat, proLng));
      },
      error => {
        setUserLocation(null);
        setDistanceKm(null);
        setGeoError(error.code === error.PERMISSION_DENIED
          ? 'Autorisez la localisation dans les réglages du navigateur pour calculer la distance.'
          : 'Votre position n’a pas pu être obtenue. Vous pouvez tout de même ouvrir l’itinéraire.');
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  useEffect(() => {
    if (!isOpen || !pro || !mapContainerRef.current) return;

    let tileFallbackTimer: number | undefined;
    let cancelled = false;
    const timer = setTimeout(async () => {
      if (!mapContainerRef.current) return;

      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }

      const mapModule = await import('../../services/mapBaseLayer').catch(() => null);
      if (!mapModule || cancelled || !mapContainerRef.current) {
        if (!cancelled) setMapTilesBlocked(true);
        return;
      }

      // Initial center: midpoint if userLocation is known, or pro coordinates
      const centerLat = userLocation ? (proLat + userLocation.lat) / 2 : proLat;
      const centerLng = userLocation ? (proLng + userLocation.lng) / 2 : proLng;

      const map = L.map(mapContainerRef.current, {
        center: [centerLat, centerLng],
        zoom: userLocation ? 13 : 15,
        zoomControl: true,
        attributionControl: true
      });

      const basemap = mapModule.createPage237Basemap().addTo(map);
      let basemapLoaded = false;
      tileFallbackTimer = window.setTimeout(() => {
        if (!basemapLoaded) setMapTilesBlocked(true);
      }, 8000);
      basemap.getMaplibreMap().once('load', () => {
        basemapLoaded = true;
        setMapTilesBlocked(false);
        if (tileFallbackTimer !== undefined) {
          window.clearTimeout(tileFallbackTimer);
          tileFallbackTimer = undefined;
        }
      });
      basemap.getMaplibreMap().on('error', event => {
        if (!basemapLoaded && event.error && 'status' in event.error && Number(event.error.status) >= 400) {
          setMapTilesBlocked(true);
          if (tileFallbackTimer !== undefined) {
            window.clearTimeout(tileFallbackTimer);
            tileFallbackTimer = undefined;
          }
        }
      });

      // 1. RED MARKER : Enterprise (Pro)
      const redPin = L.divIcon({
        className: 'custom-pro-red-pin',
        html: `
          <div style="position: relative; display: flex; flex-direction: column; align-items: center; cursor: pointer;">
            <div style="background: #DC2626; color: white; border: 2.5px solid white; box-shadow: 0 4px 14px rgba(220,38,38,0.5); padding: 5px 10px; border-radius: 9999px; font-weight: 800; font-size: 11px; white-space: nowrap; display: flex; align-items: center; gap: 4px;">
              <span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:#fff;margin-right:4px;"></span>${escapeHtml(pro.name)}
            </div>
            <div style="width: 0; height: 0; border-left: 6px solid transparent; border-right: 6px solid transparent; border-top: 8px solid #DC2626;"></div>
            <div style="position: absolute; bottom: -4px; width: 12px; height: 12px; background: rgba(220,38,38,0.4); border-radius: 50%; animation: ping 1.5s cubic-bezier(0, 0, 0.2, 1) infinite;"></div>
          </div>
        `,
        iconSize: [160, 45],
        iconAnchor: [80, 40]
      });

      const proMarker = L.marker([proLat, proLng], { icon: redPin }).addTo(map);
      proMarker.bindPopup(`
        <div style="font-family: system-ui, sans-serif; padding: 4px; min-width: 180px;">
          <strong style="color: #DC2626; font-size: 13px;">${escapeHtml(pro.name)}</strong>
          <p style="margin: 4px 0 0; color: #475569; font-size: 11px;">${escapeHtml(pro.address || `${pro.city} — ${pro.neighborhood}`)}</p>
          ${serviceTitle ? `<p style="margin: 4px 0 0; color: #0284c7; font-size: 10px; font-weight: bold;">Prestation : ${escapeHtml(serviceTitle)}</p>` : ''}
        </div>
      `);

      // 2. BLUE MARKER : User's current location & Route Trace
      if (userLocation) {
        const bluePin = L.divIcon({
          className: 'custom-user-blue-pin',
          html: `
            <div style="position: relative; display: flex; flex-direction: column; align-items: center; cursor: pointer;">
              <div style="background: #2563EB; color: white; border: 2.5px solid white; box-shadow: 0 4px 14px rgba(37,99,235,0.5); padding: 5px 10px; border-radius: 9999px; font-weight: 800; font-size: 11px; white-space: nowrap; display: flex; align-items: center; gap: 4px;">
                <span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:#fff;margin-right:4px;"></span>Vous êtes ici
              </div>
              <div style="width: 0; height: 0; border-left: 6px solid transparent; border-right: 6px solid transparent; border-top: 8px solid #2563EB;"></div>
              <div style="position: absolute; bottom: -4px; width: 12px; height: 12px; background: rgba(37,99,235,0.4); border-radius: 50%; animation: ping 1.5s cubic-bezier(0, 0, 0.2, 1) infinite;"></div>
            </div>
          `,
          iconSize: [140, 45],
          iconAnchor: [70, 40]
        });

        const userMarker = L.marker([userLocation.lat, userLocation.lng], { icon: bluePin }).addTo(map);
        userMarker.bindPopup(`
          <div style="font-family: system-ui, sans-serif; padding: 4px;">
            <strong style="color: #2563EB; font-size: 12px;">Votre Position Actuelle</strong>
            <p style="margin: 3px 0 0; color: #64748b; font-size: 11px;">Point de départ calculé</p>
          </div>
        `);

        // TRACER L'ITINÉRAIRE (Ligne pointillée bleue/verte entre l'utilisateur et l'entreprise)
        const latlngs: [number, number][] = [
          [userLocation.lat, userLocation.lng],
          [proLat, proLng]
        ];

        const routeLine = L.polyline(latlngs, {
          color: '#2563EB',
          weight: 4,
          opacity: 0.85,
          dashArray: '8, 8',
          lineCap: 'round'
        }).addTo(map);

        // Fit bounds to show both user and pro comfortably
        const bounds = L.latLngBounds([
          [userLocation.lat, userLocation.lng],
          [proLat, proLng]
        ]);
        map.fitBounds(bounds, { padding: [50, 50] });
      }

      mapInstanceRef.current = map;
      map.invalidateSize();
    }, 150);

    return () => {
      cancelled = true;
      clearTimeout(timer);
      if (tileFallbackTimer !== undefined) window.clearTimeout(tileFallbackTimer);
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [isOpen, pro, proLat, proLng, userLocation, serviceTitle]);

  if (!isOpen || !pro) return null;

  const googleMapsDirUrl = userLocation 
    ? `https://www.google.com/maps/dir/?api=1&origin=${userLocation.lat},${userLocation.lng}&destination=${proLat},${proLng}`
    : `https://www.google.com/maps/dir/?api=1&destination=${proLat},${proLng}`;

  const googleMapsSearchUrl = `https://www.google.com/maps/search/?api=1&query=${proLat},${proLng}`;

  return (
    <div className="fixed inset-0 z-70 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl max-w-3xl w-full shadow-2xl border border-slate-200 overflow-y-auto overscroll-contain flex flex-col max-h-[92vh]">
        
        {/* Top Header */}
        <div className="shrink-0 p-4 sm:p-5 bg-gradient-to-r from-[#023523] via-[#005C3E] to-[#01412B] text-white flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-11 h-11 rounded-2xl bg-white/15 backdrop-blur-md flex items-center justify-center text-[#E5A910] shrink-0 border border-white/20">
              <MapPin className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[10px] font-extrabold uppercase tracking-wider bg-[#E5A910] text-slate-950 px-2.5 py-0.5 rounded-full">
                  GPS & Calcul d'Itinéraire (+237)
                </span>
                {distanceKm !== null && (
                  <span className="text-[10px] font-black bg-emerald-400 text-slate-950 px-2 py-0.5 rounded-full shadow-xs">
                    Distance : ~{distanceKm} km
                  </span>
                )}
              </div>
              <h3 className="text-lg sm:text-xl font-extrabold text-white mt-1">
                {pro.name}
              </h3>
              <p className="text-xs text-emerald-100 flex items-center gap-1.5 mt-0.5">
                <Compass className="w-3.5 h-3.5 text-[#E5A910]" />
                <span>{pro.city} — {pro.neighborhood} ({pro.address || 'Cameroun'})</span>
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            aria-label="Fermer la carte"
            className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Legend bar for the 2 Markers */}
        <div className="shrink-0 px-4 py-2 bg-slate-100 border-b border-slate-200 flex items-center justify-between text-xs font-bold text-slate-700 flex-wrap gap-2">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-red-600 border border-white shadow-xs inline-block" />
              <span>Entreprise : {pro.name}</span>
            </span>
            {userLocation && <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-blue-600 border border-white shadow-xs inline-block" />
              <span>Votre position actuelle</span>
            </span>}
          </div>

          <button type="button" onClick={requestUserLocation} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50">
            <Navigation className="h-3.5 w-3.5" />
            {userLocation ? 'Actualiser ma position' : 'Me localiser'}
          </button>
        </div>
        {geoError && <p role="status" className="border-b border-slate-200 bg-amber-50 px-4 py-2 text-xs text-amber-900">{geoError}</p>}

        {/* Interactive Map Canvas Container */}
        <div className="relative w-full h-64 sm:h-80 shrink-0 bg-[#e9ede8] border-b border-slate-200">
          <div ref={mapContainerRef} className="absolute inset-0 z-10" />
          {mapTilesBlocked && (
            <div className="absolute inset-0 z-20 flex items-center justify-center bg-[#eef2ef]/90 p-4 text-center">
              <div className="max-w-sm rounded-2xl border border-slate-200 bg-white p-5 shadow-lg">
                <MapPin className="mx-auto h-8 w-8 text-[#155b40]" />
                <p className="mt-2 text-sm font-semibold text-slate-900">La carte de fond est bloquée</p>
                <p className="mt-1 text-xs text-slate-600">La carte ne répond pas sur ce réseau. L’adresse et l’itinéraire externe restent disponibles.</p>
                <a href={googleMapsSearchUrl} target="_blank" rel="noreferrer" className="mt-3 inline-flex rounded-lg bg-[#155b40] px-3 py-2 text-xs font-semibold text-white">Voir sur Google Maps</a>
              </div>
            </div>
          )}

          {/* Quick coordinates readout */}
          <div className="absolute bottom-3 left-3 z-20 bg-white/95 backdrop-blur-md px-3 py-1.5 rounded-xl border border-slate-200 shadow-md text-xs text-slate-700 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
            <span className="font-bold text-slate-900">Position de l’entreprise :</span>
            <span className="font-mono text-slate-500 text-[11px]">{proLat.toFixed(4)}, {proLng.toFixed(4)}</span>
          </div>
        </div>

        {/* Modal Bottom Actions & Details */}
        <div className="shrink-0 p-4 sm:p-5 bg-white space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs bg-slate-50 p-3.5 rounded-2xl border border-slate-200">
            <div className="space-y-0.5">
              <p className="font-bold text-slate-900 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#005C3E]" />
                Adresse officielle PAGE_237 :
              </p>
              <p className="text-slate-600">
                {pro.address || 'Boulevard principal, Akwa / Bastos'} • {pro.city}
              </p>
              <p className="text-[11px] text-slate-500">
                Horaires : <strong className="text-slate-700">{pro.businessHours || 'Lun - Sam: 08h00 - 18h00'}</strong>
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <a
                href={googleMapsDirUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-black flex items-center gap-1.5 shadow-md transition-all active:scale-95"
              >
                <Navigation className="w-4 h-4" />
                Lancer l'Itinéraire GPS
              </a>
              <a
                href={googleMapsSearchUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-2.5 bg-white border border-slate-300 hover:border-slate-400 text-slate-700 rounded-xl text-xs font-bold flex items-center gap-1 transition-colors"
                title="Ouvrir dans Google Maps"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                Google Maps
              </a>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <button
              onClick={() => {
                onClose();
                setActiveView('map');
              }}
              className="text-xs font-bold text-[#005C3E] hover:underline flex items-center gap-1"
            >
              <Layers className="w-4 h-4" />
              Explorer sur la grande carte interactive du Cameroun →
            </button>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              {onOpenChat && (
                <button
                  onClick={() => {
                    onClose();
                    onOpenChat(pro);
                  }}
                  className="flex-1 sm:flex-initial px-4 py-2 bg-emerald-50 text-[#005C3E] hover:bg-emerald-100 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
                >
                  <MessageSquare className="w-4 h-4" />
                  Message
                </button>
              )}

              {onOpenBooking && (
                <button
                  onClick={() => {
                    onClose();
                    onOpenBooking(pro);
                  }}
                  className="flex-1 sm:flex-initial px-5 py-2 bg-[#005C3E] hover:bg-[#086F4B] text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors shadow-xs"
                >
                  <Calendar className="w-4 h-4" />
                  Réserver en ligne
                </button>
              )}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
