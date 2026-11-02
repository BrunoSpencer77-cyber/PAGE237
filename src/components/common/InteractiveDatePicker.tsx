import React, { useState, useRef, useEffect } from 'react';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, Check, Sparkles, X } from 'lucide-react';

interface InteractiveDatePickerProps {
  value: string; // YYYY-MM-DD
  onChange: (date: string, formattedLabel: string) => void;
  label?: string;
  minDate?: string;
  className?: string;
  required?: boolean;
}

const MONTHS_FR = [
  'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
  'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'
];

const DAYS_SHORT = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];

export const InteractiveDatePicker: React.FC<InteractiveDatePickerProps> = ({
  value,
  onChange,
  label = 'Date souhaitée',
  minDate,
  className = '',
  required = false
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Parse initial date or default to today/tomorrow
  const initialDate = value ? new Date(value) : new Date();
  const [currentYear, setCurrentYear] = useState(initialDate.getFullYear() || 2026);
  const [currentMonth, setCurrentMonth] = useState(initialDate.getMonth() || 9); // 0-indexed

  // Format French date label
  const formatFrenchDate = (dateStr: string) => {
    if (!dateStr) return '';
    try {
      const parts = dateStr.split('-');
      if (parts.length === 3) {
        const d = new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]));
        return d.toLocaleDateString('fr-FR', {
          weekday: 'short',
          day: 'numeric',
          month: 'long',
          year: 'numeric'
        });
      }
    } catch {
      // fallback
    }
    return dateStr;
  };

  // Close when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  // Quick shortcuts calculation
  const getShortcutDate = (offsetDays: number) => {
    const d = new Date();
    d.setDate(d.getDate() + offsetDays);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  };

  const getNextSaturday = () => {
    const d = new Date();
    const day = d.getDay();
    const diff = (6 - day + 7) % 7 || 7;
    d.setDate(d.getDate() + diff);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  };

  const selectDate = (dateStr: string) => {
    const formatted = formatFrenchDate(dateStr);
    onChange(dateStr, formatted);
    setIsOpen(false);
  };

  // Calendar calculations
  const firstDayOfMonth = new Date(currentYear, currentMonth, 1).getDay(); // 0 is Sunday
  // Convert to Monday as first day (0 = Monday, ..., 6 = Sunday)
  const startingDayIndex = (firstDayOfMonth + 6) % 7;
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();

  const handlePrevMonth = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear(currentYear - 1);
    } else {
      setCurrentMonth(currentMonth - 1);
    }
  };

  const handleNextMonth = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear(currentYear + 1);
    } else {
      setCurrentMonth(currentMonth + 1);
    }
  };

  // Build grid of days
  const calendarCells = [];
  for (let i = 0; i < startingDayIndex; i++) {
    calendarCells.push(null);
  }
  for (let day = 1; day <= daysInMonth; day++) {
    calendarCells.push(day);
  }

  const todayStr = getShortcutDate(0);

  return (
    <div className={`relative ${className}`} ref={containerRef}>
      {label && (
        <label className="block text-xs font-bold text-slate-700 mb-1">
          {label} {required && <span className="text-red-500">*</span>}
        </label>
      )}

      {/* Trigger Button with custom stylish design */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl border text-left transition-all ${
          isOpen
            ? 'border-[#005C3E] ring-2 ring-[#005C3E]/20 bg-white'
            : value
            ? 'border-emerald-300 bg-emerald-50/50 hover:border-[#005C3E]'
            : 'border-slate-200 bg-slate-50 hover:bg-white hover:border-slate-300'
        }`}
      >
        <div className="flex items-center gap-2.5 truncate">
          <div className="w-7 h-7 rounded-lg bg-emerald-100 text-[#005C3E] flex items-center justify-center shrink-0">
            <CalendarIcon className="w-4 h-4" />
          </div>
          <div className="truncate">
            {value ? (
              <div>
                <p className="text-xs font-extrabold text-slate-900 capitalize">
                  {formatFrenchDate(value)}
                </p>
                <p className="text-[10px] text-emerald-700 font-semibold">Date sélectionnée</p>
              </div>
            ) : (
              <div>
                <p className="text-xs text-slate-500 font-medium">Sélectionner une date...</p>
                <p className="text-[10px] text-slate-400">Cliquez pour ouvrir le calendrier</p>
              </div>
            )}
          </div>
        </div>

        <span className="text-[11px] font-bold text-[#005C3E] bg-emerald-100/70 px-2 py-0.5 rounded-lg shrink-0">
          {value ? 'Modifier' : 'Choisir'}
        </span>
      </button>

      {/* Styled Interactive Calendar Popover */}
      {isOpen && (
        <div className="absolute left-0 mt-2 w-80 sm:w-92 max-w-[95vw] bg-white rounded-2xl shadow-2xl border border-slate-200 z-50 overflow-hidden animate-in fade-in-50 zoom-in-95 duration-150">
          {/* Header */}
          <div className="bg-gradient-to-r from-[#03442E] to-[#005C3E] p-3 text-white flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <CalendarIcon className="w-4 h-4 text-[#E5A910]" />
              <span className="text-xs font-bold tracking-tight">Calendrier de rendez-vous</span>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="w-6 h-6 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="p-3.5 space-y-3">
            {/* Quick selection shortcuts */}
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5 flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-[#E5A910]" />
                Raccourcis rapides
              </p>
              <div className="grid grid-cols-3 gap-1.5">
                {[
                  { label: "Aujourd'hui", date: getShortcutDate(0) },
                  { label: "Demain", date: getShortcutDate(1) },
                  { label: "Après-demain", date: getShortcutDate(2) },
                  { label: "Ce Samedi", date: getNextSaturday() },
                  { label: "+1 Semaine", date: getShortcutDate(7) },
                  { label: "+2 Semaines", date: getShortcutDate(14) },
                ].map((sc) => {
                  const isCur = value === sc.date;
                  return (
                    <button
                      key={sc.label}
                      type="button"
                      onClick={() => selectDate(sc.date)}
                      className={`py-1.5 px-2 rounded-lg text-[11px] font-bold transition-all text-center ${
                        isCur
                          ? 'bg-[#005C3E] text-white shadow-xs'
                          : 'bg-slate-100 hover:bg-emerald-50 text-slate-700 hover:text-[#005C3E]'
                      }`}
                    >
                      {sc.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Month & Year Navigation */}
            <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
              <button
                type="button"
                onClick={handlePrevMonth}
                aria-label="Mois précédent"
                className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700 transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <span className="text-xs font-black text-slate-900">
                {MONTHS_FR[currentMonth]} {currentYear}
              </span>

              <button
                type="button"
                onClick={handleNextMonth}
                aria-label="Mois suivant"
                className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700 transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {/* Days of week header */}
            <div className="grid grid-cols-7 gap-1 text-center">
              {DAYS_SHORT.map((d, idx) => (
                <span
                  key={d}
                  className={`text-[10px] font-bold ${idx >= 5 ? 'text-amber-700' : 'text-slate-400'}`}
                >
                  {d}
                </span>
              ))}
            </div>

            {/* Calendar Days Grid */}
            <div className="grid grid-cols-7 gap-1">
              {calendarCells.map((dayNum, idx) => {
                if (dayNum === null) {
                  return <div key={`empty-${idx}`} className="h-8" />;
                }

                const mm = String(currentMonth + 1).padStart(2, '0');
                const dd = String(dayNum).padStart(2, '0');
                const dateKey = `${currentYear}-${mm}-${dd}`;
                const isSelected = value === dateKey;
                const isToday = todayStr === dateKey;

                return (
                  <button
                    key={dateKey}
                    type="button"
                    onClick={() => selectDate(dateKey)}
                    className={`h-8 rounded-lg text-xs font-bold transition-all flex flex-col items-center justify-center relative ${
                      isSelected
                        ? 'bg-[#005C3E] text-white shadow-md scale-105'
                        : isToday
                        ? 'bg-amber-100 text-amber-900 border border-[#E5A910] hover:bg-[#005C3E] hover:text-white'
                        : 'hover:bg-slate-100 text-slate-800'
                    }`}
                  >
                    <span>{dayNum}</span>
                    {isToday && !isSelected && (
                      <span className="w-1 h-1 rounded-full bg-[#E5A910] absolute bottom-1" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Footer with active selection */}
            {value && (
              <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-500 font-medium">Date retenue :</span>
                <span className="font-extrabold text-[#005C3E] flex items-center gap-1">
                  <Check className="w-3.5 h-3.5 text-[#E5A910]" />
                  {formatFrenchDate(value)}
                </span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
