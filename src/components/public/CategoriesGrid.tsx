import React from 'react';
import { useApp } from '../../context/AppContext';
import { 
  Utensils, HeartPulse, Sparkles, Hammer, Truck, 
  GraduationCap, Laptop, Wrench, Home, Hotel, 
  ShoppingBag, Briefcase, PartyPopper, Tractor, ArrowRight 
} from 'lucide-react';

const ICON_MAP: Record<string, React.FC<{ className?: string }>> = {
  Utensils,
  HeartPulse,
  Sparkles,
  Hammer,
  Truck,
  GraduationCap,
  Laptop,
  Wrench,
  Home,
  Hotel,
  ShoppingBag,
  Briefcase,
  PartyPopper,
  Tractor,
};

export const CategoriesGrid: React.FC = () => {
  const { categories, professionals, setSelectedCategory, setActiveView } = useApp();

  const handleCategorySelect = (categoryName: string) => {
    setSelectedCategory(categoryName);
    setActiveView('explore');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <section className="py-16 bg-slate-50 border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#005C3E]/10 text-[#005C3E] text-xs font-semibold mb-2">
              Secteurs d'activité
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Catégories populaires au Cameroun
            </h2>
            <p className="text-slate-600 text-sm mt-1 max-w-xl">
              Explorez les métiers et services essentiels vérifiés par PAGE_237 à travers les dix régions.
            </p>
          </div>

          <button
            onClick={() => {
              setSelectedCategory('');
              setActiveView('explore');
            }}
            className="group inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-50 hover:bg-[#005C3E] text-[#005C3E] hover:text-white text-xs sm:text-sm font-extrabold border border-emerald-200/80 hover:border-[#005C3E] shadow-2xs hover:shadow-md transition-all duration-200 self-start sm:self-auto active:scale-95 cursor-pointer"
          >
            <span>Voir toutes les catégories</span>
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-3 sm:gap-4">
          {categories.filter(c => c.active).map((cat) => {
            const IconComponent = ICON_MAP[cat.iconName] || Briefcase;
            const proCount = professionals.filter(p => p.category === cat.name).length;

            return (
              <button
                key={cat.id}
                onClick={() => handleCategorySelect(cat.name)}
                className="group p-4 bg-white rounded-xl border border-slate-200/90 hover:border-[#005C3E] hover:shadow-md transition-all text-left flex flex-col justify-between h-36"
              >
                <div className="w-10 h-10 rounded-lg bg-emerald-50 text-[#005C3E] group-hover:bg-[#005C3E] group-hover:text-white transition-colors flex items-center justify-center">
                  <IconComponent className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-xs sm:text-sm text-slate-900 group-hover:text-[#005C3E] transition-colors line-clamp-2 leading-snug">
                    {cat.name}
                  </h3>
                  <p className="text-[11px] text-slate-400 mt-1 font-medium">
                    {proCount > 0 ? `${proCount} établissement${proCount > 1 ? 's' : ''}` : 'Disponible'}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
