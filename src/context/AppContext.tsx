import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  User, UserRole, Professional, Category, Booking, QuoteRequest, 
  Review, Conversation, Message, Subscription, Transaction, 
  Invoice, AdvertisingCampaign, ClickStatistic, ModerationReport, AuditLog,
  HeroSlide, BroadcastMessage, SupportTicket, WeeklyPlatformFeedback
} from '../types';
import { 
  INITIAL_CATEGORIES, INITIAL_PROFESSIONALS, INITIAL_CAMPAIGNS, 
  INITIAL_TRANSACTIONS, INITIAL_INVOICES, INITIAL_HERO_SLIDES,
  INITIAL_BROADCASTS, CNI_VERIFICATION_FEE_XAF,
  INITIAL_SUPPORT_TICKETS, INITIAL_WEEKLY_FEEDBACKS
} from '../data/initialData';
import { 
  rankProfessionalsWithPython, evaluateAntiFraudWithPython, initiateMomoPayment 
} from '../services/pythonApi';
import { soundManager } from '../utils/audioNotification';
import { auth, db, syncUserWithFirestore, SUPER_ADMIN_EMAIL } from '../config/firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, updateDoc, collection, addDoc } from 'firebase/firestore';

interface AppContextType {
  currentUser: User | null;
  setCurrentUser: (user: User | null) => void;
  switchRole: (role: UserRole) => void;
  activeView: string;
  setActiveView: (view: string) => void;
  selectedProId: string | null;
  setSelectedProId: (id: string | null) => void;
  
  // Data
  categories: Category[];
  professionals: Professional[];
  bookings: Booking[];
  quoteRequests: QuoteRequest[];
  reviews: Review[];
  conversations: Conversation[];
  messages: Message[];
  subscriptions: Subscription[];
  transactions: Transaction[];
  invoices: Invoice[];
  campaigns: AdvertisingCampaign[];
  clickStats: ClickStatistic[];
  reports: ModerationReport[];
  auditLogs: AuditLog[];
  favorites: string[]; // Pro IDs
  favoritePostIds: string[]; // Individual Post/Service IDs
  broadcasts: BroadcastMessage[];
  
  // Search state
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  selectedCity: string;
  setSelectedCity: (c: string) => void;
  selectedCategory: string;
  setSelectedCategory: (c: string) => void;
  selectedNeighborhood: string;
  setSelectedNeighborhood: (n: string) => void;
  verifiedOnly: boolean;
  setVerifiedOnly: (v: boolean) => void;
  sortBy: 'relevance' | 'rating' | 'alphabetical';
  setSortBy: (s: 'relevance' | 'rating' | 'alphabetical') => void;
  
  // Actions
  toggleFavorite: (proId: string) => void;
  togglePostFavorite: (postId: string) => void;
  isPostFavorite: (postId: string) => boolean;
  completeSellerKycAndPay: (
    proId: string, 
    data: { 
      cniFullName: string; 
      cniNumber: string; 
      cniRectoUrl: string; 
      cniVersoUrl: string; 
      cniHoldingSelfieUrl: string; 
      paymentMethod: 'MTN_MOMO' | 'ORANGE_MONEY'; 
      phone: string;
      faceMatchScore: number;
    }
  ) => Promise<{ success: boolean; transactionRef?: string; error?: string }>;
  logInteraction: (proId: string, eventType: 'view' | 'phone_click' | 'whatsapp_click' | 'website_click' | 'booking_click') => Promise<void>;
  createBooking: (data: Omit<Booking, 'id' | 'createdAt' | 'status'>) => void;
  updateBookingStatus: (id: string, status: Booking['status']) => void;
  createQuoteRequest: (data: Omit<QuoteRequest, 'id' | 'createdAt' | 'status'>) => void;
  answerQuoteRequest: (id: string, replyNotes: string) => void;
  createReview: (proId: string, rating: number, comment: string) => void;
  replyToReview: (reviewId: string, reply: string) => void;
  sendMessage: (convoId: string, text: string, targetProId?: string) => void;
  submitProVerification: (proId: string, docs: { rccmOrNiu: string; idCardDoc: string; businessPermit: string }) => void;
  submitAntiFraudVerification: (proId: string, data: { cniFullName: string; cniBirthDate: string; cniNumber: string; cniRectoUrl: string; cniVersoUrl: string; cniHoldingSelfieUrl: string; paymentMethod: 'MTN_MOMO' | 'ORANGE_MONEY'; phone: string }) => Promise<{ success: boolean; transactionRef?: string; error?: string }>;
  adminReviewVerification: (proId: string, status: Professional['verificationStatus'], reason?: string) => void;
  updateVendorVideo: (proId: string, videoUrl: string, durationSeconds: number, title?: string) => { success: boolean; error?: string };
  sendBroadcastMessage: (title: string, content: string, targetRole: BroadcastMessage['targetRole'], type: BroadcastMessage['type']) => void;
  subscribeToPlan: (proId: string, planTier: 'plan_10000' | 'plan_5000' | 'plan_3000' | 'pro_monthly' | 'pro_quarterly' | 'pro_annual', method: 'MTN_MOMO' | 'ORANGE_MONEY', phone: string) => Promise<{ success: boolean; error?: string }>;
  createCampaign: (data: Omit<AdvertisingCampaign, 'id' | 'createdAt' | 'status' | 'clicksCount' | 'impressionsCount'>) => void;
  adminApproveCampaign: (campId: string, approved: boolean) => void;
  createReport: (targetType: ModerationReport['targetType'], targetId: string, targetTitle: string, reason: string) => void;
  resolveReport: (reportId: string, notes: string) => void;
  addAudit: (action: string, resourceType: string, resourceId: string, details: string) => void;
  updateProfessionalProfile: (proId: string, updates: Partial<Professional>) => void;
  addServiceToPro: (proId: string, service: Omit<Professional['services'][0], 'id'>) => void;
  deleteServiceFromPro: (proId: string, serviceId: string) => void;

  // Messaging & Notifications
  isChatDrawerOpen: boolean;
  setIsChatDrawerOpen: (o: boolean) => void;
  activeChatRecipient: { id: string; name: string; avatar?: string; role?: string; phone?: string } | null;
  setActiveChatRecipient: (r: any) => void;
  unreadMessagesCount: number;
  activeNotification: { id: string; title: string; message: string; fromName: string; conversationId?: string } | null;
  dismissNotification: () => void;
  markConversationAsRead: (convoId: string) => void;
  markAllConversationsAsRead: () => void;
  openChatWith: (targetUserIdOrProId: string, name?: string) => void;

  // QR Code & Anti-Double-Consumption Invoices
  validateAndConsumeInvoice: (invoiceIdOrCode: string) => { 
    status: 'success' | 'already_consumed' | 'not_found'; 
    invoice?: Invoice;
  };

  // Map & Location
  updateProCoordinates: (proId: string, lat: number, lng: number, addressNotes?: string) => void;
  locationModalState: { isOpen: boolean; pro: Professional | null; serviceTitle?: string };
  openLocationModal: (pro: Professional, serviceTitle?: string) => void;
  closeLocationModal: () => void;

  // Broadcast & Announcements Read Tracking
  markBroadcastAsRead: (broadcastId: string) => void;
  markAllBroadcastsAsRead: () => void;
  unreadBroadcastsCount: number;

  // 1-Month Free Trial, Deactivation & 5% Commission Partnership Contract
  toggleProActive: (proId: string) => void;
  proposeCommissionContract: (proId: string) => void;
  respondToCommissionContract: (proId: string, accept: boolean) => void;

  // Homepage Hero Carousel
  heroSlides: HeroSlide[];
  updateHeroSlides: (slides: HeroSlide[]) => void;
  updateHeroSlide: (id: string, updates: Partial<HeroSlide>) => void;
  addHeroSlide: (slide: Omit<HeroSlide, 'id'>) => void;
  deleteHeroSlide: (id: string) => void;

  // Rule 1: Multi-Enterprise Approval & Free Verification for first 20 Admins
  approvePendingEnterprise: (proId: string) => void;
  canCreateNewEnterprise: (userId: string) => { canCreate: boolean; reason?: string; requiresVerification?: boolean; requiresAdminApproval?: boolean };

  // Rule 2: Push Notifications with Sound and Vibration
  pushNotificationPermission: NotificationPermission | 'unsupported';
  requestPushPermission: () => Promise<boolean>;
  sendPushNotification: (title: string, body: string) => void;

  // Rule 3: Auto-Reply 24h cooldown per client
  triggerAutoReply: (proId: string, clientId: string, clientMsg: string) => { sent: boolean; reason?: string };

  // Rule 4: Anti-Spam (85% similarity check) & Anti-Resale (1-year free re-verification)
  checkEnterpriseNameSimilarity: (name: string, excludeProId?: string) => { isAllowed: boolean; similarName?: string; similarityScore: number };
  updateProSensitiveInfo: (proId: string, updates: Partial<Professional>) => { requiresReverification: boolean; feeWaived: boolean; message: string };

  // Rule 5: CNI Photos Encryption with PIN 0606
  isCniUnlocked: boolean;
  cniPinError: string | null;
  unlockCniWithPin: (pin: string) => boolean;
  lockCni: () => void;

  // Rule 6: Facebook & Instagram Ads (12 items)
  socialAdsSettings: import('../types').SocialAdsSettings;
  toggleSocialAdsActive: () => void;
  rotateSocialAdsProducts: () => void;
  setSocialAdsMode: (mode: import('../types').SocialAdsSettings['mode']) => void;

  // Rule 9 & 10: Super Admin Total Governance (Block Users, Suspend Pros, Moderate Offers)
  allUsers: Record<string, User>;
  toggleUserBlocked: (userId: string, reason?: string) => void;
  toggleProSuspension: (proId: string, reason?: string) => void;
  toggleServiceHidden: (serviceId: string, reason?: string) => void;

  // Categories CRUD (Super Admin)
  addCategory: (category: Omit<Category, 'id'>) => void;
  updateCategory: (id: string, updates: Partial<Category>) => void;
  deleteCategory: (id: string) => void;

  // Enterprise Registration (Modal & Rule 1 validation)
  isRegisterEnterpriseModalOpen: boolean;
  setIsRegisterEnterpriseModalOpen: (open: boolean) => void;
  registerNewEnterprise: (data: Partial<Professional>) => { success: boolean; pro?: Professional; error?: string };

  // CNI KYC Approval Workflow (Manual approval by Super Admin before payment)
  adminApproveVerificationKyc: (proId: string) => void;
  adminRejectVerificationKyc: (proId: string, reason: string) => void;
  payVerificationFee: (proId: string, paymentMethod: 'MTN_MOMO' | 'ORANGE_MONEY', phone: string) => Promise<{ success: boolean; transactionRef?: string; error?: string }>;

  // Support Tickets (VIP Assistance direct with Super Admin)
  supportTickets: SupportTicket[];
  createSupportTicket: (data: Omit<SupportTicket, 'id' | 'createdAt' | 'status'>) => { success: boolean; ticket?: SupportTicket; error?: string };
  replySupportTicket: (ticketId: string, reply: string, newStatus?: SupportTicket['status']) => void;

