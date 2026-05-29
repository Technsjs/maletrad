"use client";

import Link from "next/link";
import Image from "next/image";
import { useCart } from "@/components/cart-provider";
import { formatPriceShort, nairaFromEuro } from "@/lib/format";
import { CartLink } from "@/components/cart-link";

export default function CartPage() {
  const { items, count, subtotalNaira, setQuantity, removeItem } = useCart();

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-zinc-900">
      <header className="border-b border-zinc-200 bg-white/95 backdrop-blur sticky top-0 z-10">
        <div className="max-w-3xl mx-auto px-4 h-14 flex items-center justify-between">
          <Link href="/" className="font-serif font-bold tracking-widest text-sm">
            MALETRAD
          </Link>
          <CartLink />
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-8">
        <h1 className="font-serif text-2xl font-bold mb-6">Your Cart ({count})</h1>

        {items.length === 0 ? (
          <div className="text-center py-16 border border-dashed border-zinc-300 rounded-xl">
            <p className="text-zinc-500 mb-4">Your cart is empty.</p>
            <Link href="/#store-catalog" className="text-sm font-semibold text-zinc-900 underline">
              Continue shopping
            </Link>
          </div>
        ) : (
          <>
            <ul className="space-y-4 mb-8">
              {items.map((item) => (
                <li
                  key={item.productId}
                  className="flex gap-4 bg-white border border-zinc-200 rounded-xl p-4"
                >
                  <div className="relative w-20 h-24 shrink-0 rounded-lg overflow-hidden bg-zinc-100">
                    <Image src={item.imageUrl} alt="" fill sizes="80px" className="object-cover" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h2 className="font-semibold text-sm leading-snug">{item.name}</h2>
                    <p className="text-sm font-bold mt-1">{formatPriceShort(item.priceEuro)}</p>
                    <div className="flex items-center gap-3 mt-3">
                      <label className="text-xs text-zinc-500">
                        Qty
                        <select
                          value={item.quantity}
                          onChange={(e) => setQuantity(item.productId, Number(e.target.value))}
                          className="ml-2 border border-zinc-300 rounded px-2 py-1 text-sm"
                        >
                          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                            <option key={n} value={n}>
                              {n}
                            </option>
                          ))}
                        </select>
                      </label>
                      <button
                        type="button"
                        onClick={() => removeItem(item.productId)}
                        className="text-xs text-red-600 font-semibold"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                  <p className="text-sm font-bold shrink-0">
                    {nairaFromEuro(item.priceEuro * item.quantity)}
                  </p>
                </li>
              ))}
            </ul>

            <div className="border-t border-zinc-200 pt-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-wide text-zinc-500">Subtotal</p>
                <p className="text-xl font-bold">₦{subtotalNaira.toLocaleString()}</p>
                <p className="text-xs text-zinc-500 mt-1">Pay securely with Paystack · NGN</p>
              </div>
              <Link
                href="/checkout"
                className="text-center py-4 px-8 bg-zinc-900 text-white font-semibold rounded-xl hover:bg-zinc-800"
              >
                Proceed to Checkout
              </Link>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
