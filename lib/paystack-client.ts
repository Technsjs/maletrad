export async function initializePayment(payload: {
  name: string;
  email: string;
  phone: string;
  items: { productId: string; quantity: number }[];
}) {
  const res = await fetch("/api/paystack/initialize", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  const data = await res.json();
  if (!res.ok) throw new Error(data.error ?? "Could not start payment");
  return data as {
    reference: string;
    authorizationUrl: string;
    accessCode: string;
    amountKobo: number;
  };
}

export async function verifyPayment(reference: string) {
  const res = await fetch("/api/paystack/verify", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ reference }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error ?? "Payment verification failed");
  return data.order;
}

/** Redirect customer to Paystack hosted checkout (most reliable on mobile). */
export async function payWithPaystackRedirect(payload: {
  name: string;
  email: string;
  phone: string;
  items: { productId: string; quantity: number }[];
}) {
  const data = await initializePayment(payload);
  window.location.href = data.authorizationUrl;
  return data.reference;
}
