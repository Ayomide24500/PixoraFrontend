export type Role = "customer" | "provider" | "admin";

export type VerificationStatus = "unverified" | "pending" | "verified";

export type BackendBookingStatus =
  | "pending"
  | "accepted"
  | "confirmed"
  | "in_progress"
  | "awaiting_completion"
  | "completed"
  | "rejected"
  | "cancelled"
  | "disputed";

export type PaymentMethodType = "direct" | "pixora_secured";

export type BackendPaymentStatus =
  | "unpaid"
  | "awaiting_confirmation"
  | "partially_paid"
  | "paid"
  | "held"
  | "released"
  | "refunded";

export type PayoutStatusType =
  "not_requested" | "requested" | "approved" | "paid" | "rejected";

// Legacy UI card shape (kept compatible with existing components)
export interface Provider {
  id: string;
  name: string;
  category: string;
  location: string;
  rating: number;
  reviewsCount: number;
  priceRange: string;
  responseRate: string;
  isVerified: boolean;
  avatar: string;
  bio: string;
  portfolioSamples: string[];
  equipmentList?: string[];
  hourlyRate?: number;
  categoryId?: string;
  minPrice?: number;
  maxPrice?: number;
  services?: ServiceItem[];
  reviews?: ReviewItem[];
  isFavorited?: boolean;
  raw?: BackendProvider;
}

export interface BookingRequest {
  id: string;
  providerId: string;
  providerName: string;
  providerAvatar: string;
  category: string;
  customerName: string;
  customerEmail: string;
  date: string;
  packageType: string;
  notes: string;
  status: "pending" | "confirmed" | "completed" | "cancelled";
  totalAmount: string;
  escrowStatus: "held" | "released" | "refunded";
  createdAt: string;
}

export interface CustomerProfile {
  fullName: string;
  email: string;
  phone: string;
  location: string;
  preferredCategories: string[];
  budgetPreference: string;
}

export interface ProviderProfile {
  businessName: string;
  email: string;
  phone: string;
  location: string;
  primaryCategory: string;
  hourlyRate: number;
  bio: string;
  equipment: string[];
  idType: string;
  idDocumentUrl?: string;
  isVerified: boolean;
  providerTermsAccepted?: boolean;
  providerTermsVersion?: string;
  providerTermsAcceptedAt?: string;
}

// Backend-connected domain types
export interface AuthUser {
  _id: string;
  id: string;
  fullName: string;
  email: string;
  phone?: string;
  role: Role;
  avatarUrl?: string;
  location?: string;
  preferredCategories?: string[];
  budgetPreference?: string;
  isEmailVerified: boolean;
  isPhoneVerified: boolean;
  isActive: boolean;
  isSuspended?: boolean;
  lastLoginAt?: string;
  createdAt?: string;
}

export interface CategoryItem {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  iconUrl?: string;
  isActive: boolean;
  sortOrder: number;
}

export interface ServiceItem {
  _id: string;
  providerId: string;
  categoryId: CategoryItem | string;
  title: string;
  description?: string;
  basePrice: number;
  basePriceMinor: number;
  currency: string;
  durationHours: number;
  deliverables: string[];
  isPublished: boolean;
  isActive: boolean;
}

export interface PortfolioItem {
  _id: string;
  providerId: string;
  categoryId?: CategoryItem | string;
  mediaType: "image" | "video";
  mediaUrl: string;
  thumbnailUrl?: string;
  caption?: string;
  sortOrder: number;
  isFeatured: boolean;
  createdAt?: string;
}

export interface ReviewItem {
  _id: string;
  bookingId: string | { _id: string; bookingReference?: string };
  customerId: { _id: string; fullName: string; avatarUrl?: string } | string;
  providerId: string;
  overallRating: number;
  qualityRating?: number;
  communicationRating?: number;
  professionalismRating?: number;
  timelinessRating?: number;
  valueRating?: number;
  comment?: string;
  isVerifiedTransaction: boolean;
  createdAt: string;
}

export interface BackendProvider {
  _id: string;
  userId: {
    _id: string;
    fullName: string;
    avatarUrl?: string;
    email?: string;
    phone?: string;
    isEmailVerified?: boolean;
  };
  businessName?: string;
  bio?: string;
  categoryIds: CategoryItem[];
  country: string;
  state: string;
  city: string;
  area?: string;
  priceRangeMin: number;
  priceRangeMax: number;
  currency: string;
  equipment: string[];
  socialLinks?: {
    instagram?: string;
    tiktok?: string;
    youtube?: string;
    website?: string;
  };
  availabilityDays: string[];
  blockedDates: string[];
  ratingAverage: number;
  ratingCount: number;
  completedJobsCount: number;
  responseTimeMinutes?: number;
  responseRatePercent?: number;
  verificationStatus: VerificationStatus;
  idDocumentType?: string;
  idDocumentUrl?: string;
  verificationNotes?: string;
  providerTermsAccepted: boolean;
  providerTermsVersion?: string;
  isAcceptingBookings: boolean;
  isActive: boolean;
  portfolioItems?: PortfolioItem[];
  services?: ServiceItem[];
  isFavorited?: boolean;
}

