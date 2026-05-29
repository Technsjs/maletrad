const PRICE_MAP: Record<number, string> = {
  280: "₦250,000",
  320: "₦280,000",
  220: "₦190,000",
  350: "₦310,000",
  85: "₦75,000",
  140: "₦120,000",
  380: "₦340,000",
  160: "₦140,000",
};

export function nairaFromEuro(euro: number): string {
  return PRICE_MAP[euro] ?? `₦${(euro * 900).toLocaleString()}`;
}

export function formatPrice(price: number): string {
  return `${nairaFromEuro(price)} · €${price}`;
}

export function formatPriceShort(price: number): string {
  return nairaFromEuro(price);
}
