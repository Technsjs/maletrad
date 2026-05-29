import { NextResponse } from "next/server";
import { getServerProductCatalog } from "@/lib/server-products";
import { euroToKobo } from "@/lib/format";
import type { CheckoutItemPayload } from "@/lib/cart-types";

const PAYSTACK_SECRET = process.env.PAYSTACK_SECRET_KEY;

function generateReference() {
  return `mt_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

export async function POST(request: Request) {
  if (!PAYSTACK_SECRET) {
    return NextResponse.json(
      { error: "Paystack is not configured. Add PAYSTACK_SECRET_KEY to your environment." },
      { status: 503 }
    );
  }

  try {
    const body = await request.json();
    const email = String(body.email ?? "").trim();
    const name = String(body.name ?? "").trim();
    const phone = String(body.phone ?? "").trim();
    const items = (body.items ?? []) as CheckoutItemPayload[];

    if (!email || !name || !phone) {
      return NextResponse.json({ error: "Name, email, and phone are required." }, { status: 400 });
    }

    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ error: "Cart is empty." }, { status: 400 });
    }

    const catalog = await getServerProductCatalog();
    const cartLines: {
      productId: string;
      name: string;
      priceEuro: number;
      imageUrl: string;
      categoryId: string;
      quantity: number;
    }[] = [];

    for (const item of items) {
      const product = catalog.find((p) => p.id === item.productId);
      if (!product) {
        return NextResponse.json({ error: `Product not found: ${item.productId}` }, { status: 400 });
      }
      const qty = Math.max(1, Math.min(10, Number(item.quantity) || 1));
      cartLines.push({
        productId: product.id,
        name: product.name,
        priceEuro: product.price,
        imageUrl: product.imageUrls[0],
        categoryId: product.categoryId,
        quantity: qty,
      });
    }

    const amountKobo = cartLines.reduce(
      (sum, line) => sum + euroToKobo(line.priceEuro) * line.quantity,
      0
    );

    if (amountKobo < 10000) {
      return NextResponse.json({ error: "Minimum order amount is ₦100." }, { status: 400 });
    }

    const reference = generateReference();
    const base = process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "");
    const origin = request.headers.get("origin")?.replace(/\/$/, "");
    const callbackUrl = base
      ? `${base}/order/success`
      : origin
        ? `${origin}/order/success`
        : undefined;

    const paystackRes = await fetch("https://api.paystack.co/transaction/initialize", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${PAYSTACK_SECRET}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email,
        amount: amountKobo,
        currency: "NGN",
        reference,
        callback_url: callbackUrl,
        metadata: {
          customer_name: name,
          customer_phone: phone,
          items: cartLines,
        },
      }),
    });

    const paystackData = await paystackRes.json();

    if (!paystackRes.ok || !paystackData.status) {
      return NextResponse.json(
        { error: paystackData.message ?? "Could not start payment." },
        { status: 502 }
      );
    }

    return NextResponse.json({
      accessCode: paystackData.data.access_code,
      reference: paystackData.data.reference,
      amountKobo,
      authorizationUrl: paystackData.data.authorization_url,
    });
  } catch (err) {
    console.error("Paystack initialize error:", err);
    return NextResponse.json({ error: "Payment initialization failed." }, { status: 500 });
  }
}
