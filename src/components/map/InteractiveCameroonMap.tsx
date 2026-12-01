import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { useApp } from '../../context/AppContext';
import { Professional } from '../../types';
import { CAMEROON_CITIES } from '../../data/initialData';
import { 
  MapPin, Navigation, Search, Filter, Phone, 
  MessageSquare, Calendar, Star, ShieldCheck, Compass,
  Layers, CheckCircle2, ChevronRight, Crosshair, Sparkles
} from 'lucide-react';

interface InteractiveCameroonMapProps {
  mode?: 'explore' | 'picker';
  selectedProId?: string | null;
  onSelectPro?: (pro: Professional) => void;
  onOpenBooking?: (pro: Professional) => void;
  onOpenChat?: (pro: Professional) => void;
  // Picker mode props
  initialLat?: number;
  initialLng?: number;
  onLocationPicked?: (lat: number, lng: number, addressNotes?: string) => void;
  proToEdit?: Professional;
}

// Center coordinates for main Cameroonian cities
const CITY_COORDINATES: Record<string, [number, number]> = {
  'Douala': [4.0511, 9.7085],
  'Yaoundé': [3.8680, 11.5180],
  'Bafoussam': [5.4780, 10.4190],
  'Garoua': [9.3000, 13.3900],
  'Bamenda': [5.9600, 10.1500],
  'Kribi': [2.9400, 9.9100],
  'Limbe': [4.0200, 9.2100],
  'Maroua': [10.5900, 14.3200],
  'Ngaoundéré': [7.3200, 13.5800],
  'Buea': [4.1500, 9.2400]
};

const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (character) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[character] || character));

