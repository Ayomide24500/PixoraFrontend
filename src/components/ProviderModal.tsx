import React, { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  X,
  Star,
  MapPin,
  ShieldCheck,
  Calendar,
  CheckCircle,
  Send,
  MessageSquare,
  Camera,
  Loader2,
  Wallet,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useSnackbar } from "notistack";
import type {
  BackendProvider,
  PaymentMethodType,
  PortfolioItem,
  Provider,
  ReviewItem,
  ServiceItem,
} from "@/types";
import {
  bookingCreate,
  messagingStartConversation,
  providerGetById,
} from "@/api";
import { getApiErrorMessage } from "@/api/client";
import { useAuth } from "@/context/AuthContext";
import { modalBackdropVariants, modalPanelVariants } from "@/components/animations/animationVariants";

interface ProviderModalProps {
  provider: Provider | null;
  onClose: () => void;
  onRequireAuth?: () => void;
  onBookSuccess?: () => void;
}

const formatNaira = (amount: number) =>
  `₦${amount.toLocaleString("en-NG", { maximumFractionDigits: 0 })}`;

const ProviderModal: React.FC<ProviderModalProps> = ({
  provider,
  onClose,
  onRequireAuth,
  onBookSuccess,
}) => {
  const { user, isAuthenticated } = useAuth();
  const { enqueueSnackbar } = useSnackbar();
  const navigate = useNavigate();
  const reduceMotion = useReducedMotion();

  const [detailProvider, setDetailProvider] = useState<BackendProvider | null>(
    null,
  );
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [portfolioItems, setPortfolioItems] = useState<PortfolioItem[]>([]);
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [loadingDetails, setLoadingDetails] = useState(false);

  const [selectedServiceId, setSelectedServiceId] = useState<string>("");
  const [customPrice, setCustomPrice] = useState<string>("");
  const [selectedDate, setSelectedDate] = useState("");
  const [eventTime, setEventTime] = useState("14:00");
  const [durationHours, setDurationHours] = useState(3);
  const [locationText, setLocationText] = useState("");
  const [projectNotes, setProjectNotes] = useState("");
  const paymentMethod: PaymentMethodType = "direct";
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [createdRef, setCreatedRef] = useState("");

  useEffect(() => {
    if (!provider) return;
    setIsSubmitted(false);
    setCreatedRef("");
    setAcceptedTerms(false);
    setLocationText(provider.location || "Lagos, Nigeria");
    setCustomPrice(String(provider.minPrice || 100000));
    setSelectedServiceId("");

    let active = true;
    setLoadingDetails(true);
    providerGetById(provider.id)
      .then((res) => {
        if (res instanceof Error) throw res;
        if (res instanceof Error) throw res;
        if (!active) return;
        setDetailProvider(res.data.provider);
        setServices(res.data.services || []);
        setPortfolioItems(res.data.portfolioItems || []);
        setReviews(res.data.reviews || []);
        if (res.data.services?.length > 0) {
          setSelectedServiceId(res.data.services[0]._id);
          setCustomPrice(String(res.data.services[0].basePrice));
          setDurationHours(res.data.services[0].durationHours || 3);
        }
      })
      .catch(() => {
        // Fallback smoothly to card props
      })
      .finally(() => {
        if (active) setLoadingDetails(false);
      });

    return () => {
      active = false;
    };
  }, [provider]);

  if (!provider) return null;

  const selectedService = services.find((s) => s._id === selectedServiceId);
  const agreedPriceNum = selectedService
    ? selectedService.basePrice
    : Math.max(0, Number(customPrice) || 0);

  const handleStartChat = async () => {
    if (!isAuthenticated) {
      enqueueSnackbar("Please sign in to message this creator.", {
        variant: "info",
      });
      onRequireAuth?.();
      return;
    }
    try {
      const apiResult1 = await messagingStartConversation({
        providerId: provider.id,
      });
      if (apiResult1 instanceof Error) throw apiResult1;
      onClose();
      navigate("/dashboard?tab=Messages");
    } catch (err) {
      enqueueSnackbar(getApiErrorMessage(err), { variant: "error" });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated || !user) {
      enqueueSnackbar("Please sign in as a customer to submit a booking.", {
        variant: "info",
      });
      onRequireAuth?.();
      return;
    }
    if (user.role !== "customer") {
      enqueueSnackbar("Only customer accounts can submit booking requests.", {
        variant: "warning",
      });
      return;
    }
    if (!acceptedTerms) {
      enqueueSnackbar("Please accept the Booking & Payment Terms.", {
        variant: "warning",
      });
      return;
    }

    setSubmitting(true);
    try {
      const res = await bookingCreate({
        providerId: provider.id,
        categoryId:
          typeof selectedService?.categoryId === "string"
            ? selectedService.categoryId
            : selectedService?.categoryId?._id ||
              detailProvider?.categoryIds?.[0]?._id,
        serviceId: selectedService?._id,
        serviceDescription:
          selectedService?.title || `${provider.category} Booking`,
        jobDescription: projectNotes,
        proposedPrice: selectedService ? undefined : agreedPriceNum,
        eventDate: selectedDate,
        eventTime,
        durationHours,
        locationText,
        paymentMethod,
        customerTermsAccepted: true,
      });
      if (res instanceof Error) throw res;

      setCreatedRef(res.data.bookingReference);
      setIsSubmitted(true);
      enqueueSnackbar(
        `Booking ${res.data.bookingReference} submitted successfully!`,
        { variant: "success" },
      );
      onBookSuccess?.();
    } catch (err) {
      enqueueSnackbar(getApiErrorMessage(err), { variant: "error" });
    } finally {
      setSubmitting(false);
    }
  };

  const displayEquipment =
    detailProvider?.equipment || provider.equipmentList || [];

  return (
    <motion.div variants={modalBackdropVariants} initial={reduceMotion ? false : "initial"} animate="animate" exit="exit" transition={reduceMotion ? { duration: 0 } : undefined} className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <motion.div variants={modalPanelVariants} initial={reduceMotion ? false : "initial"} animate="animate" exit="exit" transition={reduceMotion ? { duration: 0 } : undefined} className="relative w-full max-w-4xl max-h-[90vh] bg-pixora-card border border-pixora-border rounded-2xl shadow-2xl overflow-y-auto text-white flex flex-col">
        {/* Modal Header Bar */}
        <div className="sticky top-0 z-20 flex items-center justify-between p-4 sm:p-6 bg-pixora-card/95 backdrop-blur-xl border-b border-pixora-border">
          <div className="flex items-center gap-3">
            <span className="px-3 py-1 bg-pixora-gold/20 text-pixora-gold text-xs font-bold rounded-full border border-pixora-gold/30">
              {provider.category}
            </span>
            {provider.isVerified && (
              <span className="flex items-center gap-1 text-[10px] bg-pixora-gold text-black font-extrabold px-2 py-0.5 rounded-full">
                <ShieldCheck className="w-3 h-3" /> VERIFIED CREATOR
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleStartChat}
              className="px-3 py-1.5 rounded-xl bg-black/50 border border-pixora-border hover:border-pixora-gold text-xs font-semibold text-gray-200 flex items-center gap-1.5 transition-colors"
            >
              <MessageSquare className="w-3.5 h-3.5 text-pixora-gold" />
              <span>Message</span>
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-full bg-black/40 hover:bg-black text-gray-400 hover:text-white transition-colors cursor-pointer"
              aria-label="Close provider profile"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Content */}
        <div className="p-4 sm:p-8 space-y-8">
          {/* Creator Profile Header */}
          <div className="flex flex-col md:flex-row gap-6 items-start justify-between">
            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-white mb-2">
                {provider.name}
              </h2>
              <p className="text-sm text-gray-400 flex items-center gap-1.5 mb-4">
                <MapPin className="w-4 h-4 text-pixora-gold" />
                <span>{provider.location}</span>
              </p>
              <p className="text-sm text-gray-300 font-light max-w-xl leading-relaxed">
                {detailProvider?.bio || provider.bio}
              </p>
              {displayEquipment.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-4">
                  {displayEquipment.map((eq, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-black/50 border border-pixora-border text-[11px] text-gray-300"
                    >
                      <Camera className="w-3 h-3 text-pixora-gold" />
                      {eq}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="flex items-center gap-3 bg-black/50 border border-pixora-border p-4 rounded-xl shrink-0">
              <div className="text-center px-3 border-r border-pixora-border">
                <div className="flex items-center justify-center gap-1 text-pixora-gold font-bold text-lg">
                  <Star className="w-4 h-4 fill-pixora-gold" />
                  <span>{provider.rating.toFixed(1)}</span>
                </div>
                <span className="text-[10px] text-gray-500 uppercase tracking-wider">
                  {provider.reviewsCount} Reviews
                </span>
              </div>
              <div className="text-center px-3">
                <span className="block text-white font-bold text-lg">
                  {provider.priceRange}
                </span>
                <span className="text-[10px] text-gray-500 uppercase tracking-wider">
                  Rate Range
                </span>
              </div>
            </div>
          </div>

          {/* Portfolio Showcase */}
          <div>
            <h3 className="text-sm font-semibold tracking-wider text-gray-400 uppercase mb-4">
              Portfolio Work
            </h3>
            {loadingDetails ? (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[1, 2, 3].map((n) => (
                  <div
                    key={n}
                    className="h-48 rounded-xl bg-black/40 animate-pulse"
                  />
                ))}
              </div>
            ) : portfolioItems.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {portfolioItems.map((item) => (
                  <div
                    key={item._id}
                    className="h-48 rounded-xl overflow-hidden border border-pixora-border group relative bg-black"
                  >
                    {item.mediaType === "video" ? (
                      <video
                        src={item.mediaUrl}
                        controls
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <img
                        src={item.mediaUrl}
                        alt={item.caption || "Portfolio work"}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    )}
                    {item.caption && (
                      <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/80 to-transparent p-2.5 text-[11px] text-gray-200">
                        {item.caption}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {provider.portfolioSamples.map((imgUrl, index) => (
                  <div
                    key={index}
                    className="h-48 rounded-xl overflow-hidden border border-pixora-border group relative"
                  >
                    <img
                      src={imgUrl}
                      alt={`Portfolio sample ${index + 1}`}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Client Reviews */}
          {reviews.length > 0 && (
            <div>
              <h3 className="text-sm font-semibold tracking-wider text-gray-400 uppercase mb-4">
                Verified Client Reviews ({reviews.length})
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {reviews.slice(0, 4).map((rev) => (
                  <div
                    key={rev._id}
                    className="bg-black/40 border border-pixora-border rounded-xl p-4 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-white">
                        {typeof rev.customerId === "object"
                          ? rev.customerId.fullName
                          : "Pixora Client"}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs text-pixora-gold font-bold">
                        <Star className="w-3.5 h-3.5 fill-pixora-gold" />
                        {rev.overallRating.toFixed(1)}
                      </span>
                    </div>
                    {rev.comment && (
                      <p className="text-xs text-gray-300 leading-relaxed">
                        &ldquo;{rev.comment}&rdquo;
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Booking Request Form */}
          <div className="border-t border-pixora-border pt-8">
            <h3 className="text-lg font-bold text-white mb-4">
              Request a Booking
            </h3>

            {isSubmitted ? (
              <div className="bg-pixora-gold/10 border border-pixora-gold/30 rounded-2xl p-6 text-center space-y-3">
                <CheckCircle className="w-12 h-12 text-pixora-gold mx-auto" />
                <h4 className="text-lg font-bold text-white">
                  Booking Request Sent! ({createdRef})
                </h4>
                <p className="text-xs text-gray-300 max-w-md mx-auto">
                  {provider.name} has received your request. You can track
                  status, message them, and manage payment in your dashboard.
                </p>
                <div className="flex justify-center gap-3 pt-2">
                  <button
                    onClick={() => {
                      onClose();
                      navigate("/dashboard");
                    }}
                    className="px-6 py-2 bg-pixora-gold text-black font-semibold text-xs rounded-xl hover:bg-pixora-goldHover transition-all cursor-pointer"
                  >
                    Track in Dashboard
                  </button>
                  <button
                    onClick={onClose}
                    className="px-5 py-2 bg-black/50 border border-pixora-border text-gray-300 text-xs rounded-xl"
                  >
                    Close
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-gray-400 font-semibold mb-1">
                      Service Package
                    </label>
                    <select
                      value={selectedServiceId}
                      onChange={(e) => {
                        const sid = e.target.value;
                        setSelectedServiceId(sid);
                        const found = services.find((s) => s._id === sid);
                        if (found) {
                          setCustomPrice(String(found.basePrice));
                          setDurationHours(found.durationHours || 3);
                        }
                      }}
                      className="form-control text-sm"
                    >
                      {services.map((srv) => (
                        <option
                          key={srv._id}
                          value={srv._id}
                          className="bg-pixora-card"
                        >
                          {srv.title} — {formatNaira(srv.basePrice)} (
                          {srv.durationHours}h)
                        </option>
                      ))}
                      <option value="" className="bg-pixora-card">
                        Custom Project / Negotiated Rate
                      </option>
                    </select>
                  </div>

                  {!selectedService && (
                    <div>
                      <label className="block text-xs uppercase tracking-wider text-gray-400 font-semibold mb-1">
                        Agreed / Proposed Budget (₦)
                      </label>
                      <input
                        type="number"
                        required
                        min={1000}
                        value={customPrice}
                        onChange={(e) => setCustomPrice(e.target.value)}
                        className="form-control text-sm"
                      />
                    </div>
                  )}

                  <div>
                    <label className="block text-xs uppercase tracking-wider text-gray-400 font-semibold mb-1">
                      Event Date
                    </label>
                    <div className="flex items-center bg-black/60 border border-pixora-border rounded-xl px-3 py-2.5">
                      <Calendar className="w-4 h-4 text-pixora-gold mr-2.5 shrink-0" />
                      <input
                        type="date"
                        required
                        value={selectedDate}
                        onChange={(e) => setSelectedDate(e.target.value)}
                        className="w-full bg-transparent text-sm text-white focus:outline-none cursor-pointer"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs uppercase tracking-wider text-gray-400 font-semibold mb-1">
                        Start Time
                      </label>
                      <input
                        type="time"
                        required
                        value={eventTime}
                        onChange={(e) => setEventTime(e.target.value)}
                        className="form-control text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs uppercase tracking-wider text-gray-400 font-semibold mb-1">
                        Duration (hrs)
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={24}
                        required
                        value={durationHours}
                        onChange={(e) =>
                          setDurationHours(Math.max(1, Number(e.target.value)))
                        }
                        className="form-control text-sm"
                      />
                    </div>
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs uppercase tracking-wider text-gray-400 font-semibold mb-1">
                      Shoot Location
                    </label>
                    <input
                      type="text"
                      required
                      value={locationText}
                      onChange={(e) => setLocationText(e.target.value)}
                      placeholder="e.g. Lekki Phase 1, Lagos"
                      className="form-control text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-gray-400 font-semibold mb-1">
                    Project Scope / Requirements
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={projectNotes}
                    onChange={(e) => setProjectNotes(e.target.value)}
                    placeholder="Describe your event, deliverables required, or visual references..."
                    className="form-control text-sm"
                  />
                </div>

                {/* Two-Sided Payment Option */}
                <div>
                  <label className="block text-xs uppercase tracking-wider text-gray-400 font-semibold mb-2">
                    Payment Arrangement
                  </label>
                  <div className="grid grid-cols-1 gap-3">
                    <button
                      type="button"
                      className={`p-3.5 rounded-xl border text-left transition-all ${
                        paymentMethod === "direct"
                          ? "border-pixora-gold bg-pixora-gold/10"
                          : "border-pixora-border bg-black/40 hover:border-gray-500"
                      }`}
                    >
                      <div className="flex items-center gap-2 font-bold text-xs text-white">
                        <Wallet className="w-4 h-4 text-pixora-gold" />
                        <span>Option A: Direct Payment</span>
                      </div>
                      <p className="text-[11px] text-gray-400 mt-1">
                        This records a direct payment arrangement only. Pixora
                        does not process, hold, or verify payment declarations.
                      </p>
                    </button>
                  </div>
                </div>

                {/* Live Price Summary */}
                <div className="bg-black/40 border border-pixora-border rounded-xl p-4 space-y-2 text-xs">
                  <div className="flex justify-between text-gray-400">
                    <span>Agreed service price</span>
                    <span className="text-white font-semibold">
                      {formatNaira(agreedPriceNum)}
                    </span>
                  </div>
                  <p className="text-gray-300">Pixora commission: 10% of the agreed booking price. Creator expected share: 90%. The backend records the exact amounts in the booking agreement.</p>
                  <div className="flex justify-between border-t border-pixora-border pt-2 font-bold text-sm">
                    <span>Total agreed booking price</span>
                    <span className="text-pixora-gold">
                      {formatNaira(agreedPriceNum)}
                    </span>
                  </div>
                </div>

                <label className="flex items-start gap-2.5 text-xs text-gray-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={acceptedTerms}
                    onChange={(e) => setAcceptedTerms(e.target.checked)}
                    className="mt-0.5 accent-pixora-gold h-4 w-4"
                  />
                  <span>
                    I confirm the service, date, location, cancellation and
                    rescheduling expectations above. I understand the 10% Pixora
                    commission and 90% creator share are accounting figures and
                    Pixora payment processing is currently disabled.
                  </span>
                </label>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3.5 bg-pixora-gold hover:bg-pixora-goldHover text-black font-bold text-xs uppercase tracking-wider rounded-xl transition-all shadow-lg shadow-pixora-gold/10 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  {submitting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                  <span>
                    {submitting
                      ? "Submitting Request..."
                      : "Submit Booking Request"}
                  </span>
                </button>
              </form>
            )}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default ProviderModal;
