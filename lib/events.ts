export const LEADS_UPDATED = "leads:updated";

export function emitLeadsUpdated() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(LEADS_UPDATED));
  }
}

export function onLeadsUpdated(handler: () => void) {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(LEADS_UPDATED, handler);
  return () => window.removeEventListener(LEADS_UPDATED, handler);
}
