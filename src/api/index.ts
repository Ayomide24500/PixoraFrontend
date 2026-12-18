import { apiClient } from "./client";
import type {
  AdminAnalytics,
  AuthUser,
  BackendBooking,
  BackendProvider,
  CategoryItem,
  ConversationItem,
  DisputeItem,
  MessageItem,
  ModerationEventItem,
  NotificationItem,
  PaymentMethodType,
  PaymentTransactionItem,
  PortfolioItem,
  Provider,
  ReviewItem,
  Role,
  ServiceItem,
} from "@/types";

export interface ApiResponse<T> {
  success: boolean;
  status: number;
  message: string;
  data: T;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

// Helper to map BackendProvider into legacy Provider card shape seamlessly
export function mapBackendProviderToCard(p: BackendProvider): Provider {
  const name = p.businessName || p.userId?.fullName || "Pixora Creator";
  const categoryName = p.categoryIds?.[0]?.name || "Visual Production";
  const locationParts = [p.area, p.city, p.state].filter(Boolean);
  const location = locationParts.join(", ") || "Lagos, Nigeria";
  const minK =
    p.priceRangeMin >= 1000
      ? `₦${Math.round(p.priceRangeMin / 1000)}k`
      : `₦${p.priceRangeMin.toLocaleString()}`;
  const maxK =
    p.priceRangeMax >= 1000
      ? `₦${Math.round(p.priceRangeMax / 1000)}k`
      : `₦${p.priceRangeMax.toLocaleString()}`;
  const priceRange =
    p.priceRangeMax > p.priceRangeMin
      ? `${minK} – ${maxK}`
      : p.priceRangeMin > 0
        ? `From ${minK}`
        : "Custom Quote";

  const portfolioSamples = (p.portfolioItems || [])
    .filter((item) => item.mediaType === "image")
    .map((item) => item.mediaUrl);

  return {
    id: p._id,
    name,
    category: categoryName,
    categoryId: p.categoryIds?.[0]?._id,
    location,
    rating: p.ratingAverage || 5.0,
    reviewsCount: p.ratingCount || 0,
    priceRange,
    responseRate: p.responseTimeMinutes
      ? `${p.responseTimeMinutes} mins`
      : "15 mins",
    isVerified: p.verificationStatus === "verified",
    avatar:
      p.userId?.avatarUrl ||
      portfolioSamples[0] ||
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80",
    bio:
      p.bio ||
      "Verified visual production specialist ready for commercial, event, and editorial projects.",
    portfolioSamples,
    equipmentList: p.equipment || [],
    minPrice: p.priceRangeMin,
    maxPrice: p.priceRangeMax,
    services: p.services || [],
    isFavorited: Boolean(p.isFavorited),
    raw: p,
  };
}

// -------------------- AUTH API --------------------

export const authRegister = async (payload: {
  fullName: string;
  email: string;
  password: string;
  phone?: string;
  role: "customer" | "provider";
  location?: string;
}) => {
  try {
    return await apiClient
      .post<
        ApiResponse<{
          user: AuthUser;
          providerProfile: BackendProvider | null;
          token: string;
          emailDispatched: boolean;
          emailConfigured: boolean;
        }>
      >("/auth/register", payload)
      .then((res) => {
        return res.data;
      });
  } catch (error) {
    console.error();
    return error;
  }
};

export const authLogin = async (payload: {
  email: string;
  password: string;
}) => {
  try {
    return await apiClient
      .post<
        ApiResponse<{
          user: AuthUser;
          providerProfile: BackendProvider | null;
          token: string;
        }>
      >("/auth/login", payload)
      .then((res) => {
        return res.data;
      });
  } catch (error) {
    console.error();
    return error;
  }
};

export const authLogout = async () => {
  try {
    return await apiClient
      .post<ApiResponse<null>>("/auth/logout")
      .then((res) => {
        return res.data;
      });
  } catch (error) {
    console.error();
    return error;
  }
};

export const authGetMe = async () => {
  try {
    return await apiClient
      .get<
        ApiResponse<{
          user: AuthUser;
          providerProfile: BackendProvider | null;
        }>
      >("/auth/me")
      .then((res) => {
        return res.data;
      });
  } catch (error) {
    console.error();
    return error;
  }
};

export const authUpdateMe = async (payload: {
  fullName?: string;
  phone?: string;
  location?: string;
  preferredCategories?: string[];
  budgetPreference?: string;
  avatarUrl?: string;
}) => {
  try {
    return await apiClient
      .patch<ApiResponse<{ user: AuthUser }>>("/auth/me", payload)
      .then((res) => {
        return res.data;
      });
  } catch (error) {
    console.error();
    return error;
  }
};

export const authVerifyEmail = async (payload: {
  email?: string;
  otp?: string;
  token?: string;
}) => {
  try {
    return await apiClient
      .post<ApiResponse<{ user: AuthUser }>>("/auth/verify-email", payload)
      .then((res) => {
        return res.data;
      });
  } catch (error) {
    console.error();
    return error;
  }
};

export const authResendVerification = async (email?: string) => {
  try {
    return await apiClient
      .post<
        ApiResponse<{ emailDispatched: boolean; emailConfigured: boolean }>
      >("/auth/resend-verification", { email })
      .then((res) => {
        return res.data;
      });
  } catch (error) {
    console.error();
    return error;
  }
};

export const authForgotPassword = async (email: string) => {
  try {
    return await apiClient
      .post<ApiResponse<null>>("/auth/forgot-password", { email })
      .then((res) => {
        return res.data;
      });
  } catch (error) {
    console.error();
    return error;
  }
};

export const authResetPassword = async (payload: {
  token: string;
  newPassword: string;
}) => {
  try {
    return await apiClient
      .post<ApiResponse<null>>("/auth/reset-password", payload)
      .then((res) => {
        return res.data;
      });
  } catch (error) {
    console.error();
    return error;
  }
};

export const authChangePassword = async (payload: {
  currentPassword: string;
  newPassword: string;
}) => {
  try {
    return await apiClient
      .patch<ApiResponse<{ token: string }>>("/auth/change-password", payload)
      .then((res) => {
        return res.data;
      });
  } catch (error) {
    console.error();
    return error;
  }
};

// -------------------- CATEGORIES API --------------------

export const categoryList = async (includeInactive = false) => {
  try {
    return await apiClient
      .get<ApiResponse<CategoryItem[]>>("/categories", {
        params: { includeInactive },
      })
      .then((res) => {
        return res.data;
      });
  } catch (error) {
    console.error();
    return error;
  }
};

export const categoryCreate = async (payload: {
  name: string;
  slug?: string;
  description?: string;
  sortOrder?: number;
}) => {
  try {
    return await apiClient
      .post<ApiResponse<CategoryItem>>("/categories", payload)
      .then((res) => {
        return res.data;
      });
  } catch (error) {
    console.error();
    return error;
  }
};

export const categoryUpdate = async (
  id: string,
  payload: Partial<CategoryItem>,
) => {
  try {
    return await apiClient
      .patch<ApiResponse<CategoryItem>>(`/categories/${id}`, payload)
      .then((res) => {
        return res.data;
      });
  } catch (error) {
    console.error();
    return error;
  }
};

export const categoryRemove = async (id: string) => {
  try {
    return await apiClient
      .delete<ApiResponse<CategoryItem>>(`/categories/${id}`)
      .then((res) => {
        return res.data;
      });
  } catch (error) {
    console.error();
    return error;
  }
};

// -------------------- PROVIDERS API --------------------

export const providerDiscover = async (params?: {
  q?: string;
  category?: string;
  state?: string;
  city?: string;
  area?: string;
  location?: string;
  minPrice?: string | number;
  maxPrice?: string | number;
  verifiedOnly?: boolean;
  availableDate?: string;
  minRating?: number;
  page?: number;
  limit?: number;
}) => {
  try {
    return await apiClient
      .get<ApiResponse<BackendProvider[]>>("/providers", { params })
      .then((res) => {
        return res.data;
      });
  } catch (error) {
    console.error();
    return error;
  }
};

export const providerGetById = async (id: string) => {
  try {
    return await apiClient
      .get<
        ApiResponse<{
          provider: BackendProvider;
          portfolioItems: PortfolioItem[];
          services: ServiceItem[];
          reviews: ReviewItem[];
          isFavorited: boolean;
        }>
      >(`/providers/${id}`)
      .then((res) => {
        return res.data;
      });
  } catch (error) {
    console.error();
    return error;
  }
};

export const providerGetMyProfile = async () => {
  try {
    return await apiClient
      .get<
        ApiResponse<{
          providerProfile: BackendProvider;
          services: ServiceItem[];
          portfolioItems: PortfolioItem[];
          reviews: ReviewItem[];
        }>
      >("/providers/me/profile")
      .then((res) => {
        return res.data;
      });
  } catch (error) {
    console.error();
    return error;
  }
};

export const providerUpsertMyProfile = async (payload: {
  businessName?: string;
  bio?: string;
  categoryIds?: string[];
  country?: string;
  state?: string;
  city?: string;
  area?: string;
  priceRangeMin?: number;
  priceRangeMax?: number;
  equipment?: string[];
  socialLinks?: Record<string, string>;
  availabilityDays?: string[];
  blockedDates?: string[];
  isAcceptingBookings?: boolean;
  providerTermsAccepted?: boolean;
  providerTermsVersion?: string;
  phone?: string;
}) => {
  try {
    return await apiClient
      .put<ApiResponse<BackendProvider>>("/providers/me/profile", payload)
      .then((res) => {
        return res.data;
      });
  } catch (error) {
    console.error();
    return error;
  }
};

export const providerSubmitVerification = async (formData: FormData) => {
  try {
    return await apiClient
      .post<ApiResponse<BackendProvider>>(
        "/providers/me/verification",
        formData,
        { headers: { "Content-Type": "multipart/form-data" } },
      )
      .then((res) => {
        return res.data;
      });
  } catch (error) {
    console.error();
    return error;
  }
};

export const providerCreateService = async (payload: {
  categoryId: string;
  title: string;
  description?: string;
  basePrice: number;
  durationHours?: number;
  deliverables?: string[];
  isPublished?: boolean;
}) => {
  try {
    return await apiClient
      .post<ApiResponse<ServiceItem>>("/providers/me/services", payload)
      .then((res) => {
        return res.data;
      });
  } catch (error) {
    console.error();
    return error;
  }
};

export const providerUpdateService = async (
  serviceId: string,
  payload: Partial<ServiceItem>,
) => {
  try {
    return await apiClient
      .patch<ApiResponse<ServiceItem>>(
        `/providers/me/services/${serviceId}`,
        payload,
      )
      .then((res) => {
        return res.data;
      });
  } catch (error) {
    console.error();
    return error;
  }
};

export const providerDeleteService = async (serviceId: string) => {
  try {
    return await apiClient
      .delete<ApiResponse<null>>(`/providers/me/services/${serviceId}`)
      .then((res) => {
        return res.data;
      });
  } catch (error) {
    console.error();
    return error;
  }
};

export const providerAddPortfolioItem = async (
  payload:
    | FormData
    | {
        mediaUrl: string;
        mediaType?: "image" | "video";
        caption?: string;
        categoryId?: string;
        isFeatured?: boolean;
      },
) => {
  try {
    const isForm = payload instanceof FormData;
    return await apiClient
      .post<ApiResponse<PortfolioItem>>(
        "/providers/me/portfolio",
        payload,
        isForm
          ? { headers: { "Content-Type": "multipart/form-data" } }
          : undefined,
      )
      .then((res) => {
        return res.data;
      });
  } catch (error) {
    console.error();
    return error;
  }
};

export const providerDeletePortfolioItem = async (itemId: string) => {
  try {
    return await apiClient
      .delete<ApiResponse<null>>(`/providers/me/portfolio/${itemId}`)
      .then((res) => {
        return res.data;
      });
  } catch (error) {
    console.error();
    return error;
  }
};

// -------------------- BOOKINGS API --------------------

export const bookingCreate = async (payload: {
  providerId: string;
  categoryId?: string;
  serviceId?: string;
  serviceDescription?: string;
  jobDescription?: string;
  proposedPrice?: number;
  eventDate: string;
  eventTime?: string;
  durationHours?: number;
  locationText: string;
  paymentMethod: PaymentMethodType;
  customerTermsAccepted: boolean;
}) => {
  try {
    return await apiClient
      .post<ApiResponse<BackendBooking>>("/bookings", payload)
      .then((res) => {
        return res.data;
      });
  } catch (error) {
    console.error();
    return error;
  }
};

export const bookingList = async (params?: {
  status?: string;
  paymentMethod?: string;
}) => {
  try {
    return await apiClient
      .get<ApiResponse<BackendBooking[]>>("/bookings", { params })
      .then((res) => {
        return res.data;
      });
  } catch (error) {
    console.error();
    return error;
  }
};

export const bookingGetById = async (id: string) => {
  try {
    return await apiClient
      .get<
        ApiResponse<{
          booking: BackendBooking;
          transactions: PaymentTransactionItem[];
        }>
      >(`/bookings/${id}`)
      .then((res) => {
        return res.data;
      });
  } catch (error) {
    console.error();
    return error;
  }
};

export const bookingRespond = async (
  id: string,
  payload: { action: "accept" | "reject"; agreedPrice?: number; note?: string; agreementAccepted?: boolean },
) => {
  try {
    return await apiClient
      .patch<ApiResponse<BackendBooking>>(`/bookings/${id}/respond`, payload)
      .then((res) => {
        return res.data;
      });
  } catch (error) {
    console.error();
    return error;
  }
};

export const bookingConfirm = async (
  id: string,
  paymentMethod?: PaymentMethodType,
) => {
  try {
    return await apiClient
      .patch<ApiResponse<BackendBooking>>(`/bookings/${id}/confirm`, {
        paymentMethod,
      })
      .then((res) => {
        return res.data;
      });
  } catch (error) {
    console.error();
    return error;
  }
};

export const bookingStart = async (id: string) => {
  try {
    return await apiClient
      .patch<ApiResponse<BackendBooking>>(`/bookings/${id}/start`)
      .then((res) => {
        return res.data;
      });
  } catch (error) {
    console.error();
    return error;
  }
};

export const bookingRequestCompletion = async (id: string) => {
  try {
    return await apiClient
      .patch<ApiResponse<BackendBooking>>(`/bookings/${id}/request-completion`)
      .then((res) => {
        return res.data;
      });
  } catch (error) {
    console.error();
    return error;
  }
};

export const bookingConfirmCompletion = async (id: string) => {
  try {
    return await apiClient
      .patch<ApiResponse<BackendBooking>>(`/bookings/${id}/confirm-completion`)
      .then((res) => {
        return res.data;
      });
  } catch (error) {
    console.error();
    return error;
  }
};

export const bookingCancel = async (id: string, reason?: string) => {
  try {
    return await apiClient
      .patch<ApiResponse<BackendBooking>>(`/bookings/${id}/cancel`, { reason })
      .then((res) => {
        return res.data;
      });
  } catch (error) {
    console.error();
    return error;
  }
};

// -------------------- PAYMENTS API --------------------

export const paymentGetConfig = async () => {
  try {
    return await apiClient
      .get<
        ApiResponse<{
          directPaymentEnabled: boolean;
          securedPaymentProvider: string;
          securedPaymentConfigured: boolean;
          currency: string;
        }>
      >("/payments/config")
      .then((res) => {
        return res.data;
      });
  } catch (error) {
    console.error();
    return error;
  }
};

export const paymentListTransactions = async () => {
  try {
    return await apiClient
      .get<ApiResponse<PaymentTransactionItem[]>>("/payments/transactions")
      .then((res) => {
        return res.data;
      });
  } catch (error) {
    console.error();
    return error;
  }
};

export const paymentDeclareDirectPayment = async (
  bookingId: string,
  payload: { amount?: number; notes?: string; idempotencyKey?: string },
) => {
  try {
    return await apiClient
      .post<
        ApiResponse<{
          booking: BackendBooking;
          transaction: PaymentTransactionItem;
        }>
      >(`/payments/${bookingId}/direct/declare`, payload)
      .then((res) => {
        return res.data;
      });
  } catch (error) {
    console.error();
    return error;
  }
};

export const paymentConfirmDirectPayment = async (
  bookingId: string,
  transactionId?: string,
) => {
  try {
    return await apiClient
      .post<
        ApiResponse<{
          booking: BackendBooking;
          transaction: PaymentTransactionItem;
        }>
      >(`/payments/${bookingId}/direct/confirm`, { transactionId })
      .then((res) => {
        return res.data;
      });
  } catch (error) {
    console.error();
    return error;
  }
};

export const paymentInitializeSecuredPayment = async (
  bookingId: string,
  payload: {
    amount?: number;
    milestoneLabel?: string;
    idempotencyKey?: string;
  },
) => {
  try {
    return await apiClient
      .post<
        ApiResponse<{
          authorizationUrl?: string;
          accessCode?: string;
          reference: string;
          transaction: PaymentTransactionItem;
        }>
      >(`/payments/${bookingId}/secured/initialize`, payload)
      .then((res) => {
        return res.data;
      });
  } catch (error) {
    console.error();
    return error;
  }
};

export const paymentVerifySecuredPayment = async (reference: string) => {
  try {
    return await apiClient
      .get<ApiResponse<PaymentTransactionItem>>(
        `/payments/secured/verify/${encodeURIComponent(reference)}`,
      )
      .then((res) => {
        return res.data;
      });
  } catch (error) {
    console.error();
    return error;
  }
};

export const paymentRequestPayout = async (bookingId: string) => {
  try {
    return await apiClient
      .post<
        ApiResponse<{
          booking: BackendBooking;
          transaction: PaymentTransactionItem;
        }>
      >(`/payments/${bookingId}/request-payout`)
      .then((res) => {
        return res.data;
      });
  } catch (error) {
    console.error();
    return error;
  }
};

// -------------------- MESSAGING API --------------------

export const messagingListConversations = async () => {
  try {
    return await apiClient
      .get<ApiResponse<ConversationItem[]>>("/messaging/conversations")
      .then((res) => {
        return res.data;
      });
  } catch (error) {
    console.error();
    return error;
  }
};

export const messagingStartConversation = async (payload: {
  providerId?: string;
  bookingId?: string;
}) => {
  try {
    return await apiClient
      .post<ApiResponse<ConversationItem>>("/messaging/conversations", payload)
      .then((res) => {
        return res.data;
      });
  } catch (error) {
    console.error();
    return error;
  }
};

export const messagingGetMessages = async (conversationId: string) => {
  try {
    return await apiClient
      .get<ApiResponse<MessageItem[]>>(
        `/messaging/conversations/${conversationId}/messages`,
      )
      .then((res) => {
        return res.data;
      });
  } catch (error) {
    console.error();
    return error;
  }
};

export const messagingSendMessage = async (
  conversationId: string,
  content: string,
) => {
  try {
    return await apiClient
      .post<ApiResponse<{ message: MessageItem; safetyNotice: string | null }>>(
        `/messaging/conversations/${conversationId}/messages`,
        { content },
      )
      .then((res) => {
        return res.data;
      });
  } catch (error) {
    console.error();
    return error;
  }
};

// -------------------- NOTIFICATIONS, REVIEWS, DISPUTES, FAVORITES, CONTACT --------------------

export const notificationList = async () => {
  try {
    return await apiClient
      .get<
        ApiResponse<{ notifications: NotificationItem[]; unreadCount: number }>
      >("/notifications")
      .then((res) => {
        return res.data;
      });
  } catch (error) {
    console.error();
    return error;
  }
};

export const notificationMarkRead = async (id: string) => {
  try {
    return await apiClient
      .patch<ApiResponse<NotificationItem>>(`/notifications/${id}/read`)
      .then((res) => {
        return res.data;
      });
  } catch (error) {
    console.error();
    return error;
  }
};

export const notificationMarkAllRead = async () => {
  try {
    return await apiClient
      .patch<ApiResponse<null>>("/notifications/read-all")
      .then((res) => {
        return res.data;
      });
  } catch (error) {
    console.error();
    return error;
  }
};

export const reviewCreate = async (payload: {
  bookingId: string;
  overallRating: number;
  qualityRating?: number;
  communicationRating?: number;
  professionalismRating?: number;
  timelinessRating?: number;
  valueRating?: number;
  comment?: string;
}) => {
  try {
    return await apiClient
      .post<ApiResponse<ReviewItem>>("/reviews", payload)
      .then((res) => {
        return res.data;
      });
  } catch (error) {
    console.error();
    return error;
  }
};

export const reviewListForProvider = async (providerId: string) => {
  try {
    return await apiClient
      .get<ApiResponse<ReviewItem[]>>(`/reviews/provider/${providerId}`)
      .then((res) => {
        return res.data;
      });
  } catch (error) {
    console.error();
    return error;
  }
};

export const disputeList = async () => {
  try {
    return await apiClient
      .get<ApiResponse<DisputeItem[]>>("/disputes")
      .then((res) => {
        return res.data;
      });
  } catch (error) {
    console.error();
    return error;
  }
};

export const disputeCreate = async (payload: {
  bookingId: string;
  reason: string;
  description: string;
  evidenceUrls?: string[];
}) => {
  try {
    return await apiClient
      .post<ApiResponse<DisputeItem>>("/disputes", payload)
      .then((res) => {
        return res.data;
      });
  } catch (error) {
    console.error();
    return error;
  }
};

export const favoriteList = async () => {
  try {
    return await apiClient
      .get<ApiResponse<BackendProvider[]>>("/favorites")
      .then((res) => {
        return res.data;
      });
  } catch (error) {
    console.error();
    return error;
  }
};

export const favoriteToggle = async (providerId: string) => {
  try {
    return await apiClient
      .post<ApiResponse<{ isFavorited: boolean }>>(`/favorites/${providerId}`)
      .then((res) => {
        return res.data;
      });
  } catch (error) {
    console.error();
    return error;
  }
};

export const contactSubmit = async (payload: {
  name: string;
  email: string;
  topic: string;
  message: string;
}) => {
  try {
    return await apiClient
      .post<ApiResponse<unknown>>("/contact", payload)
      .then((res) => {
        return res.data;
      });
  } catch (error) {
    console.error();
    return error;
  }
};

// -------------------- ADMIN API --------------------

export const adminGetAnalytics = async () => {
  try {
    return await apiClient
      .get<ApiResponse<AdminAnalytics>>("/admin/analytics")
      .then((res) => {
        return res.data;
      });
  } catch (error) {
    console.error();
    return error;
  }
};

export const adminListUsers = async (params?: { role?: Role; q?: string }) => {
  try {
    return await apiClient
      .get<ApiResponse<AuthUser[]>>("/admin/users", {
        params,
      })
      .then((res) => {
        return res.data;
      });
  } catch (error) {
    console.error();
    return error;
  }
};

export const adminUpdateUserSuspension = async (
  userId: string,
  payload: {
    isSuspended?: boolean;
    suspensionReason?: string;
    isActive?: boolean;
  },
) => {
  try {
    return await apiClient
      .patch<ApiResponse<AuthUser>>(
        `/admin/users/${userId}/suspension`,
        payload,
      )
      .then((res) => {
        return res.data;
      });
  } catch (error) {
    console.error();
    return error;
  }
};

export const adminListProviders = async (verificationStatus?: string) => {
  try {
    return await apiClient
      .get<ApiResponse<BackendProvider[]>>("/admin/providers", {
        params: { verificationStatus },
      })
      .then((res) => {
        return res.data;
      });
  } catch (error) {
    console.error();
    return error;
  }
};

export const adminReviewVerification = async (
  providerId: string,
  payload: { status: "verified" | "unverified" | "pending"; notes?: string },
) => {
  try {
    return await apiClient
      .patch<ApiResponse<BackendProvider>>(
        `/admin/providers/${providerId}/verification`,
        payload,
      )
      .then((res) => {
        return res.data;
      });
  } catch (error) {
    console.error();
    return error;
  }
};

export const adminListPortfolios = async () => {
  try {
    return await apiClient
      .get<ApiResponse<PortfolioItem[]>>("/admin/portfolios")
      .then((res) => {
        return res.data;
      });
  } catch (error) {
    console.error();
    return error;
  }
};

export const adminDeletePortfolioItem = async (id: string) => {
  try {
    return await apiClient
      .delete<ApiResponse<null>>(`/admin/portfolios/${id}`)
      .then((res) => {
        return res.data;
      });
  } catch (error) {
    console.error();
    return error;
  }
};

export const adminListReviews = async () => {
  try {
    return await apiClient
      .get<ApiResponse<ReviewItem[]>>("/admin/reviews")
      .then((res) => {
        return res.data;
      });
  } catch (error) {
    console.error();
    return error;
  }
};

export const adminDeleteReview = async (id: string) => {
  try {
    return await apiClient
      .delete<ApiResponse<null>>(`/admin/reviews/${id}`)
      .then((res) => {
        return res.data;
      });
  } catch (error) {
    console.error();
    return error;
  }
};

export const adminListDisputes = async () => {
  try {
    return await apiClient
      .get<ApiResponse<DisputeItem[]>>("/admin/disputes")
      .then((res) => {
        return res.data;
      });
  } catch (error) {
    console.error();
    return error;
  }
};

export const adminResolveDispute = async (
  id: string,
  payload: { status: string; adminNotes?: string },
) => {
  try {
    return await apiClient
      .patch<ApiResponse<DisputeItem>>(`/admin/disputes/${id}`, payload)
      .then((res) => {
        return res.data;
      });
  } catch (error) {
    console.error();
    return error;
  }
};

export const adminListModerationEvents = async () => {
  try {
    return await apiClient
      .get<ApiResponse<ModerationEventItem[]>>("/admin/moderation-events")
      .then((res) => {
        return res.data;
      });
  } catch (error) {
    console.error();
    return error;
  }
};

export const adminUpdateModerationEvent = async (
  id: string,
  payload: { status: "logged" | "reviewed" | "dismissed"; notes?: string },
) => {
  try {
    return await apiClient
      .patch<ApiResponse<ModerationEventItem>>(
        `/admin/moderation-events/${id}`,
        payload,
      )
      .then((res) => {
        return res.data;
      });
  } catch (error) {
    console.error();
    return error;
  }
};

export const adminReleasePayment = async (bookingId: string) => {
  try {
    return await apiClient
      .post<ApiResponse<unknown>>(`/admin/payments/${bookingId}/release`)
      .then((res) => {
        return res.data;
      });
  } catch (error) {
    console.error();
    return error;
  }
};
