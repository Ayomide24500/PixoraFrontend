import React, { useState } from "react";
import {
  CalendarDays,
  Clock3,
  MapPin,
  Camera,
  MessageCircle,
  ShieldCheck,
  AlertTriangle,
  Star,
  CheckCircle2,
  XCircle,
  Wallet,
  CreditCard,
  Plus,
} from "lucide-react";
import { useSnackbar } from "notistack";
import { StaggerContainer, StaggerItem } from "@/components/animations/Stagger";
import type { BackendBooking, BackendBookingStatus, Role } from "@/types";
import {
  bookingRespond,
  bookingConfirm,
  bookingStart,
  bookingRequestCompletion,
  bookingConfirmCompletion,
  bookingCancel,
  disputeCreate,
  messagingStartConversation,
  paymentDeclareDirectPayment,
  paymentInitializeSecuredPayment,
  paymentConfirmDirectPayment,
  reviewCreate,
} from "@/api";
import { getApiErrorMessage } from "@/api/client";

const moneyMinor = (minor: number) =>
  `₦${(minor / 100).toLocaleString("en-NG", { maximumFractionDigits: 0 })}`;

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

const statusStyles: Record<BackendBookingStatus, string> = {
  pending: "border-amber-400/25 bg-amber-400/10 text-amber-300",
  accepted: "border-sky-400/25 bg-sky-400/10 text-sky-300",
  confirmed: "border-indigo-400/25 bg-indigo-400/10 text-indigo-300",
  in_progress: "border-cyan-400/25 bg-cyan-400/10 text-cyan-300",
  awaiting_completion: "border-purple-400/25 bg-purple-400/10 text-purple-300",
  completed: "border-emerald-400/25 bg-emerald-400/10 text-emerald-300",
  rejected: "border-rose-400/25 bg-rose-400/10 text-rose-300",
  cancelled: "border-white/10 bg-white/5 text-gray-400",
  disputed: "border-rose-500/40 bg-rose-500/15 text-rose-300",
};

interface BookingsPanelProps {
  role: Role;
  bookings: BackendBooking[];
  onRefresh: () => Promise<void>;
  onOpenChat: (conversationId: string) => void;
  onDiscover?: () => void;
  statusFilter?: "all" | "pending" | "active" | "completed" | "cancelled" | "disputed";
}

