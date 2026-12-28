import type {
  Lead,
  LeadStatus,
  Stats,
  ConnectionStatus,
  BusinessSearchResponse,
  GbpAudit,
  Competitor,
  CompetitorReport,
  SeoContentItem,
  ReviewRequest,
  FullCaptureResponse,
} from "./types";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers || {}),
    },
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request failed: ${res.status}`);
  }
  return res.json();
}

export const api = {
  getStats: () => request<Stats>("/api/stats"),

  getLeads: (params: Record<string, string | number | boolean>) => {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== "" && v !== undefined && v !== null) qs.set(k, String(v));
    });
    return request<{
      items: Lead[];
      total: number;
      page: number;
      limit: number;
    }>(`/api/leads?${qs.toString()}`);
  },

  getNewLeads: (limit = 50) =>
    request<{ items: Lead[]; total: number }>(
      `/api/leads/new?limit=${limit}`
    ),

  getHistoryLeads: (limit = 100) =>
    request<{ items: Lead[]; total: number }>(
      `/api/leads/history?limit=${limit}`
    ),

  patchLead: (
    id: string,
    body: {
      status?: LeadStatus;
      note?: string | null;
      followUpDate?: string | null;
    }
  ) =>
    request<Lead>(`/api/leads/${id}`, {
      method: "PATCH",
      body: JSON.stringify(body),
    }),

  deleteLead: (id: string) =>
    request<{ ok: boolean }>(`/api/leads/${id}`, { method: "DELETE" }),

  bulkDeleteLeads: (ids: string[]) =>
    request<{ ok: boolean; deleted: number }>("/api/leads/bulk-delete", {
      method: "POST",
      body: JSON.stringify({ ids }),
    }),

  bulkUpdateStatus: (ids: string[], status: LeadStatus) =>
    request<{ ok: boolean; modified: number }>("/api/leads/bulk-status", {
      method: "POST",
      body: JSON.stringify({ ids, status }),
    }),

  addFollowUp: (
    id: string,
    body: { note: string; followUpDate: string }
  ) =>
    request(`/api/leads/${id}/followups`, {
      method: "POST",
      body: JSON.stringify(body),
    }),

  getFollowUpsToday: () =>
    request<{ items: { followUp: any; lead: Lead }[] }>(
      "/api/followups/today"
    ),

  markFollowUpDone: (id: string) =>
    request(`/api/followups/${id}/done`, { method: "PATCH" }),

  patchFollowUp: (
    id: string,
    body: { followUpDate?: string; note?: string; done?: boolean }
  ) =>
    request(`/api/followups/${id}`, {
      method: "PATCH",
      body: JSON.stringify(body),
    }),

  getConnectionStatus: () => request<ConnectionStatus>("/api/config/status"),

  getRecentSearches: () =>
    request<{
      searches: {
        _id: string;
        niche: string;
        city: string;
        country: string;
        createdAt: string;
      }[];
    }>("/api/search/recent"),

  searchBusiness: (body: {
    niche: string;
    city: string;
    country: string;
  }) =>
    request<BusinessSearchResponse>("/api/search/business", {
      method: "POST",
      body: JSON.stringify(body),
    }),

  generateOutreach: (
    leadId: string,
    style: "short" | "friendly" | "professional",
    language: "en" | "ur"
  ) =>
    request<{ message: string }>("/api/outreach", {
      method: "POST",
      body: JSON.stringify({ leadId, style, language }),
    }),

  getEmailStatus: () =>
    request<{
      keyPresent: boolean;
      senderEmail: string | null;
      senderName: string | null;
    }>("/api/email/status"),

  sendEmail: (body: {
    to: string;
    subject: string;
    htmlContent: string;
    attachments?: { name: string; content: string }[];
  }) =>
    request<{ ok: boolean; messageId: string | null }>("/api/email/send", {
      method: "POST",
      body: JSON.stringify(body),
    }),

  sendBulkEmail: (body: {
    leadIds: string[];
    subject: string;
    htmlContent: string;
  }) =>
    request<{
      ok: boolean;
      sent: number;
      skipped: number;
      failedBatches: { from: number; to: number; error: string }[];
      messageIds: string[];
    }>("/api/email/send-bulk", {
      method: "POST",
      body: JSON.stringify(body),
    }),

  uploadFile: async (file: File) => {
    const form = new FormData();
    form.append("file", file);
    const res = await fetch(`${API_URL}/api/upload`, {
      method: "POST",
      body: form,
    });
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      throw new Error(body.error || "Upload failed");
    }
    return res.json() as Promise<{
      filename: string;
      originalName: string;
      size: number;
      mimetype: string;
      url: string;
    }>;
  },

  listUploads: () =>
    request<{ files: { filename: string; size: number; url: string }[] }>(
      "/api/upload/list"
    ),

  // ===== Patient Capture =====

  runGbpAudit: (leadId: string) =>
    request<GbpAudit>(`/api/patient-capture/gbp-audit/${leadId}`, {
      method: "POST",
    }),

  getGbpAudit: (leadId: string) =>
    request<{ audit: GbpAudit | null }>(
      `/api/patient-capture/gbp-audit/${leadId}`
    ),

  runCompetitorAnalysis: (leadId: string) =>
    request<{ competitors: Competitor[] }>(
      `/api/patient-capture/competitors/${leadId}`,
      { method: "POST" }
    ),

  getCompetitorReport: (leadId: string) =>
    request<{ report: CompetitorReport | null }>(
      `/api/patient-capture/competitors/${leadId}`
    ),

  generateSeoContent: (leadId: string) =>
    request<{ items: SeoContentItem[] }>(
      `/api/patient-capture/seo-content/${leadId}`,
      { method: "POST" }
    ),

  getSeoContent: (leadId: string) =>
    request<{ items: SeoContentItem[] }>(
      `/api/patient-capture/seo-content/${leadId}`
    ),

  addReviewRequest: (
    leadId: string,
    body: { patientName: string; patientPhone: string }
  ) =>
    request<ReviewRequest>(`/api/patient-capture/reviews/${leadId}`, {
      method: "POST",
      body: JSON.stringify(body),
    }),

  getReviewRequests: (leadId: string) =>
    request<{ items: ReviewRequest[] }>(
      `/api/patient-capture/reviews/${leadId}`
    ),

  markReviewSent: (id: string) =>
    request<ReviewRequest>(`/api/patient-capture/reviews/${id}/sent`, {
      method: "PATCH",
    }),

  markReviewCompleted: (id: string) =>
    request<ReviewRequest>(`/api/patient-capture/reviews/${id}/completed`, {
      method: "PATCH",
    }),

  runFullCapture: (leadId: string) =>
    request<FullCaptureResponse>(`/api/patient-capture/full/${leadId}`, {
      method: "POST",
    }),

  // ===== SaaS Capture =====

  searchSaasCompetitors: (category: string) =>
    request<{
      competitors: {
        name: string;
        url: string;
        snippet: string;
        rank: number;
      }[];
      relatedSearches: string[];
    }>("/api/saas-capture/competitors", {
      method: "POST",
      body: JSON.stringify({ category }),
    }),

  searchSaasContent: (toolName: string) =>
    request<{
      queries: {
        query: string;
        results: {
          name: string;
          url: string;
          snippet: string;
          rank: number;
        }[];
        relatedSearches: string[];
        peopleAlsoAsk: string[];
      }[];
    }>("/api/saas-capture/content", {
      method: "POST",
      body: JSON.stringify({ toolName }),
    }),

  analyzeCompetitors: (urls: string[], query?: string) =>
    request<{
      pages: {
        url: string;
        title: string;
        wordCount: number;
        h1: string[];
        h2: string[];
        h3: string[];
        metaDescription: string;
      }[];
      averageWordCount: number;
      commonH2s: string[];
      commonH3s: string[];
      contentGaps: string[];
      contentGapActions: {
        topic: string;
        suggestion: string;
        priority: "high" | "medium" | "low";
      }[];
      totalAnalyzed: number;
    }>("/api/saas-capture/analyze", {
      method: "POST",
      body: JSON.stringify({ urls, query }),
    }),

  getContentAnalyses: (limit = 10) =>
    request<{
      analyses: {
        _id: string;
        query: string;
        averageWordCount: number;
        commonH2s: string[];
        contentGaps: string[];
        totalAnalyzed: number;
        createdAt: string;
      }[];
    }>(`/api/saas-capture/analyses?limit=${limit}`),

  getSaasHistory: (limit = 20) =>
    request<{
      competitorSearches: {
        _id: string;
        type: string;
        category: string | null;
        query: string;
        competitors: {
          name: string;
          url: string;
          snippet: string;
          rank: number;
        }[];
        relatedSearches: string[];
        createdAt: string;
      }[];
      contentQueries: {
        _id: string;
        toolName: string;
        query: string;
        results: {
          name: string;
          url: string;
          snippet: string;
          rank: number;
        }[];
        relatedSearches: string[];
        peopleAlsoAsk: string[];
        createdAt: string;
      }[];
    }>(`/api/saas-capture/history?limit=${limit}`),

  deleteSaasHistory: (type: "competitor" | "content", id: string) =>
    request<{ ok: boolean }>(`/api/saas-capture/history/${type}/${id}`, {
      method: "DELETE",
    }),

  clearSaasHistory: () =>
    request<{ ok: boolean }>("/api/saas-capture/history", {
      method: "DELETE",
    }),
};

export type {
  Lead,
  LeadStatus,
  Stats,
  ConnectionStatus,
  GbpAudit,
  Competitor,
  CompetitorReport,
  SeoContentItem,
  ReviewRequest,
};
