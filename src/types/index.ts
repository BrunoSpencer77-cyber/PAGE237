export type UserRole = 
  | 'VISITOR' 
  | 'CLIENT' 
  | 'PROFESSIONAL' 
  | 'MODERATOR' 
  | 'ADMIN' 
  | 'SUPER_ADMIN';

export type VerificationStatus = 
  | 'NOT_SUBMITTED' 
  | 'PENDING' 
  | 'UNDER_REVIEW' 
  | 'IN_REVIEW'
  | 'INFO_REQUESTED' 
  | 'APPROVED' 
  | 'REJECTED' 
  | 'SUSPENDED';

export type BookingStatus = 
  | 'PENDING' 
  | 'ACCEPTED' 
  | 'REJECTED' 
  | 'CANCELLED' 
  | 'COMPLETED';

export type SubscriptionDuration = 'MONTHLY' | 'QUARTERLY' | 'ANNUAL';

export type SubscriptionStatus = 'ACTIVE' | 'GRACE_PERIOD' | 'SUSPENDED' | 'EXPIRED';

export type PaymentMethod = 'MTN_MOMO' | 'ORANGE_MONEY' | 'CASH' | 'BANK_TRANSFER';

export type TransactionStatus = 'PENDING' | 'COMPLETED' | 'FAILED' | 'REFUNDED';

export interface User {
  id: string;
  email: string;
  displayName: string;
  role: UserRole;
  phoneNumber?: string;
  photoURL?: string;
  coverURL?: string;
  isVerified?: boolean;
  isBlocked?: boolean;
  blockedReason?: string;
  blockedAt?: string;
  adminNumber?: number; // 1 to 20 for free verification for first 20 admins
  createdAt: string;
}

export interface ServiceItem {
  id: string;
  professionalId: string;
  title: string;
  description: string;
  priceXAF: number;
  durationMinutes: number;
  isQuoteRequired?: boolean;
  category: string;
  images?: string[];
  featuredImage?: string;
  capacity?: string;
  offerDetails?: string[];
  isHiddenByAdmin?: boolean;
  hiddenReason?: string;
  isFeaturedInFacebookAds?: boolean;
}

export interface Establishment {
  id: string;
  professionalId: string;
  name: string;
  address: string;
  city: string;
  neighborhood: string;
  phone: string;
  isPrimary: boolean;
}

export type PlanMetalTier = 'BRONZE' | 'ARGENT' | 'OR' | 'EMPIRE';

