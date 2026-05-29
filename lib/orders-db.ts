import { db } from "./firebase";
import { doc, setDoc, getDoc, collection, getDocs, query, orderBy, limit } from "firebase/firestore";
import type { CartItem } from "./cart-types";

export type OrderStatus = "pending" | "paid" | "failed";

export interface Order {
  id: string;
  status: OrderStatus;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  items: CartItem[];
  amountKobo: number;
  currency: "NGN";
  paystackReference: string;
  createdAt: string;
  paidAt?: string;
}

export async function saveOrder(order: Order): Promise<void> {
  if (!db) throw new Error("Firestore is not initialized.");
  await setDoc(doc(db, "orders", order.id), order);
}

export async function getOrder(reference: string): Promise<Order | null> {
  if (!db) return null;
  const snap = await getDoc(doc(db, "orders", reference));
  return snap.exists() ? (snap.data() as Order) : null;
}

export async function fetchRecentOrders(max = 30): Promise<Order[]> {
  if (!db) return [];
  try {
    const q = query(collection(db, "orders"), orderBy("createdAt", "desc"), limit(max));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as Order);
  } catch {
    return [];
  }
}
