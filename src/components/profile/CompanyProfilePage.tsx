import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Professional, ServiceItem } from '../../types';
import { MetalBadge } from '../common/MetalBadge';
import { 
  ArrowLeft, MapPin, Phone, MessageSquare, Star, ShieldCheck, 
  Clock, Share2, AlertTriangle, Calendar, Check, Send, Heart,
  Building, CheckCircle2, DollarSign, Compass, Video, Play, Sparkles,
  Layers, Search, CheckCircle, ExternalLink, HelpCircle
} from 'lucide-react';

interface CompanyProfilePageProps {
  proId: string | null;
  onBack: () => void;
  onOpenBooking: (pro: Professional, service?: ServiceItem) => void;
  onOpenQuote: (pro: Professional) => void;
  onOpenChat: (pro: Professional) => void;
}

export const CompanyProfilePage: React.FC<CompanyProfilePageProps> = ({
  proId,
  onBack,
  onOpenBooking,
  onOpenQuote,
  onOpenChat
}) => {
  const { 
    professionals, reviews, favorites, toggleFavorite, 
    logInteraction, createReview, createReport, currentUser, openLocationModal 
  } = useApp();

  const pro = professionals.find(p => p.id === proId) || professionals[0];

  const [activeTab, setActiveTab] = useState<'posts' | 'video' | 'catalog' | 'reviews'>('posts');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [copiedLink, setCopiedLink] = useState(false);

  // Review submission
  const [newRating, setNewRating] = useState(5);
  const [newComment, setNewComment] = useState('');
  const [reviewSubmitted, setReviewSubmitted] = useState(false);

  // Report modal
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [reportReason, setReportReason] = useState('');
  const [reportSent, setReportSent] = useState(false);

  if (!pro) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center p-6 text-center">
        <Building className="w-16 h-16 text-slate-300 mb-4" />
        <h2 className="text-xl font-bold text-slate-800">Établissement introuvable</h2>
        <p className="text-slate-500 text-sm mt-1 max-w-md">
          Cette entreprise n'existe pas ou a été désactivée pour non-renouvellement de son abonnement.
        </p>
        <button
          onClick={onBack}
          className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#005C3E] text-white font-bold text-sm shadow hover:bg-[#086F4B] transition-all"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Retour au fil des publications</span>
        </button>
      </div>
    );
  }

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

  const handleWhatsAppClick = (customServiceTitle?: string, price?: number) => {
    logInteraction(pro.id, 'whatsapp_click');
    const cleanNumber = pro.phone.replace(/\D/g, '');
    let text = `Bonjour ${pro.name}, je vous contacte depuis la plateforme PAGE_237.`;
    if (customServiceTitle) {
      text = `Bonjour ${pro.name}, je vous contacte depuis PAGE_237 au sujet de votre offre "${customServiceTitle}"${price ? ` (${price.toLocaleString('fr-FR')} FCFA)` : ''}. Est-elle disponible ?`;
    }
    window.open(`https://wa.me/${cleanNumber}?text=${encodeURIComponent(text)}`, '_blank');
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

  // Extract unique categories from pro's services
  const serviceCategories = Array.from(
    new Set((pro.services || []).map(s => s.category).filter(Boolean))
  );

  // Filtered services
  const filteredServices = (pro.services || []).filter(srv => {
    const matchesCat = selectedCategory === 'ALL' || srv.category === selectedCategory;
    const matchesQuery = searchQuery === '' || 
      srv.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      srv.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesQuery;
  });

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      {/* Sticky Sub-Header Navigation Bar */}
      <div className="sticky top-14 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-4">
          <button
            onClick={onBack}
            className="group inline-flex items-center gap-2.5 px-4 py-2 rounded-2xl bg-white hover:bg-emerald-50/70 border border-slate-200/90 hover:border-emerald-300 text-xs sm:text-sm font-black text-slate-700 hover:text-[#005C3E] shadow-2xs hover:shadow-sm transition-all duration-200 cursor-pointer active:scale-95"
          >
            <div className="w-6 h-6 rounded-lg bg-emerald-50 text-[#005C3E] group-hover:bg-[#005C3E] group-hover:text-white flex items-center justify-center transition-colors">
              <ArrowLeft className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-0.5" />
            </div>
            <span>Retour aux annonces & publications</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={handleShare}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 shadow-sm transition-all"
            >
              <Share2 className="w-3.5 h-3.5 text-slate-500" />
              <span>{copiedLink ? 'Lien copié !' : 'Partager'}</span>
            </button>

            <button
              onClick={() => toggleFavorite(pro.id)}
              className={`p-2 rounded-xl border transition-all ${
                isFav 
                  ? 'bg-rose-50 border-rose-200 text-rose-600 shadow-sm' 
                  : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'
              }`}
              title={isFav ? 'Retirer des favoris' : 'Enregistrer'}
            >
              <Heart className={`w-4 h-4 ${isFav ? 'fill-rose-500 text-rose-500' : ''}`} />
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        {/* Instagram-Style Profile Header Card */}
        <div className="bg-white rounded-3xl border border-slate-200 shadow-md overflow-hidden mb-8">
          {/* Cover Banner */}
          <div className="relative h-56 sm:h-72 md:h-80 w-full bg-slate-900 overflow-hidden">
            <img 
              src={pro.coverUrl || 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=1200&h=400&fit=crop&q=80'} 
              alt={pro.name}
              className="w-full h-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent"></div>

            {/* Verification Badge & Category on Cover */}
            <div className="absolute top-4 left-4 flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-[#005C3E] text-white shadow-md flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" />
                Vérifié
              </span>

              <span className="px-3 py-1 rounded-full text-xs font-bold bg-white/90 backdrop-blur-md text-slate-800 shadow-sm">
                {pro.category}
              </span>
            </div>
          </div>

          {/* Profile Identity Details (Instagram Profile Header Layout) */}
          <div className="px-5 sm:px-8 pb-8 pt-4">
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 mb-6">
              {/* Left Column: Avatar + Names cleanly separated from cover */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
                {/* Circular Avatar / Logo with Green Ring (only avatar overlaps cover) */}
                <div className="-mt-16 sm:-mt-20 relative w-28 h-28 sm:w-36 sm:h-36 rounded-3xl overflow-hidden bg-white border-4 border-white shadow-2xl shrink-0 ring-4 ring-[#005C3E]/20">
                  <img 
                    src={pro.logoUrl || 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=300&h=300&fit=crop&q=80'} 
                    alt={pro.name}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute bottom-1 right-1 bg-[#005C3E] text-white p-1 rounded-full border-2 border-white shadow">
                    <ShieldCheck className="w-4 h-4 text-emerald-300" />
                  </div>
                </div>

                <div className="space-y-1.5 pt-2 sm:pt-0">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                      {pro.name}
                    </h1>
                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-50 text-[#005C3E] text-xs font-black border border-emerald-300 shadow-xs">
                      <ShieldCheck className="w-3.5 h-3.5 text-[#005C3E]" />
                      Vérifié
                    </span>
                    <MetalBadge tier={pro.badgeMetal || pro.planTier} size="md" />
                  </div>

                  <p className="text-xs sm:text-sm font-semibold text-slate-600 flex items-center gap-1.5 flex-wrap">
                    <MapPin className="w-4 h-4 text-[#005C3E] shrink-0" />
                    <span>{pro.city} — {pro.neighborhood} ({pro.address})</span>
                  </p>
                </div>
              </div>

              {/* Instagram-Style Primary Action Buttons */}
              <div className="flex flex-wrap items-center gap-2.5 pt-2">
                <button
                  onClick={() => handleWhatsAppClick()}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-[#25D366] hover:bg-[#1ebd5a] text-white font-extrabold text-sm shadow-md transition-all active:scale-95"
                >
                  <MessageSquare className="w-4 h-4 fill-white" />
                  <span>WhatsApp direct</span>
                </button>

                <button
                  onClick={handlePhoneClick}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-[#005C3E] hover:bg-[#086F4B] text-white font-bold text-sm shadow-md transition-all active:scale-95"
                >
                  <Phone className="w-4 h-4" />
                  <span>{pro.phone}</span>
                </button>

                <button
                  onClick={() => openLocationModal(pro)}
                  className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-sm transition-all"
                  title="Voir l'emplacement sur la carte satellite"
                >
                  <Compass className="w-4 h-4 text-[#005C3E]" />
                  <span className="hidden sm:inline">Carte GPS</span>
                </button>

                <button
                  onClick={() => onOpenChat(pro)}
                  className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-sm transition-all"
                  title="Message privé"
                >
                  <MessageSquare className="w-4 h-4 text-slate-600" />
                  <span className="hidden sm:inline">Message</span>
                </button>
              </div>
            </div>

            {/* Instagram-Style Stats Bar */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 py-4 px-5 bg-slate-50 rounded-2xl border border-slate-100 mb-6">
              <div className="text-center sm:text-left">
                <div className="text-xl sm:text-2xl font-black text-slate-900">
                  {pro.services ? pro.services.length : 0}
                </div>
                <div className="text-xs text-slate-500 font-medium">Chambres & Postes</div>
              </div>

              <div className="text-center sm:text-left">
                <div className="text-xl sm:text-2xl font-black text-[#B45309] flex items-center justify-center sm:justify-start gap-1">
                  <span>{pro.rating || 4.9}</span>
                  <Star className="w-4 h-4 fill-[#E5A910] text-[#E5A910]" />
                </div>
                <div className="text-xs text-slate-500 font-medium">{pro.reviewCount || 1} avis certifiés</div>
              </div>

              <div className="text-center sm:text-left">
                <div className="text-xl sm:text-2xl font-black text-[#005C3E]">
                  24h/24
                </div>
                <div className="text-xs text-slate-500 font-medium">Réception & Service</div>
              </div>

              <div className="text-center sm:text-left">
                <div className="text-xl sm:text-2xl font-black text-emerald-600 flex items-center justify-center sm:justify-start gap-1">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                  <span>Certifié</span>
                </div>
                <div className="text-xs text-slate-500 font-medium">Vérifié</div>
              </div>
            </div>

            {/* Bio & Details */}
            <div className="space-y-4">
              <p className="text-sm sm:text-base text-slate-700 leading-relaxed font-normal">
                {pro.description}
              </p>

              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-600 pt-2 border-t border-slate-100">
                <div className="flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-[#005C3E]" />
                  <span><strong>Horaires :</strong> {pro.businessHours || 'Lun - Dim : 24h/24'}</span>
                </div>

                <div className="flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-[#005C3E]" />
                  <span><strong>Adresse :</strong> {pro.address}, {pro.neighborhood}, {pro.city}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Instagram-Style Navigation Tabs (Publications / Vidéos / Grille tarifaire / Avis) */}
        <div className="flex border-b border-slate-200 mb-8 bg-white rounded-2xl shadow-sm p-1.5 gap-2">
          <button
            onClick={() => setActiveTab('posts')}
            className={`flex-1 py-3 px-3 rounded-xl text-xs sm:text-sm font-extrabold transition-all flex items-center justify-center gap-2 ${
              activeTab === 'posts'
                ? 'bg-[#005C3E] text-white shadow'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>Chambres & Propositions ({pro.services ? pro.services.length : 0})</span>
          </button>

          <button
            onClick={() => setActiveTab('video')}
            className={`flex-1 py-3 px-3 rounded-xl text-xs sm:text-sm font-extrabold transition-all flex items-center justify-center gap-2 ${
              activeTab === 'video'
                ? 'bg-[#005C3E] text-white shadow'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <Video className="w-4 h-4" />
            <span>Vidéo & Reels</span>
          </button>

          <button
            onClick={() => setActiveTab('catalog')}
            className={`flex-1 py-3 px-3 rounded-xl text-xs sm:text-sm font-extrabold transition-all flex items-center justify-center gap-2 ${
              activeTab === 'catalog'
                ? 'bg-[#005C3E] text-white shadow'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <DollarSign className="w-4 h-4" />
            <span>Tarifs & Services</span>
          </button>

          <button
            onClick={() => setActiveTab('reviews')}
            className={`flex-1 py-3 px-3 rounded-xl text-xs sm:text-sm font-extrabold transition-all flex items-center justify-center gap-2 ${
              activeTab === 'reviews'
                ? 'bg-[#005C3E] text-white shadow'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <Star className="w-4 h-4" />
            <span>Avis ({proReviews.length})</span>
          </button>
        </div>

        {/* TAB 1: INSTAGRAM GRID OF PROPOSITIONS / ROOMS */}
        {activeTab === 'posts' && (
          <div className="space-y-6">
            {/* Filter and Search inside company profile */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
              <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
                <button
                  onClick={() => setSelectedCategory('ALL')}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                    selectedCategory === 'ALL'
                      ? 'bg-[#005C3E] text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  Toutes les offres ({pro.services ? pro.services.length : 0})
                </button>
                {serviceCategories.map(cat => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                      selectedCategory === cat
                        ? 'bg-[#005C3E] text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="relative w-full sm:w-72">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Rechercher une chambre ou offre..."
                  className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:border-[#005C3E]"
                />
              </div>
            </div>

            {/* Grid of Distinct Rooms & Propositions */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredServices.map((service) => {
                const photos = service.images && service.images.length > 0
                  ? service.images
                  : (service.featuredImage ? [service.featuredImage] : [pro.coverUrl || 'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=800&fit=crop&q=80']);

                return (
                  <div
                    key={service.id}
                    className="bg-white rounded-3xl border border-slate-200/90 shadow-sm hover:shadow-xl hover:border-[#005C3E] transition-all duration-300 overflow-hidden flex flex-col justify-between"
                  >
                    <div>
                      {/* Multi-Photo Block (Photo 1 Chambre/Plat + Photo 2 Douche/Détail) */}
                      <div className="relative bg-slate-100 overflow-hidden">
                        {photos.length > 1 ? (
                          <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100">
                            {photos.slice(0, 2).map((imgUrl, pIdx) => (
                              <div key={pIdx} className="relative h-44 rounded-2xl overflow-hidden bg-slate-200">
                                <img 
                                  src={imgUrl} 
                                  alt={`${service.title} - Vue ${pIdx + 1}`} 
                                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-500" 
                                />
                                <span className="absolute bottom-1.5 left-1.5 text-[9px] font-black uppercase tracking-wider bg-black/75 backdrop-blur-md text-white px-2 py-0.5 rounded-md">
                                  {pro.category.includes('Hôtel') 
                                    ? (pIdx === 0 ? '📷 Chambre' : '🚿 Douche & SDB') 
                                    : pro.category.includes('Restaurant') 
                                    ? (pIdx === 0 ? '🍲 Plat' : '🥗 Détail') 
                                    : `Vue ${pIdx + 1}`}
                                </span>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="relative h-48 w-full bg-slate-200">
                            <img 
                              src={photos[0]} 
                              alt={service.title} 
                              className="w-full h-full object-cover hover:scale-105 transition-transform duration-500" 
                            />
                          </div>
                        )}

                        {/* Price Tag in FCFA */}
                        <div className="absolute top-3 right-3 flex items-center gap-1.5">
                          <span className="px-3 py-1 rounded-xl bg-[#005C3E] text-white font-black text-xs shadow-md">
                            {service.priceXAF.toLocaleString('fr-FR')} FCFA
                            {pro.category.includes('Hôtel') ? ' / nuit' : ''}
                          </span>
                        </div>

                        {/* Category tag */}
                        <span className="absolute top-3 left-3 bg-white/95 backdrop-blur-md px-2.5 py-1 rounded-lg text-[11px] font-bold text-slate-800 shadow-sm">
                          {service.category || pro.category}
                        </span>
                      </div>

                      {/* Content of the proposition */}
                      <div className="p-5">
                        <div className="flex items-center gap-2 mb-1.5 text-xs font-semibold text-slate-500">
                          {service.capacity && (
                            <span className="bg-slate-100 text-slate-700 px-2.5 py-0.5 rounded-md font-bold">
                              {service.capacity}
                            </span>
                          )}
                          <span>•</span>
                          <span>{pro.city} ({pro.neighborhood})</span>
                        </div>

                        <h3 className="text-base font-extrabold text-slate-900 leading-snug line-clamp-2 mb-2">
                          {service.title}
                        </h3>

                        <p className="text-xs text-slate-600 line-clamp-3 mb-4 leading-relaxed">
                          {service.description}
                        </p>

                        {/* Included Amenities Checklist */}
                        {service.offerDetails && service.offerDetails.length > 0 && (
                          <div className="space-y-1.5 mb-4 bg-slate-50 p-3 rounded-2xl border border-slate-100">
                            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                              Équipements & Prestations incluses :
                            </div>
                            {service.offerDetails.slice(0, 3).map((detail, idx) => (
                              <div key={idx} className="flex items-center gap-1.5 text-xs text-slate-700">
                                <CheckCircle className="w-3.5 h-3.5 text-[#005C3E] shrink-0" />
                                <span className="line-clamp-1">{detail}</span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Action Buttons for this specific proposition */}
                    <div className="p-5 pt-0 flex items-center gap-2">
                      <button
                        onClick={() => handleWhatsAppClick(service.title, service.priceXAF)}
                        className="p-2.5 rounded-xl bg-emerald-50 text-[#005C3E] hover:bg-emerald-100 font-bold transition-colors border border-emerald-200"
                        title="Contacter sur WhatsApp pour cette chambre"
                      >
                        <MessageSquare className="w-4 h-4 fill-[#005C3E]" />
                      </button>

                      <button
                        onClick={() => onOpenBooking(pro, service)}
                        className="flex-1 py-2.5 px-4 rounded-xl bg-[#005C3E] hover:bg-[#086F4B] text-white text-xs font-extrabold shadow-sm hover:shadow transition-all text-center flex items-center justify-center gap-1.5"
                      >
                        <Calendar className="w-3.5 h-3.5" />
                        <span>Réserver cette offre</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {filteredServices.length === 0 && (
              <div className="text-center py-16 bg-white rounded-3xl border border-slate-200">
                <Search className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                <h4 className="text-base font-bold text-slate-800">Aucune offre correspondante</h4>
                <p className="text-xs text-slate-500 mt-1">Essayez un autre mot-clé ou réinitialisez le filtre de catégorie.</p>
                <button
                  onClick={() => { setSelectedCategory('ALL'); setSearchQuery(''); }}
                  className="mt-4 px-4 py-1.5 bg-slate-100 text-slate-700 font-bold text-xs rounded-xl hover:bg-slate-200"
                >
                  Voir toutes les offres
                </button>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: ALIBABA STYLE AUTHENTIC VIDEO REEL */}
        {activeTab === 'video' && (
          <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm">
            <div className="max-w-3xl mx-auto">
              <div className="flex items-center gap-2 mb-2">
                <span className="px-3 py-1 rounded-full bg-emerald-100 text-[#005C3E] text-xs font-extrabold flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4" />
                  Vidéo Authentifiée par PAGE_237
                </span>
                <span className="text-xs text-slate-500 font-medium">Format court certifié</span>
              </div>

              <h2 className="text-xl sm:text-2xl font-black text-slate-900 mb-2">
                {pro.videoTitle || 'Visite guidée des locaux et installations'}
              </h2>
              <p className="text-sm text-slate-600 mb-6">
                Visitez les chambres, le cadre et les équipements certifiés conformes aux standards camerounais.
              </p>

              {pro.videoUrl ? (
                <div className="relative rounded-2xl overflow-hidden bg-black aspect-video shadow-xl border border-slate-800">
                  <video 
                    src={pro.videoUrl} 
                    controls 
                    className="w-full h-full object-cover"
                    poster={pro.coverUrl}
                  >
                    Votre navigateur ne supporte pas la lecture vidéo.
                  </video>
                </div>
              ) : (
                <div className="p-12 text-center bg-slate-50 rounded-2xl border border-slate-200">
                  <Video className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                  <p className="text-sm font-bold text-slate-700">Vidéo en cours de vérification</p>
                  <p className="text-xs text-slate-500 mt-1">La vidéo authentifiée de ce vendeur est en cours de modération.</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: TARIFS & SERVICES (TABLEAU ORGANISÉ) */}
        {activeTab === 'catalog' && (
          <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm">
            <div className="flex items-center justify-between gap-4 mb-6">
              <div>
                <h2 className="text-xl font-black text-slate-900">Grille tarifaire officielle</h2>
                <p className="text-xs text-slate-500 mt-0.5">Tous les tarifs sont indiqués en Francs CFA (XAF) sans frais cachés.</p>
              </div>

              <button
                onClick={() => onOpenQuote(pro)}
                className="px-4 py-2 rounded-xl bg-[#005C3E] hover:bg-[#086F4B] text-white text-xs font-bold transition-all shadow-sm"
              >
                Demander un devis sur mesure
              </button>
            </div>

            <div className="divide-y divide-slate-100 border border-slate-100 rounded-2xl overflow-hidden">
              {(pro.services || []).map((service, index) => (
                <div key={service.id || index} className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50 transition-colors">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 bg-slate-100 text-slate-700 rounded-md">
                        {service.category || 'Standard'}
                      </span>
                      <h4 className="text-sm font-bold text-slate-900">{service.title}</h4>
                    </div>
                    <p className="text-xs text-slate-600 max-w-xl">{service.description}</p>
                    {service.capacity && (
                      <span className="text-[11px] text-emerald-700 font-semibold block">
                        Capacité : {service.capacity}
                      </span>
                    )}
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-3 shrink-0">
                    <div className="text-right">
                      <span className="text-base sm:text-lg font-black text-[#005C3E]">
                        {service.priceXAF.toLocaleString('fr-FR')} FCFA
                      </span>
                      {pro.category.includes('Hôtel') && (
                        <span className="text-[10px] text-slate-400 block font-medium">par nuitée</span>
                      )}
                    </div>

                    <button
                      onClick={() => onOpenBooking(pro, service)}
                      className="px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-black text-white text-xs font-bold transition-colors"
                    >
                      Réserver
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: AVIS CLIENTS CERTIFIÉS */}
        {activeTab === 'reviews' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Reviews List */}
            <div className="lg:col-span-2 space-y-4">
              <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-black text-slate-900">
                    Avis clients certifiés ({proReviews.length})
                  </h3>
                  <div className="flex items-center gap-1 text-sm font-black text-[#B45309]">
                    <span>{pro.rating || 4.9} / 5</span>
                    <Star className="w-4 h-4 fill-[#E5A910] text-[#E5A910]" />
                  </div>
                </div>

                {proReviews.length > 0 ? (
                  <div className="space-y-4">
                    {proReviews.map((rev) => (
                      <div key={rev.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-xs text-slate-900">{rev.clientName}</span>
                          <div className="flex items-center gap-0.5">
                            {[1, 2, 3, 4, 5].map(star => (
                              <Star 
                                key={star} 
                                className={`w-3.5 h-3.5 ${
                                  star <= rev.rating ? 'fill-[#E5A910] text-[#E5A910]' : 'text-slate-200'
                                }`} 
                              />
                            ))}
                          </div>
                        </div>

                        <p className="text-xs text-slate-700 leading-relaxed">{rev.comment}</p>

                        {rev.proReply && (
                          <div className="mt-3 p-3 rounded-xl bg-emerald-50 border border-emerald-100 text-xs">
                            <span className="font-bold text-[#005C3E] block mb-1">Réponse de l'établissement :</span>
                            <span className="text-slate-700">{rev.proReply}</span>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-10 text-slate-500 text-xs">
                    Aucun avis pour le moment. Soyez le premier à partager votre expérience !
                  </div>
                )}
              </div>
            </div>

            {/* Leave a Review Form */}
            <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm h-fit">
              <h4 className="text-base font-bold text-slate-900 mb-2">Partager votre avis</h4>
              <p className="text-xs text-slate-500 mb-4">Votre note aide les usagers camerounais à choisir les meilleurs établissements.</p>

              {reviewSubmitted ? (
                <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-center text-xs text-emerald-800 font-bold">
                  Merci ! Votre avis a été soumis avec succès et publié.
                </div>
              ) : (
                <form onSubmit={handleSubmitReview} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">Votre note :</label>
                    <div className="flex items-center gap-2">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setNewRating(star)}
                          className="p-1 hover:scale-110 transition-transform"
                        >
                          <Star 
                            className={`w-6 h-6 ${
                              star <= newRating ? 'fill-[#E5A910] text-[#E5A910]' : 'text-slate-200'
                            }`} 
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">Votre commentaire :</label>
                    <textarea
                      rows={4}
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      placeholder="Qualité de la chambre, propreté, accueil du personnel, rapport qualité/prix..."
                      className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:border-[#005C3E]"
                      required
                    ></textarea>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-xl bg-[#005C3E] hover:bg-[#086F4B] text-white text-xs font-bold transition-all shadow-sm"
                  >
                    Publier mon avis certifié
                  </button>
                </form>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
