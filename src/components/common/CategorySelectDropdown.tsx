import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { 
  Filter, ChevronDown, Check, Sparkles, X, Search,
  Utensils, HeartPulse, Sparkle, Hammer, Truck, GraduationCap,
  Laptop, Wrench, Home, Hotel, ShoppingBag, Briefcase, PartyPopper, Tractor
} from 'lucide-react';

interface CategorySelectDropdownProps {
  value: string;
  onChange: (categoryName: string) => void;
  variant?: 'filter' | 'compact' | 'hero';
  className?: string;
  placeholder?: string;
}

const CATEGORY_ICONS: Record<string, any> = {
  'Restaurants & Alimentation': Utensils,
  'Santé & Bien-être': HeartPulse,
  'Beauté & Coiffure': Sparkle,
  'Construction & Bâtiment': Hammer,
  'Transport & Logistique': Truck,
  'Éducation & Formation': GraduationCap,
  'Informatique & Numérique': Laptop,
  'Réparation & Entretien': Wrench,
  'Services à domicile': Home,
  'Hôtellerie & Tourisme': Hotel,
  'Commerce & Distribution': ShoppingBag,
  'Services Professionnels': Briefcase,
  'Événementiel & Célébrations': PartyPopper,
  'Agriculture & Agro-industrie': Tractor,
};

export const CategorySelectDropdown: React.FC<CategorySelectDropdownProps> = ({
  value,
  onChange,
  variant = 'filter',
  className = '',
  placeholder = 'Toutes les catégories'
}) => {
  const { categories, professionals } = useApp();
  const [isOpen, setIsOpen] = useState(false);
  const [searchFilter, setSearchFilter] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getProCountForCategory = (catName: string) => {
    return professionals.filter(p => p.category === catName).length;
  };

  const handleSelectCategory = (catName: string) => {
    onChange(catName);
    setIsOpen(false);
    setSearchFilter('');
  };

  const activeCategories = categories.filter(c => c.active);

  const filteredCategories = activeCategories.filter(cat => {
    if (!searchFilter.trim()) return true;
    const q = searchFilter.toLowerCase();
    return cat.name.toLowerCase().includes(q) || (cat.description && cat.description.toLowerCase().includes(q));
  });

  const selectedCategoryObj = activeCategories.find(c => c.name === value);
  const SelectedIcon = selectedCategoryObj ? (CATEGORY_ICONS[selectedCategoryObj.name] || Filter) : Filter;

  return (
    <div className={`relative ${className}`} ref={dropdownRef}>
      {/* Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        className={`w-full flex items-center justify-between gap-2.5 text-left transition-all cursor-pointer ${
          variant === 'filter'
            ? 'px-3 py-2 bg-slate-50 border border-slate-200/90 hover:border-[#005C3E] rounded-xl text-slate-900 text-xs sm:text-sm font-medium focus:ring-2 focus:ring-[#005C3E]/20'
            : variant === 'hero'
            ? 'h-full py-2.5 px-3 bg-transparent text-slate-900 font-medium text-xs sm:text-sm'
            : 'px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-semibold'
        }`}
      >
        <div className="flex items-center gap-2 truncate min-w-0">
          <div className="w-5 h-5 rounded-md bg-emerald-50 text-[#005C3E] flex items-center justify-center shrink-0">
            <SelectedIcon className="w-3.5 h-3.5" />
          </div>
          <span className={`truncate text-xs sm:text-sm ${value ? 'font-bold text-slate-900' : 'text-slate-500 font-normal'}`}>
            {value || placeholder}
          </span>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {value && (
            <span
              onClick={(e) => {
                e.stopPropagation();
                onChange('');
              }}
              className="p-1 hover:bg-slate-200 rounded-full text-slate-400 hover:text-slate-600 transition-colors"
              title="Effacer la catégorie"
            >
              <X className="w-3 h-3" />
            </span>
          )}
          <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${isOpen ? 'rotate-180 text-[#005C3E]' : ''}`} />
        </div>
      </button>

      {/* Popover Dropdown Panel */}
      {isOpen && (
        <div className="absolute z-50 mt-1.5 left-0 w-80 sm:w-96 bg-white rounded-2xl shadow-2xl border border-slate-200 p-3 space-y-2.5 animate-in fade-in zoom-in-95 duration-150">
          {/* Search box */}
          <div className="flex items-center gap-2 px-3 py-2 bg-slate-50 rounded-xl border border-slate-200 focus-within:border-[#005C3E] focus-within:bg-white transition-colors">
            <Search className="w-4 h-4 text-slate-400 shrink-0" />
            <input
              type="text"
              autoFocus
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
              placeholder="Rechercher une catégorie..."
              className="w-full bg-transparent text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none"
            />
            {searchFilter && (
              <button
                type="button"
                onClick={() => setSearchFilter('')}
                className="text-slate-400 hover:text-slate-600 p-0.5"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Quick Option: All Categories */}
          <button
            type="button"
            onClick={() => handleSelectCategory('')}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
              !value ? 'bg-emerald-50 text-[#005C3E] border border-emerald-200' : 'text-slate-700 hover:bg-slate-100'
            }`}
          >
            <div className="flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5 text-[#E5A910]" />
              <span>Toutes les catégories du Cameroun</span>
            </div>
            {!value && <Check className="w-4 h-4 text-[#005C3E]" />}
          </button>

          {/* List of categories */}
          <div className="max-h-64 overflow-y-auto space-y-1 pr-1 custom-scrollbar">
            {filteredCategories.length === 0 ? (
              <div className="p-4 text-center text-xs text-slate-400 italic">
                Aucune catégorie ne correspond à « {searchFilter} »
              </div>
            ) : (
              filteredCategories.map((cat) => {
                const Icon = CATEGORY_ICONS[cat.name] || Filter;
                const isSelected = value === cat.name;
                const count = getProCountForCategory(cat.name);

                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => handleSelectCategory(cat.name)}
                    className={`w-full flex items-center justify-between p-2 rounded-xl text-left transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-emerald-50 text-[#005C3E] font-bold border border-emerald-200'
                        : 'hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                        isSelected ? 'bg-[#005C3E] text-white' : 'bg-slate-100 text-slate-600'
                      }`}>
                        <Icon className="w-3.5 h-3.5" />
                      </div>
                      <div className="truncate">
                        <span className="text-xs truncate block">{cat.name}</span>
                        {cat.description && (
                          <span className="text-[10px] text-slate-400 truncate block">{cat.description}</span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 ml-2">
                      <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-slate-100 text-slate-600 font-semibold">
                        {count} pro{count > 1 ? 's' : ''}
                      </span>
                      {isSelected && <Check className="w-3.5 h-3.5 text-[#005C3E]" />}
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
};
