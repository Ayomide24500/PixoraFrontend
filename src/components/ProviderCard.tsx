import React, { useEffect, useState } from "react";
import { StaggerContainer, StaggerItem } from "@/components/animations/Stagger";
import {
  Star,
  MapPin,
  Clock,
  ArrowRight,
  ShieldCheck,
  Camera,
  Search,
  Filter,
  Heart,
  Calendar,
  SlidersHorizontal,
} from "lucide-react";
import { useSnackbar } from "notistack";
import type { Provider } from "@/types";
import { useCategories, useProviders } from "@/hooks/usePixoraData";
import { useAuth } from "@/context/AuthContext";
import { favoriteToggle } from "@/api";
import { getApiErrorMessage } from "@/api/client";
import AnimatedSelect from "@/components/animations/AnimatedSelect";

export type { Provider };

interface ProviderCardProps {
  provider: Provider;
  onSelect: (provider: Provider) => void;
  onToggleFavorite?: (providerId: string) => void;
}

const ProviderCard: React.FC<ProviderCardProps> = ({
  provider,
  onSelect,
  onToggleFavorite,
}) => {
  return (
    <div className="bg-pixora-card border border-pixora-border rounded-2xl overflow-hidden hover:border-pixora-gold/50 transition-all duration-300 flex flex-col group shadow-lg">
      {/* Portfolio Preview Grid Header */}
      <div className="relative h-48 sm:h-56 bg-black/40 overflow-hidden">
        <div className="absolute inset-0 grid grid-cols-3 gap-1 p-1">
          <div className="col-span-2 h-full overflow-hidden rounded-l-xl">
            <img
              src={
                provider.portfolioSamples[0] ||
                "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=600&q=80"
              }
              alt={provider.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
          </div>
          <div className="col-span-1 flex flex-col gap-1 h-full">
            <div className="h-1/2 overflow-hidden rounded-tr-xl">
              <img
                src={
                  provider.portfolioSamples[1] ||
                  "https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?auto=format&fit=crop&w=300&q=80"
                }
                alt="Portfolio 2"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
            </div>
            <div className="h-1/2 overflow-hidden rounded-br-xl relative">
              <img
                src={
                  provider.portfolioSamples[2] ||
                  "https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?auto=format&fit=crop&w=300&q=80"
                }
                alt="Portfolio 3"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-black/40 flex items-center justify-center text-xs font-semibold text-white backdrop-blur-[2px]">
                + View Work
              </div>
            </div>
          </div>
        </div>

        {/* Category Badge Over Top */}
        <div className="absolute top-3 left-3 bg-black/70 backdrop-blur-md border border-pixora-border px-3 py-1 rounded-full text-[11px] font-medium text-pixora-gold flex items-center gap-1.5">
          <Camera className="w-3 h-3" />
          <span>{provider.category}</span>
        </div>

        <div className="absolute top-3 right-3 flex items-center gap-1.5">
          {provider.isVerified && (
            <div className="bg-pixora-gold text-black px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wide flex items-center gap-1 shadow">
              <ShieldCheck className="w-3 h-3" />
              <span>VERIFIED</span>
            </div>
          )}
          {onToggleFavorite && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleFavorite(provider.id);
              }}
              aria-label="Toggle favorite creator"
              className="p-1.5 rounded-full bg-black/70 border border-pixora-border text-gray-300 hover:text-pixora-gold transition-colors"
            >
              <Heart
                className={`w-3.5 h-3.5 ${
                  provider.isFavorited
                    ? "fill-pixora-gold text-pixora-gold"
                    : ""
                }`}
              />
            </button>
          )}
        </div>
      </div>

      {/* Body Details */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-start justify-between gap-2 mb-2">
            <div>
              <h3 className="text-base sm:text-lg font-bold text-white group-hover:text-pixora-gold transition-colors flex items-center gap-1.5">
                {provider.name}
              </h3>
              <p className="text-xs text-gray-400 flex items-center gap-1 mt-0.5">
                <MapPin className="w-3 h-3 text-pixora-gold shrink-0" />
                <span>{provider.location}</span>
              </p>
            </div>

            <div className="flex items-center gap-1 bg-black/60 border border-pixora-border px-2 py-1 rounded-lg shrink-0">
              <Star className="w-3.5 h-3.5 fill-pixora-gold text-pixora-gold" />
              <span className="text-xs font-bold text-white">
                {provider.rating.toFixed(1)}
              </span>
              <span className="text-[10px] text-gray-500">
                ({provider.reviewsCount})
              </span>
            </div>
          </div>

          <p className="text-xs text-gray-400 line-clamp-2 mb-4 font-light">
            {provider.bio}
          </p>
        </div>

        <div>
          <div className="grid grid-cols-2 gap-2 py-3 border-t border-pixora-border/60 text-xs mb-4">
            <div className="flex items-center gap-1.5 text-gray-400">
              <Clock className="w-3.5 h-3.5 text-pixora-gold shrink-0" />
              <span>Replies in {provider.responseRate}</span>
            </div>
            <div className="text-right">
              <span className="text-[10px] uppercase text-gray-500 block">
                Starting at
              </span>
              <span className="text-sm font-bold text-white">
                {provider.priceRange}
              </span>
            </div>
          </div>

          <button
            onClick={() => onSelect(provider)}
            className="w-full py-2.5 bg-black/60 hover:bg-pixora-gold hover:text-black border border-pixora-border hover:border-pixora-gold text-white text-xs font-semibold rounded-xl transition-all duration-200 flex items-center justify-center gap-2 group/btn"
          >
            <span>View Full Profile &amp; Book</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover/btn:translate-x-1 transition-transform" />
          </button>
        </div>
      </div>
    </div>
  );
};

