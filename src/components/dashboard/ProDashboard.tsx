import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Professional, ServiceItem, AdvertisingCampaign } from '../../types';
import { SUBSCRIPTION_PLANS, GROUPED_SUBSCRIPTION_PLANS } from '../../data/initialData';
import { MetalBadge } from '../common/MetalBadge';
import { CustomSelectDropdown } from '../common/CustomSelectDropdown';
import { 
  LayoutDashboard, Building2, Wrench, Calendar, FileText, 
  MessageSquare, Star, BarChart3, CreditCard, Receipt, 
  Megaphone, ShieldCheck, Settings, Plus, CheckCircle2, 
  Clock, XCircle, AlertCircle, Sparkles, Smartphone, Download,
  QrCode, MapPin, Camera, Navigation, TrendingUp, Video, Play, Award, Image as ImageIcon,
  Crown, Layers, ShieldAlert, Eye, MousePointerClick, Phone
} from 'lucide-react';
import { InteractiveCameroonMap } from '../map/InteractiveCameroonMap';
import { QrScannerModal } from '../common/QrScannerModal';
import { QrCodeView } from '../common/QrCodeView';
import { RevenueAnalyticsChart } from './RevenueAnalyticsChart';
import { VerifiedSellerKycModal } from '../verification/VerifiedSellerKycModal';
import { ProStatsChart } from './ProStatsChart';
import { ProfileMediaEditor } from '../profile/ProfileMediaEditor';
import { uploadBusinessPhotos } from '../../services/businessPhotos';

interface ProDashboardProps {
  onOpenMomoModal: (planTier: 'pro_monthly' | 'pro_quarterly' | 'pro_annual', planName: string, amount: number, proId: string) => void;
  onOpenChat: () => void;
}

