import React from 'react';

interface LogoProps {
  className?: string;
  variant?: 'light' | 'dark';
  size?: 'sm' | 'md' | 'lg';
}

export const Logo: React.FC<LogoProps> = ({ className = '', variant = 'light', size = 'md' }) => {
  const isDark = variant === 'dark';

  const sizeClasses = {
    sm: 'text-lg',
    md: 'text-xl',
    lg: 'text-2xl',
  };

  const mapDimensions = {
    sm: 'w-7 h-8',
    md: 'w-9 h-10',
    lg: 'w-11 h-12',
  };

  return (
    <div 
      className={`inline-flex items-center gap-2 font-bold tracking-tight select-none cursor-pointer group ${className}`}
      title="PAGE_237 — Dessin officiel de la carte du Cameroun"
    >
      {/* LE DESSIN DU CAMEROUN (Silhouette géographique fidèle avec couleurs nationales et étoile d'or) */}
      <div 
        className={`relative ${mapDimensions[size]} shrink-0 flex items-center justify-center transition-transform duration-300 group-hover:scale-110 drop-shadow-md`}
      >
        <svg 
          viewBox="0 0 100 130" 
          fill="none" 
          xmlns="http://www.w3.org/2000/svg" 
          className="w-full h-full overflow-visible"
        >
          <defs>
            {/* Dégradé tricolore du drapeau national (Vert - Rouge - Jaune) */}
            <linearGradient id="cameroonNationalGrad" x1="15" y1="65" x2="85" y2="65" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#005C3E" />
              <stop offset="35%" stopColor="#007A53" />
              <stop offset="36%" stopColor="#CE1126" />
              <stop offset="64%" stopColor="#E01B31" />
              <stop offset="65%" stopColor="#FCD116" />
              <stop offset="100%" stopColor="#E5A910" />
            </linearGradient>

            {/* Ombre portée douce sous le dessin de la carte */}
            <filter id="camerounShadow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="2" stdDeviation="2.5" floodColor="#023523" floodOpacity="0.35" />
            </filter>
          </defs>

          {/* DESSIN GÉOGRAPHIQUE PRÉCIS ET RECONNAISSABLE DU CAMEROUN */}
          {/* Pointe Nord (Bec de Canard / Lac Tchad) -> Adamaoua -> Est (RCA/Congo) -> Sud -> Littoral (Kribi/Douala) -> Nord-Ouest */}
          <path
            d="
              M 52,4 
              C 55,6 58,11 57,16 
              C 56,21 54,26 51,31 
              C 49,35 53,39 58,43 
              C 65,48 72,53 76,60 
              C 80,67 83,76 80,83 
              C 77,89 70,93 64,96 
              C 58,99 52,100 46,100 
              C 38,100 31,97 25,95 
              C 20,93 18,87 20,81 
              C 22,75 27,73 26,67 
              C 25,62 18,60 20,53 
              C 22,48 27,46 30,42 
              C 33,38 35,32 38,27 
              C 41,20 44,12 48,5 
              Z
            "
            fill="url(#cameroonNationalGrad)"
            stroke="#FCD116"
            strokeWidth="3"
            strokeLinejoin="round"
            filter="url(#camerounShadow)"
            className="transition-all duration-300"
          />

          {/* Ligne frontière extérieure dorée fine pour relief */}
          <path
            d="
              M 52,4 
              C 55,6 58,11 57,16 
              C 56,21 54,26 51,31 
              C 49,35 53,39 58,43 
              C 65,48 72,53 76,60 
              C 80,67 83,76 80,83 
              C 77,89 70,93 64,96 
              C 58,99 52,100 46,100 
              C 38,100 31,97 25,95 
              C 20,93 18,87 20,81 
              C 22,75 27,73 26,67 
              C 25,62 18,60 20,53 
              C 22,48 27,46 30,42 
              C 33,38 35,32 38,27 
              C 41,20 44,12 48,5 
              Z
            "
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="0.8"
            strokeOpacity="0.8"
          />

          {/* ÉTOILE DORÉE DE L'UNITÉ NATIONALE AU CŒUR DU DESSIN (Bande rouge) */}
          <polygon 
            points="50,47 52.5,52 58,52.5 53.8,56 55.5,61.5 50,58 44.5,61.5 46.2,56 42,52.5 47.5,52" 
            fill="#FFE600" 
            stroke="#92400E"
            strokeWidth="1"
            className="animate-pulse"
          />

          {/* Repère capitale Yaoundé (Point d'ancrage avec couronne lumineuse) */}
          <circle cx="48" cy="72" r="3" fill="#FFFFFF" stroke="#CE1126" strokeWidth="1.2" />
          <circle cx="48" cy="72" r="1.2" fill="#CE1126" />

          {/* Repère métropole économique Douala / Wouri */}
          <circle cx="34" cy="75" r="2.2" fill="#FFFFFF" stroke="#005C3E" strokeWidth="1" />
          <circle cx="34" cy="75" r="0.9" fill="#005C3E" />
        </svg>
      </div>

      {/* TEXTE DE MARQUE : PAGE_237 + Drapeau Officiel Cameroun 🇨🇲 */}
      <div className="flex items-center gap-1.5">
        <div className="flex items-baseline">
          <span className={`font-black tracking-tight ${isDark ? 'text-white' : 'text-[#0F172A]'} ${sizeClasses[size]}`}>
            PAGE
          </span>
          <span className="text-[#E5A910] font-black mx-0.5 text-xl">_</span>
          <span className="text-[#005C3E] font-black tracking-tight bg-[#005C3E]/10 px-1.5 py-0.5 rounded-md border border-[#005C3E]/20 text-lg">
            237
          </span>
        </div>
        <span className="text-base select-none inline-flex items-center" title="République du Cameroun 🇨🇲">
          🇨🇲
        </span>
      </div>
    </div>
  );
};
