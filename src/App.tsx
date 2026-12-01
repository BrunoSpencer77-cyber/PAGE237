import React, { useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig } from 'motion/react';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/layout/Navbar';
import { MobileHeader } from './components/layout/MobileHeader';
import { MobileBottomNav } from './components/layout/MobileBottomNav';
import { Footer } from './components/layout/Footer';
import { Hero } from './components/public/Hero';
import { CategoriesGrid } from './components/public/CategoriesGrid';
import { FeaturedPros } from './components/public/FeaturedPros';
import { HowItWorks } from './components/public/HowItWorks';
import { SponsoredBanners } from './components/public/SponsoredBanners';
import { ExploreView } from './components/explore/ExploreView';
import { CategoriesView } from './components/categories/CategoriesView';
import { CompanyProfilePage } from './components/profile/CompanyProfilePage';
import { BookingModal } from './components/profile/BookingModal';
import { QuoteModal } from './components/profile/QuoteModal';
import { ChatDrawer } from './components/messaging/ChatDrawer';
import { AuthModal } from './components/auth/AuthModal';
import { MomoPaymentModal } from './components/common/MomoPaymentModal';
import { ClientDashboard } from './components/dashboard/ClientDashboard';
import { ProDashboard } from './components/dashboard/ProDashboard';
import { ModeratorDashboard } from './components/dashboard/ModeratorDashboard';
import { SuperAdminDashboard } from './components/dashboard/SuperAdminDashboard';
import { AboutPage, FaqPage } from './components/common/StaticPages';
import { CookiesPage, PrivacyPage, SalesTermsPage, TermsPage } from './components/common/LegalPages';
import { InteractiveCameroonMap } from './components/map/InteractiveCameroonMap';
import { NotificationToast } from './components/common/NotificationToast';
import { LocationMapModal } from './components/common/LocationMapModal';
import { RegisterEnterpriseModal } from './components/enterprise/RegisterEnterpriseModal';
import { WeeklyFeedbackModal } from './components/common/WeeklyFeedbackModal';
import { Professional, ServiceItem } from './types';
import { DevenirVendeurPage } from './components/enterprise/DevenirVendeurPage';
import { EntrySplash } from './components/common/EntrySplash';
import { AccountPrompts } from './components/common/AccountPrompts';