const toSafeImageUrl = (value?: string) => {
  if (!value || !/^https?:\/\//i.test(value)) return '';
  return escapeHtml(value);
};

export const InteractiveCameroonMap: React.FC<InteractiveCameroonMapProps> = ({
  mode = 'explore',
  selectedProId,
  onSelectPro,
  onOpenBooking,
  onOpenChat,
  initialLat = 4.0511,
  initialLng = 9.7085,
  onLocationPicked,
  proToEdit
}) => {
  const { professionals, categories } = useApp();

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const pickerMarkerRef = useRef<L.Marker | null>(null);

  // Filters for explore mode
  const [activeCity, setActiveCity] = useState<string>('Toutes');
  const [activeCategory, setActiveCategory] = useState<string>('Toutes');
  const [mapSearch, setMapSearch] = useState<string>('');
  const [highlightedPro, setHighlightedPro] = useState<Professional | null>(null);
  const [mapTilesBlocked, setMapTilesBlocked] = useState(false);

  // Picker mode state
  const [pickerLat, setPickerLat] = useState<number>(proToEdit?.latitude || initialLat);
  const [pickerLng, setPickerLng] = useState<number>(proToEdit?.longitude || initialLng);
  const [pickerAddress, setPickerAddress] = useState<string>(proToEdit?.mapAddress || proToEdit?.address || '');
  const [savedSuccess, setSavedSuccess] = useState(false);

  // Filter professionals
  const filteredPros = professionals.filter(p => {
    if (activeCity !== 'Toutes' && p.city !== activeCity) return false;
    if (activeCategory !== 'Toutes' && p.category !== activeCategory) return false;
    if (mapSearch.trim()) {
      const q = mapSearch.toLowerCase();
      const matchName = p.name.toLowerCase().includes(q);
      const matchNeigh = p.neighborhood.toLowerCase().includes(q);
      const matchCity = p.city.toLowerCase().includes(q);
      if (!matchName && !matchNeigh && !matchCity) return false;
    }
    return true;
  });

  // Initialize Leaflet map
  useEffect(() => {
    let cancelled = false;
    let resizeObserver: ResizeObserver | undefined;
    let resizeAnimationFrame: number | undefined;
    let tileFallbackTimer: number | undefined;
    const handleWindowResize = () => mapInstanceRef.current?.invalidateSize({ pan: false });

    const initializeMap = async () => {
      if (!mapContainerRef.current) return;
      const mapModule = await import('../../services/mapBaseLayer').catch(() => null);
      if (!mapModule || cancelled || !mapContainerRef.current) {
        if (!cancelled) setMapTilesBlocked(true);
        return;
      }

      if (!mapInstanceRef.current) {
      const initialCenter: [number, number] = mode === 'picker' 
        ? [pickerLat, pickerLng] 
        : [4.0511, 9.7085];

      const initialZoom = mode === 'picker' ? 14 : 11;

      const map = L.map(mapContainerRef.current, {
        center: initialCenter,
        zoom: initialZoom,
        zoomControl: false
      });

      // Use the documented OSM tile endpoint and keep licence attribution visible.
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

      // Add zoom control top-right
      L.control.zoom({ position: 'topright' }).addTo(map);

      const markersGroup = L.layerGroup().addTo(map);
      markersLayerRef.current = markersGroup;
      mapInstanceRef.current = map;

      resizeObserver = typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => map.invalidateSize({ pan: false }))
        : undefined;
      if (resizeObserver && mapContainerRef.current) resizeObserver.observe(mapContainerRef.current);
      if (!resizeObserver) window.addEventListener('resize', handleWindowResize);
      resizeAnimationFrame = requestAnimationFrame(() => map.invalidateSize({ pan: false }));

      // In picker mode, allow click anywhere to place marker
      if (mode === 'picker') {
        const pickerIcon = L.divIcon({
          className: 'custom-picker-pin',
          html: `
            <div style="background-color: #005C3E; border: 3px solid #FFFFFF; border-radius: 50%; width: 38px; height: 38px; display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 15px rgba(0,0,0,0.35); color: #FFF; font-weight: bold;">
              <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></svg>
            </div>
          `,
          iconSize: [38, 38],
          iconAnchor: [19, 38]
        });

        const marker = L.marker([pickerLat, pickerLng], { 
          icon: pickerIcon,
          draggable: true 
        }).addTo(map);

        marker.on('dragend', (e) => {
          const pos = e.target.getLatLng();
          setPickerLat(parseFloat(pos.lat.toFixed(5)));
          setPickerLng(parseFloat(pos.lng.toFixed(5)));
        });

        map.on('click', (e: L.LeafletMouseEvent) => {
          marker.setLatLng(e.latlng);
          setPickerLat(parseFloat(e.latlng.lat.toFixed(5)));
          setPickerLng(parseFloat(e.latlng.lng.toFixed(5)));
        });

        pickerMarkerRef.current = marker;
      }
      }
    };

    void initializeMap();

    return () => {
      cancelled = true;
      resizeObserver?.disconnect();
      if (tileFallbackTimer !== undefined) window.clearTimeout(tileFallbackTimer);
      window.removeEventListener('resize', handleWindowResize);
      if (resizeAnimationFrame !== undefined) cancelAnimationFrame(resizeAnimationFrame);
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // Update explore markers when filters change
  useEffect(() => {
    if (mode !== 'explore' || !mapInstanceRef.current || !markersLayerRef.current) return;

    markersLayerRef.current.clearLayers();

    filteredPros.forEach(pro => {
      if (!pro.latitude || !pro.longitude) return;

      const isHighlight = highlightedPro?.id === pro.id;

      // Custom Cameroon pin icon with logo
      const customPin = L.divIcon({
        className: 'cameroon-pro-marker',
        html: `
          <div style="
            position: relative;
            background: ${isHighlight ? '#E5A910' : '#005C3E'};
            border: 2px solid #FFFFFF;
            border-radius: 20px;
            padding: 4px 8px;
            display: flex;
            align-items: center;
            gap: 5px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.3);
            color: #FFFFFF;
            cursor: pointer;
            white-space: nowrap;
            transform: translate(-50%, -100%);
          ">
            <svg aria-hidden="true" viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><path d="M12 2.8 14.8 8.5l6.3.9-4.5 4.4 1.1 6.2-5.7-3-5.7 3 1.1-6.2-4.5-4.4 6.3-.9L12 2.8Z"/></svg>
            <span style="font-size: 11px; font-weight: 800;">${pro.name.split(' ')[0]}</span>
            <div style="
              position: absolute;
              bottom: -6px;
              left: 50%;
              transform: translateX(-50%);
              width: 0;
              height: 0;
              border-left: 6px solid transparent;
              border-right: 6px solid transparent;
              border-top: 6px solid ${isHighlight ? '#E5A910' : '#005C3E'};
            "></div>
          </div>
        `,
        iconSize: [120, 40],
        iconAnchor: [60, 40]
      });

      const marker = L.marker([pro.latitude, pro.longitude], { icon: customPin });

      // Popup Content
      const popupHtml = `
        <div style="font-family: inherit; width: 230px; padding: 2px;">
          <img src="${toSafeImageUrl(pro.coverUrl || pro.logoUrl)}" alt="" style="width: 100%; height: 90px; object-fit: cover; border-radius: 10px; margin-bottom: 8px;" />
          <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 4px;">
            <strong style="font-size: 13px; color: #0F172A;">${escapeHtml(pro.name)}</strong>
            <span style="background: #E0F2FE; color: #0369A1; font-size: 10px; font-weight: bold; padding: 2px 6px; border-radius: 4px;">${escapeHtml(pro.category)}</span>
          </div>
          <p style="font-size: 11px; color: #64748B; margin: 0 0 6px 0;">${escapeHtml(pro.address || pro.neighborhood)}, ${escapeHtml(pro.city)}</p>
          <div style="display: flex; justify-content: space-between; align-items: center; border-top: 1px solid #E2E8F0; padding-top: 6px;">
            <span style="color: #005C3E; font-weight: 800; font-size: 12px;">★ ${pro.rating} (${pro.reviewCount})</span>
            <a href="tel:${escapeHtml(pro.phone.replace(/[^+\d]/g, ''))}" style="background: #005C3E; color: white; padding: 4px 8px; border-radius: 6px; text-decoration: none; font-size: 10px; font-weight: bold;">Appeler</a>
          </div>
        </div>
      `;

      marker.bindPopup(popupHtml);
      marker.on('click', () => {
        setHighlightedPro(pro);
        if (onSelectPro) onSelectPro(pro);
      });

      markersLayerRef.current?.addLayer(marker);
    });

  }, [filteredPros, highlightedPro, mode]);

  // Center on selected city
  const handleSelectCity = (city: string) => {
    setActiveCity(city);
    if (city !== 'Toutes' && CITY_COORDINATES[city] && mapInstanceRef.current) {
      mapInstanceRef.current.flyTo(CITY_COORDINATES[city], 13, { duration: 1.2 });
    } else if (mapInstanceRef.current) {
      mapInstanceRef.current.flyTo([4.0511, 9.7085], 11, { duration: 1.2 });
    }
  };

  // Fly to specific pro
  const handleFlyToPro = (pro: Professional) => {
    setHighlightedPro(pro);
    if (pro.latitude && pro.longitude && mapInstanceRef.current) {
      mapInstanceRef.current.flyTo([pro.latitude, pro.longitude], 15, { duration: 1.2 });
    }
  };

  // Save location in picker mode
  const handleSavePickedLocation = () => {
    if (onLocationPicked) {
      onLocationPicked(pickerLat, pickerLng, pickerAddress);
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    }
  };

  return (
    <div className="relative w-full h-[650px] rounded-3xl overflow-hidden border border-slate-200 shadow-xl flex flex-col md:flex-row bg-slate-100">
      
      {/* ================= MAP CONTROLS & SIDEBAR ================= */}
      {mode === 'explore' ? (
        <div className="w-full md:w-80 lg:w-96 bg-white/95 backdrop-blur-md z-10 border-r border-slate-200 flex flex-col shadow-lg overflow-hidden h-72 md:h-full shrink-0">
          
          {/* Header */}
          <div className="p-4 bg-[#005C3E] text-white">
            <div className="flex items-center gap-2">
              <Compass className="w-5 h-5 text-amber-400" />
              <h3 className="font-extrabold text-sm">Carte Interactive PAGE_237</h3>
            </div>
            <p className="text-[11px] text-emerald-200 mt-0.5">
              Trouvez des professionnels et services près de chez vous au Cameroun
            </p>
          </div>

          {/* Search input */}
          <div className="p-3 border-b border-slate-200 bg-slate-50 space-y-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Rechercher nom, quartier, ville..."
                value={mapSearch}
                onChange={(e) => setMapSearch(e.target.value)}
                className="w-full text-xs pl-8 pr-3 py-1.5 rounded-xl bg-white border border-slate-200 focus:outline-none focus:border-[#005C3E]"
              />
            </div>

            {/* City fast chips */}
            <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
              <button
                onClick={() => handleSelectCity('Toutes')}
                className={`px-2.5 py-1 rounded-full text-[10px] font-bold shrink-0 transition-colors ${
                  activeCity === 'Toutes' ? 'bg-[#005C3E] text-white' : 'bg-white text-slate-700 border border-slate-200'
                }`}
              >
                Tout le Cameroun
              </button>
              {['Douala', 'Yaoundé', 'Bafoussam', 'Garoua', 'Bamenda'].map(city => (
                <button
                  key={city}
                  onClick={() => handleSelectCity(city)}
                  className={`px-2.5 py-1 rounded-full text-[10px] font-bold shrink-0 transition-colors ${
                    activeCity === city ? 'bg-[#005C3E] text-white' : 'bg-white text-slate-700 border border-slate-200'
                  }`}
                >
                  {city}
                </button>
              ))}
            </div>
          </div>

          {/* Results count & pros list */}
          <div className="px-3 py-1.5 bg-slate-100 text-[10px] font-bold text-slate-600 flex justify-between items-center">
            <span>{filteredPros.length} PROFESSIONNEL(S) RÉPERTORIÉ(S)</span>
            <span className="text-emerald-700">Carte interactive</span>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-slate-100 p-2 space-y-1.5">
            {filteredPros.map(pro => {
              const isSelected = highlightedPro?.id === pro.id;
              return (
                <div
                  key={pro.id}
                  onClick={() => handleFlyToPro(pro)}
                  className={`p-3 rounded-2xl border text-left cursor-pointer transition-all ${
                    isSelected 
                      ? 'border-[#005C3E] bg-emerald-50/90 shadow-xs' 
                      : 'border-slate-200 bg-white hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    <img
                      src={pro.logoUrl}
                      alt={pro.name}
                      className="w-10 h-10 rounded-xl object-cover border border-slate-200 shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <h4 className="text-xs font-extrabold text-slate-900 truncate">
                        {pro.name}
                      </h4>
                      <p className="text-[10px] text-slate-500 truncate">
                        {pro.category}
                      </p>
                      <p className="text-[10px] font-medium text-emerald-800 flex items-center gap-1 mt-0.5">
                        <MapPin className="w-3 h-3 text-[#005C3E]" />
                        {pro.neighborhood}, {pro.city}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-100 text-[10px]">
                    <span className="font-bold text-amber-600 flex items-center gap-0.5">
                      ★ {pro.rating} ({pro.reviewCount})
                    </span>

                    <div className="flex items-center gap-1">
                      {onOpenBooking && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onOpenBooking(pro);
                          }}
                          className="px-2 py-1 bg-emerald-100 hover:bg-emerald-200 text-[#005C3E] font-bold rounded-lg text-[10px]"
                        >
                          Réserver
                        </button>
                      )}
                      {onOpenChat && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onOpenChat(pro);
                          }}
                          className="px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-lg text-[10px]"
                        >
                          Message
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

        </div>
      ) : (
        /* PICKER MODE PANEL (FOR PRO/SELLER DASHBOARD) */
        <div className="w-full md:w-80 lg:w-96 bg-white z-10 border-r border-slate-200 p-5 flex flex-col justify-between shadow-lg h-72 md:h-full shrink-0">
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-emerald-100 text-[#005C3E] flex items-center justify-center">
                <MapPin className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-extrabold text-sm text-slate-900">Positionner sur la Carte</h3>
                <p className="text-[10px] text-slate-500">Cliquez sur la carte ou déplacez le repère</p>
              </div>
            </div>

            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-2">
              <div className="flex justify-between">
                <span className="text-slate-500">Latitude GPS :</span>
                <span className="font-mono font-bold text-slate-900">{pickerLat}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Longitude GPS :</span>
                <span className="font-mono font-bold text-slate-900">{pickerLng}</span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Adresse détaillée / Repère visuel au Cameroun
              </label>
              <textarea
                value={pickerAddress}
                onChange={(e) => setPickerAddress(e.target.value)}
                placeholder="Ex: Boulevard de la Liberté, face Direction Orange, Akwa, Douala"
                rows={3}
                className="w-full p-2.5 text-xs rounded-xl border border-slate-300 focus:outline-none focus:border-[#005C3E]"
              />
            </div>

            {/* Quick city jump for pro */}
            <div>
              <label className="block text-[11px] font-bold text-slate-500 mb-1">
                Centrer rapidement sur ma ville :
              </label>
              <div className="flex flex-wrap gap-1">
                {['Douala', 'Yaoundé', 'Bafoussam', 'Garoua', 'Bamenda'].map(city => (
                  <button
                    key={city}
                    onClick={() => {
                      const coords = CITY_COORDINATES[city];
                      if (coords && mapInstanceRef.current && pickerMarkerRef.current) {
                        mapInstanceRef.current.flyTo(coords, 14);
                        pickerMarkerRef.current.setLatLng(coords);
                        setPickerLat(coords[0]);
                        setPickerLng(coords[1]);
                      }
                    }}
                    className="px-2 py-0.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-medium"
                  >
                    {city}
                  </button>
                ))}
              </div>
            </div>

            {savedSuccess && (
              <div className="p-2.5 bg-emerald-50 text-emerald-800 rounded-xl text-xs flex items-center gap-1.5 font-bold border border-emerald-200">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Position GPS enregistrée sur la carte !
              </div>
            )}
          </div>

          <button
            onClick={handleSavePickedLocation}
            className="w-full py-3 bg-[#005C3E] hover:bg-[#086F4B] text-white rounded-xl text-xs font-extrabold shadow-md transition-colors flex items-center justify-center gap-2 mt-4"
          >
            <MapPin className="w-4 h-4" />
            Enregistrer ma position sur la carte
          </button>
        </div>
      )}

      {/* ================= LEAFLET MAP CONTAINER ================= */}
      <div className="relative w-full min-h-[320px] flex-1 md:h-full md:min-h-0 z-0" style={{ minHeight: '320px' }}>
        <div ref={mapContainerRef} className="absolute inset-0 h-full w-full" />
        {mapTilesBlocked && (
          <div className="absolute inset-0 z-[450] flex items-center justify-center bg-[#eef2ef]/90 p-5 text-center">
            <div className="max-w-sm rounded-2xl border border-slate-200 bg-white p-5 shadow-lg">
              <MapPin className="mx-auto h-8 w-8 text-[#155b40]" />
              <h3 className="mt-2 text-sm font-semibold text-slate-900">La carte ne se charge pas</h3>
              <p className="mt-1 text-xs leading-5 text-slate-600">L’accès aux tuiles de carte est bloqué sur ce réseau. Les repères et la liste restent disponibles.</p>
              <a href="https://www.google.com/maps/search/?api=1&query=Cameroun" target="_blank" rel="noreferrer" className="mt-3 inline-flex rounded-lg bg-[#155b40] px-3 py-2 text-xs font-semibold text-white hover:bg-[#104b34]">Explorer le Cameroun sur Google Maps</a>
            </div>
          </div>
        )}
      </div>

    </div>
  );
};
