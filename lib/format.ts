const PRICE_NAIRA_MAP: Record<number, number> = {
  280: 250_000,
  320: 280_000,
  220: 190_000,
  350: 310_000,
  85: 75_000,
  140: 120_000,
  380: 340_000,
  160: 140_000,
};

export function euroToNaira(euro: number): number {
  return PRICE_NAIRA_MAP[euro] ?? euro * 900;
}

export function euroToKobo(euro: number): number {
  return euroToNaira(euro) * 100;
}

const PRICE_MAP: Record<number, string> = Object.fromEntries(
  Object.entries(PRICE_NAIRA_MAP).map(([euro, naira]) => [euro, `₦${naira.toLocaleString()}`])
) as Record<number, string>;

export function nairaFromEuro(euro: number): string {
  return PRICE_MAP[euro] ?? `₦${euroToNaira(euro).toLocaleString()}`;
}

export function formatPrice(price: number): string {
  return `${nairaFromEuro(price)} · €${price}`;
}

export function formatPriceShort(price: number): string {
  return nairaFromEuro(price);
}
