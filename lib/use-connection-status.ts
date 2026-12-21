"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { api } from "./api";
import type { ConnectionStatus } from "./types";

const POLL_INTERVAL = 30_000;

type State = "loading" | "live" | "partial" | "offline";

export function useConnectionStatus() {
  const [status, setStatus] = useState<ConnectionStatus | null>(null);
  const [state, setState] = useState<State>("loading");
  const [lastError, setLastError] = useState<string | null>(null);
  const timer = useRef<number | null>(null);

  const check = useCallback(async () => {
    try {
      const s = await api.getConnectionStatus();
      setStatus(s);
      setLastError(null);

      if (!s.backend || !s.internet) {
        setState("offline");
      } else if (!s.serpapi.keyPresent || !s.serpapi.reachable || !s.gemini.keyPresent) {
        setState("partial");
      } else {
        setState("live");
      }
    } catch (e: any) {
      setStatus(null);
      setState("offline");
      setLastError(e?.message || "Backend unreachable");
    }
  }, []);

  useEffect(() => {
    check();

    const start = () => {
      timer.current = window.setInterval(check, POLL_INTERVAL);
    };
    const stop = () => {
      if (timer.current) {
        window.clearInterval(timer.current);
        timer.current = null;
      }
    };

    const onVisibility = () => {
      if (document.visibilityState === "visible") {
        check();
        start();
      } else {
        stop();
      }
    };

    if (document.visibilityState === "visible") start();
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      stop();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [check]);

  return { status, state, lastError, refresh: check };
}
