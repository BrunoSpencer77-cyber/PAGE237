import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { 
  Search, ArrowRight, Sparkles, Layers,
  Utensils, HeartPulse, Hammer, Truck, GraduationCap, 
  Laptop, Wrench, Home, Hotel, ShoppingBag, Briefcase, 
  PartyPopper, Tractor, Stethoscope, Car, Scissors, Coffee,
  ShieldCheck, CheckCircle2, ChevronRight
} from 'lucide-react';

// Dynamic icon resolver for category icons
export const getCategoryIcon = (iconName: string, className = "w-6 h-6") => {
  switch (iconName?.toLowerCase()) {
    case 'utensils':
    case 'restaurant':
    case 'restaurants':
      return <Utensils className={className} />;
    case 'heartpulse':
    case 'sante':
    case 'santé':
    case 'stethoscope':
      return <HeartPulse className={className} />;
    case 'sparkles':
    case 'beaute':
    case 'beauté':
    case 'coiffure':
      return <Sparkles className={className} />;
    case 'hammer':
    case 'construction':
    case 'batiment':
      return <Hammer className={className} />;
    case 'truck':
    case 'transport':
    case 'logistique':
      return <Truck className={className} />;
    case 'graduationcap':
    case 'education':
    case 'formation':
      return <GraduationCap className={className} />;
    case 'laptop':
    case 'informatique':
    case 'numerique':
      return <Laptop className={className} />;
    case 'wrench':
    case 'reparation':
    case 'garage':
      return <Wrench className={className} />;
    case 'home':
    case 'domicile':
      return <Home className={className} />;
    case 'hotel':
    case 'tourisme':
      return <Hotel className={className} />;
    case 'shoppingbag':
    case 'commerce':
    case 'boutique':
      return <ShoppingBag className={className} />;
    case 'briefcase':
    case 'professionnel':
    case 'avocat':
      return <Briefcase className={className} />;
    case 'partypopper':
    case 'evenementiel':
      return <PartyPopper className={className} />;
    case 'tractor':
    case 'agriculture':
      return <Tractor className={className} />;
    case 'car':
    case 'automobile':
      return <Car className={className} />;
    case 'scissors':
      return <Scissors className={className} />;
    case 'coffee':
      return <Coffee className={className} />;
    default:
      return <Layers className={className} />;
  }
};

export interface CategoriesViewProps {
  onSelectCategory?: (categoryName: string) => void;
}