const MainAppContent: React.FC = () => {
  const { 
    activeView, setActiveView, selectedProId, setSelectedProId,
    currentUser, setSelectedCategory,
    isChatDrawerOpen, setIsChatDrawerOpen,
    locationModalState, closeLocationModal,
    setIsRegisterEnterpriseModalOpen
  } = useApp();

  // Scroll to top upon route change
  React.useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [activeView]);

  // Modals state
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'register'>('login');
  const [chatOpen, setChatOpen] = useState(false);
  const [chatTargetPro, setChatTargetPro] = useState<Professional | null>(null);

  // Booking modal
  const [bookingModalPro, setBookingModalPro] = useState<Professional | null>(null);
  const [bookingModalService, setBookingModalService] = useState<ServiceItem | undefined>(undefined);

  // Quote modal
  const [quoteModalPro, setQuoteModalPro] = useState<Professional | null>(null);

  // MoMo payment modal
  const [momoModalData, setMomoModalData] = useState<{
    open: boolean;
    planTier: 'pro_monthly' | 'pro_quarterly' | 'pro_annual';
    planName: string;
    amount: number;
    proId: string;
  }>({
    open: false,
    planTier: 'pro_monthly',
    planName: 'Pro Mensuel',
    amount: 15000,
    proId: 'pro-1'
  });

  const handleOpenProDetail = (proId: string) => {
    setSelectedProId(proId);
    setActiveView('company-profile');
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const openAuthModal = (mode: 'login' | 'register' = 'login') => {
    setAuthModalMode(mode);
    setAuthModalOpen(true);
  };

  const handleOpenMessages = () => {
    if (!currentUser || currentUser.role === 'VISITOR') {
      openAuthModal('login');
      return;
    }
    setChatOpen(true);
  };

  const handleOpenBooking = (pro: Professional, service?: ServiceItem) => {
    if (!currentUser || currentUser.role === 'VISITOR') {
      openAuthModal('login');
      return;
    }
    setBookingModalPro(pro);
    setBookingModalService(service);
  };

  const handleOpenQuote = (pro: Professional) => {
    if (!currentUser || currentUser.role === 'VISITOR') {
      openAuthModal('login');
      return;
    }
    setQuoteModalPro(pro);
  };

  const handleOpenChatWithPro = (pro: Professional) => {
    if (!currentUser || currentUser.role === 'VISITOR') {
      openAuthModal('login');
      return;
    }
    setChatTargetPro(pro);
    setChatOpen(true);
  };

  const handleOpenMomo = (
    planTier: 'pro_monthly' | 'pro_quarterly' | 'pro_annual', 
    planName: string, 
    amount: number, 
    proId: string
  ) => {
    setMomoModalData({
      open: true,
      planTier,
      planName,
      amount,
      proId
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900 selection:bg-[#005C3E] selection:text-white">
      {/* 1. Mobile Header (Optimized for iPhone with sticky search & bottom-sheet filter) */}
      <MobileHeader 
        onOpenAuth={openAuthModal}
      />

      {/* 2. Desktop Navigation Header (Hidden on Mobile) */}
      <div className="hidden md:block">
        <Navbar 
          onOpenAuth={openAuthModal}
          onOpenMessages={handleOpenMessages}
        />
      </div>

      {/* Main View Router */}
      <main className="flex-1 pb-20 md:pb-0">
        {activeView === 'home' && (
          <>
            <Hero />
            <div className="hidden md:block">
              <SponsoredBanners onSelectPro={handleOpenProDetail} />
              <CategoriesGrid />
            </div>
            <FeaturedPros 
              onSelectPro={handleOpenProDetail}
              onOpenBookingModal={handleOpenBooking}
              onOpenChat={handleOpenChatWithPro}
            />
          </>
        )}

        {activeView === 'explore' && (
          <ExploreView 
            onSelectPro={handleOpenProDetail}
            onOpenBookingModal={handleOpenBooking}
            onOpenChat={handleOpenChatWithPro}
          />
        )}

        {/* Distinct Categories View */}
        {activeView === 'categories' && (
          <CategoriesView 
            onSelectCategory={(categoryName) => {
              setSelectedCategory(categoryName);
              setActiveView('explore');
            }}
          />
        )}

        {activeView === 'how-it-works' && (
          <HowItWorks />
        )}

        {activeView === 'client-dashboard' && (
          <ClientDashboard 
            onOpenChat={() => setChatOpen(true)}
          />
        )}

        {activeView === 'pro-dashboard' && (
          <ProDashboard 
            onOpenMomoModal={handleOpenMomo}
            onOpenChat={() => setChatOpen(true)}
          />
        )}

        {activeView === 'moderator-dashboard' && (
          <ModeratorDashboard />
        )}

        {(activeView === 'superadmin-dashboard' || activeView === 'super-admin') && (
          <SuperAdminDashboard />
        )}

        {activeView === 'map' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-[11px] font-extrabold text-[#005C3E] uppercase tracking-wider bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                  Carte Satellite & GPS (+237)
                </span>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-2">
                  Carte Interactive des Professionnels au Cameroun
                </h1>
                <p className="text-xs sm:text-sm text-slate-500 mt-1">
                  Localisez les entreprises et prestataires certifiés à Douala, Yaoundé, Bafoussam, Garoua et dans tout le pays.
                </p>
              </div>
            </div>

            <InteractiveCameroonMap 
              mode="explore"
              onSelectPro={(pro) => handleOpenProDetail(pro.id)}
              onOpenBooking={handleOpenBooking}
              onOpenChat={handleOpenChatWithPro}
            />
          </div>
        )}

        {activeView === 'company-profile' && (
          <CompanyProfilePage 
            proId={selectedProId}
            onBack={() => {
              setActiveView('home');
              window.scrollTo({ top: 0, behavior: 'instant' });
            }}
            onOpenBooking={handleOpenBooking}
            onOpenQuote={handleOpenQuote}
            onOpenChat={handleOpenChatWithPro}
          />
        )}

        {activeView === 'devenir-vendeur' && (
          <DevenirVendeurPage 
            onBack={() => setActiveView('home')} 
            onCompleted={() => setActiveView('pro-dashboard')}
            onOpenAuth={openAuthModal}
          />
        )}

        {activeView === 'about' && <AboutPage />}
        {activeView === 'terms' && <TermsPage />}
        {activeView === 'sales-terms' && <SalesTermsPage />}
        {activeView === 'privacy' && <PrivacyPage />}
        {activeView === 'cookies' && <CookiesPage />}
        {activeView === 'faq' && <FaqPage />}
      </main>

      {/* Global Real-time Message Notification Toast */}
      <NotificationToast />
      <AccountPrompts user={currentUser} authModalOpen={authModalOpen} />

      {/* Mobile Sticky Bottom Navigation Bar (5-icons Alibaba Style) */}
      <MobileBottomNav 
        onOpenMessages={handleOpenMessages}
        onOpenAuth={openAuthModal}
        onOpenPublish={() => setActiveView('devenir-vendeur')}
      />

      {/* Bottom Footer (Hidden on small mobile screens to keep view clean, visible on tablet/desktop) */}
      <div className="hidden md:block">
        <Footer />
      </div>

      {/* Modals & Drawers */}
      {bookingModalPro && (
        <BookingModal 
          pro={bookingModalPro}
          service={bookingModalService}
          onClose={() => setBookingModalPro(null)}
        />
      )}

      {quoteModalPro && (
        <QuoteModal 
          pro={quoteModalPro}
          onClose={() => setQuoteModalPro(null)}
        />
      )}

      <ChatDrawer 
        isOpen={chatOpen || isChatDrawerOpen}
        onClose={() => {
          setChatOpen(false);
          setIsChatDrawerOpen(false);
          setChatTargetPro(null);
        }}
        targetPro={chatTargetPro}
      />

      <AuthModal 
        isOpen={authModalOpen}
        initialMode={authModalMode}
        onClose={() => setAuthModalOpen(false)}
      />

      <MomoPaymentModal 
        isOpen={momoModalData.open}
        onClose={() => setMomoModalData(prev => ({ ...prev, open: false }))}
        planTier={momoModalData.planTier}
        planName={momoModalData.planName}
        amountXAF={momoModalData.amount}
        proId={momoModalData.proId}
      />

      <LocationMapModal 
        isOpen={locationModalState.isOpen}
        onClose={closeLocationModal}
        pro={locationModalState.pro}
        serviceTitle={locationModalState.serviceTitle}
        onOpenBooking={handleOpenBooking}
        onOpenChat={handleOpenChatWithPro}
      />

      {/* Enterprise Registration Modal */}
      <RegisterEnterpriseModal />

      {/* Weekly Satisfaction Survey Modal ("Comment trouvez-vous PAGE 237") */}
      <WeeklyFeedbackModal />
    </div>
  );
};

export default function App() {
  const [showEntrySplash, setShowEntrySplash] = useState(true);

  useEffect(() => {
    const timer = window.setTimeout(() => setShowEntrySplash(false), 720);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <AppProvider>
        <MainAppContent />
      </AppProvider>
      <AnimatePresence>
        {showEntrySplash && <EntrySplash key="page237-entry" />}
      </AnimatePresence>
    </MotionConfig>
  );
}
