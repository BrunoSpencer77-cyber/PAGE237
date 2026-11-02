import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check, Search, LucideIcon } from 'lucide-react';

export interface DropdownOption {
  value: string;
  label: string;
  subLabel?: string;
  icon?: LucideIcon;
  badge?: string;
  badgeColor?: string;
}

interface CustomSelectDropdownProps {
  value: string;
  onChange: (value: string) => void;
  options: DropdownOption[];
  placeholder?: string;
  icon?: LucideIcon;
  label?: string;
  className?: string;
  searchable?: boolean;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'pill' | 'emerald' | 'amber';
}

export const CustomSelectDropdown: React.FC<CustomSelectDropdownProps> = ({
  value,
  onChange,
  options,
  placeholder = 'Sélectionner...',
  icon: Icon,
  label,
  className = '',
  searchable = false,
  size = 'md',
  variant = 'default'
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);

  const selectedOption = options.find((opt) => opt.value === value);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filteredOptions = searchable && searchTerm.trim()
    ? options.filter((opt) =>
        opt.label.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (opt.subLabel && opt.subLabel.toLowerCase().includes(searchTerm.toLowerCase()))
      )
    : options;

  const sizeClasses = {
    sm: 'px-2.5 py-1.5 text-xs',
    md: 'px-3.5 py-2 text-xs sm:text-sm',
    lg: 'px-4 py-2.5 text-sm'
  }[size];

  const variantButtonClasses = {
    default: 'bg-white border-slate-200 text-slate-800 hover:border-slate-300 shadow-2xs',
    pill: 'bg-slate-50 border-slate-200/90 text-slate-800 hover:bg-white hover:border-[#005C3E] rounded-full shadow-2xs',
    emerald: 'bg-emerald-50/60 border-emerald-200 text-emerald-950 hover:bg-emerald-50 hover:border-emerald-300',
    amber: 'bg-amber-50/70 border-amber-200 text-amber-950 hover:bg-amber-50 hover:border-amber-300'
  }[variant];

  return (
    <div className={`relative ${className}`} ref={dropdownRef}>
      {label && (
        <label className="block text-[11px] font-bold text-slate-600 mb-1">
          {label}
        </label>
      )}

      {/* Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className={`w-full flex items-center justify-between gap-2 rounded-xl border transition-all text-left font-medium cursor-pointer ${sizeClasses} ${variantButtonClasses} ${
          isOpen ? 'ring-2 ring-[#005C3E]/20 border-[#005C3E]' : ''
        }`}
      >
        <div className="flex items-center gap-2 min-w-0">
          {Icon && <Icon className="w-4 h-4 text-[#005C3E] shrink-0" />}
          {selectedOption?.icon && (
            <selectedOption.icon className="w-4 h-4 text-slate-500 shrink-0" />
          )}
          <span className="truncate font-semibold text-slate-900">
            {selectedOption ? selectedOption.label : placeholder}
          </span>
          {selectedOption?.badge && (
            <span className={`text-[10px] font-black px-1.5 py-0.5 rounded-full shrink-0 ${selectedOption.badgeColor || 'bg-emerald-100 text-[#005C3E]'}`}>
              {selectedOption.badge}
            </span>
          )}
        </div>

        <ChevronDown
          className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-200 ${
            isOpen ? 'rotate-180 text-[#005C3E]' : ''
          }`}
        />
      </button>

      {/* Popover Menu */}
      {isOpen && (
        <div className="absolute z-50 left-0 right-0 mt-1.5 max-h-60 overflow-y-auto bg-white rounded-2xl border border-slate-200 shadow-xl py-1.5 animate-in fade-in zoom-in-95 duration-150">
          {searchable && (
            <div className="p-2 border-b border-slate-100 sticky top-0 bg-white z-10">
              <div className="flex items-center gap-2 px-2.5 py-1.5 bg-slate-50 rounded-xl border border-slate-200">
                <Search className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <input
                  type="text"
                  placeholder="Rechercher..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full bg-transparent text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none"
                  autoFocus
                />
              </div>
            </div>
          )}

          <div className="divide-y divide-slate-50">
            {filteredOptions.length === 0 ? (
              <div className="p-3 text-xs text-slate-400 text-center">
                Aucun résultat trouvé
              </div>
            ) : (
              filteredOptions.map((option) => {
                const isSelected = option.value === value;
                const OptIcon = option.icon;

                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => {
                      onChange(option.value);
                      setIsOpen(false);
                      setSearchTerm('');
                    }}
                    className={`w-full flex items-center justify-between px-3.5 py-2 text-xs text-left transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-emerald-50/70 text-[#005C3E] font-black'
                        : 'text-slate-700 hover:bg-slate-50 font-medium'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      {OptIcon && (
                        <OptIcon
                          className={`w-4 h-4 shrink-0 ${
                            isSelected ? 'text-[#005C3E]' : 'text-slate-400'
                          }`}
                        />
                      )}
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="truncate">{option.label}</span>
                          {option.badge && (
                            <span className={`text-[9px] font-black px-1.5 py-0.2 rounded-full shrink-0 ${option.badgeColor || 'bg-emerald-100 text-[#005C3E]'}`}>
                              {option.badge}
                            </span>
                          )}
                        </div>
                        {option.subLabel && (
                          <span className="text-[10px] text-slate-400 block truncate">
                            {option.subLabel}
                          </span>
                        )}
                      </div>
                    </div>

                    {isSelected && (
                      <Check className="w-3.5 h-3.5 text-[#005C3E] shrink-0 ml-2" />
                    )}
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
