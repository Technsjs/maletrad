import { db } from "./firebase";
import { collection, doc, getDocs, setDoc } from "firebase/firestore";
import type { Product } from "./products-db";

export type WhatsAppLine = "maletrad" | "oyink";

export interface Category {
  id: string;
  label: string;
  order: number;
  whatsappLine: WhatsAppLine;
}

export const defaultCategories: Category[] = [
  { id: "beads", label: "Neck Beads", order: 1, whatsappLine: "maletrad" },
  { id: "staff", label: "Walking Staffs", order: 2, whatsappLine: "maletrad" },
  { id: "cap", label: "Fila Caps", order: 3, whatsappLine: "maletrad" },
  { id: "bag", label: "Bags & Purses", order: 4, whatsappLine: "maletrad" },
  { id: "shoe", label: "Shoes", order: 5, whatsappLine: "maletrad" },
  { id: "watch", label: "Wrist Watches", order: 6, whatsappLine: "oyink" },
  { id: "chain", label: "Chains", order: 7, whatsappLine: "oyink" },
  { id: "earrings", label: "Earrings", order: 8, whatsappLine: "oyink" },
  { id: "ring", label: "Rings", order: 9, whatsappLine: "oyink" },
];

const LEGACY_PRODUCT_CATEGORY: Record<string, string> = {
  "royal-coral": "beads",
  "sovereign-eagle": "staff",
  "onyx-chief": "beads",
  "iron-coronation": "staff",
  "royal-fila": "cap",
  "beaded-clutch": "bag",
  "oyink-chrono": "watch",
  "gold-cuban-chain": "chain",
  "onyx-gold-studs": "earrings",
  "imperial-watch-ring": "ring",
};

const isClient = typeof window !== "undefined";

function mergeCategories(fetched: Category[]): Category[] {
  const merged = new Map(defaultCategories.map((c) => [c.id, { ...c }]));
  fetched.forEach((c) => merged.set(c.id, c));
  return Array.from(merged.values()).sort((a, b) => a.order - b.order);
}

export function resolveProductCategoryId(product: Product): string {
  if (product.categoryId) return product.categoryId;
  if (LEGACY_PRODUCT_CATEGORY[product.id]) return LEGACY_PRODUCT_CATEGORY[product.id];
  if (product.collection === "accessories") return "watch";
  return "beads";
}

export function getCategoryLabel(categories: Category[], categoryId: string): string {
  return categories.find((c) => c.id === categoryId)?.label ?? categoryId;
}

export function getCategoryForProduct(
  categories: Category[],
  product: Product
): Category {
  const id = resolveProductCategoryId(product);
  return (
    categories.find((c) => c.id === id) ??
    defaultCategories.find((c) => c.id === id) ??
    defaultCategories[0]
  );
}

export function getWhatsAppLineForProduct(
  categories: Category[],
  product: Product
): WhatsAppLine {
  return getCategoryForProduct(categories, product).whatsappLine;
}

function getLocalStorageCategories(): Category[] {
  if (!isClient) return [];
  try {
    const stored = localStorage.getItem("maletrad_custom_categories");
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

function saveLocalStorageCategories(categories: Category[]) {
  if (!isClient) return;
  try {
    localStorage.setItem("maletrad_custom_categories", JSON.stringify(categories));
  } catch (err) {
    console.error("Failed to write categories to localStorage:", err);
  }
}

async function fetchCategoriesFromFirestore(): Promise<Category[]> {
  if (!db) throw new Error("Firestore db is not initialized.");
  const snapshot = await getDocs(collection(db, "categories"));
  const categories: Category[] = [];
  snapshot.forEach((d) => categories.push(d.data() as Category));
  return categories;
}

export async function fetchCategories(): Promise<Category[]> {
  try {
    const firestoreCategories = await fetchCategoriesFromFirestore();
    if (firestoreCategories.length > 0) {
      return mergeCategories(firestoreCategories);
    }
  } catch (err) {
    console.warn("Failed to fetch categories from Firestore:", err);
  }

  const localCategories = getLocalStorageCategories();
  if (localCategories.length > 0) {
    return mergeCategories(localCategories);
  }

  return [...defaultCategories];
}

export async function seedDefaultCategories(): Promise<void> {
  for (const category of defaultCategories) {
    try {
      if (db) {
        await setDoc(doc(db, "categories", category.id), category, { merge: true });
      }
    } catch (err) {
      console.warn(`Could not seed category ${category.id}:`, err);
    }
  }
}

export async function addCategoryToDatabase(category: Category): Promise<void> {
  const local = getLocalStorageCategories();
  const idx = local.findIndex((c) => c.id === category.id);
  if (idx > -1) local[idx] = category;
  else local.push(category);
  saveLocalStorageCategories(local);

  if (!db) {
    throw new Error("Saved locally only. Firestore is not connected.");
  }
  await setDoc(doc(db, "categories", category.id), category);
}

export function slugifyCategoryId(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