export interface BackendBooking {
  _id: string;
  bookingReference: string;
  customerId: {
    _id: string;
    fullName: string;
    email: string;
    avatarUrl?: string;
  };
  providerId: {
    _id: string;
    businessName?: string;
    city?: string;
    state?: string;
    area?: string;
    verificationStatus?: VerificationStatus;
    userId: {
      _id: string;
      fullName: string;
      email?: string;
      avatarUrl?: string;
    };
  };
  categoryId: { _id: string; name: string; slug: string };
  serviceId?: string;
  serviceDescription: string;
  jobDescription?: string;
  agreedPrice: number;
  currency: string;
  agreedPriceMinor: number;
  customerFeeMinor: number;
  customerTotalMinor: number;
  providerCommissionMinor: number;
  providerNetMinor: number;
  amountPaidMinor: number;
  amountSecuredMinor: number;
  amountHeldMinor: number;
  amountReleasedMinor: number;
  amountRefundedMinor: number;
  outstandingAmountMinor: number;
  eventDate: string;
  eventTime?: string;
  durationHours?: number;
  locationText: string;
  paymentMethod: PaymentMethodType;
  paymentStatus: BackendPaymentStatus;
  bookingStatus: BackendBookingStatus;
  payoutStatus: PayoutStatusType;
  customerTermsAccepted: boolean;
  agreementSnapshot?: {
    version: string;
    text: string;
    priceMinor: number;
    commissionMinor: number;
    creatorShareMinor: number;
    customerAcceptedAt?: string;
    providerAcceptedAt?: string;
    revision: number;
  };
  providerAgreed: boolean;
  customerConfirmed: boolean;
  cancellationReason?: string;
  hasReview?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PaymentTransactionItem {
  _id: string;
  bookingId:
    | {
        _id: string;
        bookingReference: string;
        bookingStatus: string;
        paymentStatus: string;
      }
    | string;
  bookingReference: string;
  paymentMethod: PaymentMethodType;
  type: string;
  status: string;
  currency: string;
  amountMinor: number;
  serviceAmountMinor: number;
  customerFeeMinor: number;
  providerCommissionMinor: number;
  milestoneLabel?: string;
  providerReference?: string;
  notes?: string;
  createdAt: string;
}

export interface ConversationItem {
  _id: string;
  customerId: { _id: string; fullName: string; avatarUrl?: string };
  providerUserId: { _id: string; fullName: string; avatarUrl?: string };
  providerProfileId: {
    _id: string;
    businessName?: string;
    city?: string;
    state?: string;
    verificationStatus?: VerificationStatus;
  };
  bookingId?: {
    _id: string;
    bookingReference: string;
    bookingStatus: string;
    serviceDescription: string;
    eventDate?: string;
  };
  lastMessageText?: string;
  lastMessageAt?: string;
  customerUnreadCount: number;
  providerUnreadCount: number;
}

export interface MessageItem {
  _id: string;
  conversationId: string;
  senderId: { _id: string; fullName: string; avatarUrl?: string; role: Role };
  senderRole: Role;
  content: string;
  isFlagged: boolean;
  flagReasons: string[];
  createdAt: string;
}

export interface NotificationItem {
  _id: string;
  userId: string;
  role: Role;
  type: string;
  title: string;
  message: string;
  reference?: string;
  bookingId?: string;
  isRead: boolean;
  readAt?: string;
  createdAt: string;
}

export interface DisputeItem {
  _id: string;
  bookingId: string | { _id: string; bookingReference?: string };
  bookingReference: string;
  raisedBy: string | { _id: string; fullName?: string; email?: string };
  raisedByRole: Role;
  reason: string;
  description: string;
  status: string;
  adminNotes?: string;
  createdAt: string;
}

export interface ModerationEventItem {
  _id: string;
  userId: { _id: string; fullName: string; email: string; role: Role };
  bookingId?: { _id: string; bookingReference: string };
  flagTypes: string[];
  matchedSignals: string[];
  excerpt: string;
  status: "logged" | "reviewed" | "dismissed";
  notes?: string;
  createdAt: string;
}

export interface AdminAnalytics {
  users: { total: number; customers: number; providers: number };
  providers: { verified: number; pendingVerification: number };
  bookings: { total: number; completed: number };
  trustAndSafety: { openDisputes: number; pendingModerationFlags: number };
  financials: {
    grossServiceMinor: number;
    totalCustomerFeesMinor: number;
    totalProviderCommissionMinor: number;
    totalHeldMinor: number;
    totalReleasedMinor: number;
    totalRefundedMinor: number;
  };
}