export interface Professional {
  id: string;
  userId: string;
  name: string;
  slug: string;
  category: string;
  subcategory?: string;
  description: string;
  city: string;
  neighborhood: string;
  address: string;
  phone: string;
  whatsapp?: string;
  email: string;
  website?: string;
  logoUrl?: string;
  coverUrl?: string;
  verificationStatus: VerificationStatus;
  verificationDecisionReason?: string;
  verificationSubmittedAt?: string;
  verificationRequestedAt?: string;
  verificationDocuments?: {
    rccmOrNiu?: string;
    idCardDoc?: string;
    businessPermit?: string;
  };
  isVerified: boolean;
  rating: number;
  reviewCount: number;
  planTier: 'free' | 'pro_monthly' | 'pro_quarterly' | 'pro_annual' | 'plan_10000' | 'plan_5000' | 'plan_3000' | 'grouped_silver_36k' | 'grouped_prestige_60k' | 'grouped_empire_80k';
  badgeMetal?: 'BRONZE' | 'ARGENT' | 'OR' | 'EMPIRE';
  subscriptionTier?: 'BRONZE' | 'SILVER' | 'GOLD';
  planExpiresAt?: string;
  isSponsored?: boolean;
  businessHours: string;
  services: ServiceItem[];
  establishments?: Establishment[];
  latitude?: number;
  longitude?: number;
  mapAddress?: string;
  // Authentic vendor video (60s to 90s, Alibaba style)
  videoUrl?: string;
  videoDurationSeconds?: number;
  videoTitle?: string;
  videoVerified?: boolean;
  // Anti-fraud document d'identité identity verification
  cniFullName?: string;
  cniBirthDate?: string;
  cniNumber?: string;
  cniRectoUrl?: string;
  cniVersoUrl?: string;
  cniHoldingSelfieUrl?: string;
  kycApprovalStatus?: 'NONE' | 'PENDING' | 'APPROVED' | 'REJECTED';
  kycApprovedByAdmin?: boolean;
  kycSubmittedAt?: string;
  kycReviewedAt?: string;
  verificationFeePaid?: boolean;
  verificationPaymentRef?: string;
  verifiedAt?: string;
  verifiedExpiresAt?: string; // 1 year validity
  lastPaidVerificationAt?: string; // for anti-resale sensitive info updates
  cniEncrypted?: boolean; // Encrypted in DB, unlocked only by Super Admin with PIN 0606
  // Multi-enterprise governance
  enterpriseOrderIndex?: number; // 1 = 1ère, 2 = 2ème (auto-vérif requise), 3+ = approbation Super Admin requise
  approvalQueueStatus?: 'PENDING_SUPERADMIN' | 'APPROVED' | 'REJECTED';
  isSuspended?: boolean;
  suspendedReason?: string;
  suspendedAt?: string;
  // Auto-reply tracking (max once per client every 24h)
  autoRepliesUsed?: number;
  autoReplyHistory?: Record<string, string>; // clientId -> lastReplyISO
  // Telephonic click tracking
  phoneClicksCount?: number;
  whatsappClicksCount?: number;
  // Active status (false if 1 month + 7 days grace passed without subscription or contract)
  isActive?: boolean;
  trialExpiresAt?: string;
  gracePeriodExpiresAt?: string;
  // 5% Commission Partnership Contract (alternative to subscription)
  contractStatus?: 'NONE' | 'PROPOSED' | 'ACCEPTED' | 'REJECTED';
  contractCommissionRate?: number; // 0.05 (5%)
  contractProposedAt?: string;
  contractAcceptedAt?: string;
  contractSalesTotalXAF?: number;
  contractCommissionOwedXAF?: number;
  contractCommissionPaidXAF?: number;
  createdAt: string;
  updatedAt?: string;
  _relevance_score?: number;
}

export interface Booking {
  id: string;
  clientId: string;
  professionalId: string;
  serviceId: string;
  serviceName: string;
  date: string;
  time: string;
  clientName: string;
  clientPhone: string;
  notes?: string;
  status: BookingStatus;
  paymentStatus?: 'UNPAID' | 'PAID_DEPOSIT' | 'PAID_FULL';
  paymentMethod?: 'ORANGE_MONEY' | 'MTN_MOMO' | 'CASH';
  paidAmountXAF?: number;
  transactionRef?: string;
  createdAt: string;
}

export interface QuoteRequest {
  id: string;
  clientId: string;
  professionalId: string;
  serviceTitle: string;
  description: string;
  budgetXAF?: number;
  clientName: string;
  clientPhone: string;
  clientEmail?: string;
  status: 'PENDING' | 'ANSWERED' | 'CLOSED';
  replyNotes?: string;
  createdAt: string;
}

export interface Review {
  id: string;
  clientId: string;
  clientName: string;
  professionalId: string;
  rating: number;
  comment: string;
  proReply?: string;
  status: 'APPROVED' | 'PENDING' | 'FLAGGED' | 'HIDDEN';
  createdAt: string;
}

export interface Conversation {
  id: string;
  participantIds: string[];
  participantNames?: Record<string, string>;
  participantAvatars?: Record<string, string>;
  participantRoles?: Record<string, string>;
  professionalId?: string;
  lastMessageText: string;
  lastMessageAt: string;
  unreadCount?: number;
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  senderName: string;
  text: string;
  createdAt: string;
}

export interface Subscription {
  id: string;
  professionalId: string;
  professionalName?: string;
  planId: string;
  planName: string;
  duration: SubscriptionDuration;
  amountXAF: number;
  currency: string;
  startDate: string;
  endDate: string;
  gracePeriodEndDate: string; // 7 days after endDate
  status: SubscriptionStatus;
  paymentStatus: 'PENDING' | 'PAID' | 'FAILED';
  createdAt: string;
}