  // Weekly Satisfaction Survey ("Comment vous trouvez PAGE 237")
  weeklyFeedbacks: WeeklyPlatformFeedback[];
  submitWeeklyFeedback: (feedback: Omit<WeeklyPlatformFeedback, 'id' | 'createdAt'>) => void;
  isWeeklyFeedbackOpen: boolean;
  setIsWeeklyFeedbackOpen: (open: boolean) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

// Super Administrator Contact & Mobile Money Beneficiary Details (+237)
export const SUPER_ADMIN_PAYMENT_ACCOUNTS = {
  superAdminEmail: 'brunospencer77@gmail.com',
  superAdminLocation: 'Camp Sonel Essos, Yaoundé',
  orange: {
    phoneNumber: '+237 698393507',
    secondPhoneNumber: '+237 689430916',
    accountHolder: 'ABDOULAYE SAMBO BESBO',
    secondAccountHolder: 'NZESSEU NJOUONANG BRUNO',
    network: 'Orange Cameroun',
    ussd: '#150#'
  },
  mtn: {
    phoneNumber: '+237 689431609',
    altPhoneNumber: '+237 689430916',
    accountHolder: 'NZESSEU NJOUONANG BRUNO',
    network: 'MTN Cameroun',
    ussd: '*126#'
  }
};

// Preset test users for instant role testing
export const DEMO_USERS: Record<UserRole, User> = {
  VISITOR: { id: '', email: '', displayName: 'Visiteur public', role: 'VISITOR', createdAt: new Date().toISOString() },
  CLIENT: { id: 'usr-client-1', email: 'marc.kamdem@gmail.com', displayName: 'Marc Kamdem', role: 'CLIENT', phoneNumber: '+237 6 75 11 22 33', photoURL: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop&q=80', isVerified: true, createdAt: '2025-01-10T10:00:00Z' },
  PROFESSIONAL: { id: 'user-pro-1', email: 'samuel.eto@medix-akwa.cm', displayName: 'Dr. Samuel Eto (Clinique Medix)', role: 'PROFESSIONAL', phoneNumber: '+237 6 77 12 34 56', photoURL: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&q=80', isVerified: true, createdAt: '2025-01-15T08:00:00Z' },
  MODERATOR: { id: 'usr-mod-1', email: 'carine.mod@page237.cm', displayName: 'Carine Nguemo (Modératrice)', role: 'MODERATOR', phoneNumber: '+237 6 90 22 33 44', isVerified: true, createdAt: '2025-01-05T09:00:00Z' },
  ADMIN: { id: 'usr-admin-1', email: 'admin.douala@page237.cm', displayName: 'Alain Fotso (Admin Régional)', role: 'ADMIN', phoneNumber: '+237 6 99 88 77 00', isVerified: true, createdAt: '2025-01-02T08:00:00Z' },
  SUPER_ADMIN: { id: 'usr-super-1', email: 'brunospencer77@gmail.com', displayName: 'Bruno Spencer (Super Admin)', role: 'SUPER_ADMIN', phoneNumber: '+237 6 98 39 35 07', photoURL: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop&q=80', isVerified: true, createdAt: '2025-01-01T00:00:00Z' }
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Golden Rule 1: Default to null (Visiteur mode) - 100% accessible to browse
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [activeView, setActiveView] = useState<string>('home');
  const [selectedProId, setSelectedProId] = useState<string | null>(null);

  // Sync Firebase Auth session with Firestore on boot
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      if (fbUser) {
        try {
          const synced = await syncUserWithFirestore(fbUser, 'email');
          setCurrentUser({
            id: synced.uid,
            email: synced.email,
            displayName: synced.displayName,
            role: synced.role,
            phoneNumber: synced.phoneNumber,
            photoURL: synced.photoURL,
            isVerified: fbUser.emailVerified || true,
            createdAt: new Date().toISOString()
          });
        } catch (err) {
          console.warn('Sync auth user on state change error:', err);
        }
      }
    });
    return () => unsubscribe();
  }, []);

  // Data states
  const [categories, setCategories] = useState<Category[]>(INITIAL_CATEGORIES);
  const [professionals, setProfessionals] = useState<Professional[]>(INITIAL_PROFESSIONALS);
  const [campaigns, setCampaigns] = useState<AdvertisingCampaign[]>(INITIAL_CAMPAIGNS);
  const [transactions, setTransactions] = useState<Transaction[]>(INITIAL_TRANSACTIONS);
  const [invoices, setInvoices] = useState<Invoice[]>(INITIAL_INVOICES);
  const [heroSlides, setHeroSlides] = useState<HeroSlide[]>(() => {
    try {
      const saved = localStorage.getItem('page237_hero_slides');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      // fallback
    }
    return INITIAL_HERO_SLIDES;
  });
  const [favorites, setFavorites] = useState<string[]>(['pro-1', 'pro-2']);
  const [favoritePostIds, setFavoritePostIds] = useState<string[]>(['srv-hotel-1', 'srv-phone-1']);

  // Modal and Feature States
  const [isRegisterEnterpriseModalOpen, setIsRegisterEnterpriseModalOpen] = useState(false);
  const [supportTickets, setSupportTickets] = useState<SupportTicket[]>(INITIAL_SUPPORT_TICKETS);
  const [weeklyFeedbacks, setWeeklyFeedbacks] = useState<WeeklyPlatformFeedback[]>(INITIAL_WEEKLY_FEEDBACKS);
  const [isWeeklyFeedbackOpen, setIsWeeklyFeedbackOpen] = useState(false);

  // Initial Bookings
  const [bookings, setBookings] = useState<Booking[]>([
    {
      id: 'bk-1',
      clientId: 'usr-client-1',
      professionalId: 'pro-1',
      serviceId: 'srv-101',
      serviceName: 'Consultation Médecine Générale',
      date: '2025-03-25',
      time: '10:30',
      clientName: 'Marc Kamdem',
      clientPhone: '+237 6 75 11 22 33',
      notes: 'Visite de contrôle pour bilan annuel à Akwa.',
      status: 'ACCEPTED',
      createdAt: '2025-02-20T09:00:00Z'
    },
    {
      id: 'bk-2',
      clientId: 'usr-client-1',
      professionalId: 'pro-2',
      serviceId: 'srv-202',
      serviceName: 'Intégration Paiement Mobile Money',
      date: '2025-03-28',
      time: '14:00',
      clientName: 'Marc Kamdem',
      clientPhone: '+237 6 75 11 22 33',
      notes: 'Besoins d\'API MTN MoMo pour notre boutique.',
      status: 'PENDING',
      createdAt: '2025-02-22T11:15:00Z'
    }
  ]);

  // Initial Quotes
  const [quoteRequests, setQuoteRequests] = useState<QuoteRequest[]>([
    {
      id: 'qt-1',
      clientId: 'usr-client-1',
      professionalId: 'pro-6',
      serviceTitle: 'Conception Plan d\'Architecte 3D',
      description: 'Construction d\'une villa duplex R+1 à Douala Makepe sur terrain de 450 m².',
      budgetXAF: 400000,
      clientName: 'Marc Kamdem',
      clientPhone: '+237 6 75 11 22 33',
      clientEmail: 'marc.kamdem@gmail.com',
      status: 'ANSWERED',
      replyNotes: 'Bonjour M. Kamdem, notre architecte principal est disponible pour une visite de terrain mardi prochain.',
      createdAt: '2025-02-18T16:00:00Z'
    }
  ]);

  // Initial Reviews
  const [reviews, setReviews] = useState<Review[]>([
    {
      id: 'rev-1',
      clientId: 'usr-client-1',
      clientName: 'Marc Kamdem',
      professionalId: 'pro-1',
      rating: 5,
      comment: 'Excellente prise en charge à la Clinique Medix d\'Akwa. Personnel accueillant, laboratoire rapide et médecin très professionnel.',
      proReply: 'Merci beaucoup M. Kamdem pour votre confiance envers notre équipe soignante.',
      status: 'APPROVED',
      createdAt: '2025-02-10T14:00:00Z'
    },
    {
      id: 'rev-2',
      clientId: 'usr-client-2',
      clientName: 'Jeanne Mengue',
      professionalId: 'pro-4',
      rating: 5,
      comment: 'Le meilleur Ndolè de tout Yaoundé ! Les crevettes étaient fraîches et les miondos bien moelleux. Ambiance chaleureuse.',
      proReply: 'C\'est un plaisir de vous servir nos délices camerounais traditionnels !',
      status: 'APPROVED',
      createdAt: '2025-02-12T20:30:00Z'
    }
  ]);