export const ProDashboard: React.FC<ProDashboardProps> = ({ onOpenMomoModal, onOpenChat }) => {
  const { 
    currentUser, professionals, bookings, quoteRequests, 
    reviews, invoices, campaigns, clickStats, transactions, updateBookingStatus, 
    answerQuoteRequest, replyToReview, submitProVerification, submitAntiFraudVerification,
    updateVendorVideo, updateProfessionalProfile, addServiceToPro, deleteServiceFromPro, 
    createCampaign, updateProCoordinates, respondToCommissionContract,
    setActiveView, supportTickets, createSupportTicket
  } = useApp();

  const [activeTab, setActiveTab] = useState<
    'overview' | 'transactions' | 'profile' | 'services' | 'bookings' | 'quotes' | 
    'reviews' | 'stats' | 'subscriptions' | 'invoices' | 'ads' | 'verification' |
    'video_presentation' | 'qr_scanner' | 'location_map' | 'assistance'
  >('overview');

  const [showScannerModal, setShowScannerModal] = useState(false);
  const [showKycModal, setShowKycModal] = useState(false);
  const [selectedInvoiceForQr, setSelectedInvoiceForQr] = useState<any>(null);

  // Match pro strictly to current user's uid (Never assign fake Clinique Medix to empty accounts!)
  const currentPro = professionals.find(p => p.userId === currentUser?.id);
  const effectivePro = currentPro || professionals[0];

  // Pro specific scoped data
  const proTransactions = transactions.filter(t => t.professionalId === effectivePro.id);
  const proConfirmedRevenue = proTransactions.filter(t => t.status === 'COMPLETED').reduce((acc, t) => acc + t.amount, 0);
  const proBookings = bookings.filter(b => b.professionalId === effectivePro.id);
  const proQuotes = quoteRequests.filter(q => q.professionalId === effectivePro.id);
  const proReviews = reviews.filter(r => r.professionalId === effectivePro.id);
  const proInvoices = invoices.filter(i => i.professionalId === effectivePro.id);
  const proCampaigns = campaigns.filter(c => c.professionalId === effectivePro.id);
  const proStats = clickStats.filter(c => c.professionalId === effectivePro.id);

  // Form states for profile update
  const [proName, setProName] = useState(effectivePro.name);
  const [proDesc, setProDesc] = useState(effectivePro.description);
  const [proPhone, setProPhone] = useState(effectivePro.phone);
  const [proAddress, setProAddress] = useState(effectivePro.address);
  const [proHours, setProHours] = useState(effectivePro.businessHours);
  const [proLogoUrl, setProLogoUrl] = useState(effectivePro.logoUrl || '');
  const [proCoverUrl, setProCoverUrl] = useState(effectivePro.coverUrl || '');
  const [proCity, setProCity] = useState(effectivePro.city || 'Douala');
  const [proNeighborhood, setProNeighborhood] = useState(effectivePro.neighborhood || '');
  const [profileSaved, setProfileSaved] = useState(false);

  // Assistance Super Admin (Bruno Spencer - brunospencer77@gmail.com)
  const [showAssistanceModal, setShowAssistanceModal] = useState(false);
  const [assistanceSubject, setAssistanceSubject] = useState('');
  const [assistanceCategory, setAssistanceCategory] = useState<'VERIFICATION_CNI' | 'ABONNEMENT' | 'MULTIENTREPRISE' | 'TECHNIQUE' | 'AUTRE'>('VERIFICATION_CNI');
  const [assistanceMessage, setAssistanceMessage] = useState('');
  const [assistanceNotice, setAssistanceNotice] = useState<{ type: 'success' | 'error'; msg: string } | null>(null);

  // Instagram-style 80x80 Square Photos for Mes Offres (Bug 12)
  const [showAddService, setShowAddService] = useState(false);
  const [newSrvTitle, setNewSrvTitle] = useState('');
  const [newSrvDesc, setNewSrvDesc] = useState('');
  const [newSrvPrice, setNewSrvPrice] = useState(25000);
  const [newSrvDuration, setNewSrvDuration] = useState(60);
  const [newSrvCapacity, setNewSrvCapacity] = useState('2 personnes');
  const [newSrvDetails, setNewSrvDetails] = useState('Climatisation, Eau chaude, Wi-Fi 5G, Petit-déjeuner inclus');
  const [servicePhotos, setServicePhotos] = useState<Array<{ file: File; preview: string }>>([]);
  const [servicePhotoError, setServicePhotoError] = useState<string | null>(null);
  const [isAddingService, setIsAddingService] = useState(false);

  // Video presentation state (30 to 90 seconds like Alibaba) (Bug 11)
  const [vendorVideoUrl, setVendorVideoUrl] = useState(effectivePro.videoUrl || 'https://assets.mixkit.co/videos/preview/mixkit-hotel-room-and-terrace-with-a-pool-view-41221-large.mp4');
  const [vendorVideoDuration, setVendorVideoDuration] = useState<number>(effectivePro.videoDurationSeconds || 48);
  const [vendorVideoTitle, setVendorVideoTitle] = useState(effectivePro.videoTitle || 'Visite guidée et présentation en direct');
  const [videoNotice, setVideoNotice] = useState<{ type: 'success' | 'error'; msg: string } | null>(null);
  const [videoSourceMode, setVideoSourceMode] = useState<'FILE' | 'URL' | 'GALLERY'>('FILE');

  // Anti-fraud vérification d’identité form state
  const [cniFullName, setCniFullName] = useState(effectivePro.cniFullName || 'Nguemo Jean-Paul');
  const [cniBirthDate, setCniBirthDate] = useState(effectivePro.cniBirthDate || '1980-03-15');
  const [cniIdNum, setCniIdNum] = useState(effectivePro.cniNumber || '110928374');
  const [cniRecto, setCniRecto] = useState(effectivePro.cniRectoUrl || 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=600&fit=crop&q=80');
  const [cniVerso, setCniVerso] = useState(effectivePro.cniVersoUrl || 'https://images.unsplash.com/photo-1584438784894-089d6a62b8fa?w=600&fit=crop&q=80');
  const [cniSelfie, setCniSelfie] = useState(effectivePro.cniHoldingSelfieUrl || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600&fit=crop&q=80');
  const [cniPaymentOp, setCniPaymentOp] = useState<'ORANGE_MONEY' | 'MTN_MOMO'>('ORANGE_MONEY');
  const [cniPaymentPhone, setCniPaymentPhone] = useState(effectivePro.phone || '+237 6 98 39 35 07');
  const [isSubmittingCni, setIsSubmittingCni] = useState(false);
  const [cniSuccessMsg, setCniSuccessMsg] = useState<string | null>(null);
  const [cniErrorMsg, setCniErrorMsg] = useState<string | null>(null);

  // Ad campaign creation state
  const [showNewAd, setShowNewAd] = useState(false);
  const [adTitle, setAdTitle] = useState('');
  const [adBanner, setAdBanner] = useState('https://images.unsplash.com/photo-1551836022-d5d88e9218df?w=1200&h=300&fit=crop&q=80');
  const [adPlacement, setAdPlacement] = useState<'HERO' | 'CATEGORY_TOP'>('CATEGORY_TOP');

  // Review reply state
  const [replyingReviewId, setReplyingReviewId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');

  // Quote answer state
  const [answeringQuoteId, setAnsweringQuoteId] = useState<string | null>(null);
  const [quoteAnswerText, setQuoteAnswerText] = useState('');

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfessionalProfile(effectivePro.id, {
      name: proName,
      description: proDesc,
      phone: proPhone,
      address: proAddress,
      businessHours: proHours,
      logoUrl: proLogoUrl,
      coverUrl: proCoverUrl,
      city: proCity,
      neighborhood: proNeighborhood
    });
    setProfileSaved(true);
    setTimeout(() => setProfileSaved(false), 2500);
  };

  const handleAddService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSrvTitle.trim()) {
      setServicePhotoError('Ajoutez un titre à votre offre avant de la publier.');
      return;
    }
    setServicePhotoError(null);
    setIsAddingService(true);

    const detailsList = newSrvDetails
      .split(',')
      .map(s => s.trim())
      .filter(Boolean);

    try {
      const images = await uploadBusinessPhotos(servicePhotos.map(photo => photo.file), `post-${Date.now()}`);
      addServiceToPro(effectivePro.id, {
        professionalId: effectivePro.id,
        title: newSrvTitle,
        description: newSrvDesc,
        priceXAF: Number(newSrvPrice),
        durationMinutes: Number(newSrvDuration),
        category: effectivePro.category,
        images: images.length > 0 ? images : undefined,
        featuredImage: images[0] || undefined,
        capacity: newSrvCapacity || undefined,
        offerDetails: detailsList.length > 0 ? detailsList : undefined
      });

      servicePhotos.forEach(photo => URL.revokeObjectURL(photo.preview));
      setServicePhotos([]);
      setNewSrvTitle('');
      setNewSrvDesc('');
      setShowAddService(false);
    } catch (error) {
      setServicePhotoError(error instanceof Error ? error.message : 'Les photos n’ont pas pu être envoyées. Vérifiez le stockage Supabase.');
    } finally {
      setIsAddingService(false);
    }
  };

  const handleSquarePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    e.currentTarget.value = '';
    if (!files.length) return;
    const validFiles = files.filter(file => ['image/jpeg', 'image/png', 'image/webp'].includes(file.type) && file.size <= 5 * 1024 * 1024);
    const remainingSlots = Math.max(0, 5 - servicePhotos.length);
    const selected = validFiles.slice(0, remainingSlots);
    if (validFiles.length !== files.length || selected.length < validFiles.length) {
      setServicePhotoError('Ajoutez au maximum 5 photos JPG, PNG ou WebP (5 Mo chacune).');
    } else {
      setServicePhotoError(null);
    }
    setServicePhotos(prev => [...prev, ...selected.map(file => ({ file, preview: URL.createObjectURL(file) }))]);
  };

  const handleRemoveSquarePhoto = (idx: number) => {
    const photo = servicePhotos[idx];
    if (photo) URL.revokeObjectURL(photo.preview);
    setServicePhotos(prev => prev.filter((_, i) => i !== idx));
  };

  const handleVideoFileSelected = (file: File) => {
    const videoUrl = URL.createObjectURL(file);
    const tempVideo = document.createElement('video');
    tempVideo.preload = 'metadata';
    tempVideo.onloadedmetadata = () => {
      const dur = Math.round(tempVideo.duration);
      if (dur < 30 || dur > 90) {
        setVideoNotice({
          type: 'error',
          msg: `La vidéo doit durer entre 30 et 90 secondes (votre vidéo dure actuellement ${dur} secondes).`
        });
        return;
      }
      setVendorVideoDuration(dur);
      setVendorVideoUrl(videoUrl);
      setVideoNotice({
        type: 'success',
        msg: `Vidéo validée avec succès (${dur} secondes) ! Cliquez sur « Enregistrer la vidéo » pour publier.`
      });
    };
    tempVideo.src = videoUrl;
  };

  const handleSendAssistanceRequest = (e: React.FormEvent) => {
    e.preventDefault();
    setAssistanceNotice(null);

    if (!assistanceSubject.trim() || !assistanceMessage.trim()) {
      setAssistanceNotice({ type: 'error', msg: 'Veuillez saisir l\'objet et votre message détaillé.' });
      return;
    }

    const res = createSupportTicket({
      userId: currentUser?.id || '',
      userRole: (currentUser?.role as any) || 'PROFESSIONAL',
      senderName: currentUser?.displayName || effectivePro.name,
      senderEmail: currentUser?.email || 'vendeur@page237.cm',
      senderPhone: effectivePro.phone,
      proId: effectivePro.id,
      proName: effectivePro.name,
      subject: assistanceSubject,
      priority: 'NORMALE',
      category: assistanceCategory,
      message: assistanceMessage
    });

    if (res.success) {
      setAssistanceNotice({ type: 'success', msg: 'Votre demande a été transmise au Super Admin (Bruno Spencer). Vous recevrez une réponse dans votre espace.' });
      setAssistanceSubject('');
      setAssistanceMessage('');
      setTimeout(() => {
        setShowAssistanceModal(false);
        setAssistanceNotice(null);
      }, 2500);
    } else {
      setAssistanceNotice({ type: 'error', msg: res.error || 'Erreur lors de l\'envoi de la demande.' });
    }
  };

  const handleSaveVendorVideo = (e: React.FormEvent) => {
    e.preventDefault();
    setVideoNotice(null);

    const dur = Number(vendorVideoDuration);
    if (dur < 30 || dur > 90) {
      setVideoNotice({
        type: 'error',
        msg: 'La durée de la vidéo doit être comprise obligatoirement entre 30 et 90 secondes (norme Alibaba).'
      });
      return;
    }

    const res = updateVendorVideo(effectivePro.id, vendorVideoUrl, dur, vendorVideoTitle);
    if (res.success) {
      setVideoNotice({
        type: 'success',
        msg: 'Vidéo de présentation certifiée enregistrée avec succès ! Elle est désormais visible par tous les clients sur PAGE_237.'
      });
    } else {
      setVideoNotice({
        type: 'error',
        msg: res.error || 'Erreur lors de l\'enregistrement de la vidéo.'
      });
    }
  };

  const handleSendCniVerification = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmittingCni(true);
    setCniSuccessMsg(null);
    setCniErrorMsg(null);

    try {
      const res = await submitAntiFraudVerification(effectivePro.id, {
        cniFullName,
        cniBirthDate,
        cniNumber: cniIdNum,
        cniRectoUrl: cniRecto,
        cniVersoUrl: cniVerso,
        cniHoldingSelfieUrl: cniSelfie,
        paymentMethod: cniPaymentOp,
        phone: cniPaymentPhone
      });

      if (res.success) {
        setCniSuccessMsg(`Dossier d’identité et paiement de 2 500 FCFA transmis avec succès (Réf: ${res.transactionRef}). Le Super Admin va examiner vos pièces et activer votre badge vérifié.`);
      } else {
        setCniErrorMsg(res.error || 'Erreur lors du traitement du dossier d’identité.');
      }
    } catch (err: any) {
      setCniErrorMsg(err?.message || 'Erreur de connexion.');
    } finally {
      setIsSubmittingCni(false);
    }
  };

  const handleCreateAd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!adTitle) return;
    createCampaign({
      professionalId: effectivePro.id,
      professionalName: effectivePro.name,
      title: adTitle,
      bannerUrl: adBanner,
      targetUrl: `/pro/${effectivePro.slug}`,
      placement: adPlacement,
      startDate: new Date().toISOString().split('T')[0],
      endDate: new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0],
      priceXAF: adPlacement === 'HERO' ? 60000 : 40000,
    });
    setShowNewAd(false);
    setAdTitle('');
  };

  const navItems = [
    { id: 'overview', label: 'Vue d\'ensemble', icon: LayoutDashboard },
    { id: 'transactions', label: `Transactions & Graphiques (${proTransactions.length})`, icon: TrendingUp },
    { id: 'stats', label: 'Statistiques & Clics Appels', icon: BarChart3 },
    { id: 'assistance', label: 'Assistance Super Admin', icon: ShieldAlert },
    { id: 'qr_scanner', label: 'Scanner QR Code Client', icon: QrCode },
    { id: 'location_map', label: 'Ma Localisation sur Carte', icon: MapPin },
    { id: 'services', label: `Mes Offres & Services (${effectivePro.services?.length || 0})`, icon: Wrench },
    { id: 'video_presentation', label: 'Vidéo Vendeur (30s-90s)', icon: Video },
    { id: 'verification', label: 'Vérification d’identité anti-fraude (2 500 FCFA)', icon: ShieldCheck },
    { id: 'invoices', label: `Factures & Ventes (${proInvoices.length})`, icon: Receipt },
    { id: 'bookings', label: `Réservations (${proBookings.length})`, icon: Calendar },
    { id: 'profile', label: 'Mon Établissement', icon: Building2 },
    { id: 'quotes', label: `Demandes de devis (${proQuotes.length})`, icon: FileText },
    { id: 'reviews', label: `Avis & Réponses (${proReviews.length})`, icon: Star },
    { id: 'subscriptions', label: 'Abonnements & Formules', icon: CreditCard },
    { id: 'ads', label: `Campagnes Pub (${proCampaigns.length})`, icon: Megaphone },
  ];

  // Zero-State if User has NOT registered any enterprise yet (No fake enterprise!)
  if (!currentPro) {
    return (
      <div className="bg-slate-50 min-h-screen py-16 px-4">
        <div className="max-w-md mx-auto bg-white rounded-3xl p-8 border border-slate-200 shadow-xl text-center space-y-5 animate-fadeIn">
          <div className="w-16 h-16 rounded-2xl bg-emerald-100 text-[#005C3E] flex items-center justify-center mx-auto shadow-inner">
            <Building2 className="w-8 h-8" />
          </div>
          <div>
            <h2 className="text-xl font-black text-slate-900">Espace Administrateur PAGE_237</h2>
            <p className="text-xs text-slate-500 mt-2 leading-relaxed">
              Vous n'avez pas encore d'entreprise enregistrée sur ce compte. Créez votre profil d'établissement dès maintenant pour publier vos offres et recevoir des appels de clients.
            </p>
          </div>
          <button
            onClick={() => setActiveView('devenir-vendeur')}
            className="w-full py-3.5 px-4 bg-gradient-to-r from-[#005C3E] to-[#086F4B] text-white rounded-xl text-xs font-black shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-98"
          >
            <Plus className="w-4 h-4" />
            Inscrire mon entreprise
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-slate-50 min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Pro Banner Header */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-xs mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-[#005C3E] text-white p-1 overflow-hidden shrink-0 shadow-md">
              <img src={currentPro.logoUrl || currentPro.coverUrl} alt={currentPro.name} className="w-full h-full object-cover rounded-xl" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                  {currentPro.name}
                </h1>
                <span className="text-base select-none" title="Cameroun">🇨🇲</span>
                {currentPro.isVerified ? (
                  <span className="text-[11px] font-bold text-[#005C3E] bg-[#005C3E]/10 px-2.5 py-0.5 rounded-full flex items-center gap-1 border border-[#005C3E]/20">
                    <ShieldCheck className="w-3.5 h-3.5" /> Vérifié (+237)
                  </span>
                ) : (
                  <span className="text-[11px] font-bold text-amber-800 bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-200">
                    En attente de vérification
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 mt-1">
                {currentPro.category} • {currentPro.city} ({currentPro.neighborhood}) • {currentPro.phone}
              </p>
            </div>
          </div>

          <div className="flex items-center flex-wrap gap-2">
            {!currentPro.isVerified ? (
              <button
                onClick={() => setShowKycModal(true)}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-black transition-all flex items-center gap-1.5 shadow-md active:scale-95 animate-pulse"
              >
                <ShieldCheck className="w-4 h-4 text-blue-200" />
                <span>Devenir vendeur vérifié</span>
              </button>
            ) : (
              <span className="px-3.5 py-2 bg-blue-50 text-blue-800 border border-blue-200 rounded-xl text-xs font-black flex items-center gap-1.5 shadow-xs">
                <ShieldCheck className="w-4 h-4 text-blue-600" />
                <span>Vendeur Vérifié</span>
              </span>
            )}

            {/* Demande d'Assistance Super Admin Button (Bug 7) */}
            <button
              onClick={() => setShowAssistanceModal(true)}
              className="px-3.5 py-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 font-black rounded-xl text-xs flex items-center gap-1.5 shadow-xs transition-all cursor-pointer"
              title="Assistance directe avec Bruno Spencer (Super Admin)"
            >
              <ShieldAlert className="w-4 h-4 text-white" />
              <span>Assistance Super Admin</span>
            </button>

            <button
              onClick={() => setShowScannerModal(true)}
              className="px-3.5 py-2 bg-[#005C3E] text-white hover:bg-[#086F4B] rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 shadow-sm"
            >
              <QrCode className="w-4 h-4 text-[#E5A910]" />
              Scanner QR
            </button>
            <button
              onClick={onOpenChat}
              className="px-3.5 py-2 bg-emerald-50 text-[#005C3E] hover:bg-emerald-100 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors"
            >
              <MessageSquare className="w-4 h-4" />
              Messages
            </button>
            <button
              onClick={() => setActiveTab('subscriptions')}
              className="px-3.5 py-2 bg-[#E5A910] text-slate-950 hover:bg-[#D49800] rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5"
            >
              <Sparkles className="w-4 h-4" />
              Forfaits
            </button>
          </div>
        </div>

        {/* Mobile VUE D'ENSEMBLE (Bug 4b) - 2x2 compact grid on Phone */}
        <div className="md:hidden mb-6 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-black text-slate-900 uppercase tracking-wider">
              Vue d'ensemble
            </h2>
            <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
              Activité en direct
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            {/* 1. Vues */}
            <div 
              onClick={() => setActiveTab('stats')}
              className="p-3 bg-white rounded-2xl border border-slate-200/90 shadow-2xs space-y-1 cursor-pointer"
            >
              <span className="text-[10px] font-bold text-slate-500 flex items-center gap-1">
                <Eye className="w-3.5 h-3.5 text-[#005C3E]" />
                Vues
              </span>
              <p className="text-xl font-black text-slate-900">1 420</p>
              <p className="text-[9px] text-emerald-600 font-bold">+100% vs hier</p>
            </div>

            {/* 2. Clics */}
            <div 
              onClick={() => setActiveTab('stats')}
              className="p-3 bg-white rounded-2xl border border-slate-200/90 shadow-2xs space-y-1 cursor-pointer"
            >
              <span className="text-[10px] font-bold text-slate-500 flex items-center gap-1">
                <MousePointerClick className="w-3.5 h-3.5 text-[#E5A910]" />
                Clics Offres
              </span>
              <p className="text-xl font-black text-slate-900">{proStats.length || 380}</p>
              <p className="text-[9px] text-amber-700 font-bold">Interactions</p>
            </div>

            {/* 3. Appels */}
            <div 
              onClick={() => setActiveTab('stats')}
              className="p-3 bg-white rounded-2xl border border-slate-200/90 shadow-2xs space-y-1 cursor-pointer"
            >
              <span className="text-[10px] font-bold text-slate-500 flex items-center gap-1">
                <Phone className="w-3.5 h-3.5 text-rose-600" />
                Appels
              </span>
              <p className="text-xl font-black text-rose-600">42</p>
              <p className="text-[9px] text-rose-600 font-bold">Numéro composé</p>
            </div>

            {/* 4. Messages */}
            <div 
              onClick={onOpenChat}
              className="p-3 bg-white rounded-2xl border border-slate-200/90 shadow-2xs space-y-1 cursor-pointer"
            >
              <span className="text-[10px] font-bold text-slate-500 flex items-center gap-1">
                <MessageSquare className="w-3.5 h-3.5 text-blue-600" />
                Messages
              </span>
              <p className="text-xl font-black text-blue-900">8</p>
              <p className="text-[9px] text-blue-600 font-bold">Discussions</p>
            </div>
          </div>

          {/* Quick Tab Selector for Mobile */}
          <div className="flex gap-2 overflow-x-auto pb-1 pt-1 no-scrollbar">
            {navItems.map(item => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id as any)}
                  className={`px-3 py-2 rounded-xl text-xs font-bold shrink-0 flex items-center gap-1.5 transition-all cursor-pointer ${
                    isActive 
                      ? 'bg-[#005C3E] text-white shadow-xs' 
                      : 'bg-white text-slate-700 border border-slate-200'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{item.label.split('(')[0].trim()}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar */}
          <div className="bg-white rounded-2xl p-3 border border-slate-200/90 shadow-xs h-fit space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id as any)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition-colors ${
                    isActive 
                      ? 'bg-[#005C3E] text-white shadow-xs' 
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="w-4 h-4" />
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Main Pro Content */}
          <div className="lg:col-span-3 space-y-6">
            {/* 1. OVERVIEW */}
            {activeTab === 'overview' && (
              <div className="space-y-6">
                {/* 5% COMMISSION PARTNERSHIP CONTRACT PROPOSAL (If Super Admin sent a proposal) */}
                {currentPro.contractStatus === 'PROPOSED' && (
                  <div className="bg-gradient-to-r from-amber-500 via-[#E5A910] to-amber-600 text-slate-950 p-5 rounded-2xl shadow-lg border-2 border-amber-300 space-y-3 animate-fadeIn">
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="w-2.5 h-2.5 rounded-full bg-slate-950 animate-ping"></span>
                          <h4 className="font-black text-sm uppercase tracking-wide">
                            Proposition Officielle du Super Admin : Contrat de Partenariat à 5% de Commission
                          </h4>
                        </div>
                        <p className="text-xs font-semibold leading-relaxed">
                          Le Super Admin vous propose un contrat spécial : <strong>vous ne payez aucun abonnement mensuel fixe</strong> (0 FCFA/mois). En contrepartie, vous lui reversez <strong>5% de commission</strong> sur chaque vente ou réservation réalisée.
                        </p>
                        <p className="text-[11px] bg-black/10 p-2 rounded-xl border border-black/15 font-medium">
                          <strong>Condition obligatoire :</strong> Toutes vos ventes et réservations doivent se faire directement sur le site PAGE_237 afin que le chiffre d'affaires soit tracé en toute transparence et que la commission de 5% soit calculée.
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5 pt-1">
                      <button
                        type="button"
                        onClick={() => respondToCommissionContract(currentPro.id, true)}
                        className="px-4 py-2 bg-[#005C3E] hover:bg-[#086F4B] text-white font-black text-xs rounded-xl shadow-md transition-all flex items-center gap-1.5 cursor-pointer"
                      >
                        <CheckCircle2 className="w-4 h-4 text-[#E5A910]" />
                        Oui, j'accepte le contrat (5% par vente)
                      </button>

                      <button
                        type="button"
                        onClick={() => respondToCommissionContract(currentPro.id, false)}
                        className="px-4 py-2 bg-slate-900 hover:bg-black text-white font-bold text-xs rounded-xl transition-all cursor-pointer"
                      >
                        Non, je préfère continuer à payer manuellement
                      </button>
                    </div>
                  </div>
                )}

                {/* 5% PARTNERSHIP STATUS IF ACCEPTED */}
                {currentPro.contractStatus === 'ACCEPTED' && (
                  <div className="bg-gradient-to-r from-emerald-900 to-teal-950 text-white p-5 rounded-2xl border border-emerald-700 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-full bg-[#E5A910] text-slate-950 text-[10px] font-black uppercase">
                          Partenariat 5% Actif
                        </span>
                        <h4 className="font-extrabold text-sm text-white">
                          Exonéré d'Abonnement Mensuel Fixe
                        </h4>
                      </div>
                      <p className="text-xs text-emerald-200">
                        Votre entreprise reste active sans paiement mensuel. Commission de 5% calculée sur les ventes enregistrées sur PAGE_237.
                      </p>
                    </div>

                    <div className="flex items-center gap-4 bg-white/10 p-3 rounded-xl border border-white/10 text-xs">
                      <div>
                        <span className="text-[10px] text-emerald-300 uppercase font-bold block">Ventes sur le site :</span>
                        <strong className="text-white font-black text-sm">
                          {(currentPro.contractSalesTotalXAF || 0).toLocaleString('fr-FR')} XAF
                        </strong>
                      </div>
                      <div className="border-l border-white/20 pl-3">
                        <span className="text-[10px] text-[#E5A910] uppercase font-bold block">Commission 5% due :</span>
                        <strong className="text-[#E5A910] font-black text-sm">
                          {(currentPro.contractCommissionOwedXAF || 0).toLocaleString('fr-FR')} XAF
                        </strong>
                      </div>
                    </div>
                  </div>
                )}

                {/* DEACTIVATION WARNING (If enterprise deactivated after grace period) */}
                {currentPro.isActive === false && (
                  <div className="bg-red-50 border-2 border-red-300 p-4 rounded-2xl text-xs text-red-950 space-y-2">
                    <div className="flex items-center gap-2 font-black text-red-800 text-sm">
                      <XCircle className="w-5 h-5 text-red-600 shrink-0" />
                      <span>Entreprise Actuellement Désactivée (Masquée du Site & Recherches)</span>
                    </div>
                    <p className="text-[11px] text-red-900 leading-relaxed">
                      Votre période gratuite de 1 mois ainsi que le délai de grâce de 7 jours sont expirés sans souscription à un abonnement. Votre établissement a été automatiquement masqué du public. Pour réactiver votre entreprise immédiatement et redevenir visible, souscrivez à l'abonnement de votre choix.
                    </p>
                    <button
                      type="button"
                      onClick={() => setActiveTab('subscriptions')}
                      className="px-4 py-2 bg-red-700 hover:bg-red-800 text-white font-black rounded-xl text-xs transition-colors flex items-center gap-1.5 cursor-pointer shadow-xs"
                    >
                      <CreditCard className="w-4 h-4" />
                      Souscrire et réactiver mon entreprise maintenant
                    </button>
                  </div>
                )}

                {/* 1-Month Free Trial + 7-Day Grace Period Status Notice */}
                {currentPro.contractStatus !== 'ACCEPTED' && currentPro.isActive !== false && (
                  <div className="bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-200 p-4 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-extrabold text-[#005C3E]">Formule active : {currentPro.planTier.toUpperCase()}</span>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-200/80 text-emerald-950">
                          1 Mois Gratuit Inclus
                        </span>
                      </div>
                      <p className="text-slate-600 text-[11px] mt-0.5">
                        Toute création d'entreprise bénéficie d'un mois gratuit sans abonnement. À l'échéance, vous bénéficiez de 7 jours de grâce pour payer l'abonnement de votre choix (10 000, 5 000 ou 3 000 FCFA).
                      </p>
                    </div>
                    <span className="px-3 py-1 bg-[#005C3E] text-white font-bold rounded-lg text-[11px] self-start sm:self-auto shrink-0">
                      Entreprise Active
                    </span>
                  </div>
                )}

                {/* Key Metric Cards */}
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                  <div 
                    onClick={() => setActiveTab('transactions')}
                    className="bg-gradient-to-br from-emerald-50 to-white p-4 rounded-2xl border border-emerald-200/90 shadow-xs cursor-pointer hover:border-[#005C3E] transition-all group col-span-2 sm:col-span-1"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold text-emerald-800 uppercase">Revenus Encaissés</span>
                      <TrendingUp className="w-3.5 h-3.5 text-[#005C3E] group-hover:translate-x-0.5 transition-transform" />
                    </div>
                    <p className="text-xl font-black text-[#005C3E] mt-1">{proConfirmedRevenue.toLocaleString('fr-FR')} <span className="text-[11px] font-bold text-slate-500">XAF</span></p>
                    <span className="text-[10px] text-emerald-700 font-bold flex items-center gap-0.5 mt-0.5">
                      Voir le graphique →
                    </span>
                  </div>

                  {/* Appels directs vers le numéro */}
                  <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
                    <span className="text-[10px] font-bold text-slate-400 uppercase">Appels Reçus (Tél)</span>
                    <p className="text-xl font-black text-slate-900 mt-1">{currentPro.phoneClicksCount || 0}</p>
                    <span className="text-[10px] text-emerald-600 font-semibold">
                      Clics vers votre numéro
                    </span>
                  </div>

                  <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
                    <span className="text-[10px] font-bold text-slate-400 uppercase">Clics WhatsApp</span>
                    <p className="text-xl font-black text-slate-900 mt-1">
                      {currentPro.whatsappClicksCount || proStats.filter(s => s.eventType === 'whatsapp_click').length}
                    </p>
                    <span className="text-[10px] text-emerald-600 font-semibold">Contacts directs</span>
                  </div>

                  <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
                    <span className="text-[10px] font-bold text-slate-400 uppercase">Réservations</span>
                    <p className="text-xl font-black text-slate-900 mt-1">{proBookings.length}</p>
                    <span className="text-[10px] text-emerald-600 font-semibold">
                      {proBookings.filter(b => b.status === 'ACCEPTED').length} acceptées
                    </span>
                  </div>

                  <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
                    <span className="text-[10px] font-bold text-slate-400 uppercase">Devis reçus</span>
                    <p className="text-xl font-black text-slate-900 mt-1">{proQuotes.length}</p>
                    <span className="text-[10px] text-amber-600 font-semibold">
                      {proQuotes.filter(q => q.status === 'PENDING').length} en attente
                    </span>
                  </div>

                  <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
                    <span className="text-[10px] font-bold text-slate-400 uppercase">Note moyenne</span>
                    <p className="text-xl font-black text-slate-900 mt-1">★ {currentPro.rating}</p>
                    <span className="text-[10px] text-slate-500 font-semibold">{proReviews.length} avis certifiés</span>
                  </div>
                </div>

                {/* Incoming bookings preview */}
                <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs">
                  <h3 className="font-extrabold text-sm text-slate-900 mb-4">Dernières réservations clients</h3>
                  {proBookings.length === 0 ? (
                    <p className="text-xs text-slate-400 italic py-4 text-center">Aucune réservation pour le moment.</p>
                  ) : (
                    <div className="space-y-3">
                      {proBookings.map((b) => (
                        <div key={b.id} className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-between text-xs">
                          <div>
                            <span className="font-bold text-slate-900">{b.clientName}</span> — {b.serviceName}
                            <p className="text-slate-500 text-[11px] mt-0.5">Pour le : {b.date} à {b.time} • Tél : {b.clientPhone}</p>
                          </div>
                          <div className="flex items-center gap-2">
                            {b.status === 'PENDING' ? (
                              <>
                                <button
                                  onClick={() => updateBookingStatus(b.id, 'ACCEPTED')}
                                  className="px-3 py-1 bg-[#005C3E] text-white font-bold rounded-lg text-xs hover:bg-[#086F4B]"
                                >
                                  Accepter
                                </button>
                                <button
                                  onClick={() => updateBookingStatus(b.id, 'REJECTED')}
                                  className="px-3 py-1 bg-red-100 text-red-700 font-bold rounded-lg text-xs hover:bg-red-200"
                                >
                                  Décliner
                                </button>
                              </>
                            ) : (
                              <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-100 text-[#005C3E]">
                                {b.status === 'ACCEPTED' ? 'Confirmée' : b.status}
                              </span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TRANSACTIONS & REVENUS (GRAPHIQUES PAR JOUR, SEMAINE, MOIS, ANNÉE ET DATE X À DATE Y) */}
            {activeTab === 'transactions' && (
              <RevenueAnalyticsChart
                transactions={proTransactions}
                invoices={proInvoices}
                title={`Transactions & Revenus Financiers — ${currentPro.name}`}
                subtitle="Visualisez vos gains par jour, semaine, mois, année et sur période personnalisée (date X à date Y)"
                role="PRO"
                proName={currentPro.name}
                onViewInvoice={(invoiceNum) => {
                  const inv = proInvoices.find(i => i.invoiceNumber === invoiceNum);
                  if (inv) setSelectedInvoiceForQr(inv);
                }}
              />
            )}

            {/* 2. PROFILE TAB */}
            {activeTab === 'profile' && (
              <div className="space-y-6">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                <ProfileMediaEditor />
              </div>
              <form onSubmit={handleSaveProfile} className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
                <h3 className="font-extrabold text-base text-slate-900">Modifier la fiche de l'établissement</h3>
                
                {profileSaved && (
                  <div className="p-3 bg-emerald-50 text-emerald-800 rounded-xl text-xs flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>Modifications enregistrées avec succès.</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <label className="font-bold text-slate-700">Nom de l'entreprise</label>
                    <input 
                      type="text" 
                      value={proName} 
                      onChange={(e) => setProName(e.target.value)}
                      className="w-full mt-1 p-2.5 rounded-xl border border-slate-200"
                      required
                    />
                  </div>

                  <div>
                    <label className="font-bold text-slate-700">Téléphone public (+237)</label>
                    <input 
                      type="text" 
                      value={proPhone} 
                      onChange={(e) => setProPhone(e.target.value)}
                      className="w-full mt-1 p-2.5 rounded-xl border border-slate-200"
                      required
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="font-bold text-slate-700">Adresse physique</label>
                    <input 
                      type="text" 
                      value={proAddress} 
                      onChange={(e) => setProAddress(e.target.value)}
                      className="w-full mt-1 p-2.5 rounded-xl border border-slate-200"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="font-bold text-slate-700">Horaires d'ouverture</label>
                    <input 
                      type="text" 
                      value={proHours} 
                      onChange={(e) => setProHours(e.target.value)}
                      className="w-full mt-1 p-2.5 rounded-xl border border-slate-200"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="font-bold text-slate-700">Description détaillée</label>
                    <textarea 
                      rows={4}
                      value={proDesc} 
                      onChange={(e) => setProDesc(e.target.value)}
                      className="w-full mt-1 p-2.5 rounded-xl border border-slate-200"
                    />
                  </div>
                </div>

                <div className="pt-2">
                  <button type="submit" className="px-6 py-2.5 bg-[#005C3E] text-white text-xs font-bold rounded-xl hover:bg-[#086F4B]">
                    Sauvegarder les modifications
                  </button>
                </div>
              </form>
              </div>
            )}

            {/* 3. SERVICES TAB */}
            {activeTab === 'services' && (
              <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-extrabold text-base text-slate-900">Catalogue des services & tarifs (XAF)</h3>
                  <button
                    onClick={() => setShowAddService(!showAddService)}
                    className="px-3.5 py-1.5 bg-[#005C3E] text-white text-xs font-bold rounded-xl flex items-center gap-1.5"
                  >
                    <Plus className="w-4 h-4" />
                    Ajouter un service
                  </button>
                </div>

                {showAddService && (
                  <form onSubmit={handleAddService} className="p-5 bg-slate-50 rounded-3xl border border-slate-200 space-y-4 text-xs">
                    <div className="flex items-center justify-between border-b border-slate-200/80 pb-2">
                      <h4 className="font-extrabold text-sm text-slate-900 flex items-center gap-2">
                        <Plus className="w-4 h-4 text-[#005C3E]" />
                        Créer une offre / prestation avec multi-photos
                      </h4>
                      <span className="text-[10px] font-bold text-[#005C3E] bg-emerald-100 px-2.5 py-0.5 rounded-full">
                        Bloc Multi-Photos (ex: Chambre + Douche)
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="font-bold text-slate-700">Intitulé de l'offre ou prestation</label>
                        <input
                          type="text"
                          placeholder="Ex: Suite Deluxe Océan, Menu Dégustation Ndolè..."
                          value={newSrvTitle}
                          onChange={(e) => setNewSrvTitle(e.target.value)}
                          className="w-full mt-1 p-2 bg-white rounded-xl border border-slate-200"
                          required
                        />
                      </div>

                      <div>
                        <label className="font-bold text-slate-700">Tarif en FCFA (XAF)</label>
                        <input
                          type="number"
                          value={newSrvPrice}
                          onChange={(e) => setNewSrvPrice(Number(e.target.value))}
                          className="w-full mt-1 p-2 bg-white rounded-xl border border-slate-200"
                          required
                        />
                      </div>

                      <div>
                        <label className="font-bold text-slate-700">Capacité indicative</label>
                        <input
                          type="text"
                          placeholder="Ex: 2 personnes, Table 4 pers, 80 places..."
                          value={newSrvCapacity}
                          onChange={(e) => setNewSrvCapacity(e.target.value)}
                          className="w-full mt-1 p-2 bg-white rounded-xl border border-slate-200"
                        />
                      </div>

                      <div>
                        <label className="font-bold text-slate-700">Durée estimée (minutes ou 1440 pour nuitée)</label>
                        <input
                          type="number"
                          value={newSrvDuration}
                          onChange={(e) => setNewSrvDuration(Number(e.target.value))}
                          className="w-full mt-1 p-2 bg-white rounded-xl border border-slate-200"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="font-bold text-slate-700">Description détaillée de l'offre</label>
                        <input
                          type="text"
                          placeholder="Détails de l'hébergement, du plat ou du service"
                          value={newSrvDesc}
                          onChange={(e) => setNewSrvDesc(e.target.value)}
                          className="w-full mt-1 p-2 bg-white rounded-xl border border-slate-200"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="font-bold text-slate-700 flex items-center gap-1.5">
                          <ImageIcon className="w-3.5 h-3.5 text-[#005C3E]" />
                          Photos de l’offre <span className="font-normal text-slate-500">({servicePhotos.length}/5)</span>
                        </label>
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          multiple
                          onChange={handleSquarePhotoUpload}
                          className="w-full mt-1 p-2 bg-white rounded-xl border border-slate-200 text-xs file:mr-3 file:rounded-lg file:border-0 file:bg-emerald-50 file:px-3 file:py-2 file:font-semibold file:text-[#155b40]"
                        />
                        <p className="mt-1 text-[11px] text-slate-500">Jusqu’à 5 photos. Les deux premières apparaîtront sur l’annonce; les autres seront visibles en ouvrant les photos.</p>
                        {servicePhotoError && <p role="alert" className="mt-2 text-xs font-semibold text-rose-700">{servicePhotoError}</p>}
                        {servicePhotos.length > 0 && (
                          <div className="mt-3 grid grid-cols-3 sm:grid-cols-5 gap-2">
                            {servicePhotos.map((photo, index) => (
                              <div key={`${photo.file.name}-${index}`} className="relative aspect-square overflow-hidden rounded-xl border border-slate-200">
                                <img src={photo.preview} alt={`Aperçu ${index + 1}`} className="h-full w-full object-cover" />
                                <button type="button" onClick={() => handleRemoveSquarePhoto(index)} className="absolute inset-x-1 bottom-1 rounded-md bg-black/70 py-1 text-[10px] font-semibold text-white">Retirer</button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="sm:col-span-2">
                        <label className="font-bold text-slate-700">Équipements & Inclusions (séparés par des virgules)</label>
                        <input
                          type="text"
                          placeholder="Ex: Climatisation, Lit King-Size, Douche eau chaude, Wi-Fi 5G, Petit-déjeuner..."
                          value={newSrvDetails}
                          onChange={(e) => setNewSrvDetails(e.target.value)}
                          className="w-full mt-1 p-2 bg-white rounded-xl border border-slate-200"
                        />
                      </div>
                    </div>

                    <div className="flex justify-end gap-2 pt-2">
                      <button type="button" onClick={() => setShowAddService(false)} className="px-4 py-2 text-slate-500 font-bold">Annuler</button>
                      <button type="submit" disabled={isAddingService} className="px-5 py-2 bg-[#005C3E] text-white font-bold rounded-xl shadow-xs hover:bg-[#086F4B] disabled:opacity-60">
                        {isAddingService ? 'Publication…' : 'Publier l’offre'}
                      </button>
                    </div>
                  </form>
                )}

                <div className="space-y-4">
                  {currentPro.services?.map((srv) => {
                    const photos = srv.images && srv.images.length > 0 ? srv.images : (srv.featuredImage ? [srv.featuredImage] : []);

                    return (
                      <div key={srv.id} className="p-4 rounded-2xl border border-slate-200 bg-white hover:border-[#005C3E] transition-all flex flex-col md:flex-row gap-4 justify-between items-start md:items-center text-xs">
                        <div className="flex items-start gap-4">
                          {/* Multi-Photo visual block preview */}
                          {photos.length > 1 ? (
                            <div className="grid grid-cols-2 gap-1 w-32 h-16 rounded-xl overflow-hidden shrink-0 border border-slate-200">
                              <img src={photos[0]} alt={srv.title} className="w-full h-full object-cover" title="Photo 1" />
                              <img src={photos[1]} alt={srv.title} className="w-full h-full object-cover" title="Photo 2 (Douche/Accompagnement)" />
                            </div>
                          ) : photos.length === 1 ? (
                            <div className="w-16 h-16 rounded-xl overflow-hidden shrink-0 border border-slate-200">
                              <img src={photos[0]} alt={srv.title} className="w-full h-full object-cover" />
                            </div>
                          ) : null}

                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <h4 className="font-extrabold text-sm text-slate-900">{srv.title}</h4>
                              {photos.length > 1 && (
                                <span className="px-2 py-0.5 rounded-full text-[9px] font-black bg-emerald-100 text-[#005C3E]">
                                  2 photos associées
                                </span>
                              )}
                            </div>
                            <p className="text-slate-500 text-[11px]">{srv.description}</p>
                            
                            <div className="flex flex-wrap items-center gap-2 text-[10px] text-slate-500 pt-0.5">
                              {srv.capacity && <span className="font-bold text-slate-700">Capacité : {srv.capacity}</span>}
                              <span>•</span>
                              <span className="text-[#005C3E] font-black text-xs">
                                {srv.priceXAF.toLocaleString('fr-FR')} XAF
                              </span>
                            </div>
                          </div>
                        </div>

                        <button
                          onClick={() => deleteServiceFromPro(currentPro.id, srv.id)}
                          className="text-red-600 hover:text-red-800 text-xs font-bold px-3 py-1.5 rounded-lg border border-red-200 hover:bg-red-50 self-end md:self-auto"
                        >
                          Supprimer
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 4. BOOKINGS TAB */}
            {activeTab === 'bookings' && (
              <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
                <h3 className="font-extrabold text-base text-slate-900">Toutes les réservations reçues</h3>
                {proBookings.length === 0 ? (
                  <p className="text-xs text-slate-400 italic py-6 text-center">Aucune réservation pour le moment.</p>
                ) : (
                  <div className="space-y-3">
                    {proBookings.map((b) => (
                      <div key={b.id} className="p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-slate-900">{b.clientName}</span>
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                              b.status === 'ACCEPTED' ? 'bg-emerald-100 text-[#005C3E]' :
                              b.status === 'PENDING' ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-600'
                            }`}>
                              {b.status}
                            </span>
                          </div>
                          <p className="text-slate-600 text-xs mt-1">Prestation : {b.serviceName}</p>
                          <p className="text-slate-500 text-[11px]">Date : {b.date} à {b.time} • Tél : {b.clientPhone}</p>
                        </div>

                        <div className="flex items-center gap-2">
                          {b.status === 'PENDING' && (
                            <>
                              <button
                                onClick={() => updateBookingStatus(b.id, 'ACCEPTED')}
                                className="px-3 py-1.5 bg-[#005C3E] text-white font-bold rounded-lg hover:bg-[#086F4B]"
                              >
                                Accepter
                              </button>
                              <button
                                onClick={() => updateBookingStatus(b.id, 'REJECTED')}
                                className="px-3 py-1.5 bg-red-100 text-red-700 font-bold rounded-lg hover:bg-red-200"
                              >
                                Rejeter
                              </button>
                            </>
                          )}
                          {b.status === 'ACCEPTED' && (
                            <button
                              onClick={() => updateBookingStatus(b.id, 'COMPLETED')}
                              className="px-3 py-1.5 bg-blue-50 text-blue-700 font-bold rounded-lg hover:bg-blue-100"
                            >
                              Marquer terminée
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* 5. QUOTES TAB */}
            {activeTab === 'quotes' && (
              <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
                <h3 className="font-extrabold text-base text-slate-900">Demandes de devis à traiter</h3>
                {proQuotes.length === 0 ? (
                  <p className="text-xs text-slate-400 italic py-6 text-center">Aucune demande de devis en cours.</p>
                ) : (
                  <div className="space-y-4">
                    {proQuotes.map((q) => (
                      <div key={q.id} className="p-4 rounded-2xl border border-slate-200 space-y-2 text-xs">
                        <div className="flex items-center justify-between">
                          <h4 className="font-bold text-sm text-slate-900">{q.serviceTitle}</h4>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            q.status === 'ANSWERED' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                          }`}>
                            {q.status}
                          </span>
                        </div>
                        <p className="text-slate-600">Client : <strong>{q.clientName}</strong> ({q.clientPhone})</p>
                        <p className="bg-slate-50 p-3 rounded-xl border border-slate-100 text-slate-700 leading-relaxed">
                          « {q.description} »
                        </p>
                        {q.budgetXAF && (
                          <p className="text-emerald-700 font-bold">Budget estimé par le client : {q.budgetXAF.toLocaleString('fr-FR')} XAF</p>
                        )}

                        {q.status === 'PENDING' ? (
                          answeringQuoteId === q.id ? (
                            <div className="mt-3 space-y-2">
                              <textarea
                                rows={3}
                                placeholder="Votre proposition technique et chiffrage (XAF)..."
                                value={quoteAnswerText}
                                onChange={(e) => setQuoteAnswerText(e.target.value)}
                                className="w-full p-2.5 border border-slate-200 rounded-xl"
                              />
                              <div className="flex justify-end gap-2">
                                <button onClick={() => setAnsweringQuoteId(null)} className="px-3 py-1 text-slate-500">Annuler</button>
                                <button
                                  onClick={() => {
                                    answerQuoteRequest(q.id, quoteAnswerText);
                                    setAnsweringQuoteId(null);
                                    setQuoteAnswerText('');
                                  }}
                                  className="px-4 py-1.5 bg-[#005C3E] text-white font-bold rounded-lg"
                                >
                                  Envoyer la réponse
                                </button>
                              </div>
                            </div>
                          ) : (
                            <button
                              onClick={() => { setAnsweringQuoteId(q.id); setQuoteAnswerText(''); }}
                              className="px-4 py-1.5 bg-[#005C3E] text-white font-bold rounded-lg"
                            >
                              Répondre au client
                            </button>
                          )
                        ) : (
                          <div className="p-3 bg-emerald-50 rounded-xl text-emerald-900">
                            <strong>Réponse transmise :</strong> {q.replyNotes}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* 6. REVIEWS TAB */}
            {activeTab === 'reviews' && (
              <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
                <h3 className="font-extrabold text-base text-slate-900">Avis clients & Droit de réponse</h3>
                {proReviews.length === 0 ? (
                  <p className="text-xs text-slate-400 italic py-6 text-center">Aucun avis reçu.</p>
                ) : (
                  <div className="space-y-4">
                    {proReviews.map((r) => (
                      <div key={r.id} className="p-4 rounded-2xl border border-slate-200 space-y-2 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-slate-900">{r.clientName}</span>
                          <span className="text-amber-500 font-bold">★ {r.rating} / 5</span>
                        </div>
                        <p className="text-slate-700">« {r.comment} »</p>

                        {r.proReply ? (
                          <div className="p-3 bg-slate-50 border-l-2 border-[#005C3E] rounded-r-xl">
                            <span className="font-bold text-[#005C3E]">Votre réponse :</span>
                            <p className="text-slate-600 mt-0.5">{r.proReply}</p>
                          </div>
                        ) : replyingReviewId === r.id ? (
                          <div className="space-y-2 pt-2">
                            <textarea
                              rows={2}
                              placeholder="Rédigez votre réponse courtoise..."
                              value={replyText}
                              onChange={(e) => setReplyText(e.target.value)}
                              className="w-full p-2 border border-slate-200 rounded-lg"
                            />
                            <div className="flex justify-end gap-2">
                              <button onClick={() => setReplyingReviewId(null)} className="px-3 py-1 text-slate-500">Annuler</button>
                              <button
                                onClick={() => {
                                  replyToReview(r.id, replyText);
                                  setReplyingReviewId(null);
                                  setReplyText('');
                                }}
                                className="px-4 py-1.5 bg-[#005C3E] text-white font-bold rounded-lg"
                              >
                                Publier la réponse
                              </button>
                            </div>
                          </div>
                        ) : (
                          <button
                            onClick={() => { setReplyingReviewId(r.id); setReplyText(''); }}
                            className="text-xs font-bold text-[#005C3E] hover:underline"
                          >
                            Répondre à cet avis
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* 7. SUBSCRIPTIONS & GRACE PERIOD WITH METALLIC BADGES AND GROUPED PLANS */}
            {activeTab === 'subscriptions' && (
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-sm space-y-8">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="p-2 rounded-xl bg-emerald-50 text-[#005C3E]">
                      <Crown className="w-5 h-5 text-[#E5A910]" />
                    </span>
                    <h3 className="font-extrabold text-xl text-slate-900">
                      Formules d'Abonnement Officielles PAGE_237 (+237)
                    </h3>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    Tarifs clairs en Franc CFA (XAF). Chaque abonnement attribue un badge certifié en Bronze, Argent ou Or, et bénéficie de 7 jours de période de grâce.
                  </p>
                </div>

                {/* 4 Plans Grid (Gratuit, Bronze, Argent, Or) */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
                  {SUBSCRIPTION_PLANS.map((plan) => {
                    const isGold = plan.tier === 'plan_10000';
                    const isSilver = plan.tier === 'plan_5000';
                    const isBronze = plan.tier === 'plan_3000';
                    const isFree = plan.tier === 'free';

                    return (
                      <div 
                        key={plan.id}
                        className={`rounded-3xl border-2 flex flex-col justify-between p-5 transition-all relative overflow-hidden ${
                          isGold 
                            ? 'border-amber-400 bg-gradient-to-b from-amber-50/50 via-white to-amber-50/30 shadow-md ring-2 ring-amber-400/20' 
                            : isSilver 
                            ? 'border-slate-300 bg-gradient-to-b from-slate-50 via-white to-slate-50/40 shadow-xs' 
                            : isBronze 
                            ? 'border-[#B45309]/40 bg-gradient-to-b from-amber-50/30 via-white to-orange-50/20 shadow-xs' 
                            : 'border-slate-200 bg-slate-50/40'
                        }`}
                      >
                        {/* Top Ribbon for Gold / Recommended */}
                        {isGold && (
                          <div className="absolute top-0 right-0 bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 font-black text-[9px] uppercase px-3 py-1 rounded-bl-xl shadow-xs flex items-center gap-1">
                            <Sparkles className="w-3 h-3 text-slate-950" />
                            Prestige Élite
                          </div>
                        )}

                        <div>
                          {/* Plan Badge Header */}
                          <div className="mb-3">
                            {plan.badgeMetal ? (
                              <MetalBadge tier={plan.badgeMetal} size="md" />
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-black bg-emerald-100 text-[#005C3E]">
                                Offre Découverte
                              </span>
                            )}
                          </div>

                          <h4 className="font-extrabold text-base text-slate-900">{plan.name}</h4>
                          <p className="text-[11px] text-slate-500 mt-0.5">{plan.subtitle}</p>

                          {/* Price */}
                          <div className="mt-4 pb-4 border-b border-slate-100">
                            {plan.priceXAF === 0 ? (
                              <p className="text-2xl font-black text-[#005C3E]">
                                0 FCFA <span className="text-xs font-bold text-slate-500">/ 1er mois</span>
                              </p>
                            ) : (
                              <p className={`text-2xl font-black ${isGold ? 'text-amber-800' : isSilver ? 'text-slate-800' : 'text-[#B45309]'}`}>
                                {plan.priceXAF.toLocaleString('fr-FR')} <span className="text-xs font-bold text-slate-500">FCFA {plan.period}</span>
                              </p>
                            )}
                          </div>

                          {/* Features list */}
                          <ul className="mt-4 space-y-2 text-xs text-slate-600">
                            {plan.features.map((f, i) => (
                              <li key={i} className="flex items-start gap-2">
                                <CheckCircle2 className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${
                                  isGold ? 'text-amber-600' : isSilver ? 'text-slate-600' : isBronze ? 'text-[#B45309]' : 'text-emerald-600'
                                }`} />
                                <span className="leading-snug">{f}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        {/* Action CTA Button */}
                        <div className="pt-6 mt-4">
                          {plan.priceXAF > 0 ? (
                            <button
                              onClick={() => onOpenMomoModal(plan.tier as any, plan.name, plan.priceXAF, currentPro.id)}
                              className={`w-full py-2.5 rounded-xl font-black text-xs shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-95 ${
                                isGold 
                                  ? 'bg-gradient-to-r from-amber-500 hover:from-amber-600 to-yellow-500 text-slate-950 font-black shadow-amber-500/20 shadow-md' 
                                  : isSilver 
                                  ? 'bg-slate-800 hover:bg-slate-900 text-white shadow-slate-800/20' 
                                  : 'bg-[#B45309] hover:bg-[#92400E] text-white'
                              }`}
                            >
                              <Smartphone className="w-4 h-4 text-[#E5A910]" />
                              <span>Activer via Mobile Money</span>
                            </button>
                          ) : (
                            <div className="w-full py-2 rounded-xl text-center text-xs font-bold text-emerald-800 bg-emerald-50 border border-emerald-200">
                              Inclus à l'inscription
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* =========================================================================
                    SECTION ABONNEMENTS GROUPÉS (Pour vendeurs fidèles > 5 mois avec >= 3 entreprises)
                    ========================================================================= */}
                <div className="pt-6 border-t border-slate-200/80 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 text-amber-950 font-extrabold text-xs mb-1">
                        <Layers className="w-3.5 h-3.5 text-amber-600" />
                        Abonnements Groupés Multi-Entreprises (3 Mois)
                      </div>
                      <h4 className="text-lg font-black text-slate-900">
                        Packs Économiques pour Vendeurs Fidèles
                      </h4>
                      <p className="text-xs text-slate-500">
                        Éligibilité : Vendeurs et administrateurs actifs sur PAGE_237 depuis plus de <strong>05 mois</strong> et possédant <strong>03 entreprises ou plus</strong>.
                      </p>
                    </div>

                    <span className="px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 font-bold text-xs self-start sm:self-auto">
                      Remise trimestrielle incluse
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    {GROUPED_SUBSCRIPTION_PLANS.map((gPlan) => (
                      <div 
                        key={gPlan.id}
                        className={`rounded-3xl border-2 p-5 flex flex-col justify-between transition-all relative overflow-hidden ${
                          gPlan.tier === 'grouped_empire_80k' 
                            ? 'border-amber-400 bg-gradient-to-br from-amber-50 via-white to-amber-100/40 shadow-lg ring-2 ring-amber-400/30' 
                            : 'border-slate-300 bg-white shadow-xs hover:border-slate-400'
                        }`}
                      >
                        {gPlan.tier === 'grouped_empire_80k' && (
                          <div className="absolute top-0 right-0 bg-[#005C3E] text-white font-black text-[9px] uppercase px-3 py-1 rounded-bl-xl shadow-xs">
                            EMPIRE • TOP 1
                          </div>
                        )}

                        <div>
                          <div className="mb-2">
                            {gPlan.tier === 'grouped_empire_80k' ? (
                              <MetalBadge tier="OR" size="md" />
                            ) : (
                              <MetalBadge tier="ARGENT" size="md" />
                            )}
                          </div>

                          <h5 className="font-extrabold text-base text-slate-900">{gPlan.name}</h5>
                          <p className="text-[11px] text-slate-500 mt-0.5">{gPlan.subtitle}</p>

                          <div className="mt-3 pb-3 border-b border-slate-100">
                            <p className="text-2xl font-black text-[#005C3E]">
                              {gPlan.priceXAF.toLocaleString('fr-FR')} <span className="text-xs font-bold text-slate-500">FCFA {gPlan.period}</span>
                            </p>
                            <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md inline-block mt-1">
                              Couvre {gPlan.enterprisesIncluded} entreprises
                            </span>
                          </div>

                          <ul className="mt-3 space-y-1.5 text-xs text-slate-600">
                            {gPlan.features.map((f, i) => (
                              <li key={i} className="flex items-start gap-1.5">
                                <CheckCircle2 className="w-3.5 h-3.5 text-[#005C3E] shrink-0 mt-0.5" />
                                <span className="leading-snug">{f}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div className="pt-5 mt-3">
                          <button
                            onClick={() => onOpenMomoModal(gPlan.tier as any, gPlan.name, gPlan.priceXAF, currentPro.id)}
                            className="w-full py-2.5 rounded-xl font-black text-xs bg-[#005C3E] hover:bg-[#086F4B] text-white shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-95"
                          >
                            <Smartphone className="w-4 h-4 text-[#E5A910]" />
                            <span>Souscrire ce Pack Groupé</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* 8. INVOICES TAB WITH QR CODE & CONSUMPTION STATUS */}
            {activeTab === 'invoices' && (
              <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                  <div>
                    <h3 className="font-extrabold text-base text-slate-900 flex items-center gap-2">
                      <Receipt className="w-5 h-5 text-[#005C3E]" />
                      Factures & Ventes Enregistrées ({proInvoices.length})
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Suivez les paiements reçus et vérifiez la consommation des réservations clients
                    </p>
                  </div>
                  
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      onClick={() => setActiveTab('transactions')}
                      className="px-3.5 py-2 bg-emerald-50 hover:bg-emerald-100 text-[#005C3E] border border-emerald-200 rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition-colors shadow-2xs"
                    >
                      <TrendingUp className="w-4 h-4 text-[#005C3E]" />
                      Graphique des Transactions
                    </button>

                    <button
                      onClick={() => setShowScannerModal(true)}
                      className="px-4 py-2 bg-[#005C3E] hover:bg-[#086F4B] text-white rounded-xl text-xs font-extrabold flex items-center gap-2 transition-colors shadow-xs"
                    >
                      <QrCode className="w-4 h-4 text-[#E5A910]" />
                      Scanner un QR Code Client
                    </button>
                  </div>
                </div>

                {/* Anti-double consumption advice */}
                <div className="p-3.5 bg-emerald-50 rounded-2xl border border-emerald-200 text-xs text-emerald-900 flex items-start gap-3">
                  <ShieldCheck className="w-5 h-5 text-[#005C3E] shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <p className="font-bold">Contrôle en présentiel & Anti-double consommation :</p>
                    <p className="text-[11px] text-emerald-800 leading-relaxed">
                      Chaque client qui réserve reçoit une facture officielle avec un QR code à usage unique. Lorsque le client se présente dans votre établissement, scannez son code pour valider la prestation et empêcher qu'il soit consommé une seconde fois.
                    </p>
                  </div>
                </div>

                {proInvoices.length === 0 ? (
                  <p className="text-xs text-slate-400 italic py-6 text-center">Aucune facture enregistrée pour votre compte.</p>
                ) : (
                  <div className="space-y-3">
                    {proInvoices.map((inv) => {
                      const isCons = inv.consumedStatus === 'CONSOMME';
                      return (
                        <div key={inv.id} className="p-4 rounded-xl border border-slate-200 hover:border-slate-300 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs bg-slate-50/40">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="font-mono font-bold text-slate-900">{inv.invoiceNumber}</span>
                              <span className="text-slate-400">•</span>
                              <span className="font-bold text-slate-800">{inv.recipientName}</span>
                              {isCons ? (
                                <span className="px-2 py-0.5 rounded-full text-[9px] font-extrabold bg-red-100 text-red-700 border border-red-200">
                                  Consommé
                                </span>
                              ) : (
                                <span className="px-2 py-0.5 rounded-full text-[9px] font-extrabold bg-emerald-100 text-[#005C3E] border border-emerald-200 animate-pulse">
                                  Non consommé
                                </span>
                              )}
                            </div>
                            <p className="text-slate-600 text-[11px] font-medium">
                              {inv.serviceName || inv.description}
                            </p>
                            <p className="text-slate-400 text-[10px]">
                              Émise le : {new Date(inv.createdAt).toLocaleDateString()} • Règlement : <strong className="text-slate-700">{inv.paymentMethod || 'Orange / MTN MoMo'}</strong>
                              {inv.consumedAt && (
                                <span className="text-slate-500 ml-1">
                                  • Validé sur place le {new Date(inv.consumedAt).toLocaleString('fr-FR')}
                                </span>
                              )}
                            </p>
                          </div>

                          <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
                            <span className="font-extrabold text-slate-900 text-sm">
                              {inv.amount.toLocaleString('fr-FR')} XAF
                            </span>

                            <button
                              onClick={() => setSelectedInvoiceForQr(inv)}
                              className="px-3 py-1.5 bg-white border border-slate-200 hover:border-[#005C3E] text-slate-700 text-xs font-bold rounded-lg flex items-center gap-1 transition-colors"
                            >
                              <QrCode className="w-3.5 h-3.5 text-[#005C3E]" />
                              Voir QR
                            </button>

                            {!isCons && (
                              <button
                                onClick={() => setShowScannerModal(true)}
                                className="px-3 py-1.5 bg-[#005C3E] hover:bg-[#086F4B] text-white text-xs font-bold rounded-lg flex items-center gap-1 transition-colors"
                              >
                                Valider
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* NEW TAB: QR CODE SCANNER (CONTROLE ANTI-DOUBLE CONSOMMATION) */}
            {activeTab === 'qr_scanner' && (
              <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-5">
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-[#005C3E] flex items-center justify-center font-bold">
                      <QrCode className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-extrabold text-base text-slate-900">Scanner & Contrôle QR Code Client</h3>
                      <p className="text-xs text-slate-500">
                        Vérification instantanée lors du passage du client en boutique ou cabinet
                      </p>
                    </div>
                  </div>
                </div>

                <div className="p-8 bg-slate-50 border-2 border-dashed border-[#005C3E]/30 rounded-3xl text-center space-y-4 max-w-md mx-auto">
                  <div className="w-16 h-16 rounded-full bg-emerald-100 text-[#005C3E] mx-auto flex items-center justify-center shadow-inner">
                    <Camera className="w-8 h-8" />
                  </div>
                  <div>
                    <h4 className="font-extrabold text-base text-slate-900">
                      Ouvrir le lecteur de QR Code
                    </h4>
                    <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                      Utilisez la caméra de votre smartphone ou saisissez le numéro de facture pour vérifier si le service a déjà été consommé.
                    </p>
                  </div>

                  <button
                    onClick={() => setShowScannerModal(true)}
                    className="px-6 py-3 bg-[#005C3E] hover:bg-[#086F4B] text-white rounded-2xl text-xs font-extrabold shadow-md transition-all flex items-center justify-center gap-2 mx-auto"
                  >
                    <QrCode className="w-4 h-4 text-[#E5A910]" />
                    Lancer le Scanner Caméra & Anti-Fraude
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                  <div className="p-4 bg-emerald-50/60 rounded-xl border border-emerald-200 text-xs space-y-1">
                    <span className="font-bold text-[#005C3E] flex items-center gap-1">
                      <CheckCircle2 className="w-4 h-4" /> Première consommation :
                    </span>
                    <p className="text-slate-600 leading-relaxed">
                      Si le bon est valide et n'a jamais été utilisé, le système enregistre l'heure, le valide et confirme que vous pouvez honorer la prestation.
                    </p>
                  </div>
                  <div className="p-4 bg-red-50/60 rounded-xl border border-red-200 text-xs space-y-1">
                    <span className="font-bold text-red-700 flex items-center gap-1">
                      <AlertCircle className="w-4 h-4" /> Blocage double consommation :
                    </span>
                    <p className="text-slate-600 leading-relaxed">
                      Si le client tente de réutiliser un QR code déjà validé, le système déclenche une alarme rouge et refuse la prestation.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* NEW TAB: MA LOCALISATION SUR LA CARTE (GPS & ITINÉRAIRE GOOGLE MAPS) */}
            {activeTab === 'location_map' && (
              <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                  <div>
                    <h3 className="font-extrabold text-base text-slate-900 flex items-center gap-2">
                      <MapPin className="w-5 h-5 text-[#005C3E]" />
                      Ma Localisation sur la Carte PAGE_237
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Définissez votre position GPS exacte pour permettre aux clients de vous localiser sur la carte
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 px-3 py-1 bg-emerald-50 text-[#005C3E] rounded-full text-[11px] font-bold border border-emerald-200 w-fit">
                    <Navigation className="w-3.5 h-3.5" />
                    GPS actif au Cameroun (+237)
                  </div>
                </div>

                {/* Instructions banner */}
                <div className="bg-blue-50/80 rounded-2xl p-4 border border-blue-200/80 text-xs text-blue-950 flex items-start gap-3">
                  <Sparkles className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <p className="font-bold">Comment les clients vous trouvent-ils ?</p>
                    <p className="text-[11px] text-blue-800 leading-relaxed">
                      Cliquez directement sur la carte ci-dessous ou déplacez le repère pour positionner votre commerce ou cabinet. Les clients pourront ainsi calculer leur itinéraire GPS et savoir exactement où vous vous trouvez à {currentPro.city}.
                    </p>
                  </div>
                </div>

                {/* Interactive Map in Picker Mode */}
                <InteractiveCameroonMap
                  mode="picker"
                  proToEdit={currentPro}
                  initialLat={currentPro.latitude || 4.0511}
                  initialLng={currentPro.longitude || 9.7085}
                  onLocationPicked={(lat, lng, address) => {
                    updateProCoordinates(currentPro.id, lat, lng, address);
                  }}
                />
              </div>
            )}

            {/* 9. ADS TAB */}
            {activeTab === 'ads' && (
              <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-extrabold text-base text-slate-900">Campagnes publicitaires & Bannières</h3>
                  <button
                    onClick={() => setShowNewAd(!showNewAd)}
                    className="px-3.5 py-1.5 bg-[#005C3E] text-white text-xs font-bold rounded-xl flex items-center gap-1.5"
                  >
                    <Plus className="w-4 h-4" />
                    Créer une campagne
                  </button>
                </div>

                {showNewAd && (
                  <form onSubmit={handleCreateAd} className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3 text-xs">
                    <h4 className="font-bold text-slate-900">Nouvelle campagne publicitaire au forfait</h4>
                    <div>
                      <label className="font-bold text-slate-700">Titre accrocheur</label>
                      <input
                        type="text"
                        placeholder="Ex: -20% sur nos bilans de santé ce mois-ci..."
                        value={adTitle}
                        onChange={(e) => setAdTitle(e.target.value)}
                        className="w-full mt-1 p-2 bg-white rounded-lg border border-slate-200"
                        required
                      />
                    </div>
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Emplacement publicitaire</label>
                      <CustomSelectDropdown
                        value={adPlacement}
                        onChange={(val) => setAdPlacement(val as any)}
                        size="sm"
                        options={[
                          { value: 'CATEGORY_TOP', label: 'En tête de catégorie', subLabel: '40 000 XAF / 30 jours' },
                          { value: 'HERO', label: 'Bannière principale d\'accueil', subLabel: '60 000 XAF / 30 jours', badge: 'Prestige' }
                        ]}
                      />
                    </div>
                    <div className="flex justify-end gap-2 pt-2">
                      <button type="button" onClick={() => setShowNewAd(false)} className="px-3 py-1.5 text-slate-500">Annuler</button>
                      <button type="submit" className="px-4 py-1.5 bg-[#005C3E] text-white font-bold rounded-lg">Soumettre pour validation</button>
                    </div>
                  </form>
                )}

                <div className="space-y-3">
                  {proCampaigns.map((c) => (
                    <div key={c.id} className="p-4 rounded-xl border border-slate-200 flex items-center justify-between text-xs">
                      <div>
                        <span className="font-bold text-slate-900">{c.title}</span>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          Emplacement : {c.placement} • Clics mesurés : <strong>{c.clicksCount}</strong>
                        </p>
                      </div>
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                        c.status === 'ACTIVE' ? 'bg-emerald-100 text-[#005C3E]' : 'bg-amber-100 text-amber-800'
                      }`}>
                        {c.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 10. VIDEO DE PRESENTATION VENDEUR (30s A 90s - STYLE ALIBABA) */}
            {activeTab === 'video_presentation' && (
              <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                  <div>
                    <h3 className="font-extrabold text-base text-slate-900 flex items-center gap-2">
                      <Video className="w-5 h-5 text-[#005C3E]" />
                      Vidéo de Présentation Vendeur Authentique (30s – 90s)
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Rassurez vos clients camerounais et de la diaspora comme sur Alibaba grâce à une vidéo réelle de votre commerce, atelier ou hôtel.
                    </p>
                  </div>
                  <span className="px-3 py-1 bg-emerald-50 text-[#005C3E] border border-emerald-200 rounded-full text-[11px] font-black w-fit">
                    Durée requise : 30 à 90 sec
                  </span>
                </div>

                {videoNotice && (
                  <div className={`p-4 rounded-2xl text-xs flex items-center gap-3 ${
                    videoNotice.type === 'success'
                      ? 'bg-emerald-50 text-[#005C3E] border border-emerald-200'
                      : 'bg-red-50 text-red-700 border border-red-200'
                  }`}>
                    {videoNotice.type === 'success' ? (
                      <CheckCircle2 className="w-5 h-5 shrink-0" />
                    ) : (
                      <AlertCircle className="w-5 h-5 shrink-0" />
                    )}
                    <span className="font-semibold">{videoNotice.msg}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Form */}
                  <form onSubmit={handleSaveVendorVideo} className="space-y-4 text-xs">
                    <div>
                      <label className="font-bold text-slate-700 flex items-center justify-between">
                        <span>Titre de la vidéo</span>
                        <span className="text-[10px] text-slate-400">Court et percutant</span>
                      </label>
                      <input
                        type="text"
                        value={vendorVideoTitle}
                        onChange={(e) => setVendorVideoTitle(e.target.value)}
                        placeholder="Ex: Visite guidée de nos chambres et du restaurant"
                        className="w-full mt-1.5 p-3 rounded-xl border border-slate-200 focus:outline-none focus:border-[#005C3E]"
                        required
                      />
                    </div>

                    <div>
                      <label className="font-bold text-slate-700 flex items-center justify-between">
                        <span>URL de la vidéo (MP4 / WebM / CDN)</span>
                        <span className="text-[10px] text-slate-400">Lien direct hébergé</span>
                      </label>
                      <input
                        type="url"
                        value={vendorVideoUrl}
                        onChange={(e) => setVendorVideoUrl(e.target.value)}
                        placeholder="https://assets.example.com/video.mp4"
                        className="w-full mt-1.5 p-3 rounded-xl border border-slate-200 focus:outline-none focus:border-[#005C3E] font-mono text-[11px]"
                        required
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between">
                        <label className="font-bold text-slate-700">Durée exacte de la vidéo (en secondes)</label>
                        <span className={`text-[11px] font-black px-2 py-0.5 rounded-md ${
                          vendorVideoDuration >= 30 && vendorVideoDuration <= 90
                            ? 'bg-emerald-100 text-[#005C3E]'
                            : 'bg-red-100 text-red-700'
                        }`}>
                          {vendorVideoDuration} secondes {vendorVideoDuration >= 30 && vendorVideoDuration <= 90 ? '· Conforme' : '· À corriger'}
                        </span>
                      </div>
                      <input
                        type="number"
                        min={30}
                        max={90}
                        value={vendorVideoDuration}
                        onChange={(e) => setVendorVideoDuration(Number(e.target.value))}
                        className="w-full mt-1.5 p-3 rounded-xl border border-slate-200 focus:outline-none focus:border-[#005C3E]"
                        required
                      />
                      <p className="text-[10px] text-slate-500 mt-1">
                        Règle stricte PAGE_237 : Entre 30 secondes minimum et 90 secondes maximum.
                      </p>
                    </div>

                    {/* Presets rapides de démonstration */}
                    <div className="pt-1">
                      <span className="text-[11px] font-bold text-slate-500 block mb-2">Vidéos exemples prêtes à l'emploi (libres de droits) :</span>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setVendorVideoUrl('https://assets.mixkit.co/videos/preview/mixkit-hotel-room-and-terrace-with-a-pool-view-41221-large.mp4');
                            setVendorVideoDuration(48);
                            setVendorVideoTitle('Visite guidée des chambres et terrasses');
                          }}
                          className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 rounded-lg text-[10px] font-bold text-slate-700"
                        >
                          Hôtel / Chambre (48s)
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setVendorVideoUrl('https://assets.mixkit.co/videos/preview/mixkit-hands-of-a-carpenter-measuring-a-piece-of-wood-42456-large.mp4');
                            setVendorVideoDuration(42);
                            setVendorVideoTitle('Démonstration atelier de menuiserie artisanale');
                          }}
                          className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 rounded-lg text-[10px] font-bold text-slate-700"
                        >
                          Artisan / Atelier (42s)
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setVendorVideoUrl('https://assets.mixkit.co/videos/preview/mixkit-chef-garnishing-a-delicious-gourmet-dish-43306-large.mp4');
                            setVendorVideoDuration(55);
                            setVendorVideoTitle('Cuisine en direct et préparation de plats');
                          }}
                          className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 rounded-lg text-[10px] font-bold text-slate-700"
                        >
                          Restaurant / Cuisine (55s)
                        </button>
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={vendorVideoDuration < 30 || vendorVideoDuration > 90}
                      className="w-full py-3 bg-[#005C3E] hover:bg-[#086F4B] disabled:opacity-50 text-white font-extrabold rounded-xl shadow-xs transition-colors flex items-center justify-center gap-2"
                    >
                      <Video className="w-4 h-4 text-[#E5A910]" />
                      Enregistrer ma Vidéo Vendeur
                    </button>
                  </form>

                  {/* Video Live Preview */}
                  <div className="bg-slate-900 rounded-2xl p-4 flex flex-col justify-between text-white overflow-hidden shadow-lg border border-slate-800">
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
                          <Play className="w-3.5 h-3.5" />
                          Aperçu en direct (Vue Client)
                        </span>
                        <span className="text-[10px] bg-white/10 px-2 py-0.5 rounded-md font-mono">
                          {vendorVideoDuration}s
                        </span>
                      </div>
                      
                      <div className="relative rounded-xl overflow-hidden aspect-video bg-black flex items-center justify-center">
                        {vendorVideoUrl ? (
                          <video
                            src={vendorVideoUrl}
                            controls
                            className="w-full h-full object-cover"
                            playsInline
                          />
                        ) : (
                          <div className="text-center p-6 text-slate-400 text-xs">
                            <Video className="w-8 h-8 mx-auto mb-2 opacity-50" />
                            Saisissez une URL vidéo pour prévisualiser
                          </div>
                        )}
                      </div>

                      <div className="mt-3">
                        <p className="font-bold text-sm text-white">{vendorVideoTitle || 'Sans titre'}</p>
                        <p className="text-xs text-slate-400 mt-0.5">
                          {currentPro.name} • {currentPro.city}
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 p-3 bg-white/5 rounded-xl border border-white/10 text-[11px] text-slate-300 space-y-1">
                      <div className="flex items-center gap-1.5 text-emerald-300 font-bold">
                        <Award className="w-3.5 h-3.5" />
                        Bonus visibilité :
                      </div>
                      <p className="leading-relaxed">
                        Les établissements avec vidéo de présentation gagnent +25 points dans les résultats de recherche PAGE_237 et bénéficient du badge « Vendeur Authentifié Vidéo ».
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 11. VERIFICATION vérification d’identité anti-fraude (2 500 FCFA - PAIEMENT SUPER ADMIN DIRECT) */}
            {activeTab === 'verification' && (
              <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-[#005C3E] text-white flex items-center justify-center shadow-sm">
                      <ShieldCheck className="w-6 h-6 text-[#E5A910]" />
                    </div>
                    <div>
                      <h3 className="font-extrabold text-base text-slate-900">
                        Vérification d’identité anti-fraude & Badge Officiel (+237)
                      </h3>
                      <p className="text-xs text-slate-500">
                        Pour éviter les fraudes et arnaques, soumettez votre document d'identité (Recto/Verso) et photo de vérification. Le Super Admin valide votre identité.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-xs font-black text-[#005C3E] bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-200">
                      Frais uniques : 2 500 FCFA
                    </span>
                  </div>
                </div>

                {/* Status bar */}
                {/* Prominent Automated KYC 5-Step Flow Banner */}
                <div className="p-6 bg-gradient-to-br from-[#005C3E] via-[#043e2b] to-emerald-950 text-white rounded-2xl shadow-xl border border-emerald-500/30 flex flex-col sm:flex-row items-center justify-between gap-5 relative overflow-hidden">
                  <div className="absolute -right-10 -bottom-10 w-44 h-44 bg-emerald-400/10 rounded-full blur-2xl pointer-events-none" />
                  <div className="space-y-1.5 z-10 text-center sm:text-left">
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-400/20 text-amber-300 rounded-full text-xs font-black border border-amber-400/30">
                      <Sparkles className="w-3.5 h-3.5" />
                      FLOW OFFICIEL EN 5 ÉTAPES
                    </div>
                    <h3 className="text-lg font-black text-white">
                      Vérification biométrique & badge vendeur vérifié
                    </h3>
                    <p className="text-xs text-emerald-100 max-w-xl">
                      Scannez votre documents recto/verso, passez la détection live de vivacité Smile Identity (&gt; 90%), puis activez votre badge officiel et boostez vos offres en tête de liste.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowKycModal(true)}
                    className="shrink-0 z-10 px-5 py-3.5 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 font-black rounded-xl text-xs sm:text-sm shadow-lg hover:shadow-xl transition-all flex items-center gap-2 transform active:scale-95 cursor-pointer"
                  >
                    <ShieldCheck className="w-5 h-5 text-emerald-950" />
                    Devenir vendeur vérifié - Obtenir le badge bleu
                  </button>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                  <div>
                    <span className="text-slate-500 font-medium">Statut de la vérification : </span>
                    <strong className={`ml-1 font-bold ${
                      currentPro.isVerified ? 'text-[#005C3E]' :
                      currentPro.verificationStatus === 'IN_REVIEW' ? 'text-amber-600' : 'text-slate-700'
                    }`}>
                      {currentPro.isVerified
                        ? 'Vérifié & Certifié PAGE_237'
                        : currentPro.verificationStatus === 'IN_REVIEW'
                        ? 'En cours d\'examen par le Super Admin'
                        : 'Non vérifié'}
                    </strong>
                    {currentPro.cniNumber && (
                      <span className="text-slate-500 text-[11px] block sm:inline sm:ml-2">
                        (N° de pièce d’identité : {currentPro.cniNumber})
                      </span>
                    )}
                  </div>

                  {currentPro.isVerified ? (
                    <span className="bg-[#005C3E] text-white text-[11px] font-black px-3 py-1 rounded-full flex items-center gap-1 shadow-xs">
                      <ShieldCheck className="w-3.5 h-3.5 text-[#E5A910]" />
                      Badge Vérifié Actif (+150 pts priorité)
                    </span>
                  ) : (
                    <span className="bg-amber-100 text-amber-800 text-[11px] font-bold px-3 py-1 rounded-full border border-amber-200">
                      Paiement de 2 500 FCFA requis après vérification biométrique
                    </span>
                  )}
                </div>

                {cniSuccessMsg && (
                  <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-xs text-[#005C3E] flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      <p className="font-extrabold">{cniSuccessMsg}</p>
                      <p className="text-[11px] text-emerald-800">
                        Votre dossier a été transmis à l'administrateur <strong>brunospencer77@gmail.com</strong> pour vérification d'authenticité.
                      </p>
                    </div>
                  </div>
                )}

                {cniErrorMsg && (
                  <div className="p-4 bg-red-50 border border-red-200 rounded-2xl text-xs text-red-700 flex items-center gap-3">
                    <AlertCircle className="w-5 h-5 shrink-0" />
                    <span>{cniErrorMsg}</span>
                  </div>
                )}

                <form onSubmit={handleSendCniVerification} className="space-y-5 text-xs">
                  {/* Personal details */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="font-bold text-slate-700">Nom et Prénom (selon la pièce d’identité)</label>
                      <input
                        type="text"
                        value={cniFullName}
                        onChange={(e) => setCniFullName(e.target.value)}
                        placeholder="Ex: Nguemo Jean-Paul"
                        className="w-full mt-1.5 p-3 rounded-xl border border-slate-200 focus:outline-none focus:border-[#005C3E]"
                        required
                      />
                    </div>

                    <div>
                      <label className="font-bold text-slate-700">Date de naissance sur la pièce d’identité</label>
                      <input
                        type="date"
                        value={cniBirthDate}
                        onChange={(e) => setCniBirthDate(e.target.value)}
                        className="w-full mt-1.5 p-3 rounded-xl border border-slate-200 focus:outline-none focus:border-[#005C3E]"
                        required
                      />
                    </div>

                    <div>
                      <label className="font-bold text-slate-700">Numéro de la pièce d'identité camerounaise</label>
                      <input
                        type="text"
                        value={cniIdNum}
                        onChange={(e) => setCniIdNum(e.target.value)}
                        placeholder="Ex: 110928374"
                        className="w-full mt-1.5 p-3 rounded-xl border border-slate-200 focus:outline-none focus:border-[#005C3E] font-mono"
                        required
                      />
                    </div>
                  </div>

                  {/* Anti-fraud documents: Recto, Verso, and Selfie holding document d'identité */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                      <label className="font-bold text-slate-700 block">
                        1. Scan Document recto
                      </label>
                      <input
                        type="url"
                        value={cniRecto}
                        onChange={(e) => setCniRecto(e.target.value)}
                        placeholder="URL de la photo Recto"
                        className="w-full p-2 bg-white rounded-xl border border-slate-200 text-[11px]"
                        required
                      />
                      {cniRecto && (
                        <div className="h-28 rounded-xl overflow-hidden border border-slate-200 bg-black/5 mt-2">
                          <img src={cniRecto} alt="Document recto" className="w-full h-full object-cover" />
                        </div>
                      )}
                    </div>

                    <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                      <label className="font-bold text-slate-700 block">
                        2. Scan Document verso
                      </label>
                      <input
                        type="url"
                        value={cniVerso}
                        onChange={(e) => setCniVerso(e.target.value)}
                        placeholder="URL de la photo Verso"
                        className="w-full p-2 bg-white rounded-xl border border-slate-200 text-[11px]"
                        required
                      />
                      {cniVerso && (
                        <div className="h-28 rounded-xl overflow-hidden border border-slate-200 bg-black/5 mt-2">
                          <img src={cniVerso} alt="Document verso" className="w-full h-full object-cover" />
                        </div>
                      )}
                    </div>

                    <div className="p-4 bg-emerald-50/50 rounded-2xl border border-emerald-200 space-y-2">
                      <label className="font-bold text-emerald-950 block">
                        3. Photo de vérification en main (Anti-Arnaque)
                      </label>
                      <input
                        type="url"
                        value={cniSelfie}
                        onChange={(e) => setCniSelfie(e.target.value)}
                        placeholder="URL de la photo tenant la pièce d’identité"
                        className="w-full p-2 bg-white rounded-xl border border-slate-200 text-[11px]"
                        required
                      />
                      {cniSelfie && (
                        <div className="h-28 rounded-xl overflow-hidden border border-emerald-200 bg-black/5 mt-2">
                          <img src={cniSelfie} alt="Selfie tenant la pièce d’identité" className="w-full h-full object-cover" />
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Payment fee section: 2 500 FCFA to Super Admin official accounts */}
                  <div className="p-5 bg-gradient-to-br from-amber-50 to-orange-50 rounded-2xl border border-amber-200 space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Smartphone className="w-5 h-5 text-amber-700" />
                        <h4 className="font-black text-sm text-amber-950">
                          Règlement des frais de vérification d’identité (2 500 FCFA)
                        </h4>
                      </div>
                      <span className="font-black text-xs text-amber-900 bg-amber-200/60 px-2.5 py-1 rounded-lg">
                        Bénéficiaires officiels PAGE_237
                      </span>
                    </div>

                    <p className="text-[11px] text-amber-900 leading-relaxed">
                      Conformément à la politique de sécurité du Super Admin, les frais de 2 500 FCFA sont directement versés aux comptes officiels ci-dessous :
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                      <label 
                        onClick={() => setCniPaymentOp('ORANGE_MONEY')}
                        className={`p-3 rounded-xl border-2 flex items-center justify-between cursor-pointer transition-all ${
                          cniPaymentOp === 'ORANGE_MONEY'
                            ? 'border-orange-500 bg-white shadow-xs'
                            : 'border-amber-200 bg-amber-50/50'
                        }`}
                      >
                        <div>
                          <p className="font-black text-xs text-orange-600">Orange Money (+237 698 39 35 07)</p>
                          <p className="text-[10px] text-slate-700 font-bold mt-0.5">Bénéficiaire : ABDOULAYE SAMBO BESBO</p>
                        </div>
                        <input
                          type="radio"
                          name="cniPaymentOp"
                          checked={cniPaymentOp === 'ORANGE_MONEY'}
                          onChange={() => setCniPaymentOp('ORANGE_MONEY')}
                          className="w-4 h-4 text-orange-600"
                        />
                      </label>

                      <label 
                        onClick={() => setCniPaymentOp('MTN_MOMO')}
                        className={`p-3 rounded-xl border-2 flex items-center justify-between cursor-pointer transition-all ${
                          cniPaymentOp === 'MTN_MOMO'
                            ? 'border-yellow-500 bg-white shadow-xs'
                            : 'border-amber-200 bg-amber-50/50'
                        }`}
                      >
                        <div>
                          <p className="font-black text-xs text-yellow-600">MTN Mobile Money (+237 689 43 16 09 / 689 43 09 16)</p>
                          <p className="text-[10px] text-slate-700 font-bold mt-0.5">Bénéficiaire : NZESSEU NJOUONANG BRUNO</p>
                        </div>
                        <input
                          type="radio"
                          name="cniPaymentOp"
                          checked={cniPaymentOp === 'MTN_MOMO'}
                          onChange={() => setCniPaymentOp('MTN_MOMO')}
                          className="w-4 h-4 text-yellow-600"
                        />
                      </label>
                    </div>

                    <div className="pt-2">
                      <label className="font-bold text-slate-800 text-[11px] block">
                        Votre numéro de téléphone payeur (Orange ou MTN)
                      </label>
                      <input
                        type="text"
                        value={cniPaymentPhone}
                        onChange={(e) => setCniPaymentPhone(e.target.value)}
                        placeholder="+237 6XX XX XX XX"
                        className="w-full mt-1 p-2.5 bg-white rounded-xl border border-amber-300 font-mono text-xs"
                        required
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmittingCni}
                    className="w-full py-3.5 bg-[#005C3E] hover:bg-[#086F4B] disabled:opacity-50 text-white font-black rounded-xl shadow-md transition-all flex items-center justify-center gap-2 text-sm"
                  >
                    {isSubmittingCni ? (
                      <Clock className="w-4 h-4 animate-spin text-[#E5A910]" />
                    ) : (
                      <ShieldCheck className="w-5 h-5 text-[#E5A910]" />
                    )}
                    {isSubmittingCni ? 'Traitement du dossier & paiement...' : 'Soumettre le dossier d’identité + Payer 2 500 FCFA'}
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* QR Scanner Modal for Pro in-person verification */}
      <QrScannerModal
        isOpen={showScannerModal}
        onClose={() => setShowScannerModal(false)}
        filterProId={currentPro.id}
      />

      {/* Official 5-Step KYC Verified Seller Modal */}
      <VerifiedSellerKycModal
        isOpen={showKycModal}
        onClose={() => setShowKycModal(false)}
        pro={currentPro}
      />

      {/* QR Code Detail View Modal */}
      {selectedInvoiceForQr && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <QrCodeView
            invoice={selectedInvoiceForQr}
            onClose={() => setSelectedInvoiceForQr(null)}
          />
        </div>
      )}
    </div>
  );
};
