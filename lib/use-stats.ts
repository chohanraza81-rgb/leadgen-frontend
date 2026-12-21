"use client";

import { useCallback, useEffect, useState } from "react";
import { api } from "./api";
import type { Stats } from "./types";
import { onLeadsUpdated } from "./events";

export function useStats() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const s = await api.getStats();
      setStats(s);
    } catch (e: any) {
      setError(e?.message || "Failed to load stats");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    return onLeadsUpdated(() => load());
  }, [load]);

  return { stats, loading, error, reload: load };
}
