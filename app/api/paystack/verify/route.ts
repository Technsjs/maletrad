import { NextResponse } from "next/server";
import { saveOrder, getOrder } from "@/lib/orders-db";
import type { CartItem } from "@/lib/cart-types";

const PAYSTACK_SECRET = process.env.PAYSTACK_SECRET_KEY;

export async function POST(request: Request) {
  if (!PAYSTACK_SECRET) {
    return NextResponse.json({ error: "Paystack is not configured." }, { status: 503 });
  }

  try {
    const { reference } = await request.json();
    if (!reference || typeof reference !== "string") {
      return NextResponse.json({ error: "Payment reference is required." }, { status: 400 });
    }

    const existing = await getOrder(reference);
    if (existing?.status === "paid") {
      return NextResponse.json({ success: true, order: existing });
    }

    const paystackRes = await fetch(
      `https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`,
      {
        headers: { Authorization: `Bearer ${PAYSTACK_SECRET}` },
      }
    );

    const paystackData = await paystackRes.json();

    if (!paystackRes.ok || !paystackData.status) {
      return NextResponse.json(
        { error: paystackData.message ?? "Verification failed." },
        { status: 400 }
      );
    }

    const tx = paystackData.data;
    const paid = tx.status === "success";

    if (!paid) {
      return NextResponse.json({ error: "Payment was not successful.", status: tx.status }, { status: 400 });
    }

    const meta = tx.metadata ?? {};
    const items = (meta.items ?? []) as CartItem[];
    const customerName = String(meta.customer_name ?? tx.customer?.first_name ?? "Customer");
    const customerPhone = String(meta.customer_phone ?? "");

    const order = {
      id: reference,
      status: "paid" as const,
      customerName,
      customerEmail: tx.customer?.email ?? tx.authorization?.email ?? "",
      customerPhone,
      items,
      amountKobo: tx.amount,
      currency: "NGN" as const,
      paystackReference: reference,
      createdAt: tx.paid_at ?? new Date().toISOString(),
      paidAt: tx.paid_at ?? new Date().toISOString(),
    };

    await saveOrder(order);

    return NextResponse.json({ success: true, order });
  } catch (err) {
    console.error("Paystack verify error:", err);
    return NextResponse.json({ error: "Payment verification failed." }, { status: 500 });
  }
}