export const CategoriesView: React.FC<CategoriesViewProps> = ({ onSelectCategory }) => {
  const { categories, professionals, setSelectedCategory, setActiveView } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<'ALL' | 'POPULAR' | 'SERVICES' | 'COMMERCE'>('ALL');

  // Filtered categories
  const filteredCategories = useMemo(() => {
    return categories.filter(cat => {
      const q = searchQuery.toLowerCase().trim();
      const matchSearch = !q || 
        cat.name.toLowerCase().includes(q) || 
        (cat.description && cat.description.toLowerCase().includes(q));

      if (!matchSearch) return false;

      if (activeFilter === 'POPULAR') {
        return ['cat-1', 'cat-2', 'cat-3', 'cat-7', 'cat-10'].includes(cat.id);
      }
      if (activeFilter === 'SERVICES') {
        return ['cat-2', 'cat-4', 'cat-6', 'cat-7', 'cat-8', 'cat-9', 'cat-12'].includes(cat.id);
      }
      if (activeFilter === 'COMMERCE') {
        return ['cat-1', 'cat-3', 'cat-5', 'cat-11', 'cat-14'].includes(cat.id);
      }
      return true;
    });
  }, [categories, searchQuery, activeFilter]);

  const handleSelectCategory = (categoryName: string) => {
    if (onSelectCategory) {
      onSelectCategory(categoryName);
    } else {
      setSelectedCategory(categoryName);
      setActiveView('explore');
    }
  };

  return (
    <div className="bg-slate-50 min-h-screen py-8 sm:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* Header Hero Section */}
        <div className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-[#072419] to-[#005C3E] rounded-3xl p-6 sm:p-12 text-white shadow-xl">
          <div className="relative z-10 max-w-3xl space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-xs font-black tracking-wide">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>RÉPERTOIRE OFFICIEL DES FILIÈRES & MÉTIERS (+237)</span>
            </div>

            <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-tight">
              Toutes les Catégories & Domaines d'Activité au Cameroun
            </h1>

            <p className="text-slate-300 text-xs sm:text-sm md:text-base leading-relaxed">
              Explorez les secteurs phares de l’économie camerounaise : Santé, High-Tech, BTP, Hôtellerie, Restauration et Artisanat. Trouvez en un clic des établissements vérifiés avec badge officiel.
            </p>

            {/* Quick Stats Bar */}
            <div className="pt-2 flex flex-wrap items-center gap-4 text-xs font-bold text-emerald-200">
              <span className="flex items-center gap-1.5 bg-white/10 px-3 py-1.5 rounded-xl backdrop-blur-md">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                {categories.length} Secteurs Référencés
              </span>
              <span className="flex items-center gap-1.5 bg-white/10 px-3 py-1.5 rounded-xl backdrop-blur-md">
                <ShieldCheck className="w-4 h-4 text-amber-400" />
                {professionals.length} Entreprises Camerounaises Actives
              </span>
            </div>
          </div>
        </div>

        {/* Search & Filter Bar */}
        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/90 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input 
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Rechercher une catégorie (ex: Santé, Hôtel, Bâtiment, Coiffure...)"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs sm:text-sm font-medium focus:outline-none focus:border-[#005C3E] focus:bg-white transition-all"
            />
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              onClick={() => setActiveFilter('ALL')}
              className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer ${
                activeFilter === 'ALL'
                  ? 'bg-[#005C3E] text-white shadow-xs'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
              }`}
            >
              Toutes ({categories.length})
            </button>
            <button
              onClick={() => setActiveFilter('POPULAR')}
              className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer ${
                activeFilter === 'POPULAR'
                  ? 'bg-[#005C3E] text-white shadow-xs'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
              }`}
            >
              Populaires (+237)
            </button>
            <button
              onClick={() => setActiveFilter('SERVICES')}
              className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer ${
                activeFilter === 'SERVICES'
                  ? 'bg-[#005C3E] text-white shadow-xs'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
              }`}
            >
              Services & BTP
            </button>
            <button
              onClick={() => setActiveFilter('COMMERCE')}
              className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer ${
                activeFilter === 'COMMERCE'
                  ? 'bg-[#005C3E] text-white shadow-xs'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
              }`}
            >
              Commerce & Produits
            </button>
          </div>
        </div>

        {/* Categories Grid Display */}
        <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:gap-5">
          {filteredCategories.map((cat) => {
            const count = professionals.filter(p => p.category === cat.name).length;
            return (
              <div
                key={cat.id}
                onClick={() => handleSelectCategory(cat.name)}
                className="group bg-white rounded-2xl sm:rounded-3xl p-3.5 sm:p-6 border border-slate-200/90 shadow-2xs hover:shadow-lg hover:border-[#005C3E]/50 transition-all duration-200 flex min-h-52 sm:min-h-64 flex-col justify-between cursor-pointer active:scale-[0.99]"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-4">
                    <div className="w-11 h-11 sm:w-14 sm:h-14 rounded-xl sm:rounded-2xl bg-[#eff5ef] text-[#155b40] group-hover:bg-[#155b40] group-hover:text-white flex items-center justify-center transition-colors duration-200">
                      {getCategoryIcon(cat.iconName || cat.name, "w-5 h-5 sm:w-7 sm:h-7")}
                    </div>
                    <span className="inline-flex max-w-full items-center gap-1 text-[9px] sm:text-[11px] font-semibold px-2 py-1 rounded-full bg-slate-100 group-hover:bg-emerald-50 group-hover:text-[#005C3E] text-slate-600 transition-colors">
                      {count} {count > 1 ? 'résultats' : 'résultat'}
                    </span>
                  </div>

                  <h3 className="font-semibold text-slate-900 text-sm sm:text-lg group-hover:text-[#005C3E] transition-colors leading-snug">
                    {cat.name}
                  </h3>

                  <p className="text-[10px] sm:text-xs text-slate-500 font-normal mt-1.5 line-clamp-3 leading-relaxed">
                    {cat.description || 'Prestations certifiées, artisans qualifiés et professionnels disponibles au Cameroun.'}
                  </p>
                </div>

                <div className="pt-3 sm:pt-5 mt-3 sm:mt-5 border-t border-slate-100 flex items-center justify-between gap-1 text-[10px] sm:text-xs font-semibold text-[#155b40]">
                  <span>Voir les offres</span>
                  <div className="w-6 h-6 sm:w-7 sm:h-7 shrink-0 rounded-full bg-emerald-50 text-[#155b40] group-hover:bg-[#155b40] group-hover:text-white flex items-center justify-center transition-all group-hover:translate-x-1">
                    <ChevronRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {filteredCategories.length === 0 && (
          <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 text-slate-500 space-y-3">
            <Layers className="w-12 h-12 text-slate-300 mx-auto" />
            <h4 className="font-black text-slate-800 text-base">Aucune catégorie trouvée</h4>
            <p className="text-xs text-slate-400">Aucun résultat ne correspond à "{searchQuery}". Essayez avec un autre mot-clé.</p>
            <button
              onClick={() => { setSearchQuery(''); setActiveFilter('ALL'); }}
              className="mt-2 px-4 py-2 rounded-xl bg-[#005C3E] text-white text-xs font-bold"
            >
              Réinitialiser les filtres
            </button>
          </div>
        )}

      </div>
    </div>
  );
};
