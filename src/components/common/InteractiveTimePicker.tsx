import React, { useState, useRef, useEffect } from 'react';
import { Clock, Sun, Sunrise, Sunset, Check, X } from 'lucide-react';

interface InteractiveTimePickerProps {
  value: string; // HH:mm (e.g. '10:00')
  onChange: (time: string) => void;
  label?: string;
  className?: string;
  required?: boolean;
}

interface TimePeriod {
  title: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
  slots: string[];
}

const PERIODS: TimePeriod[] = [
  {
    title: 'Matinée',
    subtitle: 'Début de journée (08h00 - 11h30)',
    icon: Sunrise,
    slots: ['08:00', '08:30', '09:00', '09:30', '10:00', '10:30', '11:00', '11:30']
  },
  {
    title: 'Midi & Début d’après-midi',
    subtitle: 'Créneaux méridiens (12h00 - 14h30)',
    icon: Sun,
    slots: ['12:00', '12:30', '13:00', '13:30', '14:00', '14:30']
  },
  {
    title: 'Fin d’après-midi',
    subtitle: 'Fin de journée (15h00 - 18h30)',
    icon: Sunset,
    slots: ['15:00', '15:30', '16:00', '16:30', '17:00', '17:30', '18:00', '18:30']
  }
];

export const InteractiveTimePicker: React.FC<InteractiveTimePickerProps> = ({
  value,
  onChange,
  label = 'Heure approximative',
  className = '',
  required = false
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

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

  const selectTime = (slot: string) => {
    onChange(slot);
    setIsOpen(false);
  };

  const getSlotDescription = (slot: string) => {
    if (!slot) return '';
    const hour = parseInt(slot.split(':')[0], 10);
    if (hour < 12) return 'Matinée';
    if (hour < 15) return 'Midi';
    return 'Après-midi';
  };

  return (
    <div className={`relative ${className}`} ref={containerRef}>
      {label && (
        <label className="block text-xs font-bold text-slate-700 mb-1">
          {label} {required && <span className="text-red-500">*</span>}
        </label>
      )}

      {/* Trigger Button */}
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
            <Clock className="w-4 h-4" />
          </div>
          <div className="truncate">
            {value ? (
              <div>
                <p className="text-xs font-extrabold text-slate-900">
                  {value} ({getSlotDescription(value)})
                </p>
                <p className="text-[10px] text-emerald-700 font-semibold">Créneau choisi</p>
              </div>
            ) : (
              <div>
                <p className="text-xs text-slate-500 font-medium">Choisir une heure...</p>
                <p className="text-[10px] text-slate-400">Cliquez pour voir les créneaux</p>
              </div>
            )}
          </div>
        </div>

        <span className="text-[11px] font-bold text-[#005C3E] bg-emerald-100/70 px-2 py-0.5 rounded-lg shrink-0">
          {value ? 'Modifier' : 'Choisir'}
        </span>
      </button>

      {/* Styled Interactive Time Popover */}
      {isOpen && (
        <div className="absolute right-0 sm:left-0 mt-2 w-80 sm:w-88 max-w-[95vw] bg-white rounded-2xl shadow-2xl border border-slate-200 z-50 overflow-hidden animate-in fade-in-50 zoom-in-95 duration-150">
          {/* Header */}
          <div className="bg-gradient-to-r from-[#03442E] to-[#005C3E] p-3 text-white flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-[#E5A910]" />
              <span className="text-xs font-bold tracking-tight">Créneaux horaires disponibles</span>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="w-6 h-6 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="max-h-80 overflow-y-auto p-3 space-y-3.5">
            {PERIODS.map((period) => {
              const IconComp = period.icon;
              return (
                <div key={period.title} className="space-y-1.5">
                  <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-800">
                    <IconComp className="w-3.5 h-3.5 text-[#E5A910]" />
                    <span>{period.title}</span>
                    <span className="text-[10px] text-slate-400 font-normal">({period.subtitle})</span>
                  </div>

                  <div className="grid grid-cols-4 gap-1.5">
                    {period.slots.map((slot) => {
                      const isSelected = value === slot;
                      return (
                        <button
                          key={slot}
                          type="button"
                          onClick={() => selectTime(slot)}
                          className={`py-1.5 px-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1 ${
                            isSelected
                              ? 'bg-[#005C3E] text-white shadow-md ring-2 ring-emerald-300'
                              : 'bg-slate-100 hover:bg-emerald-50 text-slate-700 hover:text-[#005C3E] hover:border-emerald-200'
                          }`}
                        >
                          <span>{slot}</span>
                          {isSelected && <Check className="w-3 h-3 text-[#E5A910]" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Footer note */}
          <div className="bg-slate-50 p-2.5 px-3 border-t border-slate-100 flex items-center justify-between text-xs">
            <span className="text-[11px] text-slate-500">Heure locale : Cameroun (GMT+1)</span>
            {value && (
              <span className="font-extrabold text-[#005C3E] text-xs">
                Sélection : {value}
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
