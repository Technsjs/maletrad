"use client";

import Link from "next/link";
import { useState } from "react";
import type { Product } from "@/lib/products-db";
import { useCart } from "@/components/cart-provider";

export function ProductPurchaseActions({
  product,
  onWhatsApp,
  onClose,
}: {
  product: Product;
  onWhatsApp: () => void;
  onClose?: () => void;
}) {
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);

  return (
    <div className="flex flex-col gap-3 w-full mt-auto">
      <button
        type="button"
        onClick={() => {
          addItem(product);
          setAdded(true);
          setTimeout(() => setAdded(false), 2000);
        }}
        className="flex items-center justify-center gap-2 w-full py-4 bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-semibold uppercase tracking-[0.14em] transition-colors"
      >
        {added ? "Added to Cart ✓" : "Add to Cart"}
      </button>
      <Link
        href="/checkout"
        onClick={() => {
          addItem(product);
          onClose?.();
        }}
        className="flex items-center justify-center gap-2 w-full py-4 bg-[#EADBC8] hover:bg-[#C5B49F] text-zinc-900 text-xs font-semibold uppercase tracking-[0.14em] transition-colors text-center"
      >
        Pay with Paystack
      </Link>
      <button
        type="button"
        onClick={onWhatsApp}
        className="flex items-center justify-center gap-2 w-full py-3 border border-zinc-300 text-zinc-700 text-xs font-semibold uppercase tracking-[0.14em] hover:bg-zinc-50 transition-colors"
      >
        Order on WhatsApp
      </button>
    </div>
  );
}
