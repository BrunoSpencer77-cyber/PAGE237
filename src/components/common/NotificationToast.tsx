import React, { useEffect, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { MessageSquare, X, ArrowRight, ShieldCheck, Bell } from 'lucide-react';

export const NotificationToast: React.FC = () => {
  const { activeNotification, dismissNotification, setIsChatDrawerOpen, markConversationAsRead } = useApp();
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    if (activeNotification) {
      // Auto-dismiss small toast after 10s if user didn't open the modal
      const timer = setTimeout(() => {
        if (!isModalOpen) {
          dismissNotification();
        }
      }, 10000);
      return () => clearTimeout(timer);
    }
  }, [activeNotification, isModalOpen, dismissNotification]);

  if (!activeNotification) return null;

  const handleOpenDetailedModal = () => {
    setIsModalOpen(true);
  };

  const handleGoToChat = () => {
    if (activeNotification.conversationId) {
      markConversationAsRead(activeNotification.conversationId);
    }
    setIsModalOpen(false);
    dismissNotification();
    setIsChatDrawerOpen(true);
  };

  const handleDismiss = () => {
    if (activeNotification.conversationId) {
      markConversationAsRead(activeNotification.conversationId);
    }
    setIsModalOpen(false);
    dismissNotification();
  };

  return (
    <>
      {/* 1. Small Floating Toast on Top-Right */}
      {!isModalOpen && (
        <div className="fixed top-20 right-4 z-70 max-w-sm w-[90%] sm:w-full animate-in slide-in-from-top-4 duration-300">
          <div 
            onClick={handleOpenDetailedModal}
            className="bg-white/95 backdrop-blur-md rounded-2xl p-4 shadow-2xl border-2 border-[#005C3E] flex items-start gap-3 relative cursor-pointer hover:bg-slate-50 transition-all"
          >
            <div className="w-10 h-10 rounded-full bg-emerald-100 text-[#005C3E] flex items-center justify-center shrink-0 shadow-inner font-bold text-sm">
              <MessageSquare className="w-5 h-5" />
            </div>

            <div className="flex-1 min-w-0 pr-6">
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping inline-block" />
                <h4 className="text-xs font-extrabold text-slate-900 truncate">
                  {activeNotification.title}
                </h4>
              </div>
              <p className="text-xs text-slate-600 mt-1 line-clamp-2 leading-relaxed">
                {activeNotification.message}
              </p>

              <span className="mt-2 text-[11px] font-bold text-[#005C3E] flex items-center gap-1">
                Cliquer pour ouvrir le message
                <ArrowRight className="w-3 h-3" />
              </span>
            </div>

            <button
              onClick={(e) => {
                e.stopPropagation();
                handleDismiss();
              }}
              className="absolute top-3 right-3 p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
              title="Fermer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* 2. Expanded Modal on PC/Tablet: Centered with backdrop blur & dimmed background */}
      {/* On Mobile Phone: Ergonomic Bottom Sheet sliding from bottom with drag handle */}
      {isModalOpen && (
        <div 
          className="fixed inset-0 z-80 flex md:items-center md:justify-center items-end"
          style={{
            backgroundColor: 'rgba(0, 0, 0, 0.6)',
            backdropFilter: 'blur(8px)',
            WebkitBackdropFilter: 'blur(8px)'
          }}
          onClick={handleDismiss}
        >
          {/* Mobile Bottom-Sheet (md:hidden) / Desktop Centered Modal (hidden md:block) */}
          <div 
            onClick={(e) => e.stopPropagation()}
            className="w-full md:max-w-lg bg-white rounded-t-3xl md:rounded-3xl shadow-2xl border border-slate-200 overflow-hidden animate-in md:zoom-in-95 slide-in-from-bottom duration-300"
          >
            {/* Mobile Drag Handle */}
            <div className="md:hidden pt-3 pb-1">
              <div className="w-12 h-1.5 bg-slate-300 rounded-full mx-auto" />
            </div>

            {/* Modal Header */}
            <div className="p-5 bg-gradient-to-r from-[#005C3E] to-[#086F4B] text-white flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center font-bold text-white shadow-inner">
                  <Bell className="w-5 h-5 text-[#E5A910]" />
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] font-black uppercase tracking-wider bg-[#E5A910] text-slate-950 px-2 py-0.5 rounded-full">
                      Notification Officielle (+237)
                    </span>
                  </div>
                  <h3 className="font-extrabold text-base text-white mt-0.5">
                    {activeNotification.title}
                  </h3>
                </div>
              </div>

              <button
                onClick={handleDismiss}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors"
                title="Fermer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6 space-y-4">
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 text-sm text-slate-800 leading-relaxed font-medium">
                {activeNotification.message}
              </div>

              <div className="flex items-center gap-2 text-xs text-slate-500">
                <ShieldCheck className="w-4 h-4 text-[#005C3E]" />
                <span>Message authentifié par l'administration PAGE_237</span>
              </div>

              {/* Action Buttons */}
              <div className="pt-2 flex flex-col sm:flex-row gap-3">
                <button
                  type="button"
                  onClick={handleGoToChat}
                  className="flex-1 py-3 px-4 bg-[#005C3E] hover:bg-[#086F4B] text-white rounded-xl text-xs font-black shadow-md flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-98"
                >
                  <MessageSquare className="w-4 h-4 text-[#E5A910]" />
                  <span>Répondre dans la messagerie</span>
                </button>
                <button
                  type="button"
                  onClick={handleDismiss}
                  className="py-3 px-5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-colors cursor-pointer text-center"
                >
                  Fermer
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
