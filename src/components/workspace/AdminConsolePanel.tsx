import React, { useEffect, useState } from "react";
import {
  BadgeCheck,
  ShieldAlert,
  UserX,
  UserCheck,
  Plus,
  Star,
} from "lucide-react";
import { useSnackbar } from "notistack";
import {
  adminListUsers,
  adminListProviders,
  adminListDisputes,
  adminListModerationEvents,
  adminListReviews,
  adminListPortfolios,
  adminReviewVerification,
  adminUpdateUserSuspension,
  adminDeleteReview,
  adminDeletePortfolioItem,
  adminResolveDispute,
  adminUpdateModerationEvent,
  categoryList,
  categoryCreate,
  categoryUpdate,
} from "@/api";
import { getApiErrorMessage } from "@/api/client";
import type {
  AuthUser,
  BackendProvider,
  CategoryItem,
  DisputeItem,
  ModerationEventItem,
  PortfolioItem,
  ReviewItem,
} from "@/types";

export const AdminConsolePanel: React.FC<{
  mode: "users" | "categories" | "disputes" | "reviews";
}> = ({ mode }) => {
  const { enqueueSnackbar } = useSnackbar();
  const [users, setUsers] = useState<AuthUser[]>([]);
  const [providers, setProviders] = useState<BackendProvider[]>([]);
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [disputes, setDisputes] = useState<DisputeItem[]>([]);
  const [moderationEvents, setModerationEvents] = useState<
    ModerationEventItem[]
  >([]);
  const [catName, setCatName] = useState("");
  const [catDesc, setCatDesc] = useState("");
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [portfolios, setPortfolios] = useState<PortfolioItem[]>([]);

  const loadData = async () => {
    try {
      if (mode === "users") {
        const [uRes, pRes] = await Promise.all([
          adminListUsers(),
          adminListProviders(),
        ]);
        if (pRes instanceof Error) throw pRes;
        if (uRes instanceof Error) throw uRes;
        setUsers(uRes.data);
        setProviders(pRes.data);
      } else if (mode === "categories") {
        const cRes = await categoryList(true);
        if (cRes instanceof Error) throw cRes;
        setCategories(cRes.data);
      } else if (mode === "disputes") {
        const [dRes, mRes] = await Promise.all([
          adminListDisputes(),
          adminListModerationEvents(),
        ]);
        if (mRes instanceof Error) throw mRes;
        if (dRes instanceof Error) throw dRes;
        setDisputes(dRes.data);
        setModerationEvents(mRes.data);
      } else {
        const [rRes, pRes] = await Promise.all([
          adminListReviews(),
          adminListPortfolios(),
        ]);
        if (pRes instanceof Error) throw pRes;
        if (rRes instanceof Error) throw rRes;
        setReviews(rRes.data);
        setPortfolios(pRes.data);
      }
    } catch (err) {
      enqueueSnackbar(getApiErrorMessage(err), { variant: "error" });
    }
  };

  useEffect(() => {
    void loadData();
  }, [mode]);

  if (mode === "users") {
    return (
      <div className="space-y-6">
        <div className="rounded-2xl border border-white/[0.08] bg-[#11120F] p-5 space-y-4">
          <h3 className="font-bold text-base">
            Creator Verification Queue ({providers.length})
          </h3>
          <div className="space-y-3">
            {providers.map((prov) => (
              <div
                key={prov._id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-white/[0.07] bg-black/20 p-4"
              >
                <div>
                  <p className="font-semibold text-sm flex items-center gap-2">
                    {prov.businessName || prov.userId?.fullName}
                    <span className="text-[10px] px-2 py-0.5 rounded-full border border-white/10 uppercase text-gray-300">
                      {prov.verificationStatus}
                    </span>
                  </p>
                  <p className="text-xs text-gray-400 mt-0.5">
                    {prov.userId?.email} · {prov.city}, {prov.state} ·{" "}
                    {prov.idDocumentType || "No ID uploaded"}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={async () => {
                      const apiResult1 = await adminReviewVerification(
                        prov._id,
                        {
                          status: "verified",
                        },
                      );
                      if (apiResult1 instanceof Error) throw apiResult1;
                      enqueueSnackbar("Provider verified!", {
                        variant: "success",
                      });
                      await loadData();
                    }}
                    className="px-3 py-1.5 rounded-lg bg-[#E2BE58] text-black font-bold text-xs inline-flex items-center gap-1"
                  >
                    <BadgeCheck size={13} /> Verify
                  </button>
                  <button
                    onClick={async () => {
                      const apiResult2 = await adminReviewVerification(
                        prov._id,
                        {
                          status: "unverified",
                          notes: "Additional documentation needed",
                        },
                      );
                      if (apiResult2 instanceof Error) throw apiResult2;
                      enqueueSnackbar("Verification declined.", {
                        variant: "info",
                      });
                      await loadData();
                    }}
                    className="px-3 py-1.5 rounded-lg border border-white/10 text-xs text-gray-300"
                  >
                    Set Unverified
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-white/[0.08] bg-[#11120F] p-5 space-y-4">
          <h3 className="font-bold text-base">All Users ({users.length})</h3>
          <div className="space-y-2">
            {users.map((u) => (
              <div
                key={u._id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-xl border border-white/[0.06] bg-black/20 p-3.5 text-xs"
              >
                <div>
                  <p className="font-semibold text-white">
                    {u.fullName}{" "}
                    <span className="text-[#E2BE58] uppercase text-[10px]">
                      ({u.role})
                    </span>
                  </p>
                  <p className="text-gray-400">
                    {u.email} · Email{" "}
                    {u.isEmailVerified ? "verified" : "unverified"} ·{" "}
                    {u.isSuspended ? "SUSPENDED" : "Active"}
                  </p>
                </div>
                {u.role !== "admin" && (
                  <button
                    onClick={async () => {
                      const apiResult3 = await adminUpdateUserSuspension(
                        u._id,
                        {
                          isSuspended: !u.isSuspended,
                        },
                      );
                      if (apiResult3 instanceof Error) throw apiResult3;
                      enqueueSnackbar("User status updated", {
                        variant: "success",
                      });
                      await loadData();
                    }}
                    className={`px-3 py-1.5 rounded-lg font-semibold inline-flex items-center gap-1 ${
                      u.isSuspended
                        ? "bg-emerald-500/20 text-emerald-300"
                        : "bg-rose-500/15 text-rose-300"
                    }`}
                  >
                    {u.isSuspended ? (
                      <>
                        <UserCheck size={13} /> Reinstate
                      </>
                    ) : (
                      <>
                        <UserX size={13} /> Suspend
                      </>
                    )}
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (mode === "categories") {
    return (
      <div className="space-y-5">
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            try {
              const apiResult4 = await categoryCreate({
                name: catName,
                description: catDesc,
              });
              if (apiResult4 instanceof Error) throw apiResult4;
              setCatName("");
              setCatDesc("");
              enqueueSnackbar("Category created!", { variant: "success" });
              await loadData();
            } catch (err) {
              enqueueSnackbar(getApiErrorMessage(err), { variant: "error" });
            }
          }}
          className="rounded-2xl border border-white/[0.08] bg-[#11120F] p-5 grid grid-cols-1 sm:grid-cols-3 gap-3"
        >
          <input
            type="text"
            required
            value={catName}
            onChange={(e) => setCatName(e.target.value)}
            placeholder="Category name"
            className="form-control text-xs"
          />
          <input
            type="text"
            value={catDesc}
            onChange={(e) => setCatDesc(e.target.value)}
            placeholder="Description"
            className="form-control text-xs"
          />
          <button
            type="submit"
            className="rounded-xl bg-[#E2BE58] text-black font-bold text-xs flex items-center justify-center gap-1 py-2.5"
          >
            <Plus size={14} /> Add Category
          </button>
        </form>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {categories.map((cat) => (
            <div
              key={cat._id}
              className="rounded-xl border border-white/[0.08] bg-[#11120F] p-4 flex items-center justify-between gap-3"
            >
              <div>
                <p className="font-semibold text-sm">{cat.name}</p>
                <p className="text-xs text-gray-400">{cat.description}</p>
              </div>
              <button
                onClick={async () => {
                  const apiResult5 = await categoryUpdate(cat._id, {
                    isActive: !cat.isActive,
                  });
                  if (apiResult5 instanceof Error) throw apiResult5;
                  await loadData();
                }}
                className={`px-3 py-1 rounded-lg text-xs font-semibold ${
                  cat.isActive
                    ? "bg-emerald-500/15 text-emerald-300"
                    : "bg-white/5 text-gray-400"
                }`}
              >
                {cat.isActive ? "Active" : "Inactive"}
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (mode === "reviews") {
    return (
      <div className="space-y-6">
        <section className="space-y-3 rounded-2xl border border-white/[0.08] bg-[#11120F] p-5">
          <h3 className="font-bold">Reviews ({reviews.length})</h3>
          {reviews.map((review) => (
            <article
              key={review._id}
              className="flex flex-col justify-between gap-3 rounded-xl border border-white/[0.07] p-4 sm:flex-row"
            >
              <div>
                <p className="flex items-center gap-1 font-semibold">
                  <Star size={14} className="text-[#E2BE58]" />{" "}
                  {review.overallRating}/5 ·{" "}
                  {typeof review.bookingId === "string"
                    ? review.bookingId
                    : review.bookingId.bookingReference || "Completed booking"}
                </p>
                <p className="mt-1 text-xs text-gray-400">
                  {review.comment || "No written comment"}
                </p>
              </div>
              <button
                type="button"
                onClick={async () => {
                  const apiResult6 = await adminDeleteReview(review._id);
                  if (apiResult6 instanceof Error) throw apiResult6;
                  await loadData();
                }}
                className="rounded-lg border border-rose-400/20 px-3 py-2 text-xs text-rose-300"
              >
                Remove review
              </button>
            </article>
          ))}
          {reviews.length === 0 && (
            <p className="text-xs text-gray-500">No reviews recorded.</p>
          )}
        </section>
        <section className="space-y-3 rounded-2xl border border-white/[0.08] bg-[#11120F] p-5">
          <h3 className="font-bold">Portfolio items ({portfolios.length})</h3>
          {portfolios.map((item) => (
            <article
              key={item._id}
              className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.07] p-4"
            >
              <div className="min-w-0">
                <p className="truncate font-semibold">
                  {item.caption || item.mediaType}
                </p>
                <p className="truncate text-xs text-gray-500">
                  {item.mediaUrl}
                </p>
              </div>
              <button
                type="button"
                onClick={async () => {
                  const apiResult7 = await adminDeletePortfolioItem(item._id);
                  if (apiResult7 instanceof Error) throw apiResult7;
                  await loadData();
                }}
                className="shrink-0 rounded-lg border border-rose-400/20 px-3 py-2 text-xs text-rose-300"
              >
                Remove
              </button>
            </article>
          ))}
          {portfolios.length === 0 && (
            <p className="text-xs text-gray-500">
              No portfolio items recorded.
            </p>
          )}
        </section>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-white/[0.08] bg-[#11120F] p-5 space-y-3">
        <h3 className="font-bold text-base">Disputes ({disputes.length})</h3>
        {disputes.length === 0 ? (
          <p className="text-xs text-gray-500">No disputes filed.</p>
        ) : (
          disputes.map((d) => (
            <div
              key={d._id}
              className="rounded-xl border border-white/[0.07] bg-black/20 p-4 space-y-2 text-xs"
            >
              <div className="flex justify-between items-center">
                <span className="font-bold text-[#E2BE58]">
                  {d.bookingReference} · {d.reason}
                </span>
                <span className="uppercase px-2 py-0.5 rounded-full border border-white/10 text-[10px]">
                  {d.status}
                </span>
              </div>
              <p className="text-gray-300">{d.description}</p>
              <div className="flex gap-2 pt-1">
                <button
                  onClick={async () => {
                    const apiResult8 = await adminResolveDispute(d._id, {
                      status: "resolved_release",
                    });
                    if (apiResult8 instanceof Error) throw apiResult8;
                    await loadData();
                  }}
                  className="px-3 py-1.5 rounded-lg bg-emerald-500/20 text-emerald-300 font-semibold"
                >
                  Resolve (Complete)
                </button>
                <button
                  onClick={async () => {
                    const apiResult9 = await adminResolveDispute(d._id, {
                      status: "resolved_refund",
                    });
                    if (apiResult9 instanceof Error) throw apiResult9;
                    await loadData();
                  }}
                  className="px-3 py-1.5 rounded-lg bg-rose-500/20 text-rose-300 font-semibold"
                >
                  Resolve (Cancel booking; payments handled directly)
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="rounded-2xl border border-white/[0.08] bg-[#11120F] p-5 space-y-3">
        <h3 className="font-bold text-base flex items-center gap-2">
          <ShieldAlert size={16} className="text-amber-300" /> Moderation Events
          ({moderationEvents.length})
        </h3>
        {moderationEvents.length === 0 ? (
          <p className="text-xs text-gray-500">No flagged moderation events.</p>
        ) : (
          moderationEvents.map((evt) => (
            <div
              key={evt._id}
              className="rounded-xl border border-white/[0.07] bg-black/20 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
            >
              <div>
                <p className="font-semibold text-white">
                  {evt.userId?.fullName} ({evt.userId?.email})
                </p>
                <p className="text-amber-300 text-[11px]">
                  Flags: {evt.flagTypes.join(", ")}
                </p>
                <p className="text-gray-400 mt-1">
                  &ldquo;{evt.excerpt}&rdquo;
                </p>
              </div>
              <div className="flex gap-2 shrink-0">
                <button
                  onClick={async () => {
                    const apiResult10 = await adminUpdateModerationEvent(
                      evt._id,
                      {
                        status: "reviewed",
                      },
                    );
                    if (apiResult10 instanceof Error) throw apiResult10;
                    await loadData();
                  }}
                  className="px-3 py-1.5 rounded-lg bg-white/10 text-gray-200"
                >
                  Mark Reviewed
                </button>
                <button
                  onClick={async () => {
                    const apiResult11 = await adminUpdateModerationEvent(
                      evt._id,
                      {
                        status: "dismissed",
                      },
                    );
                    if (apiResult11 instanceof Error) throw apiResult11;
                    await loadData();
                  }}
                  className="px-3 py-1.5 rounded-lg border border-white/10 text-gray-400"
                >
                  Dismiss
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default AdminConsolePanel;
