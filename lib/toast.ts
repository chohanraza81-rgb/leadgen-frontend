export function toast(message: string, type: "success" | "error" = "success") {
  if (typeof window === "undefined") return;
  const el = document.createElement("div");
  el.textContent = message;
  el.style.position = "fixed";
  el.style.bottom = "20px";
  el.style.right = "20px";
  el.style.padding = "10px 14px";
  el.style.borderRadius = "8px";
  el.style.fontSize = "13px";
  el.style.zIndex = "9999";
  el.style.color = "#fff";
  el.style.background = type === "success" ? "#16a34a" : "#dc2626";
  el.style.boxShadow = "0 4px 12px rgba(0,0,0,0.15)";
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 2500);
}
