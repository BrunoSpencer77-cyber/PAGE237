import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { 
  LayoutDashboard, User, Heart, Calendar, FileText, 
  MessageSquare, Star, Settings, ChevronRight, Clock,
  CheckCircle2, XCircle, AlertCircle, Building2, QrCode,
  ShieldCheck, Download, Smartphone, Sparkles
} from 'lucide-react';
import { QrCodeView } from '../common/QrCodeView';
import { Invoice } from '../../types';
import { ProfileMediaEditor } from '../profile/ProfileMediaEditor';

interface ClientDashboardProps {
  onOpenChat: () => void;
}

export const ClientDashboard: React.FC<ClientDashboardProps> = ({ onOpenChat }) => {
  const { 
    currentUser, bookings, quoteRequests, reviews, invoices,
    favorites, professionals, updateBookingStatus, setActiveView, setSelectedProId 
  } = useApp();

  const [activeTab, setActiveTab] = useState<'overview' | 'profile' | 'favorites' | 'bookings' | 'quotes' | 'invoices' | 'reviews' | 'settings'>('overview');
  const [selectedInvoiceForQr, setSelectedInvoiceForQr] = useState<Invoice | null>(null);

  const myBookings = bookings.filter(b => b.clientId === currentUser?.id || currentUser?.role === 'SUPER_ADMIN');
  const myQuotes = quoteRequests.filter(q => q.clientId === currentUser?.id || currentUser?.role === 'SUPER_ADMIN');
  const myReviews = reviews.filter(r => r.clientId === currentUser?.id || currentUser?.role === 'SUPER_ADMIN');
  const myFavPros = professionals.filter(p => favorites.includes(p.id));
  const myInvoices = invoices.filter(i => i.userId === currentUser?.id || currentUser?.role === 'SUPER_ADMIN');

  const navItems = [
    { id: 'overview', label: 'Vue d\'ensemble', icon: LayoutDashboard },
    { id: 'bookings', label: `Mes Réservations (${myBookings.length})`, icon: Calendar },
    { id: 'invoices', label: `Mes Factures & QR (${myInvoices.length})`, icon: QrCode },
    { id: 'quotes', label: `Mes Devis (${myQuotes.length})`, icon: FileText },
    { id: 'favorites', label: `Mes Favoris (${myFavPros.length})`, icon: Heart },
    { id: 'reviews', label: `Mes Avis (${myReviews.length})`, icon: Star },
    { id: 'profile', label: 'Mon Profil', icon: User },
    { id: 'settings', label: 'Paramètres du compte', icon: Settings },
  ];

  return (
    <div className="bg-slate-50 min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* User Greeting Header */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-xs mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-emerald-100 text-[#005C3E] flex items-center justify-center font-extrabold text-2xl overflow-hidden">
              {currentUser?.photoURL
                ? <img src={currentUser.photoURL} alt={`Photo de ${currentUser.displayName}`} className="w-full h-full object-cover" />
                : currentUser?.displayName?.charAt(0) || 'C'}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                  {currentUser?.displayName || 'Espace Client'}
                </h1>
                <span className="text-[11px] font-bold text-blue-700 bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-200">
                  Compte Client
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                {currentUser?.email} • {currentUser?.phoneNumber || '+237 Cameroun'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onOpenChat}
              className="px-4 py-2 bg-emerald-50 text-[#005C3E] hover:bg-emerald-100 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors"
            >
              <MessageSquare className="w-4 h-4" />
              Ouvrir la messagerie
            </button>
            <button
              onClick={() => setActiveView('explore')}
              className="px-4 py-2 bg-[#005C3E] text-white hover:bg-[#086F4B] rounded-xl text-xs font-bold transition-colors"
            >
              Chercher un professionnel
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar Nav */}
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
                  <ChevronRight className="w-3.5 h-3.5 opacity-60" />
                </button>
              );
            })}
          </div>

          {/* Main Dashboard Content */}
          <div className="lg:col-span-3 space-y-6">
            {/* 1. OVERVIEW */}
            {activeTab === 'overview' && (
              <div className="space-y-6">
                {/* Stats cards */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
                    <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Réservations</span>
                    <p className="text-2xl font-black text-slate-900 mt-1">{myBookings.length}</p>
                    <p className="text-[11px] text-emerald-600 font-semibold mt-1">
                      {myBookings.filter(b => b.status === 'ACCEPTED').length} confirmée(s)
                    </p>
                  </div>
                  <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
                    <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Devis demandés</span>
                    <p className="text-2xl font-black text-slate-900 mt-1">{myQuotes.length}</p>
                    <p className="text-[11px] text-amber-600 font-semibold mt-1">
                      {myQuotes.filter(q => q.status === 'ANSWERED').length} réponse(s) reçue(s)
                    </p>
                  </div>
                  <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
                    <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Favoris enregistrés</span>
                    <p className="text-2xl font-black text-slate-900 mt-1">{myFavPros.length}</p>
                    <p className="text-[11px] text-slate-500 font-semibold mt-1">Établissements suivis</p>
                  </div>
                </div>

                {/* Recent Bookings preview */}
                <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-extrabold text-sm text-slate-900">Réservations récentes</h3>
                    <button onClick={() => setActiveTab('bookings')} className="text-xs text-[#005C3E] font-bold hover:underline">
                      Tout voir →
                    </button>
                  </div>

                  {myBookings.length === 0 ? (
                    <p className="text-xs text-slate-400 italic py-4 text-center">Aucune réservation pour le moment.</p>
                  ) : (
                    <div className="space-y-3">
                      {myBookings.slice(0, 3).map((b) => (
                        <div key={b.id} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs">
                          <div>
                            <span className="font-bold text-slate-900">{b.serviceName}</span>
                            <p className="text-slate-500 text-[11px] mt-0.5">Date : {b.date} à {b.time}</p>
                          </div>
                          <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                            b.status === 'ACCEPTED' ? 'bg-emerald-100 text-emerald-800' :
                            b.status === 'PENDING' ? 'bg-amber-100 text-amber-800' : 'bg-slate-200 text-slate-700'
                          }`}>
                            {b.status === 'ACCEPTED' ? 'Acceptée' : b.status === 'PENDING' ? 'En attente' : b.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* 2. BOOKINGS TAB */}
            {activeTab === 'bookings' && (
              <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
                <h3 className="font-extrabold text-base text-slate-900">Historique de mes réservations</h3>
                {myBookings.length === 0 ? (
                  <p className="text-xs text-slate-400 italic py-6 text-center">Aucune réservation trouvée.</p>
                ) : (
                  <div className="space-y-3">
                    {myBookings.map((b) => {
                      const pro = professionals.find(p => p.id === b.professionalId);
                      return (
                        <div key={b.id} className="p-4 rounded-2xl border border-slate-200 bg-white hover:border-slate-300 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-sm text-slate-900">{b.serviceName}</span>
                              <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                                b.status === 'ACCEPTED' ? 'bg-emerald-100 text-[#005C3E]' :
                                b.status === 'PENDING' ? 'bg-amber-100 text-amber-800' : 'bg-red-100 text-red-800'
                              }`}>
                                {b.status === 'ACCEPTED' ? 'Confirmée' : b.status === 'PENDING' ? 'En attente pro' : b.status}
                              </span>
                            </div>
                            <p className="text-xs text-slate-600 mt-1">
                              Établissement : <strong>{pro?.name || 'Professionnel PAGE_237'}</strong> ({pro?.city})
                            </p>
                            <p className="text-[11px] text-slate-400 mt-0.5">
                              Rendez-vous prévu le : <strong>{b.date} à {b.time}</strong>
                            </p>
                            {b.notes && <p className="text-[11px] text-slate-500 italic mt-1">Notes : « {b.notes} »</p>}
                          </div>

                          {b.status === 'PENDING' && (
                            <button
                              onClick={() => updateBookingStatus(b.id, 'CANCELLED')}
                              className="px-3 py-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 text-xs font-bold transition-colors self-start sm:self-auto"
                            >
                              Annuler le RDV
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* 2. INVOICES & QR CODES TAB */}
            {activeTab === 'invoices' && (
              <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-4">
                  <div>
                    <h3 className="font-extrabold text-base text-slate-900 flex items-center gap-2">
                      <QrCode className="w-5 h-5 text-[#005C3E]" />
                      Mes Factures & QR Codes de Réservation ({myInvoices.length})
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Présentez votre QR code sur place au vendeur pour valider votre consommation unique
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 px-3 py-1 bg-emerald-50 text-[#005C3E] rounded-full text-[11px] font-bold border border-emerald-200 w-fit">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    Anti-double consommation activé
                  </div>
                </div>

                {/* Information banner */}
                <div className="bg-amber-50/80 rounded-2xl p-4 border border-amber-200/80 text-xs text-amber-900 flex items-start gap-3">
                  <Sparkles className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <p className="font-bold">Comment utiliser votre QR Code en présentiel ?</p>
                    <p className="text-[11px] text-amber-800 leading-relaxed">
                      Lorsque vous arrivez dans l'établissement du professionnel, ouvrez votre facture et affichez le <strong>QR Code</strong> sur votre écran. Le professionnel scannera ce code pour certifier votre prestation. Chaque QR code est à <strong>usage unique</strong> pour vous garantir un paiement sécurisé sans risque de double facturation.
                    </p>
                  </div>
                </div>

                {myInvoices.length === 0 ? (
                  <div className="text-center py-10 space-y-2">
                    <QrCode className="w-10 h-10 mx-auto text-slate-300" />
                    <p className="text-xs font-semibold text-slate-600">Aucune facture émise pour le moment.</p>
                    <p className="text-[11px] text-slate-400">
                      Vos factures et QR codes apparaîtront automatiquement dès que vous réservez un service.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {myInvoices.map((inv) => {
                      const isCons = inv.consumedStatus === 'CONSOMME';
                      return (
                        <div
                          key={inv.id}
                          className="p-4 rounded-2xl border border-slate-200 bg-white hover:border-[#005C3E] transition-all flex flex-col justify-between space-y-3 shadow-xs"
                        >
                          <div>
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <span className="font-mono text-[10px] text-slate-400 font-bold">
                                  {inv.invoiceNumber}
                                </span>
                                <h4 className="font-bold text-xs text-slate-900 mt-0.5">
                                  {inv.serviceName || inv.description}
                                </h4>
                              </div>

                              {/* Status Badge */}
                              {isCons ? (
                                <span className="text-[10px] font-extrabold px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 border border-slate-200 shrink-0">
                                  Consommé sur place
                                </span>
                              ) : (
                                <span className="text-[10px] font-extrabold px-2.5 py-1 rounded-full bg-emerald-100 text-[#005C3E] border border-emerald-200 shrink-0 flex items-center gap-1 animate-pulse">
                                  <CheckCircle2 className="w-3 h-3" />
                                  Non consommé
                                </span>
                              )}
                            </div>

                            <p className="text-[11px] text-[#005C3E] font-semibold mt-1">
                              Prestataire : {inv.professionalName || 'Professionnel PAGE_237'}
                            </p>

                            {inv.bookingDate && (
                              <p className="text-[11px] text-slate-500 mt-0.5 flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                Prévu le {inv.bookingDate} à {inv.bookingTime || 'Heure convenue'}
                              </p>
                            )}
                          </div>

                          <div className="border-t border-slate-100 pt-3 flex items-center justify-between">
                            <div>
                              <span className="text-[10px] text-slate-400 block">Montant réglé :</span>
                              <span className="font-extrabold text-sm text-slate-900">
                                {inv.amount.toLocaleString('fr-FR')} {inv.currency}
                              </span>
                            </div>

                            <button
                              onClick={() => setSelectedInvoiceForQr(inv)}
                              className="px-3 py-1.5 bg-[#005C3E] hover:bg-[#086F4B] text-white text-xs font-bold rounded-xl flex items-center gap-1.5 transition-colors shadow-xs"
                            >
                              <QrCode className="w-3.5 h-3.5" />
                              Afficher QR Code
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
            {activeTab === 'quotes' && (
              <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
                <h3 className="font-extrabold text-base text-slate-900">Mes demandes de devis chiffrés</h3>
                {myQuotes.length === 0 ? (
                  <p className="text-xs text-slate-400 italic py-6 text-center">Aucune demande de devis en cours.</p>
                ) : (
                  <div className="space-y-4">
                    {myQuotes.map((q) => {
                      const pro = professionals.find(p => p.id === q.professionalId);
                      return (
                        <div key={q.id} className="p-4 rounded-2xl border border-slate-200 bg-white space-y-2">
                          <div className="flex items-center justify-between">
                            <h4 className="font-bold text-sm text-slate-900">{q.serviceTitle}</h4>
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                              q.status === 'ANSWERED' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                            }`}>
                              {q.status === 'ANSWERED' ? 'Réponse reçue' : 'En attente de réponse'}
                            </span>
                          </div>
                          <p className="text-xs text-slate-500">Destinataire : <strong>{pro?.name}</strong> ({pro?.city})</p>
                          <p className="text-xs text-slate-700 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                            {q.description}
                          </p>
                          {q.replyNotes && (
                            <div className="p-3 bg-emerald-50/70 border border-emerald-200 rounded-xl text-xs text-emerald-950">
                              <span className="font-bold text-[#005C3E]">Réponse du professionnel :</span>
                              <p className="mt-1">{q.replyNotes}</p>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* 4. FAVORITES TAB */}
            {activeTab === 'favorites' && (
              <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
                <h3 className="font-extrabold text-base text-slate-900">Mes professionnels favoris</h3>
                {myFavPros.length === 0 ? (
                  <p className="text-xs text-slate-400 italic py-6 text-center">Aucun favori enregistré.</p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {myFavPros.map(p => (
                      <div 
                        key={p.id}
                        onClick={() => {
                          setSelectedProId(p.id);
                          setActiveView('pro-detail');
                        }}
                        className="p-4 rounded-xl border border-slate-200 hover:border-[#005C3E] cursor-pointer transition-all flex items-center gap-3"
                      >
                        <img src={p.logoUrl || p.coverUrl} alt={p.name} className="w-12 h-12 rounded-lg object-cover" />
                        <div>
                          <h4 className="font-bold text-xs text-slate-900">{p.name}</h4>
                          <p className="text-[11px] text-slate-500">{p.category} • {p.city}</p>
                          <p className="text-[10px] text-amber-500 font-bold mt-0.5">★ {p.rating} / 5</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* 5. PROFILE TAB */}
            {activeTab === 'profile' && (
              <div className="space-y-6">
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                  <ProfileMediaEditor />
                </div>
                <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
                  <h3 className="font-extrabold text-base text-slate-900">Informations du compte</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <label className="text-slate-400 font-bold">Nom complet</label>
                    <input 
                      type="text" 
                      value={currentUser?.displayName || ''} 
                      readOnly 
                      className="w-full mt-1 p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="text-slate-400 font-bold">E-mail</label>
                    <input 
                      type="text" 
                      value={currentUser?.email || ''} 
                      readOnly 
                      className="w-full mt-1 p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="text-slate-400 font-bold">Numéro de téléphone (+237)</label>
                    <input 
                      type="text" 
                      value={currentUser?.phoneNumber || ''} 
                      readOnly 
                      className="w-full mt-1 p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="text-slate-400 font-bold">Statut du compte</label>
                    <p className="mt-2 text-emerald-700 font-bold flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4" /> Client actif vérifié
                    </p>
                  </div>
                  </div>
                </div>
              </div>
            )}

            {/* 6. SETTINGS TAB */}
            {activeTab === 'settings' && (
              <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4 text-xs text-slate-600">
                <h3 className="font-extrabold text-base text-slate-900">Paramètres et confidentialité</h3>
                <p>Vos données sont protégées selon les normes de cybersécurité en vigueur au Cameroun.</p>
                <div className="pt-2">
                  <button 
                    onClick={() => alert('Vos préférences de notifications ont été sauvegardées.')}
                    className="px-4 py-2 bg-[#005C3E] text-white font-bold rounded-xl"
                  >
                    Enregistrer les préférences
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* QR Code Modal for Client */}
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
