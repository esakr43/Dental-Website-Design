/** Egyptian mobile numbers are stored as dialled locally ("01223050050"). */
const EGYPT_CODE = "20";

function digitsOnly(value: string): string {
  return value.replace(/\D/g, "");
}

/** "01223050050" -> "201223050050". Numbers that already carry the country code pass through. */
export function toInternational(phone: string): string {
  const digits = digitsOnly(phone);
  if (digits.startsWith(EGYPT_CODE) && digits.length === 12) return digits;
  if (digits.startsWith("0")) return EGYPT_CODE + digits.slice(1);
  return digits;
}

export function telHref(phone: string): string {
  return `tel:+${toInternational(phone)}`;
}

export function whatsappHref(phone: string, message?: string): string {
  const base = `https://wa.me/${toInternational(phone)}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

/** "01223050050" -> "0122 305 0050" for display. Other formats are returned unchanged. */
export function formatPhone(phone: string): string {
  const digits = digitsOnly(phone);
  if (digits.length !== 11 || !digits.startsWith("0")) return phone;
  return `${digits.slice(0, 4)} ${digits.slice(4, 7)} ${digits.slice(7)}`;
}
