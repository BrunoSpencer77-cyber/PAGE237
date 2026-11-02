import React from 'react';
import { Award, Shield, Crown, Sparkles } from 'lucide-react';
import { PlanMetalTier } from '../../types';

interface MetalBadgeProps {
  tier?: PlanMetalTier | string;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  showLabel?: boolean;
  className?: string;
}

export const MetalBadge: React.FC<MetalBadgeProps> = ({
  tier,
  size = 'sm',
  showLabel = true,
  className = ''
}) => {
  if (!tier || tier === 'free' || tier === 'GRATUIT_1_MOIS') return null;

  // Determine metal tier from tier string (e.g. plan_3000 -> BRONZE, plan_5000 -> ARGENT, plan_10000 -> OR)
  let metal: 'BRONZE' | 'ARGENT' | 'OR' = 'BRONZE';
  if (tier === 'OR' || tier === 'plan_10000' || tier === 'pro_annual' || tier === 'GROUPED_60000' || tier === 'GROUPED_80000_EMPIRE') {
    metal = 'OR';
  } else if (tier === 'ARGENT' || tier === 'plan_5000' || tier === 'pro_quarterly' || tier === 'GROUPED_36000') {
    metal = 'ARGENT';
  } else {
    metal = 'BRONZE';
  }

  const sizeClasses = {
    xs: 'px-1.5 py-0.5 text-[9px] gap-1',
    sm: 'px-2 py-0.5 text-[10px] gap-1',
    md: 'px-3 py-1 text-xs gap-1.5',
    lg: 'px-4 py-1.5 text-sm gap-2'
  }[size];

  const iconSizes = {
    xs: 'w-2.5 h-2.5',
    sm: 'w-3 h-3',
    md: 'w-3.5 h-3.5',
    lg: 'w-4 h-4'
  }[size];

  if (metal === 'OR') {
    return (
      <span
        title="Vendeur Certifié Élite — Badge en Or Massif (Visibilité X10 & Priorité Absolue)"
        className={`inline-flex items-center font-black rounded-full shadow-xs uppercase tracking-wider relative overflow-hidden transition-all duration-300 border ${sizeClasses} bg-gradient-to-r from-amber-500 via-amber-300 to-yellow-500 text-amber-950 border-amber-400/80 shadow-[0_2px_8px_rgba(245,158,11,0.35)] ${className}`}
      >
        {/* Metallic shimmer effect */}
        <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent -translate-x-full animate-[shimmer_2.5s_infinite]"></span>
        <Crown className={`${iconSizes} text-amber-900 fill-amber-300 drop-shadow-xs shrink-0`} />
        {showLabel && (
          <span className="font-extrabold drop-shadow-[0_1px_1px_rgba(255,255,255,0.6)]">
            Badge Or
          </span>
        )}
      </span>
    );
  }

  if (metal === 'ARGENT') {
    return (
      <span
        title="Vendeur Professionnel — Badge Argent (Visibilité X5 & Support Prioritaire)"
        className={`inline-flex items-center font-black rounded-full shadow-xs uppercase tracking-wider relative overflow-hidden transition-all duration-300 border ${sizeClasses} bg-gradient-to-r from-slate-300 via-slate-100 to-slate-400 text-slate-800 border-slate-300 shadow-[0_2px_8px_rgba(148,163,184,0.3)] ${className}`}
      >
        <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/50 to-transparent -translate-x-full animate-[shimmer_3s_infinite]"></span>
        <Shield className={`${iconSizes} text-slate-700 fill-slate-200 drop-shadow-xs shrink-0`} />
        {showLabel && (
          <span className="font-extrabold drop-shadow-[0_1px_1px_rgba(255,255,255,0.8)]">
            Badge Argent
          </span>
        )}
      </span>
    );
  }

  // BRONZE
  return (
    <span
      title="Vendeur Standard — Badge Bronze (Visibilité X2 & Présence Certifiée)"
      className={`inline-flex items-center font-black rounded-full shadow-xs uppercase tracking-wider relative overflow-hidden transition-all duration-300 border ${sizeClasses} bg-gradient-to-r from-[#B45309] via-[#D97706] to-[#92400E] text-amber-50 border-amber-600/70 shadow-[0_2px_6px_rgba(180,83,9,0.25)] ${className}`}
    >
      <span className="absolute inset-0 bg-gradient-to-r from-transparent via-amber-200/30 to-transparent -translate-x-full animate-[shimmer_3.5s_infinite]"></span>
      <Award className={`${iconSizes} text-amber-200 fill-amber-700 drop-shadow-xs shrink-0`} />
      {showLabel && (
        <span className="font-extrabold drop-shadow-[0_1px_1px_rgba(0,0,0,0.4)]">
          Badge Bronze
        </span>
      )}
    </span>
  );
};
