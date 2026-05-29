import { NextResponse } from "next/server";
import { saveOrder } from "@/lib/orders-db";
import type { CartItem } from "@/lib/cart-types";
import crypto from "crypto";

const PAYSTACK_SECRET = process.env.PAYSTACK_SECRET_KEY;

export async function POST(request: Request) {
  if (!PAYSTACK_SECRET) {
    return NextResponse.json({ error: "Not configured" }, { status: 503 });
  }

  const signature = request.headers.get("x-paystack-signature");
  const rawBody = await request.text();

  if (!signature) {
    return NextResponse.json({ error: "Missing signature" }, { status: 401 });
  }

  const hash = crypto.createHmac("sha512", PAYSTACK_SECRET).update(rawBody).digest("hex");
  if (hash !== signature) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  const event = JSON.parse(rawBody);
  if (event.event !== "charge.success") {
    return NextResponse.json({ received: true });
  }

  const tx = event.data;
  const reference = tx.reference;
  const meta = tx.metadata ?? {};
  const items = (meta.items ?? []) as CartItem[];

  await saveOrder({
    id: reference,
    status: "paid",
    customerName: String(meta.customer_name ?? "Customer"),
    customerEmail: tx.customer?.email ?? "",
    customerPhone: String(meta.customer_phone ?? ""),
    items,
    amountKobo: tx.amount,
    currency: "NGN",
    paystackReference: reference,
    createdAt: tx.paid_at ?? new Date().toISOString(),
    paidAt: tx.paid_at ?? new Date().toISOString(),
  });

  return NextResponse.json({ received: true });
}
