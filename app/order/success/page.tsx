"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { verifyPayment } from "@/lib/paystack-client";
import { useCart } from "@/components/cart-provider";
import type { Order } from "@/lib/orders-db";

function SuccessContent() {
  const params = useSearchParams();
  const reference = params.get("reference") ?? params.get("trxref") ?? "";
  const { clearCart } = useCart();
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!reference) {
      setError("No payment reference found.");
      setLoading(false);
      return;
    }

    verifyPayment(reference)
      .then((o) => {
        setOrder(o);
        clearCart();
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : "Could not verify payment.");
      })
      .finally(() => setLoading(false));
  }, [reference, clearCart]);

  if (loading) {
    return <p className="text-zinc-500">Confirming your payment...</p>;
  }

  if (error) {
    return (
      <div className="text-center max-w-md">
        <h1 className="font-serif text-2xl font-bold mb-2">Payment issue</h1>
        <p className="text-zinc-600 mb-6">{error}</p>
        <Link href="/checkout" className="font-semibold text-zinc-900 underline">
          Try checkout again
        </Link>
      </div>
    );
  }

  return (
    <div className="text-center max-w-lg">
      <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-emerald-100 flex items-center justify-center text-2xl">
        ✓
      </div>
      <h1 className="font-serif text-3xl font-bold mb-2">Payment successful</h1>
      <p className="text-zinc-600 mb-2">
        Thank you{order?.customerName ? `, ${order.customerName}` : ""}! Your order is confirmed.
      </p>
      {reference && (
        <p className="text-xs text-zinc-400 mb-8 font-mono">Ref: {reference}</p>
      )}
      <p className="text-sm text-zinc-500 mb-8">
        We will contact you on WhatsApp to confirm sizing and delivery details.
      </p>
      <div className="flex flex-col sm:flex-row gap-3 justify-center">
        <Link
          href="/"
          className="py-3 px-6 bg-zinc-900 text-white font-semibold rounded-xl hover:bg-zinc-800"
        >
          Continue shopping
        </Link>
        <Link
          href="/#store-catalog"
          className="py-3 px-6 border border-zinc-300 font-semibold rounded-xl hover:bg-white"
        >
          Browse more items
        </Link>
      </div>
    </div>
  );
}

export default function OrderSuccessPage() {
  return (
    <div className="min-h-screen bg-[#FAF8F5] flex items-center justify-center px-4">
      <Suspense fallback={<p className="text-zinc-500">Loading...</p>}>
        <SuccessContent />
      </Suspense>
    </div>
  );
}
