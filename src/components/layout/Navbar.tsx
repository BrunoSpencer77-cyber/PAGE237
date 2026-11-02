import React, { useState } from 'react';
import { useApp, DEMO_USERS } from '../../context/AppContext';
import { Logo } from '../common/Logo';
import { UserRole } from '../../types';
import { 
  Search, ShieldCheck, User as UserIcon, Bell, Menu, X, 
  ChevronDown, Building2, LayoutDashboard, LogOut, CheckCircle2,
  Sparkles, MessageSquare, Briefcase, MapPin, QrCode, Check
} from 'lucide-react';

interface NavbarProps {
  onOpenAuth: () => void;
  onOpenMessages: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenAuth, onOpenMessages }) => {
  const { 
    currentUser, switchRole, activeView, setActiveView, 
    bookings, quoteRequests, reports, unreadMessagesCount,
    broadcasts, markBroadcastAsRead, markAllBroadcastsAsRead, unreadBroadcastsCount,
    professionals
  } = useApp();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [roleMenuOpen, setRoleMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [broadcastMenuOpen, setBroadcastMenuOpen] = useState(false);

  const pendingBookingsCount = bookings.filter(b => b.status === 'PENDING').length;
  const pendingReportsCount = reports.filter(r => r.status === 'PENDING').length;
  const unreadAlerts = pendingBookingsCount + pendingReportsCount;

  const navigateTo = (view: string) => {
    setActiveView(view);
    setMobileMenuOpen(false);
    setUserMenuOpen(false);
  };

  const getDashboardViewForRole = (role?: UserRole) => {
    switch (role) {
      case 'SUPER_ADMIN':
      case 'ADMIN':
        return 'superadmin-dashboard';
      case 'MODERATOR':
        return 'moderator-dashboard';
      case 'PROFESSIONAL':
        return 'pro-dashboard';
      case 'CLIENT':
        return 'client-dashboard';
      default:
        return 'client-dashboard';
    }
  };

  const roleLabels: Record<UserRole, { label: string; badgeColor: string }> = {
    VISITOR: { label: 'Visiteur Public', badgeColor: 'bg-slate-100 text-slate-700' },
    CLIENT: { label: 'Client (Particulier)', badgeColor: 'bg-blue-100 text-blue-800' },
    PROFESSIONAL: { label: 'Professionnel (Pro)', badgeColor: 'bg-[#005C3E]/10 text-[#005C3E]' },
    MODERATOR: { label: 'Modérateur', badgeColor: 'bg-amber-100 text-amber-800' },
    ADMIN: { label: 'Administrateur', badgeColor: 'bg-purple-100 text-purple-800' },
    SUPER_ADMIN: { label: 'Super Admin (+237)', badgeColor: 'bg-[#E5A910]/20 text-[#B45309] font-bold' },
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200">
      {/* Top Banner: Country indicator & Fast Role Testing Switcher */}
      <div className="bg-[#03442E] text-slate-200 text-xs px-4 py-1.5 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 font-medium text-emerald-300">
            <span className="w-2 h-2 rounded-full bg-[#E5A910] animate-pulse"></span>
            Cameroun (+237) — Répertoire Officiel des Entreprises Locales
          </span>
        </div>

        {/* Role Actif: simple non-clickable span (no dropdown) */}
        <span 
          className="inline-flex items-center gap-1.5 bg-black/30 px-3 py-1 rounded-full text-white border border-[#E5A910]/40 text-xs font-bold cursor-default select-none shadow-xs"
          title="Rôle Actif actuel sur la plateforme"
        >
          <span className="text-emerald-200 text-[11px] font-normal">Rôle Actif:</span>
          <span className="font-extrabold text-[#E5A910]">
            {!currentUser 
              ? 'Visiteur' 
              : currentUser.email === 'brunospencer77@gmail.com' 
              ? 'Super Admin' 
              : (professionals.some(p => p.userId === currentUser.id) || currentUser.role === 'ADMIN' || currentUser.role === 'PROFESSIONAL')
              ? 'Administrateur'
              : 'Client'}
          </span>
        </span>
      </div>

      {/* Main Navbar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
        {/* Left Side: Brand Logo and Navigation with clear, spacious separation */}
        <div className="flex items-center">
          <div onClick={() => navigateTo('home')} className="cursor-pointer mr-10 lg:mr-16 shrink-0 transition-transform hover:scale-102">
            <Logo size="md" />
          </div>

          {/* Subtle vertical divider between logo and navigation */}
          <div className="hidden md:block h-7 w-px bg-slate-200/90 mr-10 lg:mr-12" />

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-700">
            <button 
              onClick={() => navigateTo('home')}
              className={`hover:text-[#005C3E] transition-colors ${activeView === 'home' ? 'text-[#005C3E] font-bold border-b-2 border-[#005C3E] pb-1' : ''}`}
            >
              Accueil
            </button>
          <button 
            onClick={() => navigateTo('explore')}
            className={`hover:text-[#005C3E] transition-colors ${activeView === 'explore' ? 'text-[#005C3E] font-bold border-b-2 border-[#005C3E] pb-1' : ''}`}
          >
            Explorer les professionnels
          </button>
          <button 
            onClick={() => navigateTo('categories')}
            className={`hover:text-[#005C3E] transition-colors ${activeView === 'categories' ? 'text-[#005C3E] font-bold border-b-2 border-[#005C3E] pb-1' : ''}`}
          >
            Catégories
          </button>
          <button 
            onClick={() => navigateTo('how-it-works')}
            className={`hover:text-[#005C3E] transition-colors ${activeView === 'how-it-works' ? 'text-[#005C3E] font-bold border-b-2 border-[#005C3E] pb-1' : ''}`}
          >
            Comment ça marche
          </button>
          <button 
            onClick={() => navigateTo('map')}
            className={`hover:text-[#005C3E] transition-colors flex items-center gap-1.5 ${activeView === 'map' ? 'text-[#005C3E] font-bold border-b-2 border-[#005C3E] pb-1' : ''}`}
          >
            <MapPin className="w-4 h-4 text-[#005C3E]" />
            Carte Interactive
          </button>
        </nav>
      </div>

      {/* Right CTA & Account controls */}
        <div className="hidden md:flex items-center gap-3">
          {/* Broadcast Announcements Bell with Dynamic Decrementing Unread Counter */}
          <div className="relative">
            <button 
              onClick={() => setBroadcastMenuOpen(!broadcastMenuOpen)}
              className="p-2 text-slate-600 hover:text-[#005C3E] hover:bg-slate-100 rounded-xl transition-colors relative"
              title="Diffusions & Annonces Générales Super Admin"
            >
              <Bell className="w-5 h-5" />
              {unreadBroadcastsCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-[#E5A910] text-slate-950 rounded-full text-[10px] font-black flex items-center justify-center shadow-md animate-pulse">
                  {unreadBroadcastsCount}
                </span>
              )}
            </button>

            {broadcastMenuOpen && (
              <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-2xl shadow-2xl border border-slate-200 py-3 z-50 text-slate-800 animate-fadeIn">
                <div className="px-4 pb-2.5 border-b border-slate-100 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Bell className="w-4 h-4 text-[#005C3E]" />
                    <span className="text-xs font-black text-slate-900 uppercase tracking-wide">
                      Annonces Générales
                    </span>
                    {unreadBroadcastsCount > 0 && (
                      <span className="bg-[#E5A910] text-slate-950 text-[10px] font-black px-1.5 py-0.2 rounded-full">
                        {unreadBroadcastsCount} non lue{unreadBroadcastsCount > 1 ? 's' : ''}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    {unreadBroadcastsCount > 0 && (
                      <button
                        onClick={() => markAllBroadcastsAsRead()}
                        className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-emerald-50 hover:bg-[#005C3E] text-[#005C3E] hover:text-white text-[10px] font-extrabold border border-emerald-200 transition-all cursor-pointer shadow-2xs"
                        title="Marquer toutes les annonces comme lues"
                      >
                        <Check className="w-3 h-3" />
                        <span>Tout marquer lu</span>
                      </button>
                    )}
                    <span className="text-[10px] bg-emerald-100 text-[#005C3E] px-2 py-0.5 rounded-full font-bold">
                      Super Admin
                    </span>
                  </div>
                </div>

                <div className="max-h-80 overflow-y-auto divide-y divide-slate-100 px-2 pt-1">
                  {broadcasts.length === 0 ? (
                    <div className="p-4 text-center text-xs text-slate-400 italic">
                      Aucune annonce générale pour le moment.
                    </div>
                  ) : (
                    broadcasts.map((b) => {
                      const readerId = currentUser?.id || 'visitor';
                      const isRead = (b.readBy || []).includes(readerId);

                      return (
                        <div 
                          key={b.id} 
                          onClick={() => markBroadcastAsRead(b.id)}
                          className={`p-3 rounded-xl transition-colors space-y-1 text-xs cursor-pointer ${
                            isRead ? 'bg-white hover:bg-slate-50 opacity-80' : 'bg-emerald-50/40 hover:bg-emerald-50 border-l-2 border-[#005C3E]'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-1.5">
                              {!isRead && (
                                <span className="w-2 h-2 rounded-full bg-[#005C3E] shrink-0" title="Non lu"></span>
                              )}
                              <span className={`px-2 py-0.5 rounded text-[9px] font-black ${
                                b.type === 'IMPORTANT' ? 'bg-red-100 text-red-700' :
                                b.type === 'URGENT' ? 'bg-orange-100 text-orange-800' :
                                b.type === 'PROMO' ? 'bg-amber-100 text-amber-800' : 'bg-blue-100 text-blue-700'
                              }`}>
                                {b.type}
                              </span>
                            </div>
                            <span className="text-[10px] text-slate-400">
                              {new Date(b.createdAt).toLocaleDateString('fr-FR')}
                            </span>
                          </div>
                          <h4 className={`text-xs mt-1 ${isRead ? 'font-bold text-slate-800' : 'font-extrabold text-slate-900'}`}>
                            {b.title}
                          </h4>
                          <p className="text-[11px] text-slate-600 leading-snug line-clamp-3">{b.content}</p>
                          <div className="flex items-center justify-between pt-0.5 text-[10px]">
                            <span className="text-[#005C3E] font-bold">Par {b.senderName}</span>
                            {!isRead && <span className="text-emerald-700 font-semibold italic">Cliquez pour marquer lu</span>}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                {currentUser?.role === 'SUPER_ADMIN' && (
                  <div className="px-3 pt-2 border-t border-slate-100 mt-1">
                    <button
                      onClick={() => {
                        setBroadcastMenuOpen(false);
                        navigateTo('superadmin-dashboard');
                      }}
                      className="w-full py-1.5 bg-[#005C3E]/10 hover:bg-[#005C3E]/20 text-[#005C3E] text-xs font-bold rounded-lg transition-colors text-center block"
                    >
                      Diffuser un nouveau message (Section 22) →
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Messaging button with real-time unread badge */}
          <button 
            onClick={onOpenMessages}
            className="p-2 text-slate-600 hover:text-[#005C3E] hover:bg-slate-100 rounded-xl transition-colors relative"
            title="Messagerie privée WhatsApp-style"
          >
            <MessageSquare className="w-5 h-5" />
            {unreadMessagesCount > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-emerald-600 text-white rounded-full text-[10px] font-extrabold flex items-center justify-center shadow-md animate-bounce">
                {unreadMessagesCount}
              </span>
            )}
          </button>

          {/* Business Registration CTA */}
          <button
            onClick={() => {
              if (!currentUser || currentUser.role === 'VISITOR') {
                onOpenAuth();
                return;
              }
              navigateTo('devenir-vendeur');
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-bold border border-[#005C3E] text-[#005C3E] hover:bg-[#005C3E] hover:text-white transition-all shadow-xs cursor-pointer"
          >
            <Building2 className="w-4 h-4" />
            Inscrire mon entreprise
          </button>

          {currentUser ? (
            /* Connected User Profile Menu */
            <div className="relative">
              <button 
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                className="flex items-center gap-2.5 p-1.5 rounded-lg hover:bg-slate-100 border border-slate-200 transition-colors"
              >
                <div className="w-8 h-8 rounded-full bg-[#005C3E] text-white flex items-center justify-center font-bold text-xs uppercase overflow-hidden">
                  {currentUser.photoURL ? (
                    <img src={currentUser.photoURL} alt={currentUser.displayName} className="w-full h-full object-cover" />
                  ) : (
                    currentUser.displayName.charAt(0)
                  )}
                </div>
                <div className="text-left text-xs">
                  <p className="font-semibold text-slate-900 leading-tight truncate max-w-[120px]">{currentUser.displayName}</p>
                  <p className="text-[10px] text-emerald-700 font-medium">{roleLabels[currentUser.role].label}</p>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              </button>

              {userMenuOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-xl border border-slate-200 py-1.5 z-50 text-slate-800">
                  <div className="px-4 py-2 border-b border-slate-100">
                    <p className="text-xs font-semibold text-slate-900">{currentUser.displayName}</p>
                    <p className="text-[11px] text-slate-500 truncate">{currentUser.email}</p>
                  </div>

                  <button
                    onClick={() => navigateTo(getDashboardViewForRole(currentUser.role))}
                    className="w-full text-left px-4 py-2.5 text-xs text-slate-700 hover:bg-emerald-50 hover:text-[#005C3E] flex items-center gap-2"
                  >
                    <LayoutDashboard className="w-4 h-4 text-[#005C3E]" />
                    Mon Tableau de Bord
                  </button>

                  {currentUser.role === 'SUPER_ADMIN' && (
                    <button
                      onClick={() => navigateTo('superadmin-dashboard')}
                      className="w-full text-left px-4 py-2 text-xs text-[#B45309] bg-amber-50/50 hover:bg-amber-100/70 flex items-center gap-2 font-medium"
                    >
                      <Sparkles className="w-4 h-4 text-[#E5A910]" />
                      Espace Super Admin (25 sections)
                    </button>
                  )}

                  <button
                    onClick={() => {
                      switchRole('VISITOR');
                      setUserMenuOpen(false);
                    }}
                    className="w-full text-left px-4 py-2 text-xs text-red-600 hover:bg-red-50 flex items-center gap-2 border-t border-slate-100"
                  >
                    <LogOut className="w-4 h-4" />
                    Se déconnecter
                  </button>
                </div>
              )}
            </div>
          ) : (
            /* Visitor login button */
            <button
              onClick={onOpenAuth}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold bg-[#005C3E] text-white hover:bg-[#086F4B] shadow-sm transition-colors"
            >
              <UserIcon className="w-4 h-4" />
              Se connecter
            </button>
          )}
        </div>

        {/* Mobile menu button */}
        <div className="flex md:hidden items-center gap-2">
          <button 
            onClick={onOpenMessages}
            className="p-2 text-slate-700 hover:bg-slate-100 rounded-lg"
          >
            <MessageSquare className="w-5 h-5" />
          </button>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 text-slate-700 hover:bg-slate-100 rounded-lg"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 pt-3 pb-6 space-y-3">
          <div className="grid grid-cols-2 gap-2 pb-3 border-b border-slate-100">
            <button
              onClick={() => navigateTo('home')}
              className={`p-2.5 rounded-lg text-left text-sm font-medium ${activeView === 'home' ? 'bg-[#005C3E]/10 text-[#005C3E] font-bold' : 'text-slate-700'}`}
            >
              Accueil
            </button>
            <button
              onClick={() => navigateTo('explore')}
              className={`p-2.5 rounded-lg text-left text-sm font-medium ${activeView === 'explore' ? 'bg-[#005C3E]/10 text-[#005C3E] font-bold' : 'text-slate-700'}`}
            >
              Explorer les pros
            </button>
            <button
              onClick={() => navigateTo('categories')}
              className={`p-2.5 rounded-lg text-left text-sm font-medium ${activeView === 'categories' ? 'bg-[#005C3E]/10 text-[#005C3E] font-bold' : 'text-slate-700'}`}
            >
              Catégories
            </button>
            <button
              onClick={() => navigateTo('how-it-works')}
              className={`p-2.5 rounded-lg text-left text-sm font-medium ${activeView === 'how-it-works' ? 'bg-[#005C3E]/10 text-[#005C3E] font-bold' : 'text-slate-700'}`}
            >
              Comment ça marche
            </button>
            <button
              onClick={() => navigateTo('map')}
              className={`p-2.5 rounded-lg text-left text-sm font-medium ${activeView === 'map' ? 'bg-[#005C3E]/10 text-[#005C3E] font-bold' : 'text-slate-700'}`}
            >
              📍 Carte Interactive
            </button>
          </div>

          {currentUser ? (
            <div className="space-y-2">
              <button
                onClick={() => navigateTo(getDashboardViewForRole(currentUser.role))}
                className="w-full flex items-center justify-between p-3 rounded-lg bg-emerald-50 text-[#005C3E] font-semibold text-sm"
              >
                <span className="flex items-center gap-2">
                  <LayoutDashboard className="w-4 h-4" />
                  Mon Tableau de Bord ({roleLabels[currentUser.role].label})
                </span>
                <ChevronDown className="w-4 h-4 -rotate-90" />
              </button>
              <button
                onClick={() => {
                  switchRole('VISITOR');
                  setMobileMenuOpen(false);
                }}
                className="w-full text-center text-xs text-red-600 font-medium py-2"
              >
                Déconnexion
              </button>
            </div>
          ) : (
            <div className="space-y-2 pt-2">
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenAuth();
                }}
                className="w-full py-2.5 rounded-lg text-sm font-bold bg-[#005C3E] text-white text-center"
              >
                Se connecter / S'inscrire
              </button>
              <button
                onClick={() => {
                  switchRole('PROFESSIONAL');
                  navigateTo('pro-dashboard');
                }}
                className="w-full py-2.5 rounded-lg text-sm font-medium border border-[#005C3E] text-[#005C3E] text-center"
              >
                Inscrire mon entreprise camerounaise
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  );
};
