import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Logo } from '../common/Logo';
import { 
  Search, SlidersHorizontal, X, MapPin, ShieldCheck, 
  CheckCircle2, ChevronDown, Check, User 
} from 'lucide-react';
import { UserRole } from '../../types';

interface MobileHeaderProps {
  onOpenAuth: () => void;
  onOpenSearchFilterSheet?: () => void;
}

export const MobileHeader: React.FC<MobileHeaderProps> = ({ onOpenAuth }) => {
  const { 
    currentUser, 
    switchRole,
    searchQuery, 
    setSearchQuery, 
    selectedCity, 
    setSelectedCity,
    selectedNeighborhood,
    setSelectedNeighborhood,
    verifiedOnly,
    setVerifiedOnly,
    setActiveView,
    professionals
  } = useApp();

  const [isFilterSheetOpen, setIsFilterSheetOpen] = useState(false);
  const [roleMenuOpen, setRoleMenuOpen] = useState(false);

  const activeRole: UserRole = currentUser?.role || 'VISITOR';

  const roleDisplay: Record<UserRole, { label: string; badgeBg: string; textColor: string }> = {
    VISITOR: { label: 'Visiteur', badgeBg: 'bg-slate-100 border-slate-300', textColor: 'text-slate-700' },
    CLIENT: { label: 'Client', badgeBg: 'bg-blue-50 border-blue-200', textColor: 'text-blue-700' },
    PROFESSIONAL: { label: 'Administrateur', badgeBg: 'bg-emerald-50 border-emerald-200', textColor: 'text-[#005C3E]' },
    ADMIN: { label: 'Administrateur', badgeBg: 'bg-purple-50 border-purple-200', textColor: 'text-purple-700' },
    MODERATOR: { label: 'Modérateur', badgeBg: 'bg-amber-50 border-amber-200', textColor: 'text-amber-700' },
    SUPER_ADMIN: { label: 'Super Admin', badgeBg: 'bg-amber-100 border-amber-300', textColor: 'text-amber-900 font-extrabold' },
  };

  const currentBadge = roleDisplay[activeRole];

  const cameroonCities = [
    { name: 'Toutes les villes', val: '' },
    { name: 'Douala (Littoral)', val: 'Douala' },
    { name: 'Yaoundé (Centre)', val: 'Yaoundé' },
    { name: 'Bafoussam (Ouest)', val: 'Bafoussam' },
    { name: 'Garoua (Nord)', val: 'Garoua' },
    { name: 'Bamenda (Nord-Ouest)', val: 'Bamenda' },
    { name: 'Kribi (Sud)', val: 'Kribi' },
    { name: 'Limbe (Sud-Ouest)', val: 'Limbe' },
  ];

  const neighborhoodsByCity: Record<string, string[]> = {
    'Douala': ['Akwa', 'Bonanjo', 'Bonapriso', 'Makepe', 'Deido', 'Bassa', 'Logpom', 'Bonamoussadi', 'Yassa'],
    'Yaoundé': ['Bastos', 'Centre-ville', 'Essos', 'Omnisports', 'Mimboman', 'Biyem-Assi', 'Mendong', 'Ngousso'],
    'Bafoussam': ['Djeleng', 'Tamssum', 'Haoussa', 'Kamkop', 'Famla'],
  };

  const activeFilterCount = (selectedCity ? 1 : 0) + (selectedNeighborhood ? 1 : 0) + (verifiedOnly ? 1 : 0);

  return (
    <>
      <header className="sticky top-0 z-30 bg-white/98 backdrop-blur-md border-b border-slate-200 shadow-2xs md:hidden">
        {/* Top bar: Mandatory Active Role Badge & Switcher */}
        <div className="bg-[#03442E] text-slate-100 px-3.5 py-1.5 flex items-center justify-between text-xs">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#E5A910] animate-pulse shrink-0"></span>
            <span className="font-semibold text-emerald-300 text-[11px] truncate">
              PAGE 237 • Cameroun
            </span>
          </div>

          {/* Rôle Actif: simple non-clickable span (no dropdown) */}
          <span 
            className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/10 border border-white/20 text-white font-bold text-[11px] cursor-default select-none"
            title="Rôle Actif actuel sur la plateforme"
          >
            <span className="text-emerald-200 font-normal">Rôle Actif:</span>
            <span className="text-[#E5A910]">
              {!currentUser 
                ? 'Visiteur' 
                : currentUser.email === 'brunospencer77@gmail.com' 
                ? 'Super Admin' 
                : (professionals.some(p => p.userId === currentUser.id) || currentUser.role === 'ADMIN' || currentUser.role === 'PROFESSIONAL')
                ? 'Administrateur'
                : 'Client'}
            </span>
          </span>
        </div>

        {/* Brand row with Logo */}
        <div className="px-3.5 pt-2.5 pb-2 flex items-center justify-between">
          <button
            type="button"
            onClick={() => setActiveView('home')}
            className="flex items-center gap-2 text-left"
          >
            <Logo size="sm" />
          </button>

          {/* Quick Login / Profile CTA */}
          {activeRole === 'VISITOR' ? (
            <button
              type="button"
              onClick={onOpenAuth}
              className="px-3 py-1.5 rounded-full bg-[#005C3E] text-white text-xs font-bold hover:bg-[#004730] transition-colors shadow-xs flex items-center gap-1"
            >
              <User className="w-3.5 h-3.5" />
              <span>Connexion</span>
            </button>
          ) : (
            <div className="flex items-center gap-1.5">
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold border ${currentBadge.badgeBg} ${currentBadge.textColor}`}>
                {currentUser?.displayName?.split(' ')[0] || currentBadge.label}
              </span>
            </div>
          )}
        </div>

        {/* Sticky Alibaba-Style Search Bar */}
        <div className="px-3 pb-2.5 flex items-center gap-2">
          <div className="flex-1 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                if (e.target.value.trim() && window.location.hash !== '#explore') {
                  // Switch to explore if searching
                  setActiveView('explore');
                }
              }}
              placeholder="Que cherchez-vous ? (Téléphone, Voiture...)"
              className="w-full h-11 pl-10 pr-8 bg-slate-100 hover:bg-slate-50 focus:bg-white border border-slate-200 focus:border-[#005C3E] rounded-full text-xs font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none transition-all shadow-inner"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Bottom-Sheet Filter Trigger Button */}
          <button
            type="button"
            onClick={() => setIsFilterSheetOpen(true)}
            className={`min-h-[44px] min-w-[44px] px-3 h-11 rounded-full flex items-center justify-center gap-1 border transition-all text-xs font-bold shrink-0 ${
              activeFilterCount > 0
                ? 'bg-emerald-50 text-[#005C3E] border-emerald-300 shadow-xs'
                : 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200'
            }`}
            title="Filtres par ville et vendeur vérifié"
          >
            <SlidersHorizontal className="w-4 h-4" />
            {activeFilterCount > 0 && (
              <span className="w-4 h-4 rounded-full bg-[#005C3E] text-white text-[10px] flex items-center justify-center font-extrabold">
                {activeFilterCount}
              </span>
            )}
          </button>
        </div>
      </header>

      {/* iOS Bottom-Sheet Filter Drawer */}
      {isFilterSheetOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-xs animate-in fade-in">
          {/* Backdrop click to close */}
          <div 
            className="absolute inset-0" 
            onClick={() => setIsFilterSheetOpen(false)} 
          />

          <div className="relative w-full max-w-lg bg-white rounded-t-3xl shadow-2xl p-5 pb-8 space-y-5 border-t border-slate-200 animate-in slide-in-from-bottom duration-300 max-h-[85vh] overflow-y-auto">
            {/* Grab handle bar for iOS aesthetic */}
            <div className="w-12 h-1.5 bg-slate-300 rounded-full mx-auto" />

            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div>
                <h3 className="font-extrabold text-base text-slate-900">
                  Filtres de recherche
                </h3>
                <p className="text-xs text-slate-500">
                  Trouvez rapidement les vendeurs certifiés au Cameroun
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsFilterSheetOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center hover:bg-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* City Selector */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#005C3E]" />
                <span>Ville</span>
              </label>
              <div className="grid grid-cols-2 gap-2">
                {cameroonCities.map(city => (
                  <button
                    key={city.name}
                    type="button"
                    onClick={() => {
                      setSelectedCity(city.val);
                      setSelectedNeighborhood('');
                    }}
                    className={`min-h-[44px] px-3 py-2 rounded-xl text-xs font-medium border text-left transition-all ${
                      selectedCity === city.val
                        ? 'bg-[#005C3E] text-white border-[#005C3E] font-bold shadow-xs'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {city.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Neighborhoods (if city chosen) */}
            {selectedCity && neighborhoodsByCity[selectedCity] && (
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700">
                  Quartier à {selectedCity}
                </label>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => setSelectedNeighborhood('')}
                    className={`min-h-[38px] px-3 py-1.5 rounded-full text-xs transition-colors ${
                      !selectedNeighborhood
                        ? 'bg-slate-900 text-white font-bold'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    Tous les quartiers
                  </button>
                  {neighborhoodsByCity[selectedCity].map(nh => (
                    <button
                      key={nh}
                      type="button"
                      onClick={() => setSelectedNeighborhood(nh)}
                      className={`min-h-[38px] px-3 py-1.5 rounded-full text-xs transition-colors ${
                        selectedNeighborhood === nh
                          ? 'bg-[#005C3E] text-white font-bold'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {nh}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Verified Sellers Toggle */}
            <div className="p-3.5 rounded-2xl bg-blue-50/70 border border-blue-200/80 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-full bg-blue-600 text-white flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-blue-950">
                    Vendeurs Vérifiés uniquement
                  </h4>
                  <p className="text-[11px] text-blue-800">
                    Entreprises avec CNI validée et agrément officiel
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setVerifiedOnly(!verifiedOnly)}
                className={`w-12 h-6 rounded-full transition-colors relative cursor-pointer ${
                  verifiedOnly ? 'bg-blue-600' : 'bg-slate-300'
                }`}
              >
                <span className={`block w-5 h-5 rounded-full bg-white shadow-xs transition-transform transform ${
                  verifiedOnly ? 'translate-x-6' : 'translate-x-1'
                } mt-0.5`} />
              </button>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  setSelectedCity('');
                  setSelectedNeighborhood('');
                  setVerifiedOnly(false);
                }}
                className="min-h-[48px] flex-1 py-3 px-4 rounded-xl border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-50 transition-colors"
              >
                Réinitialiser
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsFilterSheetOpen(false);
                  setActiveView('explore');
                }}
                className="min-h-[48px] flex-[2] py-3 px-4 rounded-xl bg-[#005C3E] hover:bg-[#004730] text-white text-xs font-bold transition-colors shadow-md flex items-center justify-center gap-2"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Appliquer ({activeFilterCount})</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
