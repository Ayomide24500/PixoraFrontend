import { useCallback, useEffect, useState } from "react";
import {
  bookingList,
  categoryList,
  mapBackendProviderToCard,
  providerDiscover,
} from "@/api";
import { getApiErrorMessage } from "@/api/client";
import type { BackendBooking, CategoryItem, Provider } from "@/types";

export const useCategories = () => {
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchCategories = useCallback(async () => {
    setLoading(true);
    try {
      const res = await categoryList();
      if (res instanceof Error) throw res;
      if (res instanceof Error) throw res;
      setCategories(res.data);
    } catch (err) {
      console.warn("Categories load error:", getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchCategories();
  }, [fetchCategories]);

  return { categories, loading, refetch: fetchCategories };
};

export interface ProviderFilterParams {
  q?: string;
  category?: string;
  location?: string;
  minPrice?: string;
  maxPrice?: string;
  verifiedOnly?: boolean;
  availableDate?: string;
}

export const useProviders = (filters: ProviderFilterParams) => {
  const [providers, setProviders] = useState<Provider[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProviders = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await providerDiscover({
        q: filters.q || undefined,
        category: filters.category || undefined,
        location: filters.location || undefined,
        minPrice: filters.minPrice || undefined,
        maxPrice: filters.maxPrice || undefined,
        verifiedOnly: filters.verifiedOnly || undefined,
        availableDate: filters.availableDate || undefined,
      });
      if (res instanceof Error) throw res;
      if (res instanceof Error) throw res;
      setProviders(res.data.map(mapBackendProviderToCard));
    } catch (err) {
      setError(getApiErrorMessage(err, "Could not load visual creators."));
    } finally {
      setLoading(false);
    }
  }, [
    filters.q,
    filters.category,
    filters.location,
    filters.minPrice,
    filters.maxPrice,
    filters.verifiedOnly,
    filters.availableDate,
  ]);

  useEffect(() => {
    void fetchProviders();
  }, [fetchProviders]);

  return { providers, loading, error, refetch: fetchProviders };
};

export const useBookings = (enabled = true) => {
  const [bookings, setBookings] = useState<BackendBooking[]>([]);
  const [loading, setLoading] = useState(enabled);
  const [error, setError] = useState<string | null>(null);

  const fetchBookings = useCallback(async () => {
    if (!enabled) {
      setBookings([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await bookingList();
      if (res instanceof Error) throw res;
      if (res instanceof Error) throw res;
      setBookings(res.data);
    } catch (err) {
      setError(getApiErrorMessage(err, "Could not load bookings."));
    } finally {
      setLoading(false);
    }
  }, [enabled]);

  useEffect(() => {
    void fetchBookings();
  }, [fetchBookings]);

  return { bookings, setBookings, loading, error, refetch: fetchBookings };
};