export interface Transaction {
  id: string;
  reference: string;
  userId: string;
  professionalId?: string;
  professionalName?: string;
  amount: number;
  currency: string;
  paymentMethod: PaymentMethod;
  status: TransactionStatus;
  providerReference: string;
  metadata?: any;
  createdAt: string;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  userId: string;
  professionalId?: string;
  professionalName?: string;
  recipientName: string;
  clientPhone?: string;
  bookingId?: string;
  serviceName?: string;
  bookingDate?: string;
  bookingTime?: string;
  description: string;
  amount: number;
  currency: string;
  status: 'PAID' | 'UNPAID' | 'CANCELLED';
  paymentMethod?: 'ORANGE_MONEY' | 'MTN_MOMO' | 'CASH' | 'CARD';
  consumedStatus: 'NON_CONSOMME' | 'CONSOMME';
  consumedAt?: string;
  consumedBy?: string;
  qrCodeData?: string;
  createdAt: string;
}

export interface AdvertisingCampaign {
  id: string;
  professionalId: string;
  professionalName: string;
  title: string;
  bannerUrl: string;
  targetUrl: string;
  placement: 'HERO' | 'CATEGORY_TOP' | 'SIDEBAR';
  startDate: string;
  endDate: string;
  priceXAF: number;
  status: 'PENDING_APPROVAL' | 'ACTIVE' | 'PAUSED' | 'EXPIRED' | 'REJECTED';
  clicksCount: number;
  impressionsCount: number;
  createdAt: string;
}

export interface ClickStatistic {
  id: string;
  professionalId: string;
  eventType: 'view' | 'visit' | 'phone_click' | 'whatsapp_click' | 'website_click' | 'booking_click';
  status: 'VALID' | 'SUSPECT' | 'EXCLUDED';
  riskScore: number;
  reasons?: string[];
  userAgent?: string;
  timestamp: string;
}

export interface ModerationReport {
  id: string;
  reporterId: string;
  reporterName?: string;
  targetType: 'PROFESSIONAL' | 'REVIEW' | 'MESSAGE';
  targetId: string;
  targetTitle?: string;
  reason: string;
  status: 'PENDING' | 'IN_REVIEW' | 'ACTION_TAKEN' | 'DISMISSED';
  decisionNotes?: string;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  adminId: string;
  adminEmail: string;
  action: string;
  resourceType: string;
  resourceId: string;
  details: string;
  createdAt: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  iconName: string;
  description: string;
  active: boolean;
  order: number;
}

export interface HeroSlide {
  id: string;
  title: string;
  city: string;
  region: string;
  imageUrl: string;
  description?: string;
  active: boolean;
  order: number;
}

export interface BroadcastMessage {
  id: string;
  senderId: string;
  senderName: string;
  title: string;
  content: string;
  targetRole: 'ALL' | 'CLIENT' | 'PROFESSIONAL' | 'ADMIN';
  type: 'INFO' | 'IMPORTANT' | 'PROMO' | 'URGENT' | 'ANNOUNCEMENT';
  createdAt: string;
  readBy?: string[];
}

export interface SupportTicket {
  id: string;
  userId: string;
  userRole: UserRole;
  senderName: string;
  senderEmail: string;
  senderPhone: string;
  proId?: string;
  proName?: string;
  subject: string;
  priority: 'BASSE' | 'NORMALE' | 'URGENTE' | 'BLOQUANTE';
  category: 'VERIFICATION_CNI' | 'ABONNEMENT' | 'MULTIENTREPRISE' | 'TECHNIQUE' | 'AUTRE';
  message: string;
  status: 'PENDING' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';
  adminReply?: string;
  createdAt: string;
  repliedAt?: string;
}

export interface WeeklyPlatformFeedback {
  id: string;
  userId: string;
  userName: string;
  userRole: UserRole;
  userCity?: string;
  rating: number; // 1 à 5 étoiles
  satisfactionScore: 'EXCELLENT' | 'BIEN' | 'MOYEN' | 'A_AMELIORER';
  aspectsLiked: string[]; // ex: ['Vendeurs vérifiés', 'Paiement MoMo', 'Cartes géolocalisées', 'Rapidité']
  improvementsWanted: string[]; // ex: ['Plus de commerces', 'Vidéos & Reels', 'Support plus rapide']
  comment: string;
  createdAt: string;
}

export interface SocialAdsSettings {
  isActive: boolean;
  mode: 'LAUNCH_MONTH_RANDOM' | 'ELITE_PRIORITY' | 'MANUAL';
  weekNumber: number;
  selectedServiceIds: string[];
  lastRotatedAt: string;
  autoRotateWeekly: boolean;
}



