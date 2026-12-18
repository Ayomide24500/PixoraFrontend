import React, { useEffect, useState } from "react";
import { StaggerContainer, StaggerItem } from "@/components/animations/Stagger";
import {
  Camera,
  Plus,
  ShieldCheck,
  Trash2,
  Upload,
  CheckCircle2,
  Loader2,
} from "lucide-react";
import { useSnackbar } from "notistack";
import {
  providerGetMyProfile,
  providerUpsertMyProfile,
  providerCreateService,
  providerAddPortfolioItem,
  providerSubmitVerification,
  providerUpdateService,
  providerDeleteService,
  providerDeletePortfolioItem,
} from "@/api";
import { getApiErrorMessage } from "@/api/client";
import { useCategories } from "@/hooks/usePixoraData";
import type {
  BackendProvider,
  PortfolioItem,
  ReviewItem,
  ServiceItem,
} from "@/types";

const DAY_OPTIONS = [
  { key: "mon", label: "Mon" },
  { key: "tue", label: "Tue" },
  { key: "wed", label: "Wed" },
  { key: "thu", label: "Thu" },
  { key: "fri", label: "Fri" },
  { key: "sat", label: "Sat" },
  { key: "sun", label: "Sun" },
];

type StudioView = "overview" | "services" | "portfolio" | "availability" | "verification";
const ProviderStudioPanel: React.FC<{ onTermsModal?: () => void; view?: StudioView; onNavigate?: (view: StudioView) => void }> = ({
  onTermsModal,
  view = "overview",
  onNavigate,
}) => {
  const { enqueueSnackbar } = useSnackbar();
  const { categories } = useCategories();

  const [loading, setLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profile, setProfile] = useState<BackendProvider | null>(null);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [portfolio, setPortfolio] = useState<PortfolioItem[]>([]);
  const [reviews, setReviews] = useState<ReviewItem[]>([]);

  // Profile form fields
  const [businessName, setBusinessName] = useState("");
  const [bio, setBio] = useState("");
  const [selectedCategoryIds, setSelectedCategoryIds] = useState<string[]>([]);
  const [stateVal, setStateVal] = useState("Lagos");
  const [cityVal, setCityVal] = useState("Lagos");
  const [areaVal, setAreaVal] = useState("Lekki");
  const [priceMin, setPriceMin] = useState(50000);
  const [priceMax, setPriceMax] = useState(250000);
  const [equipmentInput, setEquipmentInput] = useState("");
  const [equipment, setEquipment] = useState<string[]>([]);
  const [availabilityDays, setAvailabilityDays] = useState<string[]>([
    "mon",
    "tue",
    "wed",
    "thu",
    "fri",
    "sat",
  ]);
  const [blockedDates, setBlockedDates] = useState<string[]>([]);
  const [blockedDateInput, setBlockedDateInput] = useState("");
  const [isAcceptingBookings, setIsAcceptingBookings] = useState(true);
  const [termsAccepted, setTermsAccepted] = useState(false);

  // New Service state
  const [srvTitle, setSrvTitle] = useState("");
  const [srvCategoryId, setSrvCategoryId] = useState("");
  const [srvPrice, setSrvPrice] = useState("100000");
  const [srvDuration, setSrvDuration] = useState("3");
  const [srvDesc, setSrvDesc] = useState("");

  // Portfolio upload state
  const [mediaFile, setMediaFile] = useState<File | null>(null);
  const [mediaUrlInput, setMediaUrlInput] = useState("");
  const [mediaCaption, setMediaCaption] = useState("");
  const [uploadingMedia, setUploadingMedia] = useState(false);

  // Verification submission state
  const [idDocType, setIdDocType] = useState("National ID (NIN)");
  const [idFile, setIdFile] = useState<File | null>(null);
  const [idUrlInput, setIdUrlInput] = useState("");
  const [submittingVerify, setSubmittingVerify] = useState(false);

  const loadWorkspace = async () => {
    setLoading(true);
    try {
      const res = await providerGetMyProfile();
      if (res instanceof Error) throw res;
      const p = res.data.providerProfile;
      setProfile(p);
      setServices(res.data.services || []);
      setPortfolio(res.data.portfolioItems || []);
      setReviews(res.data.reviews || []);

      setBusinessName(p.businessName || "");
      setBio(p.bio || "");
      setSelectedCategoryIds((p.categoryIds || []).map((c) => c._id));
      setStateVal(p.state || "Lagos");
      setCityVal(p.city || "Lagos");
      setAreaVal(p.area || "");
      setPriceMin(p.priceRangeMin || 0);
      setPriceMax(p.priceRangeMax || 0);
      setEquipment(p.equipment || []);
      setAvailabilityDays(p.availabilityDays || []);
      setBlockedDates(p.blockedDates || []);
      setIsAcceptingBookings(p.isAcceptingBookings);
      setTermsAccepted(p.providerTermsAccepted);
    } catch (err) {
      enqueueSnackbar(getApiErrorMessage(err), { variant: "error" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadWorkspace();
  }, []);

  useEffect(() => {
    if (!srvCategoryId && categories.length > 0) {
      setSrvCategoryId(categories[0]._id);
    }
  }, [categories, srvCategoryId]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const apiResult1 = await providerUpsertMyProfile({
        businessName,
        bio,
        categoryIds: selectedCategoryIds,
        state: stateVal,
        city: cityVal,
        area: areaVal,
        priceRangeMin: Number(priceMin),
        priceRangeMax: Number(priceMax),
        equipment,
        availabilityDays,
        blockedDates,
        isAcceptingBookings,
        providerTermsAccepted: termsAccepted,
        providerTermsVersion: "v1.0",
      });
      if (apiResult1 instanceof Error) throw apiResult1;
      enqueueSnackbar("Studio profile updated!", { variant: "success" });
      await loadWorkspace();
    } catch (err) {
      enqueueSnackbar(getApiErrorMessage(err), { variant: "error" });
    } finally {
      setSavingProfile(false);
    }
  };

  const handleCreateService = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const apiResult2 = await providerCreateService({
        categoryId: srvCategoryId,
        title: srvTitle,
        description: srvDesc,
        basePrice: Number(srvPrice),
        durationHours: Number(srvDuration),
        isPublished: termsAccepted,
      });
      if (apiResult2 instanceof Error) throw apiResult2;
      setSrvTitle("");
      setSrvDesc("");
      enqueueSnackbar("Service package created!", { variant: "success" });
      await loadWorkspace();
    } catch (err) {
      enqueueSnackbar(getApiErrorMessage(err), { variant: "error" });
    }
  };

  const handleDeleteService = async (serviceId: string) => {
    if (!window.confirm("Delete this service? This cannot be undone.")) return;
    try {
      const result = await providerDeleteService(serviceId);
      if (result instanceof Error) throw result;
      enqueueSnackbar("Service deleted", { variant: "success" });
      await loadWorkspace();
    } catch (err) {
      enqueueSnackbar(getApiErrorMessage(err), { variant: "error" });
    }
  };

  const handleDeletePortfolio = async (itemId: string) => {
    if (!window.confirm("Delete this portfolio item? This cannot be undone.")) return;
    try {
      const result = await providerDeletePortfolioItem(itemId);
      if (result instanceof Error) throw result;
      enqueueSnackbar("Portfolio item deleted", { variant: "success" });
      await loadWorkspace();
    } catch (err) {
      enqueueSnackbar(getApiErrorMessage(err), { variant: "error" });
    }
  };

  const handleAddPortfolio = async (e: React.FormEvent) => {
    e.preventDefault();
    setUploadingMedia(true);
    try {
      if (mediaFile) {
        const fd = new FormData();
        fd.append("media", mediaFile);
        if (mediaCaption) fd.append("caption", mediaCaption);
        const apiResult3 = await providerAddPortfolioItem(fd);
        if (apiResult3 instanceof Error) throw apiResult3;
      } else if (mediaUrlInput.trim()) {
        const apiResult4 = await providerAddPortfolioItem({
          mediaUrl: mediaUrlInput.trim(),
          mediaType: "image",
          caption: mediaCaption.trim() || undefined,
        });
        if (apiResult4 instanceof Error) throw apiResult4;
      } else {
        enqueueSnackbar("Choose a file or enter a hosted media URL.", {
          variant: "warning",
        });
        setUploadingMedia(false);
        return;
      }
      setMediaFile(null);
      setMediaUrlInput("");
      setMediaCaption("");
      enqueueSnackbar("Portfolio item added!", { variant: "success" });
      await loadWorkspace();
    } catch (err) {
      enqueueSnackbar(getApiErrorMessage(err), { variant: "error" });
    } finally {
      setUploadingMedia(false);
    }
  };

  const handleSubmitVerification = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingVerify(true);
    try {
      const fd = new FormData();
      fd.append("idDocumentType", idDocType);
      if (idFile) fd.append("document", idFile);
      if (idUrlInput.trim()) fd.append("idDocumentUrl", idUrlInput.trim());
      const apiResult5 = await providerSubmitVerification(fd);
      if (apiResult5 instanceof Error) throw apiResult5;
      enqueueSnackbar("Identity verification submitted for admin review!", {
        variant: "success",
      });
      await loadWorkspace();
    } catch (err) {
      enqueueSnackbar(getApiErrorMessage(err), { variant: "error" });
    } finally {
      setSubmittingVerify(false);
    }
  };

  if (loading) {
    return (
      <div className="p-8 text-center text-xs text-gray-400">
        Loading Studio Workspace...
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Studio Profile & Availability */}
      {view === "overview" && <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{[
        ["Studio", profile?.businessName || businessName || "Complete your studio profile", "overview" as StudioView],
        ["Services", `${services.length} services`, "services" as StudioView],
        ["Portfolio", `${portfolio.length} portfolio items`, "portfolio" as StudioView],
        ["Availability", `${availabilityDays.length} available weekdays`, "availability" as StudioView],
        ["Rating", `${(profile?.ratingAverage || 0).toFixed(1)} / 5 · ${profile?.ratingCount || 0} reviews`, "overview" as StudioView],
        ["Verification", profile?.verificationStatus || "not submitted", "verification" as StudioView],
      ].map(([title, detail, target]) => <button key={title} type="button" onClick={() => onNavigate?.(target as StudioView)} className="rounded-xl border border-white/10 bg-black/20 p-4 text-left hover:border-[#E2BE58]/40"><p className="text-xs text-gray-400">{title}</p><p className="mt-2 font-semibold">{detail}</p></button>)}</section>}

      {(view === "overview" || view === "availability") && <form
        onSubmit={handleSaveProfile}
        className="rounded-2xl border border-white/[0.08] bg-[#11120F] p-5 sm:p-6 space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-bold text-base">{view === "availability" ? "Studio Details & Availability" : "Studio Profile & Rates"}</h3>
          <label className="inline-flex items-center gap-2 text-xs text-gray-300 cursor-pointer">
            <input
              type="checkbox"
              checked={isAcceptingBookings}
              onChange={(e) => setIsAcceptingBookings(e.target.checked)}
              className="accent-[#E2BE58]"
            />
            Accepting new bookings
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs text-gray-400 mb-1">
              Studio / Brand Name
            </label>
            <input
              type="text"
              required
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              className="form-control text-sm"
            />
          </div>
          <div>
            <label className="block text-xs text-gray-400 mb-1">State</label>
            <input
              type="text"
              required
              value={stateVal}
              onChange={(e) => setStateVal(e.target.value)}
              className="form-control text-sm"
            />
          </div>
          <div>
            <label className="block text-xs text-gray-400 mb-1">
              City / Area
            </label>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                required
                value={cityVal}
                onChange={(e) => setCityVal(e.target.value)}
                placeholder="City"
                className="form-control text-sm"
              />
              <input
                type="text"
                value={areaVal}
                onChange={(e) => setAreaVal(e.target.value)}
                placeholder="Area (e.g. Lekki)"
                className="form-control text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs text-gray-400 mb-1">
              Min Price (₦)
            </label>
            <input
              type="number"
              min={0}
              value={priceMin}
              onChange={(e) => setPriceMin(Number(e.target.value))}
              className="form-control text-sm"
            />
          </div>
          <div>
            <label className="block text-xs text-gray-400 mb-1">
              Max Price (₦)
            </label>
            <input
              type="number"
              min={0}
              value={priceMax}
              onChange={(e) => setPriceMax(Number(e.target.value))}
              className="form-control text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs text-gray-400 mb-1">
            Professional Biography
          </label>
          <textarea
            rows={3}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            className="form-control text-sm"
            placeholder="Describe your creative specialties, experience, and notable productions..."
          />
        </div>

        <div>
          <label className="block text-xs text-gray-400 mb-2">
            Service Categories
          </label>
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => {
              const active = selectedCategoryIds.includes(cat._id);
              return (
                <button
                  type="button"
                  key={cat._id}
                  onClick={() =>
                    setSelectedCategoryIds((prev) =>
                      active
                        ? prev.filter((id) => id !== cat._id)
                        : [...prev, cat._id],
                    )
                  }
                  className={`px-3 py-1.5 rounded-lg text-xs border transition-colors ${
                    active
                      ? "bg-[#E2BE58] text-black border-[#E2BE58] font-bold"
                      : "bg-black/40 border-white/10 text-gray-300"
                  }`}
                >
                  {cat.name}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label className="block text-xs text-gray-400 mb-2">
            Available Days
          </label>
          <div className="flex flex-wrap gap-2">
            {DAY_OPTIONS.map((d) => {
              const active = availabilityDays.includes(d.key);
              return (
                <button
                  type="button"
                  key={d.key}
                  onClick={() =>
                    setAvailabilityDays((prev) =>
                      active
                        ? prev.filter((x) => x !== d.key)
                        : [...prev, d.key],
                    )
                  }
                  className={`px-3 py-1 rounded-lg text-xs border ${
                    active
                      ? "bg-[#E2BE58]/20 border-[#E2BE58] text-[#E2BE58] font-semibold"
                      : "bg-black/30 border-white/10 text-gray-400"
                  }`}
                >
                  {d.label}
                </button>
              );
            })}
          </div>
        </div>

        {view === "availability" && <div className="space-y-3 rounded-xl border border-white/10 bg-black/20 p-4">
          <h3 className="text-sm font-semibold">Blocked dates</h3>
          <p className="text-xs text-gray-400">These dates are marked unavailable to customers during creator discovery and booking checks.</p>
          <div className="flex gap-2"><input aria-label="Date to block" type="date" value={blockedDateInput} onChange={(event) => setBlockedDateInput(event.target.value)} className="form-control text-xs" /><button type="button" onClick={() => { if (blockedDateInput && !blockedDates.includes(blockedDateInput)) setBlockedDates((dates) => [...dates, blockedDateInput].sort()); setBlockedDateInput(""); }} className="rounded-lg bg-[#E2BE58] px-3 text-xs font-semibold text-black">Block date</button></div>
          {blockedDates.length ? <ul className="flex flex-wrap gap-2">{blockedDates.map((date) => <li key={date} className="rounded-lg border border-white/10 px-3 py-1.5 text-xs">{date}<button type="button" aria-label={`Unblock ${date}`} onClick={() => setBlockedDates((dates) => dates.filter((item) => item !== date))} className="ml-2 text-rose-300">Remove</button></li>)}</ul> : <p className="text-xs text-gray-500">No blocked dates recorded.</p>}
        </div>}

        <div>
          <label className="block text-xs text-gray-400 mb-1">
            Equipment Roster
          </label>
          <div className="flex gap-2 mb-2">
            <input
              type="text"
              value={equipmentInput}
              onChange={(e) => setEquipmentInput(e.target.value)}
              placeholder="e.g. Sony FX3, DJI RS3 Gimbal"
              className="form-control text-xs"
            />
            <button
              type="button"
              onClick={() => {
                if (equipmentInput.trim()) {
                  setEquipment((prev) => [...prev, equipmentInput.trim()]);
                  setEquipmentInput("");
                }
              }}
              className="px-4 py-2 rounded-xl bg-white/10 text-xs font-semibold shrink-0"
            >
              Add Gear
            </button>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {equipment.map((eq, idx) => (
              <span
                key={idx}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-black/50 border border-white/10 text-xs"
              >
                {eq}
                <button
                  type="button"
                  onClick={() =>
                    setEquipment((prev) => prev.filter((_, i) => i !== idx))
                  }
                  className="text-gray-500 hover:text-rose-400"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        </div>

        {!profile?.providerTermsAccepted && (
          <label className="flex items-start gap-2.5 rounded-xl border border-[#E2BE58]/25 bg-[#E2BE58]/[0.05] p-3 text-xs text-gray-300 cursor-pointer">
            <input
              type="checkbox"
              checked={termsAccepted}
              onChange={(e) => setTermsAccepted(e.target.checked)}
              className="mt-0.5 accent-[#E2BE58]"
            />
            <span>
              I accept the{" "}
              <button
                type="button"
                onClick={onTermsModal}
                className="text-[#E2BE58] underline font-semibold"
              >
                Pixora Provider Agreement (10% commission terms)
              </button>{" "}
              so I can publish services.
            </span>
          </label>
        )}

        <button
          type="submit"
          disabled={savingProfile}
          className="px-6 py-2.5 rounded-xl bg-[#E2BE58] hover:bg-[#efd276] text-black font-bold text-xs inline-flex items-center gap-2"
        >
          {savingProfile && <Loader2 className="w-4 h-4 animate-spin" />}
          <span>Save Studio Profile</span>
        </button>
      </form>}

      {/* Published Services */}
      {(view === "overview" || view === "services") && <div className="rounded-2xl border border-white/[0.08] bg-[#11120F] p-5 sm:p-6 space-y-5">
        <h3 className="font-bold text-base">Service Packages</h3>
        <form
          onSubmit={handleCreateService}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 bg-black/30 p-4 rounded-xl border border-white/[0.06]"
        >
          <input
            type="text"
            required
            value={srvTitle}
            onChange={(e) => setSrvTitle(e.target.value)}
            placeholder="Service title (e.g. Event Videography)"
            className="form-control text-xs"
          />
          <select
            value={srvCategoryId}
            onChange={(e) => setSrvCategoryId(e.target.value)}
            className="form-control text-xs"
          >
            {categories.map((c) => (
              <option key={c._id} value={c._id} className="bg-[#141510]">
                {c.name}
              </option>
            ))}
          </select>
          <input
            type="number"
            required
            min={1000}
            value={srvPrice}
            onChange={(e) => setSrvPrice(e.target.value)}
            placeholder="Price (₦)"
            className="form-control text-xs"
          />
          <div className="flex gap-2">
            <input
              type="number"
              required
              min={1}
              value={srvDuration}
              onChange={(e) => setSrvDuration(e.target.value)}
              placeholder="Hours"
              className="form-control text-xs w-24"
            />
            <button
              type="submit"
              className="flex-1 rounded-xl bg-[#E2BE58] text-black font-bold text-xs flex items-center justify-center gap-1"
            >
              <Plus size={14} /> Add
            </button>
          </div>
          <input
            type="text"
            value={srvDesc}
            onChange={(e) => setSrvDesc(e.target.value)}
            placeholder="Deliverables / brief description (optional)"
            className="form-control text-xs sm:col-span-2 lg:col-span-4"
          />
        </form>

        <StaggerContainer className="space-y-3">
          {services.map((srv) => (
            <StaggerItem
              key={srv._id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-white/[0.07] bg-black/20 p-4"
            >
              <div>
                <p className="font-semibold text-sm">{srv.title}</p>
                <p className="text-xs text-gray-400">
                  ₦{srv.basePrice.toLocaleString()} · {srv.durationHours} hrs ·{" "}
                  {srv.isPublished ? "Published" : "Draft"}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      const apiResult6 = await providerUpdateService(srv._id, {
                        isPublished: !srv.isPublished,
                      });
                      if (apiResult6 instanceof Error) throw apiResult6;
                      await loadWorkspace();
                    } catch (err) {
                      enqueueSnackbar(getApiErrorMessage(err), {
                        variant: "error",
                      });
                    }
                  }}
                  className="px-3 py-1.5 rounded-lg border border-white/10 text-xs text-gray-300"
                >
                  {srv.isPublished ? "Unpublish" : "Publish"}
                </button>
                <button
                  type="button"
                  onClick={() => void handleDeleteService(srv._id)}
                  className="p-1.5 text-gray-500 hover:text-rose-400"
                  aria-label="Delete service"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </StaggerItem>
          ))}
        </StaggerContainer>
      </div>}

      {/* Portfolio Upload & Gallery */}
      {(view === "overview" || view === "portfolio") && <div className="rounded-2xl border border-white/[0.08] bg-[#11120F] p-5 sm:p-6 space-y-5">
        <h3 className="font-bold text-base flex items-center gap-2">
          <Camera size={17} className="text-[#E2BE58]" /> Portfolio Showcase
        </h3>

        <form
          onSubmit={handleAddPortfolio}
          className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-black/30 p-4 rounded-xl border border-white/[0.06]"
        >
          <label className="flex items-center gap-2 form-control text-xs cursor-pointer">
            <Upload size={14} className="text-[#E2BE58] shrink-0" />
            <span className="truncate">
              {mediaFile ? mediaFile.name : "Upload image/video file"}
            </span>
            <input
              type="file"
              accept="image/*,video/*"
              className="hidden"
              onChange={(e) => setMediaFile(e.target.files?.[0] || null)}
            />
          </label>
          <input
            type="url"
            value={mediaUrlInput}
            onChange={(e) => setMediaUrlInput(e.target.value)}
            placeholder="Or paste HTTPS image URL"
            className="form-control text-xs"
          />
          <div className="flex gap-2">
            <input
              type="text"
              value={mediaCaption}
              onChange={(e) => setMediaCaption(e.target.value)}
              placeholder="Caption"
              className="form-control text-xs"
            />
            <button
              type="submit"
              disabled={uploadingMedia}
              className="px-4 py-2 rounded-xl bg-[#E2BE58] text-black font-bold text-xs shrink-0"
            >
              {uploadingMedia ? "Uploading..." : "Add"}
            </button>
          </div>
        </form>

        <StaggerContainer className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {portfolio.map((item) => (
            <StaggerItem
              key={item._id}
              className="rounded-xl overflow-hidden border border-white/[0.08] bg-black/40 relative group"
            >
              {item.mediaType === "video" ? (
                <video
                  src={item.mediaUrl}
                  controls
                  className="h-44 w-full object-cover"
                />
              ) : (
                <img
                  src={item.mediaUrl}
                  alt={item.caption || "Portfolio"}
                  className="h-44 w-full object-cover"
                />
              )}
              <div className="p-3 flex items-center justify-between text-xs">
                <span className="text-gray-300 truncate">
                  {item.caption || "Portfolio item"}
                </span>
                <button
                  type="button"
                  onClick={() => void handleDeletePortfolio(item._id)}
                  className="text-gray-500 hover:text-rose-400"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </StaggerItem>
          ))}
        </StaggerContainer>
      </div>}

      {view === "overview" && <section className="rounded-2xl border border-white/[0.08] bg-[#11120F] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-bold text-base">Customer reviews</h3>
            <p className="mt-1 text-xs text-gray-400">
              {profile?.ratingCount || 0} completed-job reviews
            </p>
          </div>
          <p className="text-sm font-semibold text-[#E2BE58]">
            {(profile?.ratingAverage || 0).toFixed(1)} / 5
          </p>
        </div>
        {reviews.length === 0 && (
          <p className="text-xs text-gray-500">
            Reviews from completed bookings will appear here.
          </p>
        )}
        {reviews.slice(0, 5).map((review) => (
          <article
            key={review._id}
            className="border-t border-white/[0.06] pt-3"
          >
            <p className="text-xs font-semibold">{review.overallRating} / 5</p>
            <p className="mt-1 text-sm text-gray-300">
              {review.comment || "Rating only"}
            </p>
          </article>
        ))}
      </section>}

      {/* Separate Provider Identity Verification */}
      {view === "verification" && <div className="rounded-2xl border border-white/[0.08] bg-[#11120F] p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ShieldCheck size={18} className="text-[#E2BE58]" />
            <h3 className="font-bold text-base">
              Creator Identity Verification
            </h3>
          </div>
          <span
            className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase ${
              profile?.verificationStatus === "verified"
                ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
                : profile?.verificationStatus === "pending"
                  ? "bg-amber-500/15 text-amber-300 border border-amber-500/30"
                  : "bg-white/5 text-gray-400 border border-white/10"
            }`}
          >
            {profile?.verificationStatus || "unverified"}
          </span>
        </div>

        {profile?.verificationStatus === "verified" ? (
          <p className="text-xs text-emerald-300 flex items-center gap-2">
            <CheckCircle2 size={15} /> Your creator profile is verified and
            displays the Pixora Verified badge.
          </p>
        ) : (
          <form onSubmit={handleSubmitVerification} className="space-y-3">
            <p className="text-xs text-gray-400">
              Provider verification is separate from email verification. Submit
              your ID type and document for admin review.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <select
                value={idDocType}
                onChange={(e) => setIdDocType(e.target.value)}
                className="form-control text-xs"
              >
                <option className="bg-[#141510]">National ID (NIN)</option>
                <option className="bg-[#141510]">International Passport</option>
                <option className="bg-[#141510]">Driver&apos;s License</option>
                <option className="bg-[#141510]">
                  CAC Business Registration
                </option>
              </select>
              <label className="flex items-center gap-2 form-control text-xs cursor-pointer">
                <Upload size={14} className="text-[#E2BE58] shrink-0" />
                <span className="truncate">
                  {idFile ? idFile.name : "Attach ID file"}
                </span>
                <input
                  type="file"
                  accept="image/*,.pdf"
                  className="hidden"
                  onChange={(e) => setIdFile(e.target.files?.[0] || null)}
                />
              </label>
              <input
                type="url"
                value={idUrlInput}
                onChange={(e) => setIdUrlInput(e.target.value)}
                placeholder="Or document link"
                className="form-control text-xs"
              />
            </div>
            <button
              type="submit"
              disabled={submittingVerify}
              className="px-5 py-2.5 rounded-xl bg-[#E2BE58] text-black font-bold text-xs"
            >
              {submittingVerify
                ? "Submitting..."
                : "Submit Verification Request"}
            </button>
          </form>
        )}
      </div>}
    </div>
  );
};

export default ProviderStudioPanel;
