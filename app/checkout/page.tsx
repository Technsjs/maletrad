"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useCart } from "@/components/cart-provider";
import { payWithPaystackRedirect } from "@/lib/paystack-client";
import { nairaFromEuro } from "@/lib/format";
import { CartLink } from "@/components/cart-link";

export default function CheckoutPage() {
  const { items, subtotalNaira } = useCart();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-[#FAF8F5] flex flex-col items-center justify-center px-4">
        <p className="text-zinc-600 mb-4">Your cart is empty.</p>
        <Link href="/" className="font-semibold text-zinc-900 underline">
          Go to shop
        </Link>
      </div>
    );
  }

  async function handlePay(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await payWithPaystackRedirect({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
      });
      // redirecting to Paystack — keep loading state
    } catch (err) {
      setError(err instanceof Error ? err.message : "Payment failed. Please try again.");
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-zinc-900">
      <header className="border-b border-zinc-200 bg-white/95 backdrop-blur sticky top-0 z-10">
        <div className="max-w-3xl mx-auto px-4 h-14 flex items-center justify-between">
          <Link href="/cart" className="text-sm text-zinc-600 hover:text-zinc-900">
            ← Back to cart
          </Link>
          <CartLink />
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-8 grid grid-cols-1 md:grid-cols-2 gap-8">
        <section>
          <h1 className="font-serif text-2xl font-bold mb-2">Checkout</h1>
          <p className="text-sm text-zinc-500 mb-6">
            No account needed. Pay securely with Paystack (card, bank, USSD).
          </p>

          <form onSubmit={handlePay} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold mb-1.5">Full name</label>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full border border-zinc-300 rounded-xl px-4 py-3 text-base focus:outline-none focus:border-zinc-900"
                placeholder="Your name"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1.5">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full border border-zinc-300 rounded-xl px-4 py-3 text-base focus:outline-none focus:border-zinc-900"
                placeholder="you@email.com"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1.5">Phone (WhatsApp)</label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full border border-zinc-300 rounded-xl px-4 py-3 text-base focus:outline-none focus:border-zinc-900"
                placeholder="08012345678"
              />
            </div>

            {error && (
              <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg p-3">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 bg-zinc-900 text-white font-semibold rounded-xl disabled:opacity-50 hover:bg-zinc-800"
            >
              {loading ? "Processing..." : `Pay ₦${subtotalNaira.toLocaleString()} with Paystack`}
            </button>
          </form>
        </section>

        <section className="bg-white border border-zinc-200 rounded-xl p-5 h-fit">
          <h2 className="text-sm font-bold uppercase tracking-wide text-zinc-500 mb-4">
            Order summary
          </h2>
          <ul className="space-y-3 mb-4">
            {items.map((item) => (
              <li key={item.productId} className="flex gap-3 text-sm">
                <div className="relative w-12 h-14 shrink-0 rounded overflow-hidden bg-zinc-100">
                  <Image src={item.imageUrl} alt="" fill sizes="48px" className="object-cover" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium line-clamp-2">{item.name}</p>
                  <p className="text-zinc-500">Qty {item.quantity}</p>
                </div>
                <p className="font-semibold shrink-0">
                  {nairaFromEuro(item.priceEuro * item.quantity)}
                </p>
              </li>
            ))}
          </ul>
          <div className="border-t border-zinc-200 pt-4 flex justify-between font-bold">
            <span>Total</span>
            <span>₦{subtotalNaira.toLocaleString()}</span>
          </div>
        </section>
      </main>
    </div>
  );
}
