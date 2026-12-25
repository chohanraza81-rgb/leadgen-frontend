"use client";

import { useCallback, useEffect, useState } from "react";
import { api } from "./api";
import type { Lead } from "./types";
import { onLeadsUpdated } from "./events";

export interface LeadFilters {
  hasPhone?: boolean;
  noWebsite?: boolean;
  ratingBelow4?: boolean;
  hotOnly?: boolean;
  status?: string;
  q?: string;
  page?: number;
  limit?: number;
  sort?: string;
  order?: "asc" | "desc";
}

export function useLeads(filters: LeadFilters) {
  const [items, setItems] = useState<Lead[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.getLeads(filters as any);
      setItems(res.items);
      setTotal(res.total);
    } catch (e: any) {
      setError(e?.message || "Failed to load leads");
    } finally {
      setLoading(false);
    }
  }, [JSON.stringify(filters)]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    return onLeadsUpdated(() => load());
  }, [load]);

  return { items, total, loading, error, reload: load };
}
