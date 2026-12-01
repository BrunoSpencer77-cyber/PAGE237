import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import { CAMEROON_CITIES } from '../../data/initialData';
import { Professional, ServiceItem } from '../../types';
import { rankProfessionalsWithPython } from '../../services/pythonApi';
import { CitySelectDropdown } from '../common/CitySelectDropdown';
import { CategorySelectDropdown } from '../common/CategorySelectDropdown';
import { CustomSelectDropdown, DropdownOption } from '../common/CustomSelectDropdown';
import { MetalBadge } from '../common/MetalBadge';
import { PhotoGallery, PhotoZoom } from '../common/PhotoGallery';
import { 
  Search, MapPin, Filter, ShieldCheck, Star, Phone, 
  MessageSquare, SlidersHorizontal, RotateCcw, Heart,
  LayoutGrid, List, CheckCircle2, ChevronRight, Sparkles, Compass,
  Video, Play, X, Layers, Bed, Utensils, Award, Clock
} from 'lucide-react';

const normalizeSearchText = (value: string) => value.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

interface ExploreViewProps {
  onSelectPro: (proId: string) => void;
  onOpenBookingModal: (pro: Professional, service?: ServiceItem) => void;
  onOpenChat: (pro: Professional) => void;
}

export const ExploreView: React.FC<ExploreViewProps> = ({ onSelectPro, onOpenBookingModal, onOpenChat }) => {
  const {
    professionals, categories, searchQuery, setSearchQuery,
    selectedCity, setSelectedCity, selectedCategory, setSelectedCategory,
    selectedNeighborhood, setSelectedNeighborhood,
    verifiedOnly, setVerifiedOnly, sortBy, setSortBy,
    favorites, toggleFavorite, isPostFavorite, togglePostFavorite, logInteraction, openLocationModal
  } = useApp();

  const [filteredPros, setFilteredPros] = useState<Professional[]>(professionals);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [activeExploreTab, setActiveExploreTab] = useState<'offers' | 'pros' | 'reels'>('offers');
  const [isRanking, setIsRanking] = useState(false);

  const prosWithVideos = useMemo(() => {
    return filteredPros.filter(p => !!p.videoUrl);
  }, [filteredPros]);
  
  // Video Player Modal State
  const [activeVideoPro, setActiveVideoPro] = useState<Professional | null>(null);
  const autoSwitchedSearch = useRef('');

  // Available neighborhoods for current selected city
  const currentCityData = CAMEROON_CITIES.find(c => c.name === selectedCity);

  useEffect(() => {
    let cancel = false;

    async function applyFiltersAndRank() {
      setIsRanking(true);

      // Basic client pre-filtering (exclude deactivated/suspended companies)
      let list = professionals.filter(pro => {
        if (pro.isActive === false) return false;
        if (verifiedOnly && !pro.isVerified) return false;
        if (selectedNeighborhood && pro.neighborhood !== selectedNeighborhood) return false;
        return true;
      });

      // Pass through Python search engine for relevance and ranking (including 10 000, 5 000, 3 000 FCFA priority)
      const ranked = await rankProfessionalsWithPython({
        query: searchQuery,
        city: selectedCity,
        category: selectedCategory,
        professionals: list,
        sortBy
      });

      if (!cancel) {
        setFilteredPros(ranked);
        setIsRanking(false);
      }
    }

    applyFiltersAndRank();

    return () => { cancel = true; };
  }, [searchQuery, selectedCity, selectedCategory, selectedNeighborhood, verifiedOnly, sortBy, professionals]);

  useEffect(() => {
    const query = normalizeSearchText(searchQuery);
    if (!query) {
      autoSwitchedSearch.current = '';
      return;
    }
    if (autoSwitchedSearch.current === query) return;
    const terms = query.split(' ').filter(Boolean);
    const matchesShopName = filteredPros.some(pro => {
      const name = normalizeSearchText(pro.name);
      return name.includes(query) || (terms.length > 1 && terms.every(term => name.includes(term)));
    });
    if (matchesShopName) {
      setActiveExploreTab('pros');
      autoSwitchedSearch.current = query;
      return;
    }
    const matchesOfferName = filteredPros.some(pro => (pro.services || []).some(service => {
      const title = normalizeSearchText(service.title);
      return title.includes(query) || (terms.length > 1 && terms.every(term => title.includes(term)));
    }));
    if (matchesOfferName) {
      setActiveExploreTab('offers');
      autoSwitchedSearch.current = query;
    }
  }, [searchQuery, filteredPros]);

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedCity('');
    setSelectedCategory('');
    setSelectedNeighborhood('');
    setVerifiedOnly(false);
    setSortBy('relevance');
  };

  const handlePhoneClick = (e: React.MouseEvent, pro: Professional) => {
    e.stopPropagation();
    logInteraction(pro.id, 'phone_click');
    window.open(`tel:${pro.phone}`, '_blank');
  };

  const handleWhatsAppClick = (e: React.MouseEvent, pro: Professional) => {
    e.stopPropagation();
    logInteraction(pro.id, 'whatsapp_click');
    const cleanNumber = pro.phone.replace(/\D/g, '');
    window.open(`https://wa.me/${cleanNumber}?text=Bonjour%2C%20je%20vous%20contacte%20depuis%20PAGE_237`, '_blank');
  };

  // Compile all individual multi-photo offers across current filtered professionals
  const allFilteredOffers = filteredPros.flatMap(pro => 
    (pro.services || []).map(service => ({
      ...service,
      pro
    }))
  );

  return (
    <div className="bg-slate-50 min-h-screen py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb & Header */}
        <div className="mb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs text-slate-500 font-medium">
              <span>Accueil</span>
              <ChevronRight className="w-3.5 h-3.5" />
              <span className="text-[#005C3E] font-bold">Explorer les professionnels & offres</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-2">
              Annuaire & Catalogue des Offres au Cameroun
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Explorez les établissements vérifiés par PAGE_237 ainsi que leurs prestations, chambres d'hôtel et menus avec multi-photos.
            </p>
          </div>

          {/* Tab Selector: Offers vs Pros */}
          <div className="flex items-center bg-white p-1 rounded-2xl border border-slate-200/90 shadow-xs self-start md:self-auto">
            <button
              onClick={() => setActiveExploreTab('offers')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                activeExploreTab === 'offers' 
                  ? 'bg-[#005C3E] text-white shadow-sm' 
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-[#E5A910]" />
              <span>Propositions & Offres ({allFilteredOffers.length})</span>
            </button>

            <button
              onClick={() => setActiveExploreTab('pros')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                activeExploreTab === 'pros' 
                  ? 'bg-[#005C3E] text-white shadow-sm' 
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <span>Établissements ({filteredPros.length})</span>
            </button>
          </div>
        </div>

        {/* Selected Category Highlight Banner if active */}
        {selectedCategory && (
          <div className="mb-6 bg-gradient-to-r from-[#005C3E] to-[#086F4B] text-white p-4 sm:p-5 rounded-2xl shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-white/10 backdrop-blur-md flex items-center justify-center text-white shrink-0">
                <Layers className="w-6 h-6 text-[#E5A910]" />
              </div>
              <div>
                <span className="text-xs uppercase font-extrabold tracking-wider text-emerald-200">Catégorie sélectionnée</span>
                <h2 className="text-lg sm:text-xl font-black text-white">{selectedCategory}</h2>
                <p className="text-xs text-emerald-100">
                  Découvrez les offres détaillées proposées par les établissements de ce secteur au Cameroun.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setActiveExploreTab(activeExploreTab === 'pros' ? 'offers' : 'pros')}
                className="px-3.5 py-1.5 rounded-xl bg-white/20 hover:bg-white/30 text-white text-xs font-bold backdrop-blur-md transition-colors"
              >
                {activeExploreTab === 'pros' ? 'Voir toutes les offres de cette catégorie' : 'Voir les établissements'}
              </button>
              <button
                onClick={() => setSelectedCategory('')}
                className="p-1.5 rounded-xl bg-black/20 hover:bg-black/30 text-white transition-colors"
                title="Désélectionner la catégorie"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Filter bar card */}
        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/90 shadow-sm mb-8 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            {/* Text Search */}
            <div className="flex items-center gap-2.5 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus-within:border-[#005C3E] focus-within:bg-white transition-colors">
              <Search className="w-4 h-4 text-slate-400 shrink-0" />
              <input
                type="text"
                placeholder="Nom d’une boutique, produit ou service…"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-transparent text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
              />
            </div>

            {/* City Selector */}
            <div className="flex items-center rounded-xl bg-slate-50 border border-slate-200 focus-within:border-[#005C3E] focus-within:bg-white transition-colors">
              <CitySelectDropdown
                value={selectedCity}
                onChange={(city) => {
                  setSelectedCity(city);
                  setSelectedNeighborhood('');
                }}
                variant="filter"
                className="w-full"
              />
            </div>

            {/* Category Selector */}
            <div className="flex items-center rounded-xl bg-slate-50 border border-slate-200 focus-within:border-[#005C3E] focus-within:bg-white transition-colors">
              <CategorySelectDropdown
                value={selectedCategory}
                onChange={(cat) => setSelectedCategory(cat)}
                variant="filter"
                className="w-full"
              />
            </div>

            {/* Sort Options with CustomSelectDropdown */}
            <div className="w-full">
              <CustomSelectDropdown
                value={sortBy}
                onChange={(val) => setSortBy(val as any)}
                icon={SlidersHorizontal}
                options={[
                  { 
                    value: 'relevance', 
                    label: 'Trier : Pertinence',
                    subLabel: 'Les noms et offres qui correspondent d’abord',
                    badge: 'Recommandé', 
                    badgeColor: 'bg-emerald-100 text-[#005C3E]' 
                  },
                  { 
                    value: 'rating', 
                    label: 'Trier : Meilleures notes', 
                    subLabel: 'Classement par étoiles et avis clients vérifiés' 
                  },
                  { 
                    value: 'alphabetical', 
                    label: 'Trier : Ordre alphabétique', 
                    subLabel: 'Tri nominal de A à Z' 
                  }
                ]}
                className="w-full"
              />
            </div>
          </div>

          {/* Secondary filter pills & Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100">
            <div className="flex flex-wrap items-center gap-3">
              {/* Verified Only Toggle */}
              <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={verifiedOnly}
                  onChange={(e) => setVerifiedOnly(e.target.checked)}
                  className="rounded text-[#005C3E] focus:ring-[#005C3E] w-4 h-4"
                />
                <span className="flex items-center gap-1 text-emerald-800">
                  <ShieldCheck className="w-4 h-4 text-[#005C3E]" />
                  Vendeurs vérifiés uniquement
                </span>
              </label>

              {/* Neighborhood select if city selected */}
              {currentCityData && currentCityData.neighborhoods.length > 0 && (
                <div className="w-56">
                  <CustomSelectDropdown
                    value={selectedNeighborhood}
                    onChange={(n) => setSelectedNeighborhood(n)}
                    placeholder={`Tous les quartiers de ${selectedCity}`}
                    icon={MapPin}
                    size="sm"
                    searchable={currentCityData.neighborhoods.length > 5}
                    options={[
                      { value: '', label: `Tous les quartiers (${selectedCity})` },
                      ...currentCityData.neighborhoods.map((n) => ({
                        value: n,
                        label: n
                      }))
                    ]}
                  />
                </div>
              )}
            </div>

            <div className="flex items-center gap-2">
              {(searchQuery || selectedCity || selectedCategory || selectedNeighborhood || verifiedOnly) && (
                <button
                  onClick={handleResetFilters}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-red-600 transition-colors px-2 py-1"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Réinitialiser
                </button>
              )}

              {/* View mode toggle */}
              {activeExploreTab === 'pros' && (
                <div className="hidden sm:flex items-center bg-slate-100 p-0.5 rounded-lg border border-slate-200">
                  <button
                    onClick={() => setViewMode('grid')}
                    className={`p-1.5 rounded-md ${viewMode === 'grid' ? 'bg-white shadow-xs text-[#005C3E]' : 'text-slate-400 hover:text-slate-700'}`}
                    title="Vue Grille"
                  >
                    <LayoutGrid className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setViewMode('list')}
                    className={`p-1.5 rounded-md ${viewMode === 'list' ? 'bg-white shadow-xs text-[#005C3E]' : 'text-slate-400 hover:text-slate-700'}`}
                    title="Vue Liste"
                  >
                    <List className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* =========================================================================
            TAB 1: ÉTABLISSEMENTS & PRESTATAIRES
            ========================================================================= */}
        {activeExploreTab === 'pros' && (
          filteredPros.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center max-w-lg mx-auto shadow-sm my-12">
              <div className="w-16 h-16 rounded-full bg-emerald-50 text-[#005C3E] mx-auto flex items-center justify-center mb-4">
                <Search className="w-8 h-8 text-[#005C3E]" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">
                Aucun professionnel ne correspond à votre recherche
              </h3>
              <p className="text-xs text-slate-500 mb-6 leading-relaxed">
                Essayez de vérifier l'orthographe, d'élargir la ville ou de décocher le filtre « Badge vérifié uniquement ».
              </p>
              <button
                onClick={handleResetFilters}
                className="px-5 py-2.5 bg-[#005C3E] text-white rounded-xl text-xs font-bold hover:bg-[#086F4B] transition-colors"
              >
                Réinitialiser tous les filtres
              </button>
            </div>
          ) : viewMode === 'grid' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredPros.map((pro) => {
                const isFav = favorites.includes(pro.id);
                const hasVideo = !!pro.videoUrl;
                const isElite = pro.planTier === 'plan_10000' || pro.planTier === 'pro_annual';
                const isBusiness = pro.planTier === 'plan_5000' || pro.planTier === 'pro_quarterly';

                return (
                  <div
                    key={pro.id}
                    onClick={() => onSelectPro(pro.id)}
                    className="group bg-white rounded-2xl border border-slate-200/90 hover:border-[#005C3E] hover:shadow-xl transition-all duration-300 overflow-hidden cursor-pointer flex flex-col justify-between relative"
                  >
                    <div>
                      {/* Cover & Badges */}
                      <div className="relative h-48 w-full bg-slate-100 overflow-hidden">
                        <PhotoZoom
                          src={pro.coverUrl || '/media-placeholder.svg'}
                          alt={`Photo de couverture de ${pro.name}`}
                          className="absolute inset-0 h-full w-full"
                          imageClassName="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                        />
                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/20"></div>

                        {/* Category badge */}
                        <span className="absolute top-3 left-3 bg-white/95 backdrop-blur-md px-2.5 py-1 rounded-md text-[11px] font-bold text-slate-800 shadow-sm">
                          {pro.category}
                        </span>

                        {/* Favorite button */}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleFavorite(pro.id);
                          }}
                          className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/90 backdrop-blur-md flex items-center justify-center text-slate-600 hover:text-red-500 transition-colors shadow-sm"
                        >
                          <Heart className={`w-4 h-4 ${isFav ? 'fill-red-500 text-red-500' : ''}`} />
                        </button>

                        {/* Pro Logo thumbnail - Click opens full company showcase */}
                        <div 
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectPro(pro.id);
                          }}
                          className="absolute -bottom-4 left-4 w-12 h-12 rounded-xl bg-white p-1 shadow-md border border-slate-100 overflow-hidden cursor-pointer hover:scale-105 transition-transform"
                          title={`Voir la vitrine complète de ${pro.name}`}
                        >
                          <PhotoZoom src={pro.logoUrl || pro.coverUrl || '/media-placeholder.svg'} alt={`Photo de profil de ${pro.name}`} className="h-full w-full rounded-lg" imageClassName="h-full w-full rounded-lg object-cover" />
                        </div>
                      </div>

                      <div className="pt-6 p-5">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-extrabold text-slate-900 text-base group-hover:text-[#005C3E] transition-colors leading-snug">
                            {pro.name}
                          </h3>
                          <div className="flex items-center gap-1.5 flex-wrap shrink-0">
                            {pro.isVerified && (
                              <div className="flex items-center gap-1 text-[10px] font-black text-blue-700 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded-full shrink-0 shadow-2xs">
                                <ShieldCheck className="w-3 h-3 text-blue-600 fill-blue-100" />
                                <span>Vérifié</span>
                              </div>
                            )}
                            <MetalBadge tier={pro.badgeMetal || pro.planTier} size="xs" />
                          </div>
                        </div>

                        {/* City & location */}
                        <div className="flex items-center justify-between gap-2 mt-2">
                          <div className="flex items-center gap-1.5 text-xs text-slate-500 font-medium truncate">
                            <MapPin className="w-3.5 h-3.5 text-[#E5A910] shrink-0" />
                            <span className="truncate">{pro.city} — {pro.neighborhood}</span>
                          </div>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              openLocationModal(pro);
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-[#005C3E] hover:bg-emerald-100 text-[10px] font-bold border border-emerald-200 transition-colors shrink-0"
                            title="Voir la localisation géographique sur la carte Google Map"
                          >
                            <Compass className="w-3 h-3 text-[#005C3E]" />
                            Carte
                          </button>
                        </div>

                        <p className="text-xs text-slate-600 mt-2.5 line-clamp-2 leading-relaxed">
                          {pro.description}
                        </p>

                        {/* Clean link to full showcase */}
                        <div className="mt-3.5 pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs">
                          <span className="text-[#005C3E] font-bold hover:underline flex items-center gap-1">
                            Voir toute la vitrine & offres →
                          </span>
                          <span className="text-[11px] text-slate-400 font-medium">
                            {pro.services?.length || 0} prestation{(pro.services?.length || 0) > 1 ? 's' : ''}
                          </span>
                        </div>

                        <div className="flex items-center justify-between mt-3 text-xs">
                          <div className="flex items-center text-amber-500">
                            <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                            <span className="ml-1 font-bold text-slate-900">{pro.rating}</span>
                            <span className="text-slate-400 ml-1">({pro.reviewCount} avis)</span>
                          </div>

                          {/* Tracked clicks indicator */}
                          <div className="text-[10px] text-slate-400 font-medium">
                            {pro.phoneClicksCount || 0} appel{(pro.phoneClicksCount || 0) > 1 ? 's' : ''}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="p-4 pt-0 grid grid-cols-3 gap-2">
                      <button
                        onClick={(e) => { e.stopPropagation(); onOpenChat(pro); }}
                        className="py-2 px-2 rounded-lg text-xs font-bold text-white bg-[#155b40] hover:bg-[#104b34] transition-colors flex items-center justify-center gap-1"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        Message
                      </button>
                      <button
                        onClick={(e) => handleWhatsAppClick(e, pro)}
                        className="py-2 px-2 rounded-lg text-xs font-semibold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 transition-colors flex items-center justify-center gap-1"
                      >
                        <MessageSquare className="w-3.5 h-3.5 text-emerald-600" />
                        WhatsApp
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpenBookingModal(pro);
                        }}
                        className="py-2 px-2 rounded-lg text-xs font-semibold text-[#155b40] bg-[#eff5ef] hover:bg-[#e5efe6] transition-colors flex items-center justify-center gap-1 shadow-sm"
                      >
                        Réserver
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            /* List View */
            <div className="space-y-4">
              {filteredPros.map((pro) => (
                <div
                  key={pro.id}
                  onClick={() => onSelectPro(pro.id)}
                  className="group bg-white rounded-2xl border border-slate-200/90 hover:border-[#005C3E] hover:shadow-md transition-all p-5 flex flex-col md:flex-row gap-5 cursor-pointer items-start md:items-center justify-between"
                >
                  <div className="flex items-start gap-4 flex-1">
                    <div 
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectPro(pro.id);
                      }}
                      className="w-20 h-20 rounded-xl bg-slate-100 overflow-hidden shrink-0 border border-slate-200 relative cursor-pointer hover:scale-105 transition-transform"
                      title={`Voir la vitrine complète de ${pro.name}`}
                    >
                      <PhotoZoom src={pro.logoUrl || pro.coverUrl || '/media-placeholder.svg'} alt={`Photo de profil de ${pro.name}`} className="h-full w-full" imageClassName="h-full w-full object-cover" />
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-extrabold text-slate-900 text-base group-hover:text-[#005C3E] transition-colors">
                          {pro.name}
                        </h3>
                        {pro.isVerified && (
                          <span className="flex items-center gap-1 text-[11px] font-bold text-[#005C3E] bg-[#005C3E]/10 px-2 py-0.5 rounded-full">
                            <ShieldCheck className="w-3.5 h-3.5 text-[#005C3E]" />
                            Vérifié
                          </span>
                        )}
                        <span className="text-[11px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded font-medium">
                          {pro.category}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2.5 text-xs text-slate-500 mt-1.5 font-medium">
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-[#E5A910]" />
                          {pro.city} ({pro.neighborhood})
                        </span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            openLocationModal(pro);
                          }}
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-[#005C3E] hover:bg-emerald-100 text-[10px] font-bold border border-emerald-200 transition-colors"
                          title="Voir la localisation sur la carte Google Map"
                        >
                          <Compass className="w-3 h-3 text-[#005C3E]" />
                          Carte
                        </button>
                        <span>•</span>
                        <span className="flex items-center gap-1 text-amber-500 font-bold">
                          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                          {pro.rating} ({pro.reviewCount} avis)
                        </span>
                        <span>•</span>
                        <span className="text-[11px] text-slate-500">
                          {pro.services?.length || 0} prestations
                        </span>
                      </div>

                      <p className="text-xs text-slate-600 mt-2 line-clamp-1 max-w-2xl">
                        {pro.description}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 w-full md:w-auto self-end md:self-center shrink-0">
                    <button
                      onClick={(e) => { e.stopPropagation(); onOpenChat(pro); }}
                      className="flex-1 md:flex-initial py-2 px-3 rounded-xl text-xs font-bold text-white bg-[#155b40] hover:bg-[#104b34] transition-colors flex items-center justify-center gap-1.5"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      Message
                    </button>
                    <button
                      onClick={(e) => handleWhatsAppClick(e, pro)}
                      className="flex-1 md:flex-initial py-2 px-3 rounded-xl text-xs font-semibold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 transition-colors flex items-center justify-center gap-1.5"
                    >
                      <MessageSquare className="w-3.5 h-3.5 text-emerald-600" />
                      WhatsApp
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenBookingModal(pro);
                      }}
                      className="flex-1 md:flex-initial py-2 px-4 rounded-xl text-xs font-bold text-white bg-[#005C3E] hover:bg-[#086F4B] transition-colors flex items-center justify-center gap-1.5 shadow-sm"
                    >
                      Réserver
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )
        )}

        {/* =========================================================================
            TAB 2: CATALOGUE DES OFFRES & PRESTATIONS MULTI-PHOTOS
            (Exemple: Hôtels chambre + douche dans un bloc, Restaurants Ndolè + accompagnements)
            ========================================================================= */}
        {activeExploreTab === 'offers' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  Offres & Prestations organisées ({allFilteredOffers.length})
                </h3>
                <p className="text-xs text-slate-500">
                  Chaque bloc présente les photos complètes de la prestation (ex: chambre & douche privative pour les hôtels).
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
              {allFilteredOffers.map((offer) => {
                const photos = (offer.images && offer.images.length > 0 ? offer.images : [offer.featuredImage || offer.pro.coverUrl || 'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=800&fit=crop&q=80']).slice(0, 5);
                const isOfferLiked = isPostFavorite(offer.id);

                return (
                  <div
                    key={`${offer.pro.id}-${offer.id}`}
                    onClick={() => onSelectPro(offer.pro.id)}
                    className="group bg-white rounded-3xl border border-slate-200/90 hover:border-[#005C3E] hover:shadow-xl transition-all duration-300 overflow-hidden flex flex-col justify-between cursor-pointer"
                  >
                    <div>
                      {/* MULTI-PHOTO BLOCK: Photo 1 (Chambre/Plat) + Photo 2 (Douche/Accompagnement) in a single block */}
                      <div className="relative p-2 bg-slate-100">
                        {/* Independent Post Like Button */}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            togglePostFavorite(offer.id);
                          }}
                          className="absolute top-4 right-4 z-20 w-9 h-9 rounded-full bg-white/90 backdrop-blur-md flex items-center justify-center text-slate-600 hover:text-red-500 transition-colors shadow-md hover:scale-105 active:scale-95"
                          title="Aimer cette proposition individuellement"
                        >
                          <Heart className={`w-4 h-4 transition-colors ${isOfferLiked ? 'fill-red-500 text-red-500' : 'text-slate-700'}`} />
                        </button>

                        <PhotoGallery images={photos} alt={offer.title} className="h-44 w-full rounded-2xl" />
                      </div>

                      {/* Offer details & Pro info */}
                      <div className="p-5 space-y-3">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <span className="text-[10px] font-bold uppercase tracking-wider text-[#005C3E] bg-emerald-50 px-2 py-0.5 rounded-md inline-block">
                              {offer.pro.category}
                            </span>
                            <h3 className="font-extrabold text-slate-900 text-base mt-1 leading-snug">
                              {offer.title}
                            </h3>
                          </div>

                          <div className="text-right shrink-0">
                            <span className="text-lg font-black text-[#005C3E]">
                              {offer.priceXAF.toLocaleString('fr-FR')} FCFA
                            </span>
                            {offer.capacity && (
                              <p className="text-[10px] text-slate-500 font-bold">{offer.capacity}</p>
                            )}
                          </div>
                        </div>

                        {/* Provider line - Click opens company profile */}
                        <div 
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectPro(offer.pro.id);
                          }}
                          className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100 hover:border-emerald-300 hover:bg-emerald-50/30 transition-colors cursor-pointer group/proline"
                        >
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-lg overflow-hidden bg-white shrink-0 border border-slate-200 group-hover/proline:scale-105 transition-transform">
                              <PhotoZoom src={offer.pro.logoUrl || offer.pro.coverUrl || '/media-placeholder.svg'} alt={`Photo de profil de ${offer.pro.name}`} className="h-full w-full" imageClassName="h-full w-full object-cover" />
                            </div>
                            <div>
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="font-bold text-xs text-slate-900 group-hover/proline:text-[#005C3E] transition-colors">{offer.pro.name}</span>
                                {offer.pro.isVerified && (
                                  <span className="inline-flex items-center gap-1 text-[10px] font-black text-blue-700 bg-blue-50 border border-blue-200 px-1.5 py-0.5 rounded-md shadow-2xs">
                                    <ShieldCheck className="w-3 h-3 text-blue-600 fill-blue-100" />
                                    Vérifié
                                  </span>
                                )}
                                <MetalBadge tier={offer.pro.badgeMetal || offer.pro.planTier} size="xs" />
                              </div>
                              <span className="text-[10px] text-slate-500">{offer.pro.city} — {offer.pro.neighborhood}</span>
                            </div>
                          </div>

                          <span className="text-[11px] font-bold text-[#005C3E] group-hover/proline:underline">Voir profil →</span>
                        </div>

                        <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                          {offer.description}
                        </p>

                        {/* Detailed bullet tags */}
                        {offer.offerDetails && offer.offerDetails.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {offer.offerDetails.map((detail, dIdx) => (
                              <span key={dIdx} className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[10px] font-medium flex items-center gap-1">
                                <CheckCircle2 className="w-3 h-3 text-[#005C3E]" />
                                {detail}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Action Bar */}
                    <div className="p-4 pt-0 border-t border-slate-100 grid grid-cols-4 gap-2">
                      <button
                        type="button"
                        onClick={() => openLocationModal(offer.pro, offer.title)}
                        className="py-2.5 px-2 rounded-xl text-xs font-bold text-slate-700 bg-slate-100 hover:bg-emerald-50 hover:text-[#005C3E] transition-colors flex items-center justify-center gap-1"
                      >
                        <Compass className="w-3.5 h-3.5 text-[#005C3E]" />
                        <span className="hidden sm:inline">Carte GPS</span>
                      </button>

                      <button
                        type="button"
                        onClick={(e) => { e.stopPropagation(); onOpenChat(offer.pro); }}
                        className="py-2.5 px-2 rounded-xl text-xs font-bold text-white bg-[#155b40] hover:bg-[#104b34] transition-colors flex items-center justify-center gap-1"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        <span>Message</span>
                      </button>

                      <button
                        onClick={(e) => handleWhatsAppClick(e, offer.pro)}
                        className="py-2.5 px-2 rounded-xl text-xs font-semibold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 transition-colors flex items-center justify-center gap-1"
                      >
                        <MessageSquare className="w-3.5 h-3.5 text-emerald-600" />
                        <span>WhatsApp</span>
                      </button>

                      <button
                        onClick={() => onOpenBookingModal(offer.pro, offer)}
                        className="py-2.5 px-2 rounded-xl text-xs font-semibold text-[#155b40] bg-[#eff5ef] hover:bg-[#e5efe6] transition-colors flex items-center justify-center gap-1 shadow-sm"
                      >
                        <span>Réserver</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* =========================================================================
            ALIBABA-STYLE AUTHENTIC VENDOR VIDEO MODAL (30s to 90s)
            ========================================================================= */}
        {activeVideoPro && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl max-w-xl w-full overflow-hidden shadow-2xl border border-white/20 animate-in fade-in zoom-in-95 duration-200">
              {/* Modal Header */}
              <div className="p-4 bg-slate-900 text-white flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span className="p-1.5 rounded-lg bg-red-600 text-white">
                    <Video className="w-4 h-4" />
                  </span>
                  <div>
                    <h3 className="font-extrabold text-sm">{activeVideoPro.name}</h3>
                    <p className="text-[10px] text-slate-400">Vidéo de présentation certifiée vendeur ({activeVideoPro.videoDurationSeconds || 45} sec • Norme Alibaba)</p>
                  </div>
                </div>

                <button
                  onClick={() => setActiveVideoPro(null)}
                  className="p-1.5 rounded-full hover:bg-white/10 text-slate-400 hover:text-white transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Video Player */}
              <div className="relative bg-black aspect-video flex items-center justify-center">
                <video 
                  src={activeVideoPro.videoUrl} 
                  controls 
                  autoPlay 
                  className="w-full h-full object-contain"
                />
              </div>

              {/* Video Footer & Actions */}
              <div className="p-5 bg-slate-50 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-100 text-[#005C3E] border border-emerald-200 flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      Vendeur camerounais vérifié
                    </span>
                    <span className="text-slate-500 font-medium">
                      Durée : {activeVideoPro.videoDurationSeconds || 45} secondes
                    </span>
                  </div>

                  <span className="font-bold text-slate-900">
                    {activeVideoPro.city} — {activeVideoPro.neighborhood}
                  </span>
                </div>

                <p className="text-xs text-slate-600 leading-relaxed">
                  {activeVideoPro.videoTitle || 'Présentation en direct des locaux et prestations par le vendeur.'}
                </p>

                <div className="grid grid-cols-2 gap-2 pt-2">
                  <button
                    onClick={(e) => handlePhoneClick(e, activeVideoPro)}
                    className="py-2.5 px-3 rounded-xl text-xs font-bold text-slate-900 bg-white border border-slate-300 hover:bg-slate-100 flex items-center justify-center gap-1.5"
                  >
                    <Phone className="w-3.5 h-3.5 text-[#005C3E]" />
                    Appeler {activeVideoPro.phone}
                  </button>
                  <button
                    onClick={(e) => handleWhatsAppClick(e, activeVideoPro)}
                    className="py-2.5 px-3 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 flex items-center justify-center gap-1.5 shadow-sm"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    Contacter sur WhatsApp
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
