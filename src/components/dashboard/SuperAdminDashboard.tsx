import React, { useState, useEffect } from 'react';
import { useApp, DEMO_USERS } from '../../context/AppContext';
import { Logo } from '../common/Logo';
import { 
  Users, UserCheck, Building2, Wrench, FolderTree, ShieldCheck, 
  Calendar, CreditCard, Receipt, Repeat, DollarSign, Megaphone, 
  Tag, MousePointerClick, Star, AlertTriangle, FileCheck, 
  ShieldAlert, UserCog, Bell, FileSpreadsheet, ScrollText, 
  Settings, ChevronRight, Search, CheckCircle2, XCircle, 
  Download, RefreshCw, Sparkles, Filter, Eye, Trash2, QrCode, MapPin,
  TrendingUp, Camera, Plus, Edit2, ArrowUp, ArrowDown, ExternalLink,
  ChevronLeft, EyeOff, RotateCcw, Image as ImageIcon, Send, PhoneCall, Video, Radio,
  Lock, Unlock, KeyRound, ShieldOff, Facebook, Instagram
} from 'lucide-react';
import { HeroSlide, BroadcastMessage } from '../../types';
import { CAMEROON_PRESET_LOCATIONS, INITIAL_HERO_SLIDES } from '../../data/initialData';
import { computeAnalyticsWithPython } from '../../services/pythonApi';
import { QrScannerModal } from '../common/QrScannerModal';
import { QrCodeView } from '../common/QrCodeView';
import { RevenueAnalyticsChart } from './RevenueAnalyticsChart';
import { CustomSelectDropdown } from '../common/CustomSelectDropdown';
import { MetalBadge } from '../common/MetalBadge';

