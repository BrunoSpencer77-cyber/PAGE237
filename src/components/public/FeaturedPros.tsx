import React from 'react';
import { useApp } from '../../context/AppContext';
import { Professional, ServiceItem } from '../../types';
import { MetalBadge } from '../common/MetalBadge';
import { 
  Star, MapPin, ShieldCheck, MessageSquare, 
  Heart, Sparkles, CheckCircle2, Compass, ArrowRight 
} from 'lucide-react';

interface FeaturedProsProps {
  onSelectPro: (proId: string) => void;
  onOpenBookingModal: (pro: Professional, service?: ServiceItem) => void;
}

export const FeaturedPros: React.FC<FeaturedProsProps> = ({ onSelectPro, onOpenBookingModal }) => {
  const { 
    professionals, favoritePostIds, togglePostFavorite, isPostFavorite, 
    logInteraction, setActiveView, openLocationModal 
  } = useApp();

  const handleWhatsAppClick = (e: React.MouseEvent, pro: Professional, service: ServiceItem) => {
    e.stopPropagation();
    logInteraction(pro.id, 'whatsapp_click');
    const cleanNumber = pro.phone.replace(/\D/g, '');
    const text = encodeURIComponent(`Bonjour, je vous contacte depuis PAGE_237 au sujet de votre proposition : "${service.title}" (${service.priceXAF.toLocaleString('fr-FR')} FCFA).`);
    window.open(`https://wa.me/${cleanNumber}?text=${text}`, '_blank');
  };

  // Sort professionals by subscription ranking behind the scenes:
  // Élite (10 000 FCFA) first, then Pro (5 000 FCFA), then Standard (3 000 FCFA)
  // (Subscription tiers are never displayed to visitors as per strict instructions)
  const sortedPros = [...professionals]
    .filter(p => p.isActive !== false)
    .sort((a, b) => {
      const getPriority = (tier?: string) => {
        if (tier === 'plan_10000' || tier === 'pro_annual') return 3;
        if (tier === 'plan_5000' || tier === 'pro_quarterly') return 2;
        if (tier === 'plan_3000' || tier === 'pro_monthly') return 1;
        return 0;
      };
      return getPriority(b.planTier) - getPriority(a.planTier);
    });

  // Flat list of individual posts / propositions: each offer or hotel room has its own distinct block
  const postItems = sortedPros.flatMap(pro => 
    (pro.services || []).map(service => ({
      service,
      pro
    }))
  );

  return (
    <section className="py-16 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E5A910]/15 text-[#B45309] text-xs font-bold mb-2">
              <Sparkles className="w-3.5 h-3.5 text-[#E5A910]" />
              Propositions & Postes Récents
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Offres & Propositions à découvrir au Cameroun
            </h2>
            <p className="text-slate-600 text-sm mt-1 max-w-2xl leading-relaxed">
              Chaque proposition ou chambre d'hôtel dispose de son propre bloc distinct. Cliquez sur un bloc ou sur la photo de profil pour ouvrir la vitrine complète de l'entreprise et voir toutes ses offres bien organisées.
            </p>
          </div>

          <button
            onClick={() => setActiveView('explore')}
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#005C3E] hover:text-[#086F4B] transition-colors self-start sm:self-auto"
          >
            <span>Explorer toutes les offres ({postItems.length})</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* MOBILE ALIBABA VIEW: Compact 2-column grid (6 offers visible immediately) */}
        <div className="grid grid-cols-2 gap-2 sm:hidden mb-6">
          {postItems.slice(0, 8).map(({ service, pro }) => {
            const isFav = isPostFavorite(service.id);
            const photo = service.images?.[0] || service.featuredImage || pro.coverUrl || 'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=600&fit=crop&q=80';

            return (
              <div
                key={`mobile-${pro.id}-${service.id}`}
                onClick={() => onSelectPro(pro.id)}
                className="group bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs hover:shadow-md transition-all flex flex-col justify-between cursor-pointer active:scale-98"
              >
                <div>
                  {/* Photo container 110px square-like */}
                  <div className="relative h-28 w-full bg-slate-100 overflow-hidden">
                    <img 
                      src={photo} 
                      alt={service.title} 
                      className="w-full h-full object-cover" 
                    />
                    <div className="absolute top-1.5 right-1.5 flex items-center gap-1">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          togglePostFavorite(service.id);
                        }}
                        className="w-6 h-6 rounded-full bg-white/90 backdrop-blur-xs flex items-center justify-center text-slate-500 shadow-xs"
                      >
                        <Heart className={`w-3 h-3 ${isFav ? 'fill-red-500 text-red-500' : ''}`} />
                      </button>
                    </div>

                    <span className="absolute bottom-1.5 left-1.5 bg-[#005C3E] text-white px-1.5 py-0.5 rounded-md text-[10px] font-black shadow-xs">
                      {service.priceXAF.toLocaleString('fr-FR')} F
                    </span>
                  </div>

                  {/* Body */}
                  <div className="p-2 space-y-1">
                    <h4 className="font-extrabold text-[11px] text-slate-900 truncate leading-snug">
                      {service.title}
                    </h4>

                    {/* Pro line */}
                    <div className="flex items-center gap-1 text-[10px] text-slate-500 truncate">
                      <span className="font-medium truncate text-slate-700">{pro.name}</span>
                      {pro.isVerified && (
                        <ShieldCheck className="w-3 h-3 text-blue-600 fill-blue-100 shrink-0" />
                      )}
                    </div>
                  </div>
                </div>

                {/* Bottom WhatsApp CTA */}
                <div className="p-2 pt-0">
                  <button
                    type="button"
                    onClick={(e) => handleWhatsAppClick(e, pro, service)}
                    className="w-full py-1.5 px-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-[#005C3E] text-[10px] font-black flex items-center justify-center gap-1 border border-emerald-200/60"
                  >
                    <MessageSquare className="w-3 h-3" />
                    <span>WhatsApp</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* DESKTOP / TABLET VIEW: Full rich multi-photo proposition cards */}
        <div className="hidden sm:grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {postItems.slice(0, 9).map(({ service, pro }) => {
            const isFav = isPostFavorite(service.id);
            const photos = service.images && service.images.length > 0 
              ? service.images 
              : (service.featuredImage ? [service.featuredImage] : [pro.coverUrl || 'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=800&fit=crop&q=80']);

            return (
              <div
                key={`${pro.id}-${service.id}`}
                onClick={() => onSelectPro(pro.id)}
                className="group bg-white rounded-3xl border border-slate-200/90 hover:border-[#005C3E] hover:shadow-xl transition-all duration-300 overflow-hidden cursor-pointer flex flex-col justify-between"
              >
                <div>
                  {/* Instagram-Style Post Header */}
                  <div className="p-4 border-b border-slate-100 flex items-center justify-between gap-3 bg-slate-50/50">
                    <div 
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectPro(pro.id);
                      }}
                      className="flex items-center gap-3 cursor-pointer group/pro min-w-0"
                      title={`Cliquer pour ouvrir la page profil de ${pro.name}`}
                    >
                      <div className="w-11 h-11 rounded-2xl bg-white p-0.5 shadow-sm border border-slate-200 overflow-hidden shrink-0 group-hover/pro:scale-105 group-hover/pro:border-[#005C3E] transition-all ring-2 ring-emerald-500/20">
                        <img 
                          src={pro.logoUrl || pro.coverUrl} 
                          alt={pro.name} 
                          className="w-full h-full object-cover rounded-xl"
                        />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <h4 className="font-black text-xs text-slate-900 group-hover/pro:text-[#005C3E] transition-colors truncate">
                            {pro.name}
                          </h4>
                          {pro.isVerified && (
                            <span className="inline-flex items-center gap-1 text-[10px] font-black text-blue-700 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded-full shrink-0 shadow-2xs" title="Vendeur Vérifié">
                              <ShieldCheck className="w-3 h-3 text-blue-600 fill-blue-100" />
                              <span>Vérifié</span>
                            </span>
                          )}
                          <MetalBadge tier={pro.badgeMetal || pro.planTier} size="xs" />
                        </div>
                        <div className="flex items-center gap-2 text-[11px] text-slate-500 font-medium truncate mt-0.5">
                          <span className="truncate">{pro.city} ({pro.neighborhood})</span>
                          <span>•</span>
                          <span className="flex items-center text-amber-500 font-bold shrink-0">
                            <Star className="w-3 h-3 fill-amber-400 text-amber-400 mr-0.5" />
                            {pro.rating}
                          </span>
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        togglePostFavorite(service.id);
                      }}
                      className="w-8 h-8 rounded-full bg-white hover:bg-slate-100 flex items-center justify-center text-slate-400 hover:text-red-500 border border-slate-200 transition-colors shrink-0"
                      title="Aimer cette offre spécifique"
                    >
                      <Heart className={`w-4 h-4 ${isFav ? 'fill-red-500 text-red-500' : ''}`} />
                    </button>
                  </div>

                  {/* Post Image: Multi-Photo Block */}
                  <div className="relative bg-slate-100 overflow-hidden">
                    {photos.length > 1 ? (
                      <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100">
                        {photos.slice(0, 2).map((imgUrl, pIdx) => (
                          <div key={pIdx} className="relative h-44 rounded-2xl overflow-hidden bg-slate-200">
                            <img 
                              src={imgUrl} 
                              alt={`${service.title} - Vue ${pIdx + 1}`} 
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                            />
                            <span className="absolute bottom-1.5 left-1.5 text-[9px] font-black uppercase tracking-wider bg-black/75 backdrop-blur-md text-white px-2 py-0.5 rounded-md">
                              {pro.category.includes('Hôtel') 
                                ? (pIdx === 0 ? '📷 Chambre' : '🚿 Douche & SDB') 
                                : pro.category.includes('Restaurant') 
                                ? (pIdx === 0 ? '🍲 Plat' : '🥗 Détail') 
                                : `Photo ${pIdx + 1}`}
                            </span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="relative h-48 w-full bg-slate-200">
                        <img 
                          src={photos[0]} 
                          alt={service.title} 
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      </div>
                    )}

                    <div className="absolute top-3 right-3 flex items-center gap-1.5">
                      <span className="px-3 py-1 rounded-xl bg-[#005C3E] text-white font-black text-xs shadow-md">
                        {service.priceXAF.toLocaleString('fr-FR')} FCFA
                        {pro.category.includes('Hôtel') ? ' / nuit' : ''}
                      </span>
                    </div>

                    <span className="absolute top-3 left-3 bg-white/95 backdrop-blur-md px-2.5 py-1 rounded-lg text-[11px] font-bold text-slate-800 shadow-sm">
                      {service.category || pro.category}
                    </span>
                  </div>

                  <div className="p-5 pt-4 space-y-2">
                    <h3 className="font-black text-slate-900 text-base group-hover:text-[#005C3E] transition-colors leading-snug line-clamp-1">
                      {service.title}
                    </h3>

                    <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                      {service.description}
                    </p>

                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      {service.capacity && (
                        <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-[#005C3E] text-[10px] font-bold border border-emerald-100">
                          {service.capacity}
                        </span>
                      )}
                      {service.offerDetails?.slice(0, 3).map((detail, dIdx) => (
                        <span key={dIdx} className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[10px] font-medium flex items-center gap-1">
                          <CheckCircle2 className="w-2.5 h-2.5 text-[#005C3E]" />
                          {detail}
                        </span>
                      ))}
                    </div>

                    <div 
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectPro(pro.id);
                      }}
                      className="pt-2 text-[11px] text-[#005C3E] hover:text-[#086F4B] font-extrabold flex items-center justify-between cursor-pointer"
                    >
                      <span className="hover:underline">
                        Voir le profil et les {pro.services?.length || 1} offres de {pro.name} →
                      </span>
                      <span className="text-[10px] text-slate-400">
                        Ouvrir la page
                      </span>
                    </div>
                  </div>
                </div>

                <div className="p-4 pt-0 grid grid-cols-2 gap-2">
                  <button
                    onClick={(e) => handleWhatsAppClick(e, pro, service)}
                    className="py-2.5 px-3 rounded-xl text-xs font-bold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 transition-colors flex items-center justify-center gap-1.5"
                    title="Envoyer un message WhatsApp direct concernant cette proposition"
                  >
                    <MessageSquare className="w-3.5 h-3.5 text-emerald-600" />
                    WhatsApp
                  </button>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenBookingModal(pro, service);
                    }}
                    className="py-2.5 px-3 rounded-xl text-xs font-bold text-white bg-[#005C3E] hover:bg-[#086F4B] transition-colors flex items-center justify-center gap-1.5 shadow-sm"
                  >
                    Réserver
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
