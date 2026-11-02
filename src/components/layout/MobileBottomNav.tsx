import React from 'react';
import { useApp } from '../../context/AppContext';
import { 
  Home, Grid, Plus, MessageSquare, 
  User as UserIcon, ShieldCheck, LayoutDashboard 
} from 'lucide-react';

interface MobileBottomNavProps {
  onOpenMessages: () => void;
  onOpenAuth: () => void;
  onOpenPublish?: () => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({ 
  onOpenMessages,
  onOpenAuth,
  onOpenPublish
}) => {
  const { 
    activeView, 
    setActiveView, 
    currentUser, 
    unreadMessagesCount,
    unreadBroadcastsCount,
    setIsRegisterEnterpriseModalOpen
  } = useApp();

  const getDashboardView = () => {
    if (!currentUser || currentUser.role === 'VISITOR') return 'home';
    if (currentUser.role === 'SUPER_ADMIN') return 'superadmin-dashboard';
    if (currentUser.role === 'ADMIN' || currentUser.role === 'PROFESSIONAL') return 'pro-dashboard';
    if (currentUser.role === 'MODERATOR') return 'moderator-dashboard';
    return 'client-dashboard';
  };

  const isProfileActive = [
    'client-dashboard', 
    'pro-dashboard', 
    'moderator-dashboard', 
    'superadmin-dashboard'
  ].includes(activeView);

  const handlePublishClick = () => {
    if (!currentUser || currentUser.role === 'VISITOR') {
      onOpenAuth();
      return;
    }
    if (onOpenPublish) {
      onOpenPublish();
    } else {
      setIsRegisterEnterpriseModalOpen(true);
    }
  };

  return (
    <nav 
      aria-label="Navigation mobile Alibaba style"
      className="fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-xl border-t border-slate-200/90 md:hidden shadow-[0_-4px_25px_rgba(0,0,0,0.08)] px-2 pt-1 pb-2 safe-area-pb"
    >
      <div className="grid grid-cols-5 items-center justify-between text-center">
        {/* 1. [Accueil] */}
        <button
          type="button"
          onClick={() => setActiveView('home')}
          className={`min-h-[48px] flex flex-col items-center justify-center py-1 px-1 rounded-xl transition-all cursor-pointer ${
            activeView === 'home'
              ? 'text-[#005C3E] font-black'
              : 'text-slate-500 hover:text-slate-800'
          }`}
          title="Accueil"
        >
          <div className="relative">
            <Home className={`w-5 h-5 ${activeView === 'home' ? 'stroke-[2.5]' : ''}`} />
            {activeView === 'home' && (
              <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-[#005C3E]" />
            )}
          </div>
          <span className="text-[11px] mt-0.5 tracking-tight font-medium">Accueil</span>
        </button>

        {/* 2. [Catégories] */}
        <button
          type="button"
          onClick={() => setActiveView('categories')}
          className={`min-h-[48px] flex flex-col items-center justify-center py-1 px-1 rounded-xl transition-all cursor-pointer ${
            activeView === 'categories'
              ? 'text-[#005C3E] font-black'
              : 'text-slate-500 hover:text-slate-800'
          }`}
          title="Catégories"
        >
          <div className="relative">
            <Grid className={`w-5 h-5 ${activeView === 'categories' ? 'stroke-[2.5] text-[#005C3E]' : ''}`} />
            {activeView === 'categories' && (
              <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-[#005C3E]" />
            )}
          </div>
          <span className="text-[11px] mt-0.5 tracking-tight font-medium">Catégories</span>
        </button>

        {/* 3. [Publier] (Elevated center button Alibaba / Super App style) */}
        <div className="flex justify-center items-center -mt-5">
          <button
            type="button"
            onClick={handlePublishClick}
            className="w-13 h-13 rounded-full bg-gradient-to-tr from-[#005C3E] to-[#047851] text-white flex flex-col items-center justify-center shadow-[0_6px_20px_rgba(0,92,62,0.38)] border-3 border-white hover:scale-105 active:scale-95 transition-all cursor-pointer"
            title="Publier une offre ou inscrire mon entreprise"
          >
            <Plus className="w-6 h-6 stroke-[3]" />
          </button>
        </div>

        {/* 4. [Messages] */}
        <button
          type="button"
          onClick={onOpenMessages}
          className="min-h-[48px] flex flex-col items-center justify-center py-1 px-1 rounded-xl transition-all text-slate-500 hover:text-slate-800 cursor-pointer relative"
          title="Messagerie"
        >
          <div className="relative">
            <MessageSquare className="w-5 h-5" />
            {unreadMessagesCount > 0 && (
              <span className="absolute -top-1 -right-2 bg-rose-600 text-white font-black text-[9px] min-w-4 h-4 px-1 rounded-full flex items-center justify-center shadow-xs animate-bounce">
                {unreadMessagesCount}
              </span>
            )}
          </div>
          <span className="text-[11px] mt-0.5 tracking-tight font-medium">Messages</span>
        </button>

        {/* 5. [Profil] */}
        <button
          type="button"
          onClick={() => {
            if (!currentUser || currentUser.role === 'VISITOR') {
              onOpenAuth();
            } else {
              setActiveView(getDashboardView());
            }
          }}
          className={`min-h-[48px] flex flex-col items-center justify-center py-1 px-1 rounded-xl transition-all cursor-pointer ${
            isProfileActive
              ? 'text-[#005C3E] font-black'
              : 'text-slate-500 hover:text-slate-800'
          }`}
          title="Mon Profil"
        >
          <div className="relative">
            {currentUser?.role === 'SUPER_ADMIN' ? (
              <ShieldCheck className={`w-5 h-5 text-amber-600 ${isProfileActive ? 'stroke-[2.5]' : ''}`} />
            ) : (currentUser?.role === 'ADMIN' || currentUser?.role === 'PROFESSIONAL') ? (
              <LayoutDashboard className={`w-5 h-5 text-[#005C3E] ${isProfileActive ? 'stroke-[2.5]' : ''}`} />
            ) : (
              <UserIcon className={`w-5 h-5 ${isProfileActive ? 'stroke-[2.5]' : ''}`} />
            )}
            {unreadBroadcastsCount > 0 && (
              <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-amber-500" />
            )}
          </div>
          <span className="text-[11px] mt-0.5 tracking-tight font-medium">
            {currentUser?.role === 'SUPER_ADMIN'
              ? 'Super Admin'
              : (currentUser?.role === 'ADMIN' || currentUser?.role === 'PROFESSIONAL')
              ? 'Admin'
              : currentUser?.role === 'CLIENT'
              ? 'Client'
              : 'Profil'}
          </span>
        </button>
      </div>
    </nav>
  );
};