  // Initial Conversations & Messages (WhatsApp 1-to-1 Private Threads)
  const [conversations, setConversations] = useState<Conversation[]>([
    {
      id: 'conv-1',
      participantIds: ['usr-client-1', 'user-pro-1'],
      participantNames: { 'usr-client-1': 'Marc Kamdem', 'user-pro-1': 'Clinique Medix Akwa' },
      participantAvatars: {
        'usr-client-1': 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop&q=80',
        'user-pro-1': 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=100&h=100&fit=crop&q=80'
      },
      participantRoles: { 'usr-client-1': 'Client', 'user-pro-1': 'Professionnel Santé' },
      professionalId: 'pro-1',
      lastMessageText: 'Parfait, votre rendez-vous du 25 mars est bien confirmé.',
      lastMessageAt: '2025-02-20T10:05:00Z',
      unreadCount: 0
    },
    {
      id: 'conv-2',
      participantIds: ['usr-client-1', 'usr-super-1'],
      participantNames: { 'usr-client-1': 'Marc Kamdem', 'usr-super-1': 'Bruno Spencer (Super Admin)' },
      participantAvatars: {
        'usr-client-1': 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop&q=80',
        'usr-super-1': 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop&q=80'
      },
      participantRoles: { 'usr-client-1': 'Client', 'usr-super-1': 'Super Admin (+237)' },
      lastMessageText: 'Bonjour Marc, l\'assistance PAGE_237 est disponible pour votre facture et QR code.',
      lastMessageAt: '2025-02-20T11:20:00Z',
      unreadCount: 1
    },
    {
      id: 'conv-3',
      participantIds: ['user-pro-1', 'usr-super-1'],
      participantNames: { 'user-pro-1': 'Clinique Medix Akwa', 'usr-super-1': 'Bruno Spencer (Super Admin)' },
      participantAvatars: {
        'user-pro-1': 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=100&h=100&fit=crop&q=80',
        'usr-super-1': 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop&q=80'
      },
      participantRoles: { 'user-pro-1': 'Professionnel Santé', 'usr-super-1': 'Super Admin (+237)' },
      professionalId: 'pro-1',
      lastMessageText: 'Votre abonnement Pro annuel a bien été activé avec le lecteur QR code.',
      lastMessageAt: '2025-02-19T14:10:00Z',
      unreadCount: 0
    }
  ]);

  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'msg-1',
      conversationId: 'conv-1',
      senderId: 'usr-client-1',
      senderName: 'Marc Kamdem',
      text: 'Bonjour Docteur, est-il nécessaire d\'être à jeun pour le bilan sanguin ?',
      createdAt: '2025-02-20T09:45:00Z'
    },
    {
      id: 'msg-2',
      conversationId: 'conv-1',
      senderId: 'user-pro-1',
      senderName: 'Clinique Medix Akwa',
      text: 'Bonjour Marc, oui, un jeûne de 8h est recommandé pour la glycémie et le profil lipidique.',
      createdAt: '2025-02-20T09:55:00Z'
    },
    {
      id: 'msg-3',
      conversationId: 'conv-1',
      senderId: 'user-pro-1',
      senderName: 'Clinique Medix Akwa',
      text: 'Parfait, votre rendez-vous du 25 mars est bien confirmé.',
      createdAt: '2025-02-20T10:05:00Z'
    },
    {
      id: 'msg-4',
      conversationId: 'conv-2',
      senderId: 'usr-super-1',
      senderName: 'Bruno Spencer (Super Admin)',
      text: 'Bonjour Marc, l\'assistance PAGE_237 est disponible pour votre facture et QR code.',
      createdAt: '2025-02-20T11:20:00Z'
    }
  ]);

  // Chat Drawer & active contact state
  const [isChatDrawerOpen, setIsChatDrawerOpen] = useState(false);
  const [activeChatRecipient, setActiveChatRecipient] = useState<{ id: string; name: string; avatar?: string; role?: string; phone?: string } | null>(null);
  const [activeNotification, setActiveNotification] = useState<{ id: string; title: string; message: string; fromName: string; conversationId?: string } | null>(null);
  const [locationModalState, setLocationModalState] = useState<{ isOpen: boolean; pro: Professional | null; serviceTitle?: string }>({
    isOpen: false,
    pro: null,
    serviceTitle: undefined
  });

  // Initial Subscriptions with 7-Day Grace Period logic
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([
    {
      id: 'sub-1',
      professionalId: 'pro-1',
      professionalName: 'Clinique Medix Akwa',
      planId: 'plan-pro-annual',
      planName: 'Pro Annuel',
      duration: 'ANNUAL',
      amountXAF: 150000,
      currency: 'XAF',
      startDate: '2025-01-15T00:00:00Z',
      endDate: '2026-01-15T00:00:00Z',
      gracePeriodEndDate: '2026-01-22T00:00:00Z', // 7 days grace period
      status: 'ACTIVE',
      paymentStatus: 'PAID',
      createdAt: '2025-01-15T08:00:00Z'
    },
    {
      id: 'sub-2',
      professionalId: 'pro-2',
      professionalName: 'AfrikTech Solutions Yaoundé',
      planId: 'plan-pro-annual',
      planName: 'Pro Annuel',
      duration: 'ANNUAL',
      amountXAF: 150000,
      currency: 'XAF',
      startDate: '2025-02-10T00:00:00Z',
      endDate: '2026-02-10T00:00:00Z',
      gracePeriodEndDate: '2026-02-17T00:00:00Z',
      status: 'ACTIVE',
      paymentStatus: 'PAID',
      createdAt: '2025-02-10T10:00:00Z'
    }
  ]);

  // Click statistics with anti-fraud tracking
  const [clickStats, setClickStats] = useState<ClickStatistic[]>([
    { id: 'cs-1', professionalId: 'pro-1', eventType: 'phone_click', status: 'VALID', riskScore: 5, timestamp: '2025-02-22T14:10:00Z' },
    { id: 'cs-2', professionalId: 'pro-1', eventType: 'whatsapp_click', status: 'VALID', riskScore: 8, timestamp: '2025-02-22T14:12:00Z' },
    { id: 'cs-3', professionalId: 'pro-2', eventType: 'whatsapp_click', status: 'VALID', riskScore: 5, timestamp: '2025-02-22T15:20:00Z' }
  ]);

  // Moderation reports
  const [reports, setReports] = useState<ModerationReport[]>([
    {
      id: 'rep-1',
      reporterId: 'usr-client-2',
      reporterName: 'Jeanne Mengue',
      targetType: 'PROFESSIONAL',
      targetId: 'pro-5',
      targetTitle: 'Garage Moderne Bafoussam',
      reason: 'Horaires du samedi affichés non respectés lors du déplacement sur place.',
      status: 'PENDING',
      createdAt: '2025-02-21T16:30:00Z'
    }
  ]);

  // Broadcast announcements state
  const [broadcasts, setBroadcasts] = useState<BroadcastMessage[]>(INITIAL_BROADCASTS);

  // Audit Logs
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([
    {
      id: 'log-1',
      adminId: 'usr-super-1',
      adminEmail: 'brunospencer77@gmail.com',
      action: 'APPROVE_VERIFICATION',
      resourceType: 'PROFESSIONAL',
      resourceId: 'pro-1',
      details: 'Vérification manuelle validée avec RCCM RC/DLA/2021/B/1429 et agrément Ordre des Médecins du Cameroun.',
      createdAt: '2025-01-16T11:20:00Z'
    },
    {
      id: 'log-2',
      adminId: 'usr-super-1',
      adminEmail: 'brunospencer77@gmail.com',
      action: 'APPROVE_CAMPAIGN',
      resourceType: 'CAMPAIGN',
      resourceId: 'camp-1',
      details: 'Validation de la campagne publicitaire HERO pour Clinique Medix Akwa.',
      createdAt: '2025-02-01T08:30:00Z'
    }
  ]);

  // Search state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCity, setSelectedCity] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedNeighborhood, setSelectedNeighborhood] = useState('');
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [sortBy, setSortBy] = useState<'relevance' | 'rating' | 'alphabetical'>('relevance');

  const switchRole = (role: UserRole) => {
    if (role === 'VISITOR') {
      setCurrentUser(null);
    } else {
      setCurrentUser(DEMO_USERS[role]);
    }
  };

  const toggleFavorite = (proId: string) => {
    setFavorites(prev => 
      prev.includes(proId) ? prev.filter(id => id !== proId) : [...prev, proId]
    );
  };

  const togglePostFavorite = (postId: string) => {
    setFavoritePostIds(prev => 
      prev.includes(postId) ? prev.filter(id => id !== postId) : [...prev, postId]
    );
  };

  const isPostFavorite = (postId: string) => favoritePostIds.includes(postId);

  const addAudit = (action: string, resourceType: string, resourceId: string, details: string) => {
    const newLog: AuditLog = {
      id: `log-${Date.now()}`,
      adminId: currentUser?.id || 'sys',
      adminEmail: currentUser?.email || 'system@page237.cm',
      action,
      resourceType,
      resourceId,
      details,
      createdAt: new Date().toISOString()
    };
    setAuditLogs(prev => [newLog, ...prev]);
  };

  const logInteraction = async (proId: string, eventType: ClickStatistic['eventType']) => {
    // Call Python anti-fraud scoring microservice
    const fraudEvaluation = await evaluateAntiFraudWithPython({
      professional_id: proId,
      event_type: eventType,
      recent_events_count_last_minute: clickStats.filter(c => c.professionalId === proId).length
    });

    const newStat: ClickStatistic = {
      id: `cs-${Date.now()}`,
      professionalId: proId,
      eventType,
      status: fraudEvaluation.status || 'VALID',
      riskScore: fraudEvaluation.risk_score || 0,
      reasons: fraudEvaluation.reasons,
      timestamp: new Date().toISOString()
    };
    setClickStats(prev => [newStat, ...prev]);

    // Track telephone and WhatsApp click counts directly onto the matching vendor
    if (eventType === 'phone_click') {
      setProfessionals(prev => prev.map(p => 
        p.id === proId ? { ...p, phoneClicksCount: (p.phoneClicksCount || 0) + 1 } : p
      ));
    } else if (eventType === 'whatsapp_click') {
      setProfessionals(prev => prev.map(p => 
        p.id === proId ? { ...p, whatsappClicksCount: (p.whatsappClicksCount || 0) + 1 } : p
      ));
    }
  };

  const createBooking = (data: Omit<Booking, 'id' | 'createdAt' | 'status'>) => {
    const pro = professionals.find(p => p.id === data.professionalId);
    const newBkId = `bk-${Date.now()}`;
    const invNumber = `FACT-237-${Math.floor(100000 + Math.random() * 900000)}`;
    const bookingAmount = data.paidAmountXAF || 15000;

    const newBk: Booking = {
      ...data,
      id: newBkId,
      status: 'PENDING',
      createdAt: new Date().toISOString()
    };
    setBookings(prev => [newBk, ...prev]);

    // Automatically generate and record official Cameroon Invoice in BOTH client & seller dashboards with QR code
    const newInvoice: Invoice = {
      id: `inv-${Date.now()}`,
      invoiceNumber: invNumber,
      userId: data.clientId,
      professionalId: data.professionalId,
      professionalName: pro?.name || 'Professionnel PAGE_237',
      recipientName: data.clientName,
      clientPhone: data.clientPhone,
      bookingId: newBkId,
      serviceName: data.serviceName,
      bookingDate: data.date,
      bookingTime: data.time,
      description: `Réservation : ${data.serviceName} (${data.date} à ${data.time})`,
      amount: bookingAmount,
      currency: 'XAF',
      status: 'PAID',
      paymentMethod: (data.paymentMethod as any) || 'ORANGE_MONEY',
      consumedStatus: 'NON_CONSOMME',
      qrCodeData: `PAGE237|${invNumber}|${newBkId}|${data.clientId}|${data.professionalId}|${bookingAmount}|NON_CONSOMME|${Date.now()}`,
      createdAt: new Date().toISOString()
    };
    setInvoices(prev => [newInvoice, ...prev]);

    // Enregistrement automatique de la transaction de paiement pour les tableaux de bord administrateurs
    const newTx: Transaction = {
      id: `tx-${Date.now()}`,
      reference: `P237-TX-${invNumber.replace('FACT-237-', '')}`,
      userId: data.clientId,
      professionalId: data.professionalId,
      professionalName: pro?.name || 'Professionnel PAGE_237',
      amount: bookingAmount,
      currency: 'XAF',
      paymentMethod: (data.paymentMethod as any) || 'ORANGE_MONEY',
      status: 'COMPLETED',
      providerReference: `${data.paymentMethod === 'ORANGE_MONEY' ? 'OM-CM' : 'MTN-CM'}-${Math.floor(10000000 + Math.random() * 90000000)}`,
      createdAt: new Date().toISOString()
    };
    setTransactions(prev => [newTx, ...prev]);

    // If the pro has accepted the 5% commission partnership contract, track total sales and commission owed
    if (pro?.contractStatus === 'ACCEPTED') {
      setProfessionals(prev => prev.map(p => {
        if (p.id !== data.professionalId) return p;
        const newTotal = (p.contractSalesTotalXAF || 0) + bookingAmount;
        const newCommission = Math.round(newTotal * (p.contractCommissionRate || 0.05));
        return {
          ...p,
          contractSalesTotalXAF: newTotal,
          contractCommissionOwedXAF: newCommission
        };
      }));
    }

    addAudit('CREATE_BOOKING_AND_INVOICE', 'BOOKING', newBk.id, `Réservation, transaction et facture ${invNumber} émises pour ${data.serviceName} (${bookingAmount} XAF)`);
  };

  const updateBookingStatus = (id: string, status: Booking['status']) => {
    setBookings(prev => prev.map(b => b.id === id ? { ...b, status } : b));
    addAudit('UPDATE_BOOKING_STATUS', 'BOOKING', id, `Statut mis à jour: ${status}`);
  };

  // QR Code Anti-Double-Consumption Validator
  const validateAndConsumeInvoice = (code: string): { 
    status: 'success' | 'already_consumed' | 'not_found'; 
    invoice?: Invoice 
  } => {
    const clean = code.trim().toUpperCase();
    const found = invoices.find(i => 
      i.invoiceNumber.toUpperCase() === clean || 
      i.id.toUpperCase() === clean ||
      (i.qrCodeData && i.qrCodeData.toUpperCase().includes(clean))
    );

    if (!found) {
      return { status: 'not_found' };
    }

    if (found.consumedStatus === 'CONSOMME') {
      return { status: 'already_consumed', invoice: found };
    }

    // Mark as consumed
    const updatedInvoice: Invoice = {
      ...found,
      consumedStatus: 'CONSOMME',
      consumedAt: new Date().toISOString(),
      consumedBy: currentUser?.displayName || 'Vendeur / Admin'
    };

    setInvoices(prev => prev.map(inv => inv.id === found.id ? updatedInvoice : inv));
    addAudit(
      'VALIDATE_QR_INVOICE', 
      'INVOICE', 
      found.id, 
      `Facture ${found.invoiceNumber} consommée sur place pour ${found.recipientName} (${found.serviceName || found.description})`
    );

    return { status: 'success', invoice: updatedInvoice };
  };

  // Geolocation & Map Coordinates updater for Pros/Sellers/Admins
  const updateProCoordinates = (proId: string, lat: number, lng: number, addressNotes?: string) => {
    setProfessionals(prev => prev.map(p => {
      if (p.id === proId) {
        return {
          ...p,
          latitude: lat,
          longitude: lng,
          mapAddress: addressNotes || p.address,
          address: addressNotes || p.address
        };
      }
      return p;
    }));
    addAudit('UPDATE_MAP_LOCATION', 'PROFESSIONAL', proId, `Coordonnées GPS mises à jour: [${lat}, ${lng}]`);
  };

  const createQuoteRequest = (data: Omit<QuoteRequest, 'id' | 'createdAt' | 'status'>) => {
    const newQt: QuoteRequest = {
      ...data,
      id: `qt-${Date.now()}`,
      status: 'PENDING',
      createdAt: new Date().toISOString()
    };
    setQuoteRequests(prev => [newQt, ...prev]);
    addAudit('CREATE_QUOTE', 'QUOTE', newQt.id, `Devis demandé pour ${data.serviceTitle}`);
  };

  const answerQuoteRequest = (id: string, replyNotes: string) => {
    setQuoteRequests(prev => prev.map(q => q.id === id ? { ...q, status: 'ANSWERED', replyNotes } : q));
  };

  const createReview = (proId: string, rating: number, comment: string) => {
    const newRev: Review = {
      id: `rev-${Date.now()}`,
      clientId: currentUser?.id || 'anon-client',
      clientName: currentUser?.displayName || 'Client PAGE_237',
      professionalId: proId,
      rating,
      comment,
      status: 'APPROVED',
      createdAt: new Date().toISOString()
    };
    setReviews(prev => [newRev, ...prev]);
    // Recalculate average rating for pro
    setProfessionals(prev => prev.map(p => {
      if (p.id === proId) {
        const proReviews = [...reviews.filter(r => r.professionalId === proId), newRev];
        const avg = proReviews.reduce((sum, r) => sum + r.rating, 0) / proReviews.length;
        return { ...p, rating: parseFloat(avg.toFixed(1)), reviewCount: proReviews.length };
      }
      return p;
    }));
  };

  const replyToReview = async (reviewId: string, reply: string) => {
    setReviews(prev => prev.map(r => r.id === reviewId ? { ...r, proReply: reply } : r));
    try {
      if (db && currentUser) {
        await addDoc(collection(db, 'avis', reviewId, 'reponses'), {
          reply,
          responderUid: currentUser.id,
          responderName: currentUser.displayName,
          createdAt: new Date().toISOString()
        });
      }
    } catch (e) {
      console.warn('Could not persist reply to Firestore', e);
    }
  };

  // WhatsApp-style 1-to-1 Private Message Sender + Notification Trigger
  const sendMessage = (convoId: string, text: string, targetProId?: string) => {
    let actualConvoId = convoId;
    const targetPro = professionals.find(p => p.id === targetProId);

    if (!actualConvoId) {
      // Find or create strictly 1-to-1 conversation
      const existing = conversations.find(c => 
        currentUser && c.participantIds.includes(currentUser.id) &&
        (c.professionalId === targetProId || (targetPro && c.participantIds.includes(targetPro.userId)))
      );

      if (existing) {
        actualConvoId = existing.id;
      } else {
        const contactId = targetPro?.userId || 'usr-super-1';
        const contactName = targetPro?.name || 'Bruno Spencer (Super Admin)';
        const contactAvatar = targetPro?.logoUrl || 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop&q=80';

        const newC: Conversation = {
          id: `conv-${Date.now()}`,
          participantIds: [currentUser?.id || 'usr-client-1', contactId],
          participantNames: {
            [currentUser?.id || 'usr-client-1']: currentUser?.displayName || 'Moi',
            [contactId]: contactName
          },
          participantAvatars: {
            [currentUser?.id || 'usr-client-1']: currentUser?.photoURL || '',
            [contactId]: contactAvatar
          },
          participantRoles: {
            [currentUser?.id || 'usr-client-1']: currentUser?.role || 'CLIENT',
            [contactId]: targetPro ? 'PROFESSIONAL' : 'SUPER_ADMIN'
          },
          professionalId: targetProId,
          lastMessageText: text || 'Nouvelle conversation démarrée',
          lastMessageAt: new Date().toISOString(),
          unreadCount: 0
        };
        setConversations(prev => [newC, ...prev]);
        actualConvoId = newC.id;
      }
    }

    if (!text.trim()) return;

    const newMsg: Message = {
      id: `msg-${Date.now()}`,
      conversationId: actualConvoId,
      senderId: currentUser?.id || 'usr-client-1',
      senderName: currentUser?.displayName || 'Utilisateur',
      text,
      createdAt: new Date().toISOString()
    };
    setMessages(prev => [...prev, newMsg]);

    setConversations(prev => prev.map(c => 
      c.id === actualConvoId ? { ...c, lastMessageText: text, lastMessageAt: new Date().toISOString() } : c
    ));

    // Simulate realistic Cameroon response & Notification after 1.8 seconds
    setTimeout(() => {
      const convo = conversations.find(c => c.id === actualConvoId);
      const otherId = convo?.participantIds.find(id => id !== currentUser?.id) || 'usr-super-1';
      const otherName = convo?.participantNames?.[otherId] || 'Assistant PAGE_237';

      const replies = [
        `Bonjour ${currentUser?.displayName || ''}, bien reçu votre message ! Nous confirmons votre demande.`,
        `Merci pour votre message. Vos détails et la facture QR Code sont bien enregistrés.`,
        `Parfait ! Nous sommes situés au Cameroun et disponibles à l'adresse indiquée sur la carte.`
      ];
      const replyText = replies[Math.floor(Math.random() * replies.length)];

      const replyMsg: Message = {
        id: `msg-${Date.now() + 1}`,
        conversationId: actualConvoId,
        senderId: otherId,
        senderName: otherName,
        text: replyText,
        createdAt: new Date().toISOString()
      };

      setMessages(prev => [...prev, replyMsg]);
      setConversations(prev => prev.map(c => 
        c.id === actualConvoId ? { 
          ...c, 
          lastMessageText: replyText, 
          lastMessageAt: new Date().toISOString(),
          unreadCount: (c.unreadCount || 0) + 1 
        } : c
      ));

      // Trigger audio chime and toast notification
      soundManager.playMessageChime();
      setActiveNotification({
        id: `notif-${Date.now()}`,
        title: `Nouveau message de ${otherName}`,
        message: replyText,
        fromName: otherName,
        conversationId: actualConvoId
      });
    }, 1800);
  };

  const openChatWith = (targetUserIdOrProId: string, name?: string) => {
    const targetPro = professionals.find(p => p.id === targetUserIdOrProId || p.userId === targetUserIdOrProId);
    if (targetPro) {
      setActiveChatRecipient({
        id: targetPro.userId,
        name: targetPro.name,
        avatar: targetPro.logoUrl,
        role: 'PROFESSIONAL',
        phone: targetPro.phone
      });
    } else {
      setActiveChatRecipient({
        id: targetUserIdOrProId,
        name: name || 'Contact',
        role: 'UTILISATEUR'
      });
    }
    setIsChatDrawerOpen(true);
  };

  const dismissNotification = () => {
    setActiveNotification(null);
  };

  const markConversationAsRead = (convoId: string) => {
    if (!convoId) return;
    setConversations(prev => prev.map(c => 
      c.id === convoId ? { ...c, unreadCount: 0 } : c
    ));
    setActiveNotification(prev => {
      if (prev && prev.conversationId === convoId) {
        return null;
      }
      return prev;
    });
  };

  const markAllConversationsAsRead = () => {
    setConversations(prev => prev.map(c => ({ ...c, unreadCount: 0 })));
    setActiveNotification(null);
  };

  const openLocationModal = (pro: Professional, serviceTitle?: string) => {
    setLocationModalState({
      isOpen: true,
      pro,
      serviceTitle
    });
  };

  const closeLocationModal = () => {
    setLocationModalState(prev => ({ ...prev, isOpen: false }));
  };

  const unreadMessagesCount = conversations
    .filter(c => currentUser && c.participantIds.includes(currentUser.id))
    .reduce((sum, c) => sum + (c.unreadCount || 0), 0);

  const submitProVerification = (proId: string, docs: { rccmOrNiu: string; idCardDoc: string; businessPermit: string }) => {
    setProfessionals(prev => prev.map(p => 
      p.id === proId ? {
        ...p,
        verificationStatus: 'UNDER_REVIEW',
        verificationSubmittedAt: new Date().toISOString(),
        verificationDocuments: docs
      } : p
    ));
    addAudit('SUBMIT_VERIFICATION', 'PROFESSIONAL', proId, 'Documents d\'immatriculation RCCM & CNI soumis pour examen');
  };

  // Anti-fraud CNI verification submission: Dossier soumis, en attente d'approbation manuelle du Super Admin
  const submitAntiFraudVerification = async (
    proId: string, 
    data: { 
      cniFullName: string; 
      cniBirthDate: string; 
      cniNumber: string; 
      cniRectoUrl: string; 
      cniVersoUrl: string; 
      cniHoldingSelfieUrl: string; 
      paymentMethod?: 'MTN_MOMO' | 'ORANGE_MONEY'; 
      phone?: string 
    }
  ): Promise<{ success: boolean; transactionRef?: string; error?: string }> => {
    setProfessionals(prev => prev.map(p => {
      if (p.id === proId) {
        return {
          ...p,
          cniFullName: data.cniFullName,
          cniBirthDate: data.cniBirthDate,
          cniNumber: data.cniNumber,
          cniRectoUrl: data.cniRectoUrl,
          cniVersoUrl: data.cniVersoUrl,
          cniHoldingSelfieUrl: data.cniHoldingSelfieUrl,
          cniEncrypted: true,
          kycApprovalStatus: 'PENDING',
          kycApprovedByAdmin: false,
          kycSubmittedAt: new Date().toISOString(),
          verificationFeePaid: false,
          verificationRequestedAt: new Date().toISOString(),
          verificationStatus: 'UNDER_REVIEW'
        };
      }
      return p;
    }));

    addAudit('SUBMIT_CNI_VERIFICATION', 'PROFESSIONAL', proId, `Dossier CNI soumis pour ${data.cniFullName} (${data.cniNumber}) en attente d'approbation manuelle du Super Admin`);
    return { success: true };
  };

  // Super Admin approves KYC dossier (Unlocks payment for the seller)
  const adminApproveVerificationKyc = (proId: string) => {
    setProfessionals(prev => prev.map(p => {
      if (p.id === proId) {
        return {
          ...p,
          kycApprovalStatus: 'APPROVED',
          kycApprovedByAdmin: true,
          kycReviewedAt: new Date().toISOString()
        };
      }
      return p;
    }));
    addAudit('APPROVE_KYC_DOSSIER', 'SUPER_ADMIN', proId, `Dossier CNI approuvé par le Super Admin. Paiement débloqué pour le vendeur.`);
  };

  // Super Admin rejects KYC dossier
  const adminRejectVerificationKyc = (proId: string, reason: string) => {
    setProfessionals(prev => prev.map(p => {
      if (p.id === proId) {
        return {
          ...p,
          kycApprovalStatus: 'REJECTED',
          kycApprovedByAdmin: false,
          verificationStatus: 'REJECTED',
          isVerified: false,
          suspendedReason: reason
        };
      }
      return p;
    }));
    addAudit('REJECT_KYC_DOSSIER', 'SUPER_ADMIN', proId, `Dossier CNI rejeté par le Super Admin : ${reason}`);
  };

  // Seller pays verification fee AFTER Super Admin manual approval
  const payVerificationFee = async (
    proId: string, 
    paymentMethod: 'MTN_MOMO' | 'ORANGE_MONEY', 
    phone: string
  ): Promise<{ success: boolean; transactionRef?: string; error?: string }> => {
    const targetPro = professionals.find(p => p.id === proId);
    if (!targetPro) return { success: false, error: 'Entreprise introuvable' };

    if (!targetPro.kycApprovedByAdmin) {
      return { success: false, error: 'Votre dossier CNI doit d\'abord être approuvé par le Super Admin avant de procéder au paiement.' };
    }

    // Rule: First 20 administrators have FREE verification
    const verifiedProsCount = professionals.filter(p => p.isVerified).length;
    const isFreeForFirst20 = verifiedProsCount < 20;
    const feeAmount = isFreeForFirst20 ? 0 : CNI_VERIFICATION_FEE_XAF;

    let txRef = `VERIF-FREE-${Date.now()}`;

    if (feeAmount > 0) {
      const paymentResult = await initiateMomoPayment({
        amount: feeAmount,
        currency: 'XAF',
        operator: paymentMethod === 'MTN_MOMO' ? 'MTN Mobile Money' : 'Orange Money',
        phone,
        professionalId: proId,
        planTier: 'pro_monthly'
      });
      if (!paymentResult?.success || paymentResult?.status !== 'COMPLETED') {
        return { success: false, error: paymentResult?.error || 'Paiement non confirmé par un opérateur. Aucun badge vérifié ne sera activé.' };
      }
      txRef = paymentResult.transactionRef;

      const newTx: Transaction = {
        id: `tx-${Date.now()}`,
        reference: txRef,
        userId: currentUser?.id || 'usr-pro',
        professionalId: proId,
        amount: feeAmount,
        currency: 'XAF',
        paymentMethod,
        status: 'COMPLETED',
        providerReference: paymentResult.providerReference,
        createdAt: new Date().toISOString()
      };
      setTransactions(prev => [newTx, ...prev]);
    }

    const now = new Date().toISOString();
    const oneYearLater = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString();

    setProfessionals(prev => prev.map(p => {
      if (p.id === proId) {
        return {
          ...p,
          isVerified: true,
          verificationFeePaid: true,
          verificationPaymentRef: txRef,
          verifiedAt: now,
          verifiedExpiresAt: oneYearLater,
          verificationStatus: 'APPROVED'
        };
      }
      return p;
    }));

    if (currentUser) {
      setCurrentUser(prev => prev ? { ...prev, isVerified: true } : null);
    }

    addAudit('PAY_VERIFICATION_FEE', 'PROFESSIONAL', proId, `Frais de vérification (${feeAmount} FCFA) validés. Badge Vérifié actif jusqu'au ${oneYearLater}`);
    return { success: true, transactionRef: txRef };
  };

  const completeSellerKycAndPay = async (
    proId: string, 
    data: { 
      cniFullName: string; 
      cniNumber: string; 
      cniRectoUrl: string; 
      cniVersoUrl: string; 
      cniHoldingSelfieUrl: string; 
      paymentMethod: 'MTN_MOMO' | 'ORANGE_MONEY'; 
      phone: string;
      faceMatchScore: number;
    }
  ) => {
    return submitAntiFraudVerification(proId, {
      cniFullName: data.cniFullName,
      cniBirthDate: '1990-01-01',
      cniNumber: data.cniNumber,
      cniRectoUrl: data.cniRectoUrl,
      cniVersoUrl: data.cniVersoUrl,
      cniHoldingSelfieUrl: data.cniHoldingSelfieUrl,
      paymentMethod: data.paymentMethod,
      phone: data.phone
    });
  };

  // Categories CRUD (Super Admin)
  const addCategory = (category: Omit<Category, 'id'>) => {
    const newCat: Category = {
      ...category,
      id: `cat-${Date.now()}`,
      slug: category.slug || category.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      active: true,
      order: categories.length + 1
    };
    setCategories(prev => [...prev, newCat]);
    addAudit('ADD_CATEGORY', 'CATEGORY', newCat.id, `Catégorie créée : ${newCat.name}`);
  };

  const updateCategory = (id: string, updates: Partial<Category>) => {
    setCategories(prev => prev.map(c => c.id === id ? { ...c, ...updates } : c));
    addAudit('UPDATE_CATEGORY', 'CATEGORY', id, `Catégorie mise à jour`);
  };

  const deleteCategory = (id: string) => {
    setCategories(prev => prev.filter(c => c.id !== id));
    addAudit('DELETE_CATEGORY', 'CATEGORY', id, `Catégorie supprimée`);
  };

  // Register New Enterprise Modal & Multi-Enterprise Rule Check
  const registerNewEnterprise = (data: Partial<Professional>): { success: boolean; pro?: Professional; error?: string } => {
    if (!data.name || !data.category || !data.city) {
      return { success: false, error: 'Veuillez renseigner le nom, la catégorie et la ville de l\'entreprise.' };
    }

    // Anti-spam 85% similarity check
    const simCheck = checkEnterpriseNameSimilarity(data.name);
    if (!simCheck.isAllowed) {
      return { success: false, error: `Ce nom est trop similaire à "${simCheck.similarName}" (${simCheck.similarityScore}% de ressemblance). Anti-spam actif (+237).` };
    }

    const userId = currentUser?.id || 'user-pro-1';
    const check = canCreateNewEnterprise(userId);
    if (!check.canCreate) {
      return { success: false, error: check.reason || 'Création non autorisée.' };
    }

    const userPros = professionals.filter(p => p.userId === userId);
    const orderIndex = userPros.length + 1;

    const newProId = `pro-${Date.now()}`;
    const newPro: Professional = {
      id: newProId,
      userId,
      name: data.name,
      slug: data.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      category: data.category,
      subcategory: data.subcategory || 'Prestations & Services',
      description: data.description || 'Entreprise camerounaise certifiée sur PAGE_237',
      city: data.city,
      neighborhood: data.neighborhood || 'Centre-ville',
      address: data.address || `${data.city}, Cameroun`,
      phone: data.phone || currentUser?.phoneNumber || '+237 6 00 00 00 00',
      whatsapp: data.whatsapp || data.phone || currentUser?.phoneNumber || '+237 6 00 00 00 00',
      email: data.email || currentUser?.email || 'contact@page237.cm',
      logoUrl: data.logoUrl || 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=300&h=300&fit=crop&q=80',
      coverUrl: data.coverUrl || 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=1200&h=400&fit=crop&q=80',
      verificationStatus: check.requiresAdminApproval ? 'UNDER_REVIEW' : 'NOT_SUBMITTED',
      isVerified: false,
      rating: 5.0,
      reviewCount: 0,
      planTier: 'plan_3000',
      badgeMetal: 'BRONZE',
      businessHours: data.businessHours || 'Lun - Sam : 08h00 - 18h30',
      services: data.services || [
        {
          id: `srv-${Date.now()}-1`,
          professionalId: newProId,
          title: 'Consultation & Prestation Principale',
          description: 'Prise en charge professionnelle sur rendez-vous (+237)',
          priceXAF: 15000,
          durationMinutes: 60,
          category: data.category || 'Prestations',
        }
      ],
      enterpriseOrderIndex: orderIndex,
      approvalQueueStatus: check.requiresAdminApproval ? 'PENDING_SUPERADMIN' : 'APPROVED',
      cniEncrypted: true,
      createdAt: new Date().toISOString()
    };

    setProfessionals(prev => [newPro, ...prev]);
    setSelectedProId(newProId);

    // Registering a business must never grant administrative privileges.
    // The account remains a PROFESSIONAL; ADMIN/SUPER_ADMIN are assigned only
    // through a trusted administrative process.
    if (currentUser && currentUser.role === 'CLIENT') {
      setCurrentUser(prev => prev ? { ...prev, role: 'PROFESSIONAL' } : null);
    }

    addAudit('REGISTER_ENTERPRISE', 'PROFESSIONAL', newProId, `Nouvelle entreprise inscrite : ${newPro.name} (Rang : ${orderIndex})`);
    return { success: true, pro: newPro };
  };

  // Support Tickets (VIP Assistance direct with Super Admin)
  const createSupportTicket = (data: Omit<SupportTicket, 'id' | 'createdAt' | 'status'>) => {
    if (!currentUser || (currentUser.role !== 'PROFESSIONAL' && currentUser.role !== 'ADMIN' && currentUser.role !== 'SUPER_ADMIN')) {
      return { success: false, error: 'Seuls les vendeurs et administrateurs d\'entreprises peuvent solliciter une assistance directe avec le Super Admin.' };
    }

    // Find pro associated with this user to check subscription tier
    const userPro = professionals.find(p => p.userId === currentUser.id);
    const tier = userPro?.subscriptionTier || (userPro?.planTier === 'plan_10000' ? 'GOLD' : userPro?.planTier === 'plan_5000' ? 'SILVER' : 'BRONZE');

    // Quotas: BRONZE = 1/month, SILVER = 5/month, GOLD = unlimited
    const currentMonthTickets = supportTickets.filter(t => {
      if (t.userId !== currentUser.id) return false;
      const tDate = new Date(t.createdAt);
      const now = new Date();
      return tDate.getMonth() === now.getMonth() && tDate.getFullYear() === now.getFullYear();
    });

    if (tier === 'BRONZE' && currentMonthTickets.length >= 1) {
      return { 
        success: false, 
        error: 'Votre formule Gratuite / Bronze vous donne droit à 1 demande d\'assistance Super Admin par mois. Passez au forfait Pro / Argent (5/mois) ou Or (illimité) pour en soumettre davantage.' 
      };
    }

    if (tier === 'SILVER' && currentMonthTickets.length >= 5) {
      return { 
        success: false, 
        error: 'Votre formule Pro / Argent vous donne droit à 5 demandes d\'assistance par mois. Vous avez atteint votre quota mensuel. Passez au forfait Premium / Or pour des demandes illimitées.' 
      };
    }

    const newTicket: SupportTicket = {
      ...data,
      id: `tkt-${Date.now()}`,
      status: 'PENDING',
      createdAt: new Date().toISOString()
    };
    setSupportTickets(prev => [newTicket, ...prev]);

    // Persist in Firestore assistances collection
    try {
      if (db) {
        addDoc(collection(db, 'assistances'), {
          from: currentUser.id,
          senderName: data.senderName,
          senderEmail: data.senderEmail,
          senderPhone: data.senderPhone,
          entrepriseId: data.proId || userPro?.id || '',
          entrepriseName: data.proName || userPro?.name || '',
          category: data.category,
          subject: data.subject,
          message: data.message,
          statut: 'en_attente',
          abonnement: tier,
          createdAt: new Date().toISOString()
        }).catch(err => console.warn('Firestore assistances write error', err));
      }
    } catch (e) {
      console.warn('Firestore assistances error', e);
    }

    addAudit('CREATE_SUPPORT_TICKET', 'SUPPORT', newTicket.id, `Ticket créé par ${data.senderName} (${tier}) : ${data.subject}`);
    return { success: true, ticket: newTicket };
  };

  const replySupportTicket = (ticketId: string, reply: string, newStatus?: SupportTicket['status']) => {
    setSupportTickets(prev => prev.map(t => {
      if (t.id === ticketId) {
        return {
          ...t,
          adminReply: reply,
          status: newStatus || 'RESOLVED',
          repliedAt: new Date().toISOString()
        };
      }
      return t;
    }));
    addAudit('REPLY_SUPPORT_TICKET', 'SUPPORT', ticketId, `Réponse du Super Admin apportée au ticket`);
  };

  // Weekly Satisfaction Survey
  const submitWeeklyFeedback = (feedback: Omit<WeeklyPlatformFeedback, 'id' | 'createdAt'>) => {
    const newFeedback: WeeklyPlatformFeedback = {
      ...feedback,
      id: `fb-${Date.now()}`,
      createdAt: new Date().toISOString()
    };
    setWeeklyFeedbacks(prev => [newFeedback, ...prev]);
    try {
      localStorage.setItem('page237_last_feedback_date', new Date().toISOString());
    } catch (e) {}
    addAudit('SUBMIT_FEEDBACK', 'SURVEY', newFeedback.id, `Avis hebdomadaire reçu de ${feedback.userName} (${feedback.rating}/5)`);
  };

  const adminReviewVerification = (proId: string, status: Professional['verificationStatus'], reason?: string) => {
    setProfessionals(prev => prev.map(p => 
      p.id === proId ? {
        ...p,
        verificationStatus: status,
        isVerified: status === 'APPROVED',
        verificationDecisionReason: reason
      } : p
    ));
    addAudit('DECIDE_VERIFICATION', 'PROFESSIONAL', proId, `Décision: ${status}. Motif: ${reason || 'Conforme'}`);
  };

  // Vendor presentation video (strictly between 30 and 90 seconds like Alibaba)
  const updateVendorVideo = (proId: string, videoUrl: string, durationSeconds: number, title?: string) => {
    if (durationSeconds < 30 || durationSeconds > 90) {
      return { 
        success: false, 
        error: 'La durée de la vidéo de présentation doit obligatoirement être comprise entre 30 et 90 secondes (norme Alibaba).' 
      };
    }
    setProfessionals(prev => prev.map(p => {
      if (p.id === proId) {
        return {
          ...p,
          videoUrl,
          videoDurationSeconds: durationSeconds,
          videoTitle: title || 'Vidéo de présentation authentifiée',
          videoVerified: true
        };
      }
      return p;
    }));
    addAudit('UPDATE_VENDOR_VIDEO', 'PROFESSIONAL', proId, `Vidéo de présentation mise à jour (${durationSeconds}s)`);
    return { success: true };
  };

  // Super Admin Broadcast: send general announcement to all users and admins at once in 1 click
  const sendBroadcastMessage = (
    title: string, 
    content: string, 
    targetRole: BroadcastMessage['targetRole'] = 'ALL', 
    type: BroadcastMessage['type'] = 'ANNOUNCEMENT'
  ) => {
    const newBroadcast: BroadcastMessage = {
      id: `bcast-${Date.now()}`,
      senderId: currentUser?.id || 'usr-super-1',
      senderName: currentUser?.displayName || 'Bruno Spencer (Super Admin)',
      title,
      content,
      targetRole,
      type,
      createdAt: new Date().toISOString()
    };

    setBroadcasts(prev => [newBroadcast, ...prev]);
    soundManager.playMessageChime();
    setActiveNotification({
      id: `notif-broadcast-${Date.now()}`,
      title: `📢 Diffusion Générale: ${title}`,
      message: content,
      fromName: 'Super Admin PAGE_237'
    });
    addAudit('BROADCAST_MESSAGE', 'SYSTEM', newBroadcast.id, `Message général diffusé à [${targetRole}] : « ${title} »`);
  };

  // Mark single broadcast announcement as read by the current user
  const markBroadcastAsRead = (broadcastId: string) => {
    const readerId = currentUser?.id || 'visitor';
    setBroadcasts(prev => prev.map(b => {
      if (b.id !== broadcastId) return b;
      const readBy = b.readBy || [];
      if (readBy.includes(readerId)) return b;
      return { ...b, readBy: [...readBy, readerId] };
    }));
  };

  // Mark all broadcasts as read
  const markAllBroadcastsAsRead = () => {
    const readerId = currentUser?.id || 'visitor';
    setBroadcasts(prev => prev.map(b => {
      const readBy = b.readBy || [];
      if (readBy.includes(readerId)) return b;
      return { ...b, readBy: [...readBy, readerId] };
    }));
  };

  // Dynamic unread counter: decreases whenever user reads or dismisses an announcement
  const unreadBroadcastsCount = broadcasts.filter(b => {
    const readerId = currentUser?.id || 'visitor';
    return !(b.readBy || []).includes(readerId);
  }).length;

  // Toggle company active/suspended status (Super Admin direct control)
  const toggleProActive = (proId: string) => {
    setProfessionals(prev => prev.map(p => {
      if (p.id !== proId) return p;
      const nextActive = p.isActive === false ? true : false;
      addAudit('TOGGLE_PRO_STATUS', 'PROFESSIONAL', proId, nextActive ? 'Entreprise activée' : 'Entreprise désactivée (masquée du site)');
      return { ...p, isActive: nextActive };
    }));
  };

  // Super Admin proposes 5% Commission Partnership Contract
  const proposeCommissionContract = (proId: string) => {
    setProfessionals(prev => prev.map(p => {
      if (p.id !== proId) return p;
      return {
        ...p,
        contractStatus: 'PROPOSED',
        contractCommissionRate: 0.05,
        contractProposedAt: new Date().toISOString()
      };
    }));
    soundManager.playMessageChime();
    setActiveNotification({
      id: `notif-contract-${Date.now()}`,
      title: '💼 Proposition de Contrat Partenaire (5% Commission)',
      message: 'Le Super Admin vous propose un contrat de partenariat à 5% de commission par vente sans abonnement mensuel.',
      fromName: 'Super Admin PAGE_237'
    });
    addAudit('PROPOSE_CONTRACT', 'PROFESSIONAL', proId, 'Proposition contrat partenariat commission 5% envoyée');
  };

  // Enterprise accepts or rejects the 5% Commission Contract
  const respondToCommissionContract = (proId: string, accept: boolean) => {
    setProfessionals(prev => prev.map(p => {
      if (p.id !== proId) return p;
      if (accept) {
        return {
          ...p,
          contractStatus: 'ACCEPTED',
          contractCommissionRate: 0.05,
          contractAcceptedAt: new Date().toISOString(),
          isActive: true // Exempt from deactivation as long as sales flow through platform
        };
      } else {
        return {
          ...p,
          contractStatus: 'REJECTED'
        };
      }
    }));
    if (accept) {
      soundManager.playSuccessChime();
      setActiveNotification({
        id: `notif-contract-accepted-${Date.now()}`,
        title: '✅ Contrat Partenaire 5% Activé',
        message: 'Votre contrat de partenariat à 5% est actif. Toutes vos ventes doivent être traitées sur PAGE_237.',
        fromName: 'Système PAGE_237'
      });
      addAudit('ACCEPT_CONTRACT', 'PROFESSIONAL', proId, 'Contrat partenariat 5% commission accepté');
    } else {
      setActiveNotification({
        id: `notif-contract-rejected-${Date.now()}`,
        title: 'ℹ️ Contrat Décliné',
        message: 'Vous conservez votre formule d\'abonnement mensuel.',
        fromName: 'Système PAGE_237'
      });
      addAudit('REJECT_CONTRACT', 'PROFESSIONAL', proId, 'Contrat partenariat 5% commission décliné');
    }
  };

  const subscribeToPlan = async (
    proId: string, 
    planTier: 'plan_10000' | 'plan_5000' | 'plan_3000' | 'pro_monthly' | 'pro_quarterly' | 'pro_annual', 
    method: 'MTN_MOMO' | 'ORANGE_MONEY', 
    phone: string
  ): Promise<{ success: boolean; error?: string }> => {
    const amounts: Record<string, { xaf: number; duration: 'MONTHLY' | 'QUARTERLY' | 'ANNUAL'; days: number; name: string }> = {
      plan_10000: { xaf: 10000, duration: 'MONTHLY', days: 30, name: 'Plan Élite (10 000 FCFA/mois)' },
      plan_5000: { xaf: 5000, duration: 'MONTHLY', days: 30, name: 'Plan Business (5 000 FCFA/mois)' },
      plan_3000: { xaf: 3000, duration: 'MONTHLY', days: 30, name: 'Plan Standard (3 000 FCFA/mois)' },
      pro_monthly: { xaf: 10000, duration: 'MONTHLY', days: 30, name: 'Plan Élite (10 000 FCFA/mois)' },
      pro_quarterly: { xaf: 40000, duration: 'QUARTERLY', days: 90, name: 'Pro Trimestriel' },
      pro_annual: { xaf: 150000, duration: 'ANNUAL', days: 365, name: 'Pro Annuel' },
    };

    const planConfig = amounts[planTier];
    if (!planConfig) return { success: false, error: 'Formule d\'abonnement non reconnue' };

    // Initiate payment via server-side Mobile Money gateway
    const paymentResult = await initiateMomoPayment({
      amount: planConfig.xaf,
      currency: 'XAF',
      operator: method === 'MTN_MOMO' ? 'MTN Mobile Money' : 'Orange Money',
      phone,
      professionalId: proId,
      planTier: 'pro_monthly'
    });

    if (!paymentResult || !paymentResult.success) {
      return { success: false, error: paymentResult?.error || 'Échec de la transaction Mobile Money' };
    }

    const now = new Date();
    const end = new Date(now.getTime() + planConfig.days * 86400000);
    const graceEnd = new Date(end.getTime() + 7 * 86400000); // 7-day grace period as mandated

    const newSub: Subscription = {
      id: `sub-${Date.now()}`,
      professionalId: proId,
      planId: `plan-${planTier}`,
      planName: planConfig.name,
      duration: planConfig.duration,
      amountXAF: planConfig.xaf,
      currency: 'XAF',
      startDate: now.toISOString(),
      endDate: end.toISOString(),
      gracePeriodEndDate: graceEnd.toISOString(),
      status: 'ACTIVE',
      paymentStatus: 'PAID',
      createdAt: now.toISOString()
    };

    const newTx: Transaction = {
      id: `tx-${Date.now()}`,
      reference: paymentResult.transactionRef,
      userId: currentUser?.id || 'usr-pro',
      professionalId: proId,
      amount: planConfig.xaf,
      currency: 'XAF',
      paymentMethod: method,
      status: 'COMPLETED',
      providerReference: paymentResult.providerReference,
      createdAt: now.toISOString()
    };

    const newInv: Invoice = {
      id: `inv-${Date.now()}`,
      invoiceNumber: paymentResult.invoiceNumber,
      userId: currentUser?.id || 'usr-pro',
      professionalId: proId,
      professionalName: professionals.find(p => p.id === proId)?.name || 'Entreprise',
      recipientName: professionals.find(p => p.id === proId)?.name || 'Entreprise',
      description: `Abonnement ${newSub.planName} PAGE_237`,
      amount: planConfig.xaf,
      currency: 'XAF',
      status: 'PAID',
      paymentMethod: method,
      consumedStatus: 'CONSOMME',
      consumedAt: now.toISOString(),
      consumedBy: 'Super Admin PAGE_237 (+237 698393507)',
      qrCodeData: `PAGE237|${paymentResult.invoiceNumber}|${proId}|${planConfig.xaf}|CONSOMME|SUB`,
      createdAt: now.toISOString()
    };

    setSubscriptions(prev => [newSub, ...prev]);
    setTransactions(prev => [newTx, ...prev]);
    setInvoices(prev => [newInv, ...prev]);

    setProfessionals(prev => prev.map(p => 
      p.id === proId ? { 
        ...p, 
        planTier, 
        planExpiresAt: end.toISOString(),
        isActive: true,
        gracePeriodExpiresAt: new Date(end.getTime() + 7 * 86400000).toISOString()
      } : p
    ));

    addAudit('SUBSCRIBE_PLAN', 'SUBSCRIPTION', newSub.id, `Souscription ${newSub.planName} (${planConfig.xaf} XAF) via ${method}`);
    return { success: true };
  };

  const createCampaign = (data: Omit<AdvertisingCampaign, 'id' | 'createdAt' | 'status' | 'clicksCount' | 'impressionsCount'>) => {
    const newCamp: AdvertisingCampaign = {
      ...data,
      id: `camp-${Date.now()}`,
      status: 'PENDING_APPROVAL',
      clicksCount: 0,
      impressionsCount: 0,
      createdAt: new Date().toISOString()
    };
    setCampaigns(prev => [newCamp, ...prev]);
    addAudit('CREATE_CAMPAIGN', 'CAMPAIGN', newCamp.id, `Campagne soumise: ${data.title}`);
  };

  const adminApproveCampaign = (campId: string, approved: boolean) => {
    setCampaigns(prev => prev.map(c => 
      c.id === campId ? { ...c, status: approved ? 'ACTIVE' : 'REJECTED' } : c
    ));
    addAudit('APPROVE_CAMPAIGN', 'CAMPAIGN', campId, approved ? 'Campagne activée' : 'Campagne rejetée');
  };

  const createReport = (targetType: ModerationReport['targetType'], targetId: string, targetTitle: string, reason: string) => {
    const newRep: ModerationReport = {
      id: `rep-${Date.now()}`,
      reporterId: currentUser?.id || 'anon',
      reporterName: currentUser?.displayName || 'Utilisateur',
      targetType,
      targetId,
      targetTitle,
      reason,
      status: 'PENDING',
      createdAt: new Date().toISOString()
    };
    setReports(prev => [newRep, ...prev]);
  };

  const resolveReport = (reportId: string, notes: string) => {
    setReports(prev => prev.map(r => 
      r.id === reportId ? { ...r, status: 'ACTION_TAKEN', decisionNotes: notes } : r
    ));
    addAudit('RESOLVE_REPORT', 'MODERATION', reportId, `Signalement traité: ${notes}`);
  };

  const updateProfessionalProfile = (proId: string, updates: Partial<Professional>) => {
    setProfessionals(prev => prev.map(p => p.id === proId ? { ...p, ...updates } : p));
    addAudit('UPDATE_PROFILE', 'PROFESSIONAL', proId, 'Profil mis à jour');
  };

  const addServiceToPro = (proId: string, service: Omit<Professional['services'][0], 'id'>) => {
    const newSrv = { ...service, id: `srv-${Date.now()}` };
    setProfessionals(prev => prev.map(p => 
      p.id === proId ? { ...p, services: [...p.services, newSrv] } : p
    ));
  };

  const deleteServiceFromPro = (proId: string, serviceId: string) => {
    setProfessionals(prev => prev.map(p => 
      p.id === proId ? { ...p, services: p.services.filter(s => s.id !== serviceId) } : p
    ));
  };

  const updateHeroSlides = (newSlides: HeroSlide[]) => {
    setHeroSlides(newSlides);
    try {
      localStorage.setItem('page237_hero_slides', JSON.stringify(newSlides));
    } catch (e) {}
    addAudit('UPDATE_HERO_SLIDES', 'SYSTEM', 'HERO_SLIDES', 'Mise à jour des photos du diaporama des villes du Cameroun');
  };

  const updateHeroSlide = (id: string, updates: Partial<HeroSlide>) => {
    setHeroSlides(prev => {
      const updated = prev.map(s => s.id === id ? { ...s, ...updates } : s);
      try {
        localStorage.setItem('page237_hero_slides', JSON.stringify(updated));
      } catch (e) {}
      return updated;
    });
    addAudit('UPDATE_HERO_SLIDE', 'SYSTEM', id, 'Modification d\'une photo du diaporama');
  };

  const addHeroSlide = (slide: Omit<HeroSlide, 'id'>) => {
    const newSlide: HeroSlide = {
      ...slide,
      id: `slide-${Date.now()}`
    };
    setHeroSlides(prev => {
      const updated = [...prev, newSlide];
      try {
        localStorage.setItem('page237_hero_slides', JSON.stringify(updated));
      } catch (e) {}
      return updated;
    });
    addAudit('ADD_HERO_SLIDE', 'SYSTEM', newSlide.id, `Ajout d'une photo de ville : ${newSlide.title} (${newSlide.city})`);
  };

  const deleteHeroSlide = (id: string) => {
    setHeroSlides(prev => {
      const updated = prev.filter(s => s.id !== id);
      try {
        localStorage.setItem('page237_hero_slides', JSON.stringify(updated));
      } catch (e) {}
      return updated;
    });
    addAudit('DELETE_HERO_SLIDE', 'SYSTEM', id, 'Suppression d\'une photo du diaporama');
  };

  // Rule 1 & Governance: Multi-Enterprise Approval & Free Verification for first 20 Admins
  const canCreateNewEnterprise = (userId: string) => {
    const userPros = professionals.filter(p => p.userId === userId || p.id === userId);
    const count = userPros.length;
    if (count === 0) {
      return { canCreate: true, requiresVerification: false, requiresAdminApproval: false };
    }
    if (count === 1) {
      const isFirstVerified = userPros[0].isVerified;
      if (!isFirstVerified) {
        return { 
          canCreate: false, 
          reason: 'Pour enregistrer une deuxième entreprise, vous devez d\'abord faire vérifier votre première entreprise.', 
          requiresVerification: true,
          requiresAdminApproval: false
        };
      }
      return { canCreate: true, requiresVerification: true, requiresAdminApproval: false };
    }
    return { 
      canCreate: true, 
      requiresVerification: true, 
      requiresAdminApproval: true, 
      reason: 'À partir de la 3ème entreprise, chaque enregistrement doit être validé manuellement par le Super Administrateur.' 
    };
  };

  const approvePendingEnterprise = (proId: string) => {
    setProfessionals(prev => prev.map(p => {
      if (p.id === proId) {
        return {
          ...p,
          approvalQueueStatus: 'APPROVED' as const,
          isVerified: true, // Validated admin enterprises are auto-verified
          verifiedExpiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
          verificationStatus: 'APPROVED' as const
        };
      }
      return p;
    }));
    addAudit('APPROVE_ENTERPRISE', 'PROFESSIONAL', proId, 'Approbation manuelle multi-entreprise et certification automatique par le Super Admin');
  };

  // Rule 2: Push Notifications with Sound and Vibration
  const [pushNotificationPermission, setPushNotificationPermission] = useState<NotificationPermission | 'unsupported'>('default');

  useEffect(() => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      setPushNotificationPermission(Notification.permission);
    } else {
      setPushNotificationPermission('unsupported');
    }
  }, []);

  const requestPushPermission = async (): Promise<boolean> => {
    if (typeof window === 'undefined' || !('Notification' in window)) return false;
    try {
      const perm = await Notification.requestPermission();
      setPushNotificationPermission(perm);
      if (perm === 'granted') {
        sendPushNotification('🔔 Notifications activées', 'Vous recevrez désormais les alertes de nouveaux messages clients même en arrière-plan !');
        return true;
      }
      return false;
    } catch (e) {
      console.error('Notification permission error', e);
      return false;
    }
  };

  const sendPushNotification = (title: string, body: string) => {
    soundManager.playMessageChime();
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      try {
        navigator.vibrate([200, 100, 200]);
      } catch (e) {}
    }
    if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
      try {
        new Notification(title, {
          body,
          icon: '/favicon.ico'
        });
      } catch (e) {
        console.warn('Push notification error', e);
      }
    }
  };

  // Rule 3: Auto-Reply with 24h cooldown per client
  const triggerAutoReply = (proId: string, clientId: string, clientMsg: string): { sent: boolean; reason?: string } => {
    const pro = professionals.find(p => p.id === proId);
    if (!pro) return { sent: false, reason: 'Professionnel non trouvé' };

    const planTier = pro.planTier || 'plan_3000';
    const maxReplies = planTier === 'plan_10000' ? 999999 : (planTier === 'plan_5000' ? 1000 : (planTier === 'plan_3000' ? 100 : 10));

    if ((pro.autoRepliesUsed || 0) >= maxReplies) {
      return { sent: false, reason: 'Quota de réponses automatiques mensuel atteint pour votre pack' };
    }

    const history = pro.autoReplyHistory || {};
    const lastSentIso = history[clientId];
    if (lastSentIso) {
      const diffMs = Date.now() - new Date(lastSentIso).getTime();
      const hoursPassed = diffMs / (1000 * 60 * 60);
      if (hoursPassed < 24) {
        return { sent: false, reason: `Délai de 24h non écoulé pour ce client (dernière réponse il y a ${Math.round(hoursPassed)}h)` };
      }
    }

    const replyText = `Bonjour ! Merci d'avoir contacté ${pro.name}. Nous sommes actuellement indisponibles, mais nous répondrons à votre message dès notre retour en ligne. Pour toute urgence : ${pro.phone || pro.whatsapp || ''}.`;
    
    // Send message to conversation
    const existingConvo = conversations.find(c => 
      c.professionalId === proId ||
      c.participantIds?.includes(clientId)
    );

    if (existingConvo) {
      const autoMsg: Message = {
        id: `msg-autoreply-${Date.now()}`,
        conversationId: existingConvo.id,
        senderId: proId,
        senderName: pro.name,
        text: replyText,
        createdAt: new Date().toISOString()
      };
      setMessages(prev => [...prev, autoMsg]);
      setConversations(prev => prev.map(c => c.id === existingConvo.id ? { ...c, lastMessageText: replyText, lastMessageAt: autoMsg.createdAt } : c));
    }

    // Update Pro state
    setProfessionals(prev => prev.map(p => {
      if (p.id === proId) {
        return {
          ...p,
          autoRepliesUsed: (p.autoRepliesUsed || 0) + 1,
          autoReplyHistory: {
            ...(p.autoReplyHistory || {}),
            [clientId]: new Date().toISOString()
          }
        };
      }
      return p;
    }));

    return { sent: true };
  };

  // Rule 4: Anti-Spam (85% similarity check) & Anti-Resale (1-year free re-verification)
  const checkEnterpriseNameSimilarity = (name: string, excludeProId?: string): { isAllowed: boolean; similarName?: string; similarityScore: number } => {
    const clean = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
    const target = clean(name);
    if (!target) return { isAllowed: true, similarityScore: 0 };
    
    for (const p of professionals) {
      if (excludeProId && p.id === excludeProId) continue;
      const existing = clean(p.name);
      if (!existing) continue;
      
      const maxLen = Math.max(target.length, existing.length);
      if (maxLen === 0) continue;
      
      const track = Array(existing.length + 1).fill(null).map(() =>
        Array(target.length + 1).fill(null));
      for (let i = 0; i <= target.length; i += 1) { track[0][i] = i; }
      for (let j = 0; j <= existing.length; j += 1) { track[j][0] = j; }
      for (let j = 1; j <= existing.length; j += 1) {
        for (let i = 1; i <= target.length; i += 1) {
          const indicator = target[i - 1] === existing[j - 1] ? 0 : 1;
          track[j][i] = Math.min(
            track[j][i - 1] + 1,
            track[j - 1][i] + 1,
            track[j - 1][i - 1] + indicator,
          );
        }
      }
      const dist = track[existing.length][target.length];
      const similarity = 1 - (dist / maxLen);
      
      if (similarity >= 0.85) {
        return {
          isAllowed: false,
          similarName: p.name,
          similarityScore: Math.round(similarity * 100)
        };
      }
    }
    return { isAllowed: true, similarityScore: 0 };
  };

  const updateProSensitiveInfo = (proId: string, updates: Partial<Professional>) => {
    const pro = professionals.find(p => p.id === proId);
    if (!pro) return { requiresReverification: false, feeWaived: false, message: 'Pro non trouvé' };

    const isSensitiveChanged = (
      (updates.whatsapp && updates.whatsapp !== pro.whatsapp) ||
      (updates.phone && updates.phone !== pro.phone) ||
      (updates.name && updates.name !== pro.name)
    );

    if (isSensitiveChanged) {
      const oneYearAgo = Date.now() - 365 * 24 * 60 * 60 * 1000;
      const lastPaid = pro.lastPaidVerificationAt ? new Date(pro.lastPaidVerificationAt).getTime() : 0;
      const feeWaived = lastPaid > oneYearAgo;

      setProfessionals(prev => prev.map(p => {
        if (p.id === proId) {
          return {
            ...p,
            ...updates,
            isVerified: false,
            verificationStatus: 'PENDING'
          };
        }
        return p;
      }));

      addAudit('UPDATE_SENSITIVE_INFO', 'PROFESSIONAL', proId, 
        `Modification info sensible (nom/tél/whatsapp). Re-vérification requise. Frais offerts : ${feeWaived ? 'OUI (sous garantie 1 an)' : 'NON (1 an dépassé)'}`);

      return {
        requiresReverification: true,
        feeWaived,
        message: feeWaived
          ? 'Vos informations sensibles ont été modifiées. Par mesure de sécurité anti-revente, une re-vérification d\'identité est requise, mais les frais de 2 500 FCFA sont OFFERTS car votre vérification annuelle est toujours valide !'
          : 'Vos informations sensibles ont été modifiées. Une re-vérification d\'identité avec renouvellement des frais annuels (2 500 FCFA) est requise.'
      };
    } else {
      updateProfessionalProfile(proId, updates);
      return {
        requiresReverification: false,
        feeWaived: false,
        message: 'Profil mis à jour avec succès.'
      };
    }
  };

  // Rule 5: CNI Photos Encryption with PIN 0606
  const [isCniUnlocked, setIsCniUnlocked] = useState(false);
  const [cniPinError, setCniPinError] = useState<string | null>(null);

  const unlockCniWithPin = (pin: string): boolean => {
    if (pin.trim() === '0606') {
      setIsCniUnlocked(true);
      setCniPinError(null);
      addAudit('UNLOCK_CNI_VAULT', 'SECURITY', 'CNI_VAULT', 'Déchiffrement sécurisé des pièces d\'identité CNI par le Super Admin (PIN 0606 validé)');
      return true;
    } else {
      setCniPinError('Code PIN de sécurité incorrect. Accès aux CNI cryptées refusé.');
      return false;
    }
  };

  const lockCni = () => {
    setIsCniUnlocked(false);
    setCniPinError(null);
  };

  // Rule 6: Facebook & Instagram Ads (12 items)
  const [socialAdsSettings, setSocialAdsSettings] = useState<import('../types').SocialAdsSettings>(() => {
    try {
      const saved = localStorage.getItem('page237_social_ads');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return {
      isActive: true,
      mode: 'LAUNCH_MONTH_RANDOM',
      weekNumber: 1,
      selectedServiceIds: [],
      lastRotatedAt: new Date().toISOString(),
      autoRotateWeekly: true
    };
  });

  const toggleSocialAdsActive = () => {
    setSocialAdsSettings(prev => {
      const updated = { ...prev, isActive: !prev.isActive };
      try {
        localStorage.setItem('page237_social_ads', JSON.stringify(updated));
      } catch (e) {}
      return updated;
    });
  };

  const setSocialAdsMode = (mode: import('../types').SocialAdsSettings['mode']) => {
    setSocialAdsSettings(prev => {
      const updated = { ...prev, mode };
      try {
        localStorage.setItem('page237_social_ads', JSON.stringify(updated));
      } catch (e) {}
      return updated;
    });
  };

  const rotateSocialAdsProducts = () => {
    const allServices: { id: string; pro: Professional; title: string; priceXAF: number }[] = [];
    professionals.forEach(p => {
      if (p.isSuspended) return;
      p.services.forEach(s => {
        if (!s.isHiddenByAdmin) {
          allServices.push({ id: s.id, pro: p, title: s.title, priceXAF: s.priceXAF });
        }
      });
    });

    let selectedIds: string[] = [];

    if (socialAdsSettings.mode === 'ELITE_PRIORITY') {
      const eliteServices = allServices.filter(s => s.pro.planTier === 'plan_10000');
      const proServices = allServices.filter(s => s.pro.planTier === 'plan_5000');
      const standardServices = allServices.filter(s => s.pro.planTier === 'plan_3000');
      const otherServices = allServices.filter(s => !['plan_10000', 'plan_5000', 'plan_3000'].includes(s.pro.planTier || ''));

      const combined = [...eliteServices, ...proServices, ...standardServices, ...otherServices];
      selectedIds = combined.slice(0, 12).map(s => s.id);
    } else {
      const paidServices = allServices.filter(s => s.pro.planTier && s.pro.planTier !== 'free');
      const freeServices = allServices.filter(s => !s.pro.planTier || s.pro.planTier === 'free');

      const shuffle = <T,>(arr: T[]): T[] => [...arr].sort(() => 0.5 - Math.random());
      const selected = [...shuffle(paidServices), ...shuffle(freeServices)].slice(0, 12);
      selectedIds = selected.map(s => s.id);
    }

    setSocialAdsSettings(prev => {
      const updated = {
        ...prev,
        selectedServiceIds: selectedIds,
        lastRotatedAt: new Date().toISOString()
      };
      try {
        localStorage.setItem('page237_social_ads', JSON.stringify(updated));
      } catch (e) {}
      return updated;
    });

    addAudit('ROTATE_SOCIAL_ADS', 'MARKETING', 'FACEBOOK_INSTAGRAM', `Rotation des 12 produits sponsorisés Facebook & Instagram (${selectedIds.length} produits)`);
  };

  // Rule 9 & 10: Super Admin Total Governance (Block Users, Suspend Pros, Moderate Offers)
  const [allUsers, setAllUsers] = useState<Record<string, User>>(() => {
    return {
      ...DEMO_USERS,
      'usr-client-2': { id: 'usr-client-2', email: 'jean.ebone@gmail.com', displayName: 'Jean Eboné', role: 'CLIENT', phoneNumber: '+237 6 70 88 99 00', isVerified: true, createdAt: '2025-01-12T10:00:00Z' },
      'usr-pro-2': { id: 'usr-pro-2', email: 'tech.douala@gmail.com', displayName: 'Marcelle Fotso (HighTech Akwa)', role: 'PROFESSIONAL', phoneNumber: '+237 6 99 33 22 11', isVerified: true, createdAt: '2025-01-14T08:00:00Z' }
    };
  });

  const toggleUserBlocked = (userId: string, reason = 'Violation des conditions d\'utilisation de la plateforme') => {
    setAllUsers(prev => {
      const existing = prev[userId];
      if (!existing) return prev;
      const isNowBlocked = !existing.isBlocked;
      const updated = {
        ...prev,
        [userId]: {
          ...existing,
          isBlocked: isNowBlocked,
          blockedReason: isNowBlocked ? reason : undefined,
          blockedAt: isNowBlocked ? new Date().toISOString() : undefined
        }
      };
      return updated;
    });
    addAudit('TOGGLE_USER_BLOCK', 'USER', userId, `Blocage utilisateur modifié : ${userId} (${reason})`);
  };

  const toggleProSuspension = (proId: string, reason = 'Activité suspecte ou signalement abusif') => {
    setProfessionals(prev => prev.map(p => {
      if (p.id === proId) {
        const isNowSuspended = !p.isSuspended;
        return {
          ...p,
          isSuspended: isNowSuspended,
          isActive: !isNowSuspended
        };
      }
      return p;
    }));
    addAudit('TOGGLE_PRO_SUSPENSION', 'PROFESSIONAL', proId, `Suspension entreprise modifiée : ${proId} (${reason})`);
  };

  const toggleServiceHidden = (serviceId: string, reason = 'Contenu non conforme') => {
    setProfessionals(prev => prev.map(p => {
      const hasService = p.services.some(s => s.id === serviceId);
      if (!hasService) return p;
      return {
        ...p,
        services: p.services.map(s => {
          if (s.id === serviceId) {
            const isNowHidden = !s.isHiddenByAdmin;
            return {
              ...s,
              isHiddenByAdmin: isNowHidden,
              hiddenReason: isNowHidden ? reason : undefined
            };
          }
          return s;
        })
      };
    }));
    addAudit('TOGGLE_SERVICE_HIDDEN', 'SERVICE', serviceId, `Offre masquée/restaurée par Super Admin (${reason})`);
  };

  return (
    <AppContext.Provider value={{
      currentUser,
      setCurrentUser,
      switchRole,
      activeView,
      setActiveView,
      selectedProId,
      setSelectedProId,
      categories,
      professionals,
      bookings,
      quoteRequests,
      reviews,
      conversations,
      messages,
      subscriptions,
      transactions,
      invoices,
      campaigns,
      clickStats,
      reports,
      auditLogs,
      favorites,
      favoritePostIds,
      togglePostFavorite,
      isPostFavorite,
      completeSellerKycAndPay,
      searchQuery,
      setSearchQuery,
      selectedCity,
      setSelectedCity,
      selectedCategory,
      setSelectedCategory,
      selectedNeighborhood,
      setSelectedNeighborhood,
      verifiedOnly,
      setVerifiedOnly,
      sortBy,
      setSortBy,
      toggleFavorite,
      logInteraction,
      createBooking,
      updateBookingStatus,
      createQuoteRequest,
      answerQuoteRequest,
      createReview,
      replyToReview,
      sendMessage,
      submitProVerification,
      adminReviewVerification,
      subscribeToPlan,
      createCampaign,
      adminApproveCampaign,
      createReport,
      resolveReport,
      addAudit,
      updateProfessionalProfile,
      addServiceToPro,
      deleteServiceFromPro,
      isChatDrawerOpen,
      setIsChatDrawerOpen,
      activeChatRecipient,
      setActiveChatRecipient,
      unreadMessagesCount,
      activeNotification,
      dismissNotification,
      markConversationAsRead,
      markAllConversationsAsRead,
      openChatWith,
      validateAndConsumeInvoice,
      updateProCoordinates,
      locationModalState,
      openLocationModal,
      closeLocationModal,
      broadcasts,
      sendBroadcastMessage,
      markBroadcastAsRead,
      markAllBroadcastsAsRead,
      unreadBroadcastsCount,
      toggleProActive,
      proposeCommissionContract,
      respondToCommissionContract,
      submitAntiFraudVerification,
      updateVendorVideo,
      heroSlides,
      updateHeroSlides,
      updateHeroSlide,
      addHeroSlide,
      deleteHeroSlide,
      approvePendingEnterprise,
      canCreateNewEnterprise,
      pushNotificationPermission,
      requestPushPermission,
      sendPushNotification,
      triggerAutoReply,
      checkEnterpriseNameSimilarity,
      updateProSensitiveInfo,
      isCniUnlocked,
      cniPinError,
      unlockCniWithPin,
      lockCni,
      socialAdsSettings,
      toggleSocialAdsActive,
      rotateSocialAdsProducts,
      setSocialAdsMode,
      allUsers,
      toggleUserBlocked,
      toggleProSuspension,
      toggleServiceHidden,
      addCategory,
      updateCategory,
      deleteCategory,
      isRegisterEnterpriseModalOpen,
      setIsRegisterEnterpriseModalOpen,
      registerNewEnterprise,
      adminApproveVerificationKyc,
      adminRejectVerificationKyc,
      payVerificationFee,
      supportTickets,
      createSupportTicket,
      replySupportTicket,
      weeklyFeedbacks,
      submitWeeklyFeedback,
      isWeeklyFeedbackOpen,
      setIsWeeklyFeedbackOpen
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within an AppProvider');
  return context;
};
