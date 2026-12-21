import type { Lead, Stats, ConnectionStatus } from "./types";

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
    return request<{ items: Lead[]; total: number; page: number; limit: number }>(
      `/api/leads?${qs.toString()}`
    );
  },

  getConnectionStatus: () => request<ConnectionStatus>("/api/config/status"),
};
