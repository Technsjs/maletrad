import type { WhatsAppLine } from "./categories-db";

export const WHATSAPP_NUMBERS: Record<WhatsAppLine, string> = {
  maletrad: "2348107856134",
  oyink: "2348136380387",
};

export function openWhatsApp(
  message: string,
  line: WhatsAppLine = "maletrad"
) {
  const phone = WHATSAPP_NUMBERS[line];
  const url = `https://api.whatsapp.com/send?phone=${phone}&text=${encodeURIComponent(message)}`;
  window.open(url, "_blank");
}

export function buildOrderMessage(
  name: string,
  price: number,
  categoryLabel: string,
  line: WhatsAppLine = "maletrad"
) {
  const brand = line === "oyink" ? "Oyink Jewelry" : "MaleTrad";
  const naira = (price * 900).toLocaleString();
  return `Hello ${brand}, I want to order ${name} (${categoryLabel}) — ₦${naira} / €${price}.`;
}
