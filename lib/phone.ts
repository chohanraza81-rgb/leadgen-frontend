export function normalizePhoneE164(
  raw: string | null | undefined,
  defaultCountryCode?: string
): string | null {
  if (!raw) return null;
  let digits = raw.replace(/[^\d+]/g, "");
  if (digits.startsWith("+")) {
    return digits.length >= 8 ? digits : null;
  }
  digits = digits.replace(/^0+/, "");
  if (defaultCountryCode) {
    const cc = defaultCountryCode.replace(/[^\d]/g, "");
    return `+${cc}${digits}`;
  }
  return digits.length >= 8 ? `+${digits}` : null;
}

export function buildWhatsAppLink(
  phone: string | null,
  message: string
): string | null {
  const e164 = normalizePhoneE164(phone);
  if (!e164) return null;
  const number = e164.replace(/^\+/, "");
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}