interface ProviderGridProps {
  categoryFilter?: string;
  locationFilter?: string;
  onSelectProvider: (provider: Provider) => void;
  dashboardMode?: boolean;
}

export const ProviderGrid: React.FC<ProviderGridProps> = ({
  categoryFilter = "",
  locationFilter = "",
  onSelectProvider,
  dashboardMode = false,
}) => {
  const { categories } = useCategories();
  const { user } = useAuth();
  const { enqueueSnackbar } = useSnackbar();

  const [q, setQ] = useState("");
  const [category, setCategory] = useState(categoryFilter);
  const [location, setLocation] = useState(locationFilter);
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [availableDate, setAvailableDate] = useState("");
  const [verifiedOnly, setVerifiedOnly] = useState(false);

  useEffect(() => {
    setCategory(categoryFilter);
  }, [categoryFilter]);

  useEffect(() => {
    setLocation(locationFilter);
  }, [locationFilter]);

  const { providers, loading, error, refetch } = useProviders({
    q,
    category,
    location,
    minPrice,
    maxPrice,
    availableDate,
    verifiedOnly,
  });

  const hasActiveFilters = Boolean(
  q ||
    category ||
    location ||
    minPrice ||
    maxPrice ||
    availableDate ||
    verifiedOnly,
);

  const handleToggleFavorite = async (providerId: string) => {
    try {
      const res = await favoriteToggle(providerId);
      if (res instanceof Error) throw res;
      enqueueSnackbar(res.message, { variant: "success" });
      await refetch();
    } catch (err) {
      enqueueSnackbar(getApiErrorMessage(err), { variant: "error" });
    }
  };

  const friendlyError = (error: string) =>
  /network error|failed to fetch|timeout/i.test(error)
    ? "We couldn't load creators right now. Please check your connection and try again."
    : error;

  return (
    <section
      id="explore"
      className={`${dashboardMode ? "space-y-6" : "py-16"} bg-pixora-dark ${dashboardMode ? "" : "px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto"} scroll-mt-24`}
    >
      {!dashboardMode && <div className="mb-8 flex flex-col justify-between md:flex-row md:items-end">
        <div>
          <span className="text-pixora-gold text-xs font-bold tracking-widest uppercase block mb-2">
            Curated Talent Discovery
          </span>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-white">
            Discover Visual Creators
          </h2>
        </div>
        <p className="text-gray-400 text-sm mt-2 md:mt-0 max-w-md font-light">
          Filter by category, area, budget, and availability. Click any profile
          to inspect portfolios, reviews, and book directly.
        </p>
      </div>}

      {/* Discovery Filter Bar */}
      <div className="bg-pixora-card border border-pixora-border rounded-2xl p-4 mb-8 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search creator, style, gear..."
              className="form-control !pl-9 text-xs"
            />
          </div>

          <div className="relative">
            <Filter className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <AnimatedSelect
              value={category}
              onChange={setCategory}
              label="Creator category"
              className="w-full"
              triggerClassName="form-control !pl-9 text-xs"
              options={[
                { value: "", label: "All Categories" },
                ...categories.map((cat) => ({ value: cat.slug, label: cat.name })),
              ]}
            />
          </div>

          <div className="relative">
            <MapPin className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Location (e.g. Lekki, Lagos)"
              className="form-control !pl-9 text-xs"
            />
          </div>

          <div className="relative">
            <SlidersHorizontal className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="number"
              min={0}
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              placeholder="Min Budget (₦)"
              aria-label="Minimum budget"
              className="form-control !pl-9 text-xs"
            />
          </div>

          <div className="relative">
            <input
              type="number"
              min={0}
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              placeholder="Max Budget (₦)"
              className="form-control !pl-9 text-xs"
            />
          </div>

          <div className="relative">
            <Calendar className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="date"
              value={availableDate}
              onChange={(e) => setAvailableDate(e.target.value)}
              aria-label="Filter by availability date"
              className="form-control !pl-9 text-xs"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-pixora-border/60 text-xs">
          <label className="inline-flex items-center gap-2 cursor-pointer text-gray-300">
            <input
              type="checkbox"
              checked={verifiedOnly}
              onChange={(e) => setVerifiedOnly(e.target.checked)}
              className="accent-pixora-gold h-4 w-4"
            />
            <span>Verified creators only</span>
          </label>

          <button
            type="button"
            onClick={() => {
              setQ("");
              setCategory("");
              setLocation("");
              setMinPrice("");
              setMaxPrice("");
              setAvailableDate("");
              setVerifiedOnly(false);
            }}
            className="text-gray-400 hover:text-pixora-gold transition-colors"
          >
            Reset all filters
          </button>
        </div>
      </div>

      {/* Loading Skeletons */}
      {loading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((idx) => (
            <div
              key={idx}
              className="bg-pixora-card border border-pixora-border rounded-2xl h-96 animate-pulse p-4 space-y-4"
            >
              <div className="h-44 bg-black/50 rounded-xl" />
              <div className="h-4 w-2/3 bg-black/50 rounded" />
              <div className="h-3 w-1/2 bg-black/50 rounded" />
              <div className="h-10 bg-black/50 rounded-xl mt-6" />
            </div>
          ))}
        </div>
      )}

   {/* Error State */}
{!loading && error && (
  <div className="bg-pixora-card border border-pixora-border rounded-2xl p-10 text-center space-y-3">
    <Camera className="w-8 h-8 text-pixora-gold mx-auto opacity-80" />
    <h3 className="text-base font-bold text-white">Creators are unavailable</h3>
    <p className="text-xs text-gray-400 max-w-md mx-auto">
      {friendlyError(error)}
    </p>
    <button
      onClick={() => void refetch()}
      className="px-4 py-2 bg-pixora-gold text-black text-xs font-bold rounded-xl"
    >
      Try Again
    </button>
  </div>
)}

    {/* Empty State */}
{!loading && !error && providers.length === 0 && (
  <div className="bg-pixora-card border border-pixora-border rounded-2xl p-12 text-center space-y-2">
    <Camera className="w-8 h-8 text-pixora-gold mx-auto opacity-80" />
    <h3 className="text-base font-bold text-white">
      {hasActiveFilters
        ? "No matching creators found"
        : "No creators have joined yet"}
    </h3>
    <p className="text-xs text-gray-400 max-w-md mx-auto">
      {hasActiveFilters
        ? "Try widening your location, budget, or category filters."
        : "Be the first to list your studio on Pixora. Sign up as a Visual Creator to get discovered."}
    </p>
  </div>
)}

      {/* Real Provider Cards */}
      {!loading && !error && providers.length > 0 && (
        <StaggerContainer className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {providers.map((provider) => (
            <StaggerItem key={provider.id}>
            <ProviderCard
              provider={provider}
              onSelect={onSelectProvider}
              onToggleFavorite={
                user?.role === "customer" ? handleToggleFavorite : undefined
              }
            />
            </StaggerItem>
          ))}
        </StaggerContainer>
      )}
    </section>
  );
};

export default ProviderCard;
