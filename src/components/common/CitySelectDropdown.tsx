import React, { useState, useRef, useEffect, useLayoutEffect } from 'react';
import { createPortal } from 'react-dom';
import { CAMEROON_CITIES } from '../../data/initialData';
import { useApp } from '../../context/AppContext';
import { MapPin, ChevronDown, Check, Building2, Sparkles, X, Search, Globe, Compass } from 'lucide-react';

interface CitySelectDropdownProps {
  value: string;
  onChange: (city: string) => void;
  variant?: 'hero' | 'filter' | 'compact';
  className?: string;
}

// Region associations for Cameroon cities
const CITY_REGIONS: Record<string, string> = {
  'Douala': 'Littoral',
  'Yaoundé': 'Centre',
  'Bafoussam': 'Ouest',
  'Kribi': 'Sud',
  'Limbe': 'Sud-Ouest',
  'Garoua': 'Nord',
  'Bamenda': 'Nord-Ouest',
  'Maroua': 'Extrême-Nord',
  'Ngaoundéré': 'Adamaoua',
  'Bertoua': 'Est',
};

export const CitySelectDropdown: React.FC<CitySelectDropdownProps> = ({
  value,
  onChange,
  variant = 'hero',
  className = '',
}) => {
  const { professionals } = useApp();
  const [isOpen, setIsOpen] = useState(false);
  const [searchFilter, setSearchFilter] = useState('');
  const [activeRegionTab, setActiveRegionTab] = useState<string>('TOUS');
  const dropdownRef = useRef<HTMLDivElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const [popoverPosition, setPopoverPosition] = useState<{ top: number; left: number; width: number; maxHeight: number } | null>(null);

  useLayoutEffect(() => {
    if (!isOpen) return;
    const updatePosition = () => {
      const trigger = dropdownRef.current?.querySelector('button');
      if (!trigger) return;
      const rect = trigger.getBoundingClientRect();
      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;
      const width = Math.min(384, viewportWidth - 24);
      const left = Math.max(12, Math.min(rect.left, viewportWidth - width - 12));
      const availableBelow = viewportHeight - rect.bottom - 12;
      const availableAbove = rect.top - 12;
      const openAbove = availableBelow < 360 && availableAbove > availableBelow;
      const maxHeight = Math.max(220, Math.min(640, (openAbove ? availableAbove : availableBelow) - 8));
      const top = openAbove ? Math.max(12, rect.top - maxHeight - 8) : Math.min(rect.bottom + 8, viewportHeight - maxHeight - 12);
      setPopoverPosition({ top, left, width, maxHeight });
    };
    updatePosition();
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);
    return () => {
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
    };
  }, [isOpen]);

  // Close on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      const target = event.target as Node;
      if (!dropdownRef.current?.contains(target) && !popoverRef.current?.contains(target)) {
        setIsOpen(false);
      }
    }
    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') setIsOpen(false);
    }
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const getProCountForCity = (cityName: string) => {
    return professionals.filter(p => p.city.toLowerCase() === cityName.toLowerCase()).length;
  };

  const handleSelectCity = (cityName: string) => {
    onChange(cityName);
    setIsOpen(false);
    setSearchFilter('');
  };

  // Filter cities by search query and region tab
  const filteredCities = CAMEROON_CITIES.filter((city) => {
    const q = searchFilter.toLowerCase().trim();
    const matchesSearch = !q || 
      city.name.toLowerCase().includes(q) || 
      (CITY_REGIONS[city.name] || '').toLowerCase().includes(q) ||
      city.neighborhoods.some(n => n.toLowerCase().includes(q));

    if (!matchesSearch) return false;

    if (activeRegionTab === 'TOUS') return true;
    if (activeRegionTab === 'LITTORAL_CENTRE') {
      return ['Douala', 'Yaoundé'].includes(city.name);
    }
    if (activeRegionTab === 'OUEST_NORD_OUEST') {
      return ['Bafoussam', 'Bamenda'].includes(city.name);
    }
    if (activeRegionTab === 'SUD_COTIER') {
      return ['Kribi', 'Limbe'].includes(city.name);
    }
    if (activeRegionTab === 'GRAND_NORD') {
      return ['Garoua'].includes(city.name);
    }
    return true;
  });

  return (
    <div className={`relative ${className}`} ref={dropdownRef}>
      {/* Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-label="Sélectionner une ville du Cameroun"
        className={`w-full flex items-center justify-between gap-2 text-left transition-all cursor-pointer ${
          variant === 'hero'
            ? 'h-full py-2.5 px-3 bg-transparent text-slate-900 font-medium text-xs sm:text-sm'
            : variant === 'filter'
            ? 'px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl hover:border-[#005C3E] text-slate-900 text-xs sm:text-sm font-medium'
            : 'px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-semibold'
        }`}
      >
        <div className="flex items-center gap-2 truncate">
          <div className="w-6 h-6 rounded-md bg-amber-500/10 text-[#E5A910] flex items-center justify-center shrink-0">
            <MapPin className="w-3.5 h-3.5 text-[#E5A910]" />
          </div>
          <div className="truncate">
            {value ? (
              <span className="text-slate-900 font-bold text-xs sm:text-sm flex items-center gap-1.5 truncate">
                <span>{value}</span>
                <span className="text-[10px] text-emerald-700 bg-emerald-50 px-1.5 py-0.2 rounded-full font-semibold border border-emerald-200/60 hidden sm:inline">
                  {CITY_REGIONS[value] || 'Cameroun'}
                </span>
              </span>
            ) : (
              <span className="text-slate-700 font-semibold text-xs sm:text-sm">
                Toutes les villes
              </span>
            )}
          </div>
        </div>

        <ChevronDown className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-200 ${isOpen ? 'rotate-180 text-[#005C3E]' : ''}`} />
      </button>

      {/* Custom Designed Dropdown Popover / Modal */}
      {isOpen && popoverPosition && createPortal(
        <div
          ref={popoverRef}
          role="dialog"
          aria-label="Choisir une ville"
          style={{ position: 'fixed', top: popoverPosition.top, left: popoverPosition.left, width: popoverPosition.width, maxHeight: popoverPosition.maxHeight }}
          className="bg-white rounded-2xl shadow-2xl border border-slate-200 z-[1000] overflow-hidden text-slate-800 flex flex-col animate-in fade-in-50 zoom-in-95 duration-150"
        >
          {/* Header with Cameroon branding */}
          <div className="bg-gradient-to-r from-[#023523] via-[#005C3E] to-[#01412B] p-3.5 text-white">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#E5A910] animate-pulse"></span>
                <div>
                  <h4 className="text-xs font-extrabold tracking-wide uppercase">Villes du Cameroun (+237)</h4>
                  <p className="text-[10px] text-emerald-200">Choisissez une ville ou explorez tout le pays</p>
                </div>
              </div>

              {value ? (
                <button
                  type="button"
                  onClick={() => handleSelectCity('')}
                  className="text-[11px] bg-white/10 hover:bg-white/20 text-white px-2 py-0.5 rounded-lg font-semibold flex items-center gap-1 transition-colors"
                >
                  <X className="w-3 h-3" />
                  Effacer
                </button>
              ) : (
                <span className="text-[10px] bg-white/10 text-emerald-200 px-2 py-0.5 rounded-full font-bold">
                  10 Régions
                </span>
              )}
            </div>

            {/* Quick Search inside city selector */}
            <div className="mt-2.5 relative">
              <Search className="w-3.5 h-3.5 text-emerald-300 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchFilter}
                onChange={(e) => setSearchFilter(e.target.value)}
                placeholder="Filtrer une ville (Douala, Yaoundé, Bafoussam...)"
                className="w-full bg-white/15 hover:bg-white/20 focus:bg-white text-white focus:text-slate-900 placeholder:text-emerald-200/70 focus:placeholder:text-slate-400 text-xs pl-8 pr-3 py-1.5 rounded-xl border border-white/20 focus:outline-none transition-all"
                autoFocus
              />
              {searchFilter && (
                <button
                  type="button"
                  onClick={() => setSearchFilter('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-white/70 hover:text-white"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
          </div>

          {/* Region Tabs */}
          <div className="flex overflow-x-auto gap-1 p-2 bg-slate-50 border-b border-slate-200 text-[10px] font-bold scrollbar-none">
            {[
              { id: 'TOUS', label: 'Toutes' },
              { id: 'LITTORAL_CENTRE', label: 'Douala & Yaoundé' },
              { id: 'OUEST_NORD_OUEST', label: 'Ouest' },
              { id: 'SUD_COTIER', label: 'Sud & Côtes' },
              { id: 'GRAND_NORD', label: 'Grand-Nord' }
            ].map(tab => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveRegionTab(tab.id)}
                className={`px-2.5 py-1 rounded-lg shrink-0 transition-colors ${
                  activeRegionTab === tab.id
                    ? 'bg-[#005C3E] text-white shadow-xs'
                    : 'bg-white text-slate-600 hover:bg-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto p-2.5 space-y-1.5">
            {/* Option nationale */}
            {(!searchFilter || 'toutes les villes tout le cameroun'.includes(searchFilter.toLowerCase())) && (
              <button
                type="button"
                onClick={() => handleSelectCity('')}
                className={`w-full text-left p-3 rounded-2xl transition-all flex items-center justify-between border ${
                  !value
                    ? 'bg-gradient-to-r from-emerald-50 to-emerald-100/50 border-[#005C3E] shadow-xs'
                    : 'bg-slate-50 hover:bg-emerald-50/60 border-slate-200 hover:border-emerald-200'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center font-black text-sm shrink-0 shadow-xs ${
                    !value ? 'bg-[#005C3E] text-white' : 'bg-white text-emerald-800 border border-slate-200'
                  }`}>
                    <Globe className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <p className="text-xs font-black text-slate-900">
                        Tout le Cameroun (Toutes les villes)
                      </p>
                      <span className="text-[9px] bg-[#E5A910] text-slate-950 font-extrabold px-1.5 py-0.2 rounded-full">
                        National
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Consulter l'ensemble des {professionals.length} professionnels dans toutes les régions
                    </p>
                  </div>
                </div>

                {!value && (
                  <span className="w-6 h-6 rounded-full bg-[#005C3E] text-white flex items-center justify-center shrink-0">
                    <Check className="w-3.5 h-3.5" />
                  </span>
                )}
              </button>
            )}

            {/* List of individual Cameroon Cities */}
            <div className="pt-1 space-y-1">
              {filteredCities.map((city) => {
                const isSelected = value.toLowerCase() === city.name.toLowerCase();
                const count = getProCountForCity(city.name);
                const region = CITY_REGIONS[city.name] || 'Cameroun';

                return (
                  <button
                    key={city.name}
                    type="button"
                    onClick={() => handleSelectCity(city.name)}
                    className={`w-full text-left p-2.5 rounded-xl transition-all flex items-start justify-between group border ${
                      isSelected
                        ? 'bg-emerald-50/90 border-[#005C3E] text-[#005C3E] shadow-xs'
                        : 'bg-white hover:bg-slate-50 border-slate-100 hover:border-slate-200 text-slate-800'
                    }`}
                  >
                    <div className="flex items-start gap-2.5">
                      <div className={`w-8 h-8 rounded-xl flex items-center justify-center font-bold text-xs shrink-0 transition-colors ${
                        isSelected 
                          ? 'bg-[#005C3E] text-white shadow-xs' 
                          : 'bg-slate-100 text-slate-600 group-hover:bg-[#E5A910]/20 group-hover:text-amber-900'
                      }`}>
                        <MapPin className="w-4 h-4" />
                      </div>

                      <div>
                        <div className="flex items-center gap-2">
                          <p className="text-xs font-extrabold text-slate-900 group-hover:text-[#005C3E]">
                            {city.name}
                          </p>
                          <span className="text-[10px] text-slate-500 bg-slate-100 px-1.5 py-0.2 rounded font-medium">
                            Région {region}
                          </span>
                          {count > 0 && (
                            <span className="text-[10px] bg-emerald-100 text-[#005C3E] px-1.5 py-0.2 rounded-full font-bold">
                              {count} pro{count > 1 ? 's' : ''}
                            </span>
                          )}
                        </div>

                        {/* Neighborhoods tags */}
                        <div className="flex flex-wrap gap-1 mt-1">
                          {city.neighborhoods.slice(0, 4).map(nh => (
                            <span key={nh} className="text-[9px] bg-slate-50 text-slate-500 px-1.5 py-0.2 rounded border border-slate-200/60">
                              {nh}
                            </span>
                          ))}
                          {city.neighborhoods.length > 4 && (
                            <span className="text-[9px] text-slate-400">+{city.neighborhoods.length - 4}</span>
                          )}
                        </div>
                      </div>
                    </div>

                    {isSelected && (
                      <span className="p-1 rounded-full bg-[#005C3E] text-white shrink-0 mt-1">
                        <Check className="w-3.5 h-3.5" />
                      </span>
                    )}
                  </button>
                );
              })}

              {filteredCities.length === 0 && (
                <div className="text-center py-6 text-slate-400 text-xs">
                  <p>Aucune ville trouvée pour "{searchFilter}"</p>
                  <button
                    type="button"
                    onClick={() => setSearchFilter('')}
                    className="mt-2 text-[#005C3E] font-bold text-[11px] underline"
                  >
                    Réinitialiser la recherche
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Footer with note */}
          <div className="bg-slate-50 p-2.5 px-3 text-center border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
            <span>Plateforme nationale PAGE_237 (+237)</span>
            <span className="font-semibold text-emerald-800">100% Vérifié</span>
          </div>
        </div>, document.body
      )}
    </div>
  );
};
