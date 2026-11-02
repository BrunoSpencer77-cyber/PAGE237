import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Professional, ServiceItem } from '../../types';
import { 
  X, MapPin, Phone, MessageSquare, Star, ShieldCheck, 
  Clock, Share2, AlertTriangle, Calendar, Check, Send, Heart,
  Building, CheckCircle2, DollarSign, Compass, Video, Play, Sparkles
} from 'lucide-react';
import { MetalBadge } from '../common/MetalBadge';

interface ProfessionalDetailModalProps {
  proId: string | null;
  onClose: () => void;
  onOpenBooking: (pro: Professional, service?: ServiceItem) => void;
  onOpenQuote: (pro: Professional) => void;
  onOpenChat: (pro: Professional) => void;
}

export const ProfessionalDetailModal: React.FC<ProfessionalDetailModalProps> = ({
  proId, onClose, onOpenBooking, onOpenQuote, onOpenChat
}) => {
  const { 
    professionals, reviews, favorites, toggleFavorite, 
    logInteraction, createReview, createReport, currentUser, openLocationModal 
  } = useApp();

  const pro = professionals.find(p => p.id === proId);

  const [copiedLink, setCopiedLink] = useState(false);
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [reportReason, setReportReason] = useState('');
  const [reportSent, setReportSent] = useState(false);

  // Review submission state
  const [newRating, setNewRating] = useState(5);
  const [newComment, setNewComment] = useState('');
  const [reviewSubmitted, setReviewSubmitted] = useState(false);

  // Service showcase organization filter
  const [selectedServiceCategory, setSelectedServiceCategory] = useState<string>('ALL');
  const [serviceSearch, setServiceSearch] = useState('');

  if (!pro) return null;

  const proReviews = reviews.filter(r => r.professionalId === pro.id && r.status === 'APPROVED');
  const isFav = favorites.includes(pro.id);

  const handleShare = () => {
    navigator.clipboard?.writeText(window.location.href);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  const handlePhoneClick = () => {
    logInteraction(pro.id, 'phone_click');
    window.open(`tel:${pro.phone}`, '_blank');
  };

  const handleWhatsAppClick = () => {
    logInteraction(pro.id, 'whatsapp_click');
    const cleanNumber = pro.phone.replace(/\D/g, '');
    window.open(`https://wa.me/${cleanNumber}?text=Bonjour%20${encodeURIComponent(pro.name)}%2C%20je%20vous%20contacte%20depuis%20la%20plateforme%20PAGE_237`, '_blank');
  };

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    createReview(pro.id, newRating, newComment);
    setReviewSubmitted(true);
    setNewComment('');
  };

  const handleSubmitReport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportReason.trim()) return;
    createReport('PROFESSIONAL', pro.id, pro.name, reportReason);
    setReportSent(true);
    setTimeout(() => {
      setReportSent(false);
      setReportModalOpen(false);
      setReportReason('');
    }, 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-4xl bg-white rounded-3xl shadow-2xl overflow-hidden my-6 border border-slate-200">
        {/* Close Button */}
        <button
          onClick={onClose}
          aria-label="Fermer la fiche"
          className="absolute top-4 right-4 z-20 w-10 h-10 rounded-full bg-white/90 backdrop-blur-md shadow-md flex items-center justify-center text-slate-700 hover:text-black hover:bg-white transition-all"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Cover Banner */}
        <div className="relative h-64 sm:h-80 w-full bg-slate-900">
          <img 
            src={pro.coverUrl || 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1200&h=400&fit=crop&q=80'} 
            alt={pro.name}
            className="w-full h-full object-cover opacity-90"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/30"></div>

          {/* Quick Actions top-left */}
          <div className="absolute top-4 left-4 flex items-center gap-2">
            <span className="bg-white/95 backdrop-blur-md px-3 py-1 rounded-full text-xs font-bold text-slate-800 shadow-sm">
              {pro.category}
            </span>
            {pro.isVerified && (
              <span className="bg-[#005C3E] text-white px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1 shadow-sm">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" />
                Vérifié
              </span>
            )}
            <MetalBadge tier={pro.badgeMetal || pro.planTier} size="xs" />
          </div>

          {/* Business identity inside banner */}
          <div className="absolute bottom-6 left-6 right-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4 text-white">
            <div className="flex items-center gap-4">
              <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-white p-1.5 shadow-xl border-2 border-white/80 overflow-hidden shrink-0">
                <img 
                  src={pro.logoUrl || pro.coverUrl} 
                  alt={pro.name} 
                  className="w-full h-full object-cover rounded-xl"
                />
              </div>
              <div>
                <h1 className="text-xl sm:text-3xl font-extrabold tracking-tight drop-shadow-md">
                  {pro.name}
                </h1>
                <div className="flex flex-wrap items-center gap-2 mt-1 text-xs sm:text-sm text-emerald-200 font-medium">
                  <MapPin className="w-4 h-4 text-[#E5A910] shrink-0" />
                  <span>{pro.city} — {pro.neighborhood} ({pro.address})</span>
                  <button
                    type="button"
                    onClick={() => openLocationModal(pro)}
                    className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/20 hover:bg-white/30 text-white text-[11px] font-bold backdrop-blur-md transition-colors border border-white/20 shadow-xs"
                    title="Voir la localisation géographique sur la carte Google Map"
                  >
                    <Compass className="w-3.5 h-3.5 text-[#E5A910]" />
                    Localisation (Carte)
                  </button>
                </div>
              </div>
            </div>

            {/* Favorite & Share buttons */}
            <div className="flex items-center gap-2 self-end sm:self-auto">
              <button
                onClick={() => toggleFavorite(pro.id)}
                className={`p-2.5 rounded-xl backdrop-blur-md transition-colors ${isFav ? 'bg-red-500 text-white' : 'bg-white/20 text-white hover:bg-white/30'}`}
                title="Favoris"
              >
                <Heart className={`w-5 h-5 ${isFav ? 'fill-white' : ''}`} />
              </button>
              <button
                onClick={handleShare}
                className="p-2.5 rounded-xl bg-white/20 hover:bg-white/30 text-white backdrop-blur-md transition-colors"
                title="Partager"
              >
                {copiedLink ? <Check className="w-5 h-5 text-emerald-300" /> : <Share2 className="w-5 h-5" />}
              </button>
              <button
                onClick={() => setReportModalOpen(true)}
                className="p-2.5 rounded-xl bg-white/20 hover:bg-white/30 text-white backdrop-blur-md transition-colors"
                title="Signaler un problème"
              >
                <AlertTriangle className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-6 sm:p-8 space-y-8 max-h-[calc(90vh-320px)] overflow-y-auto">
          {/* Main Action Bar */}
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/90 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <button
              onClick={handleWhatsAppClick}
              className="py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-sm transition-all"
            >
              <MessageSquare className="w-4 h-4" />
              WhatsApp direct
            </button>

            <button
              onClick={handlePhoneClick}
              className="py-3 px-4 rounded-xl bg-slate-900 hover:bg-black text-white font-bold text-xs flex items-center justify-center gap-2 shadow-sm transition-all"
            >
              <Phone className="w-4 h-4 text-[#E5A910]" />
              {pro.phone}
            </button>

            <button
              onClick={() => onOpenBooking(pro)}
              className="py-3 px-4 rounded-xl bg-[#005C3E] hover:bg-[#086F4B] text-white font-bold text-xs flex items-center justify-center gap-2 shadow-sm transition-all"
            >
              <Calendar className="w-4 h-4" />
              Prendre RDV
            </button>

            <button
              onClick={() => onOpenQuote(pro)}
              className="py-3 px-4 rounded-xl bg-[#E5A910] hover:bg-[#D49800] text-slate-950 font-bold text-xs flex items-center justify-center gap-2 shadow-sm transition-all"
            >
              <DollarSign className="w-4 h-4" />
              Demander un devis
            </button>
          </div>

          {/* Description & Hours */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-4">
              <h2 className="text-lg font-bold text-slate-900">À propos de l'établissement</h2>
              <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                {pro.description}
              </p>

              {/* Establishments / Branches if any */}
              {pro.establishments && pro.establishments.length > 0 && (
                <div className="mt-4 pt-4 border-t border-slate-100">
                  <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                    Agences & Établissements secondaires
                  </h3>
                  {pro.establishments.map(e => (
                    <div key={e.id} className="text-xs text-slate-600 flex items-center gap-2">
                      <Building className="w-3.5 h-3.5 text-[#005C3E]" />
                      <span><strong>{e.name}</strong> — {e.address}, {e.city} ({e.phone})</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Practical information card */}
            <div className="bg-slate-50 rounded-2xl p-5 border border-slate-200/80 space-y-3">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#005C3E]" />
                Horaires d'ouverture
              </h3>
              <p className="text-xs text-slate-600 font-medium">
                {pro.businessHours}
              </p>

              <div className="pt-3 border-t border-slate-200 text-xs space-y-2">
                <div className="flex justify-between">
                  <span className="text-slate-500">Ville :</span>
                  <span className="font-semibold text-slate-900">{pro.city}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Quartier :</span>
                  <span className="font-semibold text-slate-900">{pro.neighborhood}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">Statut vérification :</span>
                  <div className="flex items-center gap-1.5">
                    <span className="font-bold text-[#005C3E]">
                      {pro.isVerified ? 'Vérifié' : 'En cours d\'examen'}
                    </span>
                    <MetalBadge tier={pro.badgeMetal || pro.planTier} size="xs" />
                  </div>
                </div>
              </div>

              <button
                onClick={() => onOpenChat(pro)}
                className="w-full mt-3 py-2 px-3 bg-white border border-slate-300 hover:border-[#005C3E] rounded-xl text-xs font-bold text-slate-800 flex items-center justify-center gap-2 transition-colors"
              >
                <MessageSquare className="w-4 h-4 text-[#005C3E]" />
                Messagerie privée interne
              </button>
            </div>
          </div>

          {/* Authentic Vendor Presentation Video (30s to 90s, Alibaba-style) */}
          {pro.videoUrl && (
            <div className="bg-gradient-to-r from-slate-900 to-slate-950 rounded-3xl p-5 sm:p-6 text-white border border-slate-800 shadow-md space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-red-600 flex items-center justify-center text-white shrink-0 shadow-md">
                    <Video className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-extrabold text-base text-white">Vidéo Authentifiée du Vendeur</h3>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-[#E5A910] text-slate-950">
                        Style Alibaba (+237)
                      </span>
                    </div>
                    <p className="text-xs text-slate-400">
                      Vérifiez par vous-même les installations, l'équipe et les locaux certifiés par PAGE_237.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-xs font-bold text-emerald-400 bg-emerald-950/60 border border-emerald-800/60 px-3 py-1.5 rounded-xl self-start sm:self-auto">
                  <ShieldCheck className="w-4 h-4 text-[#E5A910]" />
                  <span>Durée conforme : {pro.videoDurationSeconds || 45} sec (30s - 90s)</span>
                </div>
              </div>

              {/* Embedded Video */}
              <div className="relative aspect-video max-w-2xl mx-auto rounded-2xl overflow-hidden bg-black shadow-inner border border-white/10">
                <video 
                  src={pro.videoUrl} 
                  controls 
                  className="w-full h-full object-contain"
                  poster={pro.coverUrl}
                />
              </div>

              {pro.videoTitle && (
                <p className="text-center text-xs text-slate-300 italic">
                  « {pro.videoTitle} »
                </p>
              )}
            </div>
          )}

          {/* Services Catalog with Multi-Photo Blocks & Pricing in FCFA */}
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div>
                <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-[#E5A910]" />
                  <span>Vitrine & Catalogue des Prestations ({pro.services.length})</span>
                </h2>
                <p className="text-xs text-slate-500">
                  Toutes les offres de l'établissement classées et détaillées avec photos complètes.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-[#005C3E] bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
                  Franc CFA BEAC (XAF)
                </span>
              </div>
            </div>

            {/* Filter and Search Bar for Company Offerings */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-slate-50 p-2.5 rounded-2xl border border-slate-200">
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 text-xs">
                <button
                  type="button"
                  onClick={() => setSelectedServiceCategory('ALL')}
                  className={`px-3 py-1.5 rounded-xl font-bold transition-colors shrink-0 ${
                    selectedServiceCategory === 'ALL'
                      ? 'bg-[#005C3E] text-white shadow-xs'
                      : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  Toutes ({pro.services.length})
                </button>
                {pro.category.includes('Hôtel') ? (
                  <>
                    <button
                      type="button"
                      onClick={() => setSelectedServiceCategory('CHAMBRE')}
                      className={`px-3 py-1.5 rounded-xl font-bold transition-colors shrink-0 ${
                        selectedServiceCategory === 'CHAMBRE'
                          ? 'bg-[#005C3E] text-white shadow-xs'
                          : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      Chambres & Hébergement
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedServiceCategory('SUITE')}
                      className={`px-3 py-1.5 rounded-xl font-bold transition-colors shrink-0 ${
                        selectedServiceCategory === 'SUITE'
                          ? 'bg-[#005C3E] text-white shadow-xs'
                          : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      Suites & VIP
                    </button>
                  </>
                ) : null}
              </div>

              <input
                type="text"
                placeholder="Rechercher une offre ou chambre..."
                value={serviceSearch}
                onChange={(e) => setServiceSearch(e.target.value)}
                className="px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-xl focus:border-[#005C3E] focus:outline-none sm:w-60"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {pro.services
                .filter((srv) => {
                  if (selectedServiceCategory === 'CHAMBRE' && !srv.title.toLowerCase().includes('chambre') && !srv.title.toLowerCase().includes('standard') && !srv.title.toLowerCase().includes('confort')) return false;
                  if (selectedServiceCategory === 'SUITE' && !srv.title.toLowerCase().includes('suite') && !srv.title.toLowerCase().includes('vip') && !srv.title.toLowerCase().includes('luxe')) return false;
                  if (serviceSearch && !srv.title.toLowerCase().includes(serviceSearch.toLowerCase()) && !srv.description.toLowerCase().includes(serviceSearch.toLowerCase())) return false;
                  return true;
                })
                .map((srv) => {
                const photos = srv.images && srv.images.length > 0 ? srv.images : (srv.featuredImage ? [srv.featuredImage] : []);

                return (
                  <div 
                    key={srv.id}
                    className="bg-white rounded-2xl border border-slate-200 hover:border-[#005C3E] transition-all overflow-hidden flex flex-col justify-between shadow-xs"
                  >
                    <div>
                      {/* MULTI-PHOTO BLOCK IF AVAILABLE (e.g. Hotel Room + Shower in one block) */}
                      {photos.length > 1 ? (
                        <div className="grid grid-cols-2 gap-1 p-1.5 bg-slate-100">
                          {photos.slice(0, 2).map((imgUrl: string, pIdx: number) => (
                            <div key={pIdx} className="relative h-32 rounded-xl overflow-hidden bg-slate-200">
                              <img src={imgUrl} alt={`${srv.title} - Photo ${pIdx + 1}`} className="w-full h-full object-cover" />
                              <span className="absolute bottom-1.5 left-1.5 text-[9px] font-black uppercase tracking-wider bg-black/70 backdrop-blur-md text-white px-1.5 py-0.5 rounded">
                                {pro.category.includes('Hôtel') 
                                  ? (pIdx === 0 ? 'Chambre' : 'Douche / SDB') 
                                  : pro.category.includes('Restaurant') 
                                  ? (pIdx === 0 ? 'Plat' : 'Accompagnement') 
                                  : `Vue ${pIdx + 1}`}
                              </span>
                            </div>
                          ))}
                        </div>
                      ) : photos.length === 1 ? (
                        <div className="h-32 w-full overflow-hidden bg-slate-100">
                          <img src={photos[0]} alt={srv.title} className="w-full h-full object-cover" />
                        </div>
                      ) : null}

                      <div className="p-4 space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="font-bold text-sm text-slate-900 leading-snug">{srv.title}</h4>
                          <span className="font-black text-sm text-[#005C3E] shrink-0">
                            {srv.priceXAF.toLocaleString('fr-FR')} XAF
                          </span>
                        </div>

                        <p className="text-xs text-slate-500 leading-relaxed">{srv.description}</p>
                        
                        {/* Capacity and details */}
                        {srv.capacity && (
                          <p className="text-[11px] font-bold text-slate-700">Capacité : {srv.capacity}</p>
                        )}

                        {srv.offerDetails && srv.offerDetails.length > 0 && (
                          <div className="flex flex-wrap gap-1 pt-1">
                            {srv.offerDetails.map((detail: string, dIdx: number) => (
                              <span key={dIdx} className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-[10px] font-medium flex items-center gap-1">
                                <CheckCircle2 className="w-3 h-3 text-[#005C3E]" />
                                {detail}
                              </span>
                            ))}
                          </div>
                        )}

                        {/* Location indicator for this specific service */}
                        <div className="flex flex-wrap items-center gap-2 pt-1 text-xs text-slate-400 font-medium">
                          <span className="flex items-center gap-1 text-slate-600">
                            <MapPin className="w-3 h-3 text-[#E5A910]" />
                            {pro.city} ({pro.neighborhood})
                          </span>
                          <span>•</span>
                          <span>Durée : ~{srv.durationMinutes} min</span>
                          {srv.isQuoteRequired && <span className="text-amber-600 font-semibold">• Devis conseillé</span>}
                        </div>
                      </div>
                    </div>

                    <div className="p-4 pt-0 border-t border-slate-100 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => openLocationModal(pro, srv.title)}
                        className="px-2.5 py-1.5 rounded-lg border border-slate-200 hover:border-[#005C3E] text-slate-700 hover:text-[#005C3E] bg-slate-50 hover:bg-emerald-50 text-xs font-bold transition-all flex items-center gap-1"
                        title="Voir la localisation géographique sur la carte Google Map"
                      >
                        <Compass className="w-3.5 h-3.5 text-[#005C3E]" />
                        Carte
                      </button>
                      <button
                        onClick={() => onOpenBooking(pro, srv)}
                        className="text-xs font-bold text-white bg-[#005C3E] hover:bg-[#086F4B] px-4 py-1.5 rounded-lg transition-colors shadow-xs"
                      >
                        Réserver cette offre
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Reviews Section */}
          <div className="space-y-6 pt-4 border-t border-slate-200">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Avis et retours d'expérience clients ({proReviews.length})
                </h2>
                <div className="flex items-center gap-2 mt-1 text-xs">
                  <div className="flex items-center text-amber-500">
                    <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                    <span className="ml-1 font-bold text-slate-900">{pro.rating} sur 5</span>
                  </div>
                  <span className="text-slate-400">•</span>
                  <span className="text-slate-500">Note certifiée</span>
                </div>
              </div>
            </div>

            {/* Existing Reviews List */}
            {proReviews.length === 0 ? (
              <p className="text-xs text-slate-500 italic bg-slate-50 p-4 rounded-xl text-center">
                Aucun avis pour le moment. Soyez le premier client à partager votre expérience !
              </p>
            ) : (
              <div className="space-y-4">
                {proReviews.map((r) => (
                  <div key={r.id} className="bg-slate-50 p-4 rounded-2xl border border-slate-200/80 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs text-slate-900">{r.clientName}</span>
                      <div className="flex items-center text-amber-500">
                        {Array.from({ length: r.rating }).map((_, i) => (
                          <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                        ))}
                      </div>
                    </div>
                    <p className="text-xs text-slate-700 leading-relaxed">{r.comment}</p>
                    {r.proReply && (
                      <div className="mt-2 pt-2 border-t border-slate-200/80 pl-3 border-l-2 border-[#005C3E] text-xs">
                        <span className="font-bold text-[#005C3E]">Réponse du professionnel :</span>
                        <p className="text-slate-600 mt-0.5">{r.proReply}</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Leave a Review Form */}
            <form onSubmit={handleSubmitReview} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
              <h3 className="text-sm font-bold text-slate-900">Partager votre avis sur cet établissement</h3>

              {reviewSubmitted ? (
                <div className="p-3 bg-emerald-50 text-emerald-800 rounded-xl text-xs flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Merci ! Votre avis a été enregistré avec succès sur PAGE_237.</span>
                </div>
              ) : (
                <>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-500 font-medium">Votre note :</span>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <button
                          key={s}
                          type="button"
                          onClick={() => setNewRating(s)}
                          className="p-1 hover:scale-110 transition-transform"
                        >
                          <Star className={`w-5 h-5 ${s <= newRating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'}`} />
                        </button>
                      ))}
                    </div>
                  </div>

                  <textarea
                    rows={3}
                    placeholder="Décrivez la qualité du service, l'accueil, les délais et votre satisfaction..."
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    className="w-full text-xs p-3 rounded-xl border border-slate-200 focus:outline-none focus:border-[#005C3E]"
                    required
                  />

                  <button
                    type="submit"
                    className="px-4 py-2 bg-[#005C3E] text-white text-xs font-bold rounded-xl hover:bg-[#086F4B] transition-colors"
                  >
                    Publier mon avis
                  </button>
                </>
              )}
            </form>
          </div>
        </div>

        {/* Modal Signalement */}
        {reportModalOpen && (
          <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/60">
            <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-red-500" />
                Signaler cette fiche professionnelle
              </h3>
              <p className="text-xs text-slate-600">
                Aidez-nous à maintenir un annuaire de qualité. Les signalements sont examinés manuellement par nos modérateurs.
              </p>

              {reportSent ? (
                <div className="p-3 bg-emerald-50 text-emerald-800 rounded-xl text-xs flex items-center gap-2 font-bold">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  Signalement transmis à l'équipe de modération.
                </div>
              ) : (
                <form onSubmit={handleSubmitReport} className="space-y-3">
                  <textarea
                    rows={4}
                    placeholder="Motif (ex: coordonnées inexactes, horaires non respectés, usurpation...)"
                    value={reportReason}
                    onChange={(e) => setReportReason(e.target.value)}
                    className="w-full p-3 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-red-500"
                    required
                  />
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setReportModalOpen(false)}
                      className="px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-100 rounded-lg"
                    >
                      Annuler
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-1.5 text-xs font-bold text-white bg-red-600 hover:bg-red-700 rounded-lg"
                    >
                      Envoyer le signalement
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