export const SuperAdminDashboard: React.FC = () => {
  const { 
    currentUser, professionals, categories, bookings, 
    quoteRequests, reviews, subscriptions, transactions, 
    invoices, campaigns, clickStats, reports, auditLogs, 
    adminReviewVerification, adminApproveCampaign, addAudit,
    heroSlides, updateHeroSlides, updateHeroSlide, addHeroSlide, deleteHeroSlide,
    broadcasts, sendBroadcastMessage,
    toggleProActive, proposeCommissionContract,
    setActiveView,
    allUsers, toggleUserBlocked, toggleProSuspension, toggleServiceHidden,
    approvePendingEnterprise, isCniUnlocked, cniPinError, unlockCniWithPin, lockCni,
    socialAdsSettings, toggleSocialAdsActive, rotateSocialAdsProducts, setSocialAdsMode
  } = useApp();

  const [activeSection, setActiveSection] = useState<number>(1);
  const [selectedUserForDetail, setSelectedUserForDetail] = useState<any>(DEMO_USERS.CLIENT);
  const [selectedProForDetail, setSelectedProForDetail] = useState<any>(professionals[0]);
  const [pinInput, setPinInput] = useState('');
  const [cniDownloadNotice, setCniDownloadNotice] = useState<string | null>(null);
  const [searchFilter, setSearchFilter] = useState('');
  const [pythonStats, setPythonStats] = useState<any>(null);
  const [computingStats, setComputingStats] = useState(false);

  // Broadcast announcement state (Diffusion générale en 1 clic)
  const [broadcastTitle, setBroadcastTitle] = useState('');
  const [broadcastContent, setBroadcastContent] = useState('');
  const [broadcastTargetRole, setBroadcastTargetRole] = useState<BroadcastMessage['targetRole']>('ALL');
  const [broadcastType, setBroadcastType] = useState<BroadcastMessage['type']>('IMPORTANT');
  const [broadcastNotice, setBroadcastNotice] = useState<string | null>(null);

  // pièce d’identité en plein écran State
  const [cniModalImage, setCniModalImage] = useState<{ url: string; title: string; proName: string } | null>(null);

  // Run Python analytics computation
  useEffect(() => {
    async function loadStats() {
      setComputingStats(true);
      const res = await computeAnalyticsWithPython({
        transactions,
        subscriptions,
        click_events: clickStats,
        professionals,
        users: Object.values(DEMO_USERS)
      });
      setPythonStats(res);
      setComputingStats(false);
    }
    loadStats();
  }, [transactions, subscriptions, clickStats, professionals]);

  // Pricing plans state
  const [monthlyPrice, setMonthlyPrice] = useState(15000);
  const [quarterlyPrice, setQuarterlyPrice] = useState(40000);
  const [annualPrice, setAnnualPrice] = useState(150000);
  const [pricingSaved, setPricingSaved] = useState(false);

  // Super Admin Official Identity & Payment Beneficiaries (Both Orange Money)
  const [superAdminEmail, setSuperAdminEmail] = useState('brunospencer77@gmail.com');
  const [superAdminLocation, setSuperAdminLocation] = useState('Camp Sonel Essos, Yaoundé');
  const [orangePhone1, setOrangePhone1] = useState('+237 698393507');
  const [orangeBeneficiary1, setOrangeBeneficiary1] = useState('ABDOULAYE SAMBO BESBO');
  const [orangePhone2, setOrangePhone2] = useState('+237 689430916');
  const [orangeBeneficiary2, setOrangeBeneficiary2] = useState('NZESSEU NJOUONANG BRUNO');

  // Platform settings state
  const [siteName, setSiteName] = useState('PAGE_237');
  const [countryCode, setCountryCode] = useState('+237');
  const [currencyCode, setCurrencyCode] = useState('XAF');
  const [gracePeriodDays, setGracePeriodDays] = useState(7);
  const [superAdminPhone, setSuperAdminPhone] = useState('+237 698393507');
  const [settingsSaved, setSettingsSaved] = useState(false);
  const [showAdminScannerModal, setShowAdminScannerModal] = useState(false);
  const [selectedAdminInvoiceForQr, setSelectedAdminInvoiceForQr] = useState<any>(null);

  const [adminProFilter, setAdminProFilter] = useState<string>('ALL');

  // Hero Slides Management State (Diaporama Accueil Villes du Cameroun)
  const [editingSlide, setEditingSlide] = useState<HeroSlide | null>(null);
  const [isAddingNewSlide, setIsAddingNewSlide] = useState(false);
  const [previewSlideIdx, setPreviewSlideIdx] = useState(0);
  const [slideFormData, setSlideFormData] = useState({
    title: '',
    city: 'Douala',
    region: 'Littoral',
    imageUrl: '',
    description: '',
    active: true,
    order: 1
  });
  const [heroNotice, setHeroNotice] = useState<string | null>(null);

  // The 26 sections (including Section 26: Photos & Diaporama Accueil)
  const sections = [
    { id: 1, name: '1. Utilisateurs', icon: Users },
    { id: 2, name: '2. Détails utilisateur', icon: UserCheck },
    { id: 3, name: '3. Professionnels', icon: Building2 },
    { id: 4, name: '4. Détails professionnel', icon: Eye },
    { id: 5, name: '5. Établissements', icon: Building2 },
    { id: 6, name: '6. Services', icon: Wrench },
    { id: 7, name: '7. Catégories', icon: FolderTree },
    { id: 8, name: '8. Vérifications', icon: ShieldCheck },
    { id: 9, name: '9. Réservations', icon: Calendar },
    { id: 10, name: '10. Transactions & Graphiques', icon: TrendingUp },
    { id: 11, name: '11. Factures', icon: Receipt },
    { id: 12, name: '12. Abonnements', icon: Repeat },
    { id: 13, name: '13. Plans tarifaires', icon: DollarSign },
    { id: 14, name: '14. Campagnes publicitaires', icon: Megaphone },
    { id: 15, name: '15. Promotions', icon: Tag },
    { id: 16, name: '16. Statistiques de clics', icon: MousePointerClick },
    { id: 17, name: '17. Avis & Évaluations', icon: Star },
    { id: 18, name: '18. Signalements', icon: AlertTriangle },
    { id: 19, name: '19. Modération', icon: FileCheck },
    { id: 20, name: '20. Administrateurs', icon: ShieldAlert },
    { id: 21, name: '21. Rôles & Permissions', icon: UserCog },
    { id: 22, name: '22. Notifications', icon: Bell },
    { id: 23, name: '23. Rapports & Exports', icon: FileSpreadsheet },
    { id: 24, name: '24. Journal d\'activité', icon: ScrollText },
    { id: 25, name: '25. Paramètres généraux', icon: Settings },
    { id: 26, name: '26. Photos & Diaporama Accueil', icon: Camera },
    { id: 27, name: '27. Facebook & Instagram Ads (12)', icon: Megaphone },
  ];

  const filteredAdminTransactions = transactions.filter(t => {
    if (adminProFilter === 'ALL') return true;
    return t.professionalId === adminProFilter;
  });

  // Verified & Pending counts
  const verifiedProsCount = professionals.filter(p => p.isVerified).length;
  const pendingVerifs = professionals.filter(p => p.verificationStatus === 'UNDER_REVIEW' || p.verificationStatus === 'PENDING');
  
  // Real Financial stats strictly differentiating confirmed vs pending
  const confirmedRev = transactions.filter(t => t.status === 'COMPLETED').reduce((acc, t) => acc + t.amount, 0);
  const pendingRev = transactions.filter(t => t.status === 'PENDING').reduce((acc, t) => acc + t.amount, 0);

  // Slide Management Handlers (Diaporama Accueil Villes du Cameroun)
  const handleEditSlide = (slide: HeroSlide) => {
    setEditingSlide(slide);
    setIsAddingNewSlide(false);
    setSlideFormData({
      title: slide.title,
      city: slide.city,
      region: slide.region,
      imageUrl: slide.imageUrl,
      description: slide.description || '',
      active: slide.active,
      order: slide.order
    });
  };

  const handleAddNewSlide = () => {
    setEditingSlide(null);
    setIsAddingNewSlide(true);
    setSlideFormData({
      title: 'Nouvelle Ville — Description',
      city: 'Yaoundé',
      region: 'Centre',
      imageUrl: 'https://images.unsplash.com/photo-1590846406792-0adc7f938f1d?w=1200&h=800&fit=crop&q=80',
      description: 'Lieu remarquable et quartier d\'affaires au Cameroun.',
      active: true,
      order: heroSlides.length + 1
    });
  };

  const handleSaveSlideForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!slideFormData.imageUrl || !slideFormData.title) return;

    if (editingSlide) {
      updateHeroSlide(editingSlide.id, slideFormData);
      setHeroNotice(`La photo "${slideFormData.title}" a été modifiée avec succès.`);
    } else {
      addHeroSlide(slideFormData);
      setHeroNotice(`La nouvelle photo "${slideFormData.title}" a été ajoutée au diaporama.`);
    }

    setEditingSlide(null);
    setIsAddingNewSlide(false);
    setTimeout(() => setHeroNotice(null), 3500);
  };

  const handleSelectPreset = (preset: typeof CAMEROON_PRESET_LOCATIONS[0]) => {
    setSlideFormData(prev => ({
      ...prev,
      title: preset.title,
      city: preset.city,
      region: preset.region,
      imageUrl: preset.imageUrl,
      description: preset.description
    }));
  };

  const handleToggleSlideActive = (slide: HeroSlide) => {
    updateHeroSlide(slide.id, { active: !slide.active });
  };

  const handleDeleteSlide = (id: string) => {
    if (heroSlides.length <= 1) {
      alert('Le diaporama doit conserver au moins une photo active.');
      return;
    }
    deleteHeroSlide(id);
  };

  const handleResetToDefaultSlides = () => {
    if (confirm('Réinitialiser toutes les photos aux 7 paysages officiels par défaut du Cameroun ?')) {
      updateHeroSlides(INITIAL_HERO_SLIDES);
      setHeroNotice('Le diaporama a été réinitialisé aux photos officielles du Cameroun.');
      setTimeout(() => setHeroNotice(null), 3500);
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-100 font-sans">
      {/* Deep Forest Green Sidebar as requested */}
      <aside className="w-72 bg-[#022B1D] text-slate-300 flex flex-col shrink-0 border-r border-[#005C3E]/40">
        <div className="p-5 border-b border-emerald-900/60 flex items-center justify-between">
          <Logo variant="dark" size="md" />
        </div>

        <div className="px-4 py-3 bg-black/20 text-[11px] font-bold text-emerald-400 uppercase tracking-wider flex items-center justify-between">
          <span>Gouvernance Super Admin</span>
          <span className="bg-[#E5A910] text-slate-950 px-1.5 py-0.2 rounded font-black text-[9px]">+237</span>
        </div>

        {/* 25 Sections Nav List */}
        <nav className="flex-1 overflow-y-auto p-3 space-y-0.5 text-xs">
          {sections.map((sec) => {
            const Icon = sec.icon;
            const isActive = activeSection === sec.id;
            return (
              <button
                key={sec.id}
                onClick={() => {
                  setActiveSection(sec.id);
                  setSearchFilter('');
                }}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl font-medium transition-colors ${
                  isActive 
                    ? 'bg-[#E5A910] text-slate-950 font-bold shadow-md' 
                    : 'text-slate-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-2.5 truncate">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{sec.name}</span>
                </span>
                <ChevronRight className={`w-3.5 h-3.5 opacity-60 ${isActive ? 'rotate-90 text-slate-950' : ''}`} />
              </button>
            );
          })}
        </nav>

        {/* Admin footer badge */}
        <div className="p-3 bg-black/40 border-t border-emerald-900/60 text-[11px] text-slate-400">
          <p className="font-semibold text-slate-200 truncate">{currentUser?.displayName}</p>
          <p className="text-emerald-400 text-[10px]">Super Admin autorisé</p>
        </div>
      </aside>

      {/* Main Administrative Body */}
      <main className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        {/* Top bar with quick live metrics */}
        <header className="bg-white border-b border-slate-200 px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-[#005C3E] uppercase tracking-wider bg-emerald-50 px-2.5 py-0.5 rounded-full">
                PAGE_237 • Console d'administration
              </span>
              <span className="text-xs text-slate-400">|</span>
              <span className="text-xs text-slate-500 font-medium">
                {sections.find(s => s.id === activeSection)?.name}
              </span>
            </div>
            <h1 className="text-xl font-extrabold text-slate-900 mt-1">
              Tableau de bord de gestion nationale
            </h1>
          </div>

          {/* Header Action Buttons & Indicators */}
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setActiveSection(26)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#005C3E] hover:bg-[#086F4B] text-white font-bold text-xs shadow-xs transition-colors cursor-pointer"
              title="Gérer les photos défilantes de la page d'accueil (Villes du Cameroun)"
            >
              <Camera className="w-3.5 h-3.5 text-[#E5A910]" />
              <span>Diaporama Accueil ({heroSlides.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveView('home')}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs border border-slate-300 transition-colors cursor-pointer"
              title="Ouvrir la page d'accueil pour voir le défilement en direct"
            >
              <ExternalLink className="w-3.5 h-3.5 text-[#005C3E]" />
              <span>Voir Accueil</span>
            </button>

            <div className="bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-xl text-left">
              <span className="text-[10px] text-slate-500 font-bold uppercase">Encaissé Réel</span>
              <p className="text-sm font-black text-[#005C3E]">{confirmedRev.toLocaleString('fr-FR')} XAF</p>
            </div>
            <div className="bg-amber-50 border border-amber-200 px-3 py-1.5 rounded-xl text-left">
              <span className="text-[10px] text-slate-500 font-bold uppercase">Vérifications</span>
              <p className="text-sm font-black text-amber-700">{pendingVerifs.length} en attente</p>
            </div>
          </div>
        </header>

        {/* Dynamic Section Renderer */}
        <div className="p-6 space-y-6">
          {/* SECTION 1: UTILISATEURS */}
          {activeSection === 1 && (
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="font-extrabold text-base text-slate-900">Utilisateurs enregistrés</h3>
                <span className="text-xs text-slate-500">{Object.keys(DEMO_USERS).length} comptes référencés</span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-50 text-slate-500 uppercase text-[10px]">
                    <tr>
                      <th className="p-3">Nom</th>
                      <th className="p-3">E-mail</th>
                      <th className="p-3">Rôle système</th>
                      <th className="p-3">Statut Compte</th>
                      <th className="p-3">Téléphone</th>
                      <th className="p-3 text-right">Actions Super Admin</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {Object.values(allUsers).map((u, i) => (
                      <tr key={u.id || i} className={`hover:bg-slate-50 transition-colors ${u.isBlocked ? 'bg-rose-50/40' : ''}`}>
                        <td className="p-3 font-bold text-slate-900">
                          <div className="flex items-center gap-2">
                            <span>{u.displayName}</span>
                            {u.isBlocked && (
                              <span className="px-1.5 py-0.5 rounded text-[9px] font-black bg-rose-600 text-white uppercase">
                                Bloqué
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="p-3 text-slate-600 font-mono text-[11px]">{u.email}</td>
                        <td className="p-3">
                          <span className="px-2 py-0.5 rounded-full font-bold text-[10px] bg-slate-100 text-slate-800">
                            {u.role}
                          </span>
                        </td>
                        <td className="p-3">
                          {u.isBlocked ? (
                            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-700">
                              <ShieldAlert className="w-3.5 h-3.5 text-rose-600" />
                              Compte suspendu
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700">
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                              Actif
                            </span>
                          )}
                        </td>
                        <td className="p-3 text-slate-600">{u.phoneNumber || 'N/A'}</td>
                        <td className="p-3 text-right">
                          <div className="flex items-center justify-end gap-2">
                            {/* Block / Unblock Button (Super Admin Absolute Governance) */}
                            {u.role !== 'SUPER_ADMIN' && (
                              <button
                                type="button"
                                onClick={() => toggleUserBlocked(u.id, u.isBlocked ? '' : 'Activité suspecte ou non conforme')}
                                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-[11px] font-extrabold transition-all cursor-pointer shadow-2xs ${
                                  u.isBlocked
                                    ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                                    : 'bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200'
                                }`}
                                title={u.isBlocked ? 'Débloquer cet utilisateur' : 'Bloquer cet utilisateur'}
                              >
                                {u.isBlocked ? (
                                  <>
                                    <CheckCircle2 className="w-3 h-3" />
                                    <span>Débloquer</span>
                                  </>
                                ) : (
                                  <>
                                    <ShieldOff className="w-3 h-3 text-rose-600" />
                                    <span>Bloquer</span>
                                  </>
                                )}
                              </button>
                            )}

                            {/* Redesigned Consulter Button */}
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedUserForDetail(u);
                                setActiveSection(2);
                              }}
                              className="group inline-flex items-center gap-1 px-3 py-1 rounded-xl bg-emerald-50 hover:bg-[#005C3E] text-[#005C3E] hover:text-white text-[11px] font-black border border-emerald-200/80 transition-all shadow-2xs cursor-pointer active:scale-95"
                            >
                              <span>Consulter</span>
                              <ChevronRight className="w-3 h-3 transition-transform group-hover:translate-x-0.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* SECTION 2: DÉTAILS D'UN UTILISATEUR */}
          {activeSection === 2 && (
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-extrabold text-base text-slate-900">Fiche détaillée utilisateur</h3>
                <button 
                  onClick={() => setActiveSection(1)} 
                  className="group inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-slate-100 hover:bg-emerald-50 border border-slate-200 text-xs font-black text-slate-700 hover:text-[#005C3E] transition-all shadow-2xs cursor-pointer active:scale-95"
                >
                  <ChevronLeft className="w-3.5 h-3.5 text-[#005C3E] transition-transform group-hover:-translate-x-0.5" />
                  <span>Retour à la liste</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                  <span className="text-slate-400 font-bold uppercase text-[10px]">Identité</span>
                  <p className="font-bold text-slate-900 text-sm">{selectedUserForDetail.displayName}</p>
                  <p className="text-slate-500">{selectedUserForDetail.email}</p>
                </div>
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                  <span className="text-slate-400 font-bold uppercase text-[10px]">Rôle & Sécurité</span>
                  <p className="font-bold text-[#005C3E]">{selectedUserForDetail.role}</p>
                  <p className="text-slate-500">Indicatif : +237 (Cameroun)</p>
                </div>
              </div>
            </div>
          )}

          {/* SECTION 3: PROFESSIONNELS */}
          {activeSection === 3 && (
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="font-extrabold text-base text-slate-900">Établissements & Prestataires ({professionals.length})</h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Suivi des abonnements, clics vers les numéros de téléphone et vérification d’identité
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-emerald-700 font-black bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                    {verifiedProsCount} identités vérifiées (+237)
                  </span>
                  <span className="text-xs text-blue-700 font-black bg-blue-50 px-3 py-1 rounded-full border border-blue-200">
                    {professionals.reduce((acc, p) => acc + (p.phoneClicksCount || 0), 0)} Appels reçus
                  </span>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-50 text-slate-600 uppercase text-[10px] font-black">
                    <tr>
                      <th className="p-3">Entreprise & Contact</th>
                      <th className="p-3">Catégorie</th>
                      <th className="p-3 text-center">Appels (Clics)</th>
                      <th className="p-3">Visibilité Site & Essai</th>
                      <th className="p-3">Formule ou Partenariat 5%</th>
                      <th className="p-3">Statut d’identité</th>
                      <th className="p-3 text-right">Actions Super Admin</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {professionals.map((p) => {
                      const isSuspended = p.isActive === false;
                      const hasContract = p.contractStatus === 'ACCEPTED';
                      const contractProposed = p.contractStatus === 'PROPOSED';

                      const planLabel = 
                        hasContract ? { label: 'Partenariat 5% Actif', bg: 'bg-emerald-100 text-emerald-950 font-black', badge: '5% / VENTE' } :
                        contractProposed ? { label: 'Contrat 5% Proposé', bg: 'bg-amber-100 text-amber-950 font-bold', badge: 'EN ATTENTE' } :
                        p.planTier === 'plan_10000' ? { label: 'Élite (10 000 XAF/m)', bg: 'bg-amber-100 text-amber-900 font-black', badge: 'TOP 1' } :
                        p.planTier === 'plan_5000' ? { label: 'Pro (5 000 XAF/m)', bg: 'bg-blue-100 text-blue-900 font-bold', badge: 'TOP 2' } :
                        p.planTier === 'plan_3000' ? { label: 'Standard (3 000 XAF/m)', bg: 'bg-slate-100 text-slate-800 font-medium', badge: 'TOP 3' } :
                        { label: p.planTier || 'Gratuit (1 Mois)', bg: 'bg-slate-100 text-slate-600', badge: '-' };

                      return (
                        <tr key={p.id} className={`transition-colors ${isSuspended ? 'bg-red-50/40 hover:bg-red-50/60' : 'hover:bg-slate-50'}`}>
                          <td className="p-3">
                            <span className="font-extrabold text-slate-900 block">{p.name}</span>
                            <span className="text-slate-500 text-[11px] font-mono flex items-center gap-1 mt-0.5">
                              <PhoneCall className="w-3 h-3 text-[#005C3E]" /> {p.phone} • {p.city}
                            </span>
                          </td>
                          <td className="p-3 text-slate-600 font-medium">{p.category}</td>
                          
                          {/* Number of clicks made to telephone number */}
                          <td className="p-3 text-center">
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg font-black text-xs bg-emerald-50 text-[#005C3E] border border-emerald-200">
                              <PhoneCall className="w-3 h-3" />
                              {p.phoneClicksCount || 0}
                            </span>
                          </td>

                          {/* Visibility and Free Month / Grace Period Status */}
                          <td className="p-3">
                            <div className="space-y-1">
                              {isSuspended ? (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black bg-red-100 text-red-700 border border-red-200">
                                  <XCircle className="w-3 h-3 text-red-600" />
                                  Désactivée (Masquée)
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-100 text-[#005C3E] border border-emerald-200">
                                  <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                                  Active & Visible
                                </span>
                              )}
                              <p className="text-[10px] text-slate-500">
                                {hasContract ? 'Exonérée abonnement (5% commission)' : '1 Mois Gratuit + 7j grâce'}
                              </p>
                            </div>
                          </td>

                          {/* Subscription or 5% contract */}
                          <td className="p-3">
                            <div className="space-y-1">
                              <span className={`px-2 py-0.5 rounded-md text-[10px] ${planLabel.bg}`}>
                                {planLabel.label}
                              </span>
                              {hasContract && (
                                <p className="text-[10px] font-semibold text-emerald-800">
                                  Ventes: {(p.contractSalesTotalXAF || 0).toLocaleString('fr-FR')} XAF (Com: {(p.contractCommissionOwedXAF || 0).toLocaleString('fr-FR')} XAF)
                                </p>
                              )}
                            </div>
                          </td>

                          <td className="p-3">
                            <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] flex items-center gap-1 w-fit ${
                              p.isVerified ? 'bg-emerald-100 text-[#005C3E]' : 'bg-amber-100 text-amber-800'
                            }`}>
                              <ShieldCheck className="w-3 h-3" />
                              {p.isVerified ? 'Vérifié (+237)' : (p.cniNumber ? 'Dossier reçu' : 'Non vérifié')}
                            </span>
                          </td>

                          <td className="p-3 text-right">
                            <div className="flex items-center justify-end gap-1.5 flex-wrap">
                              {/* Rule 1: Suspendre entreprise button */}
                              <button
                                type="button"
                                onClick={() => toggleProSuspension(p.id, p.isSuspended ? '' : 'Activité suspecte ou non conforme')}
                                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-[11px] font-black transition-all cursor-pointer shadow-2xs ${
                                  p.isSuspended
                                    ? 'bg-amber-600 hover:bg-amber-700 text-white'
                                    : 'bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200'
                                }`}
                                title={p.isSuspended ? "Lever la suspension de l'entreprise" : "Suspendre l'entreprise si activité suspecte"}
                              >
                                <ShieldAlert className="w-3 h-3" />
                                <span>{p.isSuspended ? 'Réactiver' : 'Suspendre entreprise'}</span>
                              </button>

                              {/* Multi-enterprise approval if pending */}
                              {p.approvalQueueStatus === 'PENDING_SUPERADMIN' && (
                                <button
                                  type="button"
                                  onClick={() => approvePendingEnterprise(p.id)}
                                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-[11px] font-black bg-blue-600 hover:bg-blue-700 text-white transition-all shadow-2xs cursor-pointer"
                                  title="Approuver la 3ème+ entreprise de cet administrateur (Certification automatique)"
                                >
                                  <CheckCircle2 className="w-3 h-3 text-emerald-300" />
                                  <span>Approuver 3e Entr.</span>
                                </button>
                              )}

                              {/* Toggle Active / Deactivate */}
                              <button
                                type="button"
                                onClick={() => toggleProActive(p.id)}
                                className={`px-2 py-1 rounded-xl text-[11px] font-bold transition-colors cursor-pointer ${
                                  isSuspended 
                                    ? 'bg-emerald-600 hover:bg-emerald-700 text-white' 
                                    : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300'
                                }`}
                                title={isSuspended ? "Réactiver l'entreprise sur le site" : "Désactiver et masquer l'entreprise du site"}
                              >
                                {isSuspended ? 'Activer' : 'Masquer'}
                              </button>

                              {/* Propose 5% Contract Button */}
                              {!hasContract && (
                                <button
                                  type="button"
                                  onClick={() => proposeCommissionContract(p.id)}
                                  className="px-2 py-1 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 rounded-xl text-[11px] font-bold transition-colors cursor-pointer"
                                  title="Proposer un contrat de partenariat : 0 FCFA abonnement / 5% commission par vente"
                                >
                                  {contractProposed ? 'Relancer 5%' : 'Contrat 5%'}
                                </button>
                              )}

                              {/* Redesigned Examiner Button */}
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedProForDetail(p);
                                  setActiveSection(4);
                                }}
                                className="group inline-flex items-center gap-1 px-3 py-1 rounded-xl bg-emerald-50 hover:bg-[#005C3E] text-[#005C3E] hover:text-white text-[11px] font-black border border-emerald-200/80 transition-all shadow-2xs cursor-pointer active:scale-95"
                              >
                                <span>Examiner</span>
                                <ChevronRight className="w-3 h-3 transition-transform group-hover:translate-x-0.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* SECTION 4: DÉTAILS D'UN PROFESSIONNEL */}
          {activeSection === 4 && (
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-extrabold text-base text-slate-900">Fiche professionnelle : {selectedProForDetail.name}</h3>
                <button 
                  onClick={() => setActiveSection(3)} 
                  className="group inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-slate-100 hover:bg-emerald-50 border border-slate-200 text-xs font-black text-slate-700 hover:text-[#005C3E] transition-all shadow-2xs cursor-pointer active:scale-95"
                >
                  <ChevronLeft className="w-3.5 h-3.5 text-[#005C3E] transition-transform group-hover:-translate-x-0.5" />
                  <span>Retour à la liste</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                  <span className="text-[10px] text-slate-400 font-bold uppercase">Coordonnées</span>
                  <p className="font-bold text-slate-900 mt-1">{selectedProForDetail.phone}</p>
                  <p className="text-slate-500">{selectedProForDetail.address}, {selectedProForDetail.city}</p>
                </div>
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                  <span className="text-[10px] text-slate-400 font-bold uppercase">Prestations</span>
                  <p className="font-bold text-slate-900 mt-1">{selectedProForDetail.services?.length || 0} services listés</p>
                  <p className="text-slate-500">Note moyenne : ★ {selectedProForDetail.rating}</p>
                </div>
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                  <span className="text-[10px] text-slate-400 font-bold uppercase">Vérification</span>
                  <p className="font-bold text-[#005C3E] mt-1">{selectedProForDetail.verificationStatus}</p>
                  <p className="text-slate-500">{selectedProForDetail.isVerified ? 'Badge validé' : 'Non certifié'}</p>
                </div>
              </div>
            </div>
          )}

          {/* SECTION 7: CATÉGORIES */}
          {activeSection === 7 && (
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-extrabold text-base text-slate-900">Administration des catégories ({categories.length})</h3>
                <span className="text-xs text-slate-400">Totalement paramétrables</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                {categories.map((c) => (
                  <div key={c.id} className="p-3 rounded-xl border border-slate-200 flex items-center justify-between text-xs">
                    <div>
                      <h4 className="font-bold text-slate-900">{c.name}</h4>
                      <p className="text-[10px] text-slate-400">{c.description}</p>
                    </div>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-[#005C3E]">
                      Active
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SECTION 8: VÉRIFICATIONS vérification d’identité anti-fraude & BADGE OFFICIEL */}
          {activeSection === 8 && (
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                  <h3 className="font-extrabold text-base text-slate-900 flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5 text-[#005C3E]" />
                    Centre de vérification d’identité et de prévention des fraudes
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Vérifiez les pièces fournies : identité, date de naissance, recto-verso et photo de vérification. Les frais sont de 2 500 FCFA.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="px-3 py-1 bg-amber-50 text-amber-900 border border-amber-200 rounded-full text-xs font-black">
                    Frais de dossier : 2 500 FCFA
                  </span>
                  <span className="px-3 py-1 bg-emerald-50 text-[#005C3E] border border-emerald-200 rounded-full text-xs font-black">
                    Bonus priorité : +150 pts
                  </span>
                </div>
              </div>

              {/* Rule 5: PIN 0606 document d'identité Encryption Vault Header & Legal Notice */}
              <div className="p-5 rounded-2xl bg-gradient-to-r from-slate-900 to-slate-800 text-white shadow-md border border-slate-700 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                      isCniUnlocked ? 'bg-emerald-500 text-slate-950' : 'bg-amber-500 text-slate-950'
                    }`}>
                      {isCniUnlocked ? <Unlock className="w-5 h-5" /> : <Lock className="w-5 h-5" />}
                    </div>
                    <div>
                      <h4 className="font-black text-sm text-white flex items-center gap-2">
                        <span>Coffre-fort des pièces d’identité</span>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase ${
                          isCniUnlocked ? 'bg-emerald-400 text-slate-950' : 'bg-amber-400 text-slate-950'
                        }`}>
                          {isCniUnlocked ? 'Déchiffré (Accès Sécurisé Accordé)' : 'Chiffré & Flouté (Code PIN Requis)'}
                        </span>
                      </h4>
                      <p className="text-[11px] text-slate-300 mt-0.5">
                        Conformément au RGPD et à la loi camerounaise sur la cybersécurité, les pièces d’identité sont stockées cryptées.
                      </p>
                    </div>
                  </div>

                  {/* Unlock / Lock PIN Form */}
                  <div className="flex items-center gap-2 self-start sm:self-auto">
                    {!isCniUnlocked ? (
                      <div className="flex items-center gap-2 bg-slate-800/90 p-1.5 rounded-xl border border-slate-700">
                        <KeyRound className="w-4 h-4 text-amber-400 ml-1.5 shrink-0" />
                        <input
                          type="password"
                          maxLength={6}
                          placeholder="Code PIN secret"
                          value={pinInput}
                          onChange={(e) => setPinInput(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              unlockCniWithPin(pinInput);
                              setPinInput('');
                            }
                          }}
                          className="bg-transparent text-xs font-mono font-bold text-white placeholder:text-slate-500 focus:outline-none w-28 px-1"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            unlockCniWithPin(pinInput);
                            setPinInput('');
                          }}
                          className="px-3 py-1.5 bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black rounded-lg transition-all cursor-pointer shadow-xs"
                        >
                          Déchiffrer
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={lockCni}
                        className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white text-xs font-bold rounded-xl transition-all cursor-pointer border border-slate-600 shadow-xs"
                      >
                        <Lock className="w-3.5 h-3.5 text-amber-300" />
                        <span>Verrouiller le coffre</span>
                      </button>
                    )}
                  </div>
                </div>

                {cniPinError && (
                  <div className="p-3 rounded-xl bg-rose-500/20 border border-rose-500/40 text-rose-200 text-xs font-bold flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
                    <span>{cniPinError}</span>
                  </div>
                )}

                {cniDownloadNotice && (
                  <div className="p-3 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-200 text-xs font-bold flex items-center justify-between">
                    <span>{cniDownloadNotice}</span>
                    <button onClick={() => setCniDownloadNotice(null)} className="underline text-[11px] text-white">Fermer</button>
                  </div>
                )}

                {/* Mandatory Legal CGU Disclaimer */}
                <div className="pt-2 border-t border-slate-700/60 text-[11px] text-amber-300 flex items-start gap-2">
                  <ShieldCheck className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <p className="leading-relaxed">
                    <strong>MENTION LÉGALE STRICTE (CGU) :</strong> « Les pièces d’identité sont chiffrées et ne seront fournies qu'aux autorités judiciaires sur Réquisition. » (Article 14 alinéa 2 du Code de Procédure Pénale de la République du Cameroun).
                  </p>
                </div>
              </div>

              {/* Free Verification Rule for First 20 Admins */}
              <div className="p-4 bg-emerald-50/90 rounded-2xl border border-emerald-200 text-xs text-emerald-950 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <Sparkles className="w-5 h-5 text-emerald-700 shrink-0" />
                  <div>
                    <span className="font-black text-emerald-900 block">
                      Règle Spéciale : Vérification 100% Gratuite (0 FCFA) pour les 20 premiers administrateurs
                    </span>
                    <span className="text-[11px] text-emerald-800">
                      Les 20 premiers comptes d'administrateurs d'entreprise bénéficient de la certification gratuite sans frais d'activation.
                    </span>
                  </div>
                </div>
                <span className="px-3 py-1 rounded-full bg-[#005C3E] text-white font-mono font-bold text-xs shrink-0">
                  Offre Active (20 Gratuits)
                </span>
              </div>

              <div className="space-y-6">
                {professionals.map((pro) => {
                  const hasCniData = Boolean(pro.cniNumber || pro.cniRectoUrl || pro.cniHoldingSelfieUrl);

                  return (
                    <div 
                      key={pro.id} 
                      className={`p-5 rounded-2xl border transition-all ${
                        pro.isVerified 
                          ? 'border-emerald-200 bg-white' 
                          : hasCniData 
                          ? 'border-amber-300 bg-amber-50/20 shadow-xs' 
                          : 'border-slate-200 bg-white opacity-80'
                      }`}
                    >
                      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <h4 className="font-black text-base text-slate-900">{pro.name}</h4>
                            {pro.isVerified ? (
                              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-emerald-100 text-[#005C3E] flex items-center gap-1 border border-emerald-200">
                                <CheckCircle2 className="w-3 h-3" /> Vérifié
                              </span>
                            ) : (
                              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-amber-100 text-amber-900 border border-amber-200">
                                En attente de validation
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-500 font-medium">
                            {pro.category} • {pro.city} ({pro.neighborhood}) • Tél : {pro.phone}
                          </p>
                        </div>

                        {/* Approval actions */}
                        <div className="flex items-center gap-2 self-start">
                          <button
                            onClick={() => adminReviewVerification(pro.id, 'APPROVED', "Pièce d’identité camerounaise et photo avec la pièce validées par l’administration")}
                            className="px-4 py-2 bg-[#005C3E] hover:bg-[#086F4B] text-white text-xs font-black rounded-xl transition-colors shadow-xs flex items-center gap-1.5 cursor-pointer"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#E5A910]" />
                            Valider l’identité & Activer le badge
                          </button>
                          <button
                            onClick={() => adminReviewVerification(pro.id, 'REJECTED', 'Photos illisibles ou discordance de la pièce d\'identité')}
                            className="px-3.5 py-2 bg-red-100 hover:bg-red-200 text-red-700 text-xs font-bold rounded-xl transition-colors cursor-pointer"
                          >
                            Rejeter
                          </button>
                        </div>
                      </div>

                      {/* document d'identité Personal Information */}
                      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 mt-4 p-3.5 bg-slate-50 rounded-xl border border-slate-200 text-xs">
                        <div>
                          <span className="text-[10px] uppercase font-bold text-slate-400 block">Nom et prénom figurant sur le document :</span>
                          <span className="font-black text-slate-900 text-xs">
                            {pro.cniFullName || pro.name}
                          </span>
                        </div>
                        <div>
                          <span className="text-[10px] uppercase font-bold text-slate-400 block">Date de Naissance :</span>
                          <span className="font-bold text-slate-800 text-xs">
                            {pro.cniBirthDate || 'Non spécifiée'}
                          </span>
                        </div>
                        <div>
                          <span className="text-[10px] uppercase font-bold text-slate-400 block">Numéro de la pièce d’identité (+237) :</span>
                          <span className="font-mono font-black text-slate-900 text-xs">
                            {pro.cniNumber || 'Non renseigné'}
                          </span>
                        </div>
                        <div>
                          <span className="text-[10px] uppercase font-bold text-slate-400 block">Frais 2 500 FCFA :</span>
                          <span className={`font-black text-xs ${pro.verificationFeePaid ? 'text-emerald-700' : 'text-amber-700'}`}>
                            {pro.verificationFeePaid ? '2 500 FCFA réglés' : 'Non réglé'}
                            {pro.verificationPaymentRef && (
                              <span className="block text-[10px] font-mono text-slate-500 font-normal">
                                Réf: {pro.verificationPaymentRef}
                              </span>
                            )}
                          </span>
                        </div>
                      </div>

                      {/* Biometric KYC Score Badge Smile Identity / Didit */}
                      <div className="mt-2.5 p-3 rounded-xl bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-lg bg-blue-600 text-white flex items-center justify-center font-black text-xs shrink-0 shadow-xs">
                            97%
                          </div>
                          <div>
                            <span className="font-black text-blue-950 block">Score Biométrique Smile Identity / Didit : 97.4%</span>
                            <span className="text-[11px] text-blue-800 font-medium">Correspondance entre le document et le selfie validée (&gt; 90%) • Test de vivacité (Liveness) réussi</span>
                          </div>
                        </div>
                        <span className="px-2.5 py-1 rounded-lg bg-blue-600 text-white text-[10px] font-black uppercase tracking-wider self-start sm:self-auto shadow-2xs">
                          Biométrie Conforme &gt; 90%
                        </span>
                      </div>

                      {/* 3 Verification Documents: Recto, Verso, and Selfie holding document d'identité with PIN Encryption Blur */}
                      <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
                        {/* 1. Document recto */}
                        <div className="bg-white rounded-xl border border-slate-200 p-2.5 space-y-1.5">
                          <div className="flex items-center justify-between text-[10px] font-black text-slate-600 uppercase">
                            <span>1. Document recto</span>
                            {isCniUnlocked && pro.cniRectoUrl && (
                              <button
                                type="button"
                                onClick={() => setCniDownloadNotice(`Téléchargement officiel de la Document recto de ${pro.name} préparé.`)}
                                className="inline-flex items-center gap-1 text-[10px] text-[#005C3E] hover:underline"
                                title="Télécharger"
                              >
                                <Download className="w-3 h-3" />
                                <span>Télécharger</span>
                              </button>
                            )}
                          </div>
                          {pro.cniRectoUrl ? (
                            <div 
                              onClick={() => {
                                if (isCniUnlocked) {
                                  setCniModalImage({ url: pro.cniRectoUrl!, title: 'Document recto', proName: pro.name });
                                }
                              }}
                              className={`h-28 rounded-lg overflow-hidden border border-slate-200 bg-slate-100 group relative ${
                                isCniUnlocked ? 'cursor-pointer' : 'cursor-not-allowed'
                              }`}
                            >
                              <img 
                                src={pro.cniRectoUrl} 
                                alt="Document recto"
                                className={`w-full h-full object-cover transition-all duration-300 ${
                                  isCniUnlocked ? 'filter-none group-hover:scale-105' : 'filter blur-md select-none'
                                }`} 
                              />
                              {!isCniUnlocked ? (
                                <div className="absolute inset-0 bg-slate-900/60 flex flex-col items-center justify-center p-2 text-center text-white">
                                  <Lock className="w-5 h-5 text-amber-400 mb-1" />
                                  <span className="text-[10px] font-black">Chiffré (PIN Requis)</span>
                                </div>
                              ) : (
                                <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white text-[11px] font-bold transition-opacity">
                                  <Eye className="w-4 h-4 mr-1" /> Agrandir & Vérifier
                                </div>
                              )}
                            </div>
                          ) : (
                            <div className="h-28 rounded-lg border border-dashed border-slate-300 flex items-center justify-center text-slate-400 text-xs">
                              En attente d'envoi
                            </div>
                          )}
                        </div>

                        {/* 2. Document verso */}
                        <div className="bg-white rounded-xl border border-slate-200 p-2.5 space-y-1.5">
                          <div className="flex items-center justify-between text-[10px] font-black text-slate-600 uppercase">
                            <span>2. Document verso</span>
                            {isCniUnlocked && pro.cniVersoUrl && (
                              <button
                                type="button"
                                onClick={() => setCniDownloadNotice(`Téléchargement officiel de la Document verso de ${pro.name} préparé.`)}
                                className="inline-flex items-center gap-1 text-[10px] text-[#005C3E] hover:underline"
                                title="Télécharger"
                              >
                                <Download className="w-3 h-3" />
                                <span>Télécharger</span>
                              </button>
                            )}
                          </div>
                          {pro.cniVersoUrl ? (
                            <div 
                              onClick={() => {
                                if (isCniUnlocked) {
                                  setCniModalImage({ url: pro.cniVersoUrl!, title: 'Document verso', proName: pro.name });
                                }
                              }}
                              className={`h-28 rounded-lg overflow-hidden border border-slate-200 bg-slate-100 group relative ${
                                isCniUnlocked ? 'cursor-pointer' : 'cursor-not-allowed'
                              }`}
                            >
                              <img 
                                src={pro.cniVersoUrl} 
                                alt="Document verso"
                                className={`w-full h-full object-cover transition-all duration-300 ${
                                  isCniUnlocked ? 'filter-none group-hover:scale-105' : 'filter blur-md select-none'
                                }`} 
                              />
                              {!isCniUnlocked ? (
                                <div className="absolute inset-0 bg-slate-900/60 flex flex-col items-center justify-center p-2 text-center text-white">
                                  <Lock className="w-5 h-5 text-amber-400 mb-1" />
                                  <span className="text-[10px] font-black">Chiffré (PIN Requis)</span>
                                </div>
                              ) : (
                                <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white text-[11px] font-bold transition-opacity">
                                  <Eye className="w-4 h-4 mr-1" /> Agrandir & Vérifier
                                </div>
                              )}
                            </div>
                          ) : (
                            <div className="h-28 rounded-lg border border-dashed border-slate-300 flex items-center justify-center text-slate-400 text-xs">
                              En attente d'envoi
                            </div>
                          )}
                        </div>

                        {/* 3. Selfie holding document d'identité */}
                        <div className="bg-emerald-50/40 rounded-xl border border-emerald-200 p-2.5 space-y-1.5">
                          <div className="flex items-center justify-between text-[10px] font-black text-emerald-950 uppercase">
                            <span>3. Photo de vérification (Anti-Fraude)</span>
                            {isCniUnlocked && pro.cniHoldingSelfieUrl && (
                              <button
                                type="button"
                                onClick={() => setCniDownloadNotice(`Téléchargement officiel de la photo selfie de ${pro.name} préparé.`)}
                                className="inline-flex items-center gap-1 text-[10px] text-[#005C3E] hover:underline"
                                title="Télécharger"
                              >
                                <Download className="w-3 h-3" />
                                <span>Télécharger</span>
                              </button>
                            )}
                          </div>
                          {pro.cniHoldingSelfieUrl ? (
                            <div 
                              onClick={() => {
                                if (isCniUnlocked) {
                                  setCniModalImage({ url: pro.cniHoldingSelfieUrl!, title: 'Photo de la personne tenant le document d’identité', proName: pro.name });
                                }
                              }}
                              className={`h-28 rounded-lg overflow-hidden border border-emerald-300 bg-slate-100 group relative ${
                                isCniUnlocked ? 'cursor-pointer' : 'cursor-not-allowed'
                              }`}
                            >
                              <img 
                                src={pro.cniHoldingSelfieUrl} 
                                alt="Photo tenant la pièce d’identité"
                                className={`w-full h-full object-cover transition-all duration-300 ${
                                  isCniUnlocked ? 'filter-none group-hover:scale-105' : 'filter blur-md select-none'
                                }`} 
                              />
                              {!isCniUnlocked ? (
                                <div className="absolute inset-0 bg-slate-900/60 flex flex-col items-center justify-center p-2 text-center text-white">
                                  <Lock className="w-5 h-5 text-amber-400 mb-1" />
                                  <span className="text-[10px] font-black">Chiffré (PIN Requis)</span>
                                </div>
                              ) : (
                                <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white text-[11px] font-bold transition-opacity">
                                  <Eye className="w-4 h-4 mr-1" /> Agrandir & Vérifier
                                </div>
                              )}
                            </div>
                          ) : (
                            <div className="h-28 rounded-lg border border-dashed border-emerald-300 flex items-center justify-center text-emerald-600 text-xs">
                              En attente d'envoi
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* SECTION 10: TRANSACTIONS & GRAPHIQUES FINANCIERS */}
          {activeSection === 10 && (
            <div className="space-y-4">
              {/* Professional filter for global vs specific establishment */}
              <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3 w-full sm:w-auto">
                  <div className="w-full sm:w-80">
                    <CustomSelectDropdown
                      value={adminProFilter}
                      onChange={(val) => setAdminProFilter(val)}
                      icon={Filter}
                      size="sm"
                      searchable={professionals.length > 5}
                      options={[
                        { value: 'ALL', label: 'Tous les établissements (Revenus globaux)' },
                        ...professionals.map(p => ({
                          value: p.id,
                          label: p.name,
                          subLabel: p.city
                        }))
                      ]}
                    />
                  </div>
                </div>
                <div className="text-xs text-slate-500 font-medium">
                  <strong>{filteredAdminTransactions.length}</strong> paiement(s) enregistré(s)
                </div>
              </div>

              {/* Comprehensive Revenue Graphic & Transactions Ledger */}
              <RevenueAnalyticsChart
                transactions={filteredAdminTransactions}
                invoices={invoices}
                title={adminProFilter === 'ALL' 
                  ? "Graphique des Transactions & Revenus Globaux" 
                  : `Transactions & Revenus — ${professionals.find(p => p.id === adminProFilter)?.name || ''}`}
                subtitle="Visualisation détaillée des gains par jour, semaine, mois, année et d'une date X à une date Y"
                role="SUPER_ADMIN"
                proName={adminProFilter === 'ALL' ? 'Toute la plateforme PAGE_237' : professionals.find(p => p.id === adminProFilter)?.name}
                onViewInvoice={(invoiceNum) => {
                  const inv = invoices.find(i => i.invoiceNumber === invoiceNum);
                  if (inv) setSelectedAdminInvoiceForQr(inv);
                }}
              />
            </div>
          )}

          {/* SECTION 11: FACTURES & QR CODES DE RÉSERVATION */}
          {activeSection === 11 && (
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                  <h3 className="font-extrabold text-base text-slate-900 flex items-center gap-2">
                    <Receipt className="w-5 h-5 text-[#005C3E]" />
                    Factures Officielles & Pass QR Codes ({invoices.length})
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Contrôle central des règlements Orange Money / MTN MoMo et validation anti-double consommation
                  </p>
                </div>
                <button
                  onClick={() => setShowAdminScannerModal(true)}
                  className="px-4 py-2 bg-[#005C3E] hover:bg-[#086F4B] text-white rounded-xl text-xs font-bold flex items-center gap-2 transition-colors shadow-xs"
                >
                  <QrCode className="w-4 h-4 text-[#E5A910]" />
                  Scanner / Contrôler QR Code
                </button>
              </div>

              <div className="space-y-3">
                {invoices.map((inv) => {
                  const isCons = inv.consumedStatus === 'CONSOMME';
                  return (
                    <div key={inv.id} className="p-4 rounded-xl border border-slate-200 hover:border-slate-300 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs bg-slate-50/50">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-slate-900">{inv.invoiceNumber}</span>
                          <span className="text-slate-400">•</span>
                          <span className="font-bold text-slate-800">{inv.recipientName}</span>
                          {isCons ? (
                            <span className="px-2 py-0.5 rounded-full text-[9px] font-extrabold bg-red-100 text-red-700 border border-red-200">
                              Consommé
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded-full text-[9px] font-extrabold bg-emerald-100 text-[#005C3E] border border-emerald-200">
                              Non consommé (Actif)
                            </span>
                          )}
                        </div>
                        <p className="text-slate-600 text-[11px] mt-0.5">
                          {inv.serviceName || inv.description}
                        </p>
                        <p className="text-slate-400 text-[10px] mt-0.5">
                          Émise le : {new Date(inv.createdAt).toLocaleDateString()} • Mode : {inv.paymentMethod || 'Mobile Money'}
                          {inv.consumedAt && (
                            <span className="text-slate-500 ml-1">
                              • Validé le {new Date(inv.consumedAt).toLocaleString('fr-FR')} par {inv.consumedBy}
                            </span>
                          )}
                        </p>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="font-black text-slate-900 text-sm">
                          {inv.amount.toLocaleString('fr-FR')} XAF
                        </span>

                        <button
                          onClick={() => setSelectedAdminInvoiceForQr(inv)}
                          className="px-3 py-1.5 bg-white border border-slate-200 hover:border-[#005C3E] text-slate-700 text-xs font-bold rounded-lg flex items-center gap-1"
                        >
                          <QrCode className="w-3.5 h-3.5 text-[#005C3E]" />
                          Voir QR
                        </button>

                        <button
                          onClick={() => setShowAdminScannerModal(true)}
                          className="px-3 py-1.5 bg-[#005C3E] hover:bg-[#086F4B] text-white text-xs font-bold rounded-lg"
                        >
                          Contrôler
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* SECTION 12: ABONNEMENTS, 1 MOIS GRATUIT, 7 JOURS DE GRÂCE & PARTENARIATS 5% */}
          {activeSection === 12 && (
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                  <h3 className="font-extrabold text-base text-slate-900">
                    Abonnements, Essai Gratuit (1 Mois) & Contrats Partenaires à 5%
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Règles d'activation automatique, période de grâce de 7 jours et perception des commissions
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-black text-[#005C3E] bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                    Essai : 30 jours gratuits
                  </span>
                  <span className="text-xs font-black text-amber-900 bg-amber-50 px-3 py-1 rounded-full border border-amber-200">
                    Grâce : 7 jours supplémentaires
                  </span>
                </div>
              </div>

              {/* AUTOMATION RULES CARD */}
              <div className="bg-gradient-to-r from-emerald-50 via-teal-50 to-emerald-100/60 p-4 rounded-2xl border border-emerald-200 text-xs space-y-2 text-emerald-950">
                <div className="flex items-center gap-2 font-black text-slate-900 text-sm">
                  <Sparkles className="w-4 h-4 text-[#E5A910]" />
                  <span>Cycle de Vie Automatique d'une Entreprise sur PAGE_237 :</span>
                </div>
                <ul className="space-y-1.5 text-[11px] text-emerald-900 pl-4 list-disc">
                  <li><strong>Création d'entreprise :</strong> 1 mois (30 jours) 100% gratuit sans payer aucun abonnement mensuel.</li>
                  <li><strong>À la fin du mois gratuit :</strong> Le système notifie le professionnel qu'il doit régler son abonnement (Élite 10 000, Pro 5 000 ou Standard 3 000 FCFA) et lui accorde 7 jours de grâce.</li>
                  <li><strong>Dépassement des 7 jours sans paiement :</strong> Désactivation automatique de l'entreprise (masquée du site et des recherches, invisible pour les visiteurs).</li>
                  <li><strong>Règlement ou Accord :</strong> Dès que le professionnel règle son abonnement ou accepte le contrat 5%, le système réactive automatiquement son entreprise.</li>
                </ul>
              </div>

              {/* 5% COMMISSION PARTNERSHIPS CONTRACT MANAGEMENT TABLE */}
              <div className="space-y-3 pt-2">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h4 className="font-extrabold text-sm text-slate-900 flex items-center gap-2">
                      <DollarSign className="w-4 h-4 text-[#E5A910]" />
                      Partenariats Spéciaux avec Commission de 5% (Alternative à l'Abonnement Fixe)
                    </h4>
                    <p className="text-xs text-slate-500">
                      Sélectionnez les entreprises partenaires qui ne paient pas d'abonnement mensuel mais vous reversent 5% sur chaque vente sur PAGE_237.
                    </p>
                  </div>
                  <span className="text-[11px] font-bold text-emerald-800 bg-emerald-100 px-2.5 py-1 rounded-lg">
                    Commission Super Admin : 5% par vente
                  </span>
                </div>

                <div className="overflow-x-auto border border-slate-200 rounded-2xl">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-slate-50 text-slate-600 uppercase text-[10px] font-black">
                      <tr>
                        <th className="p-3">Entreprise Partenaire</th>
                        <th className="p-3">Statut du Contrat</th>
                        <th className="p-3 text-right">Ventes Traitées sur PAGE_237</th>
                        <th className="p-3 text-right">Commission Due (5%)</th>
                        <th className="p-3 text-center">Visibilité</th>
                        <th className="p-3 text-right">Action Contrat 5%</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {professionals.map((pro) => {
                        const isContractAccepted = pro.contractStatus === 'ACCEPTED';
                        const isContractProposed = pro.contractStatus === 'PROPOSED';
                        const isSuspended = pro.isActive === false;

                        return (
                          <tr key={pro.id} className="hover:bg-slate-50 transition-colors">
                            <td className="p-3">
                              <span className="font-extrabold text-slate-900 block">{pro.name}</span>
                              <span className="text-[11px] text-slate-500">{pro.category} • {pro.city}</span>
                            </td>

                            <td className="p-3">
                              {isContractAccepted ? (
                                <span className="px-2.5 py-1 rounded-full text-[10px] font-black bg-emerald-100 text-[#005C3E] border border-emerald-300">
                                  ✓ Partenariat 5% Actif
                                </span>
                              ) : isContractProposed ? (
                                <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-100 text-amber-900 border border-amber-300">
                                  ⏳ Proposition envoyée (en attente)
                                </span>
                              ) : (
                                <span className="text-slate-400 text-[11px] italic">
                                  Paiement mensuel standard
                                </span>
                              )}
                            </td>

                            <td className="p-3 text-right font-mono font-bold text-slate-900">
                              {(pro.contractSalesTotalXAF || 0).toLocaleString('fr-FR')} XAF
                            </td>

                            <td className="p-3 text-right font-mono font-black text-[#005C3E]">
                              {(pro.contractCommissionOwedXAF || 0).toLocaleString('fr-FR')} XAF
                            </td>

                            <td className="p-3 text-center">
                              {isSuspended ? (
                                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-100 text-red-700">
                                  Désactivée
                                </span>
                              ) : (
                                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-[#005C3E]">
                                  Active
                                </span>
                              )}
                            </td>

                            <td className="p-3 text-right">
                              <div className="flex items-center justify-end gap-1.5">
                                {!isContractAccepted && (
                                  <button
                                    type="button"
                                    onClick={() => proposeCommissionContract(pro.id)}
                                    className="px-3 py-1 bg-amber-50 hover:bg-amber-100 text-amber-950 border border-amber-300 rounded-lg text-xs font-bold transition-colors cursor-pointer"
                                  >
                                    {isContractProposed ? 'Relancer Proposition 5%' : 'Proposer Contrat 5%'}
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => toggleProActive(pro.id)}
                                  className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                                    isSuspended
                                      ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                                      : 'bg-red-50 text-red-700 border border-red-200 hover:bg-red-100'
                                  }`}
                                >
                                  {isSuspended ? 'Activer' : 'Désactiver'}
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* STANDARD SUBSCRIPTIONS REGISTER */}
              <div className="space-y-3 pt-3 border-t border-slate-100">
                <h4 className="font-extrabold text-sm text-slate-900">
                  Souscriptions standards actives ({subscriptions.length})
                </h4>
                <div className="space-y-3">
                  {subscriptions.map((sub) => (
                    <div key={sub.id} className="p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                      <div>
                        <span className="font-bold text-slate-900">{sub.professionalName}</span> — {sub.planName}
                        <p className="text-slate-500 text-[11px] mt-0.5">
                          Validité : {new Date(sub.startDate).toLocaleDateString()} au {new Date(sub.endDate).toLocaleDateString()}
                        </p>
                        <p className="text-[10px] text-amber-700 font-medium">
                          Fin de la grâce : {new Date(sub.gracePeriodEndDate).toLocaleDateString()} (7 jours)
                        </p>
                      </div>
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-100 text-[#005C3E]">
                        {sub.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* SECTION 13: PLANS TARIFAIRES CONFIGURABLES */}
          {activeSection === 13 && (
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
              <h3 className="font-extrabold text-base text-slate-900">Configuration des plans tarifaires (XAF)</h3>
              <p className="text-xs text-slate-500">
                Définissez les montants en Franc CFA pour le marché camerounais.
              </p>

              {pricingSaved && (
                <div className="p-3 bg-emerald-50 text-emerald-800 rounded-xl text-xs flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Plans tarifaires mis à jour.</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                <div>
                  <label className="font-bold text-slate-700">Prix Mensuel (XAF)</label>
                  <input
                    type="number"
                    value={monthlyPrice}
                    onChange={(e) => setMonthlyPrice(Number(e.target.value))}
                    className="w-full mt-1 p-2.5 border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700">Prix Trimestriel (XAF)</label>
                  <input
                    type="number"
                    value={quarterlyPrice}
                    onChange={(e) => setQuarterlyPrice(Number(e.target.value))}
                    className="w-full mt-1 p-2.5 border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700">Prix Annuel (XAF)</label>
                  <input
                    type="number"
                    value={annualPrice}
                    onChange={(e) => setAnnualPrice(Number(e.target.value))}
                    className="w-full mt-1 p-2.5 border border-slate-200 rounded-xl"
                  />
                </div>
              </div>

              <button
                onClick={() => {
                  setPricingSaved(true);
                  setTimeout(() => setPricingSaved(false), 2000);
                }}
                className="px-5 py-2.5 bg-[#005C3E] text-white text-xs font-bold rounded-xl"
              >
                Mettre à jour les tarifs
              </button>
            </div>
          )}

          {/* SECTION 14: CAMPAGNES PUBLICITAIRES */}
          {activeSection === 14 && (
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
              <h3 className="font-extrabold text-base text-slate-900">Campagnes publicitaires au forfait ({campaigns.length})</h3>
              <div className="space-y-3">
                {campaigns.map((camp) => (
                  <div key={camp.id} className="p-4 rounded-xl border border-slate-200 flex items-center justify-between text-xs">
                    <div>
                      <span className="font-bold text-slate-900">{camp.title}</span>
                      <p className="text-[11px] text-slate-500">
                        Annonceur : {camp.professionalName} • Emplacement : {camp.placement}
                      </p>
                      <p className="text-[10px] text-emerald-700 font-bold mt-0.5">
                        {camp.clicksCount} clics audités • {camp.impressionsCount} affichages
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      {camp.status === 'PENDING_APPROVAL' ? (
                        <>
                          <button
                            onClick={() => adminApproveCampaign(camp.id, true)}
                            className="px-3 py-1 bg-[#005C3E] text-white font-bold rounded-lg text-xs"
                          >
                            Approuver
                          </button>
                          <button
                            onClick={() => adminApproveCampaign(camp.id, false)}
                            className="px-3 py-1 bg-red-100 text-red-700 font-bold rounded-lg text-xs"
                          >
                            Rejeter
                          </button>
                        </>
                      ) : (
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-100 text-[#005C3E]">
                          {camp.status}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SECTION 16: STATISTIQUES DE CLICS VERS LE NUMERO DE TELEPHONE DE CHAQUE VENDEUR & ANTI-FRAUDE */}
          {activeSection === 16 && (
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                  <h3 className="font-extrabold text-base text-slate-900 flex items-center gap-2">
                    <PhoneCall className="w-5 h-5 text-[#005C3E]" />
                    Suivi des Clics vers les Numéros de Téléphone des Vendeurs
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Statistiques précises des appels téléphoniques initiés par les clients vers chaque prestataire sur PAGE_237
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="px-3 py-1 bg-emerald-50 text-[#005C3E] border border-emerald-200 rounded-full text-xs font-black">
                    Total Appels : {professionals.reduce((sum, p) => sum + (p.phoneClicksCount || 0), 0)} clics
                  </span>
                </div>
              </div>

              {/* Vendors Phone Clicks Leaderboard */}
              <div className="space-y-3">
                <h4 className="text-xs font-black uppercase text-slate-400">
                  Palmarès des Vendeurs par Volume d'Appels Téléphoniques
                </h4>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-slate-50 text-slate-600 uppercase text-[10px] font-black">
                      <tr>
                        <th className="p-3">Vendeur / Établissement</th>
                        <th className="p-3">Numéro de téléphone</th>
                        <th className="p-3">Ville & Quartier</th>
                        <th className="p-3 text-center">Clics Numéro (Appels)</th>
                        <th className="p-3 text-center">Contacts WhatsApp</th>
                        <th className="p-3">Formule & Priorité</th>
                        <th className="p-3 text-right">Statut d’identité</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {[...professionals]
                        .sort((a, b) => (b.phoneClicksCount || 0) - (a.phoneClicksCount || 0))
                        .map((p) => (
                          <tr key={p.id} className="hover:bg-slate-50 transition-colors">
                            <td className="p-3">
                              <span className="font-bold text-slate-900 block">{p.name}</span>
                              <span className="text-[10px] text-slate-400">{p.category}</span>
                            </td>
                            <td className="p-3 font-mono font-bold text-[#005C3E]">
                              {p.phone}
                            </td>
                            <td className="p-3 text-slate-600">
                              {p.city} ({p.neighborhood})
                            </td>
                            <td className="p-3 text-center">
                              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-emerald-100/70 text-[#005C3E] font-black text-xs">
                                <PhoneCall className="w-3.5 h-3.5" />
                                {p.phoneClicksCount || 0} clics
                              </span>
                            </td>
                            <td className="p-3 text-center font-bold text-slate-700">
                              {p.whatsappClicksCount || 0}
                            </td>
                            <td className="p-3">
                              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-700">
                                {p.planTier === 'plan_10000' ? '10 000 XAF (TOP 1)' :
                                 p.planTier === 'plan_5000' ? '5 000 XAF (TOP 2)' :
                                 p.planTier === 'plan_3000' ? '3 000 XAF (TOP 3)' : p.planTier}
                              </span>
                            </td>
                            <td className="p-3 text-right">
                              {p.isVerified ? (
                                <span className="text-emerald-700 font-bold text-[10px] flex items-center justify-end gap-1">
                                  <ShieldCheck className="w-3.5 h-3.5" /> Identité validée
                                </span>
                              ) : (
                                <span className="text-slate-400 text-[10px]">Non vérifié</span>
                              )}
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Bot detection and audit logs table */}
              <div className="pt-4 border-t border-slate-100 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-black uppercase text-slate-400">
                    Journal d’audit des interactions en direct
                  </h4>
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                    Filtrage anti-bots actif
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-slate-50 text-slate-500 uppercase text-[10px]">
                      <tr>
                        <th className="p-3">Horodatage</th>
                        <th className="p-3">Type d'interaction</th>
                        <th className="p-3">Statut validation</th>
                        <th className="p-3">Score de risque (0-100)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {clickStats.map((c) => (
                        <tr key={c.id} className="hover:bg-slate-50">
                          <td className="p-3 text-slate-500">{new Date(c.timestamp).toLocaleTimeString()}</td>
                          <td className="p-3 font-bold text-slate-800">{c.eventType}</td>
                          <td className="p-3">
                            <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${
                              c.status === 'VALID' ? 'bg-emerald-100 text-[#005C3E]' :
                              c.status === 'SUSPECT' ? 'bg-amber-100 text-amber-800' : 'bg-red-100 text-red-800'
                            }`}>
                              {c.status}
                            </span>
                          </td>
                          <td className="p-3 font-mono font-bold text-slate-900">{c.riskScore}%</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* SECTION 22: DIFFUSION GÉNÉRALE EN 1 CLIC (MESSAGE A TOUS LES UTILISATEURS ET ADMINISTRATEURS) */}
          {activeSection === 22 && (
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                  <h3 className="font-extrabold text-base text-slate-900 flex items-center gap-2">
                    <Radio className="w-5 h-5 text-[#005C3E]" />
                    Diffusion Générale en 1 Clic (Tous Utilisateurs & Administrateurs)
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Envoyez un message officiel instantané à toute la communauté PAGE_237 en une seule fois sans écrire personne par personne.
                  </p>
                </div>
                <span className="px-3 py-1 bg-emerald-50 text-[#005C3E] border border-emerald-200 rounded-full text-xs font-black">
                  Émetteur : {superAdminEmail}
                </span>
              </div>

              {broadcastNotice && (
                <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-xs text-[#005C3E] flex items-center gap-2.5">
                  <CheckCircle2 className="w-5 h-5 shrink-0" />
                  <span className="font-bold">{broadcastNotice}</span>
                </div>
              )}

              {/* Compose Broadcast Form */}
              <form 
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!broadcastTitle.trim() || !broadcastContent.trim()) return;

                  sendBroadcastMessage(
                    broadcastTitle.trim(),
                    broadcastContent.trim(),
                    broadcastTargetRole,
                    broadcastType
                  );

                  setBroadcastNotice(`Message général « ${broadcastTitle} » diffusé avec succès en 1 clic à tous les destinataires ciblés !`);
                  setBroadcastTitle('');
                  setBroadcastContent('');
                  setTimeout(() => setBroadcastNotice(null), 4000);
                }}
                className="p-5 bg-slate-50 rounded-2xl border border-slate-200 space-y-4 text-xs"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">
                      Destinataires cibles de la diffusion
                    </label>
                    <CustomSelectDropdown
                      value={broadcastTargetRole}
                      onChange={(val) => setBroadcastTargetRole(val as any)}
                      size="sm"
                      options={[
                        { value: 'ALL', label: 'Tous les Utilisateurs & Administrateurs', badge: 'Recommandé' },
                        { value: 'PROFESSIONAL', label: 'Tous les Professionnels & Vendeurs uniquement' },
                        { value: 'ADMIN', label: 'Tous les Administrateurs du site uniquement' },
                        { value: 'CLIENT', label: 'Tous les Clients enregistrés uniquement' }
                      ]}
                    />
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 block mb-1">
                      Niveau d'importance / Type d'annonce
                    </label>
                    <CustomSelectDropdown
                      value={broadcastType}
                      onChange={(val) => setBroadcastType(val as any)}
                      size="sm"
                      options={[
                        { value: 'IMPORTANT', label: 'IMPORTANT (Annonce officielle Super Admin)', badge: 'Officiel', badgeColor: 'bg-rose-100 text-rose-800' },
                        { value: 'INFO', label: 'INFO (Mise à jour, rappel des règles)', badge: 'Info', badgeColor: 'bg-blue-100 text-blue-800' },
                        { value: 'PROMO', label: 'PROMO (Offres abonnements ou visibilité)', badge: 'Promo', badgeColor: 'bg-amber-100 text-amber-800' },
                        { value: 'URGENT', label: 'URGENT (Maintenance ou sécurité)', badge: 'Urgent', badgeColor: 'bg-red-100 text-red-800' }
                      ]}
                    />
                  </div>
                </div>

                <div>
                  <label className="font-bold text-slate-700 block">
                    Titre du message général
                  </label>
                  <input
                    type="text"
                    placeholder="Ex: Nouveautés PAGE_237 : Vidéos vendeurs et vérifications des vendeurs renforcées au Cameroun"
                    value={broadcastTitle}
                    onChange={(e) => setBroadcastTitle(e.target.value)}
                    className="w-full mt-1.5 p-3 bg-white rounded-xl border border-slate-200 font-extrabold text-slate-900"
                    required
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block">
                    Corps du message général (Texte complet)
                  </label>
                  <textarea
                    rows={4}
                    placeholder="Rédigez votre annonce générale ici. Elle sera notifiée immédiatement à tous les utilisateurs et administrateurs du site..."
                    value={broadcastContent}
                    onChange={(e) => setBroadcastContent(e.target.value)}
                    className="w-full mt-1.5 p-3 bg-white rounded-xl border border-slate-200 leading-relaxed text-slate-800"
                    required
                  />
                </div>

                <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
                  <span className="text-[11px] text-slate-500">
                    Ce message apparaîtra instantanément dans le bandeau de notification et dans la boîte des annonces de chaque compte.
                  </span>

                  <button
                    type="submit"
                    className="w-full sm:w-auto px-6 py-3 bg-[#005C3E] hover:bg-[#086F4B] text-white font-black rounded-xl shadow-md transition-colors flex items-center justify-center gap-2 text-xs"
                  >
                    <Send className="w-4 h-4 text-[#E5A910]" />
                    Envoyer le message général en 1 clic
                  </button>
                </div>
              </form>

              {/* History of broadcasts */}
              <div className="space-y-3 pt-2">
                <h4 className="font-black text-sm text-slate-900 flex items-center justify-between">
                  <span>Historique des Messages Généraux Diffusés ({broadcasts.length})</span>
                  <span className="text-xs text-slate-400 font-normal">Enregistrés dans le journal d'audit</span>
                </h4>

                <div className="space-y-3">
                  {broadcasts.map((b) => (
                    <div key={b.id} className="p-4 rounded-xl border border-slate-200 bg-white hover:border-[#005C3E] transition-all space-y-2 text-xs">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-black ${
                            b.type === 'IMPORTANT' ? 'bg-red-100 text-red-800' :
                            b.type === 'URGENT' ? 'bg-orange-100 text-orange-800' :
                            b.type === 'PROMO' ? 'bg-amber-100 text-amber-800' : 'bg-blue-100 text-blue-800'
                          }`}>
                            {b.type}
                          </span>
                          <h5 className="font-extrabold text-slate-900 text-sm">{b.title}</h5>
                        </div>

                        <span className="text-slate-400 text-[10px]">
                          {new Date(b.createdAt).toLocaleString('fr-FR')}
                        </span>
                      </div>

                      <p className="text-slate-700 leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-100">
                        {b.content}
                      </p>

                      <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1">
                        <span>Cible : <strong className="text-slate-700">{b.targetRole === 'ALL' ? 'Tous les utilisateurs & administrateurs' : b.targetRole}</strong></span>
                        <span className="text-emerald-700 font-bold flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Diffusé par {b.senderName}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* SECTION 24: JOURNAL D'ACTIVITÉ */}
          {activeSection === 24 && (
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
              <h3 className="font-extrabold text-base text-slate-900">Journal d'Audit Immuable (Audit Logs)</h3>
              <p className="text-xs text-slate-500">Traçabilité complète des actions administratives</p>

              <div className="space-y-3">
                {auditLogs.map((log) => (
                  <div key={log.id} className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-[#005C3E]">{log.action}</span>
                      <span className="text-slate-400 text-[10px]">{new Date(log.createdAt).toLocaleString()}</span>
                    </div>
                    <p className="text-slate-700 mt-1">{log.details}</p>
                    <p className="text-[10px] text-slate-400 mt-0.5">Exécuté par : {log.adminEmail}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SECTION 25: PARAMÈTRES GÉNÉRAUX */}
          {activeSection === 25 && (
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
              <h3 className="font-extrabold text-base text-slate-900">Paramètres généraux de PAGE_237</h3>
              <p className="text-xs text-slate-500">Configuration de l'instance camerounaise</p>

              {settingsSaved && (
                <div className="p-3 bg-emerald-50 text-emerald-800 rounded-xl text-xs flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Paramètres enregistrés avec succès.</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="font-bold text-slate-700">Nom officiel de la plateforme</label>
                  <input
                    type="text"
                    value={siteName}
                    onChange={(e) => setSiteName(e.target.value)}
                    className="w-full mt-1 p-2.5 border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700">Indicatif pays par défaut</label>
                  <input
                    type="text"
                    value={countryCode}
                    onChange={(e) => setCountryCode(e.target.value)}
                    className="w-full mt-1 p-2.5 border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700">Devise officielle</label>
                  <input
                    type="text"
                    value={currencyCode}
                    onChange={(e) => setCurrencyCode(e.target.value)}
                    className="w-full mt-1 p-2.5 border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700">Durée période de grâce (jours)</label>
                  <input
                    type="number"
                    value={gracePeriodDays}
                    onChange={(e) => setGracePeriodDays(Number(e.target.value))}
                    className="w-full mt-1 p-2.5 border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700">Email officiel Super Admin</label>
                  <input
                    type="email"
                    value={superAdminEmail}
                    onChange={(e) => setSuperAdminEmail(e.target.value)}
                    className="w-full mt-1 p-2.5 border border-slate-200 rounded-xl font-medium"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700">Localisation officielle Super Admin</label>
                  <input
                    type="text"
                    value={superAdminLocation}
                    onChange={(e) => setSuperAdminLocation(e.target.value)}
                    className="w-full mt-1 p-2.5 border border-slate-200 rounded-xl font-medium"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700">Numéro 1 (Orange Money +237)</label>
                  <input
                    type="text"
                    value={orangePhone1}
                    onChange={(e) => setOrangePhone1(e.target.value)}
                    className="w-full mt-1 p-2.5 border border-slate-200 rounded-xl font-bold text-orange-700"
                  />
                  <span className="text-[10px] text-slate-500 mt-0.5 block">
                    Bénéficiaire affiché : <strong className="text-orange-800">{orangeBeneficiary1}</strong>
                  </span>
                </div>
                <div>
                  <label className="font-bold text-slate-700">Numéro 2 (Orange Money +237)</label>
                  <input
                    type="text"
                    value={orangePhone2}
                    onChange={(e) => setOrangePhone2(e.target.value)}
                    className="w-full mt-1 p-2.5 border border-slate-200 rounded-xl font-bold text-orange-700"
                  />
                  <span className="text-[10px] text-slate-500 mt-0.5 block">
                    Bénéficiaire affiché : <strong className="text-orange-800">{orangeBeneficiary2}</strong> (+237 689430916)
                  </span>
                </div>
              </div>

              {/* Shortcut Banner to Hero Slides Management */}
              <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#005C3E] text-white flex items-center justify-center shrink-0">
                    <Camera className="w-5 h-5 text-[#E5A910]" />
                  </div>
                  <div>
                    <h4 className="font-black text-xs text-slate-900">Photos défilantes de la page d'accueil (Villes du Cameroun)</h4>
                    <p className="text-[11px] text-slate-600">
                      Gérez les photos, titres et villes du Cameroun qui défilent à droite de la section d'accueil.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveSection(26)}
                  className="px-4 py-2 bg-[#005C3E] hover:bg-[#086F4B] text-white font-bold text-xs rounded-xl transition-colors shrink-0 cursor-pointer"
                >
                  Accéder à la gestion du diaporama (Section 26)
                </button>
              </div>

              {settingsSaved && (
                <div className="p-3 bg-emerald-50 text-emerald-800 text-xs font-bold rounded-xl flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  Paramètres sauvegardés avec succès ! Numéro Super Admin : {superAdminPhone}
                </div>
              )}

              <button
                onClick={() => {
                  setSettingsSaved(true);
                  setTimeout(() => setSettingsSaved(false), 2500);
                }}
                className="px-5 py-2.5 bg-[#005C3E] text-white text-xs font-bold rounded-xl hover:bg-[#086F4B] transition-colors"
              >
                Sauvegarder les paramètres
              </button>
            </div>
          )}

          {/* FALLBACK FOR OTHER SECTIONS (5, 6, 9, 15, 17, 18, 19, 20, 21, 22, 23) */}
          {![1, 2, 3, 4, 7, 8, 10, 11, 12, 13, 14, 16, 24, 25, 26].includes(activeSection) && (
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
              <h3 className="font-extrabold text-base text-slate-900">
                {sections.find(s => s.id === activeSection)?.name}
              </h3>
              <p className="text-xs text-slate-500">
                Gestion opérationnelle en direct. Les données et les journaux de conformité sont synchronisés.
              </p>

              {activeSection === 5 && (
                <div className="space-y-3">
                  <p className="text-xs text-slate-600 font-bold">Établissements physiques recensés :</p>
                  {professionals.map(p => (
                    <div key={p.id} className="p-3 bg-slate-50 rounded-xl text-xs flex justify-between">
                      <span><strong>{p.name}</strong> — {p.address}, {p.city}</span>
                      <span className="text-[#005C3E] font-bold">{p.neighborhood}</span>
                    </div>
                  ))}
                </div>
              )}

              {activeSection === 6 && (
                <div className="space-y-3">
                  <p className="text-xs text-slate-600 font-bold">Catalogue complet des prestations :</p>
                  {professionals.flatMap(p => p.services).map(s => (
                    <div key={s.id} className="p-3 bg-slate-50 rounded-xl text-xs flex justify-between">
                      <span><strong>{s.title}</strong> (~{s.durationMinutes} min)</span>
                      <span className="font-bold text-[#005C3E]">{s.priceXAF.toLocaleString('fr-FR')} XAF</span>
                    </div>
                  ))}
                </div>
              )}

              {activeSection === 9 && (
                <div className="space-y-3">
                  <p className="text-xs text-slate-600 font-bold">Toutes les réservations plateforme :</p>
                  {bookings.map(b => (
                    <div key={b.id} className="p-3 bg-slate-50 rounded-xl text-xs flex justify-between">
                      <span>{b.clientName} → {b.serviceName} ({b.date} {b.time})</span>
                      <span className="font-bold text-slate-700">{b.status}</span>
                    </div>
                  ))}
                </div>
              )}

              {activeSection === 17 && (
                <div className="space-y-3">
                  <p className="text-xs text-slate-600 font-bold">Avis et notes certifiés :</p>
                  {reviews.map(r => (
                    <div key={r.id} className="p-3 bg-slate-50 rounded-xl text-xs flex justify-between">
                      <span>{r.clientName} (★ {r.rating}) : « {r.comment} »</span>
                      <span className="font-bold text-emerald-700">{r.status}</span>
                    </div>
                  ))}
                </div>
              )}

              {activeSection === 18 && (
                <div className="space-y-3">
                  <p className="text-xs text-slate-600 font-bold">Signalements reçus :</p>
                  {reports.map(rep => (
                    <div key={rep.id} className="p-3 bg-slate-50 rounded-xl text-xs flex justify-between">
                      <span>{rep.targetTitle} : « {rep.reason} »</span>
                      <span className="font-bold text-amber-700">{rep.status}</span>
                    </div>
                  ))}
                </div>
              )}

              {activeSection === 20 && (
                <div className="p-4 bg-emerald-50/80 rounded-2xl border border-emerald-200 text-xs text-emerald-950 space-y-3">
                  <div className="flex items-center justify-between border-b border-emerald-200/60 pb-2">
                    <p className="font-extrabold text-sm text-[#005C3E]">Administrateurs & Autorités Régaliennes PAGE_237</p>
                    <span className="text-[10px] bg-[#005C3E] text-white px-2 py-0.5 rounded-full font-bold">2 Actifs</span>
                  </div>
                  <div className="bg-white p-4 rounded-xl border border-emerald-200 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="font-extrabold text-slate-900 text-sm">Bruno Spencer</span>
                      <span className="bg-[#E5A910] text-slate-950 px-2 py-0.5 rounded font-black text-[9px]">SUPER ADMIN OFFICIEL</span>
                    </div>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                      <p className="text-slate-600">Email officiel : <strong className="text-slate-900 font-bold">{superAdminEmail}</strong></p>
                      <p className="text-slate-600">Localisation officielle : <strong className="text-slate-900 font-bold">{superAdminLocation}</strong></p>
                    </div>

                    <div className="pt-2 border-t border-slate-100 space-y-2">
                      <p className="text-xs font-bold text-slate-800">Numéros officiels d'encaissement et titulaires de comptes :</p>
                      
                      <div className="p-2.5 rounded-xl bg-orange-50 border border-orange-200 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs">
                        <div>
                          <span className="font-bold text-orange-950">1- Orange Money (+237) : </span>
                          <span className="font-mono font-black text-orange-700">{orangePhone1}</span>
                        </div>
                        <span className="font-black text-orange-900 bg-orange-200/90 px-2.5 py-1 rounded text-[11px] self-start sm:self-auto">
                          Titulaire : {orangeBeneficiary1}
                        </span>
                      </div>

                      <div className="p-2.5 rounded-xl bg-orange-50/80 border border-orange-200 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs">
                        <div>
                          <span className="font-bold text-orange-950">2- Orange Money (+237) : </span>
                          <span className="font-mono font-black text-orange-700">{orangePhone2}</span>
                        </div>
                        <span className="font-black text-orange-900 bg-orange-200/90 px-2.5 py-1 rounded text-[11px] self-start sm:self-auto">
                          Titulaire : {orangeBeneficiary2}
                        </span>
                      </div>
                    </div>

                    <p className="text-[10px] text-slate-500 pt-1">
                      Droit régalien total : validation de conformité, modération, gestion du diaporama des villes du Cameroun, encaissements Mobile Money et arbitrage.
                    </p>
                  </div>

                  <div className="bg-white p-3 rounded-xl border border-slate-200 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-800">Alain Fotso</span>
                      <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded font-bold text-[9px]">ADMIN RÉGIONAL</span>
                    </div>
                    <p className="text-slate-600">Email : admin.douala@page237.cm</p>
                    <p className="text-[10px] text-slate-500">Délégation Littoral & Grand Sud</p>
                  </div>
                </div>
              )}

              {activeSection === 23 && (
                <div className="p-4 bg-slate-50 rounded-xl text-xs space-y-3">
                  <p className="font-bold">Exports comptables et statistiques (XAF)</p>
                  <button
                    onClick={() => alert('Export CSV complet des transactions et abonnements généré.')}
                    className="px-4 py-2 bg-[#005C3E] text-white font-bold rounded-xl flex items-center gap-2"
                  >
                    <Download className="w-4 h-4" />
                    Exporter le registre financier (CSV)
                  </button>
                </div>
              )}
            </div>
          )}

          {/* SECTION 26: PHOTOS & DIAPORAMA DE L'ACCUEIL (VILLES DU CAMEROUN) */}
          {activeSection === 26 && (
            <div className="space-y-6">
              {/* Header card with Cameroon styling */}
              <div className="bg-gradient-to-r from-[#023523] via-[#005C3E] to-[#01412B] text-white rounded-3xl p-6 sm:p-7 shadow-lg relative overflow-hidden">
                <div className="relative z-10 space-y-2">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-emerald-300 text-xs font-bold border border-white/20">
                    <Camera className="w-3.5 h-3.5 text-[#E5A910]" />
                    <span>Diaporama Officiel de la Page d'Accueil • Cameroun (+237)</span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white">
                    Photos des Villes & Lieux Remarquables du Cameroun
                  </h2>
                  <p className="text-xs sm:text-sm text-emerald-100/90 max-w-2xl leading-relaxed">
                    Sur la page d'accueil, la section <em>« Les bons professionnels, près de vous au Cameroun »</em> conserve son arrière-plan vert à gauche, et fait défiler à droite de magnifiques photos des villes du Cameroun. Modifiez ici les photos, ajoutez de nouveaux endroits, ou réorganisez le défilement.
                  </p>

                  <div className="pt-3 flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={handleAddNewSlide}
                      className="px-4 py-2.5 rounded-xl bg-[#E5A910] hover:bg-[#D49800] text-slate-950 font-black text-xs shadow-md transition-colors flex items-center gap-2 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      Ajouter une photo de ville
                    </button>

                    <button
                      type="button"
                      onClick={() => setActiveView('home')}
                      className="px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white font-bold text-xs border border-white/20 transition-colors flex items-center gap-2 cursor-pointer"
                    >
                      <ExternalLink className="w-4 h-4 text-[#E5A910]" />
                      Voir le défilement en direct sur l'accueil
                    </button>

                    <button
                      type="button"
                      onClick={handleResetToDefaultSlides}
                      className="px-3 py-2.5 rounded-xl bg-black/20 hover:bg-black/40 text-slate-300 hover:text-white font-medium text-xs border border-emerald-500/30 transition-colors flex items-center gap-1.5 cursor-pointer ml-auto"
                      title="Réinitialiser aux 7 photos de villes par défaut du Cameroun"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Photos par défaut (+237)
                    </button>
                  </div>
                </div>
              </div>

              {/* Notification toast if saved */}
              {heroNotice && (
                <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-[#005C3E] rounded-2xl text-xs font-bold flex items-center justify-between animate-fadeIn">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>{heroNotice}</span>
                  </div>
                  <button 
                    type="button"
                    onClick={() => setActiveView('home')}
                    className="underline text-[11px] font-black hover:text-emerald-800"
                  >
                    Voir sur la page d'accueil →
                  </button>
                </div>
              )}

              {/* Live Carousel Interactive Preview in Admin */}
              <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                  <div>
                    <h3 className="font-extrabold text-sm text-slate-900 flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
                      Aperçu en direct du cadre défilant (Page d'accueil)
                    </h3>
                    <p className="text-[11px] text-slate-500">
                      Rendu identique à celui affiché aux visiteurs à droite du bandeau vert.
                    </p>
                  </div>

                  <div className="flex items-center gap-2 text-xs">
                    <span className="text-slate-500 font-medium">Photo {previewSlideIdx + 1} sur {heroSlides.length}</span>
                    <button
                      type="button"
                      onClick={() => setPreviewSlideIdx(prev => (prev === 0 ? heroSlides.length - 1 : prev - 1))}
                      className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
                      title="Photo précédente"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setPreviewSlideIdx(prev => (prev + 1) % heroSlides.length)}
                      className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
                      title="Photo suivante"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {heroSlides[previewSlideIdx] && (
                  <div className="relative rounded-2xl overflow-hidden shadow-lg border border-slate-200 max-w-xl mx-auto h-72 sm:h-80 bg-slate-900 group">
                    <img 
                      src={heroSlides[previewSlideIdx].imageUrl} 
                      alt={heroSlides[previewSlideIdx].title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-black/20 pointer-events-none"></div>

                    {/* Top location badge */}
                    <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/60 text-white text-[11px] font-bold backdrop-blur-md border border-white/20">
                        <MapPin className="w-3.5 h-3.5 text-[#E5A910]" />
                        {heroSlides[previewSlideIdx].city} • Région {heroSlides[previewSlideIdx].region}
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-emerald-600/90 text-white text-[10px] font-black uppercase tracking-wider backdrop-blur-md">
                        Cameroun (+237)
                      </span>
                    </div>

                    {/* Bottom title & description */}
                    <div className="absolute bottom-4 left-4 right-4 text-white text-left space-y-1">
                      <h4 className="font-black text-base drop-shadow-md">
                        {heroSlides[previewSlideIdx].title}
                      </h4>
                      {heroSlides[previewSlideIdx].description && (
                        <p className="text-xs text-emerald-100/90 line-clamp-2 drop-shadow-sm font-medium">
                          {heroSlides[previewSlideIdx].description}
                        </p>
                      )}
                    </div>

                    {/* Quick edit button on preview */}
                    <button
                      type="button"
                      onClick={() => handleEditSlide(heroSlides[previewSlideIdx])}
                      className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity px-2.5 py-1 bg-[#E5A910] hover:bg-[#D49800] text-slate-950 font-bold text-xs rounded-lg shadow-md flex items-center gap-1.5 cursor-pointer"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                      Modifier cette photo
                    </button>
                  </div>
                )}
              </div>

              {/* Add / Edit Slide Form Modal or Inline Panel */}
              {(editingSlide || isAddingNewSlide) && (
                <div className="bg-white rounded-3xl p-6 sm:p-7 border-2 border-[#005C3E] shadow-xl space-y-5">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-lg bg-[#005C3E] text-white flex items-center justify-center">
                        <Edit2 className="w-4 h-4 text-[#E5A910]" />
                      </div>
                      <div>
                        <h3 className="font-extrabold text-base text-slate-900">
                          {editingSlide ? `Modifier la photo : ${editingSlide.title}` : 'Ajouter une nouvelle photo de ville au diaporama'}
                        </h3>
                        <p className="text-xs text-slate-500">
                          Renseignez les détails ou sélectionnez un lieu emblématique du Cameroun ci-dessous.
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => { setEditingSlide(null); setIsAddingNewSlide(false); }}
                      className="text-xs text-slate-400 hover:text-slate-600 px-2 py-1 rounded-lg hover:bg-slate-100 cursor-pointer"
                    >
                      Fermer
                    </button>
                  </div>

                  {/* CAMEROON PRESET SUGGESTIONS */}
                  <div className="space-y-2">
                    <label className="block text-xs font-black text-slate-800">
                      Lieux emblématiques du Cameroun (sélection rapide en un clic) :
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {CAMEROON_PRESET_LOCATIONS.map((preset, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => handleSelectPreset(preset)}
                          className="p-2 rounded-xl border border-slate-200 hover:border-[#005C3E] bg-slate-50 hover:bg-emerald-50/50 text-left transition-all flex flex-col gap-1 text-[11px] group cursor-pointer"
                        >
                          <div className="h-16 w-full rounded-lg overflow-hidden bg-slate-200">
                            <img src={preset.imageUrl} alt={preset.city} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                          </div>
                          <strong className="text-slate-900 font-bold truncate">{preset.city}</strong>
                          <span className="text-[10px] text-slate-500 line-clamp-1">{preset.title.split('—')[1] || preset.title}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* FORM FIELDS */}
                  <form onSubmit={handleSaveSlideForm} className="space-y-4 pt-2">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                      <div>
                        <label className="font-bold text-slate-700 block mb-1">Titre de la photo (Ville & Lieu)</label>
                        <input
                          type="text"
                          required
                          value={slideFormData.title}
                          onChange={(e) => setSlideFormData(prev => ({ ...prev, title: e.target.value }))}
                          placeholder="Ex: Douala — Pont sur le Wouri & Akwa"
                          className="w-full p-2.5 border border-slate-200 rounded-xl font-bold text-slate-900 focus:border-[#005C3E] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="font-bold text-slate-700 block mb-1">Ville du Cameroun</label>
                        <input
                          type="text"
                          required
                          value={slideFormData.city}
                          onChange={(e) => setSlideFormData(prev => ({ ...prev, city: e.target.value }))}
                          placeholder="Ex: Douala, Yaoundé, Kribi, Bafoussam, Limbé..."
                          className="w-full p-2.5 border border-slate-200 rounded-xl text-slate-900 focus:border-[#005C3E] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="font-bold text-slate-700 block mb-1">Région administrative (+237)</label>
                        <CustomSelectDropdown
                          value={slideFormData.region}
                          onChange={(val) => setSlideFormData(prev => ({ ...prev, region: val }))}
                          searchable={true}
                          options={[
                            { value: 'Littoral', label: 'Littoral (Douala, Edéa...)' },
                            { value: 'Centre', label: 'Centre (Yaoundé, Mbalmayo...)' },
                            { value: 'Sud', label: 'Sud (Kribi, Ebolowa, Sangmélima...)' },
                            { value: 'Ouest', label: 'Ouest (Bafoussam, Dschang, Foumban...)' },
                            { value: 'Sud-Ouest', label: 'Sud-Ouest (Limbé, Buea, Kumba...)' },
                            { value: 'Nord-Ouest', label: 'Nord-Ouest (Bamenda...)' },
                            { value: 'Nord', label: 'Nord (Garoua, Guider...)' },
                            { value: 'Extrême-Nord', label: 'Extrême-Nord (Maroua, Kousseri...)' },
                            { value: 'Adamaoua', label: 'Adamaoua (Ngaoundéré, Meiganga...)' },
                            { value: 'Est', label: 'Est (Bertoua, Batouri...)' }
                          ]}
                        />
                      </div>

                      <div>
                        <label className="font-bold text-slate-700 block mb-1">Ordre de défilement (1, 2, 3...)</label>
                        <input
                          type="number"
                          min={1}
                          max={20}
                          value={slideFormData.order}
                          onChange={(e) => setSlideFormData(prev => ({ ...prev, order: Number(e.target.value) }))}
                          className="w-full p-2.5 border border-slate-200 rounded-xl text-slate-900 focus:border-[#005C3E] focus:outline-none"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="font-bold text-slate-700 block mb-1">URL de l'image (Haute résolution)</label>
                        <input
                          type="url"
                          required
                          value={slideFormData.imageUrl}
                          onChange={(e) => setSlideFormData(prev => ({ ...prev, imageUrl: e.target.value }))}
                          placeholder="https://images.unsplash.com/photo-..."
                          className="w-full p-2.5 border border-slate-200 rounded-xl font-mono text-xs text-slate-900 focus:border-[#005C3E] focus:outline-none"
                        />
                        <span className="text-[10px] text-slate-500 mt-0.5 block">
                          Vous pouvez utiliser des images d'Unsplash, de votre hébergement ou des presets ci-dessus.
                        </span>
                      </div>

                      <div className="sm:col-span-2">
                        <label className="font-bold text-slate-700 block mb-1">Description courte de l'endroit</label>
                        <textarea
                          rows={2}
                          value={slideFormData.description}
                          onChange={(e) => setSlideFormData(prev => ({ ...prev, description: e.target.value }))}
                          placeholder="Décrivez brièvement les atouts de cette ville ou de ce lieu camerounais..."
                          className="w-full p-2.5 border border-slate-200 rounded-xl text-slate-900 focus:border-[#005C3E] focus:outline-none"
                        />
                      </div>

                      <div className="sm:col-span-2 flex items-center gap-2">
                        <input
                          type="checkbox"
                          id="slideActiveCheck"
                          checked={slideFormData.active}
                          onChange={(e) => setSlideFormData(prev => ({ ...prev, active: e.target.checked }))}
                          className="w-4 h-4 text-[#005C3E] rounded accent-[#005C3E]"
                        />
                        <label htmlFor="slideActiveCheck" className="font-bold text-slate-700 cursor-pointer">
                          Afficher activement cette photo dans le diaporama défilant
                        </label>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-3">
                      <button
                        type="button"
                        onClick={() => { setEditingSlide(null); setIsAddingNewSlide(false); }}
                        className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
                      >
                        Annuler
                      </button>
                      <button
                        type="submit"
                        className="px-6 py-2.5 bg-[#005C3E] hover:bg-[#086F4B] text-white text-xs font-bold rounded-xl shadow-md transition-colors flex items-center gap-2 cursor-pointer"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        {editingSlide ? 'Enregistrer les modifications' : 'Ajouter au diaporama'}
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* LIST / GRID OF ALL SLIDES */}
              <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div>
                    <h3 className="font-black text-sm text-slate-900">
                      Toutes les photos du diaporama ({heroSlides.length} lieux enregistrés)
                    </h3>
                    <p className="text-[11px] text-slate-500">
                      Cliquez sur "Modifier" sur n'importe quelle photo pour la changer, ou "Masquer" pour ne pas l'afficher dans le défilement.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleAddNewSlide}
                    className="px-3.5 py-1.5 bg-[#005C3E] text-white text-xs font-bold rounded-xl hover:bg-[#086F4B] flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Ajouter
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {heroSlides.map((slide, idx) => (
                    <div 
                      key={slide.id}
                      className={`rounded-2xl border transition-all overflow-hidden flex flex-col bg-slate-50/50 ${
                        slide.active ? 'border-slate-200 hover:border-emerald-500 shadow-2xs' : 'border-slate-200 opacity-60'
                      }`}
                    >
                      {/* Photo Thumbnail */}
                      <div className="relative h-44 w-full bg-slate-900 overflow-hidden">
                        <img 
                          src={slide.imageUrl} 
                          alt={slide.title}
                          className="w-full h-full object-cover" 
                        />
                        <div className="absolute top-2 left-2 flex items-center gap-1.5">
                          <span className="px-2 py-0.5 rounded-full bg-black/60 text-white font-mono font-bold text-[10px] backdrop-blur-md">
                            #{idx + 1}
                          </span>
                          <span className="px-2 py-0.5 rounded-full bg-[#005C3E] text-white font-bold text-[10px]">
                            {slide.city}
                          </span>
                        </div>
                        <div className="absolute top-2 right-2">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase ${
                            slide.active ? 'bg-emerald-500 text-white' : 'bg-slate-400 text-white'
                          }`}>
                            {slide.active ? 'Actif' : 'Masqué'}
                          </span>
                        </div>
                      </div>

                      {/* Content */}
                      <div className="p-3.5 flex-1 flex flex-col justify-between space-y-2 text-left">
                        <div>
                          <h4 className="font-extrabold text-xs text-slate-900 line-clamp-1">
                            {slide.title}
                          </h4>
                          <p className="text-[11px] text-slate-500 line-clamp-2 mt-0.5">
                            {slide.description || 'Aucune description'}
                          </p>
                        </div>

                        {/* Action buttons */}
                        <div className="pt-2 border-t border-slate-200/60 flex items-center justify-between text-xs">
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => handleToggleSlideActive(slide)}
                              className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
                                slide.active 
                                  ? 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200' 
                                  : 'bg-emerald-100 text-emerald-800 border-emerald-300 hover:bg-emerald-200'
                              }`}
                              title={slide.active ? 'Masquer du diaporama' : 'Activer dans le diaporama'}
                            >
                              {slide.active ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleEditSlide(slide)}
                              className="px-2.5 py-1.5 rounded-lg bg-[#005C3E] hover:bg-[#086F4B] text-white font-bold text-[11px] flex items-center gap-1 transition-colors cursor-pointer"
                              title="Modifier la photo et les textes"
                            >
                              <Edit2 className="w-3 h-3 text-[#E5A910]" />
                              Modifier
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleDeleteSlide(slide.id)}
                            className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 border border-transparent hover:border-red-200 transition-colors cursor-pointer"
                            title="Supprimer la photo"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* SECTION 27: FACEBOOK & INSTAGRAM ADS (12 PRODUITS SPONSORISÉS) */}
          {activeSection === 27 && (
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
                <div>
                  <h3 className="font-extrabold text-base text-slate-900 flex items-center gap-2">
                    <Megaphone className="w-5 h-5 text-[#005C3E]" />
                    Campagnes Facebook & Instagram Ads (Sélection 12 Produits)
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Générez une diffusion automatique sur les réseaux Meta pour booster les entreprises partenaires.
                  </p>
                </div>

                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={toggleSocialAdsActive}
                    className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-black transition-all cursor-pointer shadow-xs ${
                      socialAdsSettings.isActive
                        ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                        : 'bg-slate-200 hover:bg-slate-300 text-slate-700'
                    }`}
                  >
                    <span>{socialAdsSettings.isActive ? 'Campagnes Meta Actives' : 'Campagnes en Pause'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={rotateSocialAdsProducts}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#005C3E] hover:bg-[#086F4B] text-white text-xs font-black shadow-md transition-all cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5 text-[#E5A910]" />
                    <span>Rotation des 12 Produits</span>
                  </button>
                </div>
              </div>

              {/* Mode Selection Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div 
                  onClick={() => setSocialAdsMode('LAUNCH_MONTH_RANDOM')}
                  className={`p-4 rounded-2xl border-2 transition-all cursor-pointer ${
                    socialAdsSettings.mode === 'LAUNCH_MONTH_RANDOM'
                      ? 'border-[#005C3E] bg-emerald-50/50 shadow-xs'
                      : 'border-slate-200 hover:border-slate-300 bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-black text-xs text-slate-900">Règle Mois 1 (Lancement)</span>
                    {socialAdsSettings.mode === 'LAUNCH_MONTH_RANDOM' && (
                      <span className="px-2 py-0.5 rounded-full bg-[#005C3E] text-white text-[10px] font-black">Actif</span>
                    )}
                  </div>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    12 produits choisis aléatoirement par semaine, en <strong>priorisant les vendeurs ayant payé un abonnement</strong> (Standard, Pro, Élite).
                  </p>
                </div>

                <div 
                  onClick={() => setSocialAdsMode('ELITE_PRIORITY')}
                  className={`p-4 rounded-2xl border-2 transition-all cursor-pointer ${
                    socialAdsSettings.mode === 'ELITE_PRIORITY'
                      ? 'border-[#005C3E] bg-emerald-50/50 shadow-xs'
                      : 'border-slate-200 hover:border-slate-300 bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-black text-xs text-slate-900">Règle Après Mois 1 (Strict Pack)</span>
                    {socialAdsSettings.mode === 'ELITE_PRIORITY' && (
                      <span className="px-2 py-0.5 rounded-full bg-[#005C3E] text-white text-[10px] font-black">Actif</span>
                    )}
                  </div>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    Priorité stricte par hiérarchie de pack : <strong>Élite (Or, 10 000 FCFA)</strong> en premier, puis <strong>Pro (Argent, 5 000 FCFA)</strong>, puis <strong>Standard (Bronze, 3 000 FCFA)</strong>.
                  </p>
                </div>
              </div>

              {/* 12 Meta Ads Feed Mockup */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="font-black text-sm text-slate-900 flex items-center gap-2">
                    <Facebook className="w-4 h-4 text-blue-600" />
                    <Instagram className="w-4 h-4 text-pink-600" />
                    <span>Aperçu en Direct du Flux Publicitaire Meta (12 items programmés)</span>
                  </h4>
                  <span className="text-xs text-slate-500 font-mono">Dernière mise à jour : {new Date(socialAdsSettings.lastRotatedAt).toLocaleDateString('fr-FR')}</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {(() => {
                    const servicesList: any[] = [];
                    professionals.forEach(p => {
                      if (p.isSuspended) return;
                      p.services.forEach(s => {
                        if (!s.isHiddenByAdmin) {
                          servicesList.push({ service: s, pro: p });
                        }
                      });
                    });

                    let displayed = servicesList.filter(item => socialAdsSettings.selectedServiceIds?.includes(item.service.id));
                    if (displayed.length === 0) {
                      displayed = servicesList.slice(0, 12);
                    }

                    return displayed.slice(0, 12).map(({ service, pro }, idx) => {
                      const img = service.images?.[0] || service.featuredImage || pro.coverUrl || 'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=600&fit=crop&q=80';
                      return (
                        <div key={`${pro.id}-${service.id}-${idx}`} className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col justify-between">
                          {/* Social ad header */}
                          <div className="p-3 border-b border-slate-100 flex items-center justify-between">
                            <div className="flex items-center gap-2 min-w-0">
                              <img src={pro.logoUrl || pro.coverUrl} alt={pro.name} className="w-7 h-7 rounded-full object-cover shrink-0 border border-slate-200" />
                              <div className="min-w-0">
                                <div className="flex items-center gap-1">
                                  <span className="font-extrabold text-[11px] text-slate-900 truncate">{pro.name}</span>
                                  <ShieldCheck className="w-3 h-3 text-blue-600 shrink-0" />
                                </div>
                                <span className="text-[9px] text-slate-400 block">Sponsorisé • Cameroun</span>
                              </div>
                            </div>
                            <span className="text-[9px] font-black uppercase text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded">Ad #{idx + 1}</span>
                          </div>

                          {/* Image */}
                          <div className="h-40 bg-slate-100 relative overflow-hidden">
                            <img src={img} alt={service.title} className="w-full h-full object-cover" />
                            <span className="absolute bottom-2 right-2 px-2.5 py-1 rounded-lg bg-black/75 backdrop-blur-md text-white font-black text-xs">
                              {service.price?.toLocaleString('fr-FR')} FCFA
                            </span>
                          </div>

                          {/* Body */}
                          <div className="p-3 space-y-2 flex-1 flex flex-col justify-between">
                            <div>
                              <h5 className="font-extrabold text-xs text-slate-900 line-clamp-1">{service.title}</h5>
                              <p className="text-[10px] text-slate-500 line-clamp-2 mt-0.5">{service.description}</p>
                            </div>

                            <a
                              href={`https://wa.me/${pro.phone?.replace(/\D/g, '')}?text=${encodeURIComponent(`Bonjour, j'ai vu votre offre "${service.title}" sponsorisée sur PAGE_237 Facebook/Instagram.`)}`}
                              target="_blank"
                              rel="noreferrer"
                              className="w-full py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-[10px] text-center block transition-colors"
                            >
                              Acheter sur WhatsApp
                            </a>
                          </div>
                        </div>
                      );
                    });
                  })()}
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Super Admin QR Scanner Modal */}
      <QrScannerModal
        isOpen={showAdminScannerModal}
        onClose={() => setShowAdminScannerModal(false)}
      />

      {/* QR Code detail modal */}
      {selectedAdminInvoiceForQr && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <QrCodeView
            invoice={selectedAdminInvoiceForQr}
            onClose={() => setSelectedAdminInvoiceForQr(null)}
          />
        </div>
      )}

      {/* pièce d’identité en plein écran Modal */}
      {cniModalImage && (
        <div className="fixed inset-0 z-70 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-3xl w-full overflow-hidden shadow-2xl border border-slate-200">
            <div className="p-4 bg-slate-900 text-white flex items-center justify-between">
              <div>
                <h4 className="font-extrabold text-sm flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#E5A910]" />
                  Inspection de la pièce : {cniModalImage.title}
                </h4>
                <p className="text-xs text-slate-400 mt-0.5">
                  Établissement : {cniModalImage.proName}
                </p>
              </div>

              <button
                onClick={() => setCniModalImage(null)}
                className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 bg-black/5 flex items-center justify-center max-h-[70vh] overflow-auto">
              <img
                src={cniModalImage.url}
                alt={cniModalImage.title}
                className="max-h-[65vh] w-auto object-contain rounded-xl shadow-lg border border-slate-300"
              />
            </div>

            <div className="p-4 bg-white border-t border-slate-100 flex items-center justify-between">
              <span className="text-xs text-slate-500 font-medium">
                Vérification anti-fraude d'identité camerounaise (+237)
              </span>
              <button
                onClick={() => setCniModalImage(null)}
                className="px-5 py-2 bg-[#005C3E] text-white text-xs font-bold rounded-xl hover:bg-[#086F4B]"
              >
                Fermer l'inspection
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
