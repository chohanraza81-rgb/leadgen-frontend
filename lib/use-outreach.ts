"use client";

import { useCallback, useState } from "react";
import { api } from "./api";

export type OutreachStyle = "short" | "friendly" | "professional";
export type OutreachLanguage = "en" | "ur";

export function useOutreach() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string>("");

  const generate = useCallback(
    async (
      leadId: string,
      style: OutreachStyle,
      language: OutreachLanguage
    ) => {
      setLoading(true);
      setError(null);
      try {
        const res = await api.generateOutreach(leadId, style, language);
        setMessage(res.message);
        return res.message;
      } catch (e: any) {
        setError(e?.message || "Failed to generate message");
        return null;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  return { generate, loading, error, message, setMessage };
}