const BookingsPanel: React.FC<BookingsPanelProps> = ({
  role,
  bookings,
  onRefresh,
  onOpenChat,
  onDiscover,
  statusFilter = "all",
}) => {
  const { enqueueSnackbar } = useSnackbar();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [agreementAcceptedIds, setAgreementAcceptedIds] = useState<string[]>([]);

  // Direct payment declaration modal
  const [directModalBooking, setDirectModalBooking] =
    useState<BackendBooking | null>(null);
  const [directAmount, setDirectAmount] = useState("");
  const [directNotes, setDirectNotes] = useState("");

  // Secured payment milestone modal
  const [securedModalBooking, setSecuredModalBooking] =
    useState<BackendBooking | null>(null);
  const [securedAmount, setSecuredAmount] = useState("");
  const [milestoneLabel, setMilestoneLabel] = useState("Booking Payment");

  // Review modal
  const [reviewBooking, setReviewBooking] = useState<BackendBooking | null>(
    null,
  );
  const [overallRating, setOverallRating] = useState(5);
  const [qualityRating, setQualityRating] = useState(5);
  const [communicationRating, setCommunicationRating] = useState(5);
  const [professionalismRating, setProfessionalismRating] = useState(5);
  const [timelinessRating, setTimelinessRating] = useState(5);
  const [valueRating, setValueRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");

  // Dispute modal
  const [disputeBooking, setDisputeBooking] = useState<BackendBooking | null>(
    null,
  );
  const [disputeReason, setDisputeReason] = useState("Service quality / scope");
  const [disputeDesc, setDisputeDesc] = useState("");

  const runAction = async (
    id: string,
    fn: () => Promise<{ message?: string } | Error>,
  ) => {
    setBusyId(id);
    try {
      const res = await fn();
      if (res instanceof Error) throw res;
      enqueueSnackbar(res?.message || "Updated successfully", {
        variant: "success",
      });
      await onRefresh();
    } catch (err) {
      enqueueSnackbar(getApiErrorMessage(err), { variant: "error" });
    } finally {
      setBusyId(null);
    }
  };

  const handleOpenChatForBooking = async (bookingId: string) => {
    try {
      const res = await messagingStartConversation({ bookingId });
      if (res instanceof Error) throw res;
      onOpenChat(res.data._id);
    } catch (err) {
      enqueueSnackbar(getApiErrorMessage(err), { variant: "error" });
    }
  };

  const handleDirectDeclareSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!directModalBooking) return;
    await runAction(directModalBooking._id, () =>
      paymentDeclareDirectPayment(directModalBooking._id, {
        amount: Number(directAmount),
        notes: directNotes,
      }),
    );
    setDirectModalBooking(null);
  };

  const handleSecuredInitSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!securedModalBooking) return;
    setBusyId(securedModalBooking._id);
    try {
      const res = await paymentInitializeSecuredPayment(
        securedModalBooking._id,
        {
          amount: Number(securedAmount),
          milestoneLabel,
        },
      );
      if (res instanceof Error) throw res;
      if (res.data.authorizationUrl) {
        window.location.href = res.data.authorizationUrl;
      } else {
        enqueueSnackbar("Secured payment initialized.", { variant: "success" });
        await onRefresh();
      }
      setSecuredModalBooking(null);
    } catch (err) {
      enqueueSnackbar(getApiErrorMessage(err), { variant: "warning" });
    } finally {
      setBusyId(null);
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewBooking) return;
    await runAction(reviewBooking._id, () =>
      reviewCreate({
        bookingId: reviewBooking._id,
        overallRating,
        qualityRating,
        communicationRating,
        professionalismRating,
        timelinessRating,
        valueRating,
        comment: reviewComment,
      }),
    );
    setReviewBooking(null);
    setReviewComment("");
  };

  const handleDisputeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!disputeBooking) return;
    await runAction(disputeBooking._id, () =>
      disputeCreate({
        bookingId: disputeBooking._id,
        reason: disputeReason,
        description: disputeDesc,
      }),
    );
    setDisputeBooking(null);
    setDisputeDesc("");
  };

  const ratingFields: [
    string,
    number,
    React.Dispatch<React.SetStateAction<number>>,
  ][] = [
    ["Overall Rating", overallRating, setOverallRating],
    ["Work Quality", qualityRating, setQualityRating],
    ["Communication", communicationRating, setCommunicationRating],
    ["Professionalism", professionalismRating, setProfessionalismRating],
    ["Timeliness", timelinessRating, setTimelinessRating],
    ["Value for Money", valueRating, setValueRating],
  ];

  const visibleBookings = bookings.filter((booking) => {
    if (statusFilter === "all") return true;
    if (statusFilter === "pending") return booking.bookingStatus === "pending";
    if (statusFilter === "active") return ["accepted", "confirmed", "in_progress", "awaiting_completion"].includes(booking.bookingStatus);
    return booking.bookingStatus === statusFilter;
  });

  return (
    <div className="space-y-5">
      {role === "customer" && onDiscover && (
        <div className="flex justify-end">
          <button
            onClick={onDiscover}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#E2BE58] px-4 py-2.5 text-xs font-bold text-black hover:bg-[#efd276]"
          >
            <Plus size={15} /> Find a creator
          </button>
        </div>
      )}

      {visibleBookings.length === 0 ? (
        <div className="rounded-2xl border border-white/[0.08] bg-[#11120F] p-12 text-center">
          <CalendarDays className="mx-auto mb-3 text-gray-500" />
          <p className="font-semibold">No bookings yet</p>
          <p className="mt-1 text-xs text-gray-500">
            New Pixora booking requests will appear here.
          </p>
        </div>
      ) : (
        <StaggerContainer className="space-y-4">
          {visibleBookings.map((booking) => {
            const isBusy = busyId === booking._id;
            const providerName =
              booking.providerId?.businessName ||
              booking.providerId?.userId?.fullName ||
              "Creator";
            const customerName = booking.customerId?.fullName || "Client";

            return (
              <StaggerItem
                key={booking._id}
                className="rounded-2xl border border-white/[0.08] bg-[#11120F] p-4 sm:p-5 space-y-4"
              >
                <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
                  <div className="flex items-start gap-3">
                    <div className="rounded-xl bg-[#E2BE58]/10 p-3 text-[#E2BE58]">
                      <Camera size={19} />
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-semibold">
                          {booking.serviceDescription}
                        </h3>
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                            statusStyles[booking.bookingStatus]
                          }`}
                        >
                          {booking.bookingStatus.replace(/_/g, " ")}
                        </span>
                        <span className="inline-flex rounded-full border border-white/10 bg-black/40 px-2.5 py-0.5 text-[10px] font-semibold text-gray-300">
                          {booking.paymentMethod === "pixora_secured"
                            ? "Option B · Pixora-Secured"
                            : "Option A · Direct Payment"}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-gray-400">
                        <span className="text-[#E2BE58] font-semibold">
                          {booking.bookingReference}
                        </span>{" "}
                        · {role === "provider" ? customerName : providerName}
                      </p>
                      <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-500">
                        <span>
                          <CalendarDays size={12} className="mr-1 inline" />
                          {formatDate(booking.eventDate)}
                        </span>
                        <span>
                          <Clock3 size={12} className="mr-1 inline" />
                          {booking.eventTime || "TBD"} ·{" "}
                          {booking.durationHours || 3} hrs
                        </span>
                        <span>
                          <MapPin size={12} className="mr-1 inline" />
                          {booking.locationText}
                        </span>
                      </p>
                      {booking.jobDescription && (
                        <p className="mt-2 text-xs text-gray-300 bg-black/30 border border-white/[0.05] rounded-lg px-3 py-2">
                          {booking.jobDescription}
                        </p>
                      )}
                  {booking.agreementSnapshot?.text && <p className="mt-2 rounded-lg border border-[#E2BE58]/15 bg-[#E2BE58]/5 px-3 py-2 text-xs leading-5 text-gray-300">Agreement {booking.agreementSnapshot.version}: {booking.agreementSnapshot.text}</p>}
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-wrap items-center gap-2">
                    {role !== "admin" && (
                      <button
                        type="button"
                        onClick={() => handleOpenChatForBooking(booking._id)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 px-3 py-2 text-xs text-gray-200 hover:border-[#E2BE58]/40 hover:text-[#E2BE58]"
                      >
                        <MessageCircle size={13} /> Message
                      </button>
                    )}

                    {/* Provider Actions */}
                    {role === "provider" &&
                      booking.bookingStatus === "pending" && (
                        <>
                          <label className="flex basis-full items-start gap-2 rounded-lg border border-[#E2BE58]/20 bg-[#E2BE58]/5 p-3 text-xs text-gray-300">
                            <input type="checkbox" checked={agreementAcceptedIds.includes(booking._id)} onChange={(event) => setAgreementAcceptedIds((current) => event.target.checked ? [...current, booking._id] : current.filter((id) => id !== booking._id))} className="mt-0.5 accent-[#E2BE58]" />
                            <span>I reviewed the service requirements and financial agreement. Pixora receives 10% commission from the agreed price; my expected share is 90%. These are accounting amounts, and Pixora does not process payments.</span>
                          </label>
                          <button
                            disabled={isBusy}
                            onClick={() =>
                              runAction(booking._id, () =>
                                bookingRespond(booking._id, {
                                  action: "reject",
                                }),
                              )
                            }
                            className="inline-flex items-center gap-1 rounded-lg border border-white/10 px-3 py-2 text-xs text-gray-300 hover:border-rose-400/30 hover:text-rose-300"
                          >
                            <XCircle size={13} /> Decline
                          </button>
                          <button
                            disabled={isBusy || !agreementAcceptedIds.includes(booking._id)}
                            onClick={() =>
                              runAction(booking._id, () =>
                                bookingRespond(booking._id, {
                                  action: "accept",
                                  agreementAccepted: true,
                                }),
                              )
                            }
                            className="inline-flex items-center gap-1 rounded-lg bg-[#E2BE58] px-3 py-2 text-xs font-bold text-black hover:bg-[#efd276]"
                          >
                            <CheckCircle2 size={13} /> Accept
                          </button>
                        </>
                      )}

                    {booking.bookingStatus === "accepted" &&
                      (role === "customer" || role === "provider") && (
                        <button
                          disabled={isBusy}
                          onClick={() =>
                            runAction(booking._id, () =>
                              bookingConfirm(booking._id),
                            )
                          }
                          className="rounded-lg bg-[#E2BE58] px-3 py-2 text-xs font-bold text-black"
                        >
                          Confirm Agreement
                        </button>
                      )}

                    {role === "provider" &&
                      booking.bookingStatus === "confirmed" && (
                        <button
                          disabled={isBusy}
                          onClick={() =>
                            runAction(booking._id, () =>
                              bookingStart(booking._id),
                            )
                          }
                          className="rounded-lg bg-sky-400 px-3 py-2 text-xs font-bold text-black"
                        >
                          Start Shoot
                        </button>
                      )}

                    {role === "provider" &&
                      (booking.bookingStatus === "confirmed" ||
                        booking.bookingStatus === "in_progress") && (
                        <button
                          disabled={isBusy}
                          onClick={() =>
                            runAction(booking._id, () =>
                              bookingRequestCompletion(booking._id),
                            )
                          }
                          className="rounded-lg bg-emerald-400 px-3 py-2 text-xs font-bold text-black"
                        >
                          Request Completion
                        </button>
                      )}

                    {role === "provider" &&
                      booking.paymentMethod === "direct" &&
                      booking.paymentStatus === "awaiting_confirmation" && (
                        <button
                          disabled={isBusy}
                          onClick={() =>
                            runAction(booking._id, () =>
                              paymentConfirmDirectPayment(booking._id),
                            )
                          }
                          className="rounded-lg bg-emerald-400 px-3 py-2 text-xs font-bold text-black"
                        >
                          Confirm Direct Receipt
                        </button>
                      )}

                    {role === "provider" &&
                      booking.bookingStatus === "completed" &&
                      booking.paymentMethod === "pixora_secured" &&
                      booking.amountHeldMinor > 0 && (
                        <button
                          type="button"
                          disabled
                          title="Pixora does not process provider payouts"
                          className="rounded-lg border border-white/10 px-3 py-2 text-xs text-gray-400 disabled:opacity-70"
                        >
                          Payout unavailable
                        </button>
                      )}

                    {/* Customer Payment & Completion Actions */}
                    {role === "customer" &&
                      booking.paymentMethod === "direct" &&
                      booking.outstandingAmountMinor > 0 &&
                      !["cancelled", "rejected"].includes(
                        booking.bookingStatus,
                      ) && (
                        <button
                          onClick={() => {
                            setDirectModalBooking(booking);
                            setDirectAmount(
                              String(booking.outstandingAmountMinor / 100),
                            );
                            setDirectNotes("");
                          }}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-[#E2BE58] px-3 py-2 text-xs font-bold text-black"
                        >
                          <Wallet size={13} /> Declare Direct Payment
                        </button>
                      )}

                    {role === "customer" &&
                      booking.paymentMethod === "pixora_secured" &&
                      booking.outstandingAmountMinor > 0 &&
                      !["cancelled", "rejected"].includes(
                        booking.bookingStatus,
                      ) && (
                        <button
                          type="button"
                          disabled
                          title="Pixora-secured payments are not available"
                          className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 px-3 py-2 text-xs text-gray-400 disabled:opacity-70"
                        >
                          <CreditCard size={13} /> Secured payment unavailable
                        </button>
                      )}

                    {role === "customer" &&
                      (booking.bookingStatus === "awaiting_completion" ||
                        booking.bookingStatus === "in_progress") && (
                        <button
                          disabled={isBusy}
                          onClick={() =>
                            runAction(booking._id, () =>
                              bookingConfirmCompletion(booking._id),
                            )
                          }
                          className="rounded-lg bg-emerald-400 px-3 py-2 text-xs font-bold text-black"
                        >
                          Confirm Completion
                        </button>
                      )}

                    {role === "customer" &&
                      booking.bookingStatus === "completed" &&
                      !booking.hasReview && (
                        <button
                          onClick={() => setReviewBooking(booking)}
                          className="rounded-lg border border-[#E2BE58]/40 px-3 py-2 text-xs font-semibold text-[#E2BE58]"
                        >
                          Leave Review
                        </button>
                      )}

                    {["pending", "accepted", "confirmed"].includes(
                      booking.bookingStatus,
                    ) &&
                      role !== "admin" && (
                        <button
                          disabled={isBusy}
                          onClick={() =>
                            runAction(booking._id, () =>
                              bookingCancel(booking._id),
                            )
                          }
                          className="rounded-lg border border-white/10 px-3 py-2 text-xs text-gray-400 hover:border-rose-400/30 hover:text-rose-300"
                        >
                          Cancel
                        </button>
                      )}

                    {[
                      "confirmed",
                      "in_progress",
                      "awaiting_completion",
                      "completed",
                    ].includes(booking.bookingStatus) &&
                      role !== "admin" && (
                        <button
                          onClick={() => setDisputeBooking(booking)}
                          className="inline-flex items-center gap-1 rounded-lg border border-rose-500/20 px-2.5 py-2 text-xs text-rose-300 hover:bg-rose-500/10"
                        >
                          <AlertTriangle size={12} /> Dispute
                        </button>
                      )}
                  </div>
                </div>

                {/* Accurate Financial Breakdown */}
                <div className="grid gap-4 rounded-xl border border-white/[0.06] bg-black/20 p-3.5 sm:grid-cols-2 text-xs">
                  <div className="space-y-1.5">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-gray-500">
                      Payment status ·{" "}
                      {booking.paymentStatus.replace(/_/g, " ")}
                    </p>
                    <div className="flex justify-between text-gray-400">
                      <span>Agreed service price</span>
                      <span className="text-white">
                        {moneyMinor(booking.agreedPriceMinor)}
                      </span>
                    </div>
                    <div className="flex justify-between text-gray-400"><span>Pixora commission (10%)</span><span className="text-white">{moneyMinor(booking.providerCommissionMinor)}</span></div>
                    <div className="flex justify-between text-gray-400"><span>Creator expected share (90%)</span><span className="text-white">{moneyMinor(booking.providerNetMinor)}</span></div>
                    <div className="flex justify-between font-bold border-t border-white/[0.06] pt-1.5">
                      <span>Total payable</span>
                      <span className="text-[#E2BE58]">
                        {moneyMinor(booking.agreedPriceMinor)}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-gray-500">
                      Protection &amp; balances
                    </p>
                    <div className="flex justify-between text-gray-400">
                      <span>Amount paid</span>
                      <span className="text-white">
                        {moneyMinor(booking.amountPaidMinor)}
                      </span>
                    </div>
                    <p className="pt-1 text-[10px] leading-4 text-amber-200/80">Payment declarations are not proof of receipt. Direct payments are counted only after provider confirmation. Pixora processing and payouts are disabled.</p>
                    <div className="flex justify-between text-gray-400">
                      <span>Amount held by Pixora (legacy records)</span>
                      <span className="text-emerald-300">
                        {moneyMinor(booking.amountSecuredMinor)}
                      </span>
                    </div>
                    <div className="flex justify-between font-bold border-t border-white/[0.06] pt-1.5">
                      <span>Outstanding balance</span>
                      <span className="text-amber-300">
                        {moneyMinor(booking.outstandingAmountMinor)}
                      </span>
                    </div>
                  </div>
                </div>
              </StaggerItem>
            );
          })}
        </StaggerContainer>
      )}

      {/* Declare Direct Payment Modal */}
      {directModalBooking && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <form
            onSubmit={handleDirectDeclareSubmit}
            className="w-full max-w-md rounded-2xl border border-white/10 bg-[#141510] p-6 space-y-4"
          >
            <h3 className="text-lg font-bold">
              Declare Direct Payment ({directModalBooking.bookingReference})
            </h3>
            <p className="text-xs text-gray-400">
              Direct payments are sent straight to the creator. Pixora records
              your declared payment for transparency and does not hold these
              funds.
            </p>
            <div>
              <label className="block text-xs text-gray-400 mb-1">
                Amount Paid (₦)
              </label>
              <input
                type="number"
                required
                min={1}
                value={directAmount}
                onChange={(e) => setDirectAmount(e.target.value)}
                className="form-control text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">
                Transfer Reference / Notes
              </label>
              <input
                type="text"
                value={directNotes}
                onChange={(e) => setDirectNotes(e.target.value)}
                placeholder="e.g. Bank transfer ref or cash deposit"
                className="form-control text-sm"
              />
            </div>
            <div className="flex gap-2 justify-end pt-2">
              <button
                type="button"
                onClick={() => setDirectModalBooking(null)}
                className="px-4 py-2 rounded-xl border border-white/10 text-xs text-gray-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-[#E2BE58] text-black font-bold text-xs"
              >
                Record Direct Payment
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Secured Payment Modal */}
      {securedModalBooking && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <form
            onSubmit={handleSecuredInitSubmit}
            className="w-full max-w-md rounded-2xl border border-white/10 bg-[#141510] p-6 space-y-4"
          >
            <div className="flex items-center gap-2 text-[#E2BE58]">
              <ShieldCheck size={18} />
              <h3 className="text-lg font-bold text-white">
                Pixora-Secured Payment ({securedModalBooking.bookingReference})
              </h3>
            </div>
            <p className="text-xs text-gray-400">
              You can pay the full outstanding balance or a partial milestone
              deposit. Only the verified amount paid is marked as secured.
            </p>
            <div>
              <label className="block text-xs text-gray-400 mb-1">
                Milestone Label
              </label>
              <input
                type="text"
                required
                value={milestoneLabel}
                onChange={(e) => setMilestoneLabel(e.target.value)}
                className="form-control text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">
                Amount to Secure Now (₦) — Max{" "}
                {moneyMinor(securedModalBooking.outstandingAmountMinor)}
              </label>
              <input
                type="number"
                required
                min={100}
                max={securedModalBooking.outstandingAmountMinor / 100}
                value={securedAmount}
                onChange={(e) => setSecuredAmount(e.target.value)}
                className="form-control text-sm"
              />
            </div>
            <div className="flex gap-2 justify-end pt-2">
              <button
                type="button"
                onClick={() => setSecuredModalBooking(null)}
                className="px-4 py-2 rounded-xl border border-white/10 text-xs text-gray-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-[#E2BE58] text-black font-bold text-xs"
              >
                Proceed to Payment Provider
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Multi-Dimensional Review Modal */}
      {reviewBooking && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <form
            onSubmit={handleReviewSubmit}
            className="w-full max-w-lg rounded-2xl border border-white/10 bg-[#141510] p-6 space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <h3 className="text-lg font-bold">
              Review {reviewBooking.bookingReference}
            </h3>
            {ratingFields.map(([label, val, setter]) => (
              <div
                key={label}
                className="flex items-center justify-between text-xs"
              >
                <span className="text-gray-300">{label}</span>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((num) => (
                    <button
                      type="button"
                      key={num}
                      onClick={() => setter(num)}
                      aria-label={`${label} ${num} stars`}
                    >
                      <Star
                        size={18}
                        className={
                          num <= val
                            ? "fill-[#E2BE58] text-[#E2BE58]"
                            : "text-gray-600"
                        }
                      />
                    </button>
                  ))}
                </div>
              </div>
            ))}
            <textarea
              rows={3}
              required
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
              placeholder="Share your experience with this creator..."
              className="form-control text-sm"
            />
            <div className="flex gap-2 justify-end">
              <button
                type="button"
                onClick={() => setReviewBooking(null)}
                className="px-4 py-2 rounded-xl border border-white/10 text-xs text-gray-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-[#E2BE58] text-black font-bold text-xs"
              >
                Submit Review
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Dispute Modal */}
      {disputeBooking && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <form
            onSubmit={handleDisputeSubmit}
            className="w-full max-w-md rounded-2xl border border-white/10 bg-[#141510] p-6 space-y-4"
          >
            <h3 className="text-lg font-bold text-rose-300">
              Raise Dispute ({disputeBooking.bookingReference})
            </h3>
            <div>
              <label className="block text-xs text-gray-400 mb-1">Reason</label>
              <select
                value={disputeReason}
                onChange={(e) => setDisputeReason(e.target.value)}
                className="form-control text-sm"
              >
                <option className="bg-[#141510]">
                  Service quality / scope
                </option>
                <option className="bg-[#141510]">
                  No-show / missed schedule
                </option>
                <option className="bg-[#141510]">
                  Payment or deliverable disagreement
                </option>
                <option className="bg-[#141510]">Other issue</option>
              </select>
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">
                Describe what happened
              </label>
              <textarea
                rows={4}
                required
                value={disputeDesc}
                onChange={(e) => setDisputeDesc(e.target.value)}
                className="form-control text-sm"
                placeholder="Provide factual details for the Pixora review team..."
              />
            </div>
            <div className="flex gap-2 justify-end">
              <button
                type="button"
                onClick={() => setDisputeBooking(null)}
                className="px-4 py-2 rounded-xl border border-white/10 text-xs text-gray-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-rose-500 text-white font-bold text-xs"
              >
                Submit Dispute
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default BookingsPanel;
