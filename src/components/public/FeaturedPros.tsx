import React from 'react';
import { useApp } from '../../context/AppContext';
import { Professional, ServiceItem } from '../../types';
import { MetalBadge } from '../common/MetalBadge';
import { 
  Star, MapPin, ShieldCheck, MessageSquare, MessageCircle,
  Heart, CheckCircle2, Compass, ArrowRight
} from 'lucide-react';
import { PhotoGallery, PhotoZoom } from '../common/PhotoGallery';

interface FeaturedProsProps {
  onSelectPro: (proId: string) => void;
  onOpenBookingModal: (pro: Professional, service?: ServiceItem) => void;
  onOpenChat: (pro: Professional) => void;
}

export const FeaturedPros: React.FC<FeaturedProsProps> = ({ onSelectPro, onOpenBookingModal, onOpenChat }) => {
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
    <section className="bg-[#fbfaf7] py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-4">
          <div>
            <div className="mb-2 text-xs font-semibold tracking-[0.12em] text-[#28694f] uppercase">
              Les dernières offres
            </div>
            <h2 className="font-display text-3xl leading-tight tracking-[-0.025em] text-[#17241d] sm:text-4xl">
              De bonnes adresses à découvrir
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#657168]">
              Des services et offres publiés par les professionnels près de chez vous.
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
            const photos = (service.images?.length ? service.images : [service.featuredImage || pro.coverUrl || 'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=600&fit=crop&q=80']).slice(0, 5);

            return (
              <div
                key={`mobile-${pro.id}-${service.id}`}
                onClick={() => onSelectPro(pro.id)}
                className="group flex cursor-pointer flex-col justify-between overflow-hidden rounded-xl border border-[#e5e7e1] bg-white transition-colors hover:border-[#bac8bd]"
              >
                <div>
                  {/* Photo container 110px square-like */}
                  <div className="relative h-32 w-full overflow-hidden bg-[#eef0eb]">
                    <PhotoGallery images={photos} alt={service.title} className="h-full w-full" />
                    <div className="absolute top-1.5 right-1.5 flex items-center gap-1">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          togglePostFavorite(service.id);
                        }}
                        className="flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-slate-600 shadow-sm"
                      >
                        <Heart className={`w-3 h-3 ${isFav ? 'fill-red-500 text-red-500' : ''}`} />
                      </button>
                    </div>

                    <span className="absolute bottom-2 left-2 rounded-md bg-[#155b40] px-2 py-1 text-[10px] font-semibold text-white">
                      {service.priceXAF.toLocaleString('fr-FR')} F
                    </span>
                  </div>

                  {/* Body */}
                  <div className="space-y-1.5 p-2.5">
                    <h4 className="truncate text-xs font-semibold leading-snug text-slate-900">
                      {service.title}
                    </h4>

                    {/* Pro line */}
                    <div className="flex items-center gap-1 truncate text-[11px] text-slate-500">
                      <span className="font-medium truncate text-slate-700">{pro.name}</span>
                      {pro.isVerified && (
                        <ShieldCheck className="w-3 h-3 text-blue-600 fill-blue-100 shrink-0" />
                      )}
                    </div>
                  </div>
                </div>

                {/* Message in the site first; WhatsApp remains secondary. */}
                <div className="grid grid-cols-2 gap-1.5 px-2.5 pb-2.5">
                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); onOpenChat(pro); }}
                    className="flex min-h-9 items-center justify-center gap-1.5 rounded-lg bg-[#155b40] px-2 text-[11px] font-semibold text-white transition-colors hover:bg-[#104b34]"
                  >
                    <MessageSquare className="w-3 h-3" />
                    <span>Message</span>
                  </button>
                  <button
                    type="button"
                    onClick={(e) => handleWhatsAppClick(e, pro, service)}
                    className="flex min-h-9 w-full items-center justify-center gap-1.5 rounded-lg border border-[#dfe9e1] bg-[#f2f7f2] px-2 text-[11px] font-semibold text-[#205c40] transition-colors hover:bg-[#e8f1e9]"
                  >
                    <MessageCircle className="w-3 h-3" />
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
            const photos = (service.images && service.images.length > 0
              ? service.images 
              : [service.featuredImage || pro.coverUrl || 'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=800&fit=crop&q=80']).slice(0, 5);

            return (
              <div
                key={`${pro.id}-${service.id}`}
                onClick={() => onSelectPro(pro.id)}
                className="group flex cursor-pointer flex-col justify-between overflow-hidden rounded-2xl border border-[#e4e7e0] bg-white transition-[border-color,box-shadow] duration-200 hover:border-[#bdcbbf] hover:shadow-md"
              >
                <div>
                  {/* Instagram-Style Post Header */}
                  <div className="flex items-center justify-between gap-3 border-b border-[#eceee8] bg-[#fbfbf8] p-4">
                    <div 
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectPro(pro.id);
                      }}
                      className="flex items-center gap-3 cursor-pointer group/pro min-w-0"
                      title={`Cliquer pour ouvrir la page profil de ${pro.name}`}
                    >
                      <div className="h-11 w-11 shrink-0 overflow-hidden rounded-xl border border-[#e5e8e1] bg-white">
                        <PhotoZoom src={pro.logoUrl || pro.coverUrl || '/media-placeholder.svg'} alt={`Photo de profil de ${pro.name}`} className="h-full w-full" imageClassName="h-full w-full rounded-xl object-cover" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <h4 className="font-black text-xs text-slate-900 group-hover/pro:text-[#005C3E] transition-colors truncate">
                            {pro.name}
                          </h4>
                          {pro.isVerified && (
                            <span className="inline-flex shrink-0 items-center gap-1 rounded-md border border-blue-100 bg-blue-50 px-2 py-0.5 text-[10px] font-semibold text-blue-700" title="Vendeur Vérifié">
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
                    <PhotoGallery images={photos} alt={service.title} className="h-48 w-full" />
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

                <div className="p-4 pt-0 grid grid-cols-3 gap-2">
                  <button
                    onClick={(e) => { e.stopPropagation(); onOpenChat(pro); }}
                    className="py-2.5 px-2 rounded-xl text-xs font-bold text-white bg-[#155b40] hover:bg-[#104b34] transition-colors flex items-center justify-center gap-1.5"
                    title="Discuter dans la messagerie PAGE237"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    Message
                  </button>
                  <button
                    onClick={(e) => handleWhatsAppClick(e, pro, service)}
                    className="py-2.5 px-2 rounded-xl text-xs font-semibold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 transition-colors flex items-center justify-center gap-1"
                    title="Contacter sur WhatsApp"
                  >
                    <MessageCircle className="w-3.5 h-3.5 text-emerald-600" />
                    WhatsApp
                  </button>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenBookingModal(pro, service);
                    }}
                    className="py-2.5 px-2 rounded-xl text-xs font-semibold text-[#155b40] bg-[#eff5ef] hover:bg-[#e5efe6] transition-colors flex items-center justify-center gap-1 shadow-sm"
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
