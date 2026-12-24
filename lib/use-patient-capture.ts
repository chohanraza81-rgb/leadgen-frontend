"use client";

import { useCallback, useState, useEffect } from "react";
import { api } from "./api";
import type {
  GbpAudit,
  Competitor,
  SeoContentItem,
  ReviewRequest,
} from "./types";

export function usePatientCapture(leadId: string | null) {
  const [gbpAudit, setGbpAudit] = useState<GbpAudit | null>(null);
  const [competitors, setCompetitors] = useState<Competitor[]>([]);
  const [seoItems, setSeoItems] = useState<SeoContentItem[]>([]);
  const [reviews, setReviews] = useState<ReviewRequest[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadAll = useCallback(async () => {
    if (!leadId) return;
    setLoading(true);
    setError(null);
    try {
      const [gbp, comp, seo, rev] = await Promise.all([
        api.getGbpAudit(leadId).catch(() => ({ audit: null })),
        api.getCompetitorReport(leadId).catch(() => ({ report: null })),
        api.getSeoContent(leadId).catch(() => ({ items: [] })),
        api.getReviewRequests(leadId).catch(() => ({ items: [] })),
      ]);
      setGbpAudit(gbp.audit);
      setCompetitors(comp.report?.competitors || []);
      setSeoItems(seo.items);
      setReviews(rev.items);
    } catch (e: any) {
      setError(e?.message || "Failed to load");
    } finally {
      setLoading(false);
    }
  }, [leadId]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const runFull = useCallback(async () => {
    if (!leadId) return;
    setLoading(true);
    setError(null);
    try {
      await api.runFullCapture(leadId);
      await loadAll();
    } catch (e: any) {
      setError(e?.message || "Full capture failed");
    } finally {
      setLoading(false);
    }
  }, [leadId, loadAll]);

  const retryGbp = useCallback(async () => {
    if (!leadId) return;
    setLoading(true);
    setError(null);
    try {
      await api.runGbpAudit(leadId);
      await loadAll();
    } catch (e: any) {
      setError(e?.message || "GBP audit failed");
    } finally {
      setLoading(false);
    }
  }, [leadId, loadAll]);

  const addReview = useCallback(
    async (patientName: string, patientPhone: string) => {
      if (!leadId) return;
      await api.addReviewRequest(leadId, { patientName, patientPhone });
      const rev = await api.getReviewRequests(leadId);
      setReviews(rev.items);
    },
    [leadId]
  );

  const markSent = useCallback(async (id: string) => {
    await api.markReviewSent(id);
    setReviews((prev) =>
      prev.map((r) =>
        r._id === id
          ? { ...r, status: "sent", sentAt: new Date().toISOString() }
          : r
      )
    );
  }, []);

  const markCompleted = useCallback(async (id: string) => {
    await api.markReviewCompleted(id);
    setReviews((prev) =>
      prev.map((r) =>
        r._id === id
          ? {
              ...r,
              status: "reviewed",
              reviewedAt: new Date().toISOString(),
            }
          : r
      )
    );
  }, []);

  return {
    gbpAudit,
    competitors,
    seoItems,
    reviews,
    loading,
    error,
    reload: loadAll,
    runFull,
    retryGbp,
    addReview,
    markSent,
    markCompleted,
  };
}
